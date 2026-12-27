import {limit} from './account.mjs'
const reply=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store'}})
const destination='14.216701,40.8627828'
async function read(url){
 const res=await fetch(url,{signal:AbortSignal.timeout(6500),redirect:'error',headers:{'User-Agent':'Gari-Osteria-Pilot/1.0 (+https://gari-prova.noctuanorma.workers.dev/)'}})
 if(!res.ok)throw Error('provider')
 return res.json()
}
export async function route8(req,env,cmd){
 const q=typeof cmd.origin==='string'?cmd.origin.trim():''
 if(q.length<2||q.length>155)return reply({},400)
 // Precomputed car route from Piazza Garibaldi, OSRM, 2026-12-27. Distance and duration, no live traffic.
 if(/^(?:(?:p(?:iazza|\.zza)|stazione) +)?(?:giuseppe +)?garibaldi(?:,? (?:napoli|naples))?$|^(?:stazione (?:di )?)?napoli centrale$/i.test(q))
  return reply({metres:7887.1,seconds:703.9,label:'Piazza Garibaldi, Napoli',station:true})
 if(!await limit(req,env,'directions',12))return reply({},429)
 const now=Date.now()
 const [guard]=await env.DB.batch([env.DB.prepare("INSERT INTO geolimit8(name,stamp) VALUES('geo',?) ON CONFLICT(name) DO UPDATE SET stamp=excluded.stamp WHERE stamp<? RETURNING stamp").bind(now,now-1100)])
 if(!guard.results.length)return reply({},429)
 try{
  let coords,label
  if(/^-?\d{1,2}(\.\d+)?,\s*-?\d{1,3}(\.\d+)?$/.test(q)){
   coords=q.split(',').map(Number).reverse()
   label=q
  }else{
   const url=new URL(env.GEOCODER_URL||'https://photon.komoot.io/api/')
   url.search=new URLSearchParams({q,limit:'4',lat:'40.852',lon:'14.268',bbox:'13.9,40.57,14.65,41.14'})
   const data=await read(url)
   const hit=data.features.find(r=>r.geometry?.type==='Point')
   if(!hit)return reply({},404)
   const p=hit.properties
   label=[...new Set([p.name,p.street,p.housenumber,p.city].filter(Boolean))].join(', ').slice(0,165)
   coords=hit.geometry.coordinates
  }
  const [lon,lat]=coords
  if(!Number.isFinite(lon)||!Number.isFinite(lat)||lon<13.9||lon>14.65||lat<40.57||lat>41.14)return reply({},404)
  const url=(env.ROUTER_URL||'https://router.project-osrm.org/route/v1/driving/')+lon.toFixed(5)+','+lat.toFixed(5)+';'+destination+'?overview=false&steps=false'
  const road=(await read(url)).routes?.[0]
  if(!Number.isFinite(road?.distance)||!Number.isFinite(road.duration))return reply({},404)
  return reply({metres:road.distance,seconds:road.duration,label})
 }catch{return reply({},503)}
}
