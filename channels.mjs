// Only a configured test destination may be used, never an address from a web form.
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
  headers={'Authorization':'Basic '+btoa(sid+':'+must('TWILIO_AUTH_TOKEN')),'Content-Type':'application/x-www-form-urlencoded'}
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
 const res=await send(url,{method:'POST',redirect:'error',headers,body:payload,signal:AbortSignal.timeout(12000)})
 if(!res.ok)throw Error('Provider HTTP '+res.status+' (check provider log before retry)')
 const result=await res.json(),id=result.sid||result.id
 if(!id||['failed','undelivered','canceled'].includes(result.status))throw Error('Submission not accepted')
 return {id,status:result.status||'accepted'}
}
