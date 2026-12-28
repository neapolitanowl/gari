import {sendReturns10} from './alerts.mjs'
import {deliver} from './channels.mjs'
// The trial only permits a verified, opted-in phone matching the configured test device.
// Re-check account, subscription, publication cycle, and stock when claiming a message.
export async function dishReturns(env){
 if(env.GARI_MODE==='live')return sendReturns10(env)
 if(env.ALLOW_SEND!=='YES'||env.TEST_OPT_IN!=='YES'||env.ALLOW_DISH_TEST!=='YES'||
 !env.TEST_MOBILE||!/^HX[a-f0-9]{32}$/i.test(env.DISH_TEMPLATE||''))return
 const sql=(s,...v)=>env.DB.prepare(s).bind(...v)
 const [claim,board]=await env.DB.batch([
 sql(`UPDATE watch9 SET status='claimed' WHERE rowid IN (
 SELECT w.rowid FROM watch9 w
 JOIN people7 p ON w.guest=p.account AND p.blocked=0
 JOIN gari_guests g ON p.account=g.guest AND g.scope='gari-pilot'
 JOIN gari_guests b ON b.scope=g.scope AND b.guest='sala',
 json_each(b.settings,'$.items') d
 WHERE w.status='preview' AND w.stamp>=? AND ltrim(p.phone,'+')=ltrim(?,'+')
 AND json_extract(g.settings,'$.dishAlerts')=1
 AND EXISTS(SELECT 1 FROM json_each(g.settings,'$.watches') WHERE value=w.dish)
 AND json_extract(d.value,'$.id')=w.dish AND json_extract(d.value,'$.cycle')=w.cycle
 AND json_extract(d.value,'$.active')=1
 ORDER BY w.stamp LIMIT 1) RETURNING guest,dish,cycle`,Date.now()-86400000,env.TEST_MOBILE),
 sql("SELECT settings FROM gari_guests WHERE scope=? AND guest='sala'",'gari-pilot')])
 const task=claim.results[0]
 if(!task)return
 const dish=JSON.parse(board.results[0].settings).items.find(x=>x.id===task.dish)
 let status='check-provider'
 try{
  if(dish?.active&&dish.cycle===task.cycle){
   const sent=await deliver('whatsapp','',env,fetch,{sid:env.DISH_TEMPLATE,vars:{'1':dish.name}})
   status=sent.status==='queued'?'queued':'submitted'
  }
 }catch{/* No automatic retries on ambiguous delivery. */}
 await env.DB.batch([sql('UPDATE watch9 SET status=? WHERE guest=? AND dish=? AND cycle=?',status,task.guest,task.dish,task.cycle)])
}
