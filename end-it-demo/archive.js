(()=>{
 const ha=document.documentElement.lang==='ha'
 const banner=document.createElement('aside')
 banner.id='archive-banner'
 banner.innerHTML='<a href="../#work">← Portfolio</a> <span>Archive · Dec 10, 2026 · Unverified reports and historical estimates only. No live alerts or submissions.</span>'
 if(ha) banner.querySelector('span').textContent='Kundin tarihi · 10 Disamba 2026 · Rahotannin da ba a tabbatar da su ba da hasashen baya kawai. Ba a aika faɗakarwa ko karɓar rahotanni a nan.'
 document.body.prepend(banner)
 const resize=()=>document.documentElement.style.setProperty('--banner',banner.offsetHeight+'px')
 new ResizeObserver(resize).observe(banner)
 resize()
 const field=document.querySelector('#fFind')
 if(!field)return
 if(ha){
   field.placeholder='Nemo wuri, misali Tsafe'
   field.setAttribute('aria-label','Nemo ƙaramar hukuma')
 }
 const voice=document.createElement('button')
 voice.textContent=(ha?'Bincike da murya':'Voice search')
 voice.className='voice-search'
 const notice=document.createElement('div')
 notice.className='voice-caption'
 notice.setAttribute('role','status')
 const speech=window.SpeechRecognition||window.webkitSpeechRecognition
 const help=(ha?'Manhajar bincikenka na iya aika sautinka zuwa sabis na tantance murya. Faɗi sunan wuri kawai.':'Your browser may send audio to its speech service. Say a place name only.')
 notice.textContent=speech?help:(ha?'Bincike da murya ba ya aiki a nan. Rubuta sunan wuri a sama.':'Voice search is unavailable here. Type a place above.')
 if(!speech)voice.disabled=true
 const anchor=field.closest('.search')||document.querySelector('#lgaList')
 anchor.after(voice,notice)
 let rec
 voice.onclick=()=>{
  if(rec){rec.abort();return}
  rec=new speech()
  rec.lang=document.documentElement.lang==='ha'?'ha-NG':'en-NG'
  rec.interimResults=false
  voice.textContent=(ha?'Soke':'Cancel')
  notice.textContent=(ha?'Ana sauraron sunan wuri…':'Listening for a place name…')
  rec.onresult=e=>{
   const place=e.results[0][0].transcript.trim().replace(/[.,?!]+$/,'')
   field.value=place
   const option=Array.from(document.querySelector('#lgaList').options).find(o=>o.value.toLowerCase().split(' (')[0]===place.toLowerCase())
   if(option){field.value=option.value;field.dispatchEvent(new Event('change'));notice.textContent=(ha?'Ana nuna ':'Showing ')+option.value}
   else{notice.textContent=(ha?'Zaɓi wuri daga jerin ko rubuta sunansa.':'Choose a matching place from the list or try typing.');field.focus()}
  }
  rec.onerror=()=>notice.textContent=(ha?'An dakatar da binciken murya. Za ka iya rubuta sunan wuri.':'Voice search stopped. You can still type a place.')
  rec.onend=()=>{rec=null;voice.textContent=(ha?'Bincike da murya':'Voice search')}
  try{rec.start()}catch{rec=null;voice.textContent=(ha?'Bincike da murya':'Voice search');notice.textContent=(ha?'Rubuta sunan wuri.':'Please use the text search.')}
 }
})()
