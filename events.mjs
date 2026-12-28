import {deliver} from './channels.mjs'
import {ready10} from './alerts.mjs'

export const offerReady=env=>ready10({...env,ALLOW_DISH_SEND:env.ALLOW_EVENT_SEND,DISH_TEMPLATE:env.EVENT_TEMPLATE})
export async function services(env){
 const [row]=await env.DB.batch([env.DB.prepare("SELECT json_extract(settings,'$.services') AS value FROM gari_guests WHERE scope=? AND guest='sala'").bind('gari-pilot')])
 return JSON.parse(row.results[0]?.value||'{}')
}
export async function sendEvents(env){
 if(!offerReady(env))return
 const q=(s,...v)=>env.DB.prepare(s).bind(...v)
 const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'})
 // Claim once, in the same statement that checks the current event, switches and opt-in.
 for(let n=0;n<8;n++){
  const [claimed,board]=await env.DB.batch([q(`UPDATE sends11 SET state='claimed' WHERE rowid=(
    SELECT s.rowid FROM sends11 s
    JOIN opt11 o ON o.phone=s.phone AND o.stamp<=s.stamp
    JOIN people7 p ON p.account=o.account AND p.blocked=0 AND '+'||ltrim(p.phone,'+')=s.phone
    JOIN gari_guests b ON b.scope='gari-pilot' AND b.guest='sala',
    json_each(b.settings,'$.events') e
    WHERE s.state='ready' AND s.stamp>=? AND NOT EXISTS(SELECT 1 FROM stop10 WHERE phone=s.phone)
    AND coalesce(json_extract(b.settings,'$.services.promos'),1)=1
    AND coalesce(json_extract(b.settings,'$.services.events'),1)=1
    AND (json_extract(e.value,'$.source12') IS NULL OR coalesce(json_extract(b.settings,'$.services.social'),1)=1)
    AND NOT EXISTS(SELECT 1 FROM json_each(b.settings,'$.closed') c WHERE c.value=json_extract(e.value,'$.date'))
    AND json_extract(e.value,'$.id')=s.event AND json_extract(e.value,'$.date')>=?
    ORDER BY s.stamp LIMIT 1) RETURNING event,phone`,Date.now()-86400000,today),
    q("SELECT json_extract(settings,'$.events') AS events FROM gari_guests WHERE scope=? AND guest='sala'",'gari-pilot')])
  const task=claimed.results[0]
  if(!task)break
  const item=JSON.parse(board.results[0]?.events||'[]').find(e=>e.id===task.event)
  let state='check-provider'
  try{
   const vars={'1':item.title,'2':item.date.split('-').reverse().join('/'),'3':env.PUBLIC_URL+'/#evento/'+item.id}
   const out=await deliver('whatsapp','',{...env,TEST_MOBILE:task.phone},fetch,{sid:env.EVENT_TEMPLATE,vars})
   state=out.status==='queued'?'queued':'submitted'
  }catch(error){if(error.message==='Trial limit')state='limit'}
  await env.DB.batch([q('UPDATE sends11 SET state=? WHERE event=? AND phone=?',state,task.event,task.phone)])
  if(state==='limit')break
 }
}
export async function dispatch11(env,returns){
 const s=await services(env)
 if(s.dishes!==false)await returns(env)
 if(s.promos!==false&&s.events!==false)await sendEvents(env)
}
