function free9(k,room,slot){
 const config=room?.limits?.[k]||room?.limits?.['*']
 return config?{...config,free:Math.max(0,config.total-((slot?room.bySlot?.[k]?.[slot]:room.used[k])||0))}:null
}
function capacity9(){
 const a=free9(selected7,sala7.room),now=sala7.today,next=plus7(now,1)
 const valid=k=>k>=now&&!shut(parse(k))
 const scope=valid(selected7)&&(a?.day===selected7||selected7!==now||picked13)?(selected7===now?'today':selected7===next?'tomorrow':'date'):'all'
 const option=(val,name,k)=>`<option value="${val}" ${val===scope?'selected':''} ${k&&!valid(k)?'disabled':''}>${name}${k&&!valid(k)?' · Chiuso':''}</option>`
 const initial=scope==='all'?sala7.room?.limits?.['*']:a
 return `<section class="room9"><small>Servizio serale</small><h3>${a?a.total+' tavoli · '+a.seats+' posti ciascuno':'Imposta i tavoli'}</h3>
 ${a&&!shut(parse(selected7))?`<div class="tabletimes12">${slots.map(s=>`<span>${s}<b>${free9(selected7,sala7.room,s).free} liberi</b></span>`).join('')}</div>`:''}
 <details ${a?'':'open'}><summary>Modifica disponibilità</summary>
 <p>Ogni tavolo resta occupato per due ore. I gruppi più grandi occupano più tavoli. Solo le conferme impegnano i posti.</p>
 <form onsubmit="event.preventDefault();saveCapacity9(this)">
 <label>Tavoli totali<input name="total" class="field4" min="0" max="100" required type="number" value="${initial?.total??''}"></label>
 <label>Posti per tavolo<input name="seats" class="field4" min="1" max="8" required type="number" value="${initial?.seats??4}"></label>
 <div class="scope13"><strong>Applica a</strong>
 <select class="field4" aria-label="Applica a" name="target" onchange="chooseRoom13(this.form,true)">
 ${option('all','Tutte le sere')}${option('today','Solo per oggi',now)}${option('tomorrow','Solo per domani',next)}${option('date','Seleziona la data')}</select>
 <input aria-label="Data del servizio" name="serviceDate" class="field4" type="date" min="${now}" ${state4.live?'max="'+plus7(now,90)+'"':''} value="${valid(selected7)?selected7:''}" ${scope==='date'?'required':'disabled hidden'} onchange="chooseRoom13(this.form)">
 <small role="status">${scope==='all'?'Restano valide le eccezioni già salvate.':it7(selected7,{dateStyle:'full'})}</small></div>
 <button class="btn">Salva tavoli</button></form></details></section>`
}
let picked13=false
function chooseRoom13(f,pick=false){
 const scope=f.elements.target.value,input=f.elements.serviceDate,custom=scope==='date'
 input.hidden=input.disabled=!custom
 input.required=custom
 if(custom&&pick){try{input.showPicker()}catch{input.focus()}}
 const k=custom?input.value:scope==='all'?'*':plus7(sala7.today,scope==='tomorrow'?1:0)
 const valid=k==='*'||k&&k>=sala7.today&&!shut(parse(k))&&(!custom||input.validity.valid)
 f.querySelector('.btn').disabled=!valid
 f.querySelector('small').textContent=k==='*'?'Restano valide le eccezioni già salvate.':!k?'Scegli una data.':!valid?'Servizio non disponibile. Scegli un giorno di apertura.':it7(k,{dateStyle:'full'})
 return valid?k:null
}
function saveCapacity9(f){
 const day=chooseRoom13(f)
 if(!day)return
 picked13=day!=='*'
 if(picked13)selected7=day
 alert7=day==='*'?'Tavoli salvati per tutte le sere di apertura.':'Tavoli salvati per '+it7(day,{dateStyle:'full'})+'.'
 dashboard7({action:'room',day,total:+f.elements.total.value,seats:+f.elements.seats.value})
}
const kinds9={bianco:'Bianco',rosso:'Rosso',rosato:'Rosato',bollicine:'Bollicine',dolce:'Dolce',arancione:'Macerato'}
const cellar9=()=>state4.board?.wines||[]
function options9(d){
 return '<option value="">Scelta automatica</option>'+cellar9().filter(w=>w.available||d?.wine===w.id).map(w=>`<option value="${w.id}" ${d?.wine===w.id?'selected':''}>${escapeText(w.name)}${w.available?'':' · esaurito'}</option>`).join('')
}
function pick9(d,j){
 const available=cellar9().filter(w=>w.available)
 const manual=available.find(w=>w.id===d.wine)
 if(manual)return manual
 const style=['dolce','bianco','rosso','bollicine','rosato','bianco','bianco','bianco'][j]
 const text=norm9([d.name,d.description].join(' '))
 const score=w=>(w.type===style?5:['bianco','bollicine','rosato'].includes(w.type)?1:0)+w.tags.split(',').reduce((n,t)=>n+(norm9(t)&&text.includes(norm9(t))?9:0),0)
 return available.sort((a,b)=>score(b)-score(a))[0]
}
function cellarPanel9(){
 return `<h3>La cantina</h3><p>Indica i vini che hai in sala e gli ingredienti che ci stanno bene. I vini esauriti non vengono suggeriti.</p>
 ${button('+ Aggiungi vino','bottle9(-1)','mini7')}<div class="items8">${cellar9().map((w,i)=>`<article><small>${kinds9[w.type]} · ${w.available?'Disponibile':'Esaurito'}</small><h3>${escapeText(w.name)}</h3>${w.price?w.price+' €':''}<p>${escapeText(w.tags)}</p>
 <div class="toolbar7">${button('Modifica','bottle9('+i+')','mini7')}${button(w.available?'Esaurito':'Disponibile','toggleWine9('+i+')','mini7')}</div></article>`).join('')}</div>`
}
function bottle9(i){
 const w=cellar9()[i]||{available:true}
 show('La cantina',`<form onsubmit="event.preventDefault();saveBottle9(this,${i})">
 <label>Vino e cantina<input class="field4" required maxlength="85" name="name" value="${escapeText(w.name)}"></label>
 <label>Tipo<select name="type" class="field4">${Object.entries(kinds9).map(([id,n])=>`<option value="${id}" ${id===w.type?'selected':''}>${n}</option>`).join('')}</select></label>
 <label>Prezzo bottiglia €<input class="field4" type="number" min=".01" max="999" name="price" step=".01" value="${w.price||''}"></label>
 <label>Abbinamenti<input class="field4" name="tags" placeholder="provola, furai, tempura" value="${escapeText(w.tags)}" maxlength="130"></label>
 <label><input type="checkbox" name="available" ${w.available?'checked':''}>Disponibile in sala</label>
 <button class="btn">Salva vino</button></form>${button('Indietro','paint7()','txt')}`,true)
}
function saveBottle9(f,i){
 save8({...Object.fromEntries(new FormData(f)),action:'wine',id:cellar9()[i]?.id,available:f.elements.available.checked})
}
function toggleWine9(i){const w=cellar9()[i];save8({...w,available:!w.available,action:'wine'})}
function norm9(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function interpret9(text){
 const entries=[],other=[]
 text=text.replace(/([^\n\d])\n[ \t]*(€?\s*\d{1,3}(?:[.,]\d{1,2})?\s*€?)[ \t]*(?=\n|$)/g,'$1 $2')
 for(let line of text.split(/\n|;/)){
  line=line.replace(/[*_]/g,'').replace(/^[-•\s|]+|[|\s]+$/g,'').trim()
  if(!line||/^#(gariweb|lavagna|menu)$/i.test(line))continue
  const [dish,wine]=line.split(/\s+(?:→|->|abbinamento:?|vino:)\s+/i)
  const m=dish.match(/^(.+?)\s*(?:[–—:|.-]\s*)?(?:€\s*)?(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:€|eur[o]?)?$/i)
  if(!m||!/[a-zà-ù]/i.test(m[1])||/\d[:/]\d|%|alle ore|coperti|\btavoli\b/i.test(dish)){other.push(line);continue}
  const name=m[1].replace(/\s*[|·-]\s*$/,'').trim(),found=state4.board.items.find(d=>norm9(d.name)===norm9(name))
  const match=wine&&cellar9().find(w=>w.available&&norm9(w.name)===norm9(wine))
  if(wine&&!match)other.push('Vino da controllare · '+wine)
  entries.push({name,price:m[2].replace(',','.'),wine:match?.id||found?.wine||'',old:found})
 }
 return {entries,other}
}
function imports9(){
 const posts=enabled11('social')?updates.posts||[]:[]
 return `<div class="editor11"><div class="panel11"><small>Il menù di oggi</small><h3>Dalla lavagna al sito</h3>
 <p>Scatta una foto della nuova lavagna con i piatti e i prezzi oppure caricala dal telefono. Leggiamo la foto e creiamo il menù del sito.</p>
 ${photos11('menu')}
 <label><input type="checkbox" id="auto10" checked>Pubblica subito i piatti riconosciuti</label>
 <p class="muted">Una riga per piatto, con il prezzo. Se il prezzo cambia o la lettura è incerta, ti mostriamo una bozza. Gli altri piatti restano in lavagna.</p>
 <p id="photoStatus9" role="status"></p>
 <label>Testo della lavagna<textarea id="text9" class="field4" rows="5" maxlength="5000" placeholder="Provola furai € 12 → Fiano&#10;Ramen 18 €"></textarea></label>
 ${button('Prepara bozza','preview9()','mini7')}<div id="draft9"></div>
 </div><div><article class="panel11"><small>Una cena speciale?</small><h3>Offerte ed eventi</h3>
 <p>Scegli una data, aggiungi i piatti o fotografa il menù della serata. Al resto pensiamo noi.</p>
 ${button('Crea un’offerta o un evento',"goDesk10('events')",'btn')}</article>
 ${posts.length?'<h3>Dai tuoi social</h3>':''}
 ${posts.map((p,i)=>`<article class="post9"><small>${escapeText(p.where)} · ${escapeText(p.date)}</small><p>${escapeText(p.text.it)}</p>
 <div class="toolbar7">${button('Usa il testo','fromSocial9('+i+')','mini7')}${p.image?button('Leggi la foto','photo9(null,'+i+')','mini7'):''}</div></article>`).join('')}
 <h3>Lavagne precedenti</h3>${sala7.history.filter(h=>['bulk','dish','edit'].includes(h.action)).map(h=>button(new Date(h.stamp).toLocaleString('it-IT',{timeZone:'Europe/Rome'})+' · n. '+h.version,'reuse9('+h.version+')','mini7')).join(' ')||'Nessuna lavagna salvata.'}</div></div>`
}
function fromSocial9(i){
 const t=updates.posts[i].text.it
 if(/#offerta|promozione|evento|sconto|aperitivo/i.test(t)){
  section7='events';paint7();byId('promo9').value=t.slice(0,600);byId('promo9').focus()
 }else{byId('text9').value=t;preview9()}
}
async function reuse9(version){
 try{
  const rows=await api6('/api/past',{version})
  byId('text9').value=rows.map(d=>d.name+' € '+d.price+(d.wine&&cellar9().some(w=>w.id===d.wine)?' → '+cellar9().find(w=>w.id===d.wine).name:'')).join('\n')
  preview9()
 }catch{alert('Impossibile aprire la lavagna.')}
}
function autoRows10({draft,complete,confident}){
 if(!complete||!draft||draft.length>5000)return
 const {entries,other}=interpret9(draft)
 if(!entries.length||entries.length>50||other.length||new Set(entries.map(d=>norm9(d.name))).size!==entries.length)return
 const euros=(draft.match(/€/g)||[]).length
 if(!entries.every(d=>d.name.length<=85&&+d.price>0&&+d.price<=999&&
  (d.old?+d.price===Number(String(d.old.price).replace(',','.')):confident&&euros===entries.length&&d.name.length>=3&&!/\d|^totale|^menu|^coperto|^offerta/i.test(d.name))))return
 return entries.map(({name,price,wine})=>({name,price,wine}))
}
let reading10=0
async function photo9(file,i){
 if(!file&&i==null)return
 const token=++reading10,version=state4.board.version
 const status=byId('photoStatus9')
 status.textContent='Sto leggendo la lavagna…'
 try{
  const result=await recognise11(file,i)
  if(!status.isConnected||token!==reading10)return
  byId('text9').value=result.draft
  const rows=file&&byId('auto10').checked&&version===state4.board.version&&autoRows10(result)
  if(rows&&!busy4)return save8({action:'bulk',rows,replace:false})
  status.textContent='Rileggi il testo e controlla i prezzi.'
  preview9()
 }catch{status.textContent='Lettura non disponibile. Incolla il testo della foto nel riquadro.'}
}
function preview9(){
 const {entries,other}=interpret9(byId('text9').value)
 byId('draft9').innerHTML=`<h3>Controlla prima di pubblicare</h3>
 ${other.length?'<p>Righe da verificare, escluse o incomplete</p><p>'+other.map(escapeText).join('<br>')+'</p>':''}
 ${entries.length?`<form onsubmit="event.preventDefault();publish9(this)">
 ${entries.map(d=>`<fieldset><legend>${d.old?'Già in archivio':'Nuovo piatto'}</legend>
 <label><input type="checkbox" name="use" checked>Includi</label>
 <input class="field4" name="name" aria-label="Piatto" maxlength="85" required value="${escapeText(d.name)}">
 <input class="field4" name="price" aria-label="Euro" type="number" step=".01" min=".01" max="999" required value="${d.price}">
 <select class="field4" name="wine" aria-label="Vino">${options9(d)}</select></fieldset>`).join('')}
 <label><input type="checkbox" name="replace">Archivia i piatti assenti da questa lista e nascondi il menù storico</label>
 <button class="btn">Pubblica i piatti selezionati</button></form>`:'Nessuna coppia piatto e prezzo. Scrivi un piatto per riga con il prezzo alla fine.'}`
 byId('draft9').scrollIntoView({block:'nearest'})
}
function publish9(f){
 const rows=Array.from(f.querySelectorAll('fieldset')).filter(g=>g.elements.use.checked).map(g=>({name:g.elements.name.value,price:g.elements.price.value,wine:g.elements.wine.value}))
 if(!rows.length||!confirm('Pubblicare '+rows.length+' piatti con i prezzi indicati?'))return
 save8({action:'bulk',rows,replace:f.elements.replace.checked})
}
function fromFeed9(posts,now){
 for(const p of posts){
  const text=p.text?.it||''
  const match=text.match(/#(?:offerta|evento)\s+(\d\d)\/(\d\d)\/(\d{4})\b/i)
  if(!match)continue
  const end=match[3]+'-'+match[2]+'-'+match[1]
  if(!Number.isFinite(Date.parse(end))||end<now||key(parse(end))!==end)continue
  const body=text.replace(match[0],'').replace(/#gariweb/gi,'').trim().slice(0,350)
  if(body)return {text:body,end}
 }
}
function offer9(){
 const pinned=state4.board?.special,now=key(today)
 const special=pinned&&pinned.end>=now?pinned:null
 if(!special)return ''
 return `<aside class="offer9" lang="it"><small>Gari · ${dt(parse(special.end),{dateStyle:'long'})}</small><p>${escapeText(special.text)}</p>${button(T.table,'calendar()','outline')}</aside>`
}

async function recognise11(file,i){
  let body=null
  if(file){
   if(file.size>18000000)throw Error()
   const img=await createImageBitmap(file),scale=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas')
   c.width=img.width*scale;c.height=img.height*scale
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close()
   body=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.9))
   if(!body)throw Error()
  }
  const r=await fetch('/api/photo'+(file?'':'?post='+encodeURIComponent(updates.posts[i].url)),{method:'POST',headers:{'x-gari':'demo','content-type':'image/jpeg'},body})
  if(!r.ok)throw Error()
  return r.json()
}
