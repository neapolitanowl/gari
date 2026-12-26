import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
const sqlite=new DatabaseSync(':memory:')
for(const f of fs.readdirSync('drizzle').filter(f=>f.endsWith('.sql')))sqlite.exec(fs.readFileSync('drizzle/'+f,'utf8'))
sqlite.exec(fs.readFileSync('pilot.sql','utf8'))
export const DB={prepare:sql=>({bind:(...args)=>()=>({results:sqlite.prepare(sql).all(...args)})}),batch:async ops=>ops.map(op=>op())}
