const L=(...a)=>a[langs.indexOf(lang)]||a[0]
const controls=`gallery|Galleria|Gallery|Galerie|Galería|Galerie
voices|Cosa dicono di noi|What people say|Stimmen über uns|Qué dicen de nosotros|On parle de nous
quick|I piatti del giorno|Today’s highlights|Heute auf dem Tisch|Platos del día|Les plats du jour
whole|Leggi la lavagna|See the full menu|Ganze Karte ansehen|Ver la pizarra|Voir l’ardoise
photo|Foto del giorno|Photo of the day|Foto des Tages|Foto del día|Photo du jour
paper|Dalla stampa e dalle guide|Press and guides|Presse und Reiseführer|Prensa y guías|Presse et guides
people|Voci dai tavoli|What our guests say|Von unseren Gästen|Lo que cuentan los comensales|Paroles de convives
picked|Recensioni scelte · Estratti in italiano|Selected reviews · Italian excerpts|Ausgewählte Stimmen · Italienische Auszüge|Reseñas seleccionadas · Extractos en italiano|Avis choisis · Extraits en italien
shelf|Dall’archivio di Gari|From Gari’s archive|Aus Garis Archiv|Del archivo de Gari|Archives de Gari
submit|Proponi la tua foto|Suggest your photo|Foto vorschlagen|Propón tu foto|Proposer une photo
upload|Solo una prova sul tuo dispositivo. Usa uno scatto tuo, senza persone riconoscibili.|On-device preview only. Use your own photo with no identifiable people.|Nur lokale Vorschau. Dein eigenes Bild ohne erkennbare Personen.|Solo prueba local. Usa tu foto sin personas reconocibles.|Aperçu local uniquement. Utilisez votre photo sans personnes reconnaissables.
credit|Firma della foto|Photo credit|Bildnachweis|Crédito|Crédit photo
rights|Autorizzo Gari a mostrare il mio scatto in questa prova.|Allow Gari to display my photo in this demo.|Mein Foto darf in dieser Demo erscheinen.|Autorizo mostrar mi foto en esta prueba.|J’autorise ma photo dans cette démo.
staged|Proposta pronta per Nello. Nessun file inviato.|Ready for Nello’s review. No file sent.|Zur Prüfung bereit. Keine Datei gesendet.|Lista para Nello. Sin envío.|Prête pour Nello. Aucun fichier envoyé.
original|Fonte originale|Original source|Originalquelle|Fuente original|Source originale
find|Come raggiungerci|Getting here|Anfahrt|Cómo llegar|Itinéraire
mini|Mappa|Map|Karte|Mapa|Plan
prev|Precedente|Previous|Zurück|Anterior|Précédent
forward|Successiva|Next|Weiter|Siguiente|Suivant
social|Dal diario di Nello|Nello’s journal|Nellos Tagebuch|El diario de Nello|Le carnet de Nello
nowOpen|La domenica e il lunedì riposiamo|Closed on Sundays and Mondays|Sonntag und Montag Ruhetag|Cerramos domingos y lunes|Fermé le dimanche et le lundi
nello|Nello Laezza in osteria|Nello Laezza at Gari|Nello Laezza bei Gari|Nello Laezza en Gari|Nello Laezza chez Gari
pan|Dalla cucina|From the kitchen|Aus der Küche|De la cocina|En cuisine
room|In sala|Dining room|Im Gastraum|En la sala|En salle
cellar|La cantina|Wine cellar|Weinkeller|La bodega|La cave
goHome|Torna alla home|Back home|Zur Startseite|Volver al inicio|Retour à l’accueil`
words.push(...controls.split('\n').map(s=>s.split('|')))
const photos=[['p40','pan'],['extra12','pan'],['p41','nello'],['extra17','pan'],['p13','room'],['extra15','pan'],['extra18','pan'],['extra21','cellar'],['extra22','pan'],['extra14','pan'],['p11','pan'],['extra16','pan'],['extra35','pan'],['extra23','pan']]
const trip='https://www.tripadvisor.it/Restaurant_Review-g187785-d10558898-Reviews-Gari_Osteria_Giappoletana-Naples_Province_of_Naples_Campania.html',slurp='https://www.sluurpy.it/napoli/ristorante/126274/gari-sushi/recensioni'
const quotes=[
 ['Il personale è il massimo della cortesia e il proprietario (anche cuoco) è uno spasso!','Mara Nicolella','Sluurpy · 14/01/2022',slurp+'#:~:text=Mara%20Nicolella',2],
 ['Personalmente, il ramen migliore di Napoli.','Francesco S','Tripadvisor · 12/2026','https://www.tripadvisor.it/ShowUserReviews-g187785-d10558898-r1088314716-Gari_Osteria_Giappoletana-Naples_Province_of_Naples_Campania.html',0],
 ['Audacia, coraggio e rispetto dei sapori tradizionali.','Eduardo Maria N','Tripadvisor · 03/2026','https://www.tripadvisor.it/ShowUserReviews-g187785-d10558898-r1053609991-Gari_Osteria_Giappoletana-Naples_Province_of_Naples_Campania.html',1],
 ['Piatti che stupiscono!','Manuela Fato','Sluurpy · 07/08/2021',slurp+'#:~:text=Manuela%20Fato',8],
 ['Atmosfera, qualità, intimo, ricercato, mai banale.','BoardingPass243078','Tripadvisor · 04/2026','https://www.tripadvisor.it/ShowUserReviews-g187785-d10558898-r1055138669-Gari_Osteria_Giappoletana-Naples_Province_of_Naples_Campania.html',4]]
let currentQuote=0,visitorPhoto=null,photoApproved=false,featureIdx=0
function press(){return [
 ['Napolissimi','22.08.2025','https://napolissimi.com/gari/',L('Un onomastico al Rione Alto','A name day in Rione Alto','Ein Namenstag in Rione Alto','Un santo en Rione Alto','Une fête au Rione Alto'),L('Jun racconta la cena per l’onomastico della moglie. Su quella lavagna scritta a mano, tra pesce e miso, spunta una pasta in stile udon con pecorino, gamberi e nori.','Jun took his wife to Gari for her name day. The handwritten board offered udon-style pasta with prawns, pecorino and nori.','Jun feierte hier den Namenstag seiner Frau. Auf der Tafel standen Nudeln nach Udon-Art mit Garnelen, Pecorino und Nori.','Jun celebró aquí el santo de su esposa. En la pizarra encontró pasta estilo udon con langostinos, pecorino y nori.','Jun a fêté la sainte patronne de sa femme chez Gari. À l’ardoise, des pâtes façon udon, crevettes, pecorino et nori.')],
 ['AIS Campania','17.05.2019','https://www.aiscampania.it/?p=13713','#Senzaconfini · Nello Laezza',L('Nel menù della serata con i sommelier, Nello accosta la mozzarella furai alla mela annurca. Per il polpo affumicato sceglie frutti rossi, cannella e gin.','A sommelier evening paired Nello’s mozzarella furai with Annurca apple, and smoked octopus with red berries, cinnamon and gin.','Zum Sommelierabend kombinierte Nello Mozzarella Furai mit Annurca-Apfel und geräucherten Oktopus mit Beeren, Zimt und Gin.','Nello combinó mozzarella furai con manzana Annurca y pulpo ahumado con frutos rojos, canela y ginebra.','Au dîner des sommeliers, Nello a marié mozzarella furai et pomme Annurca, poulpe fumé et fruits rouges, cannelle et gin.')],
 ['AIS Napoli','29.12.2019','https://www.aisnapoli.it/event/29-dicembre-senzaconfini-da-gari-osteria-giappoletana/',L('L’ultimo brindisi di dicembre','A December toast','Ein Toast im Dezember','Un brindis en diciembre','Un toast en décembre'),L('Il diario della delegazione di Napoli presenta una cena di fine anno. Ai piatti di Nello si accompagnano i calici scelti per la serata con Tommaso Luongo e Nicola Scagliola.','The Naples sommeliers announced a year-end dinner featuring Nello’s dishes, with Tommaso Luongo and Nicola Scagliola.','Die Sommeliers aus Neapel kündigten ein Festessen mit Nello, Tommaso Luongo und Nicola Scagliola an.','La delegación de Nápoles anunció una cena de fin de año con Nello, Tommaso Luongo y Nicola Scagliola.','La délégation de Naples présentait un dîner de fin d’année avec Nello, Tommaso Luongo et Nicola Scagliola.')]]}
const ext=(url,txt,cls='txt')=>`<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${txt}</a>`
const srcPhoto=i=>photos[i][0]+'.jpg'
function picTag(i,opts=''){return `<img ${opts} src="${srcPhoto(i)}" alt="${T[photos[i][1]]} · Gari">`}
function arrows(f,i,count){return `<div class="arrows"><button aria-label="${T.prev}" onclick="${f}(-1)">‹</button><span>${i+1} / ${count}</span><button aria-label="${T.forward}" onclick="${f}(1)">›</button></div>`}
function quotePanel(){
 const list=allReviews();currentQuote%=list.length;let [line,who,platform,url,pic,,code]=list[currentQuote]
 return `<div class="hero-photo">${picTag(pic,'fetchpriority="high"')}<span>${T[photos[pic][1]]} · Gari</span></div><div class="hero-review"><small>${T.people} &nbsp; / &nbsp; Napoli</small><blockquote lang="${code}">«${line}»</blockquote><div class="bar"><cite>${ext(url,platform+' ↗')}</cite>${reviewControls()}</div><div class="flex">${button(T.table,'calendar()')}<a class="txt" href="#lavagna">${T.whole}</a></div></div>`
}
function cycle(v,automatic=false){
 const cover=document.querySelector('#cover')
 if(!cover)return
 currentQuote=(currentQuote+v+allReviews().length)%allReviews().length
 cover.innerHTML=quotePanel()
 if(!automatic)cover.querySelectorAll('.arrows button')[v>0?1:0].focus({preventScroll:true})
}
function spotlights(){if(!isSample()&&!activeDishes().length)return "";return `<section class="section spot"><small>${isSample()?T.example:T.menu}</small><div class="bar"><h2>${T.quick}</h2><a class="txt" href="#lavagna">${T.whole}</a></div><div class="trio">${[...activeDishes().map(x=>[htmlText(x.name),htmlText(x.description||T.menu)+' · '+x.price+' €']),...(isSample()?sampleIds12().map(i=>i+1):[]).map(i=>[T['course'+i],T['detail'+i]])].slice(0,3).map(([name,detail])=>`<article><h3>${name}</h3>${detail}</article>`).join('')}</div></section>`}
function daily(){return Math.floor(Date.parse(key(today))/86400000)}
function gallery(){const ix=daily()%photos.length,g=photoApproved&&visitorPhoto
return `<section class="section photo-grid" id="gallery"><div class="bar"><h2>${T.gallery}</h2>${button(T.submit,'suggest()','txt')}</div><div class="wall"><button class="bigpic" onclick="lightbox(${g?-1:ix})">${g?`<img src="${g.url}" alt="${T.photo}">`:picTag(ix,'loading="lazy"')}<div><strong>${T.photo}</strong><br>${g?htmlText(g.by):T.shelf}</div></button>${photos.map((p,i)=>i===ix&&!g?'':`<button onclick="lightbox(${i})">${picTag(i,'loading="lazy"')}</button>`).join('')}</div></section>`}
function lightbox(i){featureIdx=i;show(i===-1?T.photo:T[photos[i][1]],`<div class="light">${i===-1?`<img alt="${T.photo}" src="${visitorPhoto.url}">`:picTag(i)}</div><div class="bar">${i===-1?htmlText(visitorPhoto.by):T.shelf} ${i===-1?'':arrows('flip',i,photos.length)}</div>`)}
function flip(v){lightbox((photos.length+featureIdx+v)%photos.length)}
function suggest(){show(T.submit,`<p>${T.upload}</p><form id="suggest"><input required aria-label="${T.photo}" type="file" accept="image/jpeg,image/png,image/webp"><label>${T.credit}<input name="by" maxlength="40" required></label><label><input required type="checkbox">${T.rights}</label><button class="btn">${T.submit}</button><p role="status"></p></form>`)
 const form=document.querySelector('#suggest');form.onsubmit=async e=>{e.preventDefault();const f=form.querySelector('[type=file]').files[0];if(!f||!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>8000000){form.querySelector('p').textContent='JPEG / PNG / WebP · max 8 MB';return}
 const url=URL.createObjectURL(f),img=new Image();img.src=url;try{await img.decode()}catch{URL.revokeObjectURL(url);form.querySelector('p').textContent='JPEG / PNG / WebP';return}
 if(visitorPhoto)URL.revokeObjectURL(visitorPhoto.url);visitorPhoto={url,by:form.elements.by.value.trim()||'Gari'};photoApproved=false;render();show(T.submit,`<p>${T.staged}</p>${button(T.close,'dlg.close()')}`)}}
function moderate(){if(!visitorPhoto)return '';return `<h3>Foto proposta</h3><div class="light"><img src="${visitorPhoto.url}" alt="Foto proposta"></div>${htmlText(visitorPhoto.by)}${button(photoApproved?'Ritira dalla galleria':'Approva per la prova','photoApproved=!photoApproved;render();owner()','outline')}${button('Elimina la proposta','URL.revokeObjectURL(visitorPhoto.url);visitorPhoto=null;photoApproved=false;render();owner()','outline')}`}
function voices(){
 return `<section id="voices" class="section voices"><div><h2>${T.voices}</h2><p class="muted">${T.picked}</p>${sortMenu13()}<div class="sourceLinks">${ext(trip,'Tripadvisor')}${ext(slurp,'Sluurpy')}${ext('https://restaurantguru.it/Gari-Sushi-Naples','Restaurant Guru')}</div>${allReviews().map(([line,who,where,url,,original,code])=>`<blockquote lang="${code}">«${line}»<cite>${who} · ${ext(url,where,'')}</cite>${sourceNote(original,code)}</blockquote>`).join('')}${googleButton()}</div><div><small>${T.paper}</small>${currentPress().map(([who,date,url,title,copy])=>`<article class="cut12"><small>${who}${date?" · "+date:""}</small><h3>${title}</h3><p>${copy}</p>${clip13(url,T.original)}</article>`).join('')}</div></section>`}
const posts=[{id:'DhVHKDTR09r',date:'2026-12-24',expires:'2026-12-30',link:'https://www.instagram.com/gari_osteria_giappoletana/reel/DhVHKDTR09r/',theme:'feste'},{date:'2026-10-28',link:'https://www.instagram.com/gari_osteria_giappoletana/p/DfDLom5x2U-/',theme:'candle',expires:'2026-11-02'}]
function newest(){return posts.filter(x=>x.date<=key(today)).sort((a,b)=>b.date.localeCompare(a.date))[0]}
let draftArt=null
function postArt(){
 if(enabled11('social')&&!draftArt&&updates.posts.length)return livePhotoArt()
 if(draftArt)return `<div class="festive"><small>${T.social} · ${T.demo.split(' · ')[0]}</small><div class="stars" aria-hidden="true">✧ ✴ ✧</div><strong>${htmlText(draftArt.head)}</strong><p>${htmlText(draftArt.body)}</p>${draftArt.url?ext(htmlText(draftArt.url),draftArt.network+' · Gari',''):''}</div>`
 const p=newest();if(!p||p.expires<key(today))return '<img loading="lazy" src="core.webp" alt="A ’o core nun se cumanna">'
 return `<div class="festive"><small>${T.social} · ${dt(parse(p.date),{day:'numeric',month:'long'})}</small><div class="stars" aria-hidden="true">✧ ✴ ✧</div><strong lang="it">${p.theme==='feste'?'Fate i buoni.':'A lume di candela'}</strong><p>${p.theme==='feste'?T.nowOpen:T.candle}</p>${ext(p.link,'Instagram · Gari','')}</div>`}
function navHome(){return `${eventStrip11()}<section id="cover" aria-roledescription="carousel" aria-label="${T.people}">${quotePanel()}</section>${scores9()}${spotlights()}<section class="journal"><div class="post">${postArt()}</div><div class="bio"><small>Napoli · Rione Alto</small><h1>Gari <em>Osteria Giappoletana</em></h1><p>${T.intro}</p><a href="#directions" class="txt">${T.find}</a></div></section>${socialCards()}${gallery()}${voices()}${directions()}`}
function navigate(){
 if(dlg.open)dlg.close()
 if(state4.staff&&onDesk10()){
  section7=readSection10()
  if(sala7&&rootEl.querySelector?.('.desk7')&&!['all','day','users','report','status','events','menu','setup','closed'].includes(section7))paint7()
  else dashboard7()
  window.scrollTo(0,0);return
 }
 render();if(typeof track10==='function')track10();let id=location.hash.slice(1);if(id==='ritorni')return pastDishes();if(['voices','gallery','directions','ritorni'].includes(id))document.getElementById(id)?.scrollIntoView();else window.scrollTo(0,0)}
addEventListener('hashchange',navigate)


function artworkForm(){
 return `<details><summary>Prova un nuovo post di Gari</summary><p>Apri il tuo post, copia il titolo e una frase e incollali qui. Guarda il risultato sulla home e sotto la lavagna. La prova resta solo in questa pagina. Orari e tavoli non cambiano.</p>
 <form onsubmit="event.preventDefault();updateArt(this)"><label>Titolo<input class="field4" required maxlength="42" name="headline" placeholder="Fate i buoni."></label>
 <label>La tua frase<input class="field4" required maxlength="140" name="caption" placeholder="Abbiamo messo il Natale nel ramen."></label>
 <label>Link del post, se vuoi<input class="field4" name="socialURL" type="url" maxlength="350" placeholder="https://www.instagram.com/…"></label>
 <p role="alert"></p><button class="btn">Guarda la prova</button></form>
 ${draftArt?button('Ripristina la grafica di Gari','draftArt=null;render();owner()','outline'):''}</details>`
}
function updateArt(form){
 const head=form.elements.headline.value.trim(),body=form.elements.caption.value.trim(),src=form.elements.socialURL.value.trim()
 if(!head||!body){form.querySelector('p').textContent='Inserisci un titolo e una frase.';return}
 let url='',network=''
 if(src){try{
 const u=new URL(src)
 const host=u.hostname.replace(/^www[.]/,'')
 if(u.protocol!=='https:'||u.username||u.password||u.port||!['instagram.com','facebook.com'].includes(host)||u.pathname==='/')throw Error()
 network=host==='instagram.com'?'Instagram':'Facebook';url=u.href
 }catch{form.querySelector('p').textContent='Usa il link completo di un post Instagram o Facebook.';return}}
 draftArt={head,body,url,network};dlg.close();render();document.querySelector('.post')?.scrollIntoView({block:'center'})
}
