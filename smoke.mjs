import {deliver} from './channels.mjs'
import {bookingText} from './server.mjs'
const kind=process.argv[2]
if(!['whatsapp','email','sms'].includes(kind)||process.argv[3]!=='--send-one')throw Error('Use node --env-file=.env smoke.mjs email|sms|whatsapp --send-one')
const fixture=bookingText('Marco',{day:'2027-01-09',slot:'21:00',party:5,channel:'web',status:'pending'},{share:true,dates:[{type:'anni',date:'01-09'}]})
const msg=kind==='sms'?'GARI TEST - Marco, sabato 9 gennaio 2027 ore 21, 5 persone. Numero non verificato. Nessun tavolo reale.':fixture
const result=await deliver(kind,msg,process.env)
console.log('Provider response (check receipt separately):',result.status,result.id)
