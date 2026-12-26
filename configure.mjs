import { readFileSync, writeFileSync } from 'node:fs'
const id = (process.env.GARI_D1_ID || '').trim()
if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)) {
  throw Error('Set GARI_D1_ID to the D1 UUID for gari-prova')
}
const config = readFileSync('wrangler.example.toml', 'utf8')
writeFileSync('wrangler.toml', config.replace('REPLACE_WITH_DATABASE_ID', id), { flag: 'wx' })

