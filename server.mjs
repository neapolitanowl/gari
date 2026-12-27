function bookingText(who,v,p){
 const match=p?.share&&p.dates.find(e=>e.type!=='return'&&e.date===v.day.slice(5))
 const kind=match?({birthday:'Compleanno',anni:'Anniversario',family:'Compleanno in famiglia',gf:'Compleanno della compagna',partner:'Compleanno del partner',friend:'Compleanno di un amico',other:'Onomastico',degree:'Laurea',wedding:'Matrimonio'}[match.type]||'Ricorrenza'):''
 const action={pending:'Richiama prima di confermare. Nessun tavolo bloccato.',waiting:'Lista di attesa. Nessun tavolo bloccato.',done:'Confermata nella prova.',cancelled:'Richiesta annullata.',visited:'Presenza registrata.',missed:'Assenza registrata.'}[v.status]
 const when=new Date(v.day+'T12:00:00Z').toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Rome'})
 return ['GARI · PROVA · '+who+' · '+(v.channel==='phone'?'telefono':'sito'),when+' · ore '+v.slot+' · '+v.party+' persone','Recapito di prova · '+(v.status==='done'?'verifica simulata':'numero non verificato'),action,kind?kind+' segnalato per la cena. Chiedi in privato se gradiscono un pensiero.':''].filter(Boolean).join('\n')
}
const json=(d,status=200)=>Response.json(d,{status,headers:{'cache-control':'no-store'}})
const isDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
function clean(p,today){
 if(!p||!Array.isArray(p.dates)||p.dates.length>24) throw Error('data')
 const dates=p.dates.map(e=>{
 if(!['birthday','gf','partner','anni','friend','family','other','custom','degree','wedding','xmas','return'].includes(e.type)) throw Error('type')
 if(e.type==='return'?!isDate(e.date):!isDate('2028-'+e.date)) throw Error('day')
 return {type:e.type,date:e.date,label:typeof e.label==='string'?e.label.trim().slice(0,60):''}})
 const watches=[...new Set((p.watches||[]).filter(x=>typeof x==='string'&&/^[a-z0-9-]{1,38}$/.test(x)))].slice(0,50)
 const out={dates,watches,share:p.share===true,offers:p.offers===true,greetings:p.greetings===true,regular:!!p.regular&&p.offers===true,lang:['it','en','fr','es','de'].includes(p.lang)?p.lang:'it'}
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
  return r.results.length?JSON.parse(r.results[0].settings):{version:0,closed:[],items:[{id:'dish',name:'Ramen con gallo affumicato e gamberone',price:'24'},{id:'dish2',name:'Polpo affumicato e confettura di rose',price:''},{id:'tarallo',name:'Tarallalero',price:''},{id:'furai',name:'Mozzarella furai',price:''}]}
 }
 const response=async()=>{
 const data=await board()
 if(env.PUBLIC_VIEW)return json({staticMap:!!env.STATIC_MAP,board:data,staff:false,visits:[],prefs:null,queue:[],pilot:true,providers:env.PROVIDERS||[],signedIn:false})
 const info=await get()
 let admin
 if(staff){
 const [people,bookings]=await env.DB.batch([env.DB.prepare("SELECT guest,settings FROM gari_guests WHERE scope=? AND guest != 'sala'").bind(uid),env.DB.prepare("SELECT * FROM gari_visits WHERE scope=? AND day>=? ORDER BY day,slot LIMIT 60").bind(uid,today)])
 const map=Object.fromEntries(people.results.map(x=>[x.guest,JSON.parse(x.settings)]))
 const name=k=>({ 'demo-marco':'Marco','demo-anna':'Anna','demo-yuki':'Yuki' }[k]||'Gari '+k.slice(-6))
 admin={notices:bookings.results.map(v=>bookingText(name(v.guest),v,map[v.guest])),watched:Object.fromEntries(data.items.map(i=>[i.id,Object.keys(map).filter(k=>map[k].watches?.includes(i.id)).map(name)]))}
 }
 return json({...info,staticMap:!!env.STATIC_MAP,board:data,staff,admin,pilot:!!env.PILOT_ROLE,providers:env.PROVIDERS||[],signedIn:!!env.ACCOUNT&&!env.VISITOR,visitor:!!env.VISITOR,verified:env.VERIFIED,displayName:env.DISPLAY_NAME||'',alias:env.ACCOUNT?"Gari "+env.ACCOUNT.slice(-6):null,queue:staff&&info.prefs?plan(info.prefs,today,info.visits):[]})
 }
 if(req.method==='GET')return response()
 if(env.PUBLIC_VIEW)return json({},403)
 if(req.method!=='POST'||req.headers.get('content-type')!=='application/json'||req.headers.get('x-gari')!=='demo')return json({},403)
 const body=await req.text();if(body.length>10000)return json({},413)
 let a;try{a=JSON.parse(body)}catch{return json({},400)}
 let {prefs,visits}=await get()
 const ops=[]
 if(a?.op==='board'){
 if(!staff)return json({},403)
 const data=await board()
 if(a.version!==data.version)return json({error:'refresh'},409)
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
 data.editorial=[{kind:e.kind,who:e.who.slice(0,70),where:e.where.slice(0,50),title:Object.fromEntries(['it','en','de','es','fr'].map(k=>[k,(k==='it'?e.who:typeof e.title?.[k]==='string'?e.title[k]:'').slice(0,80)])),date:today,text:t,url:e.url},...(data.editorial||[])].slice(0,12)
 }else if(a.action==='unpublish'&&Number.isInteger(a.index)){data.editorial?.splice(a.index,1)
 }else if(a.action==='edit'){
 const item=data.items.find(i=>i.id===a.id)
 if(!item||typeof a.name!=='string'||!a.name.trim()||a.name.length>85||typeof a.price!=='string'||!/^\d{1,3}([.,]\d{1,2})?$/.test(a.price)||data.items.some(i=>i!==item&&i.name.toLowerCase()===a.name.trim().toLowerCase()))return json({},400)
 Object.assign(item,{name:a.name.trim(),price:a.price.replace(',','.'),description:String(a.description||'').trim().slice(0,165),active:!!a.active,cycle:(item.cycle||0)+(!item.active&&a.active?1:0)})
 }else if(a.action==='sample'){data.hideSample=!data.hideSample}
 else if(a.action==='dish'){
 const name=typeof a.name==='string'?a.name.trim():''
 if(!name||name.length>85||typeof a.price!=='string'||!/^\d{1,3}([.,]\d{1,2})?$/.test(a.price))return json({},400)
 const old=data.items.find(i=>i.id===a.id||i.name.toLowerCase()===name.toLowerCase())
 const description=typeof a.description==='string'?a.description.trim().slice(0,165):old?.description||''
 if(old)Object.assign(old,{description,price:a.price,active:!!a.active,cycle:(old.cycle||0)+(!old.active&&a.active?1:0)})
 else if(data.items.length<50)data.items.unshift({id:crypto.randomUUID(),name,description,price:a.price.replace(',','.'),active:a.active!==false,cycle:1})
 else return json({},400)
 }else return json({},400)
 const previous=data.version;data.version++
 const [changed]=await env.DB.batch([bsql('INSERT INTO gari_guests (scope,guest,settings,changed) VALUES(?,?,?,?) ON CONFLICT(scope,guest) DO UPDATE SET settings=excluded.settings,changed=excluded.changed WHERE gari_guests.changed=? RETURNING changed',JSON.stringify(data),data.version,previous)])
 if(!changed.results.length)return json({},409)
 return response()
 }
 if(a?.op==='reset'){
 if(!staff&&env.ACCOUNT)return json({},403)
 await env.DB.batch(['gari_guests','gari_visits','gari_reminders'].map(t=>prep('DELETE FROM '+t+' WHERE scope=? AND guest=?')))
 return response()
 }else if(a?.op==='prefs'){
 try{prefs=clean(a.prefs,today)}catch{return json({},400)}
 ops.push(prep('INSERT OR REPLACE INTO gari_guests (scope,guest,settings,changed) VALUES(?,?,?,?)',JSON.stringify(prefs),Date.now()))
 }else if(a?.op==='visit'){
 const {day,channel,status,party,slot}=a
 if(!staff&&(channel!=='web'||!['pending','waiting','cancelled','done'].includes(status)||day<today))return json({},403)
 const existing=visits.find(v=>v.day===day)
 if(!staff&&existing&&existing.status!=='cancelled'&&status!=='cancelled')return json({},409)
 if(!staff&&status==='cancelled'&&(!existing||!['pending','waiting','done'].includes(existing.status)||existing.channel!=='web'||existing.party!==party||existing.slot!==slot))return json({},403)
 if(['done','pending','waiting'].includes(status)&&(await board()).closed.includes(day))return json({},409)
 if(!isDate(day)||!['phone','web'].includes(channel)||!['visited','done','waiting','pending','cancelled','missed'].includes(status)||!Number.isInteger(party)||party<1||party>8||!/^2[0-2]:(00|30)$/.test(slot)||(['visited','missed'].includes(status)&&day>today))return json({},400)
 if(env.VISITOR_OPS)ops.push(...env.VISITOR_OPS)
 if(env.CONTACT){
  const c=env.CONTACT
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
