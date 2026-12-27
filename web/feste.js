// Gregorian Easter Sunday. The website's "today" is already in Europe/Rome.
function easter9(y){
 const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25)
 const g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4
 const l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),x=h+l-7*m+114
 return new Date(y,Math.floor(x/31)-1,x%31+1,12)
}
function festival9(d){
 const y=d.getFullYear(),md=(d.getMonth()+1)*100+d.getDate()
 const diff=Math.round((d-easter9(y))/86400000)
 if(diff===1)return ['Pasquetta','egg']
 if(diff>=-3&&diff<=0)return ['Buona Pasqua','egg']
 if(diff>=-49&&diff<=-47)return ['Carnevale','mask']
 if(md>=1230||md<=102)return ['Buon anno!','star']
 if(md>=103&&md<=106)return ['Arriva la Befana','sock']
 if(md>=1215)return [md===1226?'Santo Stefano':'Buone feste','pine']
 return ({214:['San Valentino','heart'],308:['Festa della donna','sun'],319:['San Giuseppe','heart'],
 425:['Festa della Liberazione','flag'],501:['Festa del lavoro','flag'],602:['Festa della Repubblica','flag'],
 815:['Ferragosto','sun'],919:['San Gennaro · Napoli','heart'],1004:['San Francesco','flag'],1101:['Ognissanti','star'],1208:['Immacolata','pine']})[md]
}
const art9={
 pine:'M18 3 10 14h4L6 23h6l-8 8h28l-8-8h6l-8-9h4L18 3ZM18 31v4',
 sock:'M12 4h15v16q0 5-5 8l-9 5Q1 35 4 25l8-6ZM12 11h15M20 28q-1-5 7-7',
 egg:'M18 3C8 3-3 33 18 33S28 3 18 3ZM7 19l5-4 6 5 6-5 5 4M8 25h20',
 mask:'M3 9Q12 5 18 13 24 5 33 9Q34 33 18 23 2 33 3 9ZM8 15l6 3M28 15l-6 3',
 heart:'M18 32C-14 9 12-4 18 11 24-4 50 9 18 32Z',
 sun:'M18 10a8 8 0 1 0 .1 0M18 1v5m0 24v5M1 18h5m24 0h5M6 6l4 4m16 16 4 4M6 30l4-4m16-16 4-4',
 flag:'M5 33V5c8-6 16 6 26 0v17c-10 6-18-6-26 0M14 5v16m9-14v16',
 star:'M18 2l3 12 13 4-13 3-3 13-4-13-12-3 12-4Z'
}
function feast9(d){
 const event=festival9(d)
 if(!event)return ''
 const [label,icon]=event
 const svg=`<svg aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${art9[icon]}"/></svg>`
 return `<div class="feast9 ${icon}" lang="it"><i></i>${svg}<span>${label}</span>${svg}<i></i></div>`
}
function scores9(){
 const score=n=>n.toLocaleString(lang,{minimumFractionDigits:1})
 return `<div class="scores9">
 <a href="${trip}" target="_blank" rel="noopener noreferrer">Tripadvisor <b>★ ${score(4.6)}/5</b> · 125 <small>27.12.2026 ↗</small></a>
 <a href="${slurp.replace('/recensioni','')}" target="_blank" rel="noopener noreferrer">Sluurpy <b>★ ${score(4.3)}/5</b> · 1.990 <small>29.12.2025 ↗</small></a>
 ${updates.google?button('Google Maps ↗','openGoogle9()','txt'):''}</div>`
}
function openGoogle9(){
 if(!permissions.maps)return privacyMenu()
 byId('google6')?.scrollIntoView()
 readGoogle()
}
