import {compareContacts} from './contacts.mjs'
// Private, Italian front desk. Caller has already validated the server-side staff session.
const reply=(result,status=200)=>Response.json(result,{status,headers:{'cache-control':'no-store'}})
const demo={'demo-marco':'Marco','demo-anna':'Anna','demo-yuki':'Yuki'}
export async function sala(db,scope,cmd,setup={}){
 const query=(sql,...values)=>db.prepare(sql).bind(...values)
 const bad=()=>reply({error:'invalid'},400)
 const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'})
 if(cmd){
  if(typeof cmd.account!=='string'||!(/^(?:member|visit|card)-[0-9a-f]{64}$/.test(cmd.account)||Object.hasOwn(demo,cmd.account)))return bad()
  if(cmd.action==='block'&&typeof cmd.blocked==='boolean'&&!Object.hasOwn(demo,cmd.account)){
   const [result]=await db.batch([
    query('UPDATE people7 SET blocked=? WHERE account=? RETURNING account',+cmd.blocked,cmd.account),
    query('DELETE FROM sessions6 WHERE account=?',cmd.account)])
   if(!result.results.length)return bad()
  }else if(cmd.action==='contact'&&typeof cmd.checked==='boolean'&&typeof cmd.day==='string'&&Number.isSafeInteger(cmd.created)){
   const [r]=await db.batch([query('UPDATE contacts8 SET checked=? WHERE account=? AND day=? AND created=? RETURNING day',+cmd.checked,cmd.account,cmd.day,cmd.created)])
   if(!r.results.length)return reply({error:'changed'},409)
  }else if(cmd.action==='status'){
   const transitions={pending:['done','waiting','cancelled'],waiting:['done','cancelled'],done:['visited','missed','cancelled']}
   if(!Object.hasOwn(transitions,cmd.before)||!transitions[cmd.before].includes(cmd.status)||typeof cmd.day!=='string'||typeof cmd.slot!=='string'||!Number.isInteger(cmd.party))return bad()
   if(['visited','missed'].includes(cmd.status)&&cmd.day>today)return bad()
   const [r]=await db.batch([query(`UPDATE gari_visits SET status=? WHERE scope=? AND guest=? AND day=? AND slot=? AND status=? AND party=? RETURNING day`,
    cmd.status,scope,cmd.account,cmd.day,cmd.slot,cmd.before,cmd.party)])
   if(!r.results.length)return reply({error:'changed'},409)
  }else return bad()
 }
 const [people,visits,prefs]=await db.batch([
  query('SELECT account,name,provider,email,phone,joined,last_login,blocked FROM people7 ORDER BY last_login DESC LIMIT ?',2000),
  query(`SELECT v.guest,v.day,v.channel,v.status,v.party,v.slot,c.phone,c.email,c.phone_ok,c.email_ok,c.checked,c.created,c.language,c.country,c.browser,c.platform,c.referral
    FROM gari_visits v LEFT JOIN contacts8 c ON c.account=v.guest AND c.day=v.day
    WHERE v.scope=? ORDER BY v.day DESC,v.slot LIMIT 5000`,scope),
  query("SELECT guest,settings FROM gari_guests WHERE scope=? AND guest!='sala'",scope)])
 const users=new Map(people.results.map(p=>[p.account,p]))
 function ensure(k){
  if(!users.has(k))users.set(k,{account:k,name:demo[k]||'Gari '+k.slice(-6),provider:demo[k]?'demo':'guest'})
  return users.get(k)
 }
 for(const v of visits.results)ensure(v.guest)
 for(const p of prefs.results){
  const f=JSON.parse(p.settings)
  // Private free-text notes never leave the guest profile.
  Object.assign(ensure(p.guest),{lang:f.lang,offers:!!f.offers,greetings:!!f.greetings,
   watches:f.watches||[],dates:f.share?(f.dates||[]).map(({type,date})=>({type,date})):[]})
 }
 compareContacts([...users.values()],visits.results)
 return reply({...setup,today,users:[...users.values()],visits:visits.results,limited:people.results.length===2000||visits.results.length===5000})
}
