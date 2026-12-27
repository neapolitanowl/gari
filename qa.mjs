import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import {DB} from './local-db.mjs'
import pilot,{schedule} from './pilot.mjs'
import {plan} from './server.mjs'
import {deliver} from './channels.mjs'
import {DatabaseSync} from 'node:sqlite'
const stub={console,matchMedia:()=>({matches:false}),setInterval:()=>{},location:{hash:''},window:{scrollTo(){}},addEventListener(){},document:{documentElement:{},getElementById:()=>({}),querySelector:()=>({showModal(){},addEventListener(){}})},fetch:()=>new Promise(()=>{})}
vm.createContext(stub)
const run=code=>vm.runInContext(code,stub)
for(const [,file] of fs.readFileSync('web/index.html','utf8').matchAll(/<script src="(.*?\.js)"/g))run(fs.readFileSync('web/'+file,'utf8'))
for(const [label,kind] of [['Compleanno di mia sorella','family'],['Anniversario di matrimonio','anni'],['Laurea di mio figlio','degree'],['Ritorno a Napoli','return'],['il mio giorno','custom'],['my girlfriend’s birthday','gf'],['Cumpleaños de mi madre','family']])assert.equal(stub.classify(label),kind)
console.log('PASS 7 suggested occasion categories')
const mobile='+15005550006',env={TWILIO_ACCOUNT_SID:'AC'+'a'.repeat(32),TWILIO_AUTH_TOKEN:'mock',ALLOW_SEND:'YES',TEST_MOBILE:mobile,WHATSAPP_FROM:mobile,SMS_FROM:mobile,TEST_EMAIL:'test@example.invalid',EMAIL_FROM:'test@example.invalid',RESEND_API_KEY:'mock'}
const captured=[]
const mock=async(url,init)=>{captured.push([url,init.body]);return Response.json({sid:'mock-id',status:'queued'})}
for(const kind of ['whatsapp','sms','email']){
 const result=await deliver(kind,'Gari prova',env,mock)
 assert.equal(result.status,'queued')
 const [url,body]=captured.at(-1)
 if(kind==='email'){assert.equal(JSON.parse(body).text,'Gari prova');assert(url.includes('resend.com'))}
 else {const form=new URLSearchParams(body);assert.equal(form.get('Body'),'Gari prova');assert.equal(form.get('To'),(kind==='sms'?'':'whatsapp:')+mobile)}
 await assert.rejects(deliver(kind,'prova',{...env,ALLOW_SEND:'NO'},mock))
 await assert.rejects(deliver(kind,'prova',env,async()=>new Response('',{status:429})))
}
console.log('PASS WhatsApp, SMS, email request format + send lock + refusal handling (mock only)')
const cfg={DB,STAFF_KEY:'x'.repeat(45),GUEST_KEY:'y'.repeat(45)}
const origin='https://trial.invalid'
const postHeaders={origin,'content-type':'application/json','x-gari':'demo'}
const staffLogin=password=>pilot.fetch(new Request(origin+'/auth/staff',{method:'POST',headers:postHeaders,body:JSON.stringify({username:'nello',password})}),cfg,{})
assert.equal((await staffLogin('bad')).status,401)
const staffCookie=(await staffLogin(cfg.STAFF_KEY)).headers.get('set-cookie').split(';')[0]
const api=async(cmd,user='nello',secret=cfg.STAFF_KEY,config=cfg,ctx={})=>pilot.fetch(new Request(origin+'/api/guest?demo=Marco',{method:cmd?'POST':'GET',headers:{...postHeaders,cookie:user==='nello'?staffCookie:'','oai-authenticated-user-id':'forged'},body:cmd?JSON.stringify(cmd):undefined}),config,ctx)
const get=async(...args)=>{const r=await api(...args);assert.equal(r.status,200);return r.json()}
assert.equal((await get(null,'visitor')).admin,undefined)
const b={op:'board',version:0,action:'dish',name:'Prova',price:'18.5',active:true}
assert.equal((await api(b,'visitor')).status,403)
let info=await get(b)
assert.equal(info.board.items[0].active,true)
assert.equal((await api(b)).status,409)
info=await get({...b,version:1,active:false})
assert.equal(info.board.items[0].active,false)
const id=info.board.items[0].id
const prefs={watches:[id],share:false,dates:[{type:'family',date:'01-09',label:'Compleanno personale'}],greetings:true}
const day='2099-01-09'
await get({op:'prefs',prefs})
info=await get()
assert.deepEqual(info.admin.watched[id],['Marco'])
assert.equal(info.queue.filter(x=>['xmas','year','august'].includes(x.type)).length,3)
const visit={op:'visit',channel:'web',party:5,day,slot:'21:00',status:'pending'}
await get(visit)
assert(!(await get()).admin.notices[0].includes('famiglia'))
prefs.share=true
await get({op:'prefs',prefs})
info=await get()
assert(info.admin.notices[0].includes('famiglia')&&!info.admin.notices[0].includes('personale'))
assert.equal((await api({op:'board',version:2,action:'day',day})).status,409)
assert.equal((await api({...visit,status:'visited'})).status,400)
assert.equal(plan({...prefs,greetings:false},'2027-01-01',[]).length,0)
console.log('PASS staff/guest separation, stale board writes, subscriptions, closures, privacy, holidays')
stub.info=info
run("state4=info")
for(const lang of ['it','en','fr','de','es']){
 stub.language=lang
 run("render(language);profile();editEvent('custom',0);pastDishes();owner()")
 assert(!run("menuBoard()+datesView()+quotePanel()+desk()").includes('undefined'))
}
run("render('it');state4.board.hideSample=true")
assert(!run('menuBoard()').includes('A lume di candela'))
assert.equal(run("datesView().includes('Inviti e offerte WhatsApp')"),true)
assert.equal(run("datesView().includes('Prossimi messaggi')"),false)
assert(!run("quotePanel().includes('Pausa')"))
console.log('PASS five languages, profile, archive, desk, menu toggle, carousel controls')
const mem=new DatabaseSync(':memory:')
for(const f of fs.readdirSync("drizzle").filter(f=>f.endsWith(".sql")))mem.exec(fs.readFileSync("drizzle/"+f,"utf8"))
mem.exec(fs.readFileSync('pilot.sql','utf8'))
const testDB={...DB,prepare(sql){return sql.includes('pilot_sends')?{bind:(...args)=>()=>({results:mem.prepare(sql).all(...args)})}:DB.prepare(sql)}}
const tpl='HX'+'1'.repeat(32)
const testEnv={...cfg,...env,DB:testDB,WA_GREET_FAMILY:tpl,TEST_OPT_IN:'YES',STAFF_TEMPLATE:tpl,STAFF_MOBILE:mobile}
const saved=globalThis.fetch;globalThis.fetch=mock
try{
 await schedule(testEnv,'2027-01-09')
 await schedule(testEnv,'2027-01-09')
 assert.equal(captured.length,4)
 assert.equal(new URLSearchParams(captured.at(-1)[1]).get('ContentSid'),tpl)
 const jobs=[]
 await get({...visit,status:'done'},'nello',cfg.STAFF_KEY,testEnv,{waitUntil:job=>jobs.push(job)})
 await Promise.all(jobs)
 assert.equal(captured.length,5)
 assert(new URLSearchParams(captured.at(-1)[1]).get('ContentVariables').includes('verifica simulata'))
}finally{globalThis.fetch=saved}
console.log('PASS scheduled WhatsApp template, duplicate suppression, booking notification (mock only)')
