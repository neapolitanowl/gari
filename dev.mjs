import http from 'node:http'
import {randomBytes} from 'node:crypto'
import {DB} from './local-db.mjs'
import worker from './pilot.mjs'
const port=Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||4173
const env={DB,STAFF_KEY:process.env.STAFF_KEY||randomBytes(24).toString('hex')}
http.createServer(async(req,res)=>{
 try{
  if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host))throw Error()
  const chunks=[]
  for await(const b of req)chunks.push(b)
  const input=new Request('http://'+req.headers.host+req.url,{method:req.method,headers:req.headers,body:req.method==='POST'?Buffer.concat(chunks):undefined})
  const r=await worker.fetch(input,env,{waitUntil:p=>p.catch(()=>{})})
  res.writeHead(r.status,Object.fromEntries(r.headers))
  res.end(Buffer.from(await r.arrayBuffer()))
 }catch{res.writeHead(400);res.end()}
}).listen(port,'127.0.0.1',()=>{
 console.log('Gari · http://localhost:'+port)
 if(!process.env.STAFF_KEY)console.log('Local trial only · nello · '+env.STAFF_KEY)
})
