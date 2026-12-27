let sala7=null,section7='day',selected7='',alert7=''
const labels7={pending:'Da verificare',done:'Confermata',waiting:'In lista',cancelled:'Annullata',visited:'Presente',missed:'Assente'}
const source7={gari:'Codice Gari',google:'Google',facebook:'Facebook',phone:'SMS',email:'Email',visitor:'Senza account',demo:'Prova',guest:'Archivio'}
const it7=(d,opts)=>parse(d).toLocaleDateString('it-IT',opts)
const open7=v=>['pending','done','waiting'].includes(v.status)
const plus7=(date,n)=>{const d=parse(date);d.setDate(d.getDate()+n);return key(d)}
const covers7=rows=>rows.reduce((n,r)=>n+r.party,0)
async function dashboard7(cmd){
 if(!state4.staff||!state4.pilot)return
 try{
  sala7=await api6('/api/sala',cmd)
  if(!selected7)selected7=sala7.today
  if(cmd||section7==='menu'||section7==='cellar')await sync4()
  paint7()
 }catch(error){
  if(error.status===409){
   alert7='Controlla i tavoli disponibili o aggiorna la sala. La modifica non è stata salvata.'
   if(cmd)return dashboard7()
  }
  show('Area staff','Ricarica il pannello. Se la sessione è scaduta, accedi di nuovo.'+button('Ricarica','location.reload()'),true)
 }
}
function paint7(){
 const rows=sala7.visits,active=rows.filter(v=>v.day>=sala7.today&&open7(v))
 const people=sala7.users.filter(u=>!['visitor','demo'].includes(u.provider))
 const metrics=[
  ['In verifica',active.filter(v=>v.status==='pending').length],
  ['Confermate',active.filter(v=>v.status==='done').length],
  ['Coperti confermati',covers7(active.filter(v=>v.status==='done'))],
  ['In lista',active.filter(v=>v.status==='waiting').length]]
 const tabs=[['day','Calendario'],['all','Prenotazioni'],['menu','Lavagna e prezzi'],['cellar','Cantina'],['publish','Foto e offerte'],['users','Ospiti'],['report','Andamento'],['setup','Servizi']]
 show('La sala di Nello',`<div class="desk7">
  <div class="toolbar7">${button('Guida e strumenti','refreshOwner()','mini7')}${button('Aggiorna','dashboard7()','mini7')}${button('Esci','logout6()','mini7')}</div>
  <small>Da oggi in poi · dati di prova</small>
  <div class="metrics7">${metrics.map(([l,n])=>`<div><strong>${n}</strong>${l}</div>`).join('')}</div>
  <div class="tabs7">${tabs.map(([id,t])=>button(t,"section7='"+id+"';paint7()",section7===id?'on7':'')).join('')}</div>
  ${sala7.limited?'<p>Vista limitata ai 2.000 profili più recenti e alle ultime 5.000 prenotazioni.</p>':''}
  <div role="status">${alert7}</div>
  ${['day','all'].includes(section7)?manual8():''}
  ${section7==='cellar'?cellarPanel9():section7==='publish'?imports9():section7==='menu'?menu8():section7==='setup'?setup8():section7==='day'?month7():section7==='report'?charts7():section7==='users'?directory7(people.length):list7()}
 </div>`,true)
 alert7=''
}
function month7(){
 const date=parse(selected7),first=new Date(date.getFullYear(),date.getMonth(),1,12)
 const until=new Date(date.getFullYear(),date.getMonth()+1,0).getDate()
 const count={}
 for(const v of sala7.visits)if(open7(v)||v.status==='visited')count[v.day]=(count[v.day]||0)+v.party
 const grid=Array.from({length:until},(_,i)=>{
  const d=plus7(key(first),i)
  return `<button ${d===selected7?'aria-pressed="true"':'aria-pressed="false"'} onclick="selected7='${d}';paint7()" class="${shut(parse(d))?'shut7':''}">${i+1}<span>${count[d]||'·'}</span></button>`
 }).join('')
 const bookings=sala7.visits.filter(v=>v.day===selected7)
 return `<div class="split7"><div><div class="bar">${button('‹','shift7(-1)','circle')}<b>${fmt(it7(selected7,{month:'long',year:'numeric'}))}</b>${button('›','shift7(1)','circle')}</div>
 <div class="month7">${['L','M','M','G','V','S','D'].map(day=>'<b>'+day+'</b>').join('')}${'<i></i>'.repeat((first.getDay()+6)%7)}${grid}</div>
 <p class="muted">Sotto la data trovi i coperti, inclusi quelli in attesa.</p>
 ${button('Oggi','selected7=sala7.today;paint7()','mini7')}</div><div><h3>${it7(selected7,{weekday:'long',day:'numeric',month:'long'})}</h3>
 ${shut(date)?'<p>Chiuso</p>':capacity9()}${bookings.map(booking7).join('')||'<p>Nessuna prenotazione per questa data.</p>'}</div></div>`
}
function shift7(n){
 const d=parse(selected7);d.setDate(1);d.setMonth(d.getMonth()+n);selected7=key(d);paint7()
}
function booking7(v){
 const i=sala7.visits.indexOf(v),person=sala7.users.find(p=>p.account===v.guest)
 const actions=({pending:['done','waiting','cancelled'],waiting:['done','cancelled'],done:v.day<=sala7.today?['visited','missed','cancelled']:['cancelled']})[v.status]||[]
 const words={done:'Conferma',waiting:'Metti in lista',cancelled:'Annulla',visited:'Presente',missed:'Assente'}
 return `<div class="booking7"><span class="status7 ${v.status}">${labels7[v.status]}</span>
 <b>${v.slot} · ${v.party} coperti</b><br>${it7(v.day,{dateStyle:'short'})} · ${v.channel==='web'?'Sito':'Telefono'}
 <div>${escapeText(person.name)} ${person.blocked?'· Sospeso':''}</div>${contacts8(v,i)}
 <div class="toolbar7">${actions.map(a=>button(words[a],"transition7("+i+",'"+a+"')","mini7")).join('')}</div></div>`
}
function transition7(i,status){
 const v=sala7.visits[i]
 if(!confirm('Modificare la prenotazione del '+it7(v.day,{dateStyle:'short'})+' alle '+v.slot+'? Nuovo stato · '+labels7[status]))return
 alert7='Prenotazione aggiornata.'
 dashboard7({action:'status',account:v.guest,day:v.day,slot:v.slot,party:v.party,before:v.status,status})
}
function list7(){
 return `<label>Stato<select class="field4" onchange="filter7(this.value)"><option value="">Tutte</option>${Object.entries(labels7).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label>
 <div id="rows7">${allRows7('')}</div>`
}
function allRows7(status){
 const rows=sala7.visits.filter(v=>!status||v.status===status)
 const soon=rows.filter(v=>v.day>=sala7.today).sort((a,b)=>(a.day+a.slot).localeCompare(b.day+b.slot))
 return [...soon,...rows.filter(v=>v.day<sala7.today)].map(booking7).join('')||'<p>Nessuna prenotazione.</p>'
}
function filter7(status){byId('rows7').innerHTML=allRows7(status)}
function bars7(items){
 const max=Math.max(1,...items.map(item=>item[1]))
 return items.map(([label,n])=>`<div class="bar7"><span>${label}</span><div><i style="width:${n/max*100}%"></i></div><strong>${n}</strong></div>`).join('')
}
function charts7(){
 const start=plus7(sala7.today,-29),rows=sala7.visits.filter(v=>v.day>=start&&v.day<=sala7.today)
 const next=Array.from({length:7},(_,i)=>plus7(sala7.today,i))
 return `<div class="split7"><div><h3>Coperti confermati</h3><p>Prossimi sette giorni</p>${bars7(next.map(d=>[it7(d,{weekday:'short',day:'numeric'}),covers7(sala7.visits.filter(v=>v.day===d&&v.status==='done'))]))}</div>
 <div><h3>Stato delle prenotazioni</h3><p>Ultimi 30 giorni, oggi incluso</p>${bars7(Object.entries(labels7).map(([k,l])=>[l,rows.filter(v=>v.status===k).length]))}
 <p>Telefono · ${rows.filter(v=>v.channel==='phone').length} &nbsp; Sito · ${rows.filter(v=>v.channel==='web').length}</p></div></div>`
}
function directory7(count){
 return `<label>Cerca tra gli ospiti · Account registrati: ${count}<input class="field4" type="search" placeholder="Nome, telefono o email" oninput="byId('guests7').innerHTML=guests7(this.value)"></label>
 <div id="guests7">${guests7('')}</div>`
}
function guests7(q){
 const e=escapeText
 return sala7.users.map((u,i)=>{
  const searchable=[u.name,u.phone,u.email,...(u.contacts||[]).flatMap(c=>[c.phone,c.email])].join(' ').toLowerCase()
  if(!searchable.includes(q.trim().toLowerCase())&&!(q.replace(/\D/g,'').length>=4&&searchable.replace(/\D/g,'').includes(q.replace(/\D/g,''))))return ''
  const history=sala7.visits.filter(v=>v.guest===u.account)
  const field=(label,value)=>value?'<div><b>'+label+'</b> · '+e(value)+'</div>':''
  const dates=(u.dates||[]).map(d=>d.date+' · '+typeLabel(d.type)).join(', ')
  const watches=(state4.board?.items||[]).filter(d=>u.watches?.includes(d.id)).map(d=>d.name).join(', ')
  return `<details><summary>${e(u.name)} · ${source7[u.provider]||'Gari'} ${u.blocked?' · Sospeso':''}</summary>
  ${field('Email',u.email)}${field('Telefono',u.phone)}${field('Lingua',u.lang)}
  ${field(u.provider==='visitor'?'Scheda creata':'Iscrizione',u.joined&&new Date(u.joined).toLocaleDateString('it-IT'))}
  ${field('Ultimo accesso',u.provider!=='visitor'&&u.last_login&&new Date(u.last_login).toLocaleDateString('it-IT'))}
  ${field('Date condivise',dates)}${field('Piatti richiesti',watches)}
  <p>Inviti · ${u.offers?'Sì':'No'} &nbsp; Auguri · ${u.greetings?'Sì':'No'}</p>
  <b>Prenotazioni ${history.length} · ${history.filter(v=>v.status==='visited').length} presenze · ${history.filter(v=>v.status==='missed').length} assenze</b>
  ${history.map(booking7).join('')}
  ${roleButton9(u,i)}${!u.manager&&u.joined&&u.provider!=='visitor'?button(u.blocked?'Riattiva profilo':'Sospendi profilo','block7('+i+')','outline'):''}</details>`
 }).join('')||'<p>Nessun ospite trovato.</p>'
}
function block7(i){
 const u=sala7.users[i]
 if(!confirm((u.blocked?'Riattivare':'Sospendere')+' il profilo di '+u.name+'? Le prenotazioni restano invariate.'))return
 dashboard7({action:'block',account:u.account,blocked:!u.blocked})
}

function roleButton9(u,i){
 const badge=u.manager?'<p class="ok">Amministratore</p>':''
 if(!sala7.owner||(!u.manager&&(!['google','facebook'].includes(u.provider)||!u.email||u.blocked)))return badge
 return badge+button(u.manager?'Revoca accesso alla sala':'Nomina amministratore','role9('+i+')','outline')
}
function role9(i){
 const u=sala7.users[i]
 if(!confirm((u.manager?'Revocare l’accesso a ':'Consentire di gestire prenotazioni, recapiti, messaggi e menù a ')+u.email+'? Controlla l’indirizzo con la persona. Dovrà accedere di nuovo.'))return
 alert7=u.manager?'Accesso revocato.':'Accesso concesso. Chiedi di accedere di nuovo con lo stesso servizio.'
 dashboard7({action:'role',account:u.account,email:u.email||'',grant:!u.manager})
}
