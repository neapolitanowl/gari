function unavailable12(){return L('Non disponibile','Unavailable','Nicht verfügbar','No disponible','Indisponible')}
function time12(s){
 const a=free9(day,state4.room,s),off=full(parse(day),s)
 const text=off?unavailable12():!a?T.open:a.free+' '+(a.free===1?L('tavolo libero','table left','Tisch frei','mesa libre','table libre'):L('tavoli liberi','tables left','Tische frei','mesas libres','tables libres'))
 return `<button class="time ${s===time&&!off?'sel':''}" ${off?'disabled':''} onclick="time='${s}';calendar(true)">${s}<span>${text}</span></button>`
}
const allergyNames12=[
 'Cereali con glutine|Crostacei|Uova|Pesce|Arachidi|Soia|Latte|Frutta a guscio|Sedano|Senape|Sesamo|Solfiti|Lupini|Molluschi',
 'Cereals containing gluten|Crustaceans|Eggs|Fish|Peanuts|Soya|Milk|Tree nuts|Celery|Mustard|Sesame|Sulphites|Lupin|Molluscs',
 'Glutenhaltiges Getreide|Krebstiere|Eier|Fisch|Erdnüsse|Soja|Milch|Schalenfrüchte|Sellerie|Senf|Sesam|Sulfite|Lupinen|Weichtiere',
 'Cereales con gluten|Crustáceos|Huevos|Pescado|Cacahuetes|Soja|Leche|Frutos de cáscara|Apio|Mostaza|Sésamo|Sulfitos|Altramuces|Moluscos',
 'Céréales contenant du gluten|Crustacés|Œufs|Poisson|Arachides|Soja|Lait|Fruits à coque|Céleri|Moutarde|Sésame|Sulfites|Lupin|Mollusques'
].map(s=>s.split('|'))
const allergenList12=staff=>staff?allergyNames12[0]:L(...allergyNames12)
function foodLabel12(codes,staff=false){
 const labels=allergenList12(staff)
 return '<div class="food12">'+(codes?.length?(staff?'Allergeni':L('Allergeni','Allergens','Allergene','Alérgenos','Allergènes'))+' · '+codes.map(i=>labels[i]).join(', '):staff?'Allergeni da verificare':L('Allergeni da verificare con la sala','Check allergens with staff','Allergene beim Team erfragen','Consulta los alérgenos con el personal','Allergènes à vérifier en salle'))+'</div>'
}
function codesForm12(codes=[],staff=false){
 return `<fieldset class="codes12"><legend>${staff?'Allergeni':L('Allergeni','Allergens','Allergene','Alérgenos','Allergènes')}</legend><div>${allergenList12(staff).map((v,i)=>`<label><input type="checkbox" name="allergen" value="${i}" ${codes.includes(i)?'checked':''}> ${v}</label>`).join('')}</div></fieldset>`
}
function diningForm12(value,staff=false,profile=false){
 const title=staff?'Allergie e intolleranze':L('Allergie e intolleranze','Allergies and intolerances','Allergien und Unverträglichkeiten','Alergias e intolerancias','Allergies et intolérances')
 const consent=staff?'Il cliente ha autorizzato esplicitamente la registrazione per questa cena.':profile?L('Acconsento a salvare queste informazioni nel mio profilo e a condividerle con la sala finché non le cancello.','I agree to save these details in my profile and share them with staff until I delete them.','Ich stimme der Speicherung im Profil und Weitergabe an das Team bis zur Löschung zu.','Acepto guardar los datos en mi perfil y compartirlos con el equipo hasta que los borre.','J’accepte de conserver ces données dans mon profil et de les communiquer à l’équipe jusqu’à leur suppression.'):L('Acconsento a comunicare queste informazioni alla sala per questa cena. Ne parlerò anche con il personale.','I agree to share these details with staff for this dinner. I will also speak to them in person.','Ich willige ein, diese Angaben für das Essen weiterzugeben, und spreche auch mit dem Team.','Acepto compartir estos datos para esta cena. También hablaré con el personal.','J’accepte de partager ces informations pour ce repas. J’en parlerai aussi au personnel.')
 return `<details class="dining12" ${value?'open':''}><summary>${title}${value?' •':''}</summary>${codesForm12(value?.codes,staff)}
 <label>${staff?'Altre esigenze':L('Altre esigenze','Other dietary needs','Weitere Hinweise','Otras necesidades','Autres besoins')}<input class="field4" name="dietnote" maxlength="180" value="${escapeText(value?.note)}"></label>
 <label class="tick"><input type="checkbox" name="dietOK"> ${consent}</label>
 ${profile?`<button class="btn">${T.save}</button>${value?`<button type="button" class="txt" onclick="removeDiet12()">${L('Elimina dal profilo','Remove from profile','Aus Profil entfernen','Borrar del perfil','Supprimer du profil')}</button>`:''}`:''}</details>`
}
function readDining12(f){
 const codes=new FormData(f).getAll('allergen').map(Number),note=f.elements.dietnote.value.trim()
 if(!codes.length&&!note)return null
 if(!f.elements.dietOK.checked){
  f.querySelector('.dining12').open=true
  const box=f.elements.dietOK;box.required=true;box.reportValidity();box.required=false
  return false
 }
 return {codes,note,consent:true}
}
function profileDining12(){
 return `<form onsubmit="event.preventDefault();saveDiet12(this)">${diningForm12(prefs().dining,false,true)}</form>`
}
function saveDiet12(f){
 const dining=readDining12(f)
 if(dining!==false)updatePreferences({...prefs(),dining})
}
function removeDiet12(){updatePreferences({...prefs(),dining:null})}
function warning12(food){
 return food?`<div class="warn12"><b>Allergie ed esigenze</b> · ${[...food.codes.map(i=>allergyNames12[0][i]),escapeText(food.note)].filter(Boolean).join(', ')} · Verifica con l’ospite e la cucina.</div>`:''
}
const sampleName12=i=>boardWords.find(v=>v[0]==='course'+(i+1))[1]
function sampleIds12(){
 return [0,1,2,3,4].filter(i=>state4.board?.historic?.[i+1]?.active!==false&&!state4.board?.items?.some(d=>norm9(d.name)===norm9(sampleName12(i))))
}
function historicPanel12(){
 if(state4.live)return ''
 const b=state4.board
 return `<section class="panel11 historical12"><h3>A lume di candela · Menù storico</h3>
 <p>Il prezzo di 40 € è per l’intero menù. Le voci già presenti nella tua lista si gestiscono da lì.</p>
 ${[0,1,2,3,4].filter(i=>!b.items.some(d=>norm9(d.name)===norm9(sampleName12(i)))).map(i=>{
  const row=b.historic?.[i+1],active=!b.hideSample&&row?.active!==false
  return `<div class="entry12"><div class="bar"><b>${sampleName12(i)}</b>${button(active?'Rimuovi dalla lavagna':'Rimetti in lavagna','historic12('+(i+1)+','+!active+')','mini7')}</div>
  <details><summary>${foodLabel12(row?.allergens,true)}</summary><form onsubmit="event.preventDefault();historic12(${i+1},${active},this)">${codesForm12(row?.allergens,true)}<button class="mini7">Salva allergeni</button></form></details></div>`
 }).join('')}</section>`
}
function historic12(course,active,f){
 const allergens=f?new FormData(f).getAll('allergen').map(Number):state4.board.historic?.[course]?.allergens
 save8({action:'historic',course,active,allergens})
}

function links12(person){
 return sala7.users.filter(u=>u!==person&&person.group11&&u.group11===person.group11)
}
function linked12(person){
 const list=links12(person)
 if(!list.length)return ''
 return `<div class="linked12"><b>Profili collegati · ${person.links11.map(escapeText).join(', ')}</b>
 <div>${list.map(u=>button(escapeText(u.name)+' · '+(source7[u.provider]||'Ospite'),'inspect10('+sala7.users.indexOf(u)+')','txt')).join(' ')}</div>
 <small>Verifica i recapiti. Persone diverse possono usare la stessa rete.</small></div>`
}
function connection12(v){
 if(!v.ip&&!v.browser&&!v.region)return ''
 const tech=[v.city,v.region,v.country,v.browser,v.platform,({small:'schermo piccolo',medium:'schermo medio',large:'schermo grande'})[v.screen],({search:'ricerca',social:'social',direct:'diretto',self:'sito',other:'altro'})[v.referral]]
 return `<div class="network12"><b>Richiesta per il ${it7(v.day,{dateStyle:'short'})}</b> · IP ${escapeText(v.ip||'non disponibile')}<br>${tech.filter(Boolean).map(escapeText).join(' · ')}</div>`
}
