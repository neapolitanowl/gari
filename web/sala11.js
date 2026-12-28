async function manage11(fields,success,errorNode){
 if(busy4)return
 busy4=true
 const where=section7
 const ok=await sync4({op:'board',version:state4.board.version,...fields})
 busy4=false
 if(!ok){
  const error='Non ho salvato. Controlla i campi e verifica se qualcuno ha già modificato questa pagina. Aggiorna prima di riprovare.'
  if(errorNode)errorNode.textContent=error
  else{alert7=error;await dashboard7()}
  return false
 }
 if(onDesk10()&&section7===where){alert7=success;await dashboard7();window.scrollTo(0,0)}
 return true
}
function guests7(q=''){
 const all=new Map(),term=q.trim().toLowerCase(),digits=q.replace(/\D/g,'')
 sala7.users.forEach((u,i)=>{
  const k=u.group11||u.account
  if(!all.has(k))all.set(k,[])
  all.get(k).push({u,i})
 })
 const cards=[]
 for(const group of all.values()){
  const hay=group.flatMap(({u})=>[u.name,u.email,u.phone,...(u.contacts||[]).flatMap(c=>[c.phone,c.email])])
  if(term)hay.push(...sala7.visits.filter(v=>group.some(item=>item.u.account===v.guest)).map(v=>v.ip))
  if(!hay.some(x=>String(x||'').toLowerCase().includes(term)||digits.length>=4&&String(x||'').replace(/\D/g,'').includes(digits)))continue
  const reasons=[...new Set(group.flatMap(({u})=>u.links11||[]))]
  const ids=new Set(group.map(({u})=>u.account))
  const rows=sala7.visits.filter(v=>ids.has(v.guest))
  const contact=hay.slice(1).find(t=>t&&(/@/.test(t)||/^\+?\d{7,}$/.test(t)))
  const names=group.map(({u})=>escapeText(u.name))
  cards.push(`<details class="group11 panel11" ${term?'open':''}><summary><span>${names.slice(0,4).join(' · ')}${names.length>4?' e altri '+(names.length-4):''}</span>
   <span class="count11">${rows.length} pren.</span>
   <div class="muted">${escapeText(contact||'Nessun recapito')} · ${rows.filter(v=>v.status==='visited').length} presenze · ${rows.filter(v=>v.status==='missed').length} assenze</div>
   ${reasons.length?`<div class="match11">${group.length} profili collegati · ${reasons.join(' · ')}</div>`:''}</summary>
   ${group.length>1?'<p>Controlla i singoli recapiti. Profili collegati possono appartenere a persone diverse.</p>':''}
   ${group.map(({u,i})=>guestCard11(u,i,group.length===1)).join('')}</details>`)
 }
 return cards.join('')||'<p>Nessun ospite trovato.</p>'
}
const settings11=[
 ['booking','Prenotazioni dal sito','Se le sospendi, gli ospiti vedono il numero da chiamare. Puoi ancora registrare le telefonate.'],
 ['photos','Lettura delle foto','Trascrivi la lavagna o un menù su carta. Puoi sempre scrivere a mano.'],
 ['events','Offerte ed eventi','Mostra le serate in home e attiva le relative pagine.'],
 ['promos','WhatsApp per offerte ed eventi','Un avviso agli iscritti quando pubblichi una nuova serata.'],
 ['dishes','WhatsApp per i piatti','Avvisa chi aspetta un piatto quando torna in lavagna.'],
 ['social','Post di Facebook e Instagram','Mostra sul sito i post importati dai tuoi profili.'],
 ['stats','Statistiche del sito','Misura le visite di chi ha accettato le statistiche. I dati già raccolti restano consultabili.']
]
function available11(k){
 return ({photos:sala7.ai,promos:sala7.eventService,dishes:sala7.broadcast,social:sala7.socialService})[k]??true
}
function servicesPanel11(){
 return `<p class="intro11">${sala7.owner?'Usa gli interruttori per scegliere cosa offrire. Le modifiche si salvano subito.':'Solo il titolare può modificare questi servizi.'}</p>
 <div class="panel11">${settings11.map(([k,label,copy])=>`<div class="service11"><div><strong>${label}</strong>
 <p>${copy}</p>${!available11(k)?'<small>Da collegare</small>':k==='promos'&&!enabled11('events')?'<small>Serate nascoste</small>':''}</div>
 <button class="switch11" role="switch" aria-label="${label}" aria-checked="${enabled11(k)}" onclick="manage11({action:'service',key:'${k}',enabled:${!enabled11(k)}},'Preferenza salvata.')" ${sala7.owner?'':'disabled'}><i></i>${enabled11(k)?'Sì':'No'}</button></div>`).join('')}</div>
 <p>Se un servizio è da collegare, l’interruttore salva solo la tua preferenza. Per controllare i collegamenti apri <a class="txt" href="#sala/status">Stato del sito</a>.</p>`
}
function health11(){
 return `<div class="editor11"><div><section class="panel11"><h3>Collegamenti</h3>
 <p>${sala7.live?'Sito in produzione':'Sito di prova · nessuna prenotazione reale'}</p>
 ${settings11.map(([k,label])=>{const state=!enabled11(k)||k==='promos'&&!enabled11('events')?'Sospeso':available11(k)?'Abilitato':'Da collegare';return `<div class="service11"><a href="#sala/setup" class="txt">${label}</a><span class="pill11 ${state==='Abilitato'?'good11':''}">${state}</span></div>`}).join('')}
 <p class="muted">Il pannello verifica le impostazioni. Controlla le consegne su Twilio.</p>
 <p>Accessi disponibili · Codice Gari${(sala7.methods||[]).map(k=>' · '+escapeText(k)).join('')}</p></section></div>
 <div><section class="panel11"><h3>Messaggi WhatsApp</h3><strong>${sala7.used} tentativi su ${sala7.cap}</strong>
 <progress value="${sala7.used}" max="${sala7.cap||1}"></progress>
 <p>Limite di invio del sito. Il saldo effettivo è su Twilio.</p>
 ${state4.live?'':`${button('Prova i messaggi','lab6()','btn')}<p>Usa solo il numero di prova autorizzato nella sandbox.</p>
 ${sala7.missing?.length?`<details><summary>Informazioni per chi configura il sito</summary>${sala7.missing.map(escapeText).join(' · ')}</details>`:''}`}</section>
 <div class="panel11"><h3>Altre funzioni</h3><div class="links11">
 <a href="#sala/closed">Decidi i giorni di chiusura →</a><a href="#sala/reviews">Gestisci recensioni e articoli →</a><a href="#sala/stats">Visite e aggiornamenti delle fonti →</a>
 <a href="#sala/users">Ospiti e accesso dello staff →</a></div></div></div></div>`
}
function reviewPanel11(){
 return `<div class="panel11"><div class="bar"><h3>Proposte dalle fonti</h3>${button('Aggiorna fonti','refresh12()','mini7')}</div>
 <p>Scegli cosa mostrare. La stella porta in alto una recensione pubblicata. I ritagli e le recensioni originali di Gari restano al loro posto.</p>${sortMenu13(true)}<div id="inbox12" role="status">Controllo le fonti…</div>
 <div id="google12"></div></div><div id="reviewError11"  role="alert"></div><div class="editor11">${editor()}</div>
 <details class="panel11"><summary>Controlla le fonti in pagina</summary>${allReviews().map(([line,who,where,url])=>`<p>${ext(url,where)} · ${who}<br>${line}</p>`).join('')}
 ${currentPress().map(([who,date,url,title])=>`<p>${ext(url,title)} · ${who} · ${date}</p>`).join('')}</details>`
}
function closures11(){
 const dates=[...closed].filter(d=>d>=sala7.today).sort()
 return `<div class="editor11"><form class="panel11" onsubmit="event.preventDefault();close11(this.elements.when.value)">
 <h3>Chiudi una sera</h3><p>La domenica e il lunedì di norma riposiamo. Scegli una data per sospendere le prenotazioni di quella sera.</p>
 <label>Giorno<input class="field4" type="date" required name="when" min="${sala7.today}" value="${selected7>=sala7.today?selected7:sala7.today}"></label>
 <div role="alert" id="closeError11"></div><button class="btn">Chiudi la data</button></form>
 <section class="panel11"><h3>Chiusure in programma</h3>${dates.map(d=>`<div class="service11"><b>${it7(d,{dateStyle:'full'})}</b>${button('Riapri',"close11('"+d+"',true)",'mini7')}</div>`).join('')||'Nessuna chiusura straordinaria.'}</section></div>`
}
function close11(d,reopen=false){
 const msg=byId('closeError11')
 if(closed.has(d)!==reopen){msg.textContent='Quella data è già '+(reopen?'aperta.':'chiusa. Usa Riapri per riattivarla.');return}
 if(!reopen&&sala7.visits.some(v=>v.day===d&&open7(v))){msg.textContent='Hai prenotazioni o richieste per quella sera. Contatta prima gli ospiti.';return}
 if(!reopen&&shut(parse(d))){msg.textContent='Quella sera è già chiusa o fuori dal calendario.';return}
 if(confirm((reopen?'Riaprire':'Chiudere')+' la sera del '+it7(d,{dateStyle:'long'})+'?'))manage11({action:'day',day:d},reopen?'Serata riaperta.':'Data chiusa.',msg)
}
let range11=7,offset11=0,selected11='',status11='',unit11='covers'
const colours11={pending:'#be7821',done:'#17604e',visited:'#385b85',waiting:'#846191',missed:'#9c2232',cancelled:'#928780'}
function reportRange11(days,offset=0){
 range11=days;offset11=offset;selected11='';status11='';paint7()
}
function reportDay11(d){
 selected11=d;status11='';paint7()
 byId('detail11').scrollIntoView({block:'nearest'})
}
function charts7(){
 const first=plus7(sala7.today,offset11)
 const period=Array.from({length:range11},(_,i)=>plus7(first,i))
 const rows=sala7.visits.filter(v=>v.day>=first&&v.day<=period.at(-1))
 const statuses=Object.keys(colours11)
 const days=period.map(date=>{
  const list=rows.filter(v=>v.day===date)
  const total=list.reduce((v,b)=>v+(unit11==='covers'?b.party:1),0)
  return {date,list,total}
 })
 if(!period.includes(selected11))selected11=days.find(d=>d.total)?.date||first
 const selected=days.find(d=>d.date===selected11)
 const max=Math.max(1,...days.map(d=>d.total))
 const value=list=>unit11==='covers'?covers7(list):list.length
 const total=value(rows)
 let angle=0
 const slices=statuses.map(s=>{
  const start=angle
  const count=value(rows.filter(v=>v.status===s))
  angle+=total?360*count/total:0
  return {s,count,segment:colours11[s]+' '+start+'deg '+angle+'deg'}
 })
 const amounts=[['Richieste',rows.length],['Coperti confermati',covers7(rows.filter(v=>['done','visited'].includes(v.status)))],['Da verificare',rows.filter(v=>v.status==='pending').length],['Assenze',rows.filter(v=>v.status==='missed').length]]
 const filtered=selected.list.filter(v=>!status11||v.status===status11).sort((a,b)=>a.slot.localeCompare(b.slot))
 const tabs=[[7,0,'Prossimi 7 giorni'],[7,-6,'Ultimi 7'],[30,-29,'Ultimi 30']]
 const label=unit11==='covers'?'Coperti':'Prenotazioni'
 return `<div class="bar toolbar7"> <div class="quick11">${tabs.map(([n,i,t])=>`<button aria-pressed="${range11===n&&offset11===i}" onclick="reportRange11(${n},${i})">${t}</button>`).join('')}</div>
 <div class="period11">${button('‹','reportRange11(range11,offset11-range11)','circle')}<b>${it7(first,{day:'numeric',month:'short'})} – ${it7(period.at(-1),{day:'numeric',month:'short',year:'numeric'})}</b>${button('›','reportRange11(range11,offset11+range11)','circle')}</div></div>
 <div class="metrics7">${amounts.map(([l,n])=>`<div><small>${l}</small><strong>${n}</strong></div>`).join('')}</div>
 <div class="graphs11"><section class="panel11"><div class="bar"><h3>${label} per giorno</h3>
 <select aria-label="Misura" onchange="unit11=this.value;paint7()"><option value="covers">Coperti</option><option value="requests" ${unit11==='requests'?'selected':''}>Prenotazioni</option></select></div>
 <div class="plot11">${days.map(d=>`<button title="${it7(d.date,{dateStyle:'long'})}" aria-pressed="${d.date===selected11}" onclick="reportDay11('${d.date}')"><b>${d.total}</b>${statuses.map(s=>`<i style="background:${colours11[s]};height:${value(d.list.filter(v=>v.status===s))*135/max}px"></i>`).join('')}<span>${it7(d.date,{weekday:'short'})}<br><strong>${d.date.slice(-2)}</strong></span></button>`).join('')}</div>
 <p class="muted">Tocca una data per vedere le richieste in basso. Sono inclusi tutti gli stati.</p></section>
 <section class="panel11"><h3>${label} per stato</h3><div class="mix11"><div class="ring11" style="background:conic-gradient(${total?slices.map(o=>o.segment).join(','):'#ede8df 0deg 360deg'})"><strong>${total}</strong></div><div>${slices.map(o=>`<div class="key11"><i style="background:${colours11[o.s]}"></i>${labels7[o.s]} <b>${o.count}</b></div>`).join('')}</div></div><div class="sources11"><span>Sito · ${value(rows.filter(v=>v.channel==='web'))}</span><span>Telefono · ${value(rows.filter(v=>v.channel==='phone'))}</span></div></section></div>
 <section id="detail11" class="panel11"><div class="bar"><div><small>Dettaglio della serata</small><h3>${it7(selected11,{dateStyle:'full'})}</h3></div>${button('Apri nel calendario',"openDay10('"+selected11+"')",'mini7')}</div>
 <div class="bar"><p>${selected.list.length} prenotazioni · ${covers7(selected.list)} coperti richiesti · ${covers7(selected.list.filter(v=>['visited','done'].includes(v.status)))} confermati</p>
 <select aria-label="Stato nella data" onchange="status11=this.value;paint7()"><option value="">Tutti gli stati</option>${statuses.map(s=>`<option value="${s}" ${status11===s?'selected':''}>${labels7[s]}</option>`).join('')}</select></div>
 ${filtered.map(v=>`<button class="visit11" onclick="inspect10(${sala7.users.findIndex(u=>u.account===v.guest)})"><b>${v.slot}</b><span>${escapeText(sala7.users.find(u=>u.account===v.guest)?.name)}${v.eventTitle?`<br><small>${escapeText(v.eventTitle)}</small>`:""}</span><span>${v.party} coperti</span><span>${v.channel==='web'?'Sito':'Telefono'}</span><strong style="color:${colours11[v.status]}">${labels7[v.status]} →</strong></button>`).join('')||'<p>Nessuna richiesta per questa selezione.</p>'}</section>`
}
