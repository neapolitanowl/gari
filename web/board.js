const boardWords=`example|Menù d’esempio · 2 novembre 2026|Sample menu · 2 November 2026|Beispielmenü · 2. November 2026|Menú de ejemplo · 2 de noviembre de 2026|Exemple de menu · 2 novembre 2026
candle|A lume di candela|By candlelight|Bei Kerzenschein|A la luz de las velas|Aux chandelles
pp|a persona|per person|pro Person|por persona|par personne
paired|Abbiamo spento le luci, mica i fornelli. Cinque portate, calici abbinati inclusi.|We turned off the lights, not the stove. Five courses with paired drinks included.|Licht aus, Herd an. Fünf Gänge mit Getränkebegleitung inklusive.|Apagamos las luces, pero los fogones siguen encendidos. Cinco platos con maridaje incluido.|On a éteint les lumières, les fourneaux tournent toujours. Cinq plats, accords inclus.
showPair|Mostra gli abbinamenti|Show drink pairings|Getränkebegleitung anzeigen|Ver maridajes|Afficher les accords
hidePair|Nascondi gli abbinamenti|Hide drink pairings|Getränkebegleitung ausblenden|Ocultar maridajes|Masquer les accords
source|Il post di Nello|Nello’s original post|Nellos Beitrag|El post de Nello|La publication de Nello
archive|Dalla cucina di Nello|From Nello’s kitchen|Aus Nellos Küche|De la cocina de Nello|Dans la cuisine de Nello
missing|Ti ricordi quel piatto dell’altra sera? Se non lo vedi in lavagna, chiedi a Nello quando lo rifà.|Remember that dish from your last visit? If it’s missing from the board, ask Nello when it’s coming back.|Du vermisst ein Gericht vom letzten Besuch? Frag Nello, wann es wieder auf der Karte steht.|¿Te acuerdas de aquel plato de la otra noche? Si no está en la pizarra, pregúntale a Nello cuándo vuelve.|Vous pensez encore à ce plat de l’autre soir ? S’il manque à l’ardoise, demandez à Nello quand il reviendra.
other|Era un altro piatto…|It was another dish…|Es war etwas anderes …|Era otro plato…|C’était un autre plat…
ask|Chiedi a Nello|Ask Nello|Nello fragen|Pregúntale a Nello|Demander à Nello
hint|Bastano un ingrediente o un ricordo. Non scrivere dati personali.|An ingredient or a memory is enough. Leave out personal details.|Eine Zutat oder eine Erinnerung genügt. Bitte keine persönlichen Daten.|Basta con un ingrediente o un recuerdo. No incluyas datos personales.|Un ingrédient ou un souvenir suffit. Évitez les données personnelles.
placeholder|Quei ravioli con…|Those dumplings with…|Diese Teigtaschen mit …|Aquellos raviolis con…|Ces raviolis avec…
question|Quando lo rifai?|When will you make it again?|Wann machst du das wieder?|¿Cuándo lo vuelves a preparar?|Quand le referez-vous ?
inbox|Richieste in prova|Demo requests|Testanfragen|Solicitudes de prueba|Demandes de démonstration
queued|Richiesta di prova salvata. La trovi anche nella guida di Nello.|Sample request saved. It also appears in Nello’s guide.|Testanfrage gespeichert. Sie steht auch in Nellos Anleitung.|Solicitud de prueba guardada. Aparece también en la guía de Nello.|Demande de démonstration enregistrée. Elle figure aussi dans le guide de Nello.
extra|Fuori menù · Esempio|Separate special · Sample|Tagesgericht · Beispiel|Fuera de carta · Ejemplo|Hors menu · Exemple
allergy|I piatti cambiano. Per il menù di oggi e gli allergeni, chiedi in sala.|Dishes change. Ask the team about today’s menu and allergens.|Die Gerichte wechseln. Frag uns nach der aktuellen Karte und Allergenen.|Los platos cambian. Consulta al equipo sobre el menú de hoy y los alérgenos.|Les plats changent. Renseignez-vous en salle sur le menu du jour et les allergènes.
course1|Provola furai|Provola furai|Provola Furai|Provola furai|Provola furai
detail1|Gambero, menta e mandarino|Prawn, mint and mandarin|Garnele, Minze und Mandarine|Langostino, menta y mandarina|Crevette, menthe et mandarine
course2|Fish & chips giappoletano|Giappoletano fish & chips|Fish & Chips alla Giappoletana|Fish & chips giappoletano|Fish & chips giappoletano
detail2|Alici furai su crema di patate al miso, con scorze di agrumi|Fried anchovies, miso potato cream and citrus zest|Frittierte Sardellen, Kartoffelcreme mit Miso und Zitrusabrieb|Boquerones fritos, crema de patata al miso y ralladura de cítricos|Anchois frits, crème de pomme de terre au miso et zestes d’agrumes
course3|Gnocchetti e moscardini|Gnocchetti with baby octopus|Gnocchetti mit kleinen Kraken|Ñoquis con pulpitos|Gnocchetti et petits poulpes
detail3|Sugo affumicato al baba ganoush|Smoky baba ganoush sauce|Rauchige Baba-Ganoush-Sauce|Salsa ahumada de baba ganoush|Sauce fumée au baba ganoush
course4|Tataki di tonno al papavero|Tuna tataki in a poppy seed crust|Thunfisch-Tataki im Mohnmantel|Tataki de atún en costra de semillas de amapola|Tataki de thon au pavot
detail4|Composta di cipolla rossa e vincotto alla cannella|Red onion compote and cinnamon vincotto|Rotes Zwiebelkompott und Vincotto mit Zimt|Compota de cebolla roja y vincotto con canela|Compotée d’oignon rouge et vincotto à la cannelle
course5|Raviolino di pasta fillo|Filo pastry raviolo|Raviolo aus Filoteig|Ravioli de pasta filo|Raviole en pâte filo
detail5|Ricotta, miele e cannella|Ricotta, honey and cinnamon|Ricotta, Honig und Zimt|Ricotta, miel y canela|Ricotta, miel et cannelle`.split('\n').map(r=>r.split('|'))
words.push(...boardWords)
const wines=['Falanghina spumantizzata · Millenovecento86','Gewürztraminer · Tremisse','Garnacha Rosé · La Sastrería','Pecorino Terre d’Abruzzo · Cantine Tollo','Soplica Wiśniowa']
let pairings=true,memories=[]
const glass=`<svg width="16" height="20" viewBox="0 0 16 22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M3.8 2h8.4l1.1 6a5.35 5.35 0 1 1-10.6 0zM8 14v6m-4 0h8M3 7c4-2 6 2 10 0"/></svg>`
const love=`<svg width="35" height="34" viewBox="0 0 46 39" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M25 34Q5 27 4 16C3 4 17 4 20 12C26 -3 43 4 39 15C36 22 30 27 25 34ZM30 33l5-6M2 8l3-3M30 7q6 0 6 6"/></svg>`
const htmlText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function toggleWines(b){pairings=!pairings;b.textContent=pairings?T.hidePair:T.showPair;b.setAttribute('aria-expanded',pairings);document.querySelectorAll('.wine').forEach(e=>e.hidden=!pairings)}
function menuBoard(){
 return `<section id="menu" class="menu-board"><div class="board-copy">
 <div class="board-title"><h1>${T.menu}</h1>${love}</div>
 ${isSample()||activeDishes().length?` <button class="txt toggle" aria-expanded="${pairings}" onclick="toggleWines(this)">${pairings?T.hidePair:T.showPair}</button>${tableWine8()}`:''}
 ${activeDishes().map(specialDish).join('')}
 ${isSample()?`<div class="event"><div><small>${T.example}</small><h2>${T.candle}</h2></div><div class="tag"><b>40 €</b><span>${T.pp}</span></div></div>
 <p class="paired">${T.paired}</p>

 <ol class="courses">${sampleIds12().map(i=>`<li><h3>${T['course'+(i+1)]}</h3><div>${T['detail'+(i+1)]}</div><div class="wine" ${pairings?'':'hidden'}>${glass}${wines[i]}</div>${foodLabel12(state4.board.historic?.[i+1]?.allergens)}</li>`).join('')}</ol>`:activeDishes().length?'':`<p>${T.days}</p>`}
 <p class="muted">${T.allergy}</p><div class="flex">${button(T.table,'calendar()')}${isSample()?`<a class="txt" href="https://www.instagram.com/gari_osteria_giappoletana/p/DfDLom5x2U-/" rel="noopener" target="_blank">${T.source}</a>`:''}</div></div>
 <div class="food"><figure><img src="p11.jpg" alt="Gari · Napoli"><figcaption><span>${T.archive}</span><b>Napoli · Rione Alto</b></figcaption></figure></div></section>
 <section class="return" id="ritorni"><div class="post">${postArt()}</div>
 <div class="requests"><h2 lang="nap"><button class="call13" onclick="pastDishes()">Quanno ’o rifaje?</button></h2>${watchButton()}</div></section>`
}
