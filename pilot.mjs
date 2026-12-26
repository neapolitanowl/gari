import {account,auth,providers,purge} from './account.mjs'
import {refresh,translate} from './feeds.mjs'
import {trial} from './trial.mjs'
// Private trial for trusted testers only.
import app,{plan,bookingText} from './dist/server/index.js'
import {deliver} from './channels.mjs'
const scope='gari-pilot'
const rome=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'})
async function role(req,env){
 const a=req.headers.get('authorization')||''
 if(!a.startsWith('Basic ')||a.length>500)return null
 let auth;try{auth=atob(a.slice(6))}catch{return null}
 const [user,pass]=auth.split(':')
 const secret=user==='nello'?env.STAFF_KEY:user==='ospite'?env.GUEST_KEY:null
 if(!secret||secret.length<32||!pass||env.STAFF_KEY===env.GUEST_KEY)return null
 const bytes=s=>new TextEncoder().encode(s)
 const key=await crypto.subtle.importKey('raw',crypto.getRandomValues(new Uint8Array(32)),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
 const ok=await crypto.subtle.verify('HMAC',key,await crypto.subtle.sign('HMAC',key,bytes(secret)),bytes(pass))
 return ok?(user==='nello'?'staff':'guest'):null
}
async function record(env,dedupe,template,vars){
 if(env.ALLOW_SEND!=='YES'||!template)return
 const [claim]=await env.DB.batch([env.DB.prepare("INSERT OR IGNORE INTO pilot_sends(dedupe,state,stamp) VALUES(?,'attempt',?) RETURNING dedupe").bind(dedupe,Date.now())])
 if(!claim.results.length)return
 let state='check-provider',receipt=null
 try{const r=await deliver('whatsapp','',env,fetch,{sid:template,vars});state=r.status;receipt=r.id}catch{}
 await env.DB.batch([env.DB.prepare("UPDATE pilot_sends SET state=?,receipt=? WHERE dedupe=?").bind(state,receipt,dedupe)])
}
async function notify(env,data,who,cmd){
 const v=data.visits.find(v=>v.day===cmd.day)
 if(!v||!env.STAFF_TEMPLATE)return
 const parts=bookingText(who,v,data.prefs).split('\n')
 await record({...env,TEST_MOBILE:env.STAFF_MOBILE},['desk',who,v.day,v.slot,v.party,v.status].join('/'),env.STAFF_TEMPLATE,{'1':who,'2':parts[1],'3':parts[2],'4':parts[3],'5':parts[4]||'Nessuna ricorrenza condivisa','6':v.channel==='web'?'sito':'telefono'})
}
export async function schedule(env,today=rome()){
 if(env.ALLOW_SEND!=='YES'||env.TEST_OPT_IN!=='YES')return
 const [p,v,b]=await env.DB.batch([
 env.DB.prepare('SELECT settings FROM gari_guests WHERE scope=? AND guest=?').bind(scope,'demo-marco'),
 env.DB.prepare('SELECT * FROM gari_visits WHERE scope=? AND guest=?').bind(scope,'demo-marco'),
 env.DB.prepare('SELECT settings FROM gari_guests WHERE scope=? AND guest=?').bind(scope,'sala')])
 if(!p.results.length)return
 const pref=JSON.parse(p.results[0].settings),board=JSON.parse(b.results[0]?.settings||'{}')
 for(const q of plan(pref,today,v.results).filter(q=>q.due===today)){
 const date=new Date(Date.parse(today)+(['invite','regular'].includes(q.kind)?172800000:0))
 if(q.kind!=='greet'&&(date.getUTCDay()<2||board.closed?.includes(date.toISOString().slice(0,10))))continue
 const template=env['WA_'+q.kind.toUpperCase()+'_'+q.type.toUpperCase()]
 if(template)await record(env,[q.kind==='greet'?'greet':'offer',q.kind==='regular'?today.slice(0,7):today].join('/'),template)
 }
 for(const id of pref.watches||[]){
 const dish=board.items?.find(item=>item.id===id&&item.active)
 if(dish&&env.DISH_TEMPLATE)await record(env,'dish/'+id+'/'+(dish.cycle||1),env.DISH_TEMPLATE,{'1':dish.name})
 }
}
export default {
 async fetch(req,env,ctx){
 const user=await role(req,env)
 if(!user)return new Response('Gari · Prova privata',{status:401,headers:{'WWW-Authenticate':'Basic realm="Gari"','cache-control':'no-store'}})
 const url=new URL(req.url),headers=new Headers(req.headers)
 headers.delete('authorization');headers.set('oai-authenticated-user-id',scope)
 if(req.method==='POST'&&req.headers.get('origin')!==url.origin)return new Response('Origin',{status:403})
 if(req.method==='POST'&&headers.get('x-gari')!=='demo')return new Response('Header',{status:403})
 if(user==='guest')url.searchParams.set('demo','Marco')
 const methods=providers(env)
 if(url.pathname.startsWith('/auth/')){
 if(user!=='guest')return new Response('Guest test window required',{status:403})
 return auth(req,env,url)
 }
 const member=user==='guest'&&url.pathname==='/api/guest'&&methods.length?await account(req,env):null
 let body,cmd
 if(req.method==='POST'){
 body=await req.text();if(body.length>10000)return new Response('Size',{status:413})
 try{cmd=JSON.parse(body)}catch{return new Response('JSON',{status:400})}
 }
 if(user==='staff'&&url.pathname==='/api/guest'&&env.DEEPL_KEY&&cmd?.op==='board'&&cmd.action==='publish'&&typeof cmd.entry?.text?.it==='string'){
 const entry=cmd.entry
 if(entry.kind==='article')entry.title={it:entry.who}
 await translate([entry],env,[])
 body=JSON.stringify(cmd)
 }
 if(url.pathname.startsWith('/trial/'))return trial(req,env,user,url,cmd)
 if(member&&url.pathname==='/api/guest'&&req.method==='POST'&&headers.get('x-gari-member')!=='yes')return new Response('Reload',{status:409})
 if(!member&&headers.get('x-gari-member')==='yes')return new Response('Session expired',{status:401})
 const result=await app.fetch(new Request(url,{method:req.method,headers,body}),{DB:env.DB,PILOT_ROLE:user,ACCOUNT:member,PROVIDERS:user==='guest'?methods:[]})
 if(url.pathname==='/api/guest'&&result.ok&&cmd?.op==='visit'&&env.ALLOW_SEND==='YES'){
 const data=await result.clone().json()
 ctx.waitUntil(notify(env,data,data.alias||url.searchParams.get('demo')||'Marco',cmd))
 }
 const response=new Response(result.body,result)
 response.headers.set('x-robots-tag','noindex, nofollow')
 response.headers.set('x-frame-options','DENY')
 response.headers.set('referrer-policy','strict-origin-when-cross-origin')
 return response
 },
 async scheduled(event,env,ctx){
 ctx.waitUntil(Promise.all([purge(env),refresh(env),...(event.cron==='0 9 * * *'?[schedule(env)]:[])]))}
}
