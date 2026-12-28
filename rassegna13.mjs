// Short excerpts, original dates where supplied, and Gari's translations.
// A recommendation is editorial. It does not change a platform rating.
const languages=['it','en','de','es','fr']
const words=values=>Object.fromEntries(values.map((v,i)=>[languages[i],v]))
const trip=id=>'https://www.tripadvisor.it/ShowUserReviews-g187785-d10558898-r'+id+'-Gari_Osteria_Giappoletana-Naples_Province_of_Naples_Campania.html'
const wander='https://wanderlog.com/it/place/details/4086788/gari-osteria-giappoletana'
const guru='https://restaurantguru.it/Gari-Sushi-Naples'
const slurp='https://www.sluurpy.it/napoli/ristorante/126274/gari-sushi/recensioni'
const review=(where,who,url,date,values,score=0,legacy12=false)=>({
 kind:'review',where,who,date,score,legacy12,text:words(values),
 url:url.startsWith('https://www.tripadvisor')?url:url+'#:~:text='+encodeURIComponent(values[0].split(' ').slice(0,5).join(' '))
})
const article=(where,url,date,title,body,legacy12=false)=>({kind:'article',who:where,where,url,date,title:words(title),text:words(body),legacy12})
export const library13=[
 review('Tripadvisor','Sara S',trip('1076322085'),'2026-09-04',['Nello è uno chef creativo e disponibile: un vero avanguardista!','Nello is an inventive, approachable chef. A real trailblazer!','Nello ist ein kreativer, zugänglicher Koch. Ein echter Vorreiter!','Nello es un chef creativo y cercano. ¡Un auténtico pionero!','Nello est un chef créatif et disponible. Un vrai précurseur !'],8,true),
 review('Tripadvisor','alfomso v',trip('1043599987'),'2025-12-24',['Piatti sorprendenti ed unici','Surprising, one-of-a-kind dishes','Überraschende, einzigartige Gerichte','Platos sorprendentes y únicos','Des plats surprenants et uniques']),
 review('Tripadvisor','Claudio Menna',trip('992487790'),'2025-02',['Ci ritorneremo a breve :)','We’ll be back soon :)','Wir kommen bald wieder :)','Volveremos pronto :)','On reviendra bientôt :)']),
 review('Wanderlog · Google','Antonio M',wander,'2024-12-13',['Non ho fatto a tempo a fare le foto ai piatti.','I didn’t even get a chance to photograph the dishes.','Ich kam gar nicht dazu, die Gerichte zu fotografieren.','Ni me dio tiempo a hacer fotos de los platos.','Je n’ai même pas eu le temps de prendre les plats en photo.'],12,true),
 review('Wanderlog · Google','Pierangelo M',wander,'2025-08-26',['Il suo forte è la unicità del menù.','The menu is what sets it apart.','Die besondere Karte macht den Unterschied.','Su punto fuerte es lo único que es el menú.','Son atout, c’est l’originalité de la carte.']),
 review('Restaurant Guru · Google','Gianluca Puglisi',guru,'',['Il ramen è qualcosa di incredibile come i ravioli in agrodolce.','The ramen is incredible, as are the sweet and sour dumplings.','Die Ramen sind unglaublich, genau wie die süßsauren Teigtaschen.','El ramen es increíble, igual que los raviolis agridulces.','Les ramen sont incroyables, tout comme les raviolis aigres-doux.']),
 review('Restaurant Guru · Google','Elisa Graziano',guru,'',['Da ritornarci abitudinariamente per una coccola fuori dal comune.','A place to make a habit of for a very special treat.','Hier sollte man sich öfter etwas ganz Besonderes gönnen.','Para volver a menudo y darse un capricho muy especial.','De quoi revenir souvent pour un petit plaisir hors du commun.']),
 review('Sluurpy · Google','Alessio La Gatta',slurp,'',['Lo chef Nello simpaticissimo. Da provare e riprovare.','Chef Nello is a delight. Worth coming back again and again.','Küchenchef Nello ist sehr sympathisch. Unbedingt öfter hingehen.','El chef Nello es simpatiquísimo. Para probar y repetir.','Le chef Nello est adorable. À essayer et à refaire.']),
 review('Sluurpy · Google','Effe Brenda',slurp,'',['Entrambi abbiamo mangiato da Dio.','We both ate like royalty.','Wir haben beide himmlisch gegessen.','Los dos comimos de maravilla.','On s’est régalés tous les deux.']),
 article('Napolike','https://www.napolike.it/dove-mangiare-sushi-a-napoli-migliori-ristoranti-da-provare','2026-08-15',
 ['Una tappa in via Jannelli','A stop on Via Jannelli','Ein Halt in der Via Jannelli','Una parada en via Jannelli','Une halte via Jannelli'],
 ['Nella sua guida ai locali di Napoli, Napolike fa tappa al Rione Alto e segnala la cucina giappoletana di Gari.','Napolike’s city guide stops in Rione Alto to explore Gari’s Japanese-Neapolitan cooking.','Napolike empfiehlt in seinem Stadtführer Garis japanisch-neapolitanische Küche im Rione Alto.','La guía de Napolike pasa por Rione Alto para presentar la cocina japonesa y napolitana de Gari.','Le guide Napolike fait étape au Rione Alto pour découvrir la cuisine nippo-napolitaine de Gari.'],true),
 article('Wanderlog',wander,'',['Una tavola a vista','An open kitchen','Eine offene Küche','Una cocina abierta','Une cuisine ouverte'],
 ['Cucina a vista, ravioli e tavoli per due. Gli ospiti raccontano la loro cena nella guida di viaggio.','An open kitchen, dumplings and tables for two, as remembered by visitors.','Gäste erzählen von der offenen Küche, Teigtaschen und Tischen für zwei.','Cocina abierta, raviolis y mesas para dos en los relatos de los viajeros.','Cuisine ouverte, raviolis et tables pour deux dans les récits de voyageurs.']),
 article('Gari','https://gariosteriagiappoletana.eatbu.com/?lang=it','',['La cucina secondo Gari','Gari in its own words','Gari über Gari','Gari en sus propias palabras','Gari par Gari'],
 ['Come è cambiata la cucina di via Jannelli, raccontata da chi la fa ogni sera.','How the kitchen on Via Jannelli has changed, told by the team.','Das Team erzählt, wie sich die Küche in der Via Jannelli entwickelt hat.','El equipo cuenta cómo ha cambiado su cocina.','L’équipe raconte l’évolution de sa cuisine.']),
 article('Piatti.menu','https://piatti.menu/restaurants/neapel/gari-sushi-4','2026-01-17',['Gari nella guida di quartiere','A local listing for Gari','Gari im Lokalführer','Gari en la guía local','Gari dans le guide local'],
 ['La scheda della guida raccoglie immagini e impressioni di chi è passato dall’osteria.','Photos and impressions from people who visited the osteria.','Bilder und Eindrücke aus der Osteria.','Fotos e impresiones de los visitantes.','Photos et impressions des visiteurs.'])
]
