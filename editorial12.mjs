import {library13} from './rassegna13.mjs'
const fixed=[...library13,{kind:'article',who:'AIS Campania',where:'AIS Campania',date:'2019-07-08',url:'https://www.aiscampania.it/?p=13952',title:{it:'La seconda cena #Senzaconfini'},text:{it:'Lo squalo nel piatto e le bollicine nel bicchiere. La serata del 29 luglio vista dai sommelier campani.'}}]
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
 await env.DB.batch([env.DB.prepare('INSERT OR REPLACE INTO choices12 VALUES(?,?,?)').bind(cmd.feature13===true?'pin:'+cmd.id:cmd.id,+cmd.visible,Date.now())])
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
  const pinned=choices.get('pin:'+id)
  const score=pinned===undefined?(row.score||0):pinned?25:0
  if(staff)result.push({...row,id,show,score})
  else if(show)result.push({...row,score})
 }
 return result.sort((a,b)=>(b.date||'').localeCompare(a.date||''))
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
// The search API is optional. Retain earlier clippings if a publisher is offline.
export async function news12(env,fetchJSON){
 const configured=env.PRESS_SITES==='www.aisnapoli.it,www.aiscampania.it'?null:env.PRESS_SITES
 const sources=[...new Set((configured??'www.napolike.it,napolissimi.com').split(',').map(s=>s.trim().toLowerCase()).filter(s=>/^[a-z0-9.-]+\.[a-z]{2,}$/.test(s)))].slice(0,4)
 const groups=await Promise.allSettled(sources.map(async host=>{
  const q=host==='napolissimi.com'?'gari':'giappoletana'
  const get=async path=>{
   const r=await fetchJSON('https://'+host+path,{'Accept':'application/json'},{signal:AbortSignal.timeout(5500)})
   if(!Array.isArray(r))throw Error('Not a search response')
   return r
  }
  const items=await get('/?rest_route=/wp/v2/posts&_fields=title,date,link,excerpt&per_page=15&search='+q)
   .catch(()=>get('/?rest_route=/wp/v2/search&per_page=15&search='+q))
   .catch(()=>get('/wp-json/wp/v2/search?per_page=15&search='+q))
  return items.flatMap(item=>{
   const raw=item?.title?.rendered||item?.title
   const url=item?.link||item?.url
   if(typeof raw!=='string'||!/^https:\/\//i.test(url)||!URL.canParse(url))return []
   const u=new URL(url)
   if(u.hostname.replace(/^www\./,'')!==host.replace(/^www\./,'')||u.username||u.password||u.href.length>500)return []
   const title=raw.replace(/<[^>]+>/g,'').replace(/&#8217;/g,'’').replace(/&amp;/g,'&').trim().slice(0,105)
   if(!title||!/\bgari\b|giappoletan/i.test(title+' '+String(item.excerpt?.rendered||''))&&!u.pathname.includes('dove-mangiare-sushi-a-napoli-migliori-ristoranti-da-provare'))return []
   const date=/^\d{4}-\d\d-\d\d/.test(item.date)?item.date.slice(0,10):''
   return [{kind:'article',where:host,who:host,date,url:u.href,title:{it:title},text:{it:'Dalla rassegna di '+host+'. Apri l’articolo originale.'}}]
  })
 }))
 return {items:groups.flatMap(g=>g.value||[]).slice(0,40),failed:sources.filter((_,i)=>groups[i].status==='rejected'),total:sources.length}
}
