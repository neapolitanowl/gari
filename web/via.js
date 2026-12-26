words.push(...`start|Da dove parti?|Where are you starting?|Startpunkt|¿Desde dónde sales?|Point de départ
transport|Mezzi pubblici|Public transport|ÖPNV|Transporte público|Transports publics
gps|Usa la mia posizione|Use my location|Standort verwenden|Usar mi ubicación|Utiliser ma position
route|Mostra percorso|Show route|Route anzeigen|Ver ruta|Voir le trajet
sharing|Quando calcoli il percorso, Google Maps riceve il punto di partenza. Gari non lo salva.|Google Maps receives your starting point when routing. Gari doesn’t store it.|Beim Routing erhält Google Maps den Startort. Gari speichert ihn nicht.|Google Maps recibe tu punto de partida al calcular la ruta. Gari no lo guarda.|Google Maps reçoit le point de départ pour l’itinéraire. Gari ne le conserve pas.
station|Da Garibaldi, metro L1 fino a Rione Alto (circa 28 min), poi circa 5 min a piedi. Attese escluse. Corsa singola L1|From Garibaldi, Line 1 to Rione Alto (about 28 min), then about 5 min on foot. Waiting time excluded. Single L1 fare|Von Garibaldi mit L1 bis Rione Alto (ca. 28 Min.), dann ca. 5 Min. zu Fuß. Ohne Wartezeit. Einzelfahrt L1|Desde Garibaldi, línea 1 a Rione Alto (unos 28 min) y 5 min a pie, sin esperas. Billete L1|Depuis Garibaldi, L1 jusqu’à Rione Alto (env. 28 min) puis 5 min à pied, hors attente. Ticket L1
fare|Stima del tassametro|Meter estimate|Taxirechner|Estimación del taxímetro|Estimation du compteur
km|Percorso in km|Road distance in km|Strecke in km|Ruta en km|Trajet en km
stop|Minuti di attesa|Waiting minutes|Wartezeit in Minuten|Minutos de espera|Minutes d’attente
late|Notte o festivo|Night or public holiday|Nacht oder Feiertag|Noche o festivo|Nuit ou jour férié
calc|Inserisci i km della mappa. Importo indicativo per corsa urbana, senza supplementi.|Enter road distance from the map. Approximate city fare before extras.|Kilometer aus der Karte eintragen. Ungefährer Stadtpreis ohne Zuschläge.|Introduce los km del mapa. Precio urbano aproximado sin suplementos.|Saisissez les km indiqués. Estimation urbaine hors suppléments.
oops|Posizione non disponibile. Inserisci un indirizzo.|Location unavailable. Enter an address.|Ort unbekannt. Adresse eingeben.|Ubicación no disponible. Escribe la dirección.|Position indisponible. Saisissez une adresse.
openapp|Apri nel navigatore|Open navigation app|Navigation öffnen|Abrir navegador|Ouvrir la navigation`.split('\n').map(a=>a.split('|')))
const pin='40.8627828,14.216701',embed='https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3017.4142330141385!2d14.216701!3d40.8627828!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x133b08961c936e95%3A0xc1417ad704a376!2sGari%20Sushi%20-%20Japanese%20Neapolitan%20Fusion%20Restaurant!5e0!3m2!1sit!2sit!4v1798296846472!5m2!1sit!2sit'
const byId=id=>document.getElementById(id)
function directions(){return `<section class="section visit" id="directions"><div><small>Rione Alto · Napoli</small><h2>${T.find}</h2><p>Via Gabriele Jannelli 550/552, 80131 Napoli<br>${T.days}<br><a href="tel:+3908119912033">081 1991 2033</a></p>
 <form id="trip" onsubmit="event.preventDefault();route()"><label for="origin">${T.start}</label><input required maxlength="155" autocomplete="off" id="origin" type="text" placeholder="Piazza Garibaldi, Napoli"><button type="button" class="txt gps" onclick="locate()">${T.gps}</button><div class="flex"><label><input type="radio" name="road" value="r" checked onchange="modeChange()">${T.transport}</label><label><input type="radio" name="road" value="d" onchange="modeChange()">Taxi</label></div>
 <p class="muted">${T.sharing}</p><button class="btn">${T.route}</button><p id="msg" role="status"></p></form>
 <div id="metro"><p>${T.station} <b>1,50 €</b> · ${ext('https://www2.anm.it/images/stories/tabella_principali_tariffe_maggio_24.pdf','ANM')}</p></div>
 <div hidden id="taxi"><h3>${T.fare}</h3><div class="flex"><label>${T.km} <input type="number" id="km" step=".1" min="0" max="40" value="5" oninput="meter()"></label><label>${T.stop} <input type="number" id="minutes" min="0" max="90" value="5" oninput="meter()"></label></div><label><input id="dark" type="checkbox" onchange="meter()">${T.late}</label><output id="fare">≈ 12,10 €</output><p class="muted">${T.calc} ${ext('https://static-www.comune.napoli.it/wp-content/uploads/2025/05/Tariffario_Taxi_2024.pdf','Comune di Napoli')}</p></div>
 </div><div>${embedMap()}<div class="flex"><b>${T.openapp}</b><a class="txt" id="gmap" target="_blank" rel="noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=${pin}&travelmode=transit">Google Maps</a>${ext('https://www.waze.com/ul?ll='+pin+'&navigate=yes','Waze')}</div></div></section>`}
function meter(){let k=byId('km'),m=byId('minutes');byId('fare').textContent=!k.value||!m.value||!k.validity.valid||!m.validity.valid?'—':'≈ '+new Intl.NumberFormat(lang,{style:'currency',currency:'EUR'}).format(Math.max(5,(byId('dark').checked?7.5:4)+.05*(Math.floor(k.value*1000/42)+Math.floor(m.value*60/7))))}
function modeChange(){const b=byId('trip').elements.road.value==='d';byId('taxi').hidden=!b;byId('metro').hidden=b;meter();if(permissions.maps)byId('place').src=embed;byId('gmap').href='https://www.google.com/maps/dir/?api=1&destination='+pin+'&travelmode='+(b?'driving':'transit')}
function locate(){if(!permissions.maps){privacyMenu();return}const a=byId('origin'),el=byId('msg'),fail=()=>el.textContent=T.oops;el.textContent='…';if(!navigator.geolocation)return fail();navigator.geolocation.getCurrentPosition(p=>{a.value=p.coords.latitude.toFixed(5)+','+p.coords.longitude.toFixed(5);el.textContent='';a.focus()},fail,{timeout:8000})}
function route(){
 if(!permissions.maps){privacyMenu();return}
 const a=encodeURIComponent(byId('origin').value.trim()),v=byId('trip').elements.road.value;if(!a)return
 byId('gmap').href=`https://www.google.com/maps/dir/?api=1&destination=${pin}&origin=${a}&travelmode=${v==='r'?'transit':'driving'}`
 byId('place').src=`https://maps.google.com/maps?output=embed&hl=${lang}&saddr=${a}&daddr=${pin}&dirflg=${v}`
 byId('place').scrollIntoView({block:'center'})
}

