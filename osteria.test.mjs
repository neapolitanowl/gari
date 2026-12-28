import assert from 'node:assert/strict'
import {DB} from './local-db.mjs'
import worker from './pilot.mjs'
import {dishReturns} from './returning.mjs'
import {deliver,missingWA} from './channels.mjs'
import {room} from './room.mjs'
const origin='https://pilot.invalid'
const env={DB,STAFF_KEY:crypto.randomUUID().slice(0,10),SUPABASE_URL:'https://project.supabase.co',SUPABASE_PUBLISHABLE_KEY:'mock',AUTH_METHODS:'google,facebook,phone'}
const request=(path,body,session='',config=env)=>worker.fetch(new Request(origin+path,{method:body?'POST':'GET',headers:{cookie:session,origin,'content-type':'application/json','x-gari':'demo','x-gari-member':session?'yes':'no'},body:body&&JSON.stringify(body)}),config,{waitUntil(){}})
const cookie=r=>r.headers.get('set-cookie').split(';')[0]
const credentials={username:'nello',password:env.STAFF_KEY}
assert.equal((await request('/auth/staff',credentials,'',{...env,STAFF_KEY:'123456789'})).status,503)
const owner=cookie(await request('/auth/staff',credentials))
const panel=(body,session=owner)=>request('/api/sala',body,session)
const guest=(body,session)=>request('/api/guest',body,session)
const view=async()=> (await panel()).json()
const original=globalThis.fetch
const mobile='+15005550006'
let actor='google',messages=[]
globalThis.fetch=async(url,opt)=>{
 const t=String(url)
 if(t.endsWith('/user'))return Response.json(actor==='phone'?{id:'phone',phone_confirmed_at:'today',phone:mobile.slice(1),app_metadata:{provider:'phone'}}:
 {id:actor,email:actor+'@example.invalid',email_confirmed_at:'today',identities:[{provider:actor}],app_metadata:{provider:actor}})
 if(t.includes('twilio.com')){messages.push(opt);return Response.json({sid:'test',status:'queued'})}
 if(t.includes('supabase.co'))return Response.json({access_token:'test'})
 throw Error('network unavailable')
}
async function login(provider){
 actor=provider
 const start=await request('/auth/start?provider='+provider)
 const finish=await request('/auth/callback?code=stub',null,cookie(start))
 return cookie(finish)
}
try{
for(const provider of ['google','facebook']){
 const guestSession=await login(provider)
 const user=(await view()).users.find(u=>u.provider===provider)
 const command={account:user.account,action:'role',grant:true,email:user.email}
 assert.equal((await panel(command,guestSession)).status,403)
 assert.equal((await panel({...command,email:'wrong@example.invalid'})).status,400)
 assert.equal((await panel(command)).status,200)
 assert.equal((await panel(null,guestSession)).status,403)
 const manager=await login(provider)
 const data=await (await panel(null,manager)).json()
 assert.equal(data.owner,false)
 assert.equal((await panel({...command,grant:false},manager)).status,403)
 assert.equal((await panel({...command,grant:false})).status,200)
 assert.equal((await panel(null,manager)).status,403)
}
console.log('PASS 10-character staff password, Google and Facebook promotion, owner-only roles and immediate revocation (mock OAuth)')
const day='2099-05-13'
const capacity={action:'room',day:'*',total:2,seats:2}
assert.equal((await panel(capacity)).status,200)
for(const name of ['Gino','Lina'])assert.equal((await guest({op:'phoneBooking',day,slot:'20:00',party:3,name,email:'test@example.invalid'},owner)).status,200)
const rows=(await view()).visits
const confirm=v=>panel({action:'status',account:v.guest,day,slot:v.slot,party:v.party,before:'pending',status:'done'})
assert.deepEqual((await Promise.all(rows.map(confirm))).map(r=>r.status).sort(),[200,409])
assert.equal((await room(DB,day)).used[day],2)
assert.equal((await panel({...capacity,day,total:1})).status,409)
assert.equal((await panel({...capacity,day,total:4})).status,200)
const waiting=(await view()).visits.find(r=>r.status==='pending')
assert.equal((await confirm(waiting)).status,200)
console.log('PASS competing confirmations, table units, and date overrides')
let version=0
const save=async data=>{
 const r=await guest({op:'board',version, ...data},owner)
 assert.equal(r.status,200)
 version++
 return (await r.json()).board
}
const wine=(await save({action:'wine',name:'Fiano',tags:'provola',type:'bianco',price:'30',available:true})).wines[0]
const dish=(await save({action:'dish',name:'Provola Furai',price:'15',wine:wine.id})).items[0]
await save({...dish,action:'edit',active:false})
actor='phone'
const customer=cookie(await request('/auth/verify',{kind:'phone',target:mobile,code:'123456'}))
const watch={op:'prefs',prefs:{dates:[],watches:[dish.id],dishAlerts:true}}
assert.equal((await guest(watch,customer)).status,200)
const bulk={action:'bulk',rows:[{name:'Provola  FURAI',price:'18,50'}]}
const board=await save(bulk)
assert.equal(board.items[0].id,dish.id)
assert.equal(board.items[0].wine,wine.id)
assert.equal(board.items[0].cycle,2)
await save(bulk)
assert.equal((await view()).notices[0].n,1)
assert.equal((await request('/api/past',{version},customer)).status,403)
assert.equal((await request('/api/past',{version},owner)).status,200)
assert.equal((await guest({op:'board',action:'bulk',version,rows:[...bulk.rows,...bulk.rows]},owner)).status,400)
console.log('PASS retained dish identity, cellar, import, deduplication, history and one alert per return')
const wa={...env,ALLOW_SEND:'YES',TEST_MOBILE:mobile,WHATSAPP_FROM:mobile,TWILIO_ACCOUNT_SID:'AC'+'1'.repeat(32),TWILIO_API_KEY_SID:'SK'+'1'.repeat(32),TWILIO_API_KEY_SECRET:'mock',TEST_OPT_IN:'YES',ALLOW_DISH_TEST:'YES',ALLOW_LAB:'YES',DISH_TEMPLATE:'HX'+'2'.repeat(32),WA_LIMIT:1}
assert.equal(missingWA(wa).length,0)
assert(missingWA({...wa,TWILIO_ACCOUNT_SID:wa.TWILIO_API_KEY_SID}).length>0)
await dishReturns({...wa,TEST_MOBILE:'+15005550007'})
await dishReturns({...wa,TEST_OPT_IN:'NO'})
assert.equal(messages.length,0)
await dishReturns(wa)
await dishReturns(wa)
assert.equal(messages.length,1)
assert.equal(new URLSearchParams(messages[0].body).get('ContentSid'),wa.DISH_TEMPLATE)
assert.equal(atob(messages[0].headers.Authorization.slice(6)),wa.TWILIO_API_KEY_SID+':mock')
await assert.rejects(deliver('whatsapp','test',wa),/Trial limit/)
await save({...dish,action:'edit',active:false})
await save(bulk)
await guest({...watch,prefs:{...watch.prefs,dishAlerts:false}},customer)
await dishReturns({...wa,WA_LIMIT:3})
assert.equal(messages.length,1)
console.log('PASS Twilio key pair, opt-in and withdrawal, allowed phone, template, deduplication and hard limit (mock)')
const photo=session=>worker.fetch(new Request(origin+'/api/photo',{method:'POST',headers:{cookie:session,'x-gari':'demo',origin,'content-type':'image/jpeg'},body:'mock'}),{...env,AI:{async toMarkdown(){return {format:'text',data:'Provola 18 €'}}}},{})
assert.equal((await photo(customer)).status,403)
assert.equal((await (await photo(owner)).json()).draft,'Provola 18 €')
assert.equal((await (await guest()).json()).board.version,version)
const scan=async response=>worker.fetch(new Request(origin+'/api/photo',{method:'POST',headers:{cookie:owner,'x-gari':'demo',origin,'content-type':'image/jpeg'},body:'mock'}),{...env,AI:{async run(model,input){
 assert.equal(model,'@cf/meta/llama-3.2-11b-vision-instruct')
 assert.equal(input.image,'data:image/jpeg;base64,bW9jaw==')
 assert.equal(input.messages[0].role,'user')
 return {response}
}}},{})
assert.deepEqual(await (await scan('Ramen € 19')).json(),{draft:'Ramen € 19',confident:false,complete:true})
assert.equal((await (await scan('Ramen € ?')).json()).complete,false)
assert.equal((await scan('')).status,422)
console.log('PASS Workers AI request, uncertain text and empty photo response (mock)')
console.log('PASS photo import restricted to staff, draft only (mock AI)')
}finally{globalThis.fetch=original}
