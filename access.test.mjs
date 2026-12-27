import assert from 'node:assert/strict'
import worker from './pilot.mjs'
import {DB} from './local-db.mjs'

const origin='https://trial.example'
const env={DB,STAFF_KEY:crypto.randomUUID(),GUEST_KEY:crypto.randomUUID()}
const cookie=r=>r.headers.get('set-cookie').split(';')[0]
async function call(path,body,session='',headers={},config=env){
 const res=await worker.fetch(new Request(origin+path,{
  method:body?'POST':'GET',headers:{origin,cookie:session,'content-type':'application/json','x-gari':'demo',...headers},
  body:body?JSON.stringify(body):undefined
 }),config,{})
 assert(!res.headers.has('www-authenticate'))
 return res
}
const profile=async c=>(await call('/api/guest?demo=Anna',null,c)).json()
for(const path of ['/','/mark.png','/main.js','/access.js','/sala.css','/sala.js']){
 const r=await call(path,null,'',{},{});assert.equal(r.status,200)
}
const auth={authorization:'Basic '+btoa('nello:'+env.STAFF_KEY),'oai-authenticated-user-id':'forged'}
assert.equal((await call('/api/sala',null,'',auth)).status,403)
assert.equal((await call('/api/guest',null,'',auth)).status,200)
assert.equal((await call('/api/guest',{op:'board',action:'sample',version:0})).status,403)
assert.equal((await call('/trial/status')).status,403)
assert.equal((await call('/auth/staff',{username:'nello',password:'wrong'})).status,401)
const authBody={username:'nello',password:env.STAFF_KEY}
assert.equal((await call('/auth/staff',authBody,'',{origin:'https://other.example'})).status,403)
const s=await call('/auth/staff',authBody)
assert.match(s.headers.get('set-cookie'),/HttpOnly; SameSite=Lax; Secure/)
const staff=cookie(s)
assert((await profile(staff)).staff)
const rotated={...env,STAFF_KEY:crypto.randomUUID()}
assert.equal((await call('/api/sala',null,staff,{},rotated)).status,403)
console.log('PASS public assets, no HTTP challenge, staff login, revocation on key rotation')
const day='2099-04-22',visit={op:'visit',channel:'web',day,party:4,slot:'21:00',status:'pending',name:'Luna',email:'luna@example.invalid'}
assert.equal((await call('/api/guest',{...visit,status:'done'})).status,403)
const first=await call('/api/guest',visit)
assert.equal(first.status,200)
const visitor=cookie(first)
assert.equal((await profile(visitor)).visits.length,1)
assert.equal((await profile()).visits.length,0)
assert.equal((await profile(staff)).visits.length,0)
assert.equal((await call('/api/sala',null,visitor)).status,403)
assert.equal((await call('/api/guest',{op:'prefs',prefs:{dates:[]}},visitor)).status,403)
const registration=await call('/auth/register',{name:'nello',staff:true})
const card=cookie(registration),{code}=await registration.json()
assert(code&&code.length===32)
const me=await profile(card)
assert(me.signedIn&&!me.staff&&!me.admin&&me.visits.length===0)
assert.equal((await call('/api/sala',null,card)).status,403)
const h={'x-gari-member':'yes'}
assert.equal((await call('/api/guest',{...visit,status:'done'},card,h)).status,403)
assert.equal((await call('/api/guest',{...visit,party:2},card,h)).status,200)
assert.equal((await call('/api/guest',{op:'prefs',prefs:{dates:[{type:'gf',date:'03-04',label:'Private note'}],share:false}},card,h)).status,200)
const panel=async data=>(await call('/api/sala',data,staff)).json()
const data=await panel()
assert.equal(data.users.length,2);assert.equal(data.visits.length,2)
assert(!JSON.stringify(data).includes(code)&&!JSON.stringify(data).includes('Private note'))
const member=data.users.find(p=>p.provider==='gari')
assert.equal(member.dates.length,0)
const change={action:'status',account:member.account,day,party:2,slot:'21:00',status:'done',before:'pending'}
assert.equal((await call('/api/sala',change,card)).status,403)
assert.equal((await call('/api/sala',change,staff)).status,200)
assert.equal((await call('/api/sala',change,staff)).status,409)
assert.equal((await profile(card)).visits[0].status,'done')
assert.equal((await profile(visitor)).visits[0].status,'pending')
console.log('PASS isolated visitor and guest bookings, no role escalation, staff-only confirmation, stale write rejection')
const block=blocked=>panel({action:'block',account:member.account,blocked})
await block(true)
assert(!(await profile(card)).signedIn)
assert.equal((await call('/auth/card',{code})).status,401)
await block(false)
const restored=cookie(await call('/auth/card',{code}))
assert.equal((await profile(restored)).visits[0].status,'done')
await call('/auth/logout',{},staff)
assert.equal((await call('/api/sala',null,staff)).status,403)
console.log('PASS profile suspension, session invalidation, reactivation, login and staff logout')

const alt={...env,STAFF_KEY:'s'.repeat(20),GUEST_KEY:undefined}
assert.equal((await call('/auth/staff',authBody,'',{},{...env,STAFF_KEY:''})).status,503)
assert.equal((await call('/auth/staff',authBody,'',{},{...env,STAFF_KEY:'short'})).status,503)
assert.equal((await call('/auth/staff',{username:' Nello ',password:' '+alt.STAFF_KEY+' '},'',{},alt)).status,200)
const fresh=cookie(await call('/auth/staff',authBody))
const desk=async cmd=>(await call('/api/sala',cmd,fresh)).json()
const manual={op:'phoneBooking',day:'2099-05-13',name:'Call',slot:'20:30',party:3,phone:'333 123 4567',email:'LuNa@example.invalid',phone_ok:true}
assert.equal((await call('/api/guest',manual,visitor)).status,403)
assert.equal((await call('/api/guest',{...manual,slot:'99:00'},fresh)).status,400)
assert.equal((await desk()).users.length,2)
const receipt=await call('/api/guest',manual,fresh)
assert.equal(receipt.status,200)
assert(!receipt.headers.has('set-cookie'))
const callRow=(await desk()).visits.find(v=>v.channel==='phone')
assert.equal(callRow.phone,'+393331234567')
assert.equal(callRow.email,'luna@example.invalid')
assert.equal(callRow.matches.length,2)
assert.equal(callRow.phone_ok,0)
assert.equal(callRow.browser,null)
const checked=await desk({action:'contact',account:callRow.guest,day:callRow.day,created:callRow.created,checked:true})
assert.equal(checked.visits.find(v=>v.guest===callRow.guest).checked,1)
assert.equal((await call('/api/guest',{...visit,email:'',phone:''})).status,400)
assert(!JSON.stringify(await profile(visitor)).includes(callRow.phone))
console.log('PASS staff key diagnostics, atomic visitor records, manual bookings, matching and manual verification')
const product={op:'board',action:'dish',name:'Tempura di gamberi',price:'17.50',description:'Gamberi',active:true,version:0}
const added=await (await call('/api/guest',product,fresh)).json()
const id=added.board.items[0].id
const edit={...product,action:'edit',id,active:false,version:1,price:'18,50'}
assert.equal((await call('/api/guest',edit,visitor)).status,403)
assert.equal((await call('/api/guest',edit,fresh)).status,200)
assert.equal((await profile()).board.items[0].price,'18.50')
assert.equal((await profile()).board.items[0].active,false)
assert.equal((await call('/api/guest',edit,fresh)).status,409)
const trip=await (await call('/api/route',{origin:'Piazza Garibaldi, Napoli'})).json()
assert.equal(trip.metres,7887.1)
assert.equal((await call('/api/route',{origin:'12,12'})).status,404)
console.log('PASS menu price editing and archiving, stale edit refusal and taxi routes')
