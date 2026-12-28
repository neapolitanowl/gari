// Caller supplies a server-selected destination. For live alerts it comes from the verified opt-in.
export async function deliver(channel,body,env,send=fetch,template=null){
 if(env.ALLOW_SEND!=='YES')throw Error('Sending disabled')
 const must=k=>{if(!env[k])throw Error('Missing '+k);return env[k]}
 let url,headers,payload
 if(channel==='email'){
  url='https://api.resend.com/emails'
  headers={'Authorization':'Bearer '+must('RESEND_API_KEY'),'Content-Type':'application/json'}
  payload=JSON.stringify({from:must('EMAIL_FROM'),to:[must('TEST_EMAIL')],subject:'[PROVA GARI] Messaggio di collaudo',text:body})
 }else{
  if(!['sms','whatsapp'].includes(channel))throw Error('Invalid channel')
  const wa=channel==='whatsapp',sid=must('TWILIO_ACCOUNT_SID')
  if(!/^AC[a-f0-9]{32}$/i.test(sid))throw Error('Invalid SID')
  url='https://api.twilio.com/2010-04-01/Accounts/'+sid+'/Messages.json'
  const user=env.TWILIO_API_KEY_SID||sid
  if(user!==sid&&!/^SK[a-f0-9]{32}$/i.test(user))throw Error('Invalid API key SID')
  const pass=user===sid?must('TWILIO_AUTH_TOKEN'):must('TWILIO_API_KEY_SECRET')
  headers={'Authorization':'Basic '+btoa(user+':'+pass),'Content-Type':'application/x-www-form-urlencoded'}
  const mobile=must('TEST_MOBILE')
  if(!/^\+[1-9]\d{7,14}$/.test(mobile))throw Error('Use E.164')
  const prefix=wa?'whatsapp:':''
  const form=new URLSearchParams({To:prefix+mobile,From:prefix+must(wa?'WHATSAPP_FROM':'SMS_FROM')})
  if(wa&&template){
   if(!/^HX[a-f0-9]{32}$/i.test(template.sid||''))throw Error('Approved template required')
   form.set('ContentSid',template.sid)
   if(template.vars)form.set('ContentVariables',JSON.stringify(template.vars))
  }else form.set('Body',body)
  payload=form.toString()
 }
 if(channel==='whatsapp'&&env.DB){
  const cap=messageLimit(env)
  if(!cap)throw Error('Budget disabled')
  const [used]=await env.DB.batch([env.DB.prepare(`INSERT INTO budget9(channel,used) VALUES('whatsapp',1)
   ON CONFLICT(channel) DO UPDATE SET used=used+1 WHERE used<? RETURNING used`).bind(cap)])
  if(!used.results.length)throw Error('Trial limit')
 }
 const res=await send(url,{method:'POST',redirect:'error',headers,body:payload,signal:AbortSignal.timeout(12000)})
 if(!res.ok)throw Error('Provider HTTP '+res.status+' (check provider log before retry)')
 const result=await res.json(),id=result.sid||result.id
 if(!id||['failed','undelivered','canceled'].includes(result.status))throw Error('Submission not accepted')
 return {id,status:result.status||'accepted'}
}

export function messageLimit(env){
 const value=Number(env.WA_LIMIT??100)
 return Number.isInteger(value)&&value>=0?Math.min(value,100):0
}
export function missingWA(env){
 const missing=['WHATSAPP_FROM','TEST_MOBILE'].filter(k=>!/^\+[1-9]\d{7,14}$/.test(env[k]||''))
 if(!/^AC[a-f0-9]{32}$/i.test(env.TWILIO_ACCOUNT_SID||''))missing.push('TWILIO_ACCOUNT_SID (AC…)')
 if(env.TWILIO_API_KEY_SID){
  if(!/^SK[a-f0-9]{32}$/i.test(env.TWILIO_API_KEY_SID))missing.push('TWILIO_API_KEY_SID (SK…)')
  if(!env.TWILIO_API_KEY_SECRET)missing.push('TWILIO_API_KEY_SECRET')
 }else if(!env.TWILIO_AUTH_TOKEN)missing.push('TWILIO_AUTH_TOKEN')
 return missing.concat(['ALLOW_SEND','ALLOW_LAB'].filter(k=>env[k]!=='YES'))
}
