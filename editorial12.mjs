const fixed=[{kind:'article',who:'AIS Campania',where:'AIS Campania',date:'2019-07-08',url:'https://www.aiscampania.it/?p=13952',title:{it:'La seconda cena #Senzaconfini'},text:{it:'Lo squalo nel piatto e le bollicine nel bicchiere. La serata del 29 luglio vista dai sommelier campani.'}}]
export async function key12(value){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
 return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
}
export async function choices12(env){
 const [r]=await env.DB.batch([env.DB.prepare('SELECT id,visible FROM choices12 WHERE stamp>?').bind(0)])
 return new Map(r.results.map(x=>[x.id,!!x.visible]))
}
export async function moderate12(env,cmd){
 if(!/^[a-f0-9]{64}$/.test(cmd?.id)||typeof cmd.visible!=='boolean')return false
 await env.DB.batch([env.DB.prepare('INSERT OR REPLACE INTO choices12 VALUES(?,?,?)').bind(cmd.id,+cmd.visible,Date.now())])
 return true
}
export async function select12(env,entries,staff=false){
 const choices=await choices12(env)
 const result=[]
 const seen=new Set()
 for(const row of [...entries,...fixed]){
  const id=await key12(JSON.stringify([row.kind,row.url,row.who,row.text.it]))
  if(seen.has(id))continue
  seen.add(id)
  const show=choices.get(id)??!!row.legacy12
  if(staff)result.push({...row,id,show})
  else if(show)result.push(row)
 }
 return result
}
export async function selectGoogle12(env,reviews,staff){
 const choices=await choices12(env),out=[]
 for(const r of reviews){
  const key=r.name||r.googleMapsUri||[r.authorAttribution?.uri,r.publishTime].join(':')
  if(!key||key===':')continue
  const id=await key12('places:'+key)
  const show=choices.get(id)??false
  if(staff)out.push({...r,id,show})
  else if(show)out.push(r)
 }
 return out
}
export async function news12(env,fetchJSON){
 const sources=(env.PRESS_SITES??'www.aisnapoli.it,www.aiscampania.it').split(',').map(s=>s.trim()).filter(s=>/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(s)).slice(0,4)
 if(!sources.length)return []
 const groups=await Promise.allSettled(sources.map(async host=>{
  const items=await fetchJSON('https://'+host+'/wp-json/wp/v2/search?search=giappoletana&per_page=15')
  return items.flatMap(item=>{
   if(typeof item.title!=='string'||!/\bgari\b|giappoletan/i.test(item.title)||!/^https:\/\//.test(item.url))return []
   const u=new URL(item.url)
   if(u.hostname.replace(/^www\./,'')!==host.replace(/^www\./,'')||u.username||u.password||u.href.length>500)return []
   const title=item.title.replace(/<[^>]+>/g,'').replace(/&#8217;/g,'’').replace(/&amp;/g,'&').slice(0,105)
   return [{kind:'article',where:host,who:host,date:'',url:u.href,title:{it:title},text:{it:'Dalla rassegna di '+host+'. Apri l’articolo originale.'}}]
  })
 }))
 if(!groups.some(r=>r.status==='fulfilled'))throw Error('press unavailable')
 return groups.flatMap(g=>g.value||[]).slice(0,30)
}
