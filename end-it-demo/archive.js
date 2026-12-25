(()=>{
 const banner=document.createElement('aside')
 banner.id='archive-banner'
 banner.innerHTML='<a href="../#work">← Portfolio</a> <span>Archive · Dec 10, 2026 · Unverified reports and historical estimates only. No live alerts or submissions.</span>'
 document.body.prepend(banner)
 const resize=()=>document.documentElement.style.setProperty('--banner',banner.offsetHeight+'px')
 new ResizeObserver(resize).observe(banner)
 resize()
 const field=document.querySelector('#fFind')
 if(!field)return
 const voice=document.createElement('button')
 voice.textContent='Voice search'
 voice.className='voice-search'
 const notice=document.createElement('div')
 notice.className='voice-caption'
 notice.setAttribute('role','status')
 const speech=window.SpeechRecognition||window.webkitSpeechRecognition
 const help='Your browser may send audio to its speech service. Say a place name only.'
 notice.textContent=speech?help:'Voice search is unavailable here. Type a place above.'
 if(!speech)voice.disabled=true
 const anchor=field.closest('.search')||document.querySelector('#lgaList')
 anchor.after(voice,notice)
 let rec
 voice.onclick=()=>{
  if(rec){rec.abort();return}
  rec=new speech()
  rec.lang=document.documentElement.lang==='ha'?'ha-NG':'en-NG'
  rec.interimResults=false
  voice.textContent='Cancel'
  notice.textContent='Listening for a place name…'
  rec.onresult=e=>{
   const place=e.results[0][0].transcript.trim().replace(/[.,?!]+$/,'')
   field.value=place
   const option=Array.from(document.querySelector('#lgaList').options).find(o=>o.value.toLowerCase().split(' (')[0]===place.toLowerCase())
   if(option){field.value=option.value;field.dispatchEvent(new Event('change'));notice.textContent='Showing '+option.value}
   else{notice.textContent='Choose a matching place from the list or try typing.';field.focus()}
  }
  rec.onerror=()=>notice.textContent='Voice search stopped. You can still type a place.'
  rec.onend=()=>{rec=null;voice.textContent='Voice search'}
  try{rec.start()}catch{rec=null;voice.textContent='Voice search';notice.textContent='Please use the text search.'}
 }
})()
