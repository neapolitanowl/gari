let loadDesk10=0
const sections10=[
 ['day','Calendario',month7,'M4 5h16v15H4z M4 10h16 M8 3v4 M16 3v4'],
 ['all','Prenotazioni',list7,'M6 4h13v17H5V4z M9 3h6v4H9z M8 12h8 M8 16h6'],
 ['menu','Lavagna e prezzi',menu8,'M3 4h18v13H3z M7 21l2-4 M17 21l-2-4 M7 8h10 M7 12h6'],
 ['cellar','Cantina',cellarPanel9,'M6 3h12l1 6a7 7 0 0 1-14 0z M5 9h14 M12 16v5 M8 21h8'],
 ['publish','Foto della lavagna',imports9,'M3 6h5l2-3h4l2 3h5v14H3z M12 9a4 4 0 1 0 .01 0'],
 ['events','Offerte ed eventi',eventsPanel11,'M3 5h18v15H3z M7 2v6 M17 2v6 M3 10h18 M9 15h6 M12 12v6'],
 ['users','Ospiti',()=>directory7(sala7.users.filter(u=>!["visitor","demo"].includes(u.provider)).length),'M9 4a4 4 0 1 0 .01 0 M2 21v-2a7 6 0 0 1 14 0v2 M16 5a4 4 0 0 1 0 7 M18 15q4 2 4 6'],
 ['report','Andamento',charts7,'M3 4v16h18 M7 15l4-5 4 2 6-7'],
 ['stats','Statistiche del sito',()=>'<div id="stats10" role="region" aria-label="Statistiche">Caricamento…</div>','M4 20V9h3v11z M11 20V3h3v17z M18 20v-7h3v7z'],
 ['reviews','Recensioni e articoli',reviewPanel11,'M3 4h18v13H9l-5 4V4 M7 9h10 M7 13h7'],
 ['closed','Chiusure',closures11,'M4 5h16v15H4z M4 10h16 M8 3v4 M16 3v4 M9 13l6 5 M15 13l-6 5'],
 ['setup','Servizi',servicesPanel11,'M3 6h7m4 0h7 M3 12h11m4 0h3 M3 18h3m4 0h11 M10 4h4v4h-4z M14 10h4v4h-4z M6 16h4v4H6z'],
 ['status','Stato del sito',health11,'M4 4h16v16H4z M5 12h4l2-5 3 10 2-5h3']
]
function onDesk10(){return /^#sala(?:\/|$)/.test(location.hash)}
function readSection10(){return sections10.find(x=>x[0]===location.hash.split('/')[1])?.[0]||'day'}
function goDesk10(id){
 if(!state4.staff)return
 if(dlg.open)dlg.close()
 const hash='#sala/'+id
 if(location.hash===hash){section7=id;return dashboard7()}
 location.hash=hash
}
function paint7(){
 if(!state4.staff||!sala7||!onDesk10())return
 if(dlg.open)dlg.close()
 const section=sections10.find(([id])=>id===section7)||sections10[0]
 const path='#sala/'+section7
 if(location.hash!==path)history.replaceState(null,'',path)
 const active=sala7.visits.filter(v=>v.day>=sala7.today&&open7(v))
 const metrics=[['Da verificare','pending'],['Confermate','done'],['Coperti confermati','covers'],['In lista','waiting']]
 const flags=sala7.visits.filter(v=>v.checkNetwork)
 const links=sections10.map(([id,label,,icon])=>`<a href="#sala/${id}" ${id===section7?'aria-current="page"':''}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icon}"/></svg>${label}</a>`).join('')
 rootEl.innerHTML=`<div class="desk7" lang="it"><div class="staffTop10"><a href="#home" aria-label="Torna al sito"><img src="mark.png" alt="Gari"></a><div><a href="#home">Vedi sito</a>${button('Esci','logout6()','exit10')}</div></div>
 <div class="layout10"><aside><h1>La sala di Nello</h1><nav aria-label="Sezioni della sala">${links}</nav>
 <label>Sezione<select onchange="goDesk10(this.value)">${sections10.map(([id,label])=>`<option value="${id}" ${id===section7?'selected':''}>${label}</option>`).join('')}</select></label></aside>
 <main><div class="bar"><div><small>${it7(sala7.today,{weekday:'long',day:'numeric',month:'long'})}${state4.live?'':' · Prova'}</small><h2>${section[1]}</h2></div>${button('Aggiorna','dashboard7()','mini7')}</div>
 ${['day','all'].includes(section7)?`<div class="metrics7">${metrics.map(([label,k])=>`<button onclick="byStatus10('${k}')" type="button"><strong>${k==='covers'?covers7(active.filter(v=>v.status==='done')):active.filter(v=>v.status===k).length}</strong>${label}</button>`).join('')}</div>`:''}
 ${sala7.limited?'<p>Vista limitata a 2.000 profili recenti e 5.000 prenotazioni.</p>':''}
 ${alert7?`<div class="feedback10" role="status">${escapeText(alert7)}</div>`:''}
 ${flags.length&&['day','all','users'].includes(section7)?`<details class="flag10"><summary>Verifica consigliata · ${flags.length} richieste dalla stessa rete o da reti ricorrenti</summary><p>Più nomi in 24 ore. Wi-Fi condiviso e operatori mobili possono dare lo stesso risultato. Richiama prima di decidere.</p>${flags.slice(0,30).map(v=>`<button class="mini7" onclick="inspect10(${sala7.users.findIndex(u=>u.account===v.guest)})">${escapeText(sala7.users.find(u=>u.account===v.guest)?.name)} · ${v.day} · ${v.slot}</button>`).join('')}</details>`:''}
 ${['day','all'].includes(section7)?manual8():''}${section[2]()}</main></div></div>`
 alert7=''
 if(section7==='stats')loadReport10()
}
function inspect10(i){
 section7='users';paint7()
 const row=byId('guest11-'+i)
 if(row){row.open=true;row.closest('.group11').open=true;row.scrollIntoView({block:'start'})}
}
function byStatus10(status){
 section7='all';paint7()
 const filter=document.querySelector('.filter10 select')
 filter.value=status==='covers'?'done':status
 byId('rows7').innerHTML=sala7.visits.filter(v=>v.day>=sala7.today&&v.status===filter.value).sort((a,b)=>a.day.localeCompare(b.day)).map(booking7).join('')||'<p>Nessuna prenotazione.</p>'
 filter.scrollIntoView({block:'center'})
}


// Anonymous document visit. No tracking key survives a reload or a change of consent.
let session10=null
function track10(){
 if(!enabled11('stats')||!permissions.stats||!state4.pilot||state4.staff||onDesk10()||!globalThis.crypto?.randomUUID){session10=null;return}
 const route=location.hash.slice(1)
 const entry=['lavagna','ritorni','gallery','directions','voices','chi-siamo'].includes(route)?route:'home'
 if(!session10)session10={...context8(),id:crypto.randomUUID(),entry,lang,consent:true,hits:0,ms:0,start:null}
 if(session10.current===entry)return
 session10.current=entry
 session10.hits=Math.min(500,session10.hits+1)
 ping10()
}
function ping10(stop=false){
 const v=session10
 if(!v||!enabled11("stats")||!permissions.stats||state4.staff)return
 const now=performance.now()
 if(v.start!=null)v.ms+=Math.min(65000,now-v.start)
 v.start=stop||document.hidden?null:now
 const {id,entry,lang,consent,hits,source,screen}=v
 const seconds=Math.min(14400,Math.floor(v.ms/1000))
 if(v.sent===hits+'/'+seconds)return
 v.sent=hits+'/'+seconds
 fetch('/api/traffic',{method:'POST',headers:{'content-type':'application/json','x-gari':'demo'},keepalive:true,body:JSON.stringify({id,entry,lang,consent,hits,source,screen,seconds})}).catch(()=>{})
}
if(typeof document.addEventListener==='function'){
 document.addEventListener('visibilitychange',()=>ping10())
 addEventListener('pagehide',()=>ping10(true))
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 setInterval(()=>{if(!document.hidden)ping10()},45000)
}
let range10=7,group10='region',metric10='sessions',date10='',reportId10=0
const dim10={region:'Regione',country:'Paese',source:'Provenienza',screen:'Schermo',browser:'Browser',platform:'Sistema operativo',lang:'Lingua',entry:'Pagina di ingresso'}
const measures10={sessions:'Visite',views:'Pagine viste',duration:'Tempo medio',total:'Tempo totale'}
function format10(v){
 return ['total','duration'].includes(metric10)?Math.floor(v/60)+'m '+String(v%60).padStart(2,'0')+'s':String(v)
}
async function loadReport10(){
 const el=byId('stats10'),ticket=++reportId10
 try{
  const [data,status]=await Promise.all([api6('/api/insights?days='+range10+'&group='+group10+'&date='+date10),api6('/trial/status')])
  if(ticket!==reportId10||!el.isConnected)return
  const days=Array.from({length:range10},(_,i)=>plus7(data.today,i+1-range10))
  const points=days.map(day=>data.daily.find(r=>r.day===day)||{day})
  const sum=k=>points.reduce((n,p)=>n+(p[k]||0),0)
  const peak=Math.max(0,...points.map(p=>p[metric10]||0))
  const max=Math.max(1,...data.segments.map(p=>p[metric10]||0))
  const labels={direct:'Diretto',search:'Motori di ricerca',other:'Altro',self:'Sito',social:'Social',small:'Piccolo',medium:'Medio',large:'Grande',XX:'Sconosciuto'}
  el.innerHTML=`<div class="toolbar7">${[1,7,30].map(d=>`<button class="mini7" aria-pressed="${range10===d}" onclick="range10=${d};date10='';loadReport10()">${d===1?'Oggi':d+' giorni'}</button>`).join('')}</div>
  <div class="metrics7">${Object.entries(measures10).map(([k,label])=>{
   const n=k==='duration'?Math.round(sum('total')/Math.max(1,sum('sessions'))):sum(k)
   return `<button aria-pressed="${metric10===k}" onclick="metric10='${k}';loadReport10()"><strong>${['duration','total'].includes(k)?Math.floor(n/60)+'m '+n%60+'s':n}</strong>${label}</button>`
  }).join('')}</div>
  <section class="chart10"><h3>${measures10[metric10]} per giorno</h3><div class="bars10">
  ${points.map((p,i)=>`<button aria-label="${p.day} · ${format10(p[metric10]||0)}" aria-pressed="${date10===p.day}" title="${p.day} · ${format10(p[metric10]||0)}" onclick="date10=date10==='${p.day}'?'':'${p.day}';loadReport10()"><i style="height:${Math.round(132*(p[metric10]||0)/Math.max(peak,1))+2}px"></i><span>${range10<=7||i%5===0?p.day.slice(-2):' '}</span></button>`).join('')}</div>
  <div class="bar"><span>${it7(days[0],{day:'numeric',month:'short'})} – ${it7(data.today,{day:'numeric',month:'short'})}</span><b>Picco · ${format10(peak)}</b></div>
  <p>${date10?it7(date10,{day:'numeric',month:'long'})+' · '+format10(points.find(p=>p.day===date10)?.[metric10]||0)+' '+button('Tutto il periodo',"date10='';loadReport10()",'mini7'):'Tocca un giorno per vedere i dettagli.'}</p>
  <label>Dettaglio per<select class="field4" onchange="group10=this.value;loadReport10()">${Object.entries(dim10).map(([k,v])=>`<option value="${k}" ${group10===k?'selected':''}>${v}</option>`).join('')}</select></label>
  ${data.segments.map(p=>`<div class="bar"><span>${escapeText(Object.hasOwn(labels,p.label)?labels[p.label]:p.label)}</span><b>${format10(p[metric10])}</b></div><meter value="${p[metric10]}" max="${max}"></meter>`).join('')||'<p>Nessuna visita con consenso nel periodo.</p>'}
  </section><p class="muted">Conta solo chi accetta le statistiche. Ogni caricamento è una visita. Il tempo misura la pagina visibile. La zona è indicativa. Oggi e gli ultimi 30 giorni seguono l’ora di Napoli.</p>
  <h3>Accessi e richieste dal sito</h3><p>Ultimi 30 giorni · solo con consenso</p>
  ${bars7([['Accessi','signin'],['Richieste','booking']].map(([label,k])=>[label,status.counts.filter(c=>c.event===k&&c.dimension==='country').reduce((n,c)=>n+c.n,0)]))}
  <h3>Fonti e aggiornamenti</h3>${status.sources.map(s=>`<p>${escapeText(s.source)} · ${new Date(s.updated).toLocaleString('it-IT',{timeZone:'Europe/Rome'})}</p>`).join('')||'<p>Nessuna fonte aggiornata.</p>'}${button('Aggiorna le fonti','reload6()','mini7')}<p id="ref6" role="status"></p>`
 }catch{if(el?.isConnected)el.textContent='Statistiche non disponibili. Aggiorna la pagina.'}
}

function networkNotice10(){
 return L('Per individuare richieste ripetute, per 24 ore confrontiamo un codice di rete ricavato dall’IP, zona, browser, sistema, fascia di schermo e provenienza. La sala verifica i casi dubbi.','For 24 hours we compare an IP-derived network code, region, browser, system, screen size band and source for duplicate requests. Staff check possible matches.','Zur Prüfung mehrfacher Anfragen vergleichen wir 24 Stunden lang einen IP-basierten Netzwerkcode, Region, Browser, System, Bildschirmklasse und Herkunft. Das Team prüft Treffer.','Para detectar duplicados comparamos durante 24 horas un código de red basado en la IP, región, navegador, sistema, tamaño de pantalla y procedencia. El equipo revisa las coincidencias.','Pour repérer les doublons, nous comparons pendant 24 h un code dérivé de l’IP, la région, le navigateur, le système, la catégorie d’écran et la provenance. L’équipe vérifie les correspondances.')
}
function statsNotice10(){
 return L('Con il tuo consenso misuriamo visite, tempo sulla pagina, zona approssimativa, provenienza, lingua e tipo di dispositivo per 30 giorni.','With consent we measure visits, visible time, approximate region, source, language and device type for 30 days.','Mit Einwilligung messen wir Besuche, Sichtzeit, ungefähre Region, Herkunft, Sprache und Gerätetyp für 30 Tage.','Con permiso medimos visitas, tiempo visible, región aproximada, origen, idioma y tipo de dispositivo durante 30 días.','Avec accord, nous mesurons visites, temps visible, région approximative, provenance, langue et type d’appareil pendant 30 jours.')
}
function liveText10(){
 T.demo='Gari · Napoli'
 T.intro7=L('Puoi prenotare anche senza registrarti.','You can book without an account.','Du kannst auch ohne Konto reservieren.','Puedes reservar sin registrarte.','Réservez aussi sans compte.')
 T.send7=L('Invia richiesta','Request a table','Anfrage senden','Enviar solicitud','Envoyer la demande')
 T.waiting=T.waiting.split(' · ')[0]
 T.record8=T.record8.split('. ').slice(0,2).join('. ')+'.'
 T.shareHelp=T.shareHelp.split('. ')[0]+'.'
 T.saved=L('Preferenze salvate','Preferences saved','Auswahl gespeichert','Preferencias guardadas','Préférences enregistrées')
 if(!state4.broadcast)T.oldMenu=L('Salva i tuoi piatti preferiti.','Save your favourite dishes.','Speichere deine Lieblingsgerichte.','Guarda tus platos favoritos.','Enregistrez vos plats préférés.')
}
function liveAlert10(){
 if(!state4.broadcast)return '<p>'+L('Avvisi WhatsApp non disponibili.','WhatsApp alerts unavailable.','WhatsApp-Hinweise nicht verfügbar.','Avisos de WhatsApp no disponibles.','Alertes WhatsApp indisponibles.')+'</p>'
 if(!state4.verified?.phone)return '<p>'+L('Accedi con il cellulare verificato per gli avvisi WhatsApp.','Sign in with a verified phone for WhatsApp alerts.','Für WhatsApp mit bestätigter Nummer anmelden.','Accede con tu móvil verificado para recibir avisos.','Connectez-vous avec un numéro vérifié pour les alertes.')+'</p>'
 return `<label class="tick"><input name="dishAlerts" type="checkbox" ${prefs().dishAlerts?'checked':''}>${L('Avvisami su WhatsApp ogni volta che tornano questi piatti. Per disattivare rispondi STOP.','Send me a WhatsApp each time these dishes return. Reply STOP to opt out.','Bei jeder Rückkehr per WhatsApp informieren. Mit STOP abmelden.','Avísame por WhatsApp cada vez que vuelvan. Responde STOP para cancelar.','Prévenez-moi sur WhatsApp à chaque retour. Répondez STOP pour arrêter.')}</label>`
}
