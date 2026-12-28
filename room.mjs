const okDay=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
export async function setRoom(db,{day,total,seats}){
 if(day!=='*'&&!okDay(day))return false
 if(!Number.isInteger(total)||total<0||total>100||!Number.isInteger(seats)||seats<1||seats>8)return false
 const [r]=await db.batch([db.prepare(`INSERT INTO room9(day,total,seats)
 SELECT ?,?,? WHERE (?='*' OR NOT EXISTS(
 SELECT 1 FROM gari_guests g,json_each(g.settings,'$.closed') j
 WHERE g.scope='gari-pilot' AND g.guest='sala' AND j.value=?)) AND NOT EXISTS (
 SELECT day FROM occupied12 WHERE 1
 AND day>=? AND (day=? OR (?='*' AND day NOT IN (SELECT day FROM room9)))
 GROUP BY day,minute HAVING SUM(1+(party-1)/CAST(? AS INTEGER))>?)
 ON CONFLICT(day) DO UPDATE SET total=excluded.total,seats=excluded.seats RETURNING day`)
 .bind(day,total,seats,day,day,new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'}),day,day,seats,total)])
 return !!r.results.length
}
export async function room(db,today){
 const [limits,used]=await db.batch([
 db.prepare("SELECT * FROM room9 WHERE day='*' OR day>=?").bind(today),
 db.prepare("SELECT * FROM usage12 WHERE day>=?").bind(today)])
 const peak={},bySlot={}
 for(const {day,minute,occupied} of used.results){
  peak[day]=Math.max(peak[day]||0,occupied)
  const slots=bySlot[day]??={}
  for(let start=1200;start<=1350;start+=30){
   if(minute>=start&&minute<start+120){
    const label=Math.floor(start/60)+':'+(start%60?'30':'00')
    slots[label]=Math.max(slots[label]||0,occupied)
   }
  }
 }
 return {limits:Object.fromEntries(limits.results.map(x=>[x.day,x])),used:peak,bySlot}
}
export function available12(room,day,slot,party){
 const cfg=room.limits[day]||room.limits['*']
 return !cfg||Math.ceil(party/cfg.seats)+(room.bySlot[day]?.[slot]||0)<=cfg.total
}
// Check capacity in the very statement that confirms a booking, even across concurrent Workers.
const start="(CAST(substr(gari_visits.slot,1,2) AS INTEGER)*60+CAST(substr(gari_visits.slot,4,2) AS INTEGER))"
export const capacityGuard=` AND (
 ?!='done' OR (strftime('%w',gari_visits.day) NOT IN ('0','1')
 AND NOT EXISTS(SELECT 1 FROM gari_guests g,json_each(g.settings,'$.closed') j
   WHERE g.scope=gari_visits.scope AND g.guest='sala' AND j.value=gari_visits.day)
 AND COALESCE((SELECT total FROM room9 WHERE day=gari_visits.day),(SELECT total FROM room9 WHERE day='*'),100)
 >= COALESCE((SELECT MAX(occupied) FROM usage12 WHERE day=gari_visits.day AND minute>=${start} AND minute<${start}+120),0)
 + 1 + (party-1)/COALESCE((SELECT seats FROM room9 WHERE day=gari_visits.day),(SELECT seats FROM room9 WHERE day='*'),4))
 )`
