words.push(...`about8|Chi siamo|Our story|Über uns|Quiénes somos|Qui sommes-nous
contact8|Indica un telefono o un indirizzo email|Enter a phone number or email address|Telefonnummer oder E-Mail-Adresse angeben|Indica un teléfono o un correo electrónico|Indiquez un numéro ou une adresse e-mail
security8|Se vuoi, condividi con la sala Paese, regione, browser, sistema operativo, categoria di schermo e provenienza della visita per controllare questa richiesta.|Optionally share your country, region, browser, operating system, screen size category and referral category with staff to help check this request.|Ich möchte dem Team zur Prüfung dieser Anfrage mein Land, meine Region, meinen Browser, meine Bildschirmgröße, mein Betriebssystem und die Art der Verweisquelle mitteilen (optional).|Quiero compartir con el equipo mi país, región, navegador, tamaño de pantalla, sistema operativo y cómo llegué al sitio para comprobar esta solicitud (opcional).|Je souhaite indiquer à l’équipe mon pays, ma région, le format de mon écran, mon navigateur, mon système et comment j’ai trouvé le site pour vérifier cette demande (facultatif).
record8|La sala conserva i recapiti con la richiesta e può confrontarli con le visite precedenti. Non serve un account. Per la prova usa dati fittizi.|The team saves these details with your request and can match them against past visits. No account needed. Use fictional details for this trial.|Das Team speichert deine Kontaktdaten mit der Anfrage und kann sie mit früheren Besuchen abgleichen. Kein Konto nötig. Bitte verwende Testdaten.|Guardamos tus datos de contacto con la solicitud para poder cotejarlos con visitas anteriores. No hace falta una cuenta. Usa datos ficticios en esta prueba.|L’équipe conserve vos coordonnées avec la demande et peut les rapprocher de vos visites précédentes. Aucun compte requis. Utilisez des données fictives pour cet essai.
full8|Leggi la recensione completa|Read the full review|Ganze Bewertung lesen|Leer la reseña completa|Lire l’avis complet
forAll8|Un vino per tutto il menù|One wine for the whole menu|Ein Wein fürs ganze Menü|Un vino para todo el menú|Un vin pour tout le menu
checkWine8|Un consiglio per la tavola. Chiedi in sala quali bottiglie sono disponibili.|Ask the team which bottles are available tonight.|Frag uns, welche Flaschen heute da sind.|Pregúntanos qué botellas tenemos hoy.|Demandez-nous quelles bouteilles sont disponibles ce soir.
news8|Cronache dal Rione Alto|Dispatches from Rione Alto|Neues aus Rione Alto|Crónicas de Rione Alto|Chroniques du Rione Alto
title8|Il giorno in cui il tarallo finì nel roll|The day a tarallo found its way into a sushi roll|Wie der Tarallo in die Sushirolle kam|El día que el tarallo acabó en un roll|Le jour où le tarallo s’est glissé dans un maki
lead8|A Napoli, tra i tavoli di via Jannelli, la domanda più difficile per Nello Laezza è anche la più bella.|At Nello Laezza’s tables on Via Jannelli in Naples, the hardest question to answer is also the one every chef wants to hear.|In Nello Laezzas Osteria in der Via Jannelli in Neapel hört man eine Frage, die jeder Koch liebt und die sich nur schwer beantworten lässt.|En la osteria de Nello Laezza, en la via Jannelli de Nápoles, la pregunta más difícil de contestar es también la que todo cocinero quiere oír.|À Naples, dans l’osteria de Nello Laezza, via Jannelli, la question la plus difficile est aussi celle que tout cuisinier rêve d’entendre.
text8|Nel 2016 Nello apre Gari al Rione Alto. Per capire cosa vuol dire «giappoletana», basta assaggiare il Tarallalero. Il salmone e la ricotta incontrano il tarallo napoletano. Prima senti il croccante, poi arriva la crema.|Nello opened Gari in Rione Alto in 2016. For a taste of what he means by “Giappoletana”, try the Tarallalero. Salmon and ricotta meet a crunchy Neapolitan tarallo. First the crunch, then the cream.|2016 eröffnete Nello das Gari in Rione Alto. Was „giappoletana“ bedeutet, verrät der Tarallalero. Lachs und Ricotta treffen auf einen neapolitanischen Tarallo. Erst knuspert es, dann wird es cremig.|Nello abrió Gari en Rione Alto en 2016. Para entender qué significa «giappoletana», prueba el Tarallalero. El salmón y la ricotta se combinan con un tarallo napolitano. Primero cruje, luego se funde en la boca.|Nello a ouvert Gari à Rione Alto en 2016. Pour saisir le sens de « giappoletana », goûtez le Tarallalero. Le saumon et la ricotta y rencontrent le tarallo napolitain. D’abord le croquant, puis le crémeux.
second8|La lavagna cambia con le stagioni. Una sera ci trovi il ramen, un’altra i ravioli. Se torni per un piatto e non lo vedi, puoi lasciare il tuo nome nella lista di chi lo aspetta. È da qui che nasce la domanda.|The chalkboard changes with the seasons. One night it’s ramen, another night dumplings. If you come back for a dish and it’s gone, you can put your name down for its return. Which brings us to that question.|Die Tafel wechselt mit den Jahreszeiten. Mal gibt es Ramen, mal Teigtaschen. Fehlt dein Lieblingsgericht, kannst du dich benachrichtigen lassen, sobald es wieder da ist. Und damit wären wir bei der Frage.|La pizarra cambia con las estaciones. Una noche hay ramen, otra, raviolis. Si vuelves por un plato y ya no está, puedes apuntarte para que te avisemos cuando vuelva. Y de ahí viene la pregunta.|L’ardoise suit les saisons. Un soir, des ramen, un autre, des raviolis. Si votre plat préféré n’y figure plus, vous pouvez demander à être prévenu de son retour. D’où cette fameuse question.
nap8|Quando lo rifai?|When will you make it again?|Wann kochst du das wieder?|¿Cuándo lo vuelves a preparar?|Quand est-ce que tu le refais ?
`.trim().split('\n').map(r=>r.split('|')))
function newspaper8(){
 const excerpts=currentPress().slice(0,3)
 const reviews=allReviews()
 return `<article class="paper8"><div class="folio8"><span>NAPOLI · 2016</span><span>${T.news8}</span><span>GARI · 01</span></div>
 <div class="mast8">Il Giappoletano</div>
 <div class="news8"><div class="lead8"><h1>${T.title8}</h1><p>${T.lead8}</p>
 <figure><img src="p41.jpg" alt="Nello Laezza"><figcaption>Nello Laezza · Gari, Napoli</figcaption></figure>
 <div class="column8"><p>${T.text8}</p><p>${T.second8}</p></div>
 <blockquote lang="nap">«Quanno ’o rifaje?»<cite>${T.nap8}</cite></blockquote><a href="#ritorni" class="btn">${T.returnBtn}</a></div>
 <aside><h2>${T.paper}</h2>${excerpts.map(([src,date,url,title,copy],i)=>`<div class="clipping8"><small>${src} · ${date}</small><h3>${ext(url,title+' ↗','')}</h3><p>${copy}</p></div>
 ${i===0?`<img class="print8" src="extra12.jpg" alt="Gari">`:''}`).join('')}</aside></div>
 <h2>${T.people}</h2><div class="quotes8">${reviews.slice(0,3).map(([line,who,where,url])=>`<blockquote>«${line}»<cite>${ext(url,who+' · '+where+' ↗')}</cite></blockquote>`).join('')}</div>
 <div class="folio8"><a href="#home">${T.goHome}</a><a href="#lavagna">${T.whole} ↗</a></div></article>`
}
// Score the ingredient text, never the price. A human can always check the suggestion.
const pair8=[
 [/dolc|ricotta.*miel|dessert|cannell|cioccol|tiram|mousse|gelato|pasticc|babà/,'Moscato d’Asti DOCG','Dolce e leggero','Lightly sparkling and sweet','Süß und leicht','Dulce y ligero','Doux et léger'],
 [/piccant|spicy|peperoncin|sichuan|wasabi|curry|kimchi|chili/,'Gewürztraminer','Morbido e aromatico','Aromatic with a soft finish','Aromatisch und weich','Suave y aromático','Souple et aromatique'],
 [/brasat|carne|manzo|beef|maial|ragù|agnell|pork|bistecca|wagyu/,'Aglianico del Taburno DOCG','Struttura per la carne','Full-bodied for rich meat dishes','Kräftig zu Fleisch','Con cuerpo para la carne','Charpenté pour les viandes'],
 [/fritt|fura[iy]|tempura|croccant|mozzarella|provola|fried|katsu/,'Falanghina spumante brut','Bollicine per la frittura','Bubbles to cut through the richness','Frisch und prickelnd zu Frittiertem','Burbujas para equilibrar la fritura','Des bulles pour alléger la friture'],
 [/tonno|tuna|polpo|octopus|tataki|salmone|salmon|moscardin/,'Lacrima Christi del Vesuvio rosato','Fruttato con il pesce saporito','Bright fruit for richer fish','Fruchtig zu kräftigem Fisch','Frutal para pescados sabrosos','Fruité pour les poissons de caractère'],
 [/ramen|miso|brodo|affumicat|fungh|shiitake|udon|gyoza|raviol/,'Fiano di Avellino DOCG','Avvolgente con brodi e umami','A rounded white for savoury broths','Vollmundig zu herzhaften Brühen','Envolvente para caldos sabrosos','Ample pour les bouillons riches en umami'],
 [/crudo|pesce|spigola|gamber|alici|sushi|sashimi|mare|fish|tartar|ostric|vongol/,'Greco di Tufo DOCG','Fresco e sapido','Fresh and savoury','Frisch und mineralisch','Fresco y salino','Frais et salin'],
 [/.*/,'Falanghina del Sannio DOC','Fresca e versatile','Fresh and versatile','Frisch und vielseitig','Fresca y versátil','Fraîche et polyvalente']
]
function match8(d,l=lang){
 const text=[d.name,d.description].join(' ').toLowerCase()
 const j=pair8.findIndex(r=>r[0].test(text)),row=pair8[j]
 const bottle=pick9(d,j)
 return {j,name:bottle?.name||((state4.board?.hasCellar||cellar9().length)?L('Chiedi in sala','Ask the team','Frag im Restaurant','Consulta al equipo','Demandez en salle'):row[1]),note:bottle?L('Dalla cantina di Gari','From Gari’s cellar','Aus Garis Weinkeller','De la bodega de Gari','De la cave de Gari'):row[2+langs.indexOf(l)]}
}
function tableWine8(){
 const list=activeDishes().map(d=>match8(d).j)
 if(isSample())list.push(3,3,4,4,0)
 const main=list.filter(i=>i!==0)
 const j=!list.length?7:!main.length?0:main.every(i=>i===main[0])?main[0]:main.filter(i=>i===2).length>main.length/2?2:main.includes(5)||main.includes(1)?5:main.includes(4)&&main.includes(2)?4:7
 const bottles=cellar9().filter(w=>w.available)
 const votes=activeDishes().map(d=>match8(d).name),tie=pick9({},j)?.id
 const score=w=>votes.filter(name=>name===w.name).length+(tie===w.id ? 0.5 : 0)
 if(!bottles.length&&(state4.board?.hasCellar||cellar9().length))return ''
 const main9=bottles.sort((a,b)=>score(b)-score(a))[0]
 return `<aside class="wine table8" ${pairings?'':'hidden'}><div><small>${T.forAll8}</small><h3>${escapeText(main9?.name||((state4.board?.hasCellar||cellar9().length)?T.checkWine8:pair8[j][1]))}</h3>${T.checkWine8}</div></aside>`
}
function wine8(d){
 const p=match8(d)
 return `<div class="wine" ${pairings?'':'hidden'}>${glass} ${escapeText(p.name)} · ${p.note}</div>`
}
