// The three ray-traced sprites share one looping texture. Positions are in document pixels.
(() => {
 const $=s=>document.querySelector(s), host=$('.sculpture'), video=host.querySelector('video')
 const still=host.querySelector('img'), canvas=$('#flight'), ctx=canvas.getContext('2d')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const {sin,cos,random,hypot,min,max}=Math
 const gems=[...host.querySelectorAll('button')].map((button,i)=>({
   button,j:i-1,color:['#6bdffc','#e5f7ff','#ffbf65'][i],state:'home',birth:-2
 }))
 let scale,cx,cy,line,boxes,width,height,drag,visible=false,raf,last=0,time=0,next=4,round=-1
 let shards=[],camera=-10,targets=[]
 const smooth=n=>{n=min(1,max(0,n));return n*n*(3-2*n)}
 function layout(){
   const r=host.getBoundingClientRect()
   scale=r.width/340;cx=r.left+r.width/2;cy=r.top+scrollY+r.height/2
   // Aim at individual letters, including the italic word, after responsive layout.
   const heading=$('#work h2')
   const range=document.createRange()
   targets=[heading.firstChild,heading.querySelector('em').firstChild].map(node=>
     [...node.data].flatMap((letter,i)=>{
       if(!letter.trim())return []
       range.setStart(node,i);range.setEnd(node,i+1)
       const r=range.getBoundingClientRect()
       return [{x:r.left+r.width*.48,y:r.top+scrollY+r.height*(/[Sldtk]/.test(letter)?.28:.43)}]
     }))
   line=heading.getBoundingClientRect().bottom+scrollY
   width=document.documentElement.clientWidth;height=Math.ceil(line+230)
   const d=min(devicePixelRatio,1.5)
   canvas.width=width*d;canvas.height=height*d
   canvas.style.width=width+'px';canvas.style.height=height+'px';ctx.setTransform(d,0,0,d,0,0)
   boxes=[...document.querySelectorAll('nav a,#name')].filter(e=>e.offsetWidth).map(e=>{
     const b=e.getBoundingClientRect()
     return {l:b.left,r:b.right,t:b.top+scrollY,b:b.bottom+scrollY}
   })
   for(const g of gems){
     g.h=(g.j?85:148)*scale;g.w=(g.j?26:59)*scale
     g.button.style.width=g.w*2+'px';g.button.style.height=g.h*2+'px'
   }
 }
 function home(g){
   const j=g.j,t=time*1.05
   g.x=cx+scale*(96*j+4*sin(t+j));g.y=cy+scale*((j?-22+j*18:0)+6*sin(t+j))
   g.a=.39+.08*sin(t+j)
   g.vx=g.vy=0;g.alpha=smooth((time-g.birth)/.5)
   g.y-=scale*28*(1-g.alpha)
 }
 // Cut the actual frame into irregular adjoining cells, retaining its facets.
 function fracture(g){
   const count=g.j?8:12, w=g.w,h=g.h
   const tex=document.createElement('canvas')
   tex.width=g.j?172:300;tex.height=g.j?432:732
   const src=video.readyState>=2?video:still
   if(!src.videoWidth&&!src.naturalWidth)return
   tex.getContext('2d').drawImage(src,408+254*g.j-tex.width/2,408-tex.height/2,
     tex.width,tex.height,0,0,tex.width,tex.height)
   // Remove the black video matte before lighting the cut edges.
   const buffer=tex.getContext('2d')
   let pixels
   try{pixels=buffer.getImageData(0,0,tex.width,tex.height)}catch{pixels=null}
   if(pixels){
   const rgba=pixels.data
   for(let i=0;i<rgba.length;i+=4)rgba[i+3]=min(255,max(0,(max(rgba[i],rgba[i+1],rgba[i+2])-5)*14))
   buffer.putImageData(pixels,0,0)
   }
   const seeds=Array.from({length:count},(_,i)=>({
     x:w*(i%2?1:-1)*(.1+random()*.45),y:h*((i+random())*1.8/count-.9)
   }))
   for(const seed of seeds){
     let poly=[[-w*1.2,-h],[w*1.2,-h],[w*1.2,h],[-w*1.2,h]]
     for(const other of seeds){
       if(other===seed)continue
       const side=([x,y])=>(x-(seed.x+other.x)/2)*(other.x-seed.x)+(y-(seed.y+other.y)/2)*(other.y-seed.y)
       poly=poly.flatMap((p,i)=>{
         const q=poly[(i+1)%poly.length],a=side(p),b=side(q)
         const out=a<=0?[p]:[]
         if((a<=0)!==(b<=0))out.push([p[0]+(q[0]-p[0])*a/(a-b),p[1]+(q[1]-p[1])*a/(a-b)])
         return out
       })
     }
     const path=new Path2D()
     for(const [x,y] of poly)path.lineTo(x,y)
     path.closePath()
     const dx=seed.x*cos(g.a)-seed.y*sin(g.a),dy=seed.x*sin(g.a)+seed.y*cos(g.a)
     const speed=scale*(.6+random()*.65)
     shards.push({tex,seed,path,x:g.x+dx,y:g.y+dy,a:g.a,unit:scale/2.4,
       vx:(g.vx||0)*.075+dx*.94+(random()-.5)*155*speed,
       vy:(g.vy||0)*.055+dy*.45-(55+random()*140)*speed,
       spin:(random()-.5)*8,roll:3+random()*7,age:0,life:.48+random()*.36})
   }
 }
 function drawShard(p,dt){
   p.age+=dt
   if(p.age>=p.life)return false
   p.vy+=970*scale*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=dt*p.spin
   const t=p.age/p.life,tilt=cos(p.roll*p.age)
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a)
   const size=1-.54*smooth(t*2.3)
   ctx.scale(size*tilt,size);ctx.translate(-p.seed.x,-p.seed.y)
   ctx.clip(p.path)
   ctx.globalAlpha=(1-smooth((t-.25)/.75))*(.49+.51*Math.abs(tilt))
   const w=p.tex.width*p.unit,h=p.tex.height*p.unit
   ctx.drawImage(p.tex,-w/2,-h/2,w,h)
   ctx.globalCompositeOperation='source-atop'
   ctx.strokeStyle='rgba(235,250,255,'+(.25+.65*Math.pow(sin(p.age*p.roll),8))+')'
   ctx.lineWidth=1.35;ctx.stroke(p.path)
   ctx.restore()
   return true
 }
 function burst(g){
   if(g.state==='broken')return
   if(drag?.g===g)drag=null
   fracture(g)
   g.state='broken';g.until=time+1.25+random()*.5
 }
 function destroy(g){
   if(!g.j)gems.forEach(o=>burst(o))
   else burst(g)
 }
 function launch(g,vx,vy){
   g.state='flight';g.vx=vx;g.vy=vy;g.start=time;g.alpha=1
   g.a=Math.atan2(-vx,vy)-.075
   if(vy>Math.abs(vx)&&time-camera>1)camera=time
 }
 function fire(g){
   if(!g.j){destroy(g);return}
   const letters=targets[g.j<0?0:1]
   const dest=letters[(max(0,round)*3+(g.j<0?1:2))%letters.length]
   g.path={x:g.x,y:g.y,tx:dest.x,ty:dest.y,bend:(.05+random()*.16)*scale*340*g.j}
   g.start=time;g.state='dive'
   if(time-camera>1)camera=time
 }
 function dive(g){
   // Steer the leading tip down first, then into the word, clear of the name.
   const {x,y,tx,ty,bend}=g.path
   const t=min(1,(time-g.start)/.46),u=t*(.75+.25*t)
   const px=x+(tx-x)*u*u*(2.65-1.65*u)+bend*u*(1-u)
   const py=y+g.h+(ty-y-g.h)*u
   g.vx=(u*(5.3-4.95*u)*(tx-x)+bend*(1-2*u))/.46;g.vy=(ty-y-g.h)/.46
   g.a=Math.atan2(-g.vx,g.vy)-.075
   g.x=px+g.h*sin(g.a)+g.w*.25*cos(g.a)
   g.y=py-g.h*cos(g.a)+g.w*.25*sin(g.a)
   if(t===1){g.state='contact';g.at=time+.047}
 }
 function move(g,dt){
   // Substep fast throws so even narrow navigation targets register.
   const steps=max(1,Math.ceil(hypot(g.vx,g.vy)*dt/5))
   for(let i=0;i<steps;i++){
     g.x+=g.vx*dt/steps;g.y+=g.vy*dt/steps
     const speed=hypot(g.vx,g.vy),x=g.x+g.h*g.vx/speed,y=g.y+g.h*g.vy/speed
     const main=gems[1]
     if(g.j&&main.state==='home'){
       const dx=x-main.x,dy=y-main.y
       if(((dx*cos(main.a)+dy*sin(main.a))/main.w)**2+((dy*cos(main.a)-dx*sin(main.a))/main.h)**2<.88){
         destroy(main);return
       }
     }
     if(g.y>=line||boxes.some(b=>g.x>=b.l&&g.x<=b.r&&g.y>=b.t&&g.y<=b.b)){
       destroy(g,g.x,min(g.y,line));return
     }
     if(y>=line||x<=0||x>=width||y<=0||boxes.some(b=>x>=b.l&&x<=b.r&&y>=b.t&&y<=b.b)){
       destroy(g,x,min(y,line));return
     }
   }
 }
 function draw(g,source){
   const b=g.button
   b.style.pointerEvents=g.state==='home'||g.state==='held'?'auto':'none'
   b.style.transform='translate('+(g.x-cx+170*scale-g.w)+'px,'+(g.y-cy+170*scale-g.h)+'px) rotate('+g.a+'rad)'
   if(g.state==='broken'||!source)return
   ctx.save();ctx.translate(g.x,g.y);ctx.rotate(g.a);ctx.globalAlpha=g.alpha
   if(g.state==='flight'||g.state==='dive'){
     const l=g.h*1.7,grad=ctx.createLinearGradient(0,-l,0,0)
     grad.addColorStop(0,g.color+'00');grad.addColorStop(1,g.color+'40')
     ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(-g.w*.65,0);ctx.lineTo(0,-l);ctx.lineTo(g.w*.65,0);ctx.fill()
   }
   const w=g.j?86:150,h=g.j?216:366
   ctx.drawImage(source,408+g.j*254-w,408-h,w*2,h*2,-w*scale/2.4,-h*scale/2.4,w*scale/1.2,h*scale/1.2)
   ctx.restore()
 }
 function frame(now){
   const dt=min(.045,(now-last)/1000);last=now;time+=dt
   const active=!reduce.matches
   if(active&&!drag&&time>=next&&scrollY<cy&&cy<scrollY+innerHeight){
     round++;next=time+8+random()*4
     for(const g of gems)if(g.j&&g.state==='home'){g.state='aim';g.at=time+.3+(g.j===(round%2?1:-1)?.18:0)}
   }
   for(const g of gems){
     if(g.state==='broken'&&time>=g.until){g.state='home';g.birth=time}
     if(g.state==='home'||g.state==='aim'){
       home(g)
       if(g.state==='aim'){
         const k=smooth(1-(g.at-time)/.3)
         g.y-=21*scale*k;g.a*=1-k
         if(time>=g.at)fire(g)
       }
     }
     if(g.state==='flight')move(g,dt)
     if(g.state==='dive')dive(g)
     if(g.state==='contact'&&time>=g.at)burst(g)
   }
   const age=time-camera
   const shift=active&&age<1.55?-min(innerHeight*.16,max(24,line-scrollY-innerHeight+30))*smooth(age/.44)*(1-smooth((age-.95)/.6)):0
   $('header').style.translate=$('main').style.translate=shift?'0 '+shift+'px':''
   ctx.clearRect(0,0,width,height)
   ctx.save();ctx.translate(0,shift)
   const source=video.readyState>=2?video:still.naturalWidth?still:null
   for(const g of gems)draw(g,source)
   shards=shards.filter(p=>drawShard(p,dt))
   ctx.restore()
   if(visible&&(active||drag||shards.length||gems.some(g=>g.state!=='home'||time-g.birth<.55)))raf=requestAnimationFrame(frame)
 }
 function resume(){
   cancelAnimationFrame(raf);last=performance.now()
   if(!visible||document.hidden||reduce.matches)video.pause()
   else video.play().catch(()=>{})
   if(visible&&!document.hidden)raf=requestAnimationFrame(frame)
 }
 for(const g of gems){
   const b=g.button
   b.onpointerdown=e=>{
     if(drag||e.button!==0||g.state!=='home')return
     for(const o of gems)if(o.state==='aim')o.state='home'
     b.setPointerCapture(e.pointerId)
     drag={g,id:e.pointerId,x:e.pageX,y:e.pageY,ox:g.x-e.pageX,oy:g.y-e.pageY,t:e.timeStamp,moved:false}
     g.state='held';next=time+10;resume()
   }
   b.onpointermove=e=>{
     if(drag?.id!==e.pointerId||drag.g!==g)return
     if(hypot(e.pageX-drag.x,e.pageY-drag.y)>4)drag.moved=true
     if(!drag.moved)return
     const dt=max(.008,(e.timeStamp-drag.t)/1000)
     drag.vx=(e.pageX-drag.x)/dt;drag.vy=(e.pageY-drag.y)/dt
     drag.x=e.pageX;drag.y=e.pageY;drag.t=e.timeStamp
     g.x=e.pageX+drag.ox;g.y=e.pageY+drag.oy
   }
   b.onpointerup=e=>{
     if(drag?.id!==e.pointerId||drag.g!==g)return
     const d=drag;drag=null
     const main=gems[1]
     if(g.j&&main.state==='home'&&hypot(g.x-main.x,g.y-main.y)<main.w*1.12){destroy(main);return}
     if(!d.moved){fire(g);return}
     if(g.y>=line||boxes.some(b=>g.x>=b.l&&g.x<=b.r&&g.y>=b.t&&g.y<=b.b)){
       destroy(g,g.x,min(g.y,line));return
     }
     let vx=d.vx,vy=d.vy
     if(hypot(vx,vy)<100||e.timeStamp-d.t>110){vx=g.x-cx-g.j*96*scale;vy=g.y-cy}
     const speed=hypot(vx,vy)
     if(speed<1){fire(g);return}
     const k=min(3200,max(1000,speed))/speed
     launch(g,vx*k,vy*k)
   }
   b.onlostpointercapture=()=>{if(drag?.g===g){drag=null;g.state='home'}}
   b.onclick=e=>{if(!e.detail&&g.state==='home'){fire(g);resume()}}
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(canvas)
 window.addEventListener('resize',()=>{layout();resume()})
 document.addEventListener('visibilitychange',resume)
 reduce.addEventListener('change',resume)
 still.onload=resume
 document.fonts.ready.then(()=>{layout();resume()})
 layout()
})()
