words.push(...`shareDinner|Condividi la prenotazione|Share booking|Reservierung teilen|Compartir reserva|Partager la réservation
shareHelp|Scegli l’app dal menu del telefono. Se non è disponibile, copia il testo o scarica la cartolina. La prova non conferma un tavolo reale.|Choose the app in your phone’s share sheet. Otherwise copy the text or save the card. There’s no real booking.|App am Handy auswählen oder Text kopieren bzw. Karte speichern. Keine echte Buchung.|Elige la app en el móvil o copia el texto o guarda la tarjeta. Reserva de prueba.|Choisissez l’appli sur le téléphone, copiez le texte ou enregistrez la carte. Réservation fictive.
copyIt|Copia invito|Copy invite|Einladung kopieren|Copiar invitación|Copier l’invitation
copied|Invito copiato|Copied|Kopiert|Copiado|Copié
selectIt|Seleziona e copia il testo sopra.|Select and copy the text above.|Text oben kopieren.|Copia el texto superior.|Copiez le texte ci-dessus.
card|Scarica cartolina|Save invitation card|Karte speichern|Guardar tarjeta|Enregistrer la carte
cookies|Privacy e cookie|Privacy and cookies|Datenschutz und Cookies|Privacidad y cookies|Confidentialité et cookies
note6|Usiamo solo le funzioni necessarie finché non scegli. Puoi attivare separatamente la mappa interattiva, le foto social e le statistiche. Puoi cambiare idea in fondo alla pagina.|Only essential features are on. Interactive maps, social photos and statistics are optional. Change your choice in the footer.|Nur notwendige Funktionen sind aktiv. Interaktive Karten, Social-Media-Fotos und Statistik sind optional. Im Fußbereich ändern.|Solo activamos lo necesario. Mapas, fotos sociales y estadísticas son opcionales. Puedes cambiarlo al pie de página.|Seul le nécessaire est actif. Cartes, photos sociales et statistiques sont facultatives. Modifiez votre choix en bas de page.
reject|Solo necessari|Necessary only|Nur notwendige|Solo necesarias|Nécessaires uniquement
agree|Accetta tutti|Accept all|Alle akzeptieren|Aceptar todo|Tout accepter
pref|Personalizza|Customise|Anpassen|Personalizar|Personnaliser
maps6|Google Maps · Mappa e percorsi|Google Maps · Maps and directions|Google Maps · Karte und Wege|Google Maps · Mapa y rutas|Google Maps · Carte et trajets
media6|Foto da Instagram e Facebook|Photos from Instagram and Facebook|Instagram- und Facebook-Fotos|Fotos de Instagram y Facebook|Photos Instagram et Facebook
stats6|Statistiche aggregate facoltative|Optional aggregate statistics|Optionale Gesamtstatistik|Estadísticas agregadas opcionales|Statistiques agrégées facultatives
load6|Attiva la mappa|Enable map|Karte aktivieren|Activar mapa|Activer la carte
access6|Accedi o registrati|Sign in or register|Anmelden oder registrieren|Entrar o registrarse|Connexion ou inscription
out6|Esci|Sign out|Abmelden|Salir|Déconnexion
setup6|La prova usa profili fittizi. I servizi grigi richiedono l’attivazione del gestore.|This trial uses test profiles. Grey options need provider configuration.|Testprofile. Graue Optionen müssen eingerichtet werden.|Perfiles de prueba. Las opciones grises requieren configuración.|Profils de test. Les options grisées nécessitent une configuration.
phone6|Cellulare|Mobile|Mobiltelefon|Móvil|Portable
send6|Invia codice|Send code|Code senden|Enviar código|Envoyer le code
verify6|Conferma codice|Verify code|Code prüfen|Verificar código|Vérifier le code
error6|Operazione non riuscita. Controlla i dati o riprova più tardi.|Could not complete. Check your details or retry later.|Bitte Daten prüfen oder später versuchen.|Comprueba los datos o inténtalo más tarde.|Vérifiez les informations ou réessayez plus tard.
done6|Accesso effettuato|Signed in|Angemeldet|Sesión iniciada|Connexion réussie
picked|Recensioni scelte · con fonte|Selected guest reviews · with sources|Ausgewählte Bewertungen · mit Quellen|Reseñas seleccionadas · con fuentes|Avis choisis · avec sources`.split('\n').map(s=>s.split('|')))
const emptyPerm=()=>({maps:false,media:false,stats:false})
let permissions=emptyPerm(),decided=false
try{
 const saved=JSON.parse(localStorage.getItem('gari-choice-2'))
 if(saved&&saved.until>Date.now()){for(const k of Object.keys(permissions))permissions[k]=saved[k]===true;decided=true}
}catch{}
function banner(){
 return decided?'':`<aside class="consent" aria-label="${T.cookies}"><div><strong>${T.cookies}</strong><p>${T.note6} ${statsNotice10()}</p></div><div class="choices">${button(T.reject,'chooseAll(false)','outline')}${button(T.pref,'privacyMenu()','txt')}${button(T.agree,'chooseAll(true)','outline')}</div></aside>`
}
function chooseAll(b){choose({maps:b,media:b,stats:b})}
function choose(v){
 permissions=v;decided=true
 try{localStorage.setItem('gari-choice-2',JSON.stringify({...v,until:Date.now()+184*864e5}))}catch{}
 if(dlg.open)dlg.close()
 render();track10()
}
function privacyMenu(){
 const explanation=state4.live?ext(safeURL(state4.privacy),T.cookies):L(
 'Questo sito di prova salva la scelta per 184 giorni sul dispositivo. Usiamo cookie tecnici per accessi e richieste di prova. La sala vede nome, richieste e recapiti indicati o verificati. Usa dati fittizi. Google e Meta ricevono dati di connessione, incluso l’indirizzo IP, se attivi i contenuti. La posizione si usa solo su richiesta. Con il tuo consenso misuriamo accessi e prenotazioni per Paese, tipo di browser, sistema, fascia dello schermo e provenienza. I conteggi durano al massimo 30 giorni. Nessun profilo del dispositivo. I collegamenti esterni si aprono solo al tocco.',
 'This pilot remembers your choice on this device for 184 days. Login and trial requests use essential session cookies. Staff can see your name, requests, and any supplied or verified contact details. Use test data. Enabling embeds shares connection data, including IP, with Google or Meta. Location is requested only on demand. Optional sign-in and booking counts use country, browser family, OS, screen band and referral category for up to 30 days. No device profiles. External links open on tap.',
 'Auswahl lokal für 184 Tage. Technische Cookies für Anmeldung und Anfragen. Das Team sieht Namen, Anfragen und angegebene oder bestätigte Kontaktdaten. Nutze Testdaten. Bei Aktivierung erhalten Google oder Meta Verbindungsdaten samt IP. Standort auf Wunsch. Optionale Anmelde- und Buchungsstatistik nach Land, Browser, System, Bildschirmklasse und Herkunft für bis zu 30 Tage. Keine Geräteprofile.',
 'Tu elección se guarda 184 días en el dispositivo. Cookies técnicas para acceso y solicitudes. El personal ve el nombre, las solicitudes y los contactos facilitados o verificados. Usa datos de prueba. Al activar los contenidos, Google o Meta reciben datos de conexión e IP. Ubicación solo a petición. Estadísticas opcionales de acceso y reservas por país, navegador, sistema, pantalla y origen hasta 30 días. Sin perfiles del dispositivo.',
 'Choix enregistré 184 jours sur cet appareil. Cookies essentiels pour la connexion et les demandes. L’équipe voit ton nom, tes demandes et tes coordonnées déclarées ou vérifiées. Utilise des données fictives. Si activés, Google ou Meta reçoivent les données de connexion et l’IP. Localisation sur demande. Statistiques facultatives de connexion et de réservation par pays, navigateur, système, écran et provenance pendant 30 jours maximum. Aucun profil d’appareil.')
 show(T.cookies,`<p>${T.note6}</p><p class="muted">${explanation}</p><p class="muted">${networkNotice10()} ${statsNotice10()}</p><form id="consents" onsubmit="event.preventDefault();choose({maps:this.maps.checked,media:this.media.checked,stats:this.stats.checked})">${['maps','media','stats'].map(k=>`<label class="tick line"><input name="${k}" type="checkbox" ${permissions[k]?'checked':''}>${T[k+'6']}</label>`).join('')}<button class="btn">${T.save}</button></form>${button(T.reject,'chooseAll(false)','outline')}${button(T.agree,'chooseAll(true)','outline')}`)
}

function embedMap(){
 const credits=ext('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')+' · '+ext('https://project-osrm.org/','OSRM')
 const base=state4.staticMap?'/api/map':'rione.svg'
 return permissions.maps?`<iframe id="place" loading="lazy" title="Gari · Google Maps" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="${embed}"></iframe><p class="muted">${credits}</p>`:`<div class="local8"><img id="place" loading="lazy" src="${base}" onerror="this.onerror=null;this.src='rione.svg'" alt="Gari · Via Gabriele Jannelli 550/552, Rione Alto, Napoli"><p class="muted">${credits}</p>${button(T.load6+' · Google Maps',"choose({...permissions,maps:true});document.getElementById('place').scrollIntoView()",'outline')}</div>`
}
async function api6(path,payload){
 const r=await fetch(path,payload?{method:'POST',headers:{'Content-Type':'application/json','x-gari':'demo'},body:JSON.stringify(payload)}:{cache:'no-store'})
 if(!r.ok){const details=await r.json().catch(()=>({}));throw Object.assign(new Error(details.error||'unavailable'),{status:r.status})}
 return r.json()
}
function statsEvent(event){
 if(!enabled11('stats')||!permissions.stats||!state4.pilot)return
 let host='';try{host=new URL(document.referrer).hostname}catch{}
 const source=!host?'direct':host===location.hostname?'self':/(^|\.)(instagram|facebook|t|whatsapp)\.(com|co)$/.test(host)?'social':/(^|\.)(google|bing|duckduckgo)\./.test(host)?'search':'other'
 api6('/trial/stats',{event,consent:true,source,screen:innerWidth<600?'small':innerWidth<1100?'medium':'large',embeds:permissions.maps||permissions.media}).catch(()=>{})
}
async function otp(f,kind){
 const target=f.elements.target.value.trim();f.querySelector('button').disabled=true
 try{
 await api6('/auth/otp',{kind,target})
 show(T.verify6,`<form id="verifyForm"><input class="field4" required pattern="[0-9]{6,10}" inputmode="numeric" autocomplete="one-time-code" aria-label="${T.verify6}" name="code"><button class="btn">${T.verify6}</button><p id="loginStatus" role="alert"></p></form>`)
 byId('verifyForm').onsubmit=async e=>{e.preventDefault();try{await api6('/auth/verify',{kind,target,code:e.target.elements.code.value});history.replaceState(null,'','/#signed');location.reload()}catch{byId('loginStatus').textContent=T.error6}}
 }catch{byId('loginStatus').textContent=T.error6;f.querySelector('button').disabled=false}
}
addEventListener('storage',event=>{
 if(event.key==='gari-logout-10')location.replace('/')
 if(event.key==='gari-choice-2')location.reload()
})
async function logout6(){try{await api6('/auth/logout',{});try{localStorage.setItem('gari-logout-10',String(Date.now()))}catch{};sala7=null;rootEl.replaceChildren();if(dlg.open)dlg.close();location.replace('/')}catch{show(T.out6,T.error6)}}
async function initialise6(){
 if(state4.alias)guestName=state4.alias
 if(state4.pilot)api6('/trial/content').then(data=>{
  updates=data
  if(!dlg.open&&!onDesk10()&&!document.querySelector('input:focus,textarea:focus,select:focus')&&!byId('origin')?.value)render()
 }).catch(()=>{})
 if(state4.staff&&onDesk10()){render();section7=readSection10();await dashboard7();return}
 navigate()
 if(location.hash==='#signed'){history.replaceState(null,'','/');if(state4.signedIn)statsEvent('signin');if(!state4.staff&&!state4.signedIn){show(T.access6,T.error6);return}profile()}
 if(location.hash==='#auth-error'){history.replaceState(null,'','/');show(T.access6,T.error6)}
}
