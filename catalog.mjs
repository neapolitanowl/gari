export const canonical=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const str=(s,n)=>typeof s==='string'&&s.trim().length<=n?s.trim():''
const money=s=>typeof s==='string'&&/^\d{1,3}([.,]\d{1,2})?$/.test(s)&&Number(s.replace(',','.'))>0?s.replace(',','.'):''
export function updateCatalog(board,a,today){
 const wines=board.wines??=[]
 if(a.action==='wine'){
  const name=str(a.name,85),type=a.type,price=money(a.price)
  if(!name||!['bianco','rosso','rosato','bollicine','dolce','arancione'].includes(type)||(!price&&a.price)||wines.some(w=>w.id!==a.id&&canonical(w.name)===canonical(name)))return false
  const value={name,type,price,tags:str(a.tags,130),available:a.available===true}
  if(a.id){
   const w=wines.find(w=>w.id===a.id)
   if(!w)return false
   Object.assign(w,value)
  }else if(wines.length<120)wines.push({...value,id:crypto.randomUUID()})
  else return false
 }else if(a.action==='special'){
  if(a.remove===true){delete board.special;return true}
  const text=str(a.text,350),end=str(a.end,10)
  if(!text||!/^\d{4}-\d\d-\d\d$/.test(end)||end<today||!Number.isFinite(Date.parse(end))||new Date(end).toISOString().slice(0,10)!==end)return false
  board.special={text,end}
 }else{
  const rows=a.action==='bulk'?a.rows:[a]
  if(!Array.isArray(rows)||!rows.length||rows.length>50)return false
  const seen=new Set()
  for(const row of rows){
   const name=str(row?.name,85),key=canonical(name),price=money(row?.price)
   if(!name||!key||!price||seen.has(key))return false
   seen.add(key)
   const same=board.items.find(d=>canonical(d.name)===key)
   const old=row.id?board.items.find(d=>d.id===row.id):same
   if((row.id&&!old)||(same&&same!==old)||(a.action==='edit'&&!row.id))return false
   const wine=row.wine===undefined?old?.wine||'':row.wine
   if(wine!==''&&!wines.find(w=>w.id===wine))return false
   const active=row.active!==false
   const value={name,price,active,wine,description:row.description===undefined?old?.description||'':str(row.description,165)}
   if(old){
    if(active&&!old.active){old.cycle=(old.cycle||0)+1;old.last=today}
    Object.assign(old,value)
   }else if(board.items.length<500)board.items.unshift({...value,id:crypto.randomUUID(),cycle:active?1:0,last:active?today:null})
   else return false
  }
  if(a.action==='bulk'&&a.replace===true){
   for(const d of board.items)if(!seen.has(canonical(d.name)))d.active=false
   board.hideSample=true
  }
 }
 return true
}
export function journal(db,board,before,action,scope,status='preview'){
 const stamp=Date.now(),rev=board.revision
 const stmt=(sql,...args)=>db.prepare(sql).bind(...args)
 // The revision guard ensures that a stale editor cannot create new history or notifications.
 const writes=[stmt(`INSERT INTO menu_history9(version,stamp,action,snapshot)
 SELECT ?,?,?,settings FROM gari_guests WHERE scope=? AND guest='sala' AND json_extract(settings,'$.revision')=?`,
 board.version,stamp,action,scope,rev)]
 const returned=board.items.filter(d=>d.active&&before.some(p=>p.id===d.id&&!p.active))
 if(returned.length)writes.push(stmt(`INSERT OR IGNORE INTO watch9(guest,dish,cycle,stamp,status)
 SELECT p.account,json_extract(d.value,'$.id'),json_extract(d.value,'$.cycle'),?,?
 FROM gari_guests g JOIN people7 p ON g.guest=p.account AND p.blocked=0,
 json_each(g.settings,'$.watches') w, json_each(?) d
 WHERE g.scope=? AND json_extract(d.value,'$.id')=w.value AND EXISTS(
 SELECT 1 FROM gari_guests WHERE scope=? AND guest='sala' AND json_extract(settings,'$.revision')=?)`,
 stamp,status,JSON.stringify(returned.map(({id,cycle})=>({id,cycle}))),scope,scope,rev))
 return writes
}
