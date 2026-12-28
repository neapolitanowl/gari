function enabled11(k){return state4.board?.services?.[k]!==false}
function call11(){
 return `<p>${L('Per prenotare chiama l’osteria.','Please call us to book.','Bitte telefonisch reservieren.','Llama para reservar.','Réservez par téléphone.')}</p><a class="btn" href="tel:+3908119912033">081 1991 2033</a>`
}
function liveAlertHelp11(){
 return '<p class="muted">'+(state4.eventsReady?L('Accedi con il cellulare verificato per ricevere le offerte.','Sign in with your verified phone for offers.','Für Angebote mit bestätigter Nummer anmelden.','Accede con un móvil verificado para recibir ofertas.','Connectez-vous avec un numéro vérifié pour les offres.'):L('Avvisi sulle offerte non attivi.','Offer alerts unavailable.','Angebotsmeldungen inaktiv.','Avisos no disponibles.','Alertes indisponibles.'))+'</p>'
}
function events11(){
 return (state4.board?.events||[]).filter(e=>e.date>=key(today)&&(state4.staff||!closed.has(e.date))).sort((a,b)=>a.date.localeCompare(b.date))
}
function eventStrip11(){
 if(!enabled11('events'))return ''
 const list=events11()
 if(!list.length)return offer9()
 return `<div class="special11">${list.map(e=>`<a href="#evento/${e.id}"><strong>${dt(parse(e.date),{day:'numeric',month:'short'})}</strong><span lang="it">${escapeText(e.title)}${e.price?' · '+escapeText(e.price)+' €':''}</span><u>${L('Scopri la serata','See details','Details ansehen','Ver detalles','En savoir plus')} →</u></a>`).join('')}</div>`
}
function eventDetail11(){
 const e=enabled11('events')&&events11().find(x=>x.id===location.hash.split('/')[1])
 const home=`<a class="txt" href="#home">← ${T.goHome}</a>`
 if(!e)return `<section class="eventpage11">${home}<h2>${L('Serata non disponibile','Event unavailable','Termin nicht verfügbar','Evento no disponible','Événement indisponible')}</h2></section>`
 const d=parse(e.date),canBook=enabled11('booking')&&!shut(d)&&!elapsed(d,slots[5])
 return `<section class="eventpage11">${home}
 <div class="poster11"><small>Gari · ${pretty(e.date)}</small><h1 lang="it">${escapeText(e.title)}</h1>
 <p lang="it">${escapeText(e.notes)}</p>
 ${e.rows.map(r=>`<div class="bar line" lang="it"><div><b>${escapeText(r.name)}</b>${foodLabel12(r.allergens)}</div><span>${r.price&&!e.price?escapeText(r.price)+' €':''}</span></div>`).join('')}
 ${e.price?`<h3>${escapeText(e.price)} € · ${T.pp}</h3>`:''}
 ${canBook?button(T.table,"bookEvent11('"+e.date+"')"):call11()}</div></section>`
}
function bookEvent11(d){day=d;time='';cursor=parse(d);calendar()}
function photos11(target){
 if(!enabled11('photos'))return '<p>Lettura delle foto disattivata in Servizi. Puoi scrivere il menù qui sotto.</p>'
 const handler=target==='event'?'readEvent11(this.files[0])':'photo9(this.files[0])'
 return `<div class="photos11">${['Scatta una foto','Scegli una foto'].map((label,i)=>`<label class="pick11">${label}<input type="file" accept="image/*" ${i?'':'capture="environment"'} onchange="${handler};this.value=''"></label>`).join('')}</div>`
}
function statusEvent11(id){
 const map={'ready':'in attesa',claimed:'in corso',queued:'in coda su Twilio',submitted:'inviati al servizio',paused:'sospesi',limit:'limite raggiunto','check-provider':'da verificare in Twilio'}
 return (sala7.campaigns||[]).filter(c=>c.event===id).map(c=>c.n+' '+(map[c.state]||'da verificare')).join(' · ')
}
function upcoming11(){
 return events11().map((e,i)=>`<article class="panel11"><div class="bar"><small>${it7(e.date,{dateStyle:'long'})}</small>${e.price?escapeText(e.price)+' €':''}</div>
 <h3>${escapeText(e.title)}</h3>${safeURL(e.source12)?ext(safeURL(e.source12),escapeText(e.network12)+(e.manual12?" · gestita dalla sala":" · automatica")):""}<p>${escapeText(e.notes)}</p><p>${statusEvent11(e.id)}</p>
 <div class="toolbar7">${button('Modifica','editEvent11('+i+')','mini7')}${button('Rimuovi','removeEvent11('+i+')','mini7')}
 ${enabled11('events')?`<a class="txt" href="#evento/${e.id}" target="_blank" rel="noopener">Apri sul sito ↗</a>`:''}</div></article>`).join('')
}
function eventForm11(e={}){
 const items=state4.board.items
 const selected=new Set((e.rows||[]).map(r=>r.id))
 const lines=(e.rows||[]).filter(r=>!r.id||!items.some(d=>d.id===r.id)).map(r=>r.name+(r.price?' € '+r.price:'')).join('\n')
 return `<form id="eventForm11" class="panel11" onsubmit="event.preventDefault();publishEvent11(this)">
 <h3>${e.id?'Modifica la serata':'Nuova offerta o evento'}</h3>
 <input name="eventId" type="hidden" value="${e.id||''}">
 <div class="two11"><label>Data della serata<input name="date" type="date" required class="field4" value="${e.date||sala7.today}" min="${sala7.today}"></label>
 <label>Prezzo a persona (€)<input name="price" class="field4" inputmode="decimal" placeholder="Facoltativo" type="number" min="0.01" max="999.99" step=".01" value="${escapeText(e.price)}"></label></div>
 <label>Titolo<input name="title" class="field4" placeholder="Es. Giovedì del ramen" maxlength="72" required value="${escapeText(e.title)}"></label>
 <label>Note per gli ospiti<textarea id="promo9" name="notes" class="field4" rows="3" maxlength="600" placeholder="Orario, cosa comprende il prezzo, dettagli della cena…">${escapeText(e.notes)}</textarea></label>
 <details><summary>Scegli i piatti dalla lavagna e dall’archivio</summary>${items.map((d,i)=>`<label class="tick"><input type="checkbox" name="dish" value="${i}" ${selected.has(d.id)?'checked':''}>${escapeText(d.name)} ${d.active?'':'· archivio'}</label>`).join('')||'Non ci sono ancora piatti.'}</details>
 <h4>Hai il menù su carta o sulla lavagna?</h4><p>Fotografalo. Riportiamo qui i piatti e il prezzo indicato come “Totale” o “A persona”. La lavagna di tutti i giorni resta uguale.</p>
 ${photos11('event')}<div id="eventRead11" role="status"></div>
 <label>Menù della serata · un piatto per riga<textarea class="field4" name="lines" rows="4" placeholder="Ravioli di mare&#10;Ramen al miso&#10;Dolce della casa">${escapeText(lines)}</textarea></label>
 <p class="muted">${!enabled11('events')?'Le serate sono nascoste. Riattivale in Servizi.':e.id?'La modifica non invia un secondo messaggio.':state4.eventsReady?'Quando pubblichi, avvisiamo su WhatsApp chi ha richiesto le offerte.':'Pubblicazione sul sito. Gli avvisi WhatsApp ai clienti sono spenti.'}</p>
 <div role="alert"></div><div class="toolbar7"><button class="btn" type="submit">${e.id?'Salva modifiche':'Pubblica la serata'}</button>${e.id?'<button class="mini7" type="button" onclick="editEvent11(-1)">Annulla</button>':''}</div></form>`
}
function eventsPanel11(){
 return `<div class="editor11"><div id="compose11">${eventForm11()}</div><div><div class="panel11"><h3>Da Instagram e Facebook</h3><p>${sala7.socialService?'Le pagine collegate si aggiornano ogni ora.':'Per il collegamento delle pagine chiedi a Dom.'} Pubblica una foto con una didascalia come questa.</p><p><b>#gariweb #evento ${plus7(sala7.today,7+(2-parse(sala7.today).getDay()+7)%7).split('-').reverse().join('/')} Cena di ramen | Dalle 20, 35 € a persona</b></p><p>Per le offerte usa #offerta. Se gli avvisi sono attivi, anche la prima pubblicazione dai social avvisa gli iscritti. Per ritirare una serata usa Rimuovi qui sotto.</p>
 ${socialDrafts12()}${sala7.socialService?button('Controlla adesso','refresh12()','mini7'):''}</div><h3>Serate in programma</h3>${upcoming11()||'<p>Quando pubblichi una serata, compare qui e in cima alla home fino alla data scelta.</p>'}
 ${state4.board.special?`<div class="panel11">${escapeText(state4.board.special.text)}${button('Rimuovi vecchio annuncio',"manage11({action:'special',remove:true},'Annuncio rimosso.')",'mini7')}</div>`:''}</div></div>`
}
function editEvent11(i){byId('compose11').innerHTML=eventForm11(events11()[i]);byId('compose11').scrollIntoView({block:'start'})}
function removeEvent11(i){if(confirm('Rimuovere la serata dal sito?'))manage11({action:'event',remove:true,id:events11()[i].id},'Serata rimossa.')}
function parseEvent11(text){
 const rows=[]
 let price='',doubt=false
 for(let line of text.split(/\n|;/)){
  line=line.replace(/^[•*#\s-]+/,'').trim()
  if(!line)continue
  if(/^(?:prezzo|totale|a persona|men[uù](?: fisso)?)(?=\s|:|€|$)/i.test(line)||/a persona|per persona|^€\s*\d/i.test(line)){
   const match=line.match(/\d{1,3}(?:[.,]\d{1,2})?/g)
   if(match?.length===1&&!price&&!line.includes('?')){price=match[0].replace(',','.');continue}
   if(match?.length)doubt=true
  }
  if(line.includes('?')||line.length>85)doubt=true
  rows.push(line)
 }
 return {price,rows,doubt}
}
async function readEvent11(file){
 if(!file)return
 const f=byId('eventForm11'),msg=byId('eventRead11'),submit=f.querySelector('[type=submit]')
 const serial=++reading10
 msg.textContent='Leggo il menù…';submit.disabled=true
 try{
  const r=await recognise11(file)
  if(!f.isConnected||serial!==reading10)return
  const parsed=parseEvent11(r.draft)
  if(parsed.price&&!f.elements.price.value)f.elements.price.value=parsed.price
  else if(parsed.price&&+parsed.price!==+f.elements.price.value){parsed.rows.push('Totale € '+parsed.price+' ?');parsed.doubt=true}
  f.elements.lines.value=[f.elements.lines.value,...parsed.rows].filter(Boolean).join('\n')
  msg.textContent=parsed.doubt||!r.complete?'Ci sono righe da verificare. Correggi le voci incerte prima di pubblicare.':'Menù letto. Controlla il testo e il prezzo, poi pubblica.'
 }catch{msg.textContent='Foto non leggibile. Riprova con più luce o scrivi il menù qui sotto.'}
 finally{if(serial===reading10)submit.disabled=false}
}
function publishEvent11(f){
 if(shut(parse(f.elements.date.value))){f.querySelector('[role=alert]').textContent='La sala è chiusa. Scegli una data di apertura.';return}
 const rows=Array.from(f.querySelectorAll('[name=dish]:checked'),n=>({id:state4.board.items[+n.value].id}))
 const msg=f.querySelector('[role=alert]')
 for(const name of f.elements.lines.value.split('\n').map(v=>v.trim()).filter(Boolean)){
  const p=interpret9(name).entries[0]
  if(name.length>85||name.includes('?')){msg.textContent='Correggi le righe con “?” o più lunghe di 85 caratteri.';return}
  const priced=p&&/€|eur\b/i.test(name)
  rows.push({name:priced?p.name:name,price:priced?p.price:''})
 }
 const data=Object.fromEntries(new FormData(f))
 if(rows.length>35){msg.textContent='Scegli al massimo 35 piatti.';return}
 const names=rows.map(r=>norm9(r.name||state4.board.items.find(d=>d.id===r.id)?.name))
 if(names.length!==new Set(names).size){msg.textContent='C’è un piatto ripetuto. Togli il doppione prima di pubblicare.';return}
 if(!data.eventId&&state4.eventsReady&&!confirm('Pubblicare sul sito e avvisare gli iscritti su WhatsApp?'))return
 manage11({action:'event',id:data.eventId,date:data.date,title:data.title.trim(),notes:data.notes.trim(),price:data.price,rows},data.eventId?'Serata aggiornata.':'Serata pubblicata.',msg)
}
