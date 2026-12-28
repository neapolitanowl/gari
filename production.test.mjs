import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {DB} from './local-db.mjs'
import worker from './pilot.mjs'
import {prune10} from './insights.mjs'
import {dishReturns} from './returning.mjs'
const origin='https://restaurant.invalid'
const env={DB,PUBLIC_URL:origin,GARI_MODE:'live',PRIVACY_URL:origin+'/privacy-policy',ABUSE_KEY:crypto.randomUUID(),STAFF_KEY:crypto.randomUUID(),SUPABASE_URL:'https://demo.supabase.co',SUPABASE_PUBLISHABLE_KEY:'mock',AUTH_METHODS:'phone'}
const jobs=[],ctx={waitUntil:p=>jobs.push(p)}
const call=async(path,body,cookie='',config=env)=>{
 const req=new Request(origin+path,{method:body?'POST':'GET',headers:{origin,cookie,'x-gari':'demo','x-gari-member':cookie?'yes':'no','content-type':'application/json','cf-connecting-ip':'192.0.2.4','user-agent':'Firefox/100 Windows'},body:body&&JSON.stringify(body)})
 req.cf={country:'IT',region:'Campania'}
 const response=await worker.fetch(req,config,ctx)
 await Promise.all(jobs.splice(0))
 return response
}
const sql=async(s,...v)=>(await DB.batch([DB.prepare(s).bind(...v)]))[0].results
const cookie=r=>r.headers.get('set-cookie').split(';')[0]
assert.equal((await call('/api/guest')).status,503)
for(const op of readFileSync('live.sql','utf8').split(';').filter(s=>s.trim()))await sql(op)
const owner=cookie(await call('/auth/staff',{username:'nello',password:env.STAFF_KEY}))
const sala=async()=> (await call('/api/sala',null,owner)).json()
const read=async()=>(await call('/api/guest')).json()
assert.equal((await call('/',null,'',{...env,PRIVACY_URL:''})).status,503)
assert.equal((await call('/')).headers.get('x-robots-tag'),null)
assert.equal((await read()).board.items.length,0)
const date=new Date((await sala()).today)
date.setUTCDate(date.getUTCDate()+7+(9-date.getUTCDay())%7)
const day=date.toISOString().slice(0,10)
const visit={op:'visit',channel:'web',slot:'21:00',status:'pending',day,party:5,email:'a@example.invalid',name:'A'}
assert.equal((await call('/api/guest',visit)).status,409)
assert.equal((await call('/api/sala',{action:'room',total:8,seats:4,day:'*'},owner)).status,200)
console.log('PASS live configuration, empty catalogue, no bookings before capacity is set')
for(let n=0;n<5;n++){
 const r=await call('/api/guest',{...visit,name:'Persona '+n,email:n+'@example.invalid',context:n===0?{allowed:true,screen:'small',source:'social'}:null})
 assert.equal(r.status,200)
}
const bookings=(await sala()).visits
assert.equal(bookings.filter(v=>v.checkNetwork&&v.networkCount===5&&v.similarCount===5).length,5)
assert(bookings.every(v=>v.country==='IT'&&v.region==='Campania'&&v.browser==='Firefox'&&v.platform==='Windows'))
assert.equal(new Set((await sala()).users.map(u=>u.group11)).size,1)
assert.equal(bookings.filter(v=>v.region==='Campania'&&v.screen==='small').length,1)
assert(bookings.every(v=>v.ip==='192.0.2.4'))
assert(!JSON.stringify(await read()).includes('192.0.2.4'))
assert(bookings.every(v=>!('net' in v)&&!('client' in v)))
assert.equal((await read()).visits.length,0)
await sql('UPDATE signals10 SET stamp=?',Date.now()-90000000)
assert(!(await sala()).visits.some(v=>v.checkNetwork))
assert.equal(new Set((await sala()).users.map(u=>u.group11)).size,5)
assert(!(await sala()).visits.some(v=>v.browser||v.region||v.ip||v.city))
await prune10(env)
assert.equal((await sql('SELECT * FROM signals10')).length,0)
console.log('PASS five names, network and browser flags, automatic context, 24-hour expiry')
const traffic={id:crypto.randomUUID(),hits:1,seconds:0,source:'social',entry:'lavagna',lang:'en'}
assert.equal((await call('/api/traffic',traffic)).status,400)
traffic.consent=true
assert.equal((await call('/api/traffic',traffic)).status,200)
await sql('UPDATE visits10 SET created=?',Date.now()-60000)
assert.equal((await call('/api/traffic',{...traffic,hits:3,seconds:45})).status,200)
assert.equal((await call('/api/insights')).status,403)
assert.equal((await call('/api/insights?group=account',null,owner)).status,400)
const report=await (await call('/api/insights?group=region&days=30',null,owner)).json()
assert.deepEqual(report.segments[0],{label:'Campania',sessions:1,views:3,duration:45,total:45})
console.log('PASS consent, staff-only reports, session deduplication, visible time and region')
const original=globalThis.fetch,phone='+15005550006',messages=[]
globalThis.fetch=async(url,opt)=>{
 if(url.endsWith('/user'))return Response.json({id:'mock',phone:phone.slice(1),phone_confirmed_at:'today'})
 if(url.includes('supabase.co'))return Response.json({access_token:'mock'})
 if(url.includes('twilio.com')){messages.push(new URLSearchParams(opt.body));return Response.json({sid:'test',status:'queued'})}
 throw Error('network disabled')
}
try{
 const guest=cookie(await call('/auth/verify',{kind:'phone',target:phone,code:'123456'}))
 const board=async a=>{
  const response=await call('/api/guest',{op:'board',version:(await read()).board.version,...a},owner)
  assert.equal(response.status,200)
  return (await response.json()).board.items[0]
 }
 const dish=await board({action:'dish',name:'Provola furai',price:'12',active:false})
 const watch=async enabled=>assert.equal((await call('/api/guest',{op:'prefs',prefs:{dates:[],dishAlerts:enabled,watches:[dish.id]}},guest)).status,200)
 const back=()=>board({action:'bulk',rows:[{name:dish.name,price:'12'}]})
 const remove=()=>board({...dish,action:'edit',active:false})
 await watch(true)
 Object.assign(env,{ALLOW_SEND:'YES',WHATSAPP_FROM:'+15005550007',TWILIO_ACCOUNT_SID:'AC'+'a'.repeat(32),TWILIO_AUTH_TOKEN:'mock',DISH_TEMPLATE:'HX'+'b'.repeat(32)})
 await back()
 assert.equal(messages.length,0)
 env.ALLOW_DISH_SEND='YES'
 await dishReturns(env)
 assert.equal(messages.length,0)
 await remove();await back()
 await Promise.all([dishReturns(env),dishReturns(env)])
 await back()
 assert.equal(messages.length,1)
 assert.equal(messages[0].get('To'),'whatsapp:'+phone)
 await remove();await watch(false);await back()
 assert.equal(messages.length,1)
 await remove();await watch(true);await back()
 assert.equal(messages.length,2)
 const event={action:'event',date:day,title:'Serata speciale',price:'42',rows:[{id:dish.id},{name:'Dolce',price:'7'}],notes:'Vino incluso'}
 const opt=async yes=>assert.equal((await call('/api/guest',{op:'prefs',eventOpt:yes,prefs:{dates:[],offers:yes}},guest)).status,200)
 const settings=async(key,enabled)=>board({action:'service',key,enabled})
 env.EVENT_TEMPLATE='HX'+'c'.repeat(32)
 env.ALLOW_EVENT_SEND='YES'
 await board({...event,title:'Senza iscritti'})
 assert.equal(messages.length,2)
 await opt(true)
 assert((await (await call('/api/sala',null,owner)).json()).users.some(u=>u.offers))
 await board(event)
 const ev=(await read()).board.events[0]
 assert.equal(ev.rows[0].name,dish.name)
 assert.equal(ev.price,'42')
 assert.equal(messages.length,3)
 assert.equal(messages.at(-1).get('ContentSid'),env.EVENT_TEMPLATE)
 assert.equal(JSON.parse(messages.at(-1).get('ContentVariables'))['3'],origin+'/#evento/'+ev.id)
 await board({...event,id:ev.id,price:'50'})
 assert.equal(messages.length,3)
 await settings('events',false)
 assert.equal((await read()).board.events.length,0)
 await settings('events',true)
 await settings('promos',false)
 await board({...event,title:'Senza messaggi'})
 await settings('promos',true)
 assert.equal(messages.length,3)
 await opt(false)
 await board({...event,title:'Dopo revoca'})
 assert.equal(messages.length,3)
 await opt(true)
 await settings('booking',false)
 assert.equal((await call('/api/guest',visit)).status,409)
 await settings('booking',true)
 assert.equal((await call('/api/guest',{op:'board',action:'service',key:'events',enabled:false},guest)).status,403)
 await board({action:'event',id:ev.id,remove:true})
 assert(!(await read()).board.events.some(e=>e.id===ev.id))
 console.log('PASS event publications, menu snapshots, service switches, no duplicate sends, explicit opt-in and revocation')
 const url=origin+'/hooks/whatsapp'
 const stop=signature=>worker.fetch(new Request(url,{method:'POST',headers:{'x-twilio-signature':signature},body:new URLSearchParams({From:'whatsapp:'+phone,Body:'STOP'})}),env,ctx)
 assert.equal((await stop('bad')).status,403)
 assert.equal((await stop(createHmac('sha1',env.TWILIO_AUTH_TOKEN).update(url+'BodySTOPFromwhatsapp:'+phone).digest('base64'))).status,200)
 await remove();await back();await board({...event,title:'Dopo STOP'});assert.equal(messages.length,3)
 assert(!(await (await call('/api/sala',null,owner)).json()).users.some(u=>u.offers))
 assert.equal((await call('/auth/logout',{},guest)).status,200)
 assert.equal((await (await call('/api/guest',null,guest)).json()).signedIn,false)
 assert.equal((await call('/auth/logout',{},owner)).status,200)
 assert.equal((await call('/api/sala',null,owner)).status,403)
 console.log('PASS real-mode alert workflow with mocked providers, concurrent claims, withdrawal, signed STOP and both logouts')
}finally{globalThis.fetch=original}
