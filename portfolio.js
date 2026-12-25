const galleries=[
 ['StrideFound',['login','Sign in with a sample account'],['home','Choose a task'],['browse','Search campus reports'],['matches','Compare ranked matches'],['admin','Review a report']],
 ['Every Stem Teaches Me',['cover','Title screen'],['story','The chipped cup'],['puzzle','Flower arrangement'],['loom','The little loom'],['tree','The apple tree']],
 ['Fieldar',['fieldar','Start an investigation']],
 ['Gholdi',['gholdi','GhanaMoves AI assistant']],
 ['End It',['endit','Historical prototype screen · Not a live alert map']],
 ['Storyd',['storyd-table','Creative council'],['storyd-storyboard','Storyboard'],['storyd-seed','Story seed'],['storyd-feature-inspiration','Inspiration library'],['storyd-approval','Author approval']],
 ['Passage',['passage','Shared stroke · After Eclipse'],['eye','The Eye · Illustrated story'],['crossing','The first crossing'],['blue','The Eye · Follow the moving light'],['gold','Gold detour · Guide the ring'],['prints','Crescents and Monsoon'],['current','Current · Story scene']],
 ['GhanaMoves.com',['notice','Notice Board · Featured listings'],['events','Community events'],['ghana','Community homepage']]
]
const dialog=document.querySelector('dialog')
const prev=document.querySelector('#prev'),next=document.querySelector('#next')
let current,index
function slide(step){
 const count=current.length-1
 index=(index+step+count)%count
 const [file,caption]=current[index+1]
 const photo=document.querySelector('#preview')
 photo.src='media/'+file+(file.startsWith('storyd-')?'.webp':['gholdi','blue','gold','passage'].includes(file)?'.png':'.jpg')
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
 if(e.target!==dialog)return
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
})

// Two families of curved threads run over a relief of the head and collar.
// The reference field controls thread intensity. Only vector paths are drawn.
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
const {sin,cos,PI,exp,sqrt,abs,min,max}=Math
let time=0,px=0,py=0,targetX=0,targetY=0,face
const clamp=x=>max(0,min(1,x))
const bell=(x,y,w,h)=>exp(-x*x/(w*w)-y*y/(h*h))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
// Cross sections: height, edges, center of curvature and depth.
const profile=[
 [268,239,249,244,6],[270,222,265,241,19],[276,207,283,237,37],
 [285,195,297,233,47],[298,189,307,230,56],[313,184,313,229,61],
 [331,180,314,227,63],[345,174,314,223,62],[362,178,314,221,59],
 [381,176,309,222,60],[396,177,303,220,58],[414,182,301,221,55],
 [430,189,302,224,49],[443,196,306,229,45],[455,204,321,237,44],
 [466,194,340,243,50],[483,157,381,251,64],[505,113,402,255,71],[553,92,432,260,75]]
function section(y,k){
 let i=0
 while(i<profile.length-2&&profile[i+1][0]<y)i++
 const a=profile[max(0,i-1)][k],b=profile[i][k],c=profile[i+1][k],d=profile[min(i+2,profile.length-1)][k]
 const f=clamp((y-profile[i][0])/(profile[i+1][0]-profile[i][0]))
 return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
}
function build(samples){
 const rows=87,cols=74
 const grid=[]
 function light(x,y){
  let s=0,n=0
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
   const l=samples[(Math.round(y)-262+j)*260+Math.round(x)-125+i]
   if(l){s+=l;n++}
  }
  return n?s/n:28
 }
 for(let r=0;r<=rows;r++){
  const v=r/rows
  const y0=268+v*260
  const lo=section(y0,1),hi=section(y0,2),center=section(y0,3),depth=section(y0,4)
  let row=[]
  for(let i=0;i<=cols;i++){
   const u=i/cols
   const x=lo+u*(hi-lo)
   const q=(x-center)/(x<center?center-lo:hi-center)
   const dome=sqrt(max(0,1-q*q))
   const dx=x-207,dy=y0-372
   const nose=bell(dx,dy,12,13),bridge=bell(dx+1,dy+16,8,20)
   const eyes=bell(x-237,y0-348,16,8)+bell(x-186,y0-355,10,7)
   const brow=bell(x-237,y0-333,23,8)+bell(x-184,y0-337,12,7)
   const cheek=bell(x-251,dy,23,17),lips=bell(dx-2,y0-403,19,7)
   const jaw=bell(x-217,y0-435,32,16)
   const ear=bell(x-302,y0-369,9,16)
   const collar=smooth((y0-432)/47)
   const end=smooth((y0-467)/61)
   const z=depth*dome+21*nose+12*bridge-9*eyes+5*brow+8*cheek+6*lips+9*jaw+12*ear-21*bell(x-242,y0-459,42,13)
   const turn=-10*(1-dome)+.13*(230-x)
   const faceFlow=turn+8*nose+3*bridge-5*brow+5*eyes-5*cheek+3*lips+6*jaw-3*ear
   const fold=18*sin((x-180)*.019+v*4)+13*sin((x-150)*.03+v*8)
   const y=y0+smooth((y0-268)/45)*((1-collar)*faceFlow+collar*(25*dome-11+fold*end))
   const L=light(x,y)
   const edge=Math.pow(abs(2*u-1),7)
   const hair=smooth((296-y)/14)
   const thread=clamp(.09+Math.pow(L/155,1.5)*.96+edge*.24+hair*.10)
   const intensity=(1-collar)*thread+collar*(.5+.33*cos(u*16+v*14)+.13*cos(v*80))
   const gold=clamp((u-.62)*2.5+sin(v*11+u*3)*.18+collar*.2)
   row.push({x:(x-246)*2.13,y:(y-403)*2.13,z:(z-36)*2.13,u,v,end,collar,gold,intensity,edge,thread})
  }
  grid.push(row)
 }
 face=grid
 draw()
}
function draw(){
 const size=canvas.width
 ctx.setTransform(size/700,0,0,size/700,size/2,size/2)
 ctx.clearRect(-350,-350,700,700)
 if(!face)return
 const yaw=px*.46+.078*sin(time*.63),pitch=py*.36+.035*cos(time*.73)
 const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch)
 const beat=sin(time*.82)
 for(const row of face){
  for(const p of row){
   const ripple=sin(8*p.u+13*p.v-time*1.1)
   const x=p.x+2*ripple+p.end*21*sin(10*p.v+time*.75+p.u*5)
   const y=p.y+3*beat+1.6*sin(7*p.u+12*p.v-time)+p.end*(23*sin(p.u*6+time*.79+p.v*6)+10*beat)
   const z=p.z+5*ripple
   p.sx=x*cy+z*sy
   p.sy=y*cp-(z*cy-x*sy)*sp
   const pulse=.5+.5*cos(p.u*6-p.v*9+time*1.2)
   p.alpha=clamp(p.intensity*(.85+.23*pulse)+.17*pulse**8)*(1-.82*p.end**4)
  }
 }
 ctx.globalCompositeOperation='lighter'
 ctx.lineJoin='round'
 // Group neighboring segments by glow and tint for a small number of strokes.
 const bins=Array.from({length:6*18},()=>new Path2D())
 function link(a,b,strength){
  const k=Math.round(clamp((a.alpha+b.alpha)*.5*strength)*17)
  if(!k)return
  const path=bins[Math.round(a.gold*5)*18+k]
  path.moveTo(a.sx,a.sy);path.lineTo(b.sx,b.sy)
 }
 for(let r=0;r<face.length;r++){
  const row=face[r]
  for(let i=1;i<row.length;i++){
   const a=row[i]
   link(row[i-1],a,1)
   if(r>0&&i%2===0)link(face[r-1][i],a,.24+.25*a.collar)
  }
 }
 bins.forEach((path,k)=>{
  const warm=Math.floor(k/18)/5
  const a=(k%18)/17
  if(!a)return
  ctx.strokeStyle='rgba('+(93+warm*162+70*a)+','+(246-64*warm)+','+(214-101*warm)+','+a+')'
  ctx.lineWidth=.74+1.35*a
  ctx.stroke(path)
 })
 ctx.globalCompositeOperation='source-over'
}
fetch('media/portrait.bin').then(r=>r.arrayBuffer()).then(buffer=>build(new Uint8Array(buffer)))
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
