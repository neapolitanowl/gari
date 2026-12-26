// Used only by the self-hosted private Worker. Access to the trial remains separately gated.
const json=(obj,status=200,headers={})=>Response.json(obj,{status,headers:{'cache-control':'no-store',...headers}})
const text=new TextEncoder()
export const digest=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',text.encode(v))),n=>n.toString(16).padStart(2,'0')).join('')
const random=()=>crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')
const readCookie=(r,k)=>(r.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(k+'='))?.slice(k.length+1)
const cookie=(key,value,ttl)=>key+'='+value+'; Max-Age='+ttl+'; Path=/; HttpOnly; SameSite=Lax; Secure'
const sessionKey='__Host-gari6',flowKey='__Host-flow6'
const exec=async(db,sql,...params)=>(await db.batch([db.prepare(sql).bind(...params)]))[0].results
export const providers=e=>/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(e.SUPABASE_URL||'')&&e.SUPABASE_PUBLISHABLE_KEY?(e.AUTH_METHODS||'').split(',').map(k=>k.trim()).filter(k=>['google','apple','facebook','email','phone'].includes(k)):[]
export async function account(req,env){
 const id=readCookie(req,sessionKey)
 if(!id)return null
 const [row]=await exec(env.DB,'SELECT account FROM sessions6 WHERE token=? AND expires>?',await digest(id),Date.now())
 return row?.account||null
}
export async function limit(req,env,action,n){
 const window=Math.floor(Date.now()/900000),ip=req.headers.get('CF-Connecting-IP')||'trial'
 const key=await digest(env.GUEST_KEY+'|'+window+'|'+ip+'|'+action)
 const [row]=await exec(env.DB,'INSERT INTO limits6 (key,hits,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET hits=hits+1 RETURNING hits',key,(window+1)*900000)
 return row.hits<=n
}
async function authAPI(env,path,body,token){
 const res=await fetch(env.SUPABASE_URL+'/auth/v1/'+path,{method:body?'POST':'GET',headers:{apikey:env.SUPABASE_PUBLISHABLE_KEY,'content-type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},redirect:'error',body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(12000)})
 if(!res.ok)throw Error('Authentication failed')
 return res.json()
}
async function newSession(env,tok){
 if(!tok?.access_token)throw Error()
 const u=await authAPI(env,'user',null,tok.access_token)
 if(!u.id||!(u.phone_confirmed_at||u.email_confirmed_at))throw Error()
 const id=random(),ttl=Math.min(3600,Number(tok.expires_in)||3600)
 await exec(env.DB,'INSERT INTO sessions6 (token,account,expires) VALUES(?,?,?)',await digest(id),'member-'+await digest('gari|'+u.id),Date.now()+ttl*1000)
 return cookie(sessionKey,id,ttl)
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
 if(path==='/auth/logout'&&req.method==='POST'){
 await exec(env.DB,'DELETE FROM sessions6 WHERE token=?',await digest(readCookie(req,sessionKey)||''))
 return json({ok:true},200,{'Set-Cookie':cookie(sessionKey,'',0)})
 }
 if(path==='/auth/start'&&req.method==='GET'){
 const p=url.searchParams.get('provider')
 if(!available.includes(p)||!['google','apple','facebook'].includes(p))return fail()
 const verifier=random(),challenge=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',text.encode(verifier))))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
 const q=new URLSearchParams({provider:p,redirect_to:url.origin+'/auth/callback',code_challenge:challenge,code_challenge_method:'s256'})
 return redirect(env.SUPABASE_URL+'/auth/v1/authorize?'+q,[cookie(flowKey,verifier,600)])
 }
 if(path==='/auth/callback'&&req.method==='GET'){
 const code=url.searchParams.get('code'),verifier=readCookie(req,flowKey)
 if(!code||!verifier||!available.length)throw Error()
 const data=await authAPI(env,'token?grant_type=pkce',{auth_code:code,code_verifier:verifier})
 return redirect('/#signed',[await newSession(env,data),cookie(flowKey,'',0)])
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
