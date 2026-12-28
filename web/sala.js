let sala7=null,section7='day',selected7='',alert7=''
const labels7={pending:'Da verificare',done:'Confermata',waiting:'In lista',cancelled:'Annullata',visited:'Presente',missed:'Assente'}
const source7={gari:'Codice Gari',google:'Google',facebook:'Facebook',phone:'SMS',email:'Email',visitor:'Senza account',demo:'Prova',guest:'Archivio'}
const it7=(d,opts)=>parse(d).toLocaleDateString('it-IT',opts)
const open7=v=>['pending','done','waiting'].includes(v.status)
const plus7=(date,n)=>{const d=parse(date);d.setDate(d.getDate()+n);return key(d)}
const covers7=rows=>rows.reduce((n,r)=>n+r.party,0)
async function dashboard7(cmd){
 if(!state4.staff||!state4.pilot)return
 const ticket=++loadDesk10
 try{
  const current=await api6('/api/sala',cmd)
  if(ticket!==loadDesk10||!onDesk10())return
  sala7=current
  if(!selected7)selected7=sala7.today
  if(!await sync4()||!state4.staff){sala7=null;location.replace("/");return}
  if(ticket!==loadDesk10||!onDesk10())return
  paint7()
 }catch(error){
  if(error.status===403){sala7=null;location.replace("/");return}
  if(error.status===409){
   alert7='Controlla i tavoli disponibili o aggiorna la sala. La modifica non è stata salvata.'
   if(cmd)return dashboard7()
  }
  show('Area staff','Ricarica il pannello. Se la sessione è scaduta, accedi di nuovo.'+button('Ricarica','location.reload()'),true)
 }
}
function month7(){
 const date=parse(selected7),first=new Date(date.getFullYear(),date.getMonth(),1,12)
 const until=new Date(date.getFullYear(),date.getMonth()+1,0).getDate()
 const count={}
 for(const v of sala7.visits)if(open7(v)||v.status==='visited')count[v.day]=(count[v.day]||0)+v.party
 const grid=Array.from({length:until},(_,i)=>{
  const d=plus7(key(first),i)
  return `<button ${d===selected7?'aria-pressed="true"':'aria-pressed="false"'} onclick="picked13=true;selected7='${d}';paint7()" class="${shut(parse(d))?'shut7':''}">${shut(parse(d))?'<s>'+(i+1)+'</s>':i+1}<span>${count[d]||'·'}</span></button>`
 }).join('')
 const bookings=sala7.visits.filter(v=>v.day===selected7)
 return `<div class="split7"><div><div class="bar">${button('‹','shift7(-1)','circle')}<b>${fmt(it7(selected7,{month:'long',year:'numeric'}))}</b>${button('›','shift7(1)','circle')}</div>
 <div class="month7">${['L','M','M','G','V','S','D'].map(day=>'<b>'+day+'</b>').join('')}${'<i></i>'.repeat((first.getDay()+6)%7)}${grid}</div>
 <p class="muted">Sotto la data trovi i coperti, inclusi quelli in attesa.</p>
 ${button('Oggi','picked13=true;selected7=sala7.today;paint7()','mini7')}</div><div><h3>${it7(selected7,{weekday:'long',day:'numeric',month:'long'})}</h3>
 ${shut(date)?'<p>Chiuso</p>':''}${capacity9()}${bookings.map(booking7).join('')||'<p>Nessuna prenotazione per questa data.</p>'}</div></div>`
}
function shift7(n){
 const d=parse(selected7);d.setDate(1);d.setMonth(d.getMonth()+n);selected7=key(d);paint7()
}
function booking7(v){
 const i=sala7.visits.indexOf(v),person=sala7.users.find(p=>p.account===v.guest)
 const actions=({pending:['done','waiting','cancelled'],waiting:['done','cancelled'],done:v.day<=sala7.today?['visited','missed','cancelled']:['cancelled']})[v.status]||[]
 const words={done:'Conferma',waiting:'Metti in lista',cancelled:'Annulla',visited:'Presente',missed:'Assente'}
 const match=links12(person),diet=v.dining||person.dining
 const who=sala7.users.indexOf(person)
 return `<details class="booking7 row12"><summary>
 <span class="stamp12">${v.slot}</span><b>${escapeText(person.name)} ${person.blocked?'· Sospeso':''}</b>
 <span>${v.party} cop.</span><span class="status7 ${v.status}">${labels7[v.status]}</span><span class="arrow12">⌄</span>
 ${diet||match.length||v.eventTitle?`<span class="tags12">${[diet?'<b>Allergie / esigenze</b>':'',match.length===1?'1 profilo collegato':match.length?match.length+' profili collegati':'',escapeText(v.eventTitle)].filter(Boolean).join(' · ')}</span>`:''}</summary>
 <div class="rowbody12">${it7(v.day,{dateStyle:'long'})} · ${v.channel==='web'?'Sito':'Telefono'}
 ${warning12(v.dining)}${person.dining&&JSON.stringify(person.dining)!==JSON.stringify(v.dining)?'<b>Dal profilo</b>'+warning12(person.dining):''}
 ${contacts8(v,i)}${connection12(v)}${linked12(person)}
 <div class="toolbar7">${actions.map(a=>button(words[a],"transition7("+i+",'"+a+"')","mini7")).join('')}${section7==='users'?'':button('Scheda ospite','inspect10('+who+')','mini7')}</div></div></details>`
}
function transition7(i,status){
 const v=sala7.visits[i]
 if(!confirm('Modificare la prenotazione del '+it7(v.day,{dateStyle:'short'})+' alle '+v.slot+'? Nuovo stato · '+labels7[status]))return
 alert7='Prenotazione aggiornata.'
 dashboard7({action:'status',account:v.guest,day:v.day,slot:v.slot,party:v.party,before:v.status,status})
}
let status12='',date12='',past12=false
function list7(){
 return `<div class="filters12"><label>Stato della prenotazione<select class="field4" onchange="status12=this.value;filter7()"><option value="">Tutti gli stati</option>${Object.entries(labels7).map(([k,l])=>`<option value="${k}" ${status12===k?'selected':''}>${l}</option>`).join('')}</select></label>
 <label>Data della cena<input class="field4" type="date" value="${date12}" onchange="date12=this.value;filter7()"></label>
 <div class="toolbar7">${button('Oggi',"date12=sala7.today;paint7()",'mini7')}${button('Prossime',"date12='';past12=false;paint7()",'mini7')}${button('Tutte',"date12=status12='';past12=true;paint7()",'mini7')}</div></div>
 <div id="rows7">${allRows7(status12)}</div>`
}
function allRows7(status){
 const rows=sala7.visits.filter(v=>(!status||v.status===status)&&(date12?v.day===date12:past12||v.day>=sala7.today))
 const days=new Map()
 for(const v of rows.sort((a,b)=>(a.day+a.slot).localeCompare(b.day+b.slot))){
  if(!days.has(v.day))days.set(v.day,[])
  days.get(v.day).push(v)
 }
 const sorted=[...days.keys()].sort((a,b)=>a<sala7.today?(b<sala7.today?b.localeCompare(a):1):b<sala7.today?-1:a.localeCompare(b))
 return sorted.map(d=>{
  const list=days.get(d)
  return `<section class="daily12"><div class="bar"><h3>${it7(d,{dateStyle:'full'})}</h3><span>${list.length} pren. · ${covers7(list.filter(v=>['done','visited'].includes(v.status)))} coperti confermati</span></div>${list.map(booking7).join('')}</section>`
 }).join('')||'<p>Nessuna prenotazione per questa selezione.</p>'
}
function filter7(){byId('rows7').innerHTML=allRows7(status12)}
function openDay10(d){
 selected7=d
 goDesk10('day')
}
function chartStatus10(k){status12=k;date12='';past12=true;section7='all';paint7()}
function bars7(items){
 const max=Math.max(1,...items.map(item=>item[1]))
 return items.map(([label,n,act])=>`<${act?'button onclick="'+act+'"':'div'} class="bar7"><span>${label}</span><div><i style="width:${n/max*100}%"></i></div><strong>${n}</strong></${act?'button':'div'}>`).join('')
}
function directory7(count){
 return `<label class="filter10">Cerca tra gli ospiti · ${count} account<input class="field4" type="search" placeholder="Nome, telefono, email o IP" oninput="byId('guests7').innerHTML=guests7(this.value)"></label>
 <div id="guests7">${guests7('')}</div>`
}
function guestCard11(u,i,open=false){
  const e=escapeText
  const history=sala7.visits.filter(v=>v.guest===u.account)
  const field=(label,value)=>value?'<div><b>'+label+'</b> · '+e(value)+'</div>':''
  const dates=(u.dates||[]).map(d=>d.date+' · '+typeLabel(d.type)).join(', ')
  const watches=menuArchive13(true).filter(d=>u.watches?.includes(d.id)).map(d=>d.name).join(', ')
  return `<details id="guest11-${i}" ${open?"open":""}><summary>${e(u.name)} · ${source7[u.provider]||'Gari'} ${u.blocked?' · Sospeso':''}</summary>
  ${warning12(u.dining)}${linked12(u)}
  ${history.map(v=>warning12(v.dining)).join('')}
  ${history.filter(v=>v.ip||v.region||v.browser).map(connection12).join('')||'<p class="muted">Nessun dato di rete recente. Disponibile per 24 ore dopo una richiesta online.</p>'}
  ${field('Email',u.email)}${field('Telefono',u.phone)}${field('Lingua',u.lang)}
  ${field(u.provider==='visitor'?'Scheda creata':'Iscrizione',u.joined&&new Date(u.joined).toLocaleDateString('it-IT'))}
  ${field('Ultimo accesso',u.provider!=='visitor'&&u.last_login&&new Date(u.last_login).toLocaleDateString('it-IT'))}
  ${field('Date condivise',dates)}${field('Piatti richiesti',watches)}
  <p>Inviti · ${u.offers?'Sì':'No'} &nbsp; Auguri · ${u.greetings?'Sì':'No'}</p>
  ${field('Contatti delle richieste',[...new Set(history.flatMap(v=>[v.phone,v.email]).filter(Boolean))].join(' · '))}
  ${field('Origine', [...new Set(history.map(v=>v.channel==='web'?'Sito':'Telefono'))].join(' · '))}
  ${history.some(v=>v.checkNetwork)?'<strong>Controlla le richieste dalla stessa rete</strong>':''}
  ${u.similar11?.length?`<p>Configurazione e zona simili nelle ultime 24 ore. È un indizio debole.</p>${u.similar11.map(k=>sala7.users.findIndex(g=>g.account===k)).filter(j=>j>=0).map(j=>button(e(sala7.users[j].name),'inspect10('+j+')','mini7')).join(' ')}`:''}
  <b>Prenotazioni ${history.length} · ${history.filter(v=>v.status==='visited').length} presenze · ${history.filter(v=>v.status==='missed').length} assenze</b>
  ${history.map(booking7).join('')}
  ${roleButton9(u,i)}${!u.manager&&u.joined&&u.provider!=='visitor'?button(u.blocked?'Riattiva profilo':'Sospendi profilo','block7('+i+')','outline'):''}</details>`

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
