const galleries=[
 ['StrideFound',['login','Sign in with a sample account'],['browse','Search campus reports'],['matches','Compare ranked matches'],['admin','Review a report']],
 ['Every Stem Teaches Me',['stem-notes','Notes · What would you take to a new city?'],['cover','Title screen'],['story','The chipped cup'],['puzzle','Flower arrangement'],['loom','The little loom'],['tree','The apple tree']],
 ['Fieldar',['fieldar','Start an investigation'],
  ['fieldar-team','Fieldar · Proposal review team'],
  ['study-kenya','Kenya · The last observed price narrowly beat the model on 1,477 test cases.'],['study-austin','Austin · The forecast of 240 requests fell below the 250-request alert threshold.'],['study-nyc','NYC · Deed filing estimates vs. recorded counts. Chart reconstructed from saved results.']],
 ['Gholdi',['gholdi-search','Conversational search for GhanaMoves'],
  ['gholdi-open','Opening Ask Gholdi on GhanaMoves'],
  ['gholdi-cape','Cape Coast · Recommendations and local results'],
  ['gholdi-os','Gholdi OS · Local knowledge base'],
  ['gholdi-atlas','Gholdi OS · Connections across Ghanaian content']],
 ['End It',['endit-nigeria','Nigeria · Archived reports and historical estimates'],['endit-north','Northern Nigeria · Historical map overview'],['endit','Historical prototype screen · Not a live alert map']],
 ['Storyd',['storyd-seed','Story Seed'],['quiet-room','Quiet Room · Interface concept with sample text'],
  ['storyd-spark','First spark'],['storyd-feature-inspiration','Inspiration Library'],
  ['storyd-storyboard','Storyboard'],['storyd-table','The writers’ table'],
  ['storyd-world','World building'],['storyd-inspiration','The reading room'],['storyd-approval','Approval']],
 ['Passage',['passage','Game preview'],['prints','Artwork']],
 ['Eden Must Hold',['eden-studio','Spliced Trooper, Scout and Maul · Eight directions'],['eden','Original title artwork']],
 ['Co-op City Parking',['parking','Einstein Loop · Simulated arrival forecast']]
]
const dialog=document.querySelector('dialog')
const prev=document.querySelector('#prev'),next=document.querySelector('#next')
let current,index
function slide(step){
 const count=current.length-1
 index=(index+step+count)%count
 const [file,caption]=current[index+1]
 const photo=document.querySelector('#preview')
 const studio=document.querySelector('#studio-preview')
 const videoSlide=file==='eden-studio'
 photo.hidden=videoSlide
 photo.style.display=videoSlide?'none':''
 studio.hidden=!videoSlide
 if(videoSlide){
   if(!studio.src)studio.src=reel.currentSrc||reel.src
   studio.currentTime=reel.currentTime
   if(!reduced.matches)studio.play().catch(()=>{})
 }else studio.pause()
 if(!videoSlide)photo.src='media/'+file+(file.startsWith('storyd-')?'.webp':['gholdi-search','eden','passage'].includes(file)?'.png':'.jpg')
 photo.parentElement.scrollTop=0
 photo.alt=caption
 document.querySelector('#caption').textContent=(count>1?(index+1)+' / '+count+' · ':'')+caption
 prev.style.visibility=next.style.visibility=count>1?'visible':'hidden'
}
document.querySelectorAll('[data-gallery]').forEach(button=>button.onclick=()=>{
 current=galleries[button.dataset.gallery]
 index=Number(button.dataset.start || 0)
 document.querySelector('#gallery-title').textContent=current[0]
 slide(0)
 dialog.showModal()
})
dialog.addEventListener('close',()=>document.querySelector('#studio-preview').pause())
prev.onclick=()=>slide(-1)
next.onclick=()=>slide(1)
document.querySelector('#close').onclick=()=>dialog.close()
dialog.addEventListener('keydown',event=>{
 if(event.key==='ArrowRight')slide(1)
 if(event.key==='ArrowLeft')slide(-1)
})
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
})

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
// The backdrop stays in the viewport even when the crystal video scrolls away.
const wind = (() => {
  const c=document.querySelector('#wind'),g=c.getContext('2d')
  let w,h,raf,last=0,time=0
  function size(){
    w=innerWidth; h=innerHeight
    const d=Math.min(devicePixelRatio,1.5)
    c.width=w*d; c.height=h*d
    g.setTransform(d,0,0,d,0,0)
    paint(time)
  }
  function paint(time){
  let t=time*Math.PI/4,S=Math.sin,C=Math.cos
  g.clearRect(0,0,w,h)
  for(let side of [-1,1]){
  g.save()
  if(side===1){g.translate(w,0);g.scale(-1,1)}
  let a=side===1?'236,181,113':'105,220,204'
  let fade=g.createLinearGradient(0,0,w*.3,0)
  fade.addColorStop(0,'rgba('+a+',.14)');fade.addColorStop(.5,'rgba('+a+',.038)');fade.addColorStop(1,'transparent')
  g.strokeStyle=fade
  for(let m=0;m<2;m++){
  for(let i=0;i<56;i++){
  let f=i/55,phase=t*side+2*m
  g.lineWidth=i%9===0?1.1:.55;g.globalAlpha=(1-f*.8)*(m?.64:.93)
  g.beginPath()
  for(let k=0;k<=88;k++){
  let y=k/88,x=.038+.083*S(y*6+phase+f*1.9)+.046*S(10*y-phase+f)+.07*f+.018*m
  g.lineTo(x*w,(m?1-y:y)*h)
  }
  g.stroke()
  }}
  g.globalAlpha=1
  for(let i=0;i<13;i++){
  g.save();g.translate(w*(.26*(i*.618%1)-.055+.023*S(t+i)),h*((i*.387%1)+.047*C(i+t)))
  g.rotate(-.58+.31*S(i*42+t));let l=55+125*(i*.713%1)
  let sh=g.createLinearGradient(0,0,0,l);sh.addColorStop(0,'rgba('+a+',.045)');sh.addColorStop(1,'transparent')
  g.fillStyle=sh;g.beginPath();g.moveTo(0,0);g.lineTo(l*.29,l*.7);g.lineTo(-l*.14,l*1.4);g.closePath();g.fill();g.restore()
  }
  g.restore()
  }
  for(let i=0;i<115;i++){
  let x=(i*.618033%1)*w+48*S(i+t),y=(i*.75488%1)*h+20*C(i*7+t)
  g.fillStyle=i%4?'#b7fce7':'#ffc477';g.globalAlpha=(.22+.19*S(t*2+i))*(x<w*.45?.6:1)
  g.beginPath();g.arc(x,y,.45+i%5*.21,0,7);g.fill()
  }g.globalAlpha=1
  }
  function tick(now){
    if(now-last>=40){
      time+=Math.min(now-last,100)/1000
      last=now
      paint(time)
    }
    raf=requestAnimationFrame(tick)
  }
  window.addEventListener('resize',size)
  size()
  return active=>{
    cancelAnimationFrame(raf)
    if(active){last=performance.now();raf=requestAnimationFrame(tick)}
  }
})()
function syncWind(){wind(!reduced.matches&&!document.hidden)}
document.addEventListener('visibilitychange',syncWind)
reduced.addEventListener('change',syncWind)
syncWind()

const reel=document.querySelector('.eden-player video')
const toggle=document.querySelector('#eden-toggle')
let enabled=!reduced.matches, reelVisible=false
function syncReel(){
 if(enabled && reelVisible && !document.hidden && !dialog.open) reel.play().catch(()=>{})
 else reel.pause()
}
toggle.onclick=()=>{enabled=reel.paused;syncReel()}
reel.onplaying=()=>toggle.textContent='Pause'
reel.onpause=()=>toggle.textContent='Play'
reduced.addEventListener('change',()=>{enabled=!reduced.matches;syncReel()})
new IntersectionObserver(([e])=>{reelVisible=e.isIntersecting;syncReel()}).observe(reel)
new MutationObserver(syncReel).observe(dialog,{attributes:true,attributeFilter:['open']})
document.addEventListener('visibilitychange',syncReel)
