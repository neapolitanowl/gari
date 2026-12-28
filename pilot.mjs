import {services,offerReady,dispatch11} from './events.mjs'
import {securitySignals,traffic,report,prune10} from './insights.mjs'
import {ready10,stop10} from './alerts.mjs'
import {dishReturns} from './returning.mjs'
import {readBoard} from './assist.mjs'
import {room,available12} from './room.mjs'
import {account,auth,providers,purge,limit,visitor,displayName} from './account.mjs'
import {refresh,translate} from './feeds.mjs'
import {trial} from './trial.mjs'
import {contact} from './contacts.mjs'
import {route8} from './travel.mjs'
import {sala} from './sala.mjs'
import app,{plan,bookingText} from './dist/server/index.js'
import {deliver,missingWA,messageLimit} from './channels.mjs'
const scope='gari-pilot'
const rome=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'})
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
const deny=(status=403)=>Response.json({error:'access'},{status,headers:{'cache-control':'no-store'}})
async function handle(req,env,ctx){
 const url=new URL(req.url),path=url.pathname,headers=new Headers(req.headers)
 const post=req.method==='POST',live=env.GARI_MODE==='live'
 if(live&&(!validLive(env)||url.origin!==env.PUBLIC_URL))return deny(503)
 if(live&&(path.startsWith('/api/')||path.startsWith('/auth/')||path.startsWith('/trial/')||path.startsWith('/hooks/'))&&!await liveDB(env))return deny(503)
 if(path==='/hooks/whatsapp'&&post&&live)return stop10(req,env)
 if(!post&&!['GET','HEAD'].includes(req.method))return deny(405)
 if(path==='/api/photo'&&post){
  if(headers.get('origin')!==url.origin||headers.get('x-gari')!=='demo'||!(await account(req,env))?.staff)return deny()
  if((await services(env)).photos===false)return deny()
  return readBoard(req,env)
 }
 if(post&&(headers.get('origin')!==url.origin||headers.get('x-gari')!=='demo'||headers.get('content-type')!=='application/json'))return deny()
 const maxBody13=path==='/api/guest'?32768:10000
 if(post&&Number(headers.get('content-length'))>maxBody13)return deny(413)
 if(path.startsWith('/auth/'))return auth(req,env,url)
 // Serve the menu, artwork, and scripts even when identity services are offline.
 if(!path.startsWith('/api/')&&!path.startsWith('/trial/'))return app.fetch(path==='/favicon.ico'?new Request(new URL('/favicon.png',req.url)):req,{})
 if(path==='/api/map'&&!post){
  if(!env.GOOGLE_STATIC_MAP_KEY||!await limit(req,env,'mapimage',5))return deny(404)
  const url=new URL('https://maps.googleapis.com/maps/api/staticmap')
  url.search=new URLSearchParams({markers:'color:red|label:G|40.8627828,14.216701',size:'640x440',zoom:'16',key:env.GOOGLE_STATIC_MAP_KEY})
  const remote=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(5500)})
  const type=remote.headers.get('content-type')||''
  if(!remote.ok||!/^image\/(png|jpeg|gif)/.test(type))return deny(502)
  return new Response(remote.body,{headers:{'content-type':type,'cache-control':'no-store'}})
 }
 if(path==='/api/room'&&!post){
  const [b]=await env.DB.batch([env.DB.prepare("SELECT settings FROM gari_guests WHERE scope=? AND guest='sala'").bind(scope)])
  return Response.json({room:await room(env.DB,rome()),closed:JSON.parse(b.results[0]?.settings||'{}').closed||[]},{headers:{'cache-control':'no-store'}})
 }
 const identity=await account(req,env)
 const user=identity?.staff?'staff':'guest'
 let body,cmd
 if(post){
  body=await req.text()
  if(body.length>maxBody13)return deny(413)
  try{cmd=JSON.parse(body)}catch{return deny(400)}
  if(body.length>10000&&cmd?.op!=='prefs')return deny(413)
  if(!cmd||typeof cmd!=='object'||Array.isArray(cmd))return deny(400)
 }
 if(['/api/traffic','/trial/stats'].includes(path)&&(await services(env)).stats===false)return deny()
 if(path==='/api/insights')return !post&&identity?.staff?report(env,url):deny()
 if(path==='/api/traffic')return post&&!identity?.staff?traffic(req,env,cmd):deny()
 if(path==='/api/route'&&post)return route8(req,env,cmd)
 if(path==='/api/past'&&post){
  if(!identity?.staff||!Number.isInteger(cmd.version))return deny()
  const [r]=await env.DB.batch([env.DB.prepare('SELECT snapshot FROM menu_history9 WHERE version=?').bind(cmd.version)])
  if(!r.results.length)return deny(404)
  return Response.json(JSON.parse(r.results[0].snapshot).items.filter(d=>d.active),{headers:{'cache-control':'no-store'}})
 }
 if(path==='/api/sala')return user==='staff'?sala(env.DB,scope,cmd,{
   live,eventService:offerReady(env),socialService:!!(env.IG_TOKEN||env.FB_TOKEN),broadcast:ready10(env),owner:!!identity.owner,methods:providers(env),
   ai:!!(env.AI||env.VISION_API_KEY),cap:messageLimit(env),missing:missingWA(env)
 }):deny()
 if(path.startsWith('/trial/')){
  if(path==='/trial/stats'&&post&&!await limit(req,env,'stats',25))return deny(429)
  return trial(req,live?{...env,ALLOW_LAB:'NO'}:env,user,url,cmd)
 }
 if(path!=='/api/guest')return deny(404)
 headers.delete('authorization')
 headers.delete('cookie')
 headers.set('oai-authenticated-user-id',scope)
 let who=identity,details,byStaff=false
 if(post&&user==='staff'&&cmd.op==='phoneBooking'){
  const name=displayName(cmd.name)
  if(!name)return deny(400)
  try{details=contact(req,null,cmd)}catch{return deny(400)}
  byStaff=true
  who=await visitor(env,name,true)
  cmd={op:'visit',dining:cmd.dining,channel:'phone',status:'pending',day:cmd.day,slot:cmd.slot,party:cmd.party}
  body=JSON.stringify(cmd)
  url.searchParams.set('demo','Marco')
 }
 if(user==='guest'){
  url.searchParams.set('demo','Marco')
  if(post){
   if(cmd.op==='board')return deny()
   const logged=headers.get('x-gari-member')==='yes'
   if(logged&&(!who||who.provider==='visitor'))return deny(401)
   if(who&&who.provider!=='visitor'&&!logged)return deny(409)
   if(!['visit','prefs','reset'].includes(cmd.op))return deny()
   if(!await limit(req,env,cmd.op,cmd.op==='visit'?12:45))return deny(429)
   if(cmd.op==='visit'&&!['waiting','pending','cancelled'].includes(cmd.status))return deny()
   if(cmd.op==='visit'&&cmd.status!=='cancelled'){
    try{details=contact(req,who,cmd)}catch{return deny(400)}
    details.network=await securitySignals(req,env,cmd)
   }
   if(!who){
    const name=displayName(cmd.name)
    if(cmd.op!=='visit'||!name||cmd.status==='cancelled'||!/^\d{4}-\d{2}-\d{2}$/.test(cmd.day))return deny(401)
    who=await visitor(env,name)
   }
   if(who.provider==='visitor'&&cmd.op!=='visit')return deny()
  }
 }else if(env.DEEPL_KEY&&cmd?.op==='board'&&cmd.action==='publish'&&typeof cmd.entry?.text?.it==='string'){
  const entry=cmd.entry
  if(entry.kind==='article')entry.title={it:entry.who}
  await translate([entry],env,[])
  body=JSON.stringify(cmd)
 }
 if(live&&user==='staff'&&!byStaff&&post&&cmd.op!=='board')return deny()
 if(cmd?.op==='visit'&&cmd.status!=='cancelled'){
  if(new Date(cmd.day).getUTCDay()<2)return deny(400)
  if(cmd.status!=='waiting'&&!available12(await room(env.DB,rome()),cmd.day,cmd.slot,cmd.party))return deny(409)
 }
 if(live&&cmd?.op==='visit'&&cmd.status!=='cancelled'){
  const now=new Date(),time=now.toLocaleTimeString('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit'})
  if(cmd.day<rome()||cmd.day>new Date(Date.parse(rome())+90*86400000).toISOString().slice(0,10)||
     new Date(cmd.day).getUTCDay()<2||cmd.day===rome()&&cmd.slot<=time)return deny(400)
  const limits=(await room(env.DB,rome())).limits
  if(!(limits[cmd.day]||limits['*'])?.total)return deny(409)
 }
 const input=new Request(url,{method:req.method,headers,body})
 const response=await app.fetch(input,{DB:env.DB,LIVE:live,OWNER:!!identity?.owner,EVENT_SEND:offerReady(env),PRIVACY:live?env.PRIVACY_URL:null,BROADCAST:ready10(env),PILOT_ROLE:user,
  VISITOR_OPS:who?.ops,ROOM:await room(env.DB,rome()),STATIC_MAP:!!env.GOOGLE_STATIC_MAP_KEY,ACCOUNT:who?.account,DISPLAY_NAME:who?.name,VISITOR:who?.provider==='visitor',CONTACT:details,VERIFIED:{phone:who?.phone||'',email:who?.email||''},
  PUBLIC_VIEW:!who,PROVIDERS:user==='guest'?providers(env):[]})
 if(response.ok&&cmd?.op==='board'&&(live||env.ALLOW_DISH_TEST==='YES'))ctx.waitUntil(dispatch11(env,dishReturns))
 if(byStaff)return response.ok?Response.json({ok:true}):response
 if(who?.cookie&&response.ok)response.headers.set('Set-Cookie',who.cookie)
 if(!live&&response.ok&&cmd?.op==='visit'&&env.ALLOW_SEND==='YES'&&user==='staff'){
  const data=await response.clone().json()
  ctx.waitUntil(notify(env,data,url.searchParams.get('demo')||'Marco',cmd))
 }
 return response
}
export default {
 async fetch(req,env,ctx){
  let r
  try{r=await handle(req,env,ctx)}catch{return deny(503)}
  const response=new Response(req.method==='HEAD'?null:r.body,r)
  if(env.GARI_MODE==='live'&&r.ok&&new URL(req.url).pathname==='/')response.headers.delete('x-robots-tag')
  else response.headers.set('x-robots-tag','noindex, nofollow')
  response.headers.set('x-frame-options','DENY')
  response.headers.set('x-content-type-options','nosniff')
  response.headers.set('referrer-policy','no-referrer')
  response.headers.set('content-security-policy',"base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; connect-src 'self'; script-src 'self' 'unsafe-inline'")
  return response
 },
 async scheduled(event,env,ctx){
 if(env.GARI_MODE==='live'&&(!validLive(env)||!await liveDB(env)))return
 if(event.cron==='*/5 * * * *'){ctx.waitUntil(dispatch11(env,dishReturns));return}
 ctx.waitUntil(Promise.all([purge(env),prune10(env),refresh(env),dispatch11(env,dishReturns),...(env.GARI_MODE!=='live'&&event.cron==='0 9 * * *'?[schedule(env)]:[])]))}
}

function validLive(env){
 try{
  return env.STAFF_KEY?.trim().length>=10&&env.ABUSE_KEY?.length>=32&&env.PUBLIC_URL===new URL(env.PUBLIC_URL).origin&&env.PUBLIC_URL.startsWith('https://')&&new URL(env.PRIVACY_URL).protocol==='https:'
 }catch{return false}
}
async function liveDB(env){
 const [check]=await env.DB.batch([env.DB.prepare('SELECT live FROM origin10 WHERE slot=?').bind(1)])
 return check.results[0]?.live===1
}
