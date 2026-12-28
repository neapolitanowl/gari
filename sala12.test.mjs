import assert from 'node:assert/strict'
import {DB} from './local-db.mjs'
import worker from './pilot.mjs'
import {syncSocial12} from './social12.mjs'
import {refresh,content} from './feeds.mjs'
import {selectGoogle12} from './editorial12.mjs'
import {prune10} from './insights.mjs'
const origin='https://gari.invalid',env={DB,STAFF_KEY:crypto.randomUUID(),PRESS_SITES:'off'}
const run=async (path,body,cookie='')=>{
 const req=new Request(origin+path,{method:body?'POST':'GET',headers:{origin,cookie,'x-gari':'demo','content-type':'application/json','cf-connecting-ip':'192.0.2.17','user-agent':'Firefox/130 Windows'},body:body&&JSON.stringify(body)})
 req.cf={country:'IT',city:'Napoli',region:'Campania'}
 return worker.fetch(req,env,{waitUntil(){}})
}
const owner=(await run('/auth/staff',{username:'nello',password:env.STAFF_KEY})).headers.get('set-cookie').split(';')[0]
const staff=async body=>(await run('/api/sala',body,owner)).json()
const state=async ()=>(await run('/api/guest')).json()
const rows=async ()=>(await staff()).visits
const day='2099-05-13'
const save=async obj=>assert.equal((await run('/api/guest',{op:'board',version:(await state()).board.version,...obj},owner)).status,200)
const ask=(name,slot,other={})=>run('/api/guest',{op:'visit',channel:'web',name,email:name+'@example.invalid',day,slot,party:2,status:'pending',...other})
async function confirm(name){
 const data=await staff(),guest=data.users.find(u=>u.name===name).account
 const v=data.visits.find(r=>r.guest===guest)
 assert.equal((await run('/api/sala',{action:'status',account:guest,day,slot:v.slot,party:v.party,status:'done',before:'pending'},owner)).status,200)
}
await staff({action:'room',day:'*',total:4,seats:4})
for(const name of ['AdA','B']){
 assert.equal((await ask(name,'20:00')).status,200)
 await confirm(name)
}
let room=(await state()).room
assert.equal(room.bySlot[day]['20:00'],2)
assert.equal(room.bySlot[day]['21:30'],2)
assert(!room.bySlot[day]['22:00'])
await ask('C','20:00',{party:5});await confirm('C')
assert.equal((await ask('D','20:30')).status,409)
assert.equal((await ask('E','22:00')).status,200);await confirm('E')
assert.equal((await state()).room.bySlot[day]['22:00'],1)
assert.equal((await state()).room.bySlot[day]['21:30'],4)
assert.equal((await run('/api/sala',{action:'room',day,total:3,seats:4},owner)).status,409)
assert.equal((await run('/api/sala',{action:'room',day,total:4,seats:4},owner)).status,200)
for(const d of ['2099-05-11','2099-05-10'])assert.equal((await ask('X','22:00',{day:d})).status,400)
await save({action:'day',day:'2099-05-14'})
assert.equal((await ask('X','22:00',{day:'2099-05-14'})).status,409)
console.log('PASS four tables, overlapping two-hour sittings, release at 22:00, dates and weekly closures')
for(const d of ['2099-05-11','2099-05-10','2099-05-14']){
 const r=await run('/api/sala',{action:'room',day:d,total:1,seats:4},owner)
 assert([400,409].includes(r.status))
 assert(!(await staff()).room.limits[d])
}
assert.equal((await staff()).room.limits['*'].total,4)
console.log('PASS date overrides reject weekly and custom closures without changing defaults')
const dining={codes:[3,4],note:'test-note',consent:true}
assert.equal((await ask('F','22:00',{dining:{...dining,consent:false}})).status,400)
assert.equal((await ask('F','22:00',{dining})).status,200)
assert((await rows()).some(v=>v.dining?.note==='test-note'&&v.city==='Napoli'&&v.ip==='192.0.2.17'))
assert(!/test-note|192\.0\.2\.17/.test(JSON.stringify(await state())))
await save({action:'dish',price:'12',name:'Gyoza',allergens:[1,3,4]})
await save({action:'bulk',rows:[{name:'Gyoza',price:'12'}]})
assert.deepEqual((await state()).board.items[0].allergens,[1,3,4])
await DB.batch([DB.prepare('UPDATE guest_net12 SET stamp=?').bind(0)])
await prune10(env)
assert(!(await rows()).some(v=>v.ip||v.city))
console.log('PASS allergies, consent, privacy, menu re-import and IP expiry')
const post={url:'https://instagram.com/p/1',where:'Instagram',text:{it:'#gariweb #evento 13/05/2099 Ramen | 40 € a persona'}}
assert.equal(await syncSocial12(env,[post,post]),1)
const e=(await state()).board.events[0]
assert.equal(e.price,'40')
post.text.it=post.text.it.replace('40','45')
assert.equal(await syncSocial12(env,[post]),1)
assert.equal((await state()).board.events[0].price,'45')
await save({action:'event',id:e.id,remove:true})
assert.equal(await syncSocial12(env,[post]),0)
assert.equal((await state()).board.events.length,0)
console.log('PASS social publication, replay, update and manual removal')
const original=globalThis.fetch
try{
 env.PRESS_SITES='press.invalid'
 env.REVIEW_FEED_URL='https://reviews.invalid/'
 globalThis.fetch=async url=>String(url).includes('press.invalid')?Response.json([{url:'https://press.invalid/post',title:'Gari Osteria giappoletana'}]):Response.json({entries:[{approved:true,text:'Ciao',kind:'review',url:'https://reviews.invalid/1',where:'Example',who:'A'}]})
 await refresh(env)
 assert.equal((await content(env)).reviews.filter(r=>r.where==='Example').length,0)
 const box=await content(env,true)
 assert(box.press.some(a=>a.url==='https://press.invalid/post'))
 const id=box.reviews.find(r=>r.where==='Example').id
 assert.equal((await run('/trial/choice',{id,visible:true})).status,403)
 assert.equal((await run('/trial/choice',{id,visible:true},owner)).status,200)
 assert.equal((await content(env)).reviews.filter(r=>r.where==='Example').length,1)
 const review={name:'places/test/reviews/test',text:{text:'Sample'}}
 const [choice]=await selectGoogle12(env,[review],true)
 assert.equal((await selectGoogle12(env,[review],false)).length,0)
 await run('/trial/choice',{id:choice.id,visible:true},owner)
 assert.deepEqual(await selectGoogle12(env,[review],false),[review])
 console.log('PASS imported press and review moderation, Google review selection, access controls')
 const pinned=await run('/trial/choice',{id,visible:true,feature13:true},owner)
 assert.equal(pinned.status,200)
 assert.equal((await content(env)).reviews.find(r=>r.where==='Example').score,25)
 await run('/trial/choice',{id,visible:false},owner)
 assert(!(await content(env)).reviews.some(r=>r.where==='Example'))
 console.log('PASS highlights are independent of staff approval')
 delete env.REVIEW_FEED_URL
 globalThis.fetch=async()=>{throw Error('unreachable')}
 const offline=await refresh(env)
 assert.match(offline.stampa,/0 su 1/)
 assert((await content(env,true)).press.some(r=>r.url==='https://press.invalid/post'))
 assert((await content(env)).press.some(r=>r.where==='Napolike'))
 env.PRESS_SITES='press.invalid,offline.invalid'
 globalThis.fetch=async url=>{
  if(!url.includes('press.invalid')||!url.includes('search&'))return new Response('<html>')
  return Response.json([{url:'https://press.invalid/post2',title:'Gari a Napoli',date:'2026-12-04T12:00:00'}, {url:'https://other.invalid/fake',title:'Gari'}])
 }
 assert.match((await refresh(env)).stampa,/1 su 2/)
 assert.equal((await refresh(env)).stampa.includes('Nuovi articoli: 0'),true)
 const incoming=(await content(env,true)).press
 assert.equal(incoming.filter(x=>x.url==='https://press.invalid/post2').length,1)
 assert.equal(incoming.find(x=>x.url==='https://press.invalid/post2').date,'2026-12-04')
 assert(!incoming.some(x=>x.url.includes('other.invalid')))
 console.log('PASS press cache, WordPress fallback, partial availability, deduplication and URL checks')
 const route=async origin=>(await run('/api/route',{origin})).json()
 globalThis.fetch=async url=>{
  if(String(url).includes('photon.'))return Response.json({features:[{properties:{street:'Via Toledo',city:'Napoli',housenumber:'21'},geometry:{type:'Point',coordinates:[14.25,40.84]}}]})
  if(String(url).includes('project-osrm'))throw Error('offline')
  return Response.json({routes:[{distance:6095,duration:1200}]})
 }
 assert.equal((await route('Via Toledo 21')).metres,6095)
 assert.equal((await route('Piazza Dante')).seconds,1200)
 globalThis.fetch=async()=>{throw Error('offline')}
 const fallback=await route('Piazza del Plebiscito')
 assert(fallback.low>0&&fallback.high>fallback.low&&fallback.straight>0&&!fallback.metres)
 console.log('PASS custom addresses, repeat searches, alternate router, labelled offline landmark estimate')
}finally{globalThis.fetch=original}

const {newBoard12,updateCatalog}=await import('./catalog.mjs')
const nightly=newBoard12(false)
assert(updateCatalog(nightly,{action:'event',date:day,title:'Serata',rows:[{name:'Ravioli al mare'}]},day))
const item=nightly.items.find(x=>x.name==='Ravioli al mare')
assert.equal(item.active,false)
assert(updateCatalog(nightly,{action:'dish',name:'Ravioli al mare',price:'15'},day))
assert.equal(nightly.items.find(d=>d.active).id,item.id)
assert(updateCatalog(nightly,{action:'dish',name:'Provola Furai',price:'13'},day))
assert.equal(nightly.items[0].id,'course-1')
console.log('PASS event and historical dishes retain their identifiers on the regular menu')
