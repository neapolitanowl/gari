export const newBoard12=live=>live?{version:0,closed:[],hideSample:true,items:[]}:{version:0,closed:[],items:[{id:'dish',name:'Ramen con gallo affumicato e gamberone',price:'24'},{id:'dish2',name:'Polpo affumicato e confettura di rose',price:''},{id:'tarallo',name:'Tarallalero',price:''},{id:'furai',name:'Mozzarella furai',price:''}]}
export const canonical=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const str=(s,n)=>typeof s==='string'&&s.trim().length<=n?s.trim():''
const money=s=>typeof s==='string'&&/^\d{1,3}([.,]\d{1,2})?$/.test(s)&&Number(s.replace(',','.'))>0?s.replace(',','.'):''
export function allergenCodes(v){
 if(!Array.isArray(v)||v.length>14||v.some(i=>!Number.isInteger(i)||i<0||i>=14))throw Error('allergens')
 return [...new Set(v)].sort((a,b)=>a-b)
}
// Keep one stable preference ID even when a special becomes a regular dish.
const courses13=['Provola furai','Fish & chips giappoletano','Gnocchetti e moscardini','Tataki di tonno al papavero','Raviolino di pasta fillo'].map(canonical)
function dishId13(board,key,fallback){
 const n=courses13.indexOf(key),id='course-'+(n+1)
 return n>=0&&!board.items.some(x=>x.id===id)?id:fallback
}
export function archive13(board){
 for(const event of board.events||[]){
  for(const [index,row] of (event.rows||[]).entries()){
   const key=canonical(row.name)
   if(!key||board.items.length>=500||board.items.some(d=>d.id===row.id||canonical(d.name)===key))continue
   const fallback='ev-'+event.id.slice(0,30)+'-'+index
   const id=dishId13(board,key,board.items.some(d=>d.id===fallback)?crypto.randomUUID():fallback)
   board.items.push({id,name:row.name,price:row.price||'',active:false,cycle:0,allergens:row.allergens||[]})
  }
 }
 return board
}
export function updateCatalog(board,a,today){
 const wines=board.wines??=[]
 if(a.action==='historic'){
  if(!Number.isInteger(a.course)||a.course<1||a.course>5||typeof a.active!=='boolean')return false
  if(board.hideSample&&a.active){
   board.historic=Object.fromEntries([1,2,3,4,5].map(i=>[i,{...board.historic?.[i],active:false}]))
  }
  try{(board.historic??={})[a.course]={active:a.active,allergens:allergenCodes(a.allergens||[])}}catch{return false}
  if(a.active)board.hideSample=false
 }else if(a.action==='service'){
  if(!['booking','photos','events','promos','stats','dishes','social'].includes(a.key)||typeof a.enabled!=='boolean')return false
  board.services={...board.services,[a.key]:a.enabled}
 }else if(a.action==='event'){
  const list=(board.events||[]).filter(e=>e.date>=today)
  if(a.id&&!list.some(e=>e.id===a.id))return false
  const prior=list.find(e=>e.id===a.id)
  if(a.remove===true&&a.id){
   if(prior?.source12)board.dismissed12=[{url:prior.source12,date:prior.date},...(board.dismissed12||[]).filter(r=>r.date>=today)].slice(0,100)
   board.events=list.filter(e=>e.id!==a.id);return true}
  const title=str(a.title,72),notes=str(a.notes,600),date=str(a.date,10),price=money(a.price)
  if(new Date(date).getUTCDay()<2||board.closed.includes(date))return false
  if(!title||/[\r\n\t]/.test(title)||!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||
   new Date(date).toISOString().slice(0,10)!==date||date<today||(!price&&a.price)||(!notes&&a.notes)||(!a.id&&list.length>=15))return false
  if(!Array.isArray(a.rows)||a.rows.length>35||list.some(e=>e.id!==a.id&&e.date===date&&canonical(e.title)===canonical(title)))return false
  const rows=[]
  for(const row of a.rows){
   const d=row?.id&&board.items.find(x=>x.id===row.id)
   const name=d?d.name:str(row?.name,85),cost=d?d.price:money(row?.price)
   if((row?.id&&!d)||!name||(!cost&&row?.price)||rows.some(x=>canonical(x.name)===canonical(name)))return false
   rows.push({name,price:cost||'',id:d?.id||'',allergens:d?.allergens||[]})
  }
  const event={id:a.id||crypto.randomUUID(),title,date,price,notes,rows}
  if(prior?.source12)Object.assign(event,{source12:prior.source12,network12:prior.network12,manual12:true})
  board.events=[event,...list.filter(e=>e.id!==a.id)]
  archive13(board)
 }else if(a.action==='wine'){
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
   if(row.allergens!==undefined){
    try{value.allergens=allergenCodes(row.allergens)}catch{return false}
   }
   if(old){
    if(active&&!old.active){old.cycle=(old.cycle||0)+1;old.last=today}
    Object.assign(old,value)
   }else if(board.items.length<500)board.items.unshift({...value,id:dishId13(board,key,crypto.randomUUID()),cycle:active?1:0,last:active?today:null})
   else return false
  }
  if(a.action==='bulk'&&a.replace===true){
   for(const d of board.items)if(!seen.has(canonical(d.name)))d.active=false
   board.hideSample=true
  }
 }
 return true
}
export function journal(db,board,before,action,scope,status='preview',campaign=false){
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
 if(campaign){
  writes.push(stmt(`INSERT OR IGNORE INTO sends11(event,phone,stamp,state)
   SELECT ?,o.phone,?,'ready' FROM opt11 o JOIN people7 p ON p.account=o.account
   WHERE p.blocked=0 AND '+'||ltrim(p.phone,'+')=o.phone AND o.stamp<=?
   AND NOT EXISTS(SELECT 1 FROM stop10 WHERE phone=o.phone)
   AND EXISTS(SELECT 1 FROM gari_guests WHERE scope=? AND guest='sala' AND json_extract(settings,'$.revision')=?)`,
   board.events[0].id,stamp,stamp,scope,rev))
 }
 if(action==='service'){
  const disabled=board.services
  if(disabled.events===false||disabled.promos===false)writes.push(stmt(`UPDATE sends11 SET state='paused' WHERE state='ready' AND EXISTS(SELECT 1 FROM gari_guests WHERE scope=? AND guest='sala' AND json_extract(settings,'$.revision')=?)`,scope,rev))
  if(disabled.dishes===false)writes.push(stmt(`UPDATE watch9 SET status='paused' WHERE status='preview' AND EXISTS(SELECT 1 FROM gari_guests WHERE scope=? AND guest='sala' AND json_extract(settings,'$.revision')=?)`,scope,rev))
 }
 return writes
}
