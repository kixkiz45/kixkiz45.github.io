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
 let particles=[],camera=-10
 const smooth=n=>{n=min(1,max(0,n));return n*n*(3-2*n)}
 function layout(){
   const r=host.getBoundingClientRect()
   scale=r.width/340;cx=r.left+r.width/2;cy=r.top+scrollY+r.height/2
   line=$('#work').getBoundingClientRect().top+scrollY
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
   g.alpha=smooth((time-g.birth)/.5)
   g.y-=scale*28*(1-g.alpha)
 }
 function burst(g,x=g.x,y=g.y){
   if(g.state==='broken')return
   if(drag?.g===g)drag=null
   g.state='broken';g.until=time+1.25+random()*.5
   for(let i=0;i<(g.j?40:70);i++){
     const k=random()*6.28,speed=(60+random()*340)*scale
     const f=(random()-.5)*1.7*g.h
     particles.push({x:i%2?x:g.x-f*sin(g.a),y:i%2?y:g.y+f*cos(g.a),
       vx:cos(k)*speed,vy:sin(k)*speed-95*scale,a:k,spin:random()*18-9,
       size:(2+random()**2*15)*scale,color:i%4?g.color:'#ffffff',age:0,life:.38+random()*.65})
   }
 }
 function destroy(g,x,y){
   if(!g.j)gems.forEach(o=>burst(o))
   else burst(g,x,y)
 }
 function launch(g,vx,vy){
   g.state='flight';g.vx=vx;g.vy=vy;g.start=time;g.alpha=1
   g.a=Math.atan2(-vx,vy)-.075
   if(vy>Math.abs(vx)&&time-camera>1)camera=time
 }
 function fire(g){
   if(!g.j){destroy(g);return}
   const n=max(0,round)%5
   const dx=[g.j*.12,-.48,-g.j*.3,.14,-.18][n]+(random()-.5)*.10
   const speed=max(600,(line-g.y)/.34)
   launch(g,speed*dx,speed)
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
   if(g.state==='flight'){
     const l=g.h*1.7,grad=ctx.createLinearGradient(0,-l,0,0)
     grad.addColorStop(0,g.color+'00');grad.addColorStop(1,g.color+'99')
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
   }
   const age=time-camera
   const shift=active&&age<.95?-min(26,innerHeight*.032)*smooth(age/.32)*(1-smooth((age-.32)/.63)):0
   $('main').style.translate=shift?'0 '+shift+'px':''
   ctx.clearRect(0,0,width,height)
   ctx.save();ctx.translate(0,shift)
   const source=video.readyState>=2?video:still.naturalWidth?still:null
   for(const g of gems)draw(g,source)
   particles=particles.filter(p=>{
     p.age+=dt;if(p.age>p.life)return false
     p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=650*scale*dt;p.a+=dt*p.spin
     ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.globalAlpha=1-(p.age/p.life)**2
     const s=p.size
     ctx.fillStyle=p.color;ctx.beginPath();ctx.moveTo(-s,0);ctx.lineTo(s,-s*.36);ctx.lineTo(s*.4,s*.42);ctx.fill()
     ctx.globalAlpha*=.5;ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(-s,0);ctx.lineTo(s,-s*.36);ctx.lineTo(0,0);ctx.fill();ctx.restore()
     return true
   })
   ctx.restore()
   if(visible&&(active||drag||particles.length||gems.some(g=>g.state!=='home'||time-g.birth<.55)))raf=requestAnimationFrame(frame)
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
 layout()
})()
