import {buckets,limit} from './account.mjs'
const day=ms=>new Date(ms).toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'})
const region=req=>String(req.cf?.region||'—').slice(0,60)
const reply=(out,status=200)=>Response.json(out,{status,headers:{'cache-control':'no-store'}})
const enc=new TextEncoder()
export async function securitySignals(req,env,cmd){
 const ip=req.headers.get('cf-connecting-ip'),secret=env.ABUSE_KEY||env.STAFF_KEY
 const b=buckets(req,cmd.context||{})
 let net=null
 if(ip&&secret){
  const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
  net=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode('booking-v1|'+ip)))))
 }
 const share=cmd.context?.allowed===true
 return {net,client:b.browser+'/'+b.os,region:share?region(req):null,screen:share?b.screen:null}
}
export function decorateSignals(users,visits){
 const groups=new Map()
 for(const v of visits){
  if(v.net&&v.channel==='web'){
   if(!groups.has(v.net))groups.set(v.net,new Map())
   const name=(users.get(v.guest)?.name||'').toLowerCase().trim().replace(/\s+/g,' ')
   if(name)groups.get(v.net).set(name,{name:users.get(v.guest).name,client:v.client})
  }
 }
 for(const v of visits){
  const group=v.channel==='web'&&groups.get(v.net)
  if(group?.size>1){
   const rows=[...group.values()]
   v.networkCount=rows.length
   v.similarCount=v.client==='other/other'?0:rows.filter(r=>r.client===v.client).length
   v.checkNetwork=rows.length>=3
   v.related=rows.slice(0,12).map(r=>r.name)
  }
  delete v.net;delete v.client
 }
}
export async function traffic(req,env,body){
 if(body.consent!==true||!/^[a-f0-9-]{36}$/.test(body.id)||typeof body.id!=='string'||
  !Number.isInteger(body.hits)||body.hits<1||body.hits>500||!Number.isInteger(body.seconds)||body.seconds<0||body.seconds>14400)return reply({},400)
 if(!await limit(req,env,'traffic',180))return reply({},429)
 const time=Date.now(),b=buckets(req,body)
 const allowed=(v,options)=>options.includes(v)?v:options[0]
 await env.DB.batch([env.DB.prepare(`INSERT INTO visits10 VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)
 ON CONFLICT(id) DO UPDATE SET hits=max(hits,excluded.hits),seconds=max(seconds,min(?,CAST((excluded.created-created)/1000 AS INTEGER)+2))`)
 .bind(body.id,day(time),time,body.hits,0,b.country,region(req),b.browser,b.os,b.referral,b.screen,
 allowed(body.entry,['home','chi-siamo','lavagna','gallery','voices','directions','ritorni']),allowed(body.lang,['it','en','de','fr','es']),body.seconds)])
 return reply({ok:true})
}
export async function report(env,url){
 const days=Number(url.searchParams.get('days'))||7
 const group=url.searchParams.get('group')||'region'
 const focus=url.searchParams.get('date')
 if(![1,7,30].includes(days)||!['country','region','browser','platform','screen','entry','source','lang'].includes(group))return reply({},400)
 const today=day(Date.now()),first=new Date(Date.parse(today)-(days-1)*86400000).toISOString().slice(0,10)
 if(focus&&(!/^\d{4}-\d\d-\d\d$/.test(focus)||focus<first||focus>today))return reply({},400)
 const metrics='count(*) AS sessions,sum(hits) AS views,round(avg(seconds)) AS duration,sum(seconds) AS total'
 const [daily,segments]=await env.DB.batch([
  env.DB.prepare(`SELECT day,${metrics} FROM visits10 WHERE day BETWEEN ? AND ? GROUP BY day ORDER BY day`).bind(first,today),
  env.DB.prepare(`SELECT ${group} AS label,${metrics} FROM visits10 WHERE day BETWEEN ? AND ? GROUP BY ${group} ORDER BY sessions DESC LIMIT 40`).bind(focus||first,focus||today)])
 return reply({daily:daily.results,segments:segments.results,today})
}
export async function prune10(env){
 const now=Date.now()
 await env.DB.batch([env.DB.prepare('DELETE FROM signals10 WHERE stamp<=?').bind(now-86400000),
 env.DB.prepare('DELETE FROM visits10 WHERE created<=?').bind(now-30*86400000),
 env.DB.prepare('DELETE FROM claimed10 WHERE stamp<=?').bind(now-30*86400000)])
}
