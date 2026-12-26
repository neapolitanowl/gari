import http from 'node:http'
import fs from 'node:fs'
import {DB} from './local-db.mjs'
import server from './server.mjs'
const port=Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||4173
http.createServer(async(req,res)=>{
try{const path=new URL(req.url,'http://localhost').pathname
if(path==='/api/guest'){
 const chunks=[];for await(const b of req)chunks.push(b)
 const r=await server.fetch(new Request('http://localhost'+req.url,{method:req.method,headers:{...req.headers,'oai-authenticated-user-id':'local-test'},body:req.method==='POST'?Buffer.concat(chunks):undefined}),{DB})
 res.writeHead(r.status,{'content-type':'application/json'});res.end(await r.text());return}
const name=path==='/'?'index.html':path.slice(1)
if(!fs.readdirSync('web').includes(name)){res.writeHead(404);res.end();return}
res.setHeader('content-type',({html:'text/html;charset=utf-8',js:'text/javascript;charset=utf-8',css:'text/css',woff:'font/woff',png:'image/png',jpg:'image/jpeg',webp:'image/webp'})[name.split('.').pop()]||'text/plain')
res.end(fs.readFileSync('web/'+name))
}catch(err){console.error(err.message);res.writeHead(500);res.end()}}).listen(port,'127.0.0.1')
