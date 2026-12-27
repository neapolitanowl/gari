export async function changeRole(db,cmd){
 if(typeof cmd.grant!=='boolean'||typeof cmd.email!=='string'||!/^member-[0-9a-f]{64}$/.test(cmd.account))return false
 const q=(s,...args)=>db.prepare(s).bind(...args)
 // An owner must recognise the verified address. Names and browser fields cannot confer a role.
 const change=cmd.grant?q(`INSERT OR IGNORE INTO team9(account,provider,email,granted)
 SELECT account,provider,email,? FROM people7 WHERE account=? AND blocked=0 AND email=? AND length(email)>0 AND provider IN ('google','facebook') RETURNING account`,Date.now(),cmd.account,cmd.email):
 q('DELETE FROM team9 WHERE account=? RETURNING account',cmd.account)
 const [row]=await db.batch([change,
  q("INSERT INTO audit9(account,action,stamp) SELECT ?,?,? WHERE changes()=1",cmd.account,cmd.grant?'grant':'revoke',Date.now()),
  q('DELETE FROM sessions6 WHERE account=? OR account=?',cmd.account,'team-'+cmd.account)])
 return !!row.results.length
}
