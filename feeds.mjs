import {selectGoogle12,select12,news12} from './editorial12.mjs'
import {syncSocial12} from './social12.mjs'
// Only authorised restaurant accounts and operator-approved syndication feeds.
const clean=(x,n=220)=>typeof x==='string'?x.replace(/\s+/g,' ').trim().slice(0,n):''
function link(s,domains=[]){
 try{const u=new URL(s)
 if(u.protocol==='https:'&&!u.username&&!u.password&&(!domains.length||domains.some(d=>u.hostname===d||u.hostname.endsWith('.'+d))))return u.href
 }catch{}
 return ''
}
async function data(url,headers={},options={}){
 const res=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(9000),...options})
 if(!res.ok)throw Error('Provider refused')
 const txt=await res.text();if(txt.length>500000)throw Error('Response too large')
 return JSON.parse(txt)
}
export function interesting(posts,source,mode='keywords'){
 const allowed=/ramen|raviol|degustaz|evento|lavagna|piatt|festa|menu|menù|roll|special|vino|novit|offerta|sconto|promozione|cena|calici|aperitivo|orari|apert|chius|prenota|#gariweb/i
 return posts.slice(0,18).flatMap(p=>{
 const body=clean(p.caption||p.message,1300)
 const fb=source==='Facebook'
 const url=link(p.permalink||p.permalink_url,fb?['facebook.com']:['instagram.com'])
 if(!url||!body||/#nosito\b/i.test(body)||!(mode==='tag'?/#gariweb\b/i:allowed).test(body))return []
 const image=link(p.full_picture||p.thumbnail_url||(p.media_type!=='VIDEO'&&p.media_url),['fbcdn.net','cdninstagram.com','instagram.com','facebook.com','fbsbx.com'])
 const date=clean(p.timestamp||p.created_time,10)
 return [{where:source,text:{it:body},date,url,image}]
 }).slice(0,4)
}
function multilingual(o,max){
 if(typeof o==='string')return {it:clean(o,max)}
 return Object.fromEntries(['it','en','de','es','fr'].map(k=>[k,clean(o?.[k],max)]))
}
export function curate(entries){
 return entries.slice(0,80).filter(x=>x.approved===true&&['article','review'].includes(x.kind)&&link(x.url))
 .map(x=>({kind:x.kind,text:multilingual(x.text,x.kind==='review'?115:350),title:multilingual(x.title,85),who:clean(x.who,65),where:clean(x.where,48),url:link(x.url),date:clean(x.date,10),score:(x.funny===true?8:0)+(x.featured===true?8:0)+Math.min(5,Number(x.rating)||0)}))
 .filter(x=>x.where&&x.text.it&&(x.kind==='article'?x.title.it:x.who))
 .sort((a,b)=>b.score-a.score||b.date.localeCompare(a.date)).slice(0,15)
}
export async function translate(rows,env,previous){
 if(!env.DEEPL_KEY)return
 for(const r of rows){
 const old=previous.find(x=>x.url===r.url&&x.text?.it===r.text.it&&x.title?.it===r.title?.it)
 if(old)for(const key of ['text','title'])if(r[key])for(const lang of ['en','de','es','fr'])r[key][lang]||=old[key]?.[lang]||''
 }
 for(const [lang,target_lang] of [['en','EN-GB'],['de','DE'],['es','ES'],['fr','FR']]){
 const fields=rows.flatMap(r=>[r.text,r.title]).filter(t=>t?.it&&!t[lang])
 if(!fields.length)continue
 try{
 const result=await data('https://api-free.deepl.com/v2/translate',{'Authorization':'DeepL-Auth-Key '+env.DEEPL_KEY,'content-type':'application/json'},{method:'POST',body:JSON.stringify({text:fields.map(t=>t.it),source_lang:'IT',target_lang})})
 fields.forEach((t,i)=>t[lang]=clean(result.translations[i]?.text,450))
 }catch{/* Untranslated original remains visible. */}
 }
}
const getRows=async env=>(await env.DB.batch([env.DB.prepare('SELECT * FROM sources6 WHERE updated>?').bind(Date.now()-48*3600000)]))[0].results
const known13=url=>(/^(https:\/\/)(www\.)?(napolissimi\.com\/gari\/?$|aiscampania\.it\/\?p=(13713|13952)$|aisnapoli\.it\/event\/29-dicembre-senzaconfini-da-gari-osteria-giappoletana\/?$|napolike\.it\/dove-mangiare-sushi-a-napoli-migliori-ristoranti-da-provare\/?$)/i.test(url))
export async function refresh(env){
 const version=/^v\d+\.0$/.test(env.GRAPH_VERSION||'')?env.GRAPH_VERSION:'v25.0'
 const tasks=[]
 if(env.IG_TOKEN&&/^\d+$/.test(env.IG_ID))tasks.push(['Instagram',async()=>interesting((await data('https://graph.instagram.com/'+version+'/'+env.IG_ID+'/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=12',{Authorization:'Bearer '+env.IG_TOKEN})).data,'Instagram',env.SOCIAL_MODE)])
 if(env.FB_TOKEN&&/^\d+$/.test(env.FB_PAGE_ID))tasks.push(['Facebook',async()=>interesting((await data('https://graph.facebook.com/'+version+'/'+env.FB_PAGE_ID+'/posts?fields=message,created_time,full_picture,permalink_url&limit=12',{Authorization:'Bearer '+env.FB_TOKEN})).data,'Facebook',env.SOCIAL_MODE)])
 if(link(env.EDITORIAL_URL))tasks.push(['editorial',async()=>curate((await data(env.EDITORIAL_URL,env.EDITORIAL_TOKEN?{Authorization:'Bearer '+env.EDITORIAL_TOKEN}:{})).entries)])
 if(link(env.REVIEW_FEED_URL))tasks.push(['inbox',async()=>curate((await data(env.REVIEW_FEED_URL,env.REVIEW_FEED_TOKEN?{Authorization:'Bearer '+env.REVIEW_FEED_TOKEN}:{})).entries)])
 if(env.PRESS_SITES!=='off')tasks.push(['stampa',async()=>news12(env,data)])
 const old=await getRows(env),report={},social=[]
 for(const [name,read] of tasks){
 try{
 let result=await read()
 if(name==='stampa'){
  const prev=JSON.parse(old.find(x=>x.source===name)?.payload||'[]')
  const {items,failed,total}=result
  const fresh=items.filter(r=>!known13(r.url)&&!prev.some(e=>e.url===r.url))
  const warning=failed.length?' · '+failed.join(', ')+(failed.length===1?' non disponibile.':' non disponibili.')+' I ritagli salvati restano consultabili.':''
  report[name]=`Fonti consultate: ${total-failed.length} su ${total} · Nuovi articoli: ${fresh.length}${warning}`
  if(!fresh.length)continue
  result=[...fresh,...prev].slice(0,60)
 }
 if(name!=='stampa')await translate(result,env,JSON.parse(old.find(x=>x.source===name)?.payload||'[]'))
 await env.DB.batch([env.DB.prepare('INSERT OR REPLACE INTO sources6 (source,payload,updated) VALUES(?,?,?)').bind(name,JSON.stringify(result),Date.now())])
 if(name==='Facebook'||name==='Instagram')social.push(...result)
 if(name!=='stampa')report[name]=result.length
 }catch{report[name]=name==='stampa'?'Aggiornamento interrotto. Controlla le fonti e il database.':'errore'}
 }
 if(social.length){
  try{const n=await syncSocial12(env,social);if(n)report.Serate=n}catch{report.Serate='errore'}
 }
 return report
}
export async function content(env,staff=false){
 const enabled=new Set([env.IG_TOKEN?'Instagram':'',env.FB_TOKEN?'Facebook':'',env.EDITORIAL_URL?'editorial':'',env.REVIEW_FEED_URL?'inbox':'',env.PRESS_SITES==='off'?'':'stampa'])
 const rows=(await getRows(env)).filter(x=>enabled.has(x.source)).flatMap(x=>JSON.parse(x.payload).map(r=>({...r,legacy12:x.source==='editorial'})))
 const seen=new Set()
 const posts=rows.filter(r=>!r.kind).sort((a,b)=>b.date.localeCompare(a.date)).filter(x=>{
 const key=x.text.it.toLowerCase().slice(0,55);if(seen.has(key))return false;seen.add(key);return true
 })
 const chosen=await select12(env,rows.filter(x=>x.kind&&(x.kind!=='article'||!known13(x.url))),staff)
 return {posts,reviews:chosen.filter(x=>x.kind==='review'),press:chosen.filter(x=>x.kind==='article'),google:!!(env.PLACES_KEY&&env.PLACE_ID)}
}
export async function googleReviews(env,lang,staff=false){
 if(!env.PLACES_KEY||!env.PLACE_ID||!['it','en','de','es','fr'].includes(lang))throw Error()
 const result=await data('https://places.googleapis.com/v1/places/'+encodeURIComponent(env.PLACE_ID)+'?languageCode='+lang,{'X-Goog-Api-Key':env.PLACES_KEY,'X-Goog-FieldMask':'rating,userRatingCount,reviews,googleMapsUri,attributions'})
 return {rating:result.rating,count:result.userRatingCount,url:link(result.googleMapsUri),attributions:result.attributions||[],reviews:await selectGoogle12(env,result.reviews||[],staff)}
}
