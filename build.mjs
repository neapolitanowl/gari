import fs from 'node:fs'
const data=Object.fromEntries(fs.readdirSync('web').filter(f=>!f.includes('check.html')).map(f=>[f,fs.readFileSync('web/'+f,'base64')]))
// Keep icon assets in text form so patches work across Git object formats.
Object.assign(data,JSON.parse(fs.readFileSync("icons.json","utf8")))
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(data)+';\n'+fs.readFileSync('server.mjs','utf8').replace("from './catalog.mjs'","from '../../catalog.mjs'"))
