words.push(...`birthday|Il tuo compleanno|Your birthday|Dein Geburtstag|Tu cumpleaños|Votre anniversaire
dates|Date importanti|Important dates|Wichtige Termine|Fechas importantes|Dates importantes
add|Aggiungi una data|Add a date|Datum hinzufügen|Añadir fecha|Ajouter une date
partner|Compleanno del partner|Partner’s birthday|Geburtstag des Partners|Cumpleaños de tu pareja|Anniversaire de votre partenaire
gf|Compleanno della tua ragazza|Your girlfriend’s birthday|Geburtstag deiner Freundin|Cumpleaños de tu novia|Anniversaire de votre copine
friend|Compleanno di un amico|Friend’s birthday|Geburtstag eines Freundes|Cumpleaños de un amigo|Anniversaire d’un ami
family|Compleanno in famiglia|Family birthday|Geburtstag in der Familie|Cumpleaños familiar|Anniversaire en famille
otherDate|Onomastico|Name day|Namenstag|Santo|Fête du prénom
xmas|Natale|Christmas|Weihnachten|Navidad|Noël
backIn|Ritorno a Napoli|Return to Naples|Rückkehr nach Neapel|Regreso a Nápoles|Retour à Naples
save|Salva|Save|Speichern|Guardar|Enregistrer
rm|Elimina|Remove|Entfernen|Eliminar|Supprimer
wish|Auguri WhatsApp il giorno stesso, anche senza prenotazione|WhatsApp greetings on the day, even without a booking|WhatsApp-Grüße am Tag selbst, auch ohne Reservierung|Felicitación por WhatsApp ese día, incluso sin reserva|Vœux WhatsApp le jour même, même sans réservation
invites|Inviti e offerte WhatsApp due giorni prima o al mio ritorno a Napoli|WhatsApp invitations and offers two days before or when I return to Naples|WhatsApp-Einladungen und Angebote zwei Tage vorher oder bei Rückkehr|Invitaciones y ofertas por WhatsApp dos días antes o al volver a Nápoles|Invitations et offres WhatsApp deux jours avant ou à mon retour à Naples
history|Proposte in base alle cene passate|Suggestions based on past visits|Vorschläge nach früheren Besuchen|Sugerencias según visitas anteriores|Suggestions selon mes visites
demoSave|Profilo di prova di Marco. Usa date fittizie. Le date e le prenotazioni di prova si salvano sul sito privato. Nessun messaggio inviato.|Marco’s demo profile. Use fictional dates. Sample dates and bookings are saved privately. No messages sent.|Marcos Testprofil. Nur fiktive Daten verwenden. Termine und Buchungen werden privat gespeichert. Kein Versand.|Perfil de prueba de Marco. Usa fechas ficticias. Fechas y reservas guardadas en privado. Sin envíos.|Profil de test de Marco. Dates fictives uniquement. Dates et réservations enregistrées en privé. Aucun envoi.
plan|Prossimi messaggi · Anteprima|Upcoming messages · Preview|Nachrichten · Vorschau|Mensajes · Vista previa|Messages · Aperçu
nosave|Salvataggio non riuscito. Riprova.|Could not save. Try again.|Speichern fehlgeschlagen. Erneut versuchen.|No se pudo guardar. Reinténtalo.|Échec de l’enregistrement. Réessayez.
pastDates|Prenotazioni e visite|Bookings and visits|Reservierungen und Besuche|Reservas y visitas|Réservations et visites
reset|Cancella i dati di prova|Clear demo data|Testdaten löschen|Borrar datos de prueba|Effacer les données de test
visited|A cena|Attended|Zu Gast|Asistió|Visite
cancelled|Annullato|Cancelled|Storniert|Cancelada|Annulée
missed|Assente|No-show|Nicht erschienen|No asistió|Absent
invalid|Scegli una data valida|Choose a valid date|Gültiges Datum wählen|Elige una fecha válida|Choisissez une date valide
dateHint|Giorno e mese. Solo il rientro richiede l’anno. Niente nomi o numeri di altre persone.|Day and month, plus year only for a return trip. No other person’s name or number.|Tag und Monat, Jahr nur für die Rückreise. Keine fremden Namen oder Nummern.|Día y mes, año solo para el regreso. Sin nombres ni números de terceros.|Jour et mois, année uniquement pour le retour. Aucun nom ni numéro de tiers.`.split('\n').map(a=>a.split('|')))
let guestName='Marco',guestDrafts={}
function guestPicker(staff){if(!state4.staff)return "";return `<label>${staff?'Profilo di prova':L('Profilo di prova','Demo guest','Testgast','Perfil de prueba','Profil test')}<select class="field4" onchange="chooseGuest(this.value,${staff})">${['Marco','Anna','Yuki'].map(g=>`<option ${g===guestName?'selected':''}>${g}</option>`).join('')}</select></label>`}
async function chooseGuest(g,staff){
 if(busy4)return
 busy4=true
 const prev=guestName
 guestDrafts[prev]={alerts,memories}
 guestName=g
 if(await sync4()){day=time='';alerts=guestDrafts[g]?.alerts||{};memories=guestDrafts[g]?.memories||[];render()}
 else guestName=prev
 busy4=false
 if(staff)owner();else profile()
}
let state4={prefs:null,queue:[],visits:[]},failed=false,busy4=false
async function sync4(cmd){
 try{
 const res=await fetch('/api/guest?demo='+guestName,cmd?{method:'POST',headers:{'content-type':'application/json','x-gari':'demo','x-gari-member':state4.signedIn?'yes':'no'},body:JSON.stringify(cmd)}:{cache:'no-store'})
 if(!res.ok)throw Error('save')
 state4=await res.json();failed=false;closed=new Set(state4.board?.closed||[])
 requests=state4.visits.filter(v=>['done','pending','waiting'].includes(v.status)&&v.day>=key(today)).map(v=>({...v,n:v.party,time:v.slot,wait:v.status==='waiting'}));return true
 }catch{failed=true;return false}
}
function prefs(){return state4.prefs||{dates:[],greetings:false,offers:false,regular:false,lang}}
function typeLabel(k){return k==='other'?T.otherDate:k==='return'?T.backIn:k==='saturday'?dt(new Date(2026,11,26),{weekday:'long'}):T[k]}
function message(q){
 const k=q.type,z=typeLabel(k)
 if(q.kind==='welcome'&&shut(parse(q.due)))return L('Uè, bentornati a Napoli! Oggi riposiamo. Intanto, che ne dite di scegliere la prossima cena da Gari?', 'Welcome back to Naples! We’re closed today. Pick another evening at Gari?', 'Willkommen zurück! Heute geschlossen. Ein anderer Abend bei Gari?', '¡Bienvenidos de vuelta! Hoy cerramos. ¿Otra noche en Gari?', 'Bon retour à Naples ! On est fermés aujourd’hui. À bientôt chez Gari ?')
 if(q.kind==='welcome')return L('Uè, bentornati a Napoli! Prima il caffè, poi ci vediamo a cena? Dai un’occhiata alla lavagna di Gari.','Welcome back to Naples! Espresso first, then dinner at Gari?','Willkommen zurück in Neapel! Erst Espresso, dann Abendessen bei Gari?','¡De vuelta en Nápoles! ¿Un café y luego cena en Gari?','De retour à Naples ! Un café puis un dîner chez Gari ?')
 if(q.kind==='regular')return L('Sabato, solito dilemma? A cucinare ci pensa Nello. Ti va un tavolo da Gari?','Saturday plans? Let Nello cook. Fancy a table?','Samstag schon was vor? Nello kocht!','¿Planes para el sábado? ¡Cocina Nello!','Samedi, on laisse Nello cuisiner ?')
 if(q.kind==='invite'){
 const event=parse(q.due);event.setDate(event.getDate()+2)
 if(shut(event))return L('Tra due giorni si festeggia! '+z+'. Quel giorno la cucina riposa. Che ne dici di festeggiare un po’ prima o un po’ dopo?','Two days to go! '+z+'. We’re closed that day. Celebrate a little earlier or later?',z+' in zwei Tagen! Da haben wir zu. Feiern wir davor oder danach?',z+' en dos días. Ese día cerramos. ¿Lo celebramos antes o después?',z+' dans deux jours ! On est fermés ce jour-là. On fête ça avant ou après ?')
 let joke={gf:'Tra due giorni è il compleanno della tua ragazza. Se ti chiede «Ti sei ricordato?», puoi dire di sì. Al tavolo per due ci pensiamo noi?',anni:'Fra due giorni è il vostro anniversario. Le farfalle nello stomaco vanno pure sfamate. Vi teniamo un tavolo?',birthday:'Tra due giorni compi gli anni. A contare le candeline ci pensi tu, a riempire i piatti ci pensa Nello. Prenotiamo?'}
 return L(joke[k]||'Tra due giorni si festeggia! '+z+'. Tu porta la compagnia, Nello mette i ravioli. Che dici, prenotiamo?',z+' in two days! Bring your favourite people. Nello will handle the dumplings. Book a table?',z+' in zwei Tagen! Nello macht die Ravioli. Tisch reservieren?',z+' en dos días. Nello pone los raviolis. ¿Reservamos?',z+' dans deux jours ! Nello prépare les raviolis. On réserve ?')}
 const it={year:'Buon anno! Dodici mesi, un sacco di cene e nemmeno un buon proposito di troppo. Un abbraccio da Gari!',august:'Buon Ferragosto da Gari! Oggi anche le bacchette vanno al mare.',degree:'Auguri per la laurea! Ora tocca al brindisi. Da Gari siamo tutti dottori in ravioli.',wedding:'Viva gli sposi! Un abbraccio dalla cucina di Gari.',family:'Oggi si festeggia in famiglia! Fate gli auguri anche da parte nostra. E tenete da parte una fetta di torta per Nello.',custom:'Oggi è un giorno speciale. Un abbraccio da Nello e da tutta la squadra di Gari!',birthday:'Buon compleanno! Oggi le candeline le contiamo in giapponese, così nessuno capisce quanti anni hai. Un abbraccio da Gari!',gf:'Oggi è il compleanno della tua ragazza! Falle gli auguri anche da parte nostra. E lasciale l’ultimo raviolo.',anni:'Buon anniversario! Dopo tutto questo tempo vi dividete ancora il dolce? Vi abbracciamo, Nello e la squadra.',xmas:'Buon Natale da Gari! Fate i buoni. Se proprio non vi riesce, almeno mangiate bene!',other:'Buon onomastico! A Napoli ogni nome merita un brindisi. Oggi tocca a te!'}
 return L(it[k]||z+'! Tanti auguri da tutti noi. Oggi il dolce non si divide!',z+'! Warm wishes from Gari. Today you get the last dumpling!',z+'! Liebe Grüße von Gari. Heute gehört dir der letzte Raviolo!',z+' · ¡Felicidades de parte de Gari! Hoy te toca el último ravioli.',z+' · Tous nos vœux de la part de Gari ! Le dernier ravioli est pour vous.')
}
function previewQueue(){const rows=state4.queue.filter(q=>q.kind!=='regular'||!shut(new Date(+parse(q.due)+2*86400000)));return rows.length?`<h3>${T.plan}</h3>${rows.map(q=>`<div class="chat"><b>${dt(parse(q.due),{dateStyle:'medium'})} · WhatsApp</b><br>${message(q)}${q.kind==='greet'?'':'<br>STOP · '+T.remove}</div>`).join('')}`:''}
function timeText(e){return dt(parse(e.type==='return'?e.date:'2028-'+e.date),e.type==='return'?{dateStyle:'medium'}:{day:'numeric',month:'long'})}
function datesView(){
 const p=prefs()
 return `${guestPicker(false)}<p class="muted">${state4.signedIn?(state4.live?'':T.demo):T.demoSave.replace('Marco',guestName)}</p>${failed?`<div role="alert">${T.nosave}</div>`:''}
 ${dateRows(p)}
 <div class="optins">${[['greetings',T.wish],['offers',L('Inviti e offerte WhatsApp · Avvisami delle serate di Gari. Rispondi STOP per interrompere.','WhatsApp me about Gari offers and events. Reply STOP to opt out.','Angebote und Veranstaltungen per WhatsApp. STOP zum Abmelden.','Ofertas y eventos por WhatsApp. Responde STOP para cancelar.','Offres et événements sur WhatsApp. Répondez STOP pour arrêter.')],['regular',T.history],['share',T.share]].map(([k,label])=>`<label><input type="checkbox" ${p[k]?'checked':''} ${k==='regular'&&!p.offers||k==='offers'&&state4.live&&!p.offers&&(!state4.eventsReady||!state4.verified?.phone)?'disabled':''} onchange="setConsent('${k}',this.checked)">${label}</label>`).join('')}</div>
 ${state4.live&&!p.offers&&(!state4.eventsReady||!state4.verified?.phone)?liveAlertHelp11():''}
 <h3>${T.pastDates}</h3>${state4.visits.map((v,i)=>`<div class="line">${v.day} · ${v.slot} · ${v.party} · ${v.channel==='phone'?'☎':'Web'}<br>${requests.some(r=>r.day===v.day)?button(T[v.status],"result(requests.find(r=>r.day==='DAY'))".replace('DAY',v.day),'txt'):T[v.status]}</div>`).join('')}${button(T.table,'calendar()')}`
}
function dateFields(k='birthday'){return k==='return'?`<input type="date" class="field4" id="rt" min="${key(today)}" required>`:k==='xmas'?'<p>25 / 12</p>':`<div class="flex"><select required aria-label="DD" id="dd">${options('day',31)}</select><select required aria-label="MM" id="mm">${options('month',12)}</select></div>`}
function dateSelect(){const k=byId('type4').value;if(!!byId('rt')!==(k==='return'))byId('parts').innerHTML=dateFields(k)}
async function updatePreferences(p,eventOpt=false){
 if(busy4)return
 busy4=true
 const ok=await sync4({op:'prefs',eventOpt,prefs:{...p,lang}})
 busy4=false
 if(!ok||eventOpt&&state4.live&&!prefs().offers)return show(T.profile,T.nosave+button(T.back,'profile()'))
 profile()
}
function setConsent(k,v){updatePreferences({...prefs(),[k]:v},k==='offers'&&v)}
function eraseDate(i){updatePreferences({...prefs(),dates:prefs().dates.filter((e,j)=>i!==j)})}
async function record4(r,status,done){
 if(busy4)return;busy4=true
 let ok=await sync4({op:'visit',dining:r.dining,eventId:location.hash.startsWith('#evento/')?location.hash.slice(8):undefined,name:r.name,phone:r.phone,email:r.email,context:r.context,lang,day:r.day,slot:r.time||r.slot,party:r.n||r.party,channel:r.channel||'web',status})
 busy4=false;if(ok)done();else show(T.profile,`<p>${T.nosave}</p>`)
}
async function clear4(){if(await sync4({op:'reset'})){alerts={};memories=[];onMenu=false;day=time='';render()}profile()}
function customer(){return `<h3>Registro ospiti · ${guestName}</h3>${guestPicker(true)}<p class="muted">Solo dati di esempio. Il telefono e il sito usano la stessa scheda di prova. Segna la presenza dopo la cena.</p>
 <p>${state4.visits.filter(v=>v.status==='visited').length} cene · ${state4.visits.filter(v=>v.channel==='phone').length} dal telefono · ${state4.visits.filter(v=>v.channel==='web').length} dal sito</p>
 <form onsubmit="event.preventDefault();phone4()"><label>Giorno<input required type="date" id="phDay" value="${key(today)}"></label><label>Ora<select id="phSlot">${slots.map(s=>'<option>'+s+'</option>').join('')}</select>Ospiti<input id="phN" type="number" min="1" max="8" value="2" required></label><button class="outline">Registra da telefono</button><p role="alert" id="phError"></p></form>
 ${state4.visits.map((v,i)=>`<div class="line">${v.day} · ${v.slot} · ${v.party} · ${v.channel==='phone'?'Telefono':'Sito'}<br>${{visited:'Presente',missed:'Assente',cancelled:'Annullata',waiting:'Lista',pending:'Da richiamare',done:'Confermata'}[v.status]}${v.day<=key(today)&&['done','pending','visited','missed'].includes(v.status)?`<div class="flex">${button('Presente',"record4(state4.visits["+i+"],'visited',owner)",'txt')}${button('Assente',"record4(state4.visits["+i+"],'missed',owner)",'txt')}</div>`:''}</div>`).join('')}
 <p>${state4.queue.length} messaggi di prova in programma. Controlla disponibilità e consensi prima di qualsiasi invio.</p>`}
function phone4(){
 const d=byId('phDay').value
 if(state4.visits.some(v=>v.day===d&&v.status!=='cancelled')||shut(parse(d))){byId('phError').textContent='Data chiusa o già registrata per '+guestName+'.';return}
 record4({day:d,time:byId('phSlot').value,n:+byId('phN').value,channel:'phone'},'done',owner)
}
