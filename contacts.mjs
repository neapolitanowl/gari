import {buckets} from './account.mjs'
const normalPhone=(s,verified=false)=>{
 let x=String(s||'').replace(/[\s().-]/g,'').replace(/^00/,'+')
 if(!x)return ''
 if(!x.startsWith('+'))x=(verified?'+':'+39')+x
 if(!/^\+[1-9]\d{7,14}$/.test(x))throw Error('phone')
 return x
}
const normalEmail=s=>{
 const v=String(s||'').trim().toLowerCase()
 if(v&&(v.length>180||!/^\S+@[^@\s]+\.[^@\s]+$/.test(v)||v.split('@').length!==2))throw Error('email')
 return v
}
export function contact(req,who,data){
 const officialPhone=normalPhone(who?.phone,true),officialMail=normalEmail(who?.email)
 const email=normalEmail(data.email)||officialMail,phone=normalPhone(data.phone)||officialPhone
 if(!email&&!phone)throw Error('missing')
 // The account provider is authoritative. Never accept verification flags from the browser.
 const details=data.context?.allowed===true?buckets(req,data.context):{}
 return {email,phone,phone_ok:+!!(phone&&officialPhone===phone),email_ok:+!!(email&&officialMail===email),
  language:['it','en','es','de','fr'].includes(data.lang)?data.lang:'it',
  country:details.country||null,browser:details.browser||null,platform:details.os||null,referral:details.referral||null}
}
export function compareContacts(users,requests){
 const index=new Map(),byId=new Map(users.map(u=>[u.account,u]))
 function add(key,id){
  if(!key)return
  if(!index.has(key))index.set(key,new Set())
  index.get(key).add(id)
 }
 for(const u of users){
  u.contacts=[]
  if(u.phone)add(normalPhone(u.phone,true),u.account)
  if(u.email)add(u.email.toLowerCase(),u.account)
 }
 for(const v of requests){
  if(v.phone||v.email){
   add(v.phone,v.guest);add(v.email,v.guest)
   byId.get(v.guest)?.contacts.push({phone:v.phone,email:v.email})
  }
 }
 const counts=new Map()
 for(const v of requests){
  const t=counts.get(v.guest)||{attended:0,missed:0}
  if(v.status==='visited')t.attended++
  if(v.status==='missed')t.missed++
  counts.set(v.guest,t)
 }
 for(const v of requests){
  const matches=new Set([...(index.get(v.phone)||[]),...(index.get(v.email)||[])])
  matches.delete(v.guest)
  v.matches=[...matches].slice(0,15).map(k=>({name:byId.get(k)?.name||'Ospite',...counts.get(k),
   phone:!!index.get(v.phone)?.has(k),email:!!index.get(v.email)?.has(k)}))
  v.history=counts.get(v.guest)
 }
}
