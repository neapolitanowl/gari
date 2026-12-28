import {limit,aggregate} from './account.mjs'
import {deliver,missingWA} from './channels.mjs'
import {moderate12} from './editorial12.mjs'
import {content,refresh,googleReviews} from './feeds.mjs'
const json=(d,status=200)=>Response.json(d,{status,headers:{'cache-control':'no-store'}})
function channels(e){
 if(e.ALLOW_SEND!=='YES'||e.ALLOW_LAB!=='YES')return []
 const tw=e.TWILIO_ACCOUNT_SID&&(e.TWILIO_AUTH_TOKEN||e.TWILIO_API_KEY_SID&&e.TWILIO_API_KEY_SECRET)&&e.TEST_MOBILE
 const ch=[]
 if(tw&&e.SMS_FROM)ch.push({id:'sms',to:'••••'+e.TEST_MOBILE.slice(-4)})
 if(!missingWA(e).length)ch.push({id:'whatsapp',to:'••••'+e.TEST_MOBILE.slice(-4)})
 if(e.TEST_EMAIL&&e.RESEND_API_KEY&&e.EMAIL_FROM)ch.push({id:'email',to:e.TEST_EMAIL.slice(0,1)+'•••@'+e.TEST_EMAIL.split('@')[1]})
 return ch
}
export async function trial(req,env,user,url,body){
 const p=url.pathname
 try{
 if(p==='/trial/content'&&req.method==='GET')return json(await content(env))
 if(p==='/trial/stats'&&req.method==='POST')return aggregate(req,env,body)
 if(p==='/trial/google'&&req.method==='POST'){
 if(body?.consent!==true)return json({},400)
 if(!await limit(req,env,'maps',4))return json({},429)
 return json(await googleReviews(env,body.lang,user==='staff'&&body.moderate===true))
 }
 if(user!=='staff')return json({},403)
 if(p==='/trial/inbox'&&req.method==='GET')return json(await content(env,true))
 if(p==='/trial/choice'&&req.method==='POST')return (await moderate12(env,body))?json({ok:true}):json({},400)
 if(p==='/trial/status'&&req.method==='GET'){
 const [counts,sources]=await env.DB.batch([env.DB.prepare('SELECT event,dimension,value,sum(total) AS n FROM counts6 WHERE day>? GROUP BY event,dimension,value').bind(new Date(Date.now()-30*864e5).toISOString().slice(0,10)),env.DB.prepare('SELECT source,updated FROM sources6 WHERE updated>?').bind(0)])
 return json({channels:channels(env),counts:counts.results,sources:sources.results})
 }
 if(p==='/trial/refresh'&&req.method==='POST')return await limit(req,env,'refresh',3)?json(await refresh(env)):json({},429)
 if(p==='/trial/test'&&req.method==='POST'&&channels(env).some(x=>x.id===body?.channel)&&body.confirm===true&&typeof body.body==='string'&&body.body.startsWith('[PROVA GARI] ')&&body.body.length<375){
 if(body.channel!=='email'&&String(body.destination||'').replace(/[\s().-]/g,'')!==env.TEST_MOBILE)return json({},422)
 if(!await limit(req,env,'send',3))return json({},429)
 const template=body.channel==='whatsapp'&&body.useTemplate===true?{sid:env.TEST_TEMPLATE_SID}:null
 if(template&&!template.sid)return json({},400)
 return json(await deliver(body.channel,body.body,env,fetch,template))
 }
 return json({},400)
 }catch{return json({error:'provider'},502)}
}
