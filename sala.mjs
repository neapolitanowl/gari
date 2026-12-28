import {decorateSignals} from './insights.mjs'
import {setRoom,capacityGuard,room} from './room.mjs'
import {changeRole} from './roles.mjs'
import {compareContacts} from './contacts.mjs'
// Private, Italian front desk. Caller has already validated the server-side staff session.
const reply=(result,status=200)=>Response.json(result,{status,headers:{'cache-control':'no-store'}})
const demo={'demo-marco':'Marco','demo-anna':'Anna','demo-yuki':'Yuki'}
export async function sala(db,scope,cmd,setup={}){
 const query=(sql,...values)=>db.prepare(sql).bind(...values)
 const bad=()=>reply({error:'invalid'},400)
 const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'})
 if(cmd?.action==='room'){
  if(cmd.day!=='*'&&(cmd.day<today||new Date(cmd.day).getUTCDay()<2))return bad()
  if(!await setRoom(db,cmd))return reply({error:'capacity'},409)
 }else if(cmd){
  if(typeof cmd.account!=='string'||!(/^(?:member|visit|card)-[0-9a-f]{64}$/.test(cmd.account)||Object.hasOwn(demo,cmd.account)))return bad()
  if(cmd.action==='role'){
   if(!setup.owner)return reply({error:'owner'},403)
   if(!await changeRole(db,cmd))return bad()
  }else if(cmd.action==='block'&&typeof cmd.blocked==='boolean'&&!Object.hasOwn(demo,cmd.account)){
   const [result]=await db.batch([
    query('UPDATE people7 SET blocked=? WHERE account=? AND account NOT IN (SELECT account FROM team9) RETURNING account',+cmd.blocked,cmd.account),
    query('DELETE FROM sessions6 WHERE account=?',cmd.account)])
   if(!result.results.length)return bad()
  }else if(cmd.action==='contact'&&typeof cmd.checked==='boolean'&&typeof cmd.day==='string'&&Number.isSafeInteger(cmd.created)){
   const [r]=await db.batch([query('UPDATE contacts8 SET checked=? WHERE account=? AND day=? AND created=? RETURNING day',+cmd.checked,cmd.account,cmd.day,cmd.created)])
   if(!r.results.length)return reply({error:'changed'},409)
  }else if(cmd.action==='status'){
   const transitions={pending:['done','waiting','cancelled'],waiting:['done','cancelled'],done:['visited','missed','cancelled']}
   if(!Object.hasOwn(transitions,cmd.before)||!transitions[cmd.before].includes(cmd.status)||typeof cmd.day!=='string'||typeof cmd.slot!=='string'||!Number.isInteger(cmd.party))return bad()
   if(['visited','missed'].includes(cmd.status)&&cmd.day>today)return bad()
   const [r]=await db.batch([query(`UPDATE gari_visits SET status=? WHERE scope=? AND guest=? AND day=? AND slot=? AND status=? AND party=?${capacityGuard} RETURNING day`,
    cmd.status,scope,cmd.account,cmd.day,cmd.slot,cmd.before,cmd.party,cmd.status)])
   if(!r.results.length)return reply({error:'changed'},409)
  }else return bad()
 }
 const [people,visits,prefs]=await db.batch([
  query('SELECT account,name,provider,email,phone,joined,last_login,blocked,EXISTS(SELECT 1 FROM team9 WHERE team9.account=people7.account) AS manager FROM people7 ORDER BY last_login DESC LIMIT ?',2000),
  query(`SELECT v.guest,v.day,v.channel,v.status,v.party,v.slot,c.phone,c.email,c.phone_ok,c.email_ok,c.checked,c.created,c.language,c.country,c.browser,c.platform,c.referral,s.net,s.client,s.region,s.screen,r.country AS area11,r.source AS source11,e.title AS eventTitle,n.ip,n.city,d.info AS food12
    FROM gari_visits v LEFT JOIN contacts8 c ON c.account=v.guest AND c.day=v.day
    LEFT JOIN signals10 s ON s.account=v.guest AND s.day=v.day AND s.stamp>?
    LEFT JOIN guest_net12 n ON n.account=s.account AND n.day=s.day AND n.stamp>?
    LEFT JOIN dining12 d ON d.account=v.guest AND d.day=v.day AND v.status!='cancelled' AND d.day>=?
    LEFT JOIN event_source11 e ON e.scope=v.scope AND e.guest=v.guest AND e.day=v.day
    LEFT JOIN requests11 r ON r.account=s.account AND r.day=s.day
    WHERE v.scope=? ORDER BY v.day DESC,v.slot LIMIT 5000`,Date.now()-86400000,Date.now()-86400000,new Date(Date.now()-86400000).toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'}),scope),
  query("SELECT guest,settings,EXISTS(SELECT 1 FROM opt11 o JOIN people7 p ON p.account=o.account WHERE o.account=guest AND '+'||ltrim(p.phone,'+')=o.phone) AS marketing FROM gari_guests WHERE scope=? AND guest!='sala'",scope)])
 const users=new Map(people.results.map(p=>[p.account,p]))
 function ensure(k){
  if(!users.has(k))users.set(k,{account:k,name:demo[k]||'Gari '+k.slice(-6),provider:demo[k]?'demo':'guest'})
  return users.get(k)
 }
 for(const v of visits.results){
  ensure(v.guest)
  v.dining=v.food12?JSON.parse(v.food12):null
  delete v.food12
 }
 for(const p of prefs.results){
  const f=JSON.parse(p.settings)
  // Private free-text notes never leave the guest profile.
  Object.assign(ensure(p.guest),{lang:f.lang,dining:f.dining,offers:setup.live?!!p.marketing:!!f.offers,greetings:!!f.greetings,
   watches:f.watches||[],dates:f.share?(f.dates||[]).map(({type,date})=>({type,date})):[]})
 }
 decorateSignals(users,visits.results)
 compareContacts([...users.values()],visits.results)
 const [history,notices,usage,campaigns]=await db.batch([
 query('SELECT version,action,stamp FROM menu_history9 ORDER BY version DESC LIMIT ?',12),
 query('SELECT dish,cycle,status,COUNT(*) AS n FROM watch9 WHERE stamp>? GROUP BY dish,cycle,status',Date.now()-86400000*7),
 query('SELECT used FROM budget9 WHERE channel=?','whatsapp'),
 query('SELECT event,state,count(*) AS n FROM sends11 WHERE stamp>? GROUP BY event,state',Date.now()-30*86400000)])
 return reply({...setup,campaigns:campaigns.results,room:await room(db,today),history:history.results,notices:notices.results,used:usage.results[0]?.used||0,today,users:[...users.values()],visits:visits.results,limited:people.results.length===2000||visits.results.length===5000})
}
