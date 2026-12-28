words.push(...`login7|Accedi / Registrati|Log in / Register|Anmelden / Registrieren|Entrar / Registrarse|Connexion / Inscription
with7|Continua con|Continue with|Weiter mit|Continuar con|Continuer avec
soon7|Da attivare|Coming soon|Bald verfügbar|Próximamente|À venir
staff7|Area riservata allo staff|Staff access|Team-Zugang|Acceso del personal|Accès du personnel
access7|Accedi|Log in|Anmelden|Entrar|Connexion
new7|Crea un profilo Gari|Create a Gari profile|Gari-Profil erstellen|Crear un perfil Gari|Créer un profil Gari
name7|Nome o soprannome|Name or nickname|Name oder Spitzname|Nombre o apodo|Nom ou pseudo
card7|Codice personale Gari|Personal Gari code|Persönlicher Gari-Code|Código personal Gari|Code personnel Gari
remember7|Salva questo codice nel gestore delle password. È la chiave del tuo profilo. Viene mostrato una sola volta. Non condividerlo.|Save this code in your password manager. It gives access to your profile and is shown only once. Keep it private.|Speichere diesen privaten Zugangscode im Passwortmanager. Er wird nur einmal angezeigt.|Guarda este código privado en tu gestor de contraseñas. Solo se muestra una vez.|Enregistre ce code privé dans ton gestionnaire de mots de passe. Il ne sera affiché qu’une seule fois.
intro7|Prova il sito con un nome di fantasia. Puoi anche prenotare senza registrarti.|Try the site with a fictional name. You can also book without registering.|Teste die Seite mit einem erfundenen Namen. Reservieren geht auch ohne Anmeldung.|Prueba con un nombre ficticio. Puedes reservar sin registrarte.|Utilise un nom fictif pour le test. Tu peux aussi réserver sans t’inscrire.
send7|Invia richiesta di prova|Send trial request|Testanfrage senden|Enviar solicitud de prueba|Envoyer la demande d’essai
mine7|Le mie richieste|My requests|Meine Anfragen|Mis solicitudes|Mes demandes
`.trim().split('\n').map(x=>x.split('|')))
function topAccount(){
 const label=state4.staff&&state4.pilot?'Sala di Nello':state4.signedIn?T.profile:T.login7
 return button('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 22v-2a8 7 0 0 1 16 0v2"/></svg><span>'+label+'</span>',"profile()","account")
}
const icons7={
 google:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.11A6.6 6.6 0 0 1 5.5 12c0-.73.12-1.44.34-2.11V7.05H2.18a11 11 0 0 0 0 9.9z"/><path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.56 10.56 0 0 0 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84C6.71 7.29 9.14 5.36 12 5.36z"/></svg>',
 facebook:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#0866ff"/><path fill="white" d="M13.8 24v-9h3l.5-3.6h-3.5V9.2c0-1 .3-1.8 1.8-1.8h1.9V4.2c-.4-.1-1.6-.2-2.8-.2-2.9 0-4.8 1.8-4.8 5v2.4H7V15h2.9v9z"/></svg>'
}
function loginBox(){
 if(state4.signedIn)return `<div class="bar"><b>${escapeText(state4.displayName||state4.alias)}</b>${button(T.out6,'logout6()','txt')}</div>`
 const methods=state4.providers||[]
 return `<div class="access7">${requests.length?'<h3>'+T.mine7+'</h3>'+requests.map((v,i)=>button(v.day+' · '+v.time+' · '+T[v.status],'result(requests['+i+'])','outline')).join(''):''}
 <p>${T.intro7}</p>
 ${['Google','Facebook'].map(label=>{
  const k=label.toLowerCase(),body=icons7[k]+'<span>'+T.with7+' '+label+'</span>'
  return methods.includes(k)?`<a class="provider7" href="/auth/start?provider=${k}">${body}</a>`:`<button type="button" class="provider7" disabled>${body}<span>${T.soon7}</span></button>`
 }).join('')}
 ${['email','phone'].map(k=>!methods.includes(k)?`<button class="provider7" disabled><span>${k==='phone'?T.phone6:'Email'}</span><span>${T.soon7}</span></button>`:`<details><summary>${k==='phone'?T.phone6:'Email'}</summary><form onsubmit="event.preventDefault();otp(this,'${k}')"><label>${k==='phone'?T.phone6+' (+39…)':'Email'}<input class="field4" required type="${k==='phone'?'tel':'email'}" name="target" maxlength="160"></label><button class="outline">${T.send6}</button></form></details>`).join('')}
 <form class="create7" onsubmit="event.preventDefault();access7(this,'register')"><label>${T.name7}<input class="field4" name="name" maxlength="60" autocomplete="nickname" required></label><button class="btn">${T.new7}</button></form>
 <details><summary>${T.access7} · ${T.card7}</summary><form onsubmit="event.preventDefault();access7(this,'card')"><label>${T.card7}<input class="field4" type="password" name="code" required autocomplete="current-password"></label><button class="btn">${T.access7}</button></form></details>
 <details lang="it"><summary>${T.staff7}</summary><form onsubmit="event.preventDefault();access7(this,'staff')"><label>Utente<input value="nello" class="field4" required autocomplete="username" name="username" autocapitalize="none"></label><label>Password<input class="field4" required name="password" type="password" autocomplete="current-password"></label><button class="btn">Entra in sala</button></form></details>
 <p id="loginStatus" role="alert"></p></div>`
}
async function access7(form,mode){
 const data=Object.fromEntries(new FormData(form))
 if(data.code)data.code=data.code.trim().toLowerCase()
 const submit=form.querySelector('button')
 submit.disabled=true
 try{
  const answer=await api6('/auth/'+mode,data)
  form.reset()
  if(answer.code){
   show(T.card7,`<p>${T.remember7}</p><input class="field4" aria-label="${T.card7}" id="newCode" readonly value="${escapeText(answer.code)}" onclick="this.select()"><p>${button(T.profile,"reload7()")}</p>`)
   dlg.addEventListener('close',reload7,{once:true})
  }else reload7()
 }catch(err){
  submit.disabled=false
  byId('loginStatus').textContent=mode==='staff'?(err.status===429?'Troppi tentativi. Riprova tra 15 minuti.':({
    missing_staff_key:'STAFF_KEY non presente nel Worker di produzione. Chiedi a Dom di configurarla.',
    short_staff_key:'STAFF_KEY troppo corta. Dom deve impostare una password di almeno 10 caratteri.',
    database:'Accesso non disponibile. Controllare il binding DB e la migrazione pilot.sql.',
    access:'Nome utente o password non corretti.'
  }[err.message]||'Accesso non disponibile. Controlla la connessione e riprova.')):T.error6
 }
}
function reload7(){history.replaceState(null,'','/#signed');location.reload()}
function publicConfirmation(){
 const name=escapeText(state4.displayName||'')
 show(T.confirm,summary({day,time,n})+`<form onsubmit="event.preventDefault();request7(this)">
 ${name?'<b>'+name+'</b>':`<label>${T.name7}<input class="field4" required name="nickname" maxlength="60"></label>`}
 <fieldset class="contacts8"><legend>${T.contact8}</legend>
 <label>${T.phone6}<input class="field4" name="phone" type="tel" maxlength="28" autocomplete="tel" placeholder="+39 …" value="${escapeText(state4.verified?.phone?.replace(/^\+?/,'+'))}"></label>
 <label>Email<input class="field4" name="email" type="email" maxlength="180" autocomplete="email" value="${escapeText(state4.verified?.email)}"></label>
 <p class="muted">${T.record8} <a href="#" class="txt" onclick="event.preventDefault();this.parentNode.nextElementSibling.hidden=false">Privacy</a></p><p class="muted" hidden>${networkNotice10()}</p><div role="alert"></div></fieldset>
 ${diningForm12(prefs().dining)}<p>${T.demo}</p><button class="btn">${T.send7}</button></form>${button(T.back,'calendar()','txt')}`)
}
function request7(f){
 if(busy4||!day||!time||shut(parse(day))||elapsed(parse(day),time))return calendar()
 if(requests.some(r=>r.day===day))return show(T.book,T.duplicate+button(T.mine7,'profile()'))
 const status=full(parse(day),time)?'waiting':'pending'
 const phone=f.elements.phone.value.trim(),email=f.elements.email.value.trim()
 if((!phone&&!email)||(phone&&!/^\+?[\d ().-]+$/.test(phone))||(phone&&phone.replace(/\D/g,'').length<8)){
  f.querySelector('[role=alert]').textContent=T.contact8;return
 }
 const dining=readDining12(f)
 if(dining===false)return
 const r={day,time,n,status,phone,email,dining,context:context8(),name:f.elements.nickname?.value.trim()}
 record4(r,status,()=>{render();statsEvent('booking');result(r)})
}
