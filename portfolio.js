const galleries=[
 ['StrideFound',['login','Sign in with a sample account'],['home','Choose a task'],['browse','Search campus reports'],['matches','Compare ranked matches'],['admin','Review a report']],
 ['Every Stem Teaches Me',['cover','Title screen'],['story','The chipped cup'],['puzzle','Flower arrangement'],['loom','The little loom'],['tree','The apple tree']],
 ['Fieldar',['fieldar','Start an investigation']],
 ['Gholdi',['gholdi','GhanaMoves AI assistant']],
 ['End It',['endit','Historical prototype screen · Not a live alert map']],
 ['Storyd',['storyd-storyboard','Storyboard'],['storyd-seed','Story seed'],['storyd-feature-inspiration','Inspiration library'],['storyd-approval','Author approval']]
]
const dialog=document.querySelector('dialog')
const prev=document.querySelector('#prev'),next=document.querySelector('#next')
let current,index
function slide(step){
 const count=current.length-1
 index=(index+step+count)%count
 const [file,caption]=current[index+1]
 const photo=document.querySelector('#preview')
 photo.src='media/'+file+(file.startsWith('storyd-')?'.webp':file==='gholdi'?'.png':'.jpg')
 photo.alt=caption
 document.querySelector('#caption').textContent=(count>1?(index+1)+' / '+count+' · ':'')+caption
 prev.style.visibility=next.style.visibility=count>1?'visible':'hidden'
}
document.querySelectorAll('[data-gallery]').forEach(button=>button.onclick=()=>{
 current=galleries[button.dataset.gallery]
 index=0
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
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
})

// Luminance samples drive the spacing and intensity of the portrait's scan lines.
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
const {sin,cos,PI}=Math
let time=0,px=0,py=0,targetX=0,targetY=0
let face
let seed=928
const random=()=>((seed=seed*16807%2147483647)/2147483647)
const stars=Array.from({length:430},()=>[random()*PI*2,190+random()*135,random()*1.35,random()])
const plate=document.createElement('canvas')
plate.width=plate.height=1400
const ink=plate.getContext('2d')
function renderPortrait(values){
 ink.setTransform(2,0,0,2,700,700)
 for(let y=0;y<286;y++){
  for(let x=0;x<260;x++){
   const i=y*260+x,L=values[i]
   if(!L)continue
   const X=(x-121)*1.94,Y=(y-142)*1.94
   const edge=Math.abs(values[i+1]-values[i-1])+Math.abs(values[i+260]-values[i-260])
   const feather=Math.max(0,Math.min(1,(272-Y)/100))
   const shirt=y>173&&L>150
   const light=Math.min(1,.055+Math.pow(L/190,1.32)*.91+edge*.002)
   const a=shirt?(.31+.07*sin(x*.47+y*.13))*feather:light
   const hue=1/(1+Math.exp(-(X+Y*.2-95)/22))
   const dy=(shirt?6:2.4)*sin(x*.032+y*.015)+L*.018
   const red=59+122*light+160*hue,green=226+27*light-38*hue,blue=203+38*light-103*hue
   ink.fillStyle='rgba('+red+','+green+','+blue+','+a+')'
   const h=shirt?1.15:1.22+light*.7
   ink.fillRect(X,Y+dy,2.1,h)
   if((x+y)%3===0||edge>94){
    ink.fillStyle='rgba(212,255,244,'+Math.min(.82,a*.45+edge*.001)*feather+')'
    ink.fillRect(X,Y+dy,1.05,1.15)
   }
  }
 }
 face=plate
 draw()
}
function draw(){
 const s=canvas.width
 ctx.setTransform(s/700,0,0,s/700,s/2,s/2)
 ctx.clearRect(-350,-350,700,700)
 const shift=px*33,tilt=py*28
 ctx.save()
 ctx.translate(-shift*.45,-tilt*.45)
 for(const [a,r,size,speed] of stars){
  const t=a+time*.024*(speed+.1)
  ctx.fillStyle=speed>.72?'#efba81':'#8aeacb'
  ctx.globalAlpha=.46+.4*sin(4*a+time*speed)
  ctx.fillRect(r*cos(t),r*sin(t),size*1.5,size*1.5)
 }
 ctx.globalAlpha=1
 for(let j=0;j<24;j++){
  ctx.beginPath()
  for(let i=0;i<=250;i++){
   const t=i*PI/125
   const r=251+j*1.95+sin(3*t+time*.5+j*.14)*14+6*sin(6*t-time*.38)
   ctx.lineTo(cos(t)*r,sin(t)*r*.99)
  }
  ctx.strokeStyle=j%6===0?'#78d8c16b':'#75cab532'
  ctx.lineWidth=.75
  ctx.stroke()
 }
 for(let i=0;i<144;i++){
  const t=i*PI/72+time*.012
  const r=i%12?310:317
  ctx.beginPath();ctx.moveTo(307*cos(t),307*sin(t));ctx.lineTo(r*cos(t),r*sin(t))
  ctx.strokeStyle=i%12?'#9ce8cf55':'#f6c981';ctx.lineWidth=1;ctx.stroke()
 }
 ctx.restore()
 ctx.save()
 ctx.translate(shift,tilt+3*sin(time*.65))
 if(face){
  ctx.drawImage(face,-350,-350,700,700)
  const line=300*sin(time*.44)
  ctx.globalCompositeOperation='source-atop'
  const glow=ctx.createLinearGradient(0,line-32,0,line+32)
  glow.addColorStop(0,'#87ffdf00');glow.addColorStop(.5,'#9affec26');glow.addColorStop(1,'#87ffdf00')
  ctx.fillStyle=glow;ctx.fillRect(-260,line-32,520,64)
 }
 ctx.restore()
 for(let j=0;j<3;j++){
  const a=time*(.14+j*.07)+j*2.24
  ctx.beginPath();ctx.arc(306*cos(a)-shift*.45,306*sin(a)-tilt*.45,3.3,0,2*PI)
  ctx.fillStyle=j===1?'#ffbf86':'#9ce8cf';ctx.fill()
 }
}
fetch('media/portrait.bin').then(r=>r.arrayBuffer()).then(buffer=>renderPortrait(new Uint8Array(buffer)))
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
