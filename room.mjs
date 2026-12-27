const okDay=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
export async function setRoom(db,{day,total,seats}){
 if(day!=='*'&&!okDay(day))return false
 if(!Number.isInteger(total)||total<0||total>100||!Number.isInteger(seats)||seats<1||seats>8)return false
 const [r]=await db.batch([db.prepare(`INSERT INTO room9(day,total,seats)
 SELECT ?,?,? WHERE NOT EXISTS (
 SELECT day FROM gari_visits WHERE scope='gari-pilot' AND status IN ('done','visited')
 AND day>=? AND (day=? OR (?='*' AND day NOT IN (SELECT day FROM room9)))
 GROUP BY day HAVING SUM((party+?-1)/?)>?)
 ON CONFLICT(day) DO UPDATE SET total=excluded.total,seats=excluded.seats RETURNING day`)
 .bind(day,total,seats,new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'}),day,day,seats,seats,total)])
 return !!r.results.length
}
export async function room(db,today){
 const [limits,used]=await db.batch([
 db.prepare("SELECT * FROM room9 WHERE day='*' OR day>=?").bind(today),
 db.prepare("SELECT * FROM usage9 WHERE day>=?").bind(today)])
 return {limits:Object.fromEntries(limits.results.map(x=>[x.day,x])),used:Object.fromEntries(used.results.map(x=>[x.day,x.occupied]))}
}
// Check capacity in the very statement that confirms a booking, even across concurrent Workers.
export const capacityGuard=` AND (
 ?!='done' OR COALESCE((SELECT total FROM room9 WHERE day=gari_visits.day),(SELECT total FROM room9 WHERE day='*'),100)
 >= COALESCE((SELECT occupied FROM usage9 WHERE day=gari_visits.day),0)
 + 1 + (party-1)/COALESCE((SELECT seats FROM room9 WHERE day=gari_visits.day),(SELECT seats FROM room9 WHERE day='*'),4)
 )`
