async function refresh12(){
 if(busy4)return
 busy4=true
 try{
  const report=await api6('/trial/refresh',{})
  updates=await api6('/trial/content')
  alert7=Object.entries(report).map(([s,n])=>s+' · '+n).join(' / ')||'Nessuna fonte attiva.'
  await dashboard7()
 }catch{alert7='Aggiornamento non disponibile. Riprova tra qualche minuto.';paint7()}
 finally{busy4=false}
}
function choice12(r){
 return `<button type="button" aria-pressed="${r.show}" class="mini7" onclick="toggle12(this,'${r.id}')">${r.show?'Nascondi dal sito':'Mostra sul sito'}</button>`
}
async function toggle12(b,id){
 const visible=b.getAttribute('aria-pressed')!=='true'
 b.disabled=true
 try{
  await api6('/trial/choice',{id,visible})
  b.setAttribute('aria-pressed',String(visible));b.textContent=visible?'Nascondi dal sito':'Mostra sul sito'
  updates=await api6('/trial/content')
 }catch{alert('Controlla la connessione e aggiorna la pagina.')}
 finally{b.disabled=false}
}
async function inbox12(){
 const box=byId('inbox12')
 if(!box)return
 try{
  const data=await api6('/trial/inbox')
  if(!box.isConnected)return
  box.innerHTML=[...data.reviews,...data.press].map(r=>`<div class="candidate12"><div><small>${escapeText(r.where)} · ${escapeText(r.date)}</small>
  <p>${ext(safeURL(r.url),escapeText(r.title?.it||r.who))}</p>${escapeText(r.text.it)}</div>${choice12(r)}</div>`).join('')||'Nessuna proposta nuova.'
  byId('google12').innerHTML=data.google?button('Leggi le recensioni di Google Maps','google12()','mini7'):'<p class="muted">Per leggere le recensioni di Google Maps collega la scheda del locale.</p>'
 }catch{box.textContent='Fonti non disponibili. Puoi sempre aggiungere un ritaglio qui sotto.'}
}
async function google12(){
 const box=byId('google12')
 box.textContent='Cerco su Google Maps…'
 try{
  const data=await api6('/trial/google',{moderate:true,consent:true,lang:'it'})
  box.innerHTML='<h3>Google Maps</h3><p>Ordine di pertinenza. Le scelte si applicano alle recensioni che Google restituisce al momento della visita.</p>'+
  data.attributions.map(x=>escapeText(x.provider)).join(' · ')+data.reviews.map(r=>{
   const a=r.authorAttribution||{},url=safeURL(a.uri)||safeURL(r.googleMapsUri)||safeURL(data.url)
   return `<div class="candidate12"><div>${ext(url,escapeText(a.displayName||'Google Maps'))} · ${escapeText(r.rating)} ★<p>${escapeText(r.text?.text)}</p></div>${choice12(r)}</div>`
  }).join('')
 }catch{box.textContent='Google Maps non disponibile. Controlla il collegamento o riprova più tardi.'}
}
function story12(){
 const stories=[
 ['Un’osteria con la valigia','An osteria with a suitcase','Eine Osteria mit Reisekoffer','Una osteria con maleta','Une osteria qui voyage'],
 ['Se entrate da Gari e chiedete il solito, ci mettete in difficoltà. Il solito di quando? Nello ha fatto incontrare il Giappone e Napoli, poi a tavola si sono accomodati tutti gli altri. In cucina si porta dietro le persone che ha conosciuto e i sapori che gli sono rimasti in testa. Sulla lavagna di via Jannelli finiscono pure quelli.','Ask for “the usual” at Gari and you might hear “usual when?” Nello started by bringing Naples and Japan to the same table. Then everyone else pulled up a chair. His cooking draws on people he has met and flavours he still thinks about. They find their way onto the chalkboard on Via Jannelli.','„Wie immer“? Da würde man bei Gari wohl fragen, welches Mal gemeint ist. Nello brachte zuerst Neapel und Japan an einen Tisch. Dann rückten alle zusammen. Begegnungen und Aromen, die ihm im Gedächtnis geblieben sind, landen auf der Tafel in der Via Jannelli.','Si pides lo de siempre, en Gari habrá que preguntar de cuándo. Nello sentó a Japón y Nápoles a la misma mesa y luego hizo sitio para todos los demás. A la pizarra de Via Jannelli llegan los sabores y los recuerdos de la gente que ha conocido.','« Comme d’habitude » ? Chez Gari, il faut préciser de quand. Nello a réuni Naples et le Japon à la même table, puis chacun a tiré sa chaise. Les rencontres et les saveurs qui lui restent en tête se retrouvent sur l’ardoise de la via Jannelli.'],
 ['La mela, il polpo e un bel problema','An apple, an octopus and a dilemma','Ein Apfel, ein Oktopus und eine Frage','Una manzana, un pulpo y un dilema','Une pomme, un poulpe et un dilemme'],
 ['Nel maggio del 2019, per una cena con i sommelier di Napoli, la mozzarella furai ha trovato la mela annurca. Al polpo affumicato sono toccati frutti rossi, cannella e gin. Ora provate voi a scegliere il vino. Noi, per sicurezza, quella sera avevamo invitato i sommelier.','For a dinner with Naples’ sommeliers in May 2019, mozzarella furai met the local Annurca apple. Smoked octopus got red berries, cinnamon and gin. What wine would you pick? We played it safe and invited the sommeliers.','Im Mai 2019 traf Mozzarella Furai auf den heimischen Annurca-Apfel. Zum geräucherten Oktopus gab es rote Beeren, Zimt und Gin. Welcher Wein dazu passt? Sicherheitshalber hatten wir die Sommeliers von Neapel eingeladen.','En mayo de 2019 la mozzarella furai conoció a la manzana annurca. Al pulpo ahumado le tocaron frutos rojos, canela y ginebra. ¿Qué vino pondrías? Por si acaso invitamos a los sumilleres de Nápoles.','En mai 2019, la mozzarella furai a rencontré la pomme annurca. Pour le poulpe fumé, fruits rouges, cannelle et gin. Quel vin servir ? Par précaution, on avait invité les sommeliers de Naples.'],
 ['Gli auguri si fanno a tavola','A name day at the table','Namenstag bei Tisch','El santo se celebra en la mesa','Une fête à table'],
 ['C’è chi aspetta San Valentino e chi festeggia l’onomastico. Jun, che scrive in giapponese di Napoli, ha portato qui sua moglie per il suo. Tra i piatti raccontati c’è una pasta in stile udon con pecorino, gamberi e nori. Una sera normale, insomma. Almeno da queste parti.','Some wait for Valentine’s Day. Jun, who writes about Naples in Japanese, brought his wife here for her name day. His story features udon-style pasta with pecorino, prawns and nori. An ordinary evening, at least around here.','Manche warten auf den Valentinstag. Jun schreibt auf Japanisch über Neapel und kam zum Namenstag seiner Frau mit ihr zu uns. Er erzählt von Nudeln nach Udon-Art mit Pecorino, Garnelen und Nori. Hier ein ganz normaler Abend.','Unos esperan a San Valentín. Jun, que escribe sobre Nápoles en japonés, vino con su mujer por el santo de ella. Contó que había pasta al estilo udon con pecorino, gambas y nori. Una noche cualquiera, al menos por aquí.','Certains attendent la Saint-Valentin. Jun, qui écrit sur Naples en japonais, a invité sa femme ici pour sa fête. Il raconte les pâtes façon udon au pecorino, aux crevettes et au nori. Une soirée ordinaire, du moins chez nous.']
 ]
 const links=[['https://gariosteriagiappoletana.eatbu.com/?lang=it','Gari'],['https://www.aiscampania.it/?p=13713','AIS Campania · 2019'],['https://napolissimi.com/gari/','Napolissimi · 2025']]
 return '<section class="stories12">'+links.map(([url,label],i)=>`<div><h3>${L(...stories[2*i])}</h3><p>${L(...stories[2*i+1])}</p>${ext(url,label+' ↗')}</div>`).join('')+'</section>'
}

function socialDrafts12(){
 if(!enabled11('social'))return ''
 return (updates.posts||[]).map((p,i)=>!/(offert|event|special|degustaz|fest|cen[ae]|promozion|aperitiv|serata)/i.test(p.text.it)||state4.board.events?.some(e=>e.source12===p.url)?'':`<div class="entry12"><p>${escapeText(p.where)} · ${escapeText(p.text.it.slice(0,140))}</p>${button('Prepara una serata da questo post','draftPost12('+i+')','mini7')}</div>`).join('')
}
function draftPost12(i){
 const p=updates.posts[i]
 if(!p)return
 const notes=p.text.it.replace(/#gariweb/gi,'').slice(0,600).trim()
 byId('compose11').innerHTML=eventForm11({title:notes.split(/[.!?|]/)[0].slice(0,72),notes})
 const f=byId('eventForm11')
 f.elements.date.value=''
 f.scrollIntoView({block:'start'});f.elements.date.focus()
}
