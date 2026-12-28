// Approved excerpts in the five site languages. Keep the originals alongside translations.
const translated=[
 ['The staff couldn’t be more welcoming, and the owner, who’s also the chef, is a riot!','Das Team ist unglaublich zuvorkommend, und der Inhaber, der auch kocht, ist zum Schießen!','¡El personal es encantador y el dueño, que también es el cocinero, es divertidísimo!','Le personnel est aux petits soins, et le patron, qui est aussi le chef, est un sacré numéro !'],
 ['For me, the best ramen in Naples.','Für mich gibt es hier die besten Ramen Neapels.','Para mí, el mejor ramen de Nápoles.','Pour moi, les meilleurs ramen de Naples.'],
 ['Boldness, courage, and respect for traditional flavours.','Kühnheit, Mut und Respekt vor traditionellen Aromen.','Audacia, valentía y respeto por los sabores tradicionales.','De l’audace, du courage et du respect pour les saveurs traditionnelles.'],
 ['Every dish is a surprise!','Gerichte, die überraschen!','¡Platos que sorprenden!','Des plats qui surprennent !'],
 ['Intimate, refined and full of character. Never run-of-the-mill.','Atmosphäre, Qualität, intim und raffiniert. Nie langweilig.','Ambiente y calidad. Íntimo, refinado y nada convencional.','Du charme et de la qualité. Intime, recherché, jamais banal.']
]
const seedReviews=quotes.map(([line,who,where,url,pic],i)=>({text:Object.fromEntries(langs.map((k,j)=>[k,j===0?line:translated[i][j-1]])),who,where,url,pic}))
let updates={posts:[],reviews:[],press:[]}
const escapeText=x=>htmlText(String(x??''))
function safeURL(s){try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?escapeText(u.href):''}catch{return ''}}
function localise(t){return escapeText(t?.[lang]||t?.it||'')}
let featured13=true
const order13=(a,b)=>(featured13?(b.score||0)-(a.score||0):0)||(b.date||'').localeCompare(a.date||'')
function sortMenu13(staff=false){
 const label=staff?'Ordina per':L('Ordina per','Sort by','Sortieren nach','Ordenar por','Trier par')
 return `<label class="sort13">${label}<select class="field4" onchange="sort13(this.value,${staff})">
 <option value="best" ${featured13?'selected':''}>${staff?'In evidenza':L('In evidenza','Highlights','Empfehlungen','Destacadas','À la une')}</option>
 <option value="date" ${featured13?'':'selected'}>${staff?'Più recenti':L('Più recenti','Newest first','Neueste zuerst','Más recientes','Les plus récents')}</option></select></label>`
}
function sort13(v,staff){
 featured13=v==='best';currentQuote=0
 if(staff)return inbox12()
 const section=byId('voices')
 section.outerHTML=voices()
 byId('cover').innerHTML=quotePanel()
 byId('voices').querySelector('select').focus({preventScroll:true})
}
function clip13(url,title){
 const match=url.match(/^https:\/\/(?:www\.)?aiscampania\.it\/\?p=(13713|13952)$/)
 return match?button(title,'dinner13('+match[1]+')','txt'):ext(url,title)
}
function allReviews(){
 const extra=[...(state4.board?.editorial||[]),...updates.reviews].filter(x=>x.kind==='review'&&safeURL(x.url)&&x.text?.it)
 return [...extra.slice(0,45),...seedReviews.map((r,i)=>({...r,score:[9,5,0,0,0][i],date:['2022-01-14','2026-12','2026-03','2021-08-07','2026-04'][i],seed:true}))].sort(order13).map((x,i)=>[localise(x.text),escapeText(x.who),escapeText(x.where)+(!x.seed&&x.date&&/^\d{4}-\d{2}(-\d{2})?$/.test(x.date)?' · '+x.date.split('-').reverse().join('/'):''),safeURL(x.url),x.pic??(i%photos.length),escapeText(x.text.it),x.text[lang]?lang:'it'])
}
function currentPress(){
 const newer=[...(state4.board?.editorial||[]),...updates.press].filter(x=>x.kind==='article'&&safeURL(x.url)&&x.title?.it)
 return [...newer.slice(0,40).map(x=>[escapeText(x.where),escapeText(x.date),safeURL(x.url),localise(x.title),localise(x.text)]),...press()].sort((a,b)=>pressDate13(b[1]).localeCompare(pressDate13(a[1]))).map(([src,d,...rest])=>[src,pressDate13(d).split('-').reverse().join('.'),...rest])
}
function pressDate13(d){
 return /^\d\d\.\d\d\.\d{4}$/.test(d)?d.split('.').reverse().join('-'):d
}
function sourceNote(original,code){
 if(lang==='it'||code==='it')return ''
 return `<details class="original"><summary>${L('Originale','Original Italian','Italienisches Original','Original en italiano','Original italien')}</summary><p lang="it">${original}</p></details>`
}
function editor(){
 return `<div class="panel11"><h3>Aggiungi una recensione o un articolo</h3>
 <p>Aggiungi un breve estratto che puoi pubblicare o un tuo riassunto. Metti in evidenza solo testi fedeli alla fonte. Le voci più recenti appaiono per prime.</p>
 <form id="editor" onsubmit="event.preventDefault();addPiece(this)">
 <label>Formato<select class="field4" name="kind"><option value="review">Recensione</option><option value="article">Articolo</option></select></label>
 <label>Autore o titolo<input class="field4" required maxlength="70" name="who"></label>
 <label>Fonte<input class="field4" name="where" required maxlength="50" placeholder="Es. Tripadvisor"></label>
 <label>Data della recensione o dell’articolo<input type="date" class="field4" name="date" required max="${key(today)}"></label>
 <label>Link originale<input class="field4" name="url" type="url" pattern="https://.+" maxlength="450" required></label>
 <label>Testo italiano<textarea class="field4" rows="3" name="it" maxlength="115" required></textarea></label>
 <details><summary>Traduzioni facoltative</summary>${langs.slice(1).map(k=>`<label>${k.toUpperCase()}<input class="field4" name="${k}" maxlength="115"></label>`).join('')}</details>
 <label class="tick"><input required type="checkbox">Ho controllato fonte e permesso di pubblicazione.</label>
 <button class="btn">${state4.live?'Pubblica':'Pubblica nella prova'}</button></form>
 </div><div class="panel11"><h3>Pubblicati dalla sala</h3>${!state4.board?.editorial?.length?'<p>Nessun inserimento manuale.</p>':''}
 ${(state4.board?.editorial||[]).map((e,i)=>`<div class="line">${ext(safeURL(e.url),escapeText(e.who))} · ${escapeText(e.where)} · ${escapeText(e.date)}<p>${escapeText(e.text.it)}</p> ${button('Rimuovi',"changeBoard({action:'unpublish',index:"+i+"})",'txt')}</div>`).join('')}</div>`
}
function addPiece(f){
 const obj=Object.fromEntries(new FormData(f))
 changeBoard({action:'publish',entry:{date:obj.date,kind:obj.kind,who:obj.who,where:obj.where,url:obj.url,text:Object.fromEntries(langs.map(k=>[k,obj[k]]))}})
}
function socialCards(){
 const posts=updates.posts.filter(x=>safeURL(x.url))
 if(!enabled11('social')||!posts.length)return ''
 return `<section class="section"><h2>${T.social}</h2><div class="trio">${posts.slice(0,3).map(p=>`<article>${permissions.media&&safeURL(p.image)?`<img class="feedpic" referrerpolicy="no-referrer" loading="lazy" alt="${escapeText(p.where)} · Gari" src="${safeURL(p.image)}">`:''}<small>${escapeText(p.where)} · ${escapeText(p.date)}</small><p>${localise(p.text)}</p>${ext(safeURL(p.url),T.original)}</article>`).join('')}</div>${permissions.media?'':button(T.cookies,'privacyMenu()','txt')}</section>`
}
function livePhotoArt(){
 const p=updates.posts[0]
 return `<div class="festive"><small>${escapeText(p.where)} · ${escapeText(p.date)}</small>${permissions.media&&safeURL(p.image)?`<img class="journalImage" referrerpolicy="no-referrer" src="${safeURL(p.image)}" alt="Gari">`:''}<p>${localise(p.text).slice(0,210)}</p>${ext(safeURL(p.url),T.original,'')}</div>`
}
let sharing=null
const address12='Via Gabriele Jannelli 550/552, 80131 Napoli NA, Italia'
const restaurant12='Gari Osteria Giappoletana'
function shareLine(r){
 const site=(location.origin||'')+'/'
 return [restaurant12,(state4.live?'':T.demo.split(' · ')[0]+' · ')+T[r.status],fmt(pretty(r.day))+' · '+r.time+' (Napoli) · '+T.guests+' '+r.n,address12,site,'Instagram · @gari_osteria_giappoletana','Facebook · @garisushinapoli','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(restaurant12+', '+address12)].join('\n')
}
function shareMenu(d){
 const r=requests.find(x=>x.day===d)
 if(!r)return
 sharing=shareLine(r)
 const preview=URL.createObjectURL(cardFile())
 const help=L('Scegli l’app e gli amici dal menù di condivisione. Se il dispositivo non supporta le foto, scarica la cartolina e allegala alla chat.','Choose an app and friends from the share sheet. If photo sharing is unavailable, download the card and attach it to your chat.','Wähle App und Freunde. Falls Bildteilen nicht möglich ist, lade die Karte herunter und hänge sie an.','Elige la aplicación y los amigos. Si no puedes compartir imágenes, descarga y adjunta la tarjeta.','Choisissez l’application et les amis. Si le partage d’images est indisponible, téléchargez et joignez la carte.')
 show(T.shareDinner,`<img class="share12" alt="${escapeText(sharing.split('\n').slice(0,4).join(' · '))}" src="${preview}"><p>${help}</p>
 ${button('WhatsApp · Messenger · Instagram',"phoneShare(true)",'btn')}
 ${button(T.copyIt,"copyShare()","outline")}${button(T.card,"getCard()","outline")}
 <a class="txt" target="_blank" rel="noreferrer" href="https://wa.me/?text=${encodeURIComponent(sharing)}">WhatsApp · ${L('Solo testo','Text only','Nur Text','Solo texto','Texte seul')}</a>
 <p id="shareState" role="status"></p>`)
 dlg.addEventListener('close',()=>URL.revokeObjectURL(preview),{once:true})
}
async function copyShare(){try{await navigator.clipboard.writeText(sharing);byId('shareState').textContent=T.copied}catch{byId('shareState').textContent=T.selectIt}}
function cardFile(){
 const cv=document.createElement('canvas');cv.width=1080;cv.height=1350
 const ctx=cv.getContext('2d');ctx.fillStyle='#9b2130';ctx.fillRect(0,0,1080,1350);ctx.fillStyle='#fff7ed';ctx.textAlign='center'
 const logo=document.querySelector('header img')
 if(logo?.naturalWidth)ctx.drawImage(logo,165,110,750,241)
 const lines=sharing.split('\n')
 ctx.font='64px Chalk, cursive';ctx.fillText(L('Ci vediamo da Gari?','Meet at Gari?','Treffen wir uns bei Gari?','¿Nos vemos en Gari?','On se retrouve chez Gari ?'),540,550,930)
 lines[2].split(' · ').forEach((s,i)=>{ctx.font=i===1?'108px Barlow, sans-serif':'58px Barlow, sans-serif';ctx.fillText(s,540,[700,838,925][i],960)})
 ctx.font='36px DM, sans-serif';ctx.fillText(lines[3],540,1040,990);ctx.fillText(lines[1],540,428,960)
 ctx.fillRect(170,1090,740,2)
 ctx.font='bold 38px DM, sans-serif';ctx.fillText(lines[4],540,1160,975)
 ctx.font='31px DM, sans-serif';ctx.fillText(lines[5],540,1234,975);ctx.fillText(lines[6],540,1283,975)
 const bytes=Uint8Array.from(atob(cv.toDataURL('image/png').split(',')[1]),c=>c.charCodeAt(0))
 return new File([bytes],'gari-napoli.png',{type:'image/png'})
}
function getCard(){const u=URL.createObjectURL(cardFile()),a=document.createElement('a');a.href=u;a.download='gari-napoli.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),60000)}
async function phoneShare(){
 try{
  const files=[cardFile()],both={files,text:sharing}
  if(navigator.share&&navigator.canShare?.({files})){
   await navigator.share(navigator.canShare(both)?both:{files})
  }else getCard()
 }catch(e){if(e.name!=='AbortError'){getCard();byId('shareState').textContent=T.shareHelp}}
}
function googleButton(){
 if(!updates.google)return ''
 return button('Google Maps · '+T.people,'readGoogle()','outline')+'<div id="google6"></div>'
}
async function readGoogle(){
 if(!permissions.maps){privacyMenu();return}
 const el=byId('google6');el.textContent='…'
 try{
 const result=await api6('/trial/google',{lang,consent:true})
 const url=safeURL(result.url)
 if(!url)throw Error()
 if(!result.reviews.length){el.textContent=L('Nessuna recensione selezionata al momento.','No reviews selected yet.','Derzeit keine Auswahl.','Sin reseñas seleccionadas.','Aucun avis sélectionné.');return}
 const link=(u,label)=>safeURL(u)?ext(safeURL(u),escapeText(label),''):escapeText(label)
 const note=L('Selezione di Gari · ','Gari selection · ','Auswahl von Gari · ','Selección de Gari · ','Sélection de Gari · ')+L('Ordine di pertinenza. Google non verifica le recensioni ma controlla quelle false.','Relevance order. Google checks for fake reviews but does not verify reviews.','Nach Relevanz. Google prüft auf Fälschungen, verifiziert Rezensionen aber nicht.','Por relevancia. Google detecta reseñas falsas pero no verifica las opiniones.','Par pertinence. Google détecte les faux avis mais ne vérifie pas les avis.')
 el.innerHTML='<h3>'+ext(url,'Google Maps','')+(result.rating&&result.count?' · '+Number(result.rating).toLocaleString(lang)+' / 5 ★ ('+Number(result.count)+')':'')+'</h3><p>'+note+'</p>'+result.attributions.map(a=>link(a.providerUri,a.provider)).join(' · ')+result.reviews.map(r=>{
 const a=r.authorAttribution||{},photo=safeURL(a.photoUri)
 const diff=r.text?.text!==r.originalText?.text
 return '<blockquote>'+escapeText(r.text?.text)+'<cite>'+(photo?'<img width="32" height="32" referrerpolicy="no-referrer" alt="" src="'+photo+'"> ':'')+link(a.uri,a.displayName)+' · '+escapeText(r.rating)+' ★ · '+escapeText(r.relativePublishTimeDescription)+' · '+link(r.googleMapsUri||result.url,'Google Maps')+'</cite>'+(diff?'<details><summary>'+L('Traduzione · originale','Translated · original','Übersetzung · Original','Traducción · original','Traduction · original')+'</summary>'+escapeText(r.originalText?.text)+'</details>':'')+'</blockquote>'
 }).join('')
 }catch{el.textContent=T.error6}
}
