words.push(...`invites|Inviti e offerte WhatsApp|WhatsApp invitations and offers|Einladungen und Angebote per WhatsApp|Invitaciones y ofertas por WhatsApp|Invitations et offres WhatsApp
wish|Messaggi personali e auguri da Gari su WhatsApp|Personal messages and greetings from Gari on WhatsApp|Persönliche Nachrichten und Glückwünsche per WhatsApp|Mensajes personales y felicitaciones de Gari por WhatsApp|Messages personnels et vœux de Gari sur WhatsApp
share|Avvisa la sala se festeggio a cena. Condividi solo il tipo di festa.|Tell the team if I celebrate at dinner. Share only the occasion type.|Nur den Anlass mit dem Team teilen.|Comparte solo el tipo de celebración con el equipo.|Partager uniquement le type de fête avec l’équipe.
another|Che cosa vuoi ricordare?|What would you like to remember?|Woran möchtest du dich erinnern?|¿Qué quieres recordar?|Que souhaitez-vous retenir ?
labelHint|Es. Compleanno di mia sorella|E.g. My sister’s birthday|Z. B. Geburtstag meiner Schwester|Ej. Cumpleaños de mi hermana|Ex. Anniversaire de ma sœur
custom|Altra ricorrenza|Other celebration|Anderer Anlass|Otra celebración|Autre événement
degree|Laurea|Graduation|Studienabschluss|Graduación|Remise de diplôme
wedding|Matrimonio|Wedding|Hochzeit|Boda|Mariage
year|Capodanno|New Year|Neujahr|Año Nuevo|Nouvel An
august|Ferragosto|Ferragosto|Ferragosto|Ferragosto|Ferragosto
change|Modifica|Edit|Ändern|Editar|Modifier
kind|Tipo di festa|Type of event|Anlass|Tipo de evento|Type de fête
returnBtn|Avvisami quando ritorna|Tell me when it returns|Bei Rückkehr benachrichtigen|Avísame cuando vuelva|Prévenez-moi à son retour
oldMenu|Piatti delle lavagne passate. Scegli quelli che vorresti ritrovare per ricevere un avviso WhatsApp al ritorno.|Pick past dishes for a WhatsApp notification when they return.|Frühere Gerichte auswählen und bei Rückkehr per WhatsApp informiert werden.|Selecciona platos anteriores para recibir un aviso por WhatsApp cuando vuelvan.|Choisissez les anciens plats pour être prévenu sur WhatsApp à leur retour.
nothing|Tutti i piatti sono in lavagna.|All dishes are on the menu.|Alle Gerichte stehen auf der Karte.|Todos los platos están en la carta.|Tous les plats sont à l’ardoise.
occasionHelp|Scrivi solo un promemoria breve, senza cognomi, numeri o dati sensibili. Puoi correggere il tipo di festa.|Keep it short. No surnames, phone numbers or sensitive details. You can change the suggestion.|Kurz und ohne Nachnamen, Telefonnummern oder sensible Daten. Du kannst den Vorschlag ändern.|Sin apellidos, teléfonos ni datos sensibles. Puedes cambiar la sugerencia.|Sans noms de famille, numéros ni données sensibles. Vous pouvez modifier la suggestion.`.split('\n').map(x=>x.split('|')))
function classify(value){
 const v=value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 if(/anniversari|anniversary|aniversario|jahrestag|anniversaire de mariage|hochzeitstag|nozze|fidanzamento/.test(v))return 'anni'
 if(/laurea|graduat|graduac|diplom|abschluss/.test(v))return 'degree'
 if(/matrimonio|boda|wedding|hochzeit|mariage/.test(v))return 'wedding'
 if(/onomastic|name day|namenstag|fete de|santo de/.test(v))return 'other'
 if(/napol|naples|neapel|napoles/.test(v)&&/torn|rientr|return|back|regreso|retour|ruckkehr/.test(v))return 'return'
 if(/compleann|birthday|bday|cumple|anniversaire|geburtstag/.test(v)){
 if(/ragazza|girlfriend|novia|petite amie|freundin/.test(v))return 'gf'
 if(/marito|moglie|ragazzo|partner|fidanzat|husband|wife|boyfriend|novio|mari\b|femme|espos/.test(v))return 'partner'
 if(/mamma|mama|papa|madre|padre|fratel|sorell|figli|nonna|nonno|zi[oa]\b|nipote|cugin|m[ou]m|dad|mother|father|son\b|daughter|sister|brother|herman|hij[oa]|schwester|bruder|mutter|vater|soeur|frere|mere|pere/.test(v))return 'family'
 return 'friend'
 }
 return 'custom'
}
function dateRow(e,i,fixed){
 const k=fixed||e.type
 return `<div class="option-row"><div><b>${htmlText(e?.label||typeLabel(k))}</b><br>${e?timeText(e):'—'}</div>${button(e?T.change:L('Imposta','Set date','Festlegen','Fijar','Définir'),"editEvent('"+(fixed||'custom')+"',"+i+")",'txt')}</div>`
}
function dateRows(p){
 return `<h3>${T.dates}</h3>${['birthday','anni'].map(k=>{const i=p.dates.findIndex(e=>e.type===k&&!e.label);return dateRow(p.dates[i],i,k)}).join('')}${p.dates.map((e,i)=>e.label||!['birthday','anni','xmas'].includes(e.type)?dateRow(e,i):'').join('')}${button('+ '+T.add,"editEvent('custom',-1)",'outline')}`
}
function editEvent(k,i){
 const e=prefs().dates[i],custom=k==='custom',type=e?.type||k
 const kinds=['family','gf','partner','friend','anni','degree','wedding','other','return','custom']
 show(custom?T.add:typeLabel(k),`<form id="editForm" onsubmit="event.preventDefault();writeDate('${k}',${i})">
 ${custom?`<label>${T.another}<input class="field4" required maxlength="60" autocomplete="off" id="eventName" placeholder="${T.labelHint}" value="${htmlText(e?.label|| (e?typeLabel(type):''))}" oninput="suggestKind(this.value)"></label><p class="muted">${T.occasionHelp}</p><label>${T.kind}<select class="field4" id="type4" onchange="this.dataset.manual=1;dateSelect()">${kinds.map(j=>`<option value="${j}" ${type===j?'selected':''}>${typeLabel(j)}</option>`).join('')}</select></label>`:''}
 <div id="parts">${dateFields(type)}</div><span id="error4" role="alert"></span><button class="btn">${T.save}</button></form>
 ${i>=0?button(T.rm,'eraseDate('+i+')','outline'):''}<p>${button(T.back,'profile()','txt')}</p>`)
 if(e){if(type==='return')byId('rt').value=e.date;else{byId('mm').value=+e.date.slice(0,2);byId('dd').value=+e.date.slice(3)}}
}
function suggestKind(v){
 const el=byId('type4');if(el.dataset.manual)return
 el.value=classify(v);dateSelect()
}
function writeDate(k,i){
 const label=byId('eventName')?.value.trim()||''
 if(k==='custom'&&!label){byId('eventName').focus();return}
 const type=byId('type4')?.value||k,date=type==='return'?byId('rt').value:byId('mm').value.padStart(2,'0')+'-'+byId('dd').value.padStart(2,'0')
 if(type!=='return'&&key(parse('2028-'+date))!=='2028-'+date){byId('error4').textContent=T.invalid;return}
 const p=prefs(),dates=p.dates.filter((e,j)=>j!==i&&!(e.type===type&&e.date===date&&(e.label||'')===label))
 if(dates.length>=24){byId('error4').textContent='24 / 24';return}
 updatePreferences({...p,dates:[...dates,{label,date,type}]})
}
function isSample(){return !!state4.board&&!state4.board.hideSample&&!state4.live&&sampleIds12().length>0}
function activeDishes(){return state4.board?.items?.filter(i=>i.active)||[]}
function specialDish(i){return `<aside class="special"><small>${isSample()?T.extra:T.menu}</small><p>${htmlText(i.name)} · ${htmlText(i.price)} €</p>${htmlText(i.description||'')}${foodLabel12(i.allergens)}${wine8(i)}</aside>`}
function watchButton(){return button(T.returnBtn,'pastDishes()','outline')}
function menuArchive13(staff=false){
 const board=state4.board,items=[...(board?.items||[])]
 if(board&&!state4.live){
  for(let i=0;i<5;i++){
   const id='course-'+(i+1)
   if(!items.some(d=>d.id===id||norm9(d.name)===norm9(sampleName12(i)))){
    items.push({id,name:staff?sampleName12(i):T['course'+(i+1)],active:!board.hideSample&&board.historic?.[i+1]?.active!==false})
   }
  }
 }
 return items.sort((a,b)=>a.name.localeCompare(b.name,staff?'it':lang))
}
function pastDishes(){
 const items=menuArchive13(),chosen=new Set(prefs().watches||[])
 const group=(active,title)=>{
  const rows=items.filter(d=>!!d.active===active)
  return rows.length?`<fieldset><legend>${title} · ${rows.length}</legend>${rows.map(i=>`<label class="tick line"><input type="checkbox" name="watch" value="${htmlText(i.id)}" ${chosen.has(i.id)?'checked':''}>${htmlText(i.name)}</label>`).join('')}</fieldset>`:''
 }
 const tip=L('Scegli i tuoi preferiti, anche quelli di oggi. Se attivi gli avvisi, ti scriviamo la prossima volta che tornano in lavagna.','Pick your favourites, including today’s dishes. With alerts on, we’ll tell you next time they return.','Wähle auch aktuelle Lieblingsgerichte aus. Mit aktivierten Hinweisen erfährst du, wenn sie wiederkommen.','Elige tus favoritos, también los de hoy. Activa los avisos para saber cuándo vuelven.','Choisis tes favoris, même ceux du jour. Active les alertes pour savoir quand ils reviennent.')
 show(T.nap8,items.length?`<p>${tip}</p><form id="watches" onsubmit="event.preventDefault();saveWatches(this)">
 ${group(true,T.now)}${group(false,L('Dalle lavagne passate','Previously on the menu','Früher auf der Karte','De cartas anteriores','Les anciennes ardoises'))}
 ${selected9()}<button class="btn">${T.save}</button></form>`:L('Ancora nessun piatto in archivio.','No dishes saved yet.','Noch keine Gerichte gespeichert.','Todavía no hay platos.','Aucun plat enregistré.'))
}
async function saveWatches(f){
 if(state4.pilot&&!state4.signedIn&&!state4.staff)return profile()
 const ok=await sync4({op:'prefs',prefs:{...prefs(),lang,dishAlerts:(f.elements.dishAlerts?.checked??prefs().dishAlerts)===true,watches:new FormData(f).getAll('watch')}})
 if(ok){render();show(T.returnBtn,`<p>${prefs().watches?.length?T.saved:'✓'}</p>${selectedDishes()}${button(T.close,'dlg.close()')}`)}else show(T.returnBtn,T.nosave)
}
function selectedDishes(){return menuArchive13().filter(i=>prefs().watches?.includes(i.id)).map(i=>`<p>${htmlText(i.name)}${i.active?' · '+T.now:''}</p>`).join('')}
function desk(){
 if(!state4.admin)return ''
 const a=state4.admin
 return `<h3>Messaggi per la sala</h3><p class="muted">Anteprima WhatsApp per Nello · Tutti i profili di prova</p>${a.notices.map(m=>`<div class="chat">${htmlText(m)}</div>`).join('')||'Nessuna richiesta per ora.'}
 <details><summary>Aggiorna la lavagna</summary><p>Aggiungi un fuori menù o rimetti un piatto. Se lo togli, tornerà tra i piatti da richiedere. I nomi sotto ogni piatto indicano chi aspetta l’avviso.</p>
 ${button(state4.board.hideSample?'Mostra il menù di esempio':'Nascondi il menù di esempio',"changeBoard({action:'sample'})",'outline')}
 <form onsubmit="event.preventDefault();changeBoard({action:'dish',name:this.dishName.value,description:this.notes.value,price:this.amount.value,active:true})"><label>Piatto<input class="field4" name="dishName" required maxlength="85"></label><label>Ingredienti<input class="field4" name="notes" maxlength="165"></label><label>Euro<input class="field4" name="amount" required type="number" min="0" max="999" step=".01"></label><button class="btn">Aggiungi in lavagna</button></form>
 ${state4.board.items.map((x,i)=>`<form class="line" onsubmit="event.preventDefault();toggleDish(${i},this.amount.value)"><b>${htmlText(x.name)}</b> · ${x.active?'In lavagna':'In archivio'}<p>${x.active?'Da avvisare':'In attesa'} · ${(a.watched[x.id]||[]).join(', ')||'—'}</p><label>Euro<input class="field4" required name="amount" type="number" min="0" max="999" step=".01" value="${x.price.replace(',','.')}"></label><button class="outline">${x.active?'Finito':'Rimetti in lavagna'}</button></form>`).join('')}</details>
 <details><summary>Auguri e inviti · ${guestName}</summary>${previewQueue()||'Nessun messaggio in programma.'}</details>`
}
async function changeBoard(fields){
 if(onDesk10()&&section7==='reviews')return manage11(fields,'Rassegna aggiornata.',byId('reviewError11'))
 if(busy4)return
 busy4=true
 const ok=await sync4({op:'board',version:state4.board.version,...fields});busy4=false
 if(!ok){await sync4();show('Controlla la sala','<p>La lavagna è cambiata, ci sono tavoli da gestire o manca un dato. Controlla prima di riprovare.</p>'+button('Torna alla sala','owner()'),true);return false}
 day=time='';render();owner();return true
}
function toggleDish(i,price){const x=state4.board.items[i];return changeBoard({action:'dish',id:x.id,name:x.name,price,active:!x.active})}
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function reviewControls(){return arrows('cycle',currentQuote,allReviews().length)}
setInterval(()=>{
 const cover=document.querySelector('#cover')
 if(cover&&!paused&&!dlg.open&&!document.hidden&&!cover.matches(':focus-within')&&cover.getBoundingClientRect().bottom>0)cycle(1,true)
},7000)

function selected9(){
 return (state4.live?liveAlert10():state4.verified?.phone?`<label class="tick"><input name="dishAlerts" type="checkbox" ${prefs().dishAlerts?'checked':''}>${L('Avvisami su WhatsApp quando tornano questi piatti. In prova solo su numeri autorizzati.','WhatsApp me when these dishes return. Trial devices only.','Bei Rückkehr per WhatsApp informieren. Nur für Testnummern.','Avísame por WhatsApp cuando vuelvan. Solo números de prueba.','Me prévenir par WhatsApp à leur retour. Numéros de test uniquement.')}</label>`:`<p class="muted">${L('Per gli avvisi WhatsApp di prova accedi con un cellulare verificato.','Sign in with a verified phone for trial WhatsApp alerts.','Für WhatsApp-Tests mit bestätigter Nummer anmelden.','Accede con un móvil verificado para probar WhatsApp.','Connectez-vous avec un numéro vérifié pour tester WhatsApp.')}</p>`)
}
