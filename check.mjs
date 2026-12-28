import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import { DatabaseSync } from 'node:sqlite'
import app from './pilot.mjs'
import {buckets,purge} from './account.mjs'
import {curate,interesting} from './feeds.mjs'
const db=new DatabaseSync(':memory:')
for(const f of fs.readdirSync('drizzle').filter(f=>f.endsWith('.sql')))db.exec(fs.readFileSync('drizzle/'+f,'utf8'))
db.exec(fs.readFileSync('pilot.sql','utf8'))
const DB={prepare:sql=>({bind:(...args)=>()=>({results:db.prepare(sql).all(...args)})}),batch:async ops=>ops.map(op=>op())}
const env={DB,PRESS_SITES:'off',GUEST_KEY:'t'.repeat(50),STAFF_KEY:'s'.repeat(50),SUPABASE_URL:'https://fake.supabase.co',SUPABASE_PUBLISHABLE_KEY:'fake',AUTH_METHODS:'google,facebook,phone,email'}
const origin='https://trial.invalid'
let session='',staffCookie=''
const visit=async(path,obj,staff=false,headers={})=>{
 const cookie=staff?staffCookie:session
 return app.fetch(new Request(origin+path,{method:obj?'POST':'GET',headers:{cookie,origin,'content-type':'application/json','x-gari':'demo',...(!staff&&session?{'x-gari-member':'yes'}:{}),...headers},body:obj?JSON.stringify(obj):undefined}),env,{waitUntil:j=>j})
}
let original=globalThis.fetch
let calls=[]
globalThis.fetch=async(u,opts={})=>{
 calls.push(u)
 if(u.endsWith('/otp'))return Response.json({})
 if(u.endsWith('/verify')||u.includes('grant_type=pkce'))return Response.json({access_token:'mock'})
 if(u.endsWith('/user'))return Response.json({id:'demo-subject',email_confirmed_at:new Date().toISOString()})
 if(u.includes('graph.instagram.com'))return Response.json({data:[{caption:'Ramen e ravioli',permalink:'https://www.instagram.com/p/test',media_url:'https://cdninstagram.com/a.jpg',timestamp:'2026-12-26'}]})
 if(u.includes('graph.facebook.com'))return Response.json({data:[{message:'Nuovo menù',permalink_url:'https://facebook.com/gari/posts/1',full_picture:'https://fbcdn.net/1.jpg',created_time:'2026-12-25'}]})
 if(u.includes('news.invalid'))return Response.json({entries:[{approved:true,kind:'review',text:'Fantastico!',who:'Guest',where:'Example',url:'https://source.invalid/a'},{approved:true,kind:'article',text:'Una cena',title:'Cena',where:'Example',url:'https://source.invalid/b'}]})
 if(u.includes('api-free.deepl'))return Response.json({translations:JSON.parse(opts.body).text.map(()=>({text:'Translation'}))})
 if(u.includes('places.googleapis.com'))return Response.json({reviews:[],googleMapsUri:'https://maps.google.com/'})
 if(u.includes('twilio.com'))return Response.json({sid:'test',status:'queued'})
 throw Error('Network disabled')
}
try{
 staffCookie=(await visit('/auth/staff',{username:'nello',password:env.STAFF_KEY})).headers.get('set-cookie').split(';')[0]
 assert.equal((await visit('/auth/start?provider=apple')).status,400)
 for(const provider of ['google','facebook']){
 const start=await visit('/auth/start?provider='+provider)
 assert.equal(start.status,303)
 const url=new URL(start.headers.get('location'));assert.equal(url.searchParams.get('provider'),provider);assert.equal(url.searchParams.get('code_challenge_method'),'s256')
 assert.equal(url.searchParams.get('redirect_to'),origin+'/auth/callback')
 const flow=start.headers.get('set-cookie').split(';')[0]
 const finish=await visit('/auth/callback?code=test',null,false,{cookie:flow})
 assert.equal(finish.headers.get('location'),'/#signed')
 assert(finish.headers.get('set-cookie').includes('HttpOnly'))
 }
 assert.equal((await visit('/auth/callback?code=test')).headers.get('location'),'/#auth-error')
 for(const [kind,target] of [['email','test@example.invalid'],['phone','+15005550006']]){
 assert.equal((await visit('/auth/otp',{kind,target})).status,200)
 const r=await visit('/auth/verify',{kind,target,code:'123456'})
 session=r.headers.get('set-cookie').split(';')[0]
 assert((await (await visit('/api/guest')).json()).signedIn)
 }
 const a=await visit('/api/guest',{op:'prefs',prefs:{dates:[{type:'anni',date:'02-28'}]}})
 assert.equal((await a.json()).prefs.dates.length,1)
 assert.equal((await visit('/api/guest',{op:'reset'},false,{origin:'https://other.invalid'})).status,403)
 assert.equal((await visit('/auth/logout',{})).status,200)
 assert.equal((await visit('/api/guest',{op:'reset'})).status,401)
 session=''
 assert.equal((await (await visit('/api/guest')).json()).prefs,null)
 assert.equal((await visit('/trial/status')).status,403)
 console.log('PASS OAuth redirects/PKCE, OTP, member isolation, logout, CSRF (mock identity service)')
 const b={event:'booking',consent:false,screen:'1920x1080',source:'https://sensitive.invalid/token'}
 assert.equal((await visit('/trial/stats',b)).status,400)
 assert.equal(db.prepare('select count(*) n from counts6').get().n,0)
 assert.equal((await visit('/trial/stats',{...b,consent:true})).status,200)
 const stats=await (await visit('/trial/status',null,true)).json()
 assert.equal(stats.counts.length,6)
 assert(!JSON.stringify(stats).includes('sensitive'))
 assert(!JSON.stringify(stats).includes('1920'))
 await purge(env)
 console.log('PASS rejection, aggregate counters, exclusion of arbitrary referrals and screen dimensions')
 Object.assign(env,{IG_TOKEN:'mock',IG_ID:'1',FB_TOKEN:'mock',FB_PAGE_ID:'2',EDITORIAL_URL:'https://news.invalid',DEEPL_KEY:'mock',PLACES_KEY:'mock',PLACE_ID:'mock'})
 const fresh=await (await visit('/trial/refresh',{},true)).json()
 assert.deepEqual(fresh,{Instagram:1,Facebook:1,editorial:2})
 const feed=await (await visit('/trial/content')).json()
 assert.equal(feed.posts.length,2)
 assert.equal(feed.reviews.find(r=>r.where==='Example').text.fr,'Translation');assert.equal(feed.press.find(r=>r.where==='Example').title.en,'Translation')
 assert.equal(interesting([{caption:'ramen #nosito',permalink:'https://instagram.com/a'}],'Instagram').length,0)
 assert(!curate([{kind:'article',approved:true,url:'javascript:1',text:'bad',title:'x'}]).length)
 assert.equal((await visit('/trial/google',{consent:false,lang:'it'})).status,400)
 assert.equal((await visit('/trial/google',{consent:true,lang:'it'})).status,200)
 const publication={op:'board',action:'publish',version:0,entry:{kind:'review',text:{it:'Che bello!'},url:'https://example.invalid/review',who:'Test',where:'Test'}}
 assert.equal((await visit('/api/guest',publication)).status,403)
 const item=await (await visit('/api/guest',publication,true)).json()
 assert.equal(item.board.editorial[0].text.es,'Translation')
 assert.equal((await visit('/api/guest',{op:'board',action:'unpublish',version:1,index:0},true)).status,200)
 const test={confirm:true,channel:'sms',destination:'+15005550006',body:'[PROVA GARI] Test'}
 assert.equal((await visit('/trial/test',test,true)).status,400)
 Object.assign(env,{ALLOW_SEND:'YES',ALLOW_LAB:'YES',TEST_MOBILE:'+15005550006',TWILIO_ACCOUNT_SID:'AC'+'1'.repeat(32),TWILIO_AUTH_TOKEN:'mock',SMS_FROM:'+15005550006'})
 assert.equal((await visit('/trial/test',test)).status,403)
 assert.equal((await visit('/trial/test',test,true)).status,200)
 Object.assign(env,{WHATSAPP_FROM:'+15005550006'})
 const wa={...test,channel:'whatsapp'}
 assert.equal((await visit('/trial/test',{...wa,destination:'+15005550005'},true)).status,422)
 assert.equal((await visit('/trial/test',wa,true)).status,200)
 assert.equal((await visit('/trial/test',wa)).status,403)
 console.log('PASS WhatsApp allow-list, staff session, and provider acceptance (mock)')
 console.log('PASS Meta filters, updates, approved articles, translations, reviews, staff send gates (mock only)')
}finally{globalThis.fetch=original}
const storage=new Map()
const ctx=vm.createContext({console,URL,location:{hash:''},matchMedia:()=>({matches:false}),setInterval(){},window:{scrollTo(){}},addEventListener(){},document:{documentElement:{},getElementById:()=>({}),querySelector:()=>({addEventListener(){},showModal(){}})},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},fetch:()=>new Promise(()=>{})})
const run=x=>vm.runInContext(x,ctx)
for(const [,file] of fs.readFileSync('web/index.html','utf8').matchAll(/<script src="(.*?\.js)"/g))run(fs.readFileSync('web/'+file,'utf8'))
run('render()')
assert(!run('navHome()').includes('<iframe'))
assert(run('banner()').includes('Solo necessari'))
run('choose({maps:true,media:false,stats:false})');assert(run('navHome()').includes('<iframe'))
run('chooseAll(false)');assert(!run('navHome()').includes('<iframe'))
assert.equal(run('banner()'),'')
assert.equal(new Set(['it','en','de','es','fr'].map(k=>run('render("'+k+'");allReviews()[0][0]'))).size,5)
assert(!run('shareLine({day:"2027-01-13",time:"21:00",n:4,status:"pending",name:"Anna",phone:"5555"})').match(/Anna|5555/))
assert(!run('quotePanel()').includes('toggleRotation'))
console.log('PASS local consent gating and withdrawal, translated quotes, no private fields in invitations')

run('render("it"); const nodes6={};document.getElementById=id=>nodes6[id]??={}; document.getElementById("case6").value="booking";document.getElementById("channel6").value="whatsapp";state4.pilot=false')
await run('lab6()')
for(const sample of ['booking','confirmed','cancel','birthday','family','anni','xmas','year','august','invite','regular','return','dish']){
  run('nodes6.case6.value="'+sample+'";example6()')
  const text=run('nodes6.example6.textContent')
  assert(text.startsWith('[PROVA GARI] ')&&!text.includes('undefined')&&text.length<375,sample)
  assert.equal(run('nodes6.sendTest.disabled'),true)
}
console.log('PASS 13 message scenarios, send disabled by default')

for(const language of ['it','de','es','en','fr']){
 run('render("'+language+'")')
 for(const fn of ['navHome','menuBoard','newspaper8','directions','loginBox']){
  assert.doesNotMatch(run(fn+'()'),/undefined|NaN/,language+' '+fn)
 }
 assert.doesNotMatch(run('quotePanel()'),/<blockquote[^>]*><a /)
 assert.match(run('quotePanel()'),/<cite><a [^>]*href="https:/)
 assert.match(run('embedMap()'),/rione.svg/)
 assert.match(run('match8({name:"Tempura di gamberi"}).name'),/Falanghina/)
 assert.ok(run('tableWine8().includes(T.forAll8)'))
}
assert.equal(run('taxi8(7887.1,false)'),13.35)
assert.equal(run('taxi8(7887.1,true)'),16.85)
console.log('PASS five languages, permanent map fallback, review links, wine and fare estimates')

assert.equal(run('festival9(new Date(2027,2,28,12))[0]'),'Buona Pasqua')
assert.equal(run('festival9(new Date(2027,2,29,12))[0]'),'Pasquetta')
assert.equal(run('festival9(new Date(2028,0,6,12))[1]'),'sock')
assert.equal(run('festival9(new Date(2026,11,25,12))[1]'),'pine')
assert.equal(run('festival9(new Date(2027,8,19,12))[0]'),'San Gennaro · Napoli')
assert.equal(run('festival9(new Date(2027,9,10,12))'),undefined)
assert.match(run('scores9()'),/Tripadvisor/)
run('state4.board={items:[],wines:[{id:"b",available:true,type:"bianco",tags:"miso",name:"Fiano"},{id:"r",available:true,type:"rosso",tags:"",name:"Taurasi"}]}')
assert.equal(run('interpret9("Ramen 18 € → Fiano").entries[0].wine'),'b')
assert.equal(run('interpret9("Provola furai\\n12 €").entries[0].price'),'12')
assert.equal(run('match8({name:"Ramen miso"}).name'),'Fiano')
assert.equal(run('match8({name:"Ramen miso",wine:"r"}).name'),'Taurasi')
assert.equal(run('state4.board.wines[1].available=false;match8({name:"Ramen miso",wine:"r"}).name'),'Fiano')
console.log('PASS seasonal dates, official ratings, split-line menu parsing, cellar suggestions and overrides')

assert.equal(run("fromFeed9([{text:{it:'#gariweb #offerta 06/01/2027 Ramen'}}],'2027-01-05').text"),'Ramen')
assert.equal(run("fromFeed9([{text:{it:'#evento 06/01/2027 Ramen'}}],'2027-01-07')"),undefined)
console.log('PASS expiring social offers and event highlight')

run('state4.board={items:[{name:"Furai",price:"12",active:false}]}')
assert.equal(run('autoRows10({draft:"Furai 12",complete:true})[0].name'),'Furai')
for(const draft of ['Furai 14','Furai 12;Furai 12','Furai 12;controlla','Nuovo 21','Furai 0']){
 ctx.draft10=draft
 assert(!run('autoRows10({draft:draft10,complete:true})'))
}
assert.equal(run('autoRows10({draft:"Gamberi € 20",complete:true,confident:true})[0].name'),'Gamberi')
assert(!run('autoRows10({draft:"Gamberi € 20",complete:false,confident:true})'))
assert(!run('quotePanel()').match(/<blockquote[^>]*>[^<]*<a/))
assert(run('quotePanel()').match(/<cite><a [^>]+>[^<]*\d{4}/))
console.log('PASS photo publishing and review gates for known, changed, new, duplicate, incomplete and ambiguous rows')

assert(!fs.readFileSync('web/access.js','utf8').includes('shareContext'))
assert.equal(run('parseEvent11("Ravioli 12 €\\nRamen\\nTotale € 35,50").price'),'35.50')
assert.equal(run('parseEvent11("Ramen 20 €\\nA persona 45 €").rows.length'),1)
assert(run('parseEvent11("Ravioli ?").doubt'))
console.log('PASS event menu transcription, uncertain lines and booking form')
