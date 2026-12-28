import {limit} from './account.mjs'
const reply=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store'}})
const destination=[14.216701,40.8627828]
const landmarks=[
 [/^(?:piazza (?:del )?)?plebiscito$/,'Piazza del Plebiscito',14.24806,40.83639],
 [/^(?:piazza |metro )?dante$/,'Piazza Dante',14.250099,40.849259],
 [/^(?:piazza |metro )?vanvitelli(?: vomero)?$/,'Piazza Vanvitelli',14.23194,40.84389],
 [/^(?:piazza |metro )?municipio$/,'Piazza Municipio',14.25169,40.83998],
 [/^(?:molo )?beverello$/,'Molo Beverello',14.25513,40.83843],
 [/^(?:stazione (?:di )?)?mergellina$/,'Stazione di Mergellina',14.21737,40.8306],
 [/^stadio (?:diego armando )?(maradona|san paolo)$/,'Stadio Diego Armando Maradona',14.193,40.828]
]
const region=([x,y])=>x>=13.5&&x<=15.9&&y>=39.9&&y<=41.7
async function read(url){
 const res=await fetch(url,{signal:AbortSignal.timeout(3600),redirect:'error',headers:{'User-Agent':'Gari-Osteria/2.0 (+https://gari-prova.noctuanorma.workers.dev/)'}})
 if(!res.ok)throw Error('provider')
 return res.json()
}
function km([x,y]){
 const rad=Math.PI/180
 const a=Math.sin((y-destination[1])*rad/2)**2+Math.cos(y*rad)*Math.cos(destination[1]*rad)*Math.sin((x-destination[0])*rad/2)**2
 return 12742*Math.asin(Math.sqrt(a))
}
async function locate(q,env){
 if(/^-?\d{1,2}(\.\d+)?,\s*-?\d{1,3}(\.\d+)?$/.test(q))return {xy:q.split(',').map(Number).reverse(),label:'GPS'}
 const norm=q.toLowerCase().replace(/[,.\s]+/g,' ').replace(/^(napoli|naples) | (napoli|naples|na)$/g,'').replace(/^p zza /,'piazza ').trim()
 const where=landmarks.find(([re])=>re.test(norm))
 if(where)return {xy:where.slice(2),label:where[1]+', Napoli'}
 const near=/napoli|naples|\bna\b|\d{5}/i.test(q)?q:q+', Napoli'
 const number=q.match(/\b\d{1,4}\b/)?.[0]
 const urls=[]
 if(env.GEOAPIFY_KEY)urls.push('https://api.geoapify.com/v1/geocode/search?'+new URLSearchParams({text:q,filter:'countrycode:it',bias:'proximity:14.268,40.852',limit:5,apiKey:env.GEOAPIFY_KEY}))
 for(const text of new Set([near,q])){
  const url=new URL(env.GEOCODER_URL||'https://photon.komoot.io/api/')
  url.search=new URLSearchParams({q:text,limit:'6',lat:'40.852',lon:'14.268',bbox:'13.5,39.9,15.9,41.7'})
  urls.push(url)
 }
 for(const url of urls){
  try{
   const result=await read(url)
   const hits=result.features.filter(r=>r.geometry?.type==='Point'&&region(r.geometry.coordinates)&&r.properties&&!['country','state','city','county'].includes(r.properties.result_type||r.properties.type))
   const hit=hits.find(r=>number&&String(r.properties.housenumber)===number)||hits[0]
   if(!hit)continue
   const p=hit.properties
   const label=p.formatted||[...new Set([p.name,p.street,p.housenumber,p.city].filter(Boolean))].join(', ')
   if(label)return {xy:hit.geometry.coordinates,label:label.slice(0,165),partial:!!number&&String(p.housenumber)!==number}
  }catch{}
 }
}
export async function route8(req,env,cmd){
 const q=typeof cmd.origin==='string'?cmd.origin.trim():''
 if(q.length<2||q.length>155)return reply({},400)
 if(/^(?:(?:p(?:iazza|\.zza)|stazione) +)?(?:giuseppe +)?garibaldi(?:,? (?:napoli|naples))?$|^(?:stazione (?:di )?)?napoli centrale$/i.test(q))
  return reply({metres:7887.1,seconds:703.9,label:'Piazza Garibaldi, Napoli',station:true})
 if(!await limit(req,env,'directions',12))return reply({},429)
 const hit=await locate(q,env)
 if(!hit||!region(hit.xy))return reply({},404)
 const {xy,label,partial}=hit,[x,y]=xy
 const straight=km(xy)
 const osrm=(env.ROUTER_URL||'https://router.project-osrm.org/route/v1/driving/').replace(/\/?$/,'/')+x.toFixed(5)+','+y.toFixed(5)+';'+destination.join(',')+'?overview=false&steps=false'
 const urls=[osrm]
 if(env.GEOAPIFY_KEY)urls.unshift('https://api.geoapify.com/v1/routing?'+new URLSearchParams({waypoints:y+','+x+'|'+destination[1]+','+destination[0],mode:'drive',apiKey:env.GEOAPIFY_KEY}))
 else if(!env.ROUTER_URL)urls.push(osrm.replace('router.project-osrm.org','routing.openstreetmap.de/routed-car'))
 for(const url of urls){
  try{
   const result=await read(url),road=result.routes?.[0]||result.features?.[0]?.properties
   const seconds=road?.duration??road?.time
   if(Number.isFinite(road?.distance)&&road.distance>=0&&Number.isFinite(seconds)&&seconds>=0)return reply({metres:road.distance,seconds,label,partial,geoapify:!!result.features})
  }catch{}
 }
 // A rough urban range is shown only when the address was resolved and both road engines failed.
 if(straight>18)return reply({label,straight})
 return reply({label,partial,straight,low:Math.round(straight*1250),high:Math.round(straight*1850)})
}
