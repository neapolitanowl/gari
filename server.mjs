import {archive13,updateCatalog,journal,allergenCodes,newBoard12} from './catalog.mjs'
function bookingText(who,v,p){
 const match=p?.share&&p.dates.find(e=>e.type!=='return'&&e.date===v.day.slice(5))
 const kind=match?({birthday:'Compleanno',anni:'Anniversario',family:'Compleanno in famiglia',gf:'Compleanno della compagna',partner:'Compleanno del partner',friend:'Compleanno di un amico',other:'Onomastico',degree:'Laurea',wedding:'Matrimonio'}[match.type]||'Ricorrenza'):''
 const action={pending:'Richiama prima di confermare. Nessun tavolo bloccato.',waiting:'Lista di attesa. Nessun tavolo bloccato.',done:'Confermata nella prova.',cancelled:'Richiesta annullata.',visited:'Presenza registrata.',missed:'Assenza registrata.'}[v.status]
 const when=new Date(v.day+'T12:00:00Z').toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Rome'})
 return ['GARI · PROVA · '+who+' · '+(v.channel==='phone'?'telefono':'sito'),when+' · ore '+v.slot+' · '+v.party+' persone','Recapito di prova · '+(v.status==='done'?'verifica simulata':'numero non verificato'),action,kind?kind+' segnalato per la cena. Chiedi in privato se gradiscono un pensiero.':''].filter(Boolean).join('\n')
}
const json=(d,status=200)=>Response.json(d,{status,headers:{'cache-control':'no-store'}})
const isDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
function dining12(v){
 if(!v)return null
 const codes=allergenCodes(v.codes)
 const note=typeof v.note==='string'?v.note.trim():''
 if(!note&&!codes.length)return null
 if(note.length>180||v.consent!==true)throw Error('consent')
 return {codes,note,consent:true}
}
function clean(p,today){
 if(!p||!Array.isArray(p.dates)||p.dates.length>24) throw Error('data')
 const dates=p.dates.map(e=>{
 if(!['birthday','gf','partner','anni','friend','family','other','custom','degree','wedding','xmas','return'].includes(e.type)) throw Error('type')
 if(e.type==='return'?!isDate(e.date):!isDate('2028-'+e.date)) throw Error('day')
 return {type:e.type,date:e.date,label:typeof e.label==='string'?e.label.trim().slice(0,60):''}})
 const watches=[...new Set((p.watches||[]).filter(x=>typeof x==='string'&&/^[a-z0-9-]{1,38}$/.test(x)))].slice(0,505)
 const out={dates,watches,dishAlerts:p.dishAlerts===true,share:p.share===true,offers:p.offers===true,greetings:p.greetings===true,regular:!!p.regular&&p.offers===true,lang:['it','en','fr','es','de'].includes(p.lang)?p.lang:'it'}
 if(p.dining)out.dining=dining12(p.dining)
 return out
}
function plan(p,today,visits){
 const queue=[],occupied=new Set(visits.filter(v=>['done','pending','waiting','visited'].includes(v.status)).map(v=>v.day))
 const push=(due,type,kind)=>{if(due>=today&&!queue.some(x=>x.due===due&&x.kind===kind&&x.type===type))queue.push({due,type,kind})}
 if(p.greetings)for(const [type,md] of [['xmas','12-25'],['year','01-01'],['august','08-15']]){
 const y=Number(today.slice(0,4))+(md<today.slice(5)?1:0)
 push(y+'-'+md,type,'greet')
 }
 for(const e of p.dates){
 if(e.type==='return'){if(p.offers&&!occupied.has(e.date))push(e.date,e.type,'welcome');continue}
 for(let y=+today.slice(0,4);y<=+today.slice(0,4)+4;y++){
 const d=y+'-'+e.date;if(!isDate(d)||d<today)continue
 const before=new Date(Date.parse(d)-2*864e5).toISOString().slice(0,10)
 if(p.offers&&!occupied.has(d)&&e.type!=='xmas')push(before,e.type,'invite')
 if(p.greetings)push(d,e.type,'greet')
 if(before>=today)break
 }}
 if(p.regular){
 const prev=new Date(today);prev.setUTCDate(0)
 const count=visits.filter(v=>v.day.startsWith(prev.toISOString().slice(0,7))&&v.status==='visited'&&new Date(v.day).getUTCDay()===6).length
 if(count>=2){
 const next=new Date(today);next.setUTCDate(next.getUTCDate()+(6-next.getUTCDay()+7)%7)
 if(+next<Date.parse(today)+2*864e5)next.setUTCDate(next.getUTCDate()+7)
 const sat=next.toISOString().slice(0,10)
 if(!occupied.has(sat)&&!queue.some(q=>q.kind!=='greet'&&Math.abs(Date.parse(q.due)-(+next-2*864e5))<7*864e5))push(new Date(+next-2*864e5).toISOString().slice(0,10),'saturday','regular')
 }}
 return queue.sort((a,b)=>a.due.localeCompare(b.due))
}
async function records(req,env){
 const uid=req.headers.get('oai-authenticated-user-id')
 if(!uid)return json({error:'private'},401)
 if(!env.DB)return json({error:'offline'},503)
 const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'})
 const who=new URL(req.url).searchParams.get('demo')||'Marco'
 if(!['Marco','Anna','Yuki'].includes(who))return json({},400)
 const prep=(sql,...args)=>env.DB.prepare(sql).bind(uid,env.ACCOUNT||'demo-'+who.toLowerCase(),...args)
 const get=async()=>{const [p,v]=await env.DB.batch([prep('SELECT settings FROM gari_guests WHERE scope=? AND guest=?'),prep('SELECT day,channel,status,party,slot FROM gari_visits WHERE scope=? AND guest=? ORDER BY day DESC LIMIT 100')]);return {prefs:p.results[0]?JSON.parse(p.results[0].settings):null,visits:v.results}}
 const staff=env.PILOT_ROLE!=='guest'&&!env.PUBLIC_VIEW
 const bsql=(sql,...args)=>env.DB.prepare(sql).bind(uid,'sala',...args)
 const board=async()=>{
  const [r]=await env.DB.batch([bsql('SELECT settings FROM gari_guests WHERE scope=? AND guest=?')])
  return archive13(r.results.length?JSON.parse(r.results[0].settings):newBoard12(env.LIVE))
 }
 const response=async()=>{
 const data=await board()
 if(!staff){
  delete data.dismissed12
  data.events=data.services?.events===false?[]:(data.events||[]).filter(e=>e.date>=today&&(!e.source12||data.services?.social!==false))
  if(data.services?.events===false)delete data.special
 }
 if(!staff&&data.wines){data.hasCellar=!!data.wines.length;data.wines=data.wines.filter(w=>w.available)}
 if(env.PUBLIC_VIEW)return json({live:!!env.LIVE,broadcast:!!env.BROADCAST&&data.services?.dishes!==false,eventsReady:!!env.EVENT_SEND&&data.services?.events!==false&&data.services?.promos!==false,privacy:env.PRIVACY,room:env.ROOM,staticMap:!!env.STATIC_MAP,board:data,staff:false,visits:[],prefs:null,queue:[],pilot:true,providers:env.PROVIDERS||[],signedIn:false})
 const info=await get()
 if(env.ACCOUNT&&info.prefs&&env.LIVE){
  const [opt]=await env.DB.batch([env.DB.prepare('SELECT account FROM opt11 WHERE account=? AND phone=?').bind(env.ACCOUNT,'+'+String(env.VERIFIED?.phone||'').replace(/^\+/,''))])
  info.prefs.offers=!!opt.results.length
 }
 let admin
 if(staff){
 const [people,bookings]=await env.DB.batch([env.DB.prepare("SELECT guest,settings FROM gari_guests WHERE scope=? AND guest != 'sala'").bind(uid),env.DB.prepare("SELECT * FROM gari_visits WHERE scope=? AND day>=? ORDER BY day,slot LIMIT 60").bind(uid,today)])
 const map=Object.fromEntries(people.results.map(x=>[x.guest,JSON.parse(x.settings)]))
 const name=k=>({ 'demo-marco':'Marco','demo-anna':'Anna','demo-yuki':'Yuki' }[k]||'Gari '+k.slice(-6))
 admin={notices:bookings.results.map(v=>bookingText(name(v.guest),v,map[v.guest])),watched:Object.fromEntries(data.items.map(i=>[i.id,Object.keys(map).filter(k=>map[k].watches?.includes(i.id)).map(name)]))}
 }
 return json({...info,live:!!env.LIVE,broadcast:!!env.BROADCAST&&data.services?.dishes!==false,eventsReady:!!env.EVENT_SEND&&data.services?.events!==false&&data.services?.promos!==false,privacy:env.PRIVACY,room:env.ROOM,staticMap:!!env.STATIC_MAP,board:data,staff,admin,pilot:!!env.PILOT_ROLE,providers:env.PROVIDERS||[],signedIn:!!env.ACCOUNT&&!env.VISITOR,visitor:!!env.VISITOR,verified:env.VERIFIED,displayName:env.DISPLAY_NAME||'',alias:env.ACCOUNT?"Gari "+env.ACCOUNT.slice(-6):null,queue:staff&&info.prefs?plan(info.prefs,today,info.visits):[]})
 }
 if(req.method==='GET')return response()
 if(env.PUBLIC_VIEW)return json({},403)
 if(req.method!=='POST'||req.headers.get('content-type')!=='application/json'||req.headers.get('x-gari')!=='demo')return json({},403)
 const body=await req.text();if(body.length>32768)return json({},413)
 let a;try{a=JSON.parse(body)}catch{return json({},400)}
 if(body.length>10000&&a?.op!=='prefs')return json({},413)
 let {prefs,visits}=await get()
 const ops=[]
 if(a?.op==='board'){
 if(!staff)return json({},403)
 const data=await board()
 const before=structuredClone(data.items)
 if(a.version!==data.version)return json({error:'refresh'},409)
 if(a.action==='service'&&!env.OWNER)return json({},403)
 if(a.action==='day'){
 if(!isDate(a.day))return json({},400)
 if(!data.closed.includes(a.day)){
 const [check]=await env.DB.batch([env.DB.prepare("SELECT 1 FROM gari_visits WHERE scope=? AND day=? AND status IN ('done','pending','waiting') LIMIT 1").bind(uid,a.day)])
 if(check.results.length)return json({error:'booked'},409)
 data.closed.push(a.day)
 }else data.closed=data.closed.filter(d=>d!==a.day)
 }else if(a.action==='publish'){
 const e=a.entry
 if(!e||!['article','review'].includes(e.kind)||![e.where,e.who,e.text?.it].every(x=>typeof x==='string'&&x.trim())||typeof e.url!=='string'||e.url.length>450)return json({},400)
 try{const link=new URL(e.url);if(link.protocol!=='https:'||link.username||link.password)throw Error()}catch{return json({},400)}
 const t=Object.fromEntries(['it','en','es','fr','de'].map(k=>[k,typeof e.text[k]==='string'?e.text[k].trim().slice(0,115):'']))
 data.editorial=[{kind:e.kind,who:e.who.slice(0,70),where:e.where.slice(0,50),title:Object.fromEntries(['it','en','de','es','fr'].map(k=>[k,(k==='it'?e.who:typeof e.title?.[k]==='string'?e.title[k]:'').slice(0,80)])),date:isDate(e.date)&&e.date<=today?e.date:today,text:t,url:e.url},...(data.editorial||[])].slice(0,12)
 }else if(a.action==='unpublish'&&Number.isInteger(a.index)){data.editorial?.splice(a.index,1)
 }else if(a.action==='sample'){data.hideSample=!data.hideSample}
 else if(['wine','edit','bulk','dish','special','service','event','historic'].includes(a.action)){
  if(!updateCatalog(data,a,today))return json({},400)
 }else return json({},400)
 data.revision=crypto.randomUUID()
 const previous=data.version;data.version++
 const [changed]=await env.DB.batch([bsql('INSERT INTO gari_guests (scope,guest,settings,changed) VALUES(?,?,?,?) ON CONFLICT(scope,guest) DO UPDATE SET settings=excluded.settings,changed=excluded.changed WHERE gari_guests.changed=? RETURNING changed',JSON.stringify(data),data.version,previous),...journal(env.DB,data,before,a.action,uid,data.services?.dishes===false||env.LIVE&&!env.BROADCAST?'paused':'preview',
 env.EVENT_SEND&&a.action==='event'&&!a.id&&data.services?.events!==false&&data.services?.promos!==false)])
 if(!changed.results.length)return json({},409)
 return response()
 }
 if(a?.op==='reset'){
 if(!staff&&env.ACCOUNT)return json({},403)
 await env.DB.batch(['gari_guests','gari_visits','gari_reminders','event_source11'].map(t=>prep('DELETE FROM '+t+' WHERE scope=? AND guest=?')))
 return response()
 }else if(a?.op==='prefs'){
 try{prefs=clean(a.prefs,today)}catch{return json({},400)}
 if(env.LIVE&&env.ACCOUNT){
  const phone='+'+String(env.VERIFIED?.phone||'').replace(/^\+/,'')
  if(!prefs.offers){
   ops.push(env.DB.prepare('DELETE FROM opt11 WHERE account=?').bind(env.ACCOUNT))
  }else if(a.eventOpt===true&&env.EVENT_SEND&&/^\+[1-9]\d{7,14}$/.test(phone)){
   ops.push(env.DB.prepare(`INSERT INTO opt11 SELECT ?,?,? WHERE NOT EXISTS(SELECT 1 FROM stop10 WHERE phone=?)
    ON CONFLICT(account) DO UPDATE SET phone=excluded.phone,stamp=excluded.stamp WHERE phone!=excluded.phone`)
    .bind(env.ACCOUNT,phone,Date.now(),phone))
  }
  if(prefs.dishAlerts&&/^\+[1-9]\d{7,14}$/.test(phone)&&prefs.watches.length){
   ops.push(env.DB.prepare(`INSERT INTO consent10 VALUES(?,?,?) ON CONFLICT(account) DO UPDATE SET
    phone=excluded.phone,stamp=excluded.stamp WHERE consent10.phone!=excluded.phone`).bind(env.ACCOUNT,phone,Date.now()))
  }else{
   prefs.dishAlerts=false
   ops.push(env.DB.prepare('DELETE FROM consent10 WHERE account=?').bind(env.ACCOUNT))
  }
 }
 ops.push(prep('INSERT OR REPLACE INTO gari_guests (scope,guest,settings,changed) VALUES(?,?,?,?)',JSON.stringify(prefs),Date.now()))
 }else if(a?.op==='visit'){
 const {day,channel,status,party,slot}=a
 if(!staff&&(channel!=='web'||!['pending','waiting','cancelled','done'].includes(status)||day<today))return json({},403)
 const existing=visits.find(v=>v.day===day)
 if(!staff&&existing&&existing.status!=='cancelled'&&status!=='cancelled')return json({},409)
 if(!staff&&status==='cancelled'&&(!existing||!['pending','waiting','done'].includes(existing.status)||existing.channel!=='web'||existing.party!==party||existing.slot!==slot))return json({},403)
 if(['done','pending','waiting'].includes(status)){
  const current=await board()
  if(current.closed.includes(day)||(!staff&&current.services?.booking===false))return json({},409)
  if(env.CONTACT){
   const event=channel==='web'&&current.services?.events!==false&&current.events?.find(e=>e.date===day&&e.id===a.eventId)
   ops.push(event?prep('INSERT OR REPLACE INTO event_source11 VALUES(?,?,?,?,?)',day,event.id,event.title):
     prep('DELETE FROM event_source11 WHERE scope=? AND guest=? AND day=?',day))
  }
 }
 if(!isDate(day)||!['phone','web'].includes(channel)||!['visited','done','waiting','pending','cancelled','missed'].includes(status)||!Number.isInteger(party)||party<1||party>8||!/^2[0-2]:(00|30)$/.test(slot)||(['visited','missed'].includes(status)&&day>today))return json({},400)
 if(env.ACCOUNT&&(env.CONTACT||status==='cancelled')){
  let food
  try{food=status==='cancelled'?null:dining12(a.dining)}catch{return json({},400)}
  ops.push(food?env.DB.prepare('INSERT OR REPLACE INTO dining12 VALUES(?,?,?,?)').bind(env.ACCOUNT,day,Date.now(),JSON.stringify(food)):
   env.DB.prepare('DELETE FROM dining12 WHERE account=? AND day=?').bind(env.ACCOUNT,day))
 }
 if(env.VISITOR_OPS)ops.push(...env.VISITOR_OPS)
 if(env.CONTACT){
  const c=env.CONTACT
  if(c.network)ops.push(env.DB.prepare('INSERT OR REPLACE INTO guest_net12 VALUES(?,?,?,?,?)').bind(env.ACCOUNT,day,Date.now(),c.network.ip,c.network.city),env.DB.prepare('INSERT OR REPLACE INTO requests11 VALUES(?,?,?,?,?)')
   .bind(env.ACCOUNT,day,Date.now(),c.network.country,c.network.source),env.DB.prepare('INSERT OR REPLACE INTO signals10 VALUES(?,?,?,?,?,?,?)')
   .bind(env.ACCOUNT,day,Date.now(),c.network.net,c.network.client,c.network.region,c.network.screen))
  ops.push(env.DB.prepare(`INSERT OR REPLACE INTO contacts8
   (account,day,phone,email,phone_ok,email_ok,created,language,country,browser,platform,referral)
   VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).bind(env.ACCOUNT,day,c.phone,c.email,c.phone_ok,c.email_ok,Date.now(),c.language,c.country,c.browser,c.platform,c.referral))
 }
 visits=[{day,channel,status,party,slot},...visits.filter(v=>v.day!==day)]
 ops.push(prep('INSERT OR REPLACE INTO gari_visits (scope,guest,day,channel,status,party,slot) VALUES(?,?,?,?,?,?,?)',day,channel,status,party,slot))
 }else return json({},400)
 const queue=prefs?plan(prefs,today,visits):[]
 ops.push(prep('DELETE FROM gari_reminders WHERE scope=? AND guest=?'))
 for(const event of queue)ops.push(prep('INSERT INTO gari_reminders (scope,guest,due,occasion,kind,state) VALUES(?,?,?,?,?,?)',event.due,event.type,event.kind,'preview'))
 await env.DB.batch(ops);return response()
}
export default {async fetch(req,env){
 const path=new URL(req.url).pathname
 if(path==='/api/guest')return records(req,env)
 const file=path==='/'?'index.html':path.slice(1)
 if(!Object.hasOwn(assets,file))return new Response('404',{status:404})
 const mime={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript; charset=utf-8',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff:'font/woff',txt:'text/plain'}[file.split('.').pop()]
 return new Response(Uint8Array.from(atob(assets[file]),c=>c.charCodeAt(0)),{headers:{'content-type':mime,'cache-control':'private, max-age=0, must-revalidate','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow'}})
}}

export {plan,bookingText}
