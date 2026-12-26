import assert from "node:assert/strict"
import {DB} from "./local-db.mjs"
import app from "./dist/server/index.js"
let get=async (op,uid="test")=>app.fetch(new Request('https://example.org/api/guest',{headers:{'oai-authenticated-user-id':uid,'content-type':'application/json','x-gari':'demo'},method:op?'POST':'GET',body:op?JSON.stringify(op):undefined}),{DB})
let submit=async op=>{let r=await get(op);assert.equal(r.status,200);return r.json()}
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'})
const day=new Date(Date.parse(today)+10*864e5).toISOString().slice(0,10)
const prefs={greetings:true,offers:true,dates:[{type:'gf',date:day.slice(5)},{type:'xmas',date:'12-25'},{type:'return',date:day}]}
const v={op:'visit',status:'done',party:3,slot:'20:30',day,channel:'phone'}
assert.equal((await get(null,'')).status,401)
assert.equal((await get({...v,day:'2026-02-31'})).status,400)
assert.equal((await get({...v,status:'visited'})).status,400)
let result=await submit({op:'prefs',prefs})
assert(result.queue.find(x=>x.type==='gf'&&x.kind==='invite'&&Date.parse(day)-Date.parse(x.due)===172800000))
assert(result.queue.find(x=>x.kind==='welcome'))
assert(result.queue.find(x=>x.type==='xmas'&&x.kind==='greet'))
for(let channel of ['web','phone']){
 result=await submit({...v,channel})
 assert(!result.queue.find(x=>x.kind==='invite'||x.kind==='welcome'))
 assert(result.queue.find(x=>x.type==='gf'&&x.kind==='greet'))
 assert.equal(result.visits.length,1)
 assert.equal((await submit()).visits[0].channel,channel)
 assert.equal((await (await get(null,'test2')).json()).visits.length,0)
 result=await submit({...v,channel,status:'cancelled'})
 assert(result.queue.find(x=>x.kind==='invite'))
}
result=await submit({op:'prefs',prefs:{...prefs,greetings:false,offers:false}})
assert.equal(result.queue.length,0)
await submit({op:'reset'})
assert.equal((await submit()).visits.length,0)
for(const url of ['','index.html','mark.png','home.js','p41.jpg','home.css'])assert.equal((await app.fetch(new Request('https://example.org/'+url),{DB})).status,200)
await submit(v)
let anna=await app.fetch(new Request("https://example.org/api/guest?demo=Anna",{headers:{"oai-authenticated-user-id":"test"}}),{DB})
assert.equal((await anna.json()).visits.length,0)
await submit({op:'reset'})
result=await submit({op:'prefs',prefs:{offers:true,regular:true,dates:[]}})
const prev=new Date(today);prev.setUTCDate(0)
let total=0
for(let i=0;i<20&&total<2;i++){
 if(prev.getUTCDay()===6){
 result=await submit({...v,day:prev.toISOString().slice(0,10),status:'visited'})
 total++
 assert.equal(result.queue.filter(q=>q.kind==='regular').length,total===2?1:0)
 }
 prev.setUTCDate(prev.getUTCDate()-1)
}
assert.equal(total,2)
console.log('PASS guest separation and regular Saturday rule')
console.log('PASS assets, isolation, date validation, opt in/out, bookings across channels, cancellation, return, greeting and invitation timing')
