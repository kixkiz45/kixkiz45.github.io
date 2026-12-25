const galleries=[
 ['StrideFound',['login','Sign in with a sample account'],['home','Choose a task'],['browse','Search campus reports'],['matches','Compare ranked matches'],['admin','Review a report']],
 ['Every Stem Teaches Me',['cover','Title screen'],['story','The chipped cup'],['puzzle','Flower arrangement'],['loom','The little loom'],['tree','The apple tree']],
 ['Fieldar',['fieldar','Start an investigation'],['study-kenya','Kenya · The last observed price narrowly beat the model on 1,477 test cases.'],['study-austin','Austin · The forecast of 240 requests fell below the 250-request alert threshold.'],['study-nyc','NYC · Deed filing estimates vs. recorded counts. Chart reconstructed from saved results.']],
 ['Gholdi',['gholdi-search','Conversational search for GhanaMoves']],
 ['End It',['endit-nigeria','Nigeria · Archived reports and historical estimates'],['endit-north','Northern Nigeria · Historical map overview'],['endit','Historical prototype screen · Not a live alert map']],
 ['Storyd',['storyd-seed','Story Seed'],['storyd-feature-inspiration','Inspiration Library']],
 ['Passage',['passage','Game preview'],['prints','Artwork']],
 ['GhanaMoves.com',['gm-marketplace','Notice Board'],['gm-tech','Tech Space'],['gm-business','Business']],
 ['Eden Must Hold',['eden-pair','Spliced Trooper and Nethrava · Eight-direction playback'],['eden','Original title artwork']],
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
 photo.src='media/'+file+(file==='eden-pair'?'.gif':file.startsWith('storyd-')?'.webp':['gholdi-search','eden','passage'].includes(file)?'.png':'.jpg')
 dialog.classList.toggle('long-page',file.startsWith('gm-'))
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

// Sweep a moving frame around a trefoil, then paint its cross-sections back to front.
const canvas=document.querySelector('.sculpture canvas'),ctx=canvas.getContext('2d')
const {sin,cos,PI,hypot}=Math
const n=324,m=54
function curve(t){return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.12*sin(3*t)]}
const rings=Array.from({length:n},(_,i)=>{
 const t=i*2*PI/n
 const [x,y,z]=curve(t)
 const [a,b,c]=curve(t+.0001)
 const length=hypot(a-x,b-y,c-z)
 const u=(a-x)/length,v=(b-y)/length,w=(c-z)/length
 const h=hypot(u,v)
 return {t,x,y,z,dx:-v/h,dy:u/h,ex:-u*w/h,ey:-v*w/h,ez:h,points:new Float32Array(2*m)}
})
let time=0,px=0,py=0,targetX=0,targetY=0
function draw(){
 const s=canvas.width
 ctx.setTransform(s/700,0,0,s/700,s/2,s/2)
 ctx.clearRect(-350,-350,700,700)
 const angle=.35+.14*sin(time*.42)+px
 const tilt=-.36+.18*cos(time*.43)+py
 const spin=-.28+.16*sin(time*.24)
 const ca=cos(angle),sa=sin(angle),ct=cos(tilt),st=sin(tilt),cs=cos(spin),ss=sin(spin)
 const ax=ca*cs+sa*st*ss,ay=-ct*ss,az=sa*cs-ca*st*ss
 const bx=ca*ss-sa*st*cs,by=ct*cs,bz=sa*ss+ca*st*cs
 const ordered=rings.slice()
 for(const r of ordered){
  const {t,x,y,z,dx,dy,ex,ey,ez,points}=r
  r.depth=-sa*ct*x+st*y+ca*ct*z
  const scale=83*(1+r.depth*.035)
  const cx=(x*ax+y*ay+z*az)*scale,cy=(x*bx+y*by+z*bz)*scale
  const radius=.73+.09*sin(t*5-time*.6)
  const ux=(dx*ax+dy*ay)*scale,uy=(dx*bx+dy*by)*scale
  const vx=(ex*ax+ey*ay+ez*az)*scale,vy=(ex*bx+ey*by+ez*bz)*scale
  for(let j=0;j<m;j++){
   const a=j*2*PI/m
   const dist=radius+.053*sin(5*a+8*t+time)
   const f=dist*cos(a),g=dist*sin(a)
   points[2*j]=cx+ux*f+vx*g
   points[2*j+1]=cy+uy*f+vy*g
  }
 }
 ordered.sort((a,b)=>a.depth-b.depth)
 ctx.lineWidth=1.1
 for(const r of ordered){
  const p=r.points
  const gold=Math.pow((1+sin(r.t*3+time*.36))/2,3)
  const bright=.62+.22*cos(r.t*7-time*.6)+.12*r.depth
  const red=114+141*gold,green=243-48*gold,blue=222-90*gold
  ctx.beginPath()
  ctx.moveTo(p[0],p[1])
  for(let j=2;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1])
  ctx.closePath()
  ctx.fillStyle='rgba(10,26,25,.115)'
  ctx.fill()
  ctx.strokeStyle='rgba('+red+','+green+','+blue+','+bright+')'
  ctx.stroke()
 }
}
const motion=document.querySelector('#motion')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let playing=!reduced.matches,visible=false,raf=0,last=0
function animate(now){
 if(now-last>=40){
  time+=Math.min(60,now-last)/1000
  last=now
  px+=(targetX-px)*.08
  py+=(targetY-py)*.08
  draw()
 }
 raf=requestAnimationFrame(animate)
}
function sync(){
 cancelAnimationFrame(raf)
 if(playing&&visible&&!document.hidden)raf=requestAnimationFrame(animate)
 motion.textContent=playing?'Ⅱ':'▶'
 motion.setAttribute('aria-label',playing?'Pause animation':'Play animation')
}
motion.onclick=()=>{playing=!playing;sync()}
canvas.onpointermove=e=>{
 const rect=canvas.getBoundingClientRect()
 targetX=((e.clientX-rect.left)/rect.width-.5)*.65
 targetY=((e.clientY-rect.top)/rect.height-.5)*.55
}
canvas.onpointerleave=()=>{targetX=targetY=0}
new ResizeObserver(()=>{
 canvas.height=canvas.width=Math.min(1350,Math.round(canvas.clientWidth*devicePixelRatio))
 draw()
}).observe(canvas)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas)
document.addEventListener('visibilitychange',sync)
reduced.onchange=()=>{playing=!reduced.matches;sync()}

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

const studies=document.querySelector('.study-player')
const studyButton=studies.querySelector('.visual')
const studyImage=studyButton.querySelector('img')
const studyToggle=document.querySelector('#study-toggle')
const studyNames=['Kenya forecast','Austin planner','NYC results']
let studyIndex=0,studyTimer,studyVisible=false,rotateStudies=!reduced.matches
function syncStudies(){
 clearTimeout(studyTimer)
 studyToggle.textContent=rotateStudies?'Pause':'Play'
 if(!rotateStudies || !studyVisible || document.hidden || dialog.open || document.activeElement===studyButton)return
 studyTimer=setTimeout(()=>{
  studyIndex=(studyIndex+1)%3
  const [file,caption]=galleries[2][studyIndex+2]
  studyImage.src='media/'+file+'.jpg'
  studyImage.alt=caption
  studyButton.dataset.start=studyIndex+1
  studyButton.setAttribute('aria-label','Enlarge '+studyNames[studyIndex])
  studies.querySelector('span').textContent='0'+(studyIndex+1)+' / 03 · '+studyNames[studyIndex]
  syncStudies()
 },6500)
}
studyToggle.onclick=()=>{rotateStudies=!rotateStudies;syncStudies()}
studyButton.onfocus=syncStudies
studyButton.onblur=()=>requestAnimationFrame(syncStudies)
reduced.addEventListener('change',()=>{rotateStudies=!reduced.matches;syncStudies()})
document.addEventListener('visibilitychange',syncStudies)
new MutationObserver(syncStudies).observe(dialog,{attributes:true,attributeFilter:['open']})
new IntersectionObserver(([e])=>{studyVisible=e.intersectionRatio>=.35;syncStudies()},{threshold:[0,.35]}).observe(studies)
syncStudies()
