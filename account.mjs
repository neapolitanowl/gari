const json=(obj,status=200,headers={})=>Response.json(obj,{status,headers:{'cache-control':'no-store',...headers}})
const text=new TextEncoder()
export const digest=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',text.encode(v))),n=>n.toString(16).padStart(2,'0')).join('')
const random=()=>crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')
const readCookie=(r,k)=>(r.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(k+'='))?.slice(k.length+1)
const cookie=(key,value,ttl)=>key+'='+value+'; Max-Age='+ttl+'; Path=/; HttpOnly; SameSite=Lax; Secure'
const sessionKey='__Host-gari6',flowKey='__Host-flow6'
const exec=async(db,sql,...params)=>(await db.batch([db.prepare(sql).bind(...params)]))[0].results
export const providers=e=>/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(e.SUPABASE_URL||'')&&e.SUPABASE_PUBLISHABLE_KEY?(e.AUTH_METHODS||'').split(',').map(k=>k.trim().toLowerCase()).filter(k=>['google','facebook','email','phone'].includes(k)):[]
// Session roles are derived from server data only. Rotating STAFF_KEY invalidates staff sessions.
const staffId=async env=>'staff-'+await digest('staff|'+env.STAFF_KEY+'|'+(env.STAFF_USER_ID||''))
async function issue(env,account,seconds){
 const id=random()
 await exec(env.DB,'INSERT INTO sessions6 (token,account,expires) VALUES(?,?,?)',await digest(id),account,Date.now()+seconds*1000)
 return cookie(sessionKey,id,seconds)
}
export async function account(req,env){
 const id=readCookie(req,sessionKey)
 if(!id)return null
 const [row]=await exec(env.DB,`SELECT s.account,p.name,p.provider,p.blocked,p.phone,p.email
 FROM sessions6 s LEFT JOIN people7 p ON s.account=p.account WHERE s.token=? AND s.expires>?`,await digest(id),Date.now())
 if(!row||row.blocked)return null
 if(row.account.startsWith('staff-'))return env.STAFF_KEY&&row.account===await staffId(env)?{staff:true,owner:true}:null
 if(row.account.startsWith('team-')){
  const [access]=await exec(env.DB,`SELECT t.account FROM team9 t JOIN people7 p ON p.account=t.account
   WHERE t.account=? AND p.email=t.email AND p.blocked=0`,row.account.slice(5))
  return access?{staff:true,owner:false,actor:access.account}:null
 }
 if(!row.provider)return null
 return row
}
async function remember(env,id,name,provider,email=null,phone=null){
 const now=Date.now()
 const [r]=await exec(env.DB,`INSERT INTO people7 (account,name,provider,email,phone,joined,last_login)
 VALUES(?,?,?,?,?,?,?) ON CONFLICT(account) DO UPDATE SET last_login=excluded.last_login,
 email=excluded.email,phone=excluded.phone,provider=excluded.provider
 WHERE blocked=0 RETURNING account`,id,name,provider,email,phone,now,now)
 if(!r)throw Error('Disabled')
}
export async function visitor(env,name,manual=false){
 const id='visit-'+random(),now=Date.now(),token=random()
 // Save new visitors in the same D1 transaction as their first accepted request.
 const ops=[env.DB.prepare('INSERT INTO people7 (account,name,provider,joined,last_login) VALUES(?,?,?,?,?)').bind(id,name,'visitor',now,now)]
 if(!manual)ops.push(env.DB.prepare('INSERT INTO sessions6 (token,account,expires) VALUES(?,?,?)').bind(await digest(token),id,now+86400000))
 return {account:id,name,provider:'visitor',ops,cookie:manual?null:cookie(sessionKey,token,86400)}
}
export const displayName=s=>typeof s==='string'?s.replace(/[<>\x00-\x1f]/g,'').trim().slice(0,60):''
async function signIn(req,env,path){
 const fail=()=>json({error:'access'},401)
 if(path==='/auth/staff'){
  if(!env.STAFF_KEY?.trim())return json({error:'missing_staff_key'},503)
  if(env.STAFF_KEY.trim().length<10)return json({error:'short_staff_key'},503)
  if(!env.DB)return json({error:'database'},503)
 }
 if(!await limit(req,env,path,path==='/auth/staff'?6:10))return json({},429)
 const data=await req.json()
 let id,code
 if(path==='/auth/staff'){
  if(String(data.username||'').trim().toLowerCase()!=='nello'||typeof data.password!=='string')return fail()
  const key=await crypto.subtle.importKey('raw',crypto.getRandomValues(new Uint8Array(32)),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
  if(!await crypto.subtle.verify('HMAC',key,await crypto.subtle.sign('HMAC',key,text.encode(env.STAFF_KEY.trim())),text.encode(data.password.trim())))return fail()
  id=await staffId(env)
 }else if(path==='/auth/register'){
  const name=displayName(data.name)
  if(!name)return fail()
  code=crypto.randomUUID().replaceAll('-','')
  id='card-'+await digest(code)
  await remember(env,id,name,'gari')
 }else{
  if(typeof data.code!=='string'||!/^[0-9a-f]{32}$/.test(data.code))return fail()
  id='card-'+await digest(data.code)
  const [row]=await exec(env.DB,'UPDATE people7 SET last_login=? WHERE account=? AND blocked=0 RETURNING account',Date.now(),id)
  if(!row)return fail()
 }
 return json({ok:true,code},200,{'Set-Cookie':await issue(env,id,28800)})
}
export async function limit(req,env,action,n){
 const window=Math.floor(Date.now()/900000),ip=req.headers.get('CF-Connecting-IP')||'trial'
 const key=await digest((env.STAFF_KEY||'pilot')+'|'+window+'|'+ip+'|'+action)
 const [row]=await exec(env.DB,'INSERT INTO limits6 (key,hits,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET hits=hits+1 RETURNING hits',key,(window+1)*900000)
 return row.hits<=n
}
async function authAPI(env,path,body,token){
 const res=await fetch(env.SUPABASE_URL+'/auth/v1/'+path,{method:body?'POST':'GET',headers:{apikey:env.SUPABASE_PUBLISHABLE_KEY,'content-type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},redirect:'error',body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(12000)})
 if(!res.ok)throw Error('Authentication failed')
 return res.json()
}
async function newSession(env,tok,oauth){
 if(!tok?.access_token)throw Error()
 const u=await authAPI(env,'user',null,tok.access_token)
 if(!u.id||!(u.phone_confirmed_at||u.email_confirmed_at))throw Error()
 if(env.STAFF_USER_ID&&env.STAFF_KEY?.trim().length>=10&&u.id===env.STAFF_USER_ID.trim()){
  return issue(env,await staffId(env),Math.min(3600,Number(tok.expires_in)||3600))
 }
 const id='member-'+await digest('gari|'+u.id)
 const method=oauth||u.app_metadata?.provider
 const provider=['google','facebook','phone','email'].includes(method)?method:(u.phone_confirmed_at?'phone':'email')
 await remember(env,id,displayName(u.user_metadata?.full_name||u.user_metadata?.name)||'Gari '+id.slice(-6),provider,
  u.email_confirmed_at&&u.email?String(u.email).slice(0,180):null,u.phone_confirmed_at&&u.phone?String(u.phone).slice(0,30):null)
 if(oauth&&u.email_confirmed_at&&u.email&&u.identities?.some(x=>x.provider===oauth)){
  const [team]=await exec(env.DB,'SELECT account FROM team9 WHERE account=? AND provider=? AND email=?',id,oauth,u.email)
  if(team)return issue(env,'team-'+id,Math.min(3600,Number(tok.expires_in)||3600))
 }
 return issue(env,id,Math.min(3600,Number(tok.expires_in)||3600))
}
function redirect(url,cookies=[]){
 const headers=new Headers({location:url,'cache-control':'no-store','referrer-policy':'no-referrer'})
 for(const c of cookies)headers.append('Set-Cookie',c)
 return new Response(null,{status:303,headers})
}
export async function auth(req,env,url){
 const path=url.pathname,available=providers(env)
 const fail=()=>json({error:'unavailable'},400)
 try{
 if(req.method==='POST'&&['/auth/staff','/auth/register','/auth/card'].includes(path))return signIn(req,env,path).catch(()=>json({error:'database'},503))
 if(path==='/auth/logout'&&req.method==='POST'){
 await exec(env.DB,'DELETE FROM sessions6 WHERE token=?',await digest(readCookie(req,sessionKey)||''))
 return json({ok:true},200,{'Set-Cookie':cookie(sessionKey,'',0)})
 }
 if(path==='/auth/start'&&req.method==='GET'){
 const p=url.searchParams.get('provider')
 if(!available.includes(p)||!['google','facebook'].includes(p))return fail()
 const verifier=random(),challenge=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',text.encode(verifier))))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
 const q=new URLSearchParams({provider:p,redirect_to:url.origin+'/auth/callback',code_challenge:challenge,code_challenge_method:'s256'})
 return redirect(env.SUPABASE_URL+'/auth/v1/authorize?'+q,[cookie(flowKey,p+'.'+verifier,600)])
 }
 if(path==='/auth/callback'&&req.method==='GET'){
 const code=url.searchParams.get('code'),[provider,verifier]=(readCookie(req,flowKey)||'').split('.')
 if(!code||!verifier||!available.includes(provider)||!['google','facebook'].includes(provider))throw Error()
 const data=await authAPI(env,'token?grant_type=pkce',{auth_code:code,code_verifier:verifier})
 return redirect('/#signed',[await newSession(env,data,provider),cookie(flowKey,'',0)])
 }
 if(req.method!=='POST'||!['/auth/otp','/auth/verify'].includes(path))return fail()
 const {kind,target,code}=await req.json()
 if(!available.includes(kind)||!['email','phone'].includes(kind)||typeof target!=='string'||target.length>160||!(kind==='phone'?/^\+[1-9]\d{7,14}$/:/^[^@\s]+@[^@\s]+\.[^@\s]+$/).test(target))return fail()
 if(!await limit(req,env,path,path.endsWith('otp')?3:8))return json({},429)
 if(path==='/auth/otp'){
 await authAPI(env,'otp',{[kind]:target,create_user:true,...(kind==='phone'?{channel:'sms'}:{})})
 return json({sent:true})
 }
 if(!/^\d{6,10}$/.test(code))return fail()
 const data=await authAPI(env,'verify',{[kind]:target,token:code,type:kind==='phone'?'sms':'email'})
 return json({ok:true},200,{'Set-Cookie':await newSession(env,data)})
 }catch{return path==='/auth/callback'?redirect('/#auth-error',[cookie(flowKey,'',0)]):fail()}
}
export function buckets(req,data){
 const ua=req.headers.get('user-agent')||'',country=req.cf?.country||'XX'
 const allowed=(v,a)=>a.includes(v)?v:'other'
 const match=items=>items.find(([k,r])=>r.test(ua))?.[0]||'other'
 return {country:/^[A-Z]{2}$/.test(country)?country:'XX',browser:match([['Edge',/Edg/],['Firefox',/Firefox|FxiOS/],['Chrome',/Chrome|CriOS/],['Safari',/Safari/]]),os:match([['iOS',/iPhone|iPad/],['Android',/Android/],['macOS',/Macintosh/],['Windows',/Windows/],['Linux',/Linux/]]),referral:allowed(data.source,['direct','self','social','search']),screen:allowed(data.screen,['small','medium','large']),embeds:data.embeds===true?'on':'off'}
}
export async function aggregate(req,env,body){
 if(body?.consent!==true||!['signin','booking'].includes(body.event))return json({},400)
 const day=new Date().toISOString().slice(0,10)
 await env.DB.batch(Object.entries(buckets(req,body)).map(([dimension,value])=>env.DB.prepare('INSERT INTO counts6 (day,event,dimension,value,total) VALUES(?,?,?,?,1) ON CONFLICT(day,event,dimension,value) DO UPDATE SET total=total+1').bind(day,body.event,dimension,value)))
 return json({ok:true})
}
export async function purge(env){
 const now=Date.now()
 await env.DB.batch(['limits6','sessions6'].map(t=>env.DB.prepare('DELETE FROM '+t+' WHERE expires<=?').bind(now)).concat(env.DB.prepare('DELETE FROM counts6 WHERE day<=?').bind(new Date(now-30*864e5).toISOString().slice(0,10))))
}
