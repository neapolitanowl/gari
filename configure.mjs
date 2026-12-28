import { readFileSync, writeFileSync } from 'node:fs'
const id = (process.env.GARI_D1_ID || '').trim()
if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)) {
  throw Error('Set GARI_D1_ID to the D1 UUID for the selected environment')
}
let config = readFileSync('wrangler.example.toml', 'utf8')
if(process.env.GARI_TARGET==='live'){
 if(id===process.env.PILOT_ID?.trim())throw Error('Use a separate live database')
 config=config.replaceAll('gari-prova','gari-live').replace('"17 * * * *"', '"17 * * * *", "*/5 * * * *"')+'\n[vars]\nGARI_MODE = "live"\n'
}else if(process.env.GARI_TARGET)throw Error('Unknown deployment target')
writeFileSync('wrangler.toml', config.replace('REPLACE_WITH_DATABASE_ID', id), { flag: 'wx' })

