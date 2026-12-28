words.push(...`start|Da dove parti?|Where are you starting?|Startpunkt|¿Desde dónde sales?|Point de départ
fare|Costo indicativo del taxi|Estimated taxi fare|Geschätzter Taxipreis|Precio aproximado del taxi|Estimation du prix du taxi
transport|Mezzi pubblici|Public transport|ÖPNV|Transporte público|Transports publics
gps|Usa la mia posizione|Use my location|Standort verwenden|Usar mi ubicación|Utiliser ma position
route|Mostra percorso|Show route|Route anzeigen|Ver ruta|Voir le trajet
sharing|Solo quando richiedi il percorso, Photon e OSRM possono ricevere la partenza. Google la riceve se apri le indicazioni. Gari non la salva.|When you request directions, Photon and OSRM may receive the starting point. Google receives it if you open directions. Gari does not store it.|Bei einer Routenanfrage können Photon und OSRM den Startpunkt erhalten. Google erhält ihn beim Öffnen der Route. Gari speichert ihn nicht.|Photon y OSRM pueden recibir el origen al calcular la ruta. Google lo recibe si abres las indicaciones. Gari no lo guarda.|Photon et OSRM peuvent recevoir votre point de départ lors du calcul. Google le reçoit si vous ouvrez l’itinéraire. Gari ne le conserve pas.
station|Da Garibaldi, metro L1 fino a Rione Alto (circa 28 min), poi circa 5 min a piedi. Attese escluse. Corsa singola L1|From Garibaldi, Line 1 to Rione Alto (about 28 min), then about 5 min on foot. Waiting time excluded. Single L1 fare|Taxi · costo indicativo|Taxi · estimated fare|Taxi · geschätzter Fahrpreis|Taxi · precio aproximado|Taxi · prix indicatif
late|Notte o festivo|Night or public holiday|Nacht oder Feiertag|Noche o festivo|Nuit ou jour férié
calc|Stima per corsa urbana, senza traffico, attese, pedaggi o supplementi. Fa fede il tassametro.|Estimated city fare excluding traffic delays, waiting, tolls and extras. The meter determines the fare.|Richtwert für eine Stadtfahrt ohne Stau, Wartezeit, Maut und Zuschläge. Es gilt der Taxameterpreis.|Estimación urbana sin tráfico, esperas, peajes ni suplementos. Se aplica el taxímetro.|Estimation pour un trajet urbain hors circulation, attente, péages et suppléments. Le compteur fait foi.
noRoute8|Percorso non disponibile. Controlla la partenza o apri Google Maps.|Route unavailable. Check the starting point or open Google Maps.|Keine Route gefunden. Prüfe den Startpunkt oder öffne Google Maps.|Ruta no disponible. Comprueba el origen o abre Google Maps.|Trajet indisponible. Vérifiez le départ ou ouvrez Google Maps.
transit8|Consulta il percorso e gli orari su Google Maps|Check the route and timetable on Google Maps|Route und Fahrplan auf Google Maps ansehen|Consulta ruta y horarios en Google Maps|Voir le trajet et les horaires sur Google Maps
oops|Posizione non disponibile. Inserisci un indirizzo.|Location unavailable. Enter an address.|Ort unbekannt. Adresse eingeben.|Ubicación no disponible. Escribe la dirección.|Position indisponible. Saisissez une adresse.
openapp|Apri nel navigatore|Open navigation app|Navigation öffnen|Abrir navegador|Ouvrir la navigation`.split('\n').map(a=>a.split('|')))
const pin='40.8627828,14.216701',embed='https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3017.4142330141385!2d14.216701!3d40.8627828!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x133b08961c936e95%3A0xc1417ad704a376!2sGari%20Sushi%20-%20Japanese%20Neapolitan%20Fusion%20Restaurant!5e0!3m2!1sit!2sit!4v1798296846472!5m2!1sit!2sit'
const byId=id=>document.getElementById(id)
function directions(){return `<section class="section visit" id="directions"><div><small>Rione Alto · Napoli</small><h2>${T.find}</h2><p>Via Gabriele Jannelli 550/552, 80131 Napoli<br>${T.days}<br><a href="tel:+3908119912033">081 1991 2033</a></p>
 <form id="trip" onsubmit="event.preventDefault();route()"><label for="origin">${T.start}</label><input required maxlength="155" autocomplete="off" id="origin" type="text" placeholder="Piazza Garibaldi, Napoli" oninput="modeChange()"><button type="button" class="txt gps" onclick="locate()">${T.gps}</button><div class="flex"><label><input type="radio" name="road" value="r" onchange="modeChange()">${T.transport}</label><label><input type="radio" name="road" value="d" checked onchange="modeChange()">Taxi</label></div>
 <p class="muted">${T.sharing} ${ext('https://www.openstreetmap.org/copyright','© OpenStreetMap')} · ${ext('https://www.geoapify.com/','Geoapify')} ${L('(se attivo)','(if enabled)','(falls aktiv)','(si se activa)','(si activé)')}</p><button class="btn">${T.route}</button><p id="msg" role="status"></p></form>
 <div id="metro" hidden><p>${T.station} <b>1,50 €</b> · ${ext('https://www2.anm.it/images/stories/tabella_principali_tariffe_maggio_24.pdf','ANM')}</p></div>
 <div hidden id="taxi"><h3>${T.fare}</h3><label><input id="dark" type="checkbox" onchange="meter()">${T.late}</label>
 <output id="fare"></output><p class="muted">${T.calc} ${ext('https://static-www.comune.napoli.it/wp-content/uploads/2025/05/Tariffario_Taxi.pdf','Comune di Napoli')}</p></div>
 </div><div>${embedMap()}<div class="flex"><b>${T.openapp}</b><a class="txt" id="gmap" target="_blank" rel="noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=${pin}&travelmode=driving">Google Maps</a>${ext('https://www.waze.com/ul?ll='+pin+'&navigate=yes','Waze')}</div></div></section>`}
let road8=null,routeId8=0
function taxi8(metres,late){return Math.max(5,(late?7.50:4)+.05*Math.floor(metres/42))}
function meter(){
 if(!road8)return
 if(road8.high!=null){
  const late=byId('dark').checked
  byId('fare').textContent='≈ '+Math.floor(taxi8(road8.low,late))+' – '+Math.ceil(taxi8(road8.high,late))+' €'
  return
 }
 const cost=taxi8(road8.metres,byId('dark').checked)
 byId('fare').textContent='≈ '+new Intl.NumberFormat(lang,{style:'currency',currency:'EUR'}).format(cost)
}
function modeChange(){
 routeId8++
 road8=null
 byId('taxi').hidden=true;byId('metro').hidden=true;byId('msg').textContent=''
 const car=byId('trip').elements.road.value==='d'
 const a=byId('origin').value.trim()
 byId('gmap').href='https://www.google.com/maps/dir/?api=1&destination='+pin+'&travelmode='+(car?'driving':'transit')+(a?'&origin='+encodeURIComponent(a):'')
}
function locate(){
 const a=byId('origin'),el=byId('msg'),fail=()=>el.textContent=T.oops
 el.textContent='…'
 if(!navigator.geolocation)return fail()
 navigator.geolocation.getCurrentPosition(p=>{a.value=p.coords.latitude.toFixed(5)+','+p.coords.longitude.toFixed(5);route()},fail,{timeout:8000})
}
async function route(){
 modeChange()
 const origin=byId('origin').value.trim(),id=routeId8,car=byId('trip').elements.road.value==='d',msg=byId('msg')
 if(!origin)return
 const linked=byId('gmap').href
 if(permissions.maps)byId('place').src='https://maps.google.com/maps?output=embed&hl='+lang+'&saddr='+encodeURIComponent(origin)+'&daddr='+pin+'&dirflg='+(car?'d':'r')
 if(!car){
  byId('metro').hidden=!/garibaldi|napoli centrale/i.test(origin)
  msg.innerHTML=ext(linked,T.transit8+' ↗');return
 }
 msg.textContent='…'
 try{
  const data=await api6('/api/route',{origin})
  if(id!==routeId8||!msg.isConnected)return
  road8=data
  if(data.partial)data.label+=' ('+L('civico non trovato','house number not found','Hausnummer nicht gefunden','número no localizado','numéro introuvable')+')'
  if(data.straight!=null){
   msg.textContent=data.label+' · '+data.straight.toLocaleString(lang,{maximumFractionDigits:1})+' km '+L('in linea d’aria. Percorso stradale non disponibile.','straight line. Road route unavailable.','Luftlinie. Straßenroute nicht verfügbar.','en línea recta. Ruta no disponible.','à vol d’oiseau. Itinéraire indisponible.')
   if(data.high!=null){
    msg.textContent+=' '+L('Stima orientativa, senza traffico','Rough estimate without traffic','Grobe Schätzung ohne Verkehr','Estimación sin tráfico','Estimation hors circulation')+' · '+Math.max(1,Math.floor(data.low/500))+'–'+Math.max(2,Math.ceil(data.high/250))+' min'
    byId('taxi').hidden=false;meter()
   }
   return
  }
  msg.textContent=data.label+' · '+(data.metres/1000).toLocaleString(lang,{maximumFractionDigits:1})+' km · ≈ '+Math.ceil(data.seconds/60)+' min'
  byId('taxi').hidden=data.metres>35000
  meter()
 }catch(error){if(id===routeId8)msg.textContent=error.status===429?L('Troppe richieste. Riprova tra poco.','Try again shortly.','Bitte später erneut versuchen.','Vuelve a intentarlo en breve.','Réessayez dans un instant.'):L('Prova con via, numero e comune, oppure usa la posizione.','Try the street, house number and town or use your location.','Straße, Hausnummer und Ort oder Standort verwenden.','Prueba con calle, número y ciudad o usa tu ubicación.','Essayez rue, numéro et ville ou utilisez votre position.')}
}
