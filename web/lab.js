function labLink(){return button('Prova i messaggi','lab6()','outline')+button('Statistiche e aggiornamenti','report6()','outline')}
async function lab6(){
 show('Prova i messaggi','<p>Preparo gli esempi…</p>',true)
 let channels=[]
 if(state4.pilot)try{channels=(await api6('/trial/status')).channels}catch{}
 const scenarios=[['booking','Richiesta da verificare'],['confirmed','Conferma simulata'],['cancel','Disdetta'],['birthday','Compleanno'],['family','Compleanno in famiglia'],['anni','Anniversario'],['xmas','Natale'],['year','Capodanno'],['august','Ferragosto'],['invite','Invito prima della festa'],['regular','Suggerimento del sabato'],['return','Ritorno a Napoli'],['dish','Ritorno di un piatto']]
 show('Prova i messaggi',`<p>Solo esempi. La prova non cambia le prenotazioni.</p><label>Messaggio<select class="field4" id="case6" onchange="example6()">${scenarios.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label><label>Canale<select class="field4" id="channel6" onchange="example6()"><option value="whatsapp">WhatsApp</option><option value="sms">SMS</option><option value="email">Email</option></select></label><div class="chat" id="example6"></div><label id="dest8">Cellulare di prova con prefisso internazionale<input class="field4" type="tel" id="phone8" placeholder="+44 …" oninput="enable6()"></label><label class="tick" id="tmplWrap9"><input type="checkbox" id="useTpl9" onchange="example6()">Usa il modello di prova Twilio al posto del testo scelto</label><p class="muted" id="cost6"></p><p>Un invio reale è possibile solo al recapito di prova configurato da Dom. Può avere un costo.</p><label class="tick"><input type="checkbox" id="sure6" onchange="enable6()">Voglio inviare un solo messaggio di prova al destinatario indicato.</label><button class="btn" disabled id="sendTest" onclick="send6()">Invia una prova</button><p role="status" id="state6"></p>${button('Torna alla sala','paint7()','outline')}`,true)
 byId('channel6').available=channels
 example6()
}
function example6(){
 const k=byId('case6').value
 const q={type:k==='invite'?'anni':k,kind:({invite:'invite',regular:'regular',return:'welcome'})[k]||'greet',due:key(today)}
 const sample={booking:'Marco · sabato 9 gennaio 2027, ore 21.00 · 5 persone. Numero non verificato. Richiama prima di confermare.',confirmed:'Marco, il tavolo di prova per 5 alle 21.00 è confermato. Avvisaci se cambi programma.',cancel:'Marco ha annullato la richiesta. Controlla la lista di attesa.',dish:'Uè, Marco! È tornato il ramen che aspettavi. Ti tengo un tavolo?'}
 byId('example6').textContent='[PROVA GARI] '+(sample[k]||message(q))
 byId('tmplWrap9').hidden=byId('channel6').value!=='whatsapp'
 if(!byId('tmplWrap9').hidden&&byId('useTpl9').checked)byId('example6').textContent='[PROVA GARI] Modello configurato in TEST_TEMPLATE_SID · controlla il contenuto su Twilio.'
 const n=byId('example6').textContent.length
 byId('cost6').textContent=byId('channel6').value==='sms'?n+' caratteri. Accenti e simboli possono aumentare i segmenti SMS.':'Nessun invio automatico da questa schermata.'
 byId('sure6').checked=false;enable6()
}
function enable6(){
 const el=byId('channel6'),ch=el.available.find(c=>c.id===el.value)
 byId('state6').textContent=ch?'Test · '+ch.to:'Solo anteprima. Canale non configurato.'
 byId('dest8').hidden=el.value==='email'
 byId('sendTest').disabled=!ch||!byId('sure6').checked||(el.value!=='email'&&!byId('phone8').value?.trim())
}
async function send6(){
 if(byId('sendTest').disabled)return
 byId('sendTest').disabled=true
 const m=byId('state6');m.textContent='Invio…'
 try{const r=await api6('/trial/test',{channel:byId('channel6').value,useTemplate:byId('useTpl9').checked,destination:byId('phone8').value,body:byId('example6').textContent,confirm:true});m.textContent='Risposta del fornitore · '+r.status+' · '+r.id+' · Verifica la ricezione sul dispositivo.'}catch(err){m.textContent=err.status===422?'Usa il numero autorizzato in TEST_MOBILE.':'Invio non confermato. Controlla il registro del fornitore prima di riprovare.'}
}
function report6(){goDesk10('stats')}
async function reload6(){
 const el=byId('ref6');el.textContent='Aggiornamento…'
 try{const obj=await api6('/trial/refresh',{});updates=await api6('/trial/content');el.textContent=Object.entries(obj).map(([k,v])=>k+' · '+v).join(' / ')||'Nessuna fonte configurata.'}catch{el.textContent='Riprova più tardi.'}
}
