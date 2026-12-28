import {canonical,updateCatalog,journal,newBoard12} from './catalog.mjs'
import {offerReady} from './events.mjs'
export function socialEvent12(post,today){
 const source=post.text?.it||''
 const hit=source.match(/#(?:evento|offerta)\s+(\d{1,2})[./-](\d{1,2})[./-](\d{4})\b/i)
 if(!hit||/#nosito\b/i.test(source))return
 const date=[hit[3],hit[2].padStart(2,'0'),hit[1].padStart(2,'0')].join('-')
 if(!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date<today||new Date(date).getUTCDay()<2)return
 const body=source.replace(hit[0],'').replace(/#gariweb\b/gi,'').trim()
 const parts=body.split(/\s*[|]\s*/).filter(Boolean)
 const price=body.match(/(?:€\s*(\d{1,3}(?:[.,]\d{1,2})?)|(\d{1,3}(?:[.,]\d{1,2})?)\s*€)\s*(?:a |per )persona\b/i)
 const title=(parts.shift()||'').slice(0,72).trim()
 if(!title||!canonical(title))return
 return {action:'event',date,title,price:price?.[1]||price?.[2]||'',notes:(parts.length?parts.join(' · '):body.length>72?body:'').slice(0,600),rows:[]}
}
// A tagged post uses the same optimistic write and notification journal as the dashboard.
export async function syncSocial12(env,posts,today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'})){
 const scope='gari-pilot'
 const stmt=(sql,...v)=>env.DB.prepare(sql).bind(...v)
 let count=0
 for(const post of posts){
  const input=socialEvent12(post,today)
  if(!input||!post.url||post.url.length>500)continue
  const [read]=await env.DB.batch([stmt("SELECT settings FROM gari_guests WHERE scope=? AND guest='sala'",scope)])
  const board=read.results.length?JSON.parse(read.results[0].settings):newBoard12(env.GARI_MODE==='live')
  if(board.services?.events===false||board.services?.social===false)break
  if(board.closed.includes(input.date)||board.dismissed12?.some(r=>r.url===post.url&&r.date>=today))continue
  const old=board.events?.find(e=>e.source12===post.url)
  if(old?.manual12||old&&old.date===input.date&&old.title===input.title&&old.notes===input.notes&&old.price===input.price.replace(',','.'))continue
  if(old)input.id=old.id
  if(!updateCatalog(board,input,today))continue
  const first=board.events[0]
  first.source12=post.url
  first.network12=post.where
  const prev=board.version++
  board.revision=crypto.randomUUID()
  const [saved]=await env.DB.batch([stmt(`INSERT INTO gari_guests(scope,guest,settings,changed) VALUES(?,'sala',?,?)
    ON CONFLICT(scope,guest) DO UPDATE SET settings=excluded.settings,changed=excluded.changed
    WHERE gari_guests.changed=? RETURNING changed`,scope,JSON.stringify(board),board.version,prev),
    ...journal(env.DB,board,board.items,'event',scope,'paused',!old&&offerReady(env)&&board.services?.promos!==false)])
  if(saved.results.length)count++
 }
 return count
}
