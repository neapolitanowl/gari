import {deliver,missingWA,messageLimit} from './channels.mjs'
export function ready10(env){
 return env.GARI_MODE==='live'&&env.AUTH_METHODS?.split(',').some(v=>v.trim().toLowerCase()==='phone')&&!!env.SUPABASE_URL&&!!env.SUPABASE_PUBLISHABLE_KEY&&env.ALLOW_DISH_SEND==='YES'&&!!messageLimit(env)&&
 !!env.TWILIO_AUTH_TOKEN&&/^HX[a-f0-9]{32}$/i.test(env.DISH_TEMPLATE||'')&&
 !missingWA({...env,ALLOW_LAB:'YES',TEST_MOBILE:env.WHATSAPP_FROM}).length
}
// Signed inbound Twilio form webhook. STOP is honoured even if outbound sending is disabled.
export async function stop10(req,env){
 const fail=()=>new Response(null,{status:403})
 if(!env.TWILIO_AUTH_TOKEN||!req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')||
 Number(req.headers.get('content-length'))>32768||req.url!==env.PUBLIC_URL+'/hooks/whatsapp')return fail()
 const raw=await req.text()
 if(raw.length>32768)return fail()
 const form=new URLSearchParams(raw),keys=[...form.keys()].sort()
 if(new Set(keys).size!==keys.length)return fail()
 const payload=req.url+keys.map(k=>k+form.get(k)).join('')
 const enc=new TextEncoder()
 const key=await crypto.subtle.importKey('raw',enc.encode(env.TWILIO_AUTH_TOKEN),{name:'HMAC',hash:'SHA-1'},false,['verify'])
 let sig
 try{sig=Uint8Array.from(atob(req.headers.get('x-twilio-signature')||''),c=>c.charCodeAt(0))}catch{return fail()}
 if(!await crypto.subtle.verify('HMAC',key,sig,enc.encode(payload)))return fail()
 const number=(form.get('From')||'').match(/^whatsapp:(\+[1-9]\d{7,14})$/)?.[1]
 if(number&&/^(stop|basta|annulla|unsubscribe|end|cancel|quit)$/i.test((form.get('OptOutType')||form.get('Body')||'').trim())){
  await env.DB.batch([env.DB.prepare('INSERT OR REPLACE INTO stop10 VALUES(?,?)').bind(number,Date.now()),
   env.DB.prepare('DELETE FROM opt11 WHERE phone=?').bind(number),
   env.DB.prepare('DELETE FROM consent10 WHERE phone=?').bind(number)])
 }
 return new Response('<Response/>',{headers:{'content-type':'text/xml'}})
}
export async function sendReturns10(env){
 if(!ready10(env))return
 const sql=(s,...v)=>env.DB.prepare(s).bind(...v)
 // D1 serialises each claim. A phone cannot be claimed twice, even under different profiles.
 const [jobs]=await env.DB.batch([sql(`UPDATE watch9 SET status='claimed' WHERE rowid IN (
 SELECT w.rowid FROM watch9 w
 JOIN people7 p ON w.guest=p.account AND p.blocked=0
 JOIN consent10 c ON c.account=p.account AND c.phone='+'||ltrim(p.phone,'+') AND c.stamp<=w.stamp
 JOIN gari_guests g ON p.account=g.guest AND g.scope='gari-pilot'
 JOIN gari_guests b ON b.scope=g.scope AND b.guest='sala',
 json_each(b.settings,'$.items') d
 WHERE w.status='preview' AND w.stamp>=? AND json_extract(g.settings,'$.dishAlerts')=1
 AND EXISTS(SELECT 1 FROM json_each(g.settings,'$.watches') WHERE value=w.dish)
 AND json_extract(d.value,'$.id')=w.dish AND json_extract(d.value,'$.cycle')=w.cycle
 AND json_extract(d.value,'$.active')=1 AND NOT EXISTS(SELECT 1 FROM stop10 WHERE phone=c.phone)
 ORDER BY w.stamp LIMIT 10) RETURNING guest,dish,cycle,stamp`,Date.now()-86400000)])
 for(const task of jobs.results){
  const {guest,dish,cycle,stamp}=task
  const [claim,board]=await env.DB.batch([
   sql(`INSERT OR IGNORE INTO claimed10 SELECT c.phone,?,?,? FROM consent10 c
    JOIN people7 p ON p.account=c.account AND c.phone='+'||ltrim(p.phone,'+') AND p.blocked=0
    JOIN gari_guests g ON g.guest=p.account AND g.scope='gari-pilot'
    WHERE c.account=? AND c.stamp<=? AND json_extract(g.settings,'$.dishAlerts')=1
    AND EXISTS(SELECT 1 FROM json_each(g.settings,'$.watches') WHERE value=?)
    AND NOT EXISTS(SELECT 1 FROM stop10 WHERE phone=c.phone) RETURNING phone`,dish,cycle,Date.now(),guest,stamp,dish),
   sql("SELECT settings FROM gari_guests WHERE scope=? AND guest='sala'",'gari-pilot')])
  const phone=claim.results[0]?.phone
  const item=JSON.parse(board.results[0]?.settings||'{}').items?.find(d=>d.id===dish)
  let status='skipped'
  if(phone&&item?.active&&item.cycle===cycle){
   try{
    const sent=await deliver('whatsapp','',{...env,TEST_MOBILE:phone},fetch,{sid:env.DISH_TEMPLATE,vars:{'1':item.name}})
    status=sent.status==='queued'?'queued':'submitted'
   }catch{status='check-provider'}
  }
  await env.DB.batch([sql('UPDATE watch9 SET status=? WHERE guest=? AND dish=? AND cycle=?',status,guest,dish,cycle)])
 }
}
