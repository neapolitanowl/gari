function context8(){
 if(!permissions.stats)return null
 let host=''
 try{host=new URL(document.referrer).hostname}catch{}
 return {allowed:true,screen:innerWidth<600?"small":innerWidth<1100?"medium":"large",
  source:!host?'direct':host===location.hostname?'self':/(^|\.)(instagram|facebook|whatsapp)\.com$/.test(host)?'social':/(^|\.)(google|bing|duckduckgo)\./.test(host)?'search':'other'}
}
function contacts8(v,i){
 const e=escapeText
 if(!v.email&&!v.phone)return '<p class="muted">Nessun recapito su questa prenotazione.</p>'
 const contact=(text,ok,link)=>text?`<div><a class="txt" href="${link}${encodeURIComponent(text).replace('%2B','+')}">${e(text)}</a> · ${ok?'Verificato dal servizio di accesso':'Dichiarato'}</div>`:''
 const repeated=(v.matches||[]).map(m=>`<li>${e(m.name)} · ${[m.phone?'telefono':'',m.email?'email':''].filter(Boolean).join(' ed ')} · ${m.attended||0} presenze, ${m.missed||0} assenze</li>`).join('')
 const tech=[v.language,v.country,v.region,v.browser,v.platform,v.screen,v.referral].filter(Boolean).map(e).join(' · ')
 return `<div class="proof8">${contact(v.phone,v.phone_ok,'tel:')}${contact(v.email,v.email_ok,'mailto:')}
 <div>${v.checked?'Ricontrollato dalla sala':v.phone_ok||v.email_ok?'Accesso verificato · controlla la richiesta':'Da ricontattare'}</div>
 ${v.networkCount?`<div class="flag10">${v.checkNetwork?'Verifica consigliata · ':''}${v.networkCount} nomi dalla stessa rete in 24 ore. ${v.similarCount?'Stesso browser e sistema per '+v.similarCount+' nomi.':''} ${v.related.map(e).join(', ')}. Una rete condivisa non identifica una persona.</div>`:''}
 <details><summary>Storico e controlli ${repeated?'· altri profili trovati':''}</summary>
 <p>Su questo profilo · ${v.history?.attended||0} presenze, ${v.history?.missed||0} assenze</p>
 ${repeated?'<strong>Stessi recapiti su altri profili</strong><ul>'+repeated+'</ul>Un contatto condiviso non identifica la persona.':'Nessuna altra scheda con questi recapiti.'}
 <p class="muted">${new Date(v.created).toLocaleString('it-IT',{timeZone:'Europe/Rome'})} · ${tech}</p>
 ${button(v.checked?'Annulla controllo':'Ho verificato il recapito','checked8('+i+')','mini7')}</details></div>`
}
function checked8(i){
 const v=sala7.visits[i]
 dashboard7({action:'contact',account:v.guest,day:v.day,created:v.created,checked:!v.checked})
}
function manual8(){
 return `<details class="manual8"><summary>Registra una prenotazione ricevuta per telefono</summary>
 <div class="hint10">Inserisci qui la richiesta del cliente che ti ha chiamato. Dopo il salvataggio puoi confermarla dal calendario.</div>
 <form onsubmit="event.preventDefault();phone8(this)">
 <label>Nome<input class="field4" name="name" required maxlength="60"></label>
 <div class="split7"><label>Telefono<input class="field4" name="phone" type="tel" placeholder="+39 …" maxlength="28"></label>
 <label>Email<input class="field4" name="email" type="email" maxlength="180"></label></div>
 <div class="triple8"><label>Data<input class="field4" type="date" required name="day" min="${sala7.today}" value="${selected7}"></label>
 <label>Ora<select class="field4" name="slot">${slots.map(t=>'<option>'+t+'</option>').join('')}</select></label>
 <label>Coperti<input class="field4" type="number" min="1" max="8" name="party" value="2" required></label></div>
 <button class="btn">Salva la richiesta</button><p role="alert"></p></form></details>`
}
async function phone8(f){
 const data=Object.fromEntries(new FormData(f))
 const feedback=f.querySelector('p')
 if(!data.phone.trim()&&!data.email.trim()){feedback.textContent='Indica un recapito.';return}
 if(state4.live&&!free9(data.day,sala7.room)?.total){feedback.textContent='Imposta i tavoli per questa data in Calendario.';return}
 if(shut(parse(data.day))||elapsed(parse(data.day),data.slot)){feedback.textContent='Scegli un orario di apertura.';return}
 f.querySelector('button').disabled=true
 try{
  await api6('/api/guest',{...data,action:'add',op:'phoneBooking',party:Number(data.party),lang:'it'})
  selected7=data.day;section7='day';alert7='Richiesta salvata. Controlla il recapito prima di confermare.'
  await dashboard7()
 }catch{feedback.textContent='Controlla telefono, email, data e orario e riprova.';f.querySelector('button').disabled=false}
}
function menu8(){
 const board=state4.board
 return `<div class="menu8"><div class="toolbar7">${button('+ Nuovo piatto','dish8(-1)','mini7')}
 ${state4.live?'':button(board.hideSample?'Mostra menù storico':'Nascondi menù storico','sample8()','mini7')}</div>
 <p>${board.items.filter(x=>x.active).length} in lavagna · ${board.items.filter(x=>!x.active).length} in archivio</p>
 <div class="items8">${board.items.map((d,i)=>`<article>
 <small>${d.active?'In lavagna':'Archivio'}</small><h3>${escapeText(d.name)}</h3>
 <strong>${d.price?escapeText(d.price)+' €':'Prezzo da inserire'}</strong>
 <p>${escapeText(d.description)}</p>
 <div class="pair8">${glass} ${escapeText(match8(d,'it').name)}</div>
 <small>${state4.admin?.watched?.[d.id]?.length||0} richieste · ${d.cycle||0} pubblicazioni</small>
 ${sala7.users.some(u=>u.watches?.includes(d.id))?`<details><summary>Chi lo aspetta</summary>${sala7.users.filter(u=>u.watches?.includes(d.id)).map(u=>escapeText(u.name)).join(', ')}</details>`:''}
 ${sala7.notices.filter(m=>m.dish===d.id&&m.cycle===d.cycle).map(m=>'<p>Avvisi · '+m.n+' · '+({paused:'servizio non attivo',skipped:'non inviati',preview:state4.live?'richieste registrate':'in anteprima',claimed:'in elaborazione',queued:'in coda',submitted:'inviati al servizio','check-provider':'controlla Twilio'}[m.status]||'da verificare')+'</p>').join('')}
 <div class="toolbar7">${button('Modifica','dish8('+i+')','mini7')}${button(d.active?'Rimuovi dalla lavagna':'Rimetti in lavagna','flip8('+i+')','mini7')}</div>
 </article>`).join('')}</div></div>`
}
async function save8(a){
 if(busy4)return
 busy4=true
 const ok=await sync4({op:'board',version:state4.board.version,...a})
 busy4=false
 if(!ok){await sync4();alert7='Modifica non salvata. Controlla nomi, prezzi e aggiornamenti recenti.';if(dlg.open){let node=byId('editorError10')||document.createElement('p');node.id='editorError10';node.textContent=alert7;dlg.querySelector('.inside').append(node);node.scrollIntoView();return}}
 else{alert7=a.action==='wine'?'Cantina aggiornata.':a.action==='special'?'Home aggiornata.':'Lavagna aggiornata.'}
 section7=a.action==='wine'?'cellar':a.action==='special'?'publish':'menu';await dashboard7()
}
function sample8(){save8({action:'sample'})}
function flip8(i){const d=state4.board.items[i];if(!d.price)return dish8(i,true);save8({action:'edit',id:d.id,name:d.name,description:d.description||'',price:d.price,active:!d.active})}
function dish8(i,restore=false){
 const d=restore?{...state4.board.items[i],active:true}:state4.board.items[i]||{active:true}
 show(i<0?'Nuovo piatto':'Modifica piatto',`<form onsubmit="event.preventDefault();store8(this,${i})" oninput="this.querySelector('output').textContent=match8(Object.fromEntries(new FormData(this)),'it').name">
 <label>Nome<input class="field4" required name="name" maxlength="85" value="${escapeText(d.name)}"></label>
 <label>Ingredienti e preparazione<textarea class="field4" name="description" maxlength="165">${escapeText(d.description)}</textarea></label>
 <label>Prezzo in euro<input class="field4" type="number" name="price" min=".01" max="999" step=".01" required value="${escapeText(d.price?.replace(',','.'))}"></label>
 <label class="tick"><input type="checkbox" name="active" ${d.active?'checked':''}> Visibile sulla lavagna</label>
 <label>Abbinamento<select name="wine" class="field4">${options9(d)}</select></label>
 <p>Vino suggerito · <output>${escapeText(match8(d,'it').name)}</output></p>
 <button class="btn">Salva</button></form>${button('Torna alla lavagna','paint7()','txt')}`,true)
}
function store8(f,i){
 const fields=Object.fromEntries(new FormData(f))
 if(state4.board.items.some((d,j)=>i!==j&&d.name.toLowerCase()===fields.name.trim().toLowerCase())){alert('Questo piatto esiste già. Modifica la voce in archivio.');return}
 save8({...fields,active:f.elements.active.checked,action:i<0?'dish':'edit',id:state4.board.items[i]?.id})
}
function setup8(){
 return `<h3>Stato del sito</h3><p>${sala7.live?'Produzione':'Prova'} · ${sala7.broadcast?'Avvisi di ritorno attivi':'Avvisi reali disattivati'}</p><h3>Accessi</h3><p>${sala7.methods?.length?sala7.methods.map(escapeText).join(' · '):'Nessun servizio esterno configurato. Il codice Gari è disponibile.'}</p>
 <p>Lettura foto · ${sala7.ai?'configurata':'non configurata'}</p>
 ${state4.live?`<h3>Avvisi WhatsApp</h3><p>${sala7.used} tentativi su ${sala7.cap}. ${sala7.broadcast?'Controlla le consegne in Twilio.':'Servizio non attivo.'}</p>`:`<h3>Messaggi di prova</h3><p>WhatsApp · ${sala7.used} tentativi da questo sito su ${sala7.cap}. Controlla il saldo effettivo su Twilio.</p>${labLink()}
 <p>${sala7.missing?.length?'WhatsApp · configurazione mancante in Cloudflare · '+sala7.missing.map(escapeText).join(', '):'WhatsApp configurato. Verifica il numero di prova e la finestra di 24 ore.'}</p>
 <p>Dal telefono di prova entra nella sandbox Twilio con il codice assegnato. Invia un messaggio alla sandbox, poi scegli «Prova i messaggi». Il numero deve coincidere con TEST_MOBILE.</p>`}
 ${button('Recensioni, chiusure e altre funzioni','refreshOwner()','outline')}`
}
