let refreshRoom9=0
let lang='it',T,rootEl=document.querySelector('#root'),dlg=document.querySelector('#modal'),n=2,day='',time='',requests=[],alerts={},onMenu=false,price=24,reminder='',promo=false,tailor=false,occasions={},closed=new Set()
const today=new Date(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'})+'T12:00:00')
let cursor=new Date(today.getFullYear(),today.getMonth(),1,12)
const key=d=>d.toLocaleDateString('sv-SE'),parse=s=>new Date(s+'T12:00:00'),dt=(d,opt)=>d.toLocaleDateString(lang,opt),pretty=s=>dt(parse(s),{weekday:'long',day:'numeric',month:'long',year:'numeric'})
const fmt=s=>s.charAt(0).toUpperCase()+s.slice(1), slots=['20:00','20:30','21:00','21:30','22:00','22:30']
const button=(txt,act,cl='btn')=>`<button class="${cl}" onclick="${act}">${txt}</button>`
function render(l=lang){
 lang=l;document.documentElement.lang=l;T=Object.fromEntries(words.map(a=>[a[0],a[langs.indexOf(l)+1]]))
 if(state4.staff&&onDesk10()&&sala7){paint7();return}
 if(state4.live)liveText10()
 if(failed&&!state4.pilot)T.demo=T.nosave
 const menu=['#lavagna','#ritorni'].includes(location.hash)
 rootEl.innerHTML=`${!state4.live||state4.signedIn||state4.staff||state4.visitor?`<div class="notice user10"><span>${state4.live?'Gari · Napoli':T.demo}</span>${state4.staff||state4.visitor||state4.signedIn?button(T.out6,'logout6()','exit10'):''}</div>`:''}<header><a href="#home"><img src="mark.png" alt="Gari Osteria Giappoletana"></a>
 <nav><a href="#home" ${(!location.hash||location.hash==='#home')?'aria-current="page"':''}>${L('Home','Home','Startseite','Inicio','Accueil')}</a><a href="#lavagna" ${menu?'aria-current="page"':''}>${T.menu}</a><button class="expand11" type="button" aria-expanded="false" onclick="this.setAttribute('aria-expanded',this.getAttribute('aria-expanded')!=='true')">${L('Altro','More','Mehr','Más','Plus')} <span aria-hidden="true">⌄</span></button><a href="#chi-siamo"  ${location.hash==='#chi-siamo'?'aria-current="page"':''}>${T.about8}</a><a href="#gallery">${T.gallery}</a><a href="#voices">${T.voices}</a><a href="#directions">${T.find}</a></nav>
 <div class="actions">${topAccount()}${button(T.book,"calendar()","reserve")}
 <select aria-label="Lingua / Language" onchange="render(this.value)">${langs.map(k=>`<option value="${k}" ${lang===k?'selected':''}>${k.toUpperCase()}</option>`).join('')}</select></div></header>
 <main>${feast9(today)}${location.hash.startsWith('#evento/')?eventDetail11():menu?menuBoard():location.hash==='#chi-siamo'?newspaper8():navHome()}</main>
 <footer>${button(T.cookies,"privacyMenu()","")}<a href="#home">Gari · Napoli</a><a href="https://www.instagram.com/gari_osteria_giappoletana/" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/garisushinapoli/" target="_blank" rel="noopener">Facebook</a>${button(T.table,"calendar()","")}${button(T.profile,"profile()","")}${state4.live&&safeURL(state4.privacy)?ext(safeURL(state4.privacy),'Privacy',''):''}</footer>${banner()}`
}
function show(title,body,ownerMode=false){
 dlg.lang=ownerMode?'it':lang
 dlg.innerHTML=`<div class="inside"><div class="cap bar"><small>Gari · ${ownerMode?'Area staff':state4.live?'Napoli':T.demo.split(' · ')[0]}</small><button onclick="dlg.close()" aria-label="${ownerMode?'Chiudi':T.close}">×</button></div><h2 id="title">${title}</h2>${body}</div>`
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
const shut=d=>closed.has(key(d))||(state4.live?(d.getDay()<2||key(d)>plus7(key(today),90)||!state4.staff&&!free9(key(d),state4.room)?.total):(d.getDay()<2&&!newest()?.open?.includes(key(d))))
function elapsed(d,s){return key(d)===key(today)&&s<=new Date().toLocaleTimeString('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit'})}
function full(d,s){
 const capacity=free9(key(d),state4.room)
 return !!capacity&&capacity.free<Math.ceil(n/capacity.seats)
}
function changeMonth(i){cursor=new Date(cursor.getFullYear(),cursor.getMonth()+i,1,12);day='';time='';calendar()}
function calendar(keep=false){
 if(state4.staff&&state4.pilot)return goDesk10('day')
 if(!enabled11('booking'))return show(T.book,call11())
 if(failed||!state4.pilot)return show(T.book,T.nosave)
 if(!keep&&state4.pilot&&!busy4){
  const token=++refreshRoom9
  fetch('/api/room',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(fresh=>{
   if(fresh&&refreshRoom9===token&&dlg.open&&dlg.querySelector?.('.grid')){
    state4.room=fresh.room;closed=new Set(fresh.closed)
    if(day&&shut(parse(day)))day=time=''
    calendar(true)
   }
  }).catch(()=>{})
 }
 let y=cursor.getFullYear(),m=cursor.getMonth(),days=new Date(y,m+1,0).getDate(),offset=(cursor.getDay()+6)%7
 const pos=keep?dlg.scrollTop:0
 let grid=Array.from({length:7},(_,i)=>`<span>${dt(new Date(2026,11,7+i),{weekday:'short'})}</span>`).join('')+'<i></i>'.repeat(offset)
 for(let i=1;i<=days;i++){
 const d=new Date(y,m,i,12),k=key(d),off=shut(d)||d<today||elapsed(d,slots[5]),all=slots.every(s=>elapsed(d,s)||full(d,s))
 grid+=`<button class="day ${all?'full':''} ${day===k?'sel':''}" ${off?'disabled':''} aria-label="${pretty(k)} ${off?T.closed:all?T.wait:T.open}" aria-pressed="${day===k}" onclick="day='${k}';time='';calendar(true)">${i}</button>`
 }
 const first=y===today.getFullYear()&&m===today.getMonth()
 show(T.table,`<div class="bar"><b>${T.guests}</b><div class="flex"><button class="circle" aria-label="−1" ${n<=1?'disabled':''} onclick="n--;time='';calendar(true)">−</button><b>${n}</b><button class="circle" aria-label="+1" ${n>=8?'disabled':''} onclick="n++;time='';calendar(true)">+</button></div></div>
 <div class="bar line" style="margin-top:12px;padding:8px 0"><button class="circle" ${first?'disabled':''} aria-label="−1 m" onclick="changeMonth(-1)">‹</button><b>${fmt(dt(cursor,{month:'long',year:'numeric'}))}</b><button class="circle" aria-label="+1 m" onclick="changeMonth(1)">›</button></div>
 <div class="grid">${grid}</div><div class="legend"><span class="ok">● ${T.open}</span><span style="color:var(--red)">● ${T.wait}</span><s>${T.closed}</s></div>
 <h3>${day?pretty(day):T.pick}</h3>
 ${day?`<div class="times">${slots.filter(s=>!elapsed(parse(day),s)).map(s=>{let w=full(parse(day),s);return button(s+'<span>'+(w?T.wait:T.open)+'</span>',"time='"+s+"';calendar(true)",'time '+(w?'full ':'')+(s===time?'sel':''))}).join('')}</div>`:''}
 ${time?button((full(parse(day),time)?T.wait:T.next)+' · '+time,"confirmView()"):''}<p class="muted">${T.demo} · Europe/Rome</p>`)
 dlg.scrollTop=pos;if(time)dlg.scrollTop=dlg.scrollHeight
}
const summary=r=>`<p><strong>${fmt(pretty(r.day))} · ${r.time}</strong><br>${T.guests} · ${r.n}</p>`
function confirmView(){
 if(state4.pilot&&!state4.staff)return publicConfirmation()
 let w=full(parse(day),time)
 show(w?T.wait:T.confirm,summary({day,time,n})+`<div class="chat">${guestName} · +39 ••• ••• ••••<br>${T.sample.replace('Marco',guestName)}</div>${!w&&n>=5?'<p>'+T.busy+'</p>':''}${button(T.verify,"book('wa')")}${button(T.sms,"book('sms')",'outline')}${button(T.call,"book('call')",'outline')}<p>${button(T.back,'calendar()','txt')}</p>`)
}
function book(v){
 let prev=requests.find(r=>r.day===day);if(prev){show(T.book,'<p>'+T.duplicate+'</p>'+summary(prev)+button(T.profile,'profile()'));return}
 if(shut(parse(day))||elapsed(parse(day),time)){day=time='';calendar();return}
 let w=full(parse(day),time),status=w&&v!=='call'?'waiting':n>=5||v==='call'?'pending':'done'
 let r={day,time,n,status,v,wait:w};record4(r,status,()=>{statsEvent('booking');result(r)})
}
function result(r){
 show(T.book,summary(r)+`<div class="chat">${T[r.status]} ${r.status==='done'?T.later:''}</div>${button(T.shareDinner,"shareMenu('"+r.day+"')")}${button(T.profile,'profile()','outline')}${button(T.cancel,"cancelBooking('"+r.day+"')",'outline')}`)
}
function cancelBooking(d){let r=requests.find(x=>x.day===d);day=time='';if(r)record4(r,'cancelled',profile)}
async function refreshOwner(){await sync4();owner()}
function profile(){
 if(state4.pilot&&state4.staff)return goDesk10('day')
 if(!state4.signedIn&&!state4.staff)return show(T.login7,loginBox())
 show(T.profile,`${state4.signedIn?loginBox():''}${datesView()}<h3>${T.menu}</h3>${watchButton()}${selectedDishes()}<p>${state4.staff?button(T.reset,'clear4()','txt'):''}</p>`)
}
function options(k,num){return '<option value="">—</option>'+Array.from({length:num},(_,i)=>`<option value="${i+1}" ${occasions[k]==i+1?'selected':''}>${num===12?dt(new Date(2028,i,1),{month:'short'}):i+1}</option>`).join('')}
function owner(){
 if(!state4.staff)return
 if(state4.live)return show('Recensioni e chiusure',editor()+`<h3>Giorni di chiusura</h3><input class="field4" type="date" min="${key(today)}" id="closedDate">${button('Chiudi la data','closeDay()')}<p id="advice"></p>${Array.from(closed).map(k=>button('Riapri '+k,"changeBoard({action:'day',day:'"+k+"'})",'outline')).join('')}`,true)
 show('La serata di Nello',`${state4.pilot?button('Torna al pannello','dashboard7()','outline'):''}<p>Usa dati inventati. Gli invii reali richiedono l’attivazione dei fornitori. Per azzerare il registro vai su «Il mio Gari» e tocca «Cancella i dati di prova».</p>
 ${button('Prova la lavagna su WhatsApp','lavagna(0)')}
 ${button('Marco · 5 persone di sabato','marco(0)','outline')}
 ${labLink()}${editor()}${desk()}${artworkForm()}${moderate()}${customer()}<h3>Dal calendario di Gari</h3><p>Prova a chiudere una data. Scegli un giorno da martedì a sabato e poi controlla il calendario dei clienti.</p>
 <input aria-label="Data di chiusura" type="date" min="${key(today)}" id="closedDate">${button('Segna CHIUSO','closeDay()','outline')}<div id="advice" role="status"></div>
 ${Array.from(closed).map(k=>button('Riapri '+k,"changeBoard({action:'day',day:'"+k+"'})",'outline')).join('')}
 <h3>Richieste nella prova</h3>
 ${requests.length?requests.map((r,i)=>`<div class="line">${r.day} · ${r.time} · ${r.n} persone <p>${r.status==='pending'?'Da richiamare':r.status==='waiting'?'In lista':'Confermato'}</p>${r.status==='pending'&&!closed.has(r.day)?button(r.wait?'Dopo la chiamata, metti in lista':'Ho richiamato, confermo',"record4(requests["+i+"],'"+(r.wait?'waiting':'done')+"',owner)") :''}${button('Rimuovi dalla prova',"record4(requests["+i+"],'cancelled',owner)",'outline')}</div>`).join(''):'<p>Apri «Prenota» e prova una richiesta.</p>'}
 <details><summary>Inviti del sabato</summary><p>Due sabati diversi a cena nel mese scorso, consensi per inviti e personalizzazione, nessuna prenotazione per il prossimo sabato e tavoli liberi. Prima di inviare, controlla che ci sia posto e che l’ospite non abbia già ricevuto un invito questo mese.</p><div class="chat">Uè, sabato che fai? Da Gari c’è ancora posto. Ti tengo un tavolo? Per fermare gli inviti scrivi STOP.</div></details>
 <details><summary>Se arriva una recensione sospetta</summary><p>Salva il link, la data e una schermata. Controlla se quella sera eravate aperti e cosa c’era in lavagna. Un nome diverso può essere quello di un altro commensale. Segnala solo fatti verificabili senza esporre i dati dei clienti.</p></details>`,true)
}
function closeDay(){let k=document.querySelector('#closedDate').value;if(!k||k<key(today)||shut(parse(k))){document.querySelector('#advice').textContent='Scegli una data di apertura valida.';return}
 if(requests.some(r=>r.day===k)){document.querySelector('#advice').textContent='Hai già richieste per questo giorno. Contatta gli ospiti prima di chiudere.';return}
 changeBoard({action:'day',day:k})}
let draftPrice=24;function lavagna(step){if(step===0)draftPrice=24;
 const flow=[['Fotografa la lavagna','Apri la chat privata «La mia lavagna» sul telefono. Manda una foto leggibile oppure un vocale.','Stasera faccio il ramen con gallo affumicato e gamberone. Costa 24 euro.','Prova con questo vocale'],['Controlla la bozza','Verifica il nome, il prezzo e gli allergeni con la scheda della cucina. Se qualcosa manca, rispondi con la correzione.','Ramen con gallo affumicato e gamberone · 24 €\nPrezzo di esempio. Per la prova usiamo una scheda già controllata.','Ho controllato, pubblica la prova'],['La lavagna è pronta','Trovi il ramen in cima alla lavagna, tra i fuori menù. Quando è finito, basta scrivere «Finito il ramen».',reminder||'Nessun avviso in coda. Prova prima «Avvisami quando torna» per il ramen.','Finito il ramen']]
 const a=flow[step]
 show(a[0],`<p>${a[1]}</p><div class="chat ${step===0?'out':''}">${a[2]}</div>${button(a[3],step===0?'lavagna(1)':step===1?'publishDish()':'finishDish()')}${step===1?button('Correggi il prezzo a 22 €',"draftPrice=22;document.querySelector('.chat').textContent=document.querySelector('.chat').textContent.replace('24 €','22 €')",'outline'):''}${button('Torna alla sala','owner()','outline')}`,true)
}
async function publishDish(){
 const x=state4.board.items.find(i=>i.id==='dish')
 if(await changeBoard({action:'dish',id:x.id,name:x.name,price:String(draftPrice),active:true})){
 reminder=(state4.admin.watched.dish||[]).map(g=>'Anteprima per '+g+' · È tornato il ramen che aspettavi! Ti va di prenotare?').join('\n')
 lavagna(2)}
}
function finishDish(){const i=state4.board.items.findIndex(x=>x.id==='dish');toggleDish(i,state4.board.items[i].price)}
function marco(i){
 let a=[['La richiesta','Sabato alle 21.00, cinque persone. Il nome sul profilo non basta. Il tavolo non viene bloccato finché il recapito non è verificato.','Marco conferma il numero'],['Prima visita, gruppo di cinque','Richiama dal numero di Gari e chiedi a Marco di ripetere giorno, orario e numero di ospiti. Finché la richiesta è in verifica, non promettere il tavolo.','Ho parlato con Marco e confermo'],['Il giorno della cena','«Ciao Marco, vi aspettiamo in cinque alle 21. Ci siete? Conferma, modifica o disdici qui.» Se non risponde, prova a chiamarlo. Il silenzio non cancella il tavolo.','Marco ha disdetto'],['Si libera il tavolo','Avvisa il primo gruppo compatibile. Dopo dieci minuti senza risposta passa al successivo.','Torna alla sala'],['Resta confermato','Se il tavolo era già confermato, chiama prima di decidere. All’arrivo del gruppo segna la presenza. Se non viene, aspetta il margine comunicato prima di riassegnare il tavolo.','Torna alla sala'],['Richiesta da verificare','Il numero non è stato confermato o la richiesta è ancora in attesa della chiamata. Nessun tavolo è assegnato. Offri un altro tentativo o una richiamata.','Torna alla sala']][i]
 show(a[0],`<div class="chat">${a[1]}</div>${button(a[2],i<3?'marco('+(i+1)+')':'owner()')}${i<3?button('Nessuna risposta',i===2?'marco(4)':'marco(5)','outline'):''}${i===2?button('Marco riconferma','marco(4)','outline'):''}`,true)
}
rootEl.innerHTML='<div class="notice">Gari · Napoli</div>';busy4=true;sync4().finally(()=>{busy4=false;initialise6();if(dlg.open&&byId('title')?.textContent===T.profile)profile()})
