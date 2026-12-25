// Local coordinates use positive y down. Each crystal is a convex solid.
(() => {
const $=s=>document.querySelector(s),host=$('.sculpture'),canvas=$('#flight'),ctx=canvas.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const {cos,sin,PI,random,min,max,hypot}=Math
const clamp=x=>max(0,min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
function normal(a,b){
 const n=a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3])
 return n.map(v=>v/hypot(...n))
}
function mesh(w,h){
 const points=[[.23*w,-h,0],[-.27*w,h,0]],faces=[]
 for(const [y,r,o] of [[-.22,1,0],[-.16,1,.12],[.17,.88,.53]])
  for(let i=0;i<6;i++)points.push([r*w*cos(i*PI/3+o),y*h,r*w*sin(i*PI/3+o)])
 for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++)for(let k=j+1;k<points.length;k++){
   const a=points[i],b=points[j],c=points[k]
   let n=normal(sub(b,a),sub(c,a))
   if(dot(n,a)<0)n=n.map(v=>-v)
   if(points.every(p=>dot(n,sub(p,a))<.00001))faces.push({indices:[i,j,k],n,d:dot(n,a)})
 }
 return {points,faces}
}
const gems=[...host.querySelectorAll('button')].map((button,i)=>{
 const h=i===1?148:85,w=i===1?59:24
 return {button,j:i-1,h,w,...mesh(w,h),tint:[[.21,.68,.81],[.84,.94,1],[1,.61,.25]][i],
  state:'idle',rx:0,ry:(i-1)*.8,rz:.39,born:-1}
})
function rotate([x,y,z],a,b,c){
 const u=x*cos(b)+z*sin(b),v=z*cos(b)-x*sin(b)
 const q=y*cos(a)-v*sin(a)
 return [u*cos(c)-q*sin(c),q*cos(c)+u*sin(c),y*sin(a)+v*cos(a)]
}
// Render a real mesh into a transparent drawing buffer; trace secondary rays
// against the same set of face planes to get reflection and refraction.
function makeRenderer(){
 const surface=document.createElement('canvas')
 const gl=surface.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(kind,s){
   const obj=gl.createShader(kind)
   gl.shaderSource(obj,'#version 300 es\nprecision highp float;\n'+s)
   gl.compileShader(obj)
   if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj))
   gl.attachShader(program,obj)
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 point;
 layout(location=1) in vec3 normal;
 uniform float radius;
 out vec3 pos;flat out vec3 face;
 void main(){pos=point;face=normal;gl_Position=vec4(point.x/radius,-point.y/radius,-point.z/200.,1.);}`)
 shader(gl.FRAGMENT_SHADER,`
 in vec3 pos;flat in vec3 face;
 uniform vec4 planes[36];
 uniform vec3 tint;
 out vec4 pixel;
 float sq(float a){return a*a;}
 vec3 sky(vec3 ray,vec3 p){
  vec3 d=normalize(ray+p*.0024);
  float u=d.x+.29*d.y,v=d.y-.12*d.x;
  float light=4.*exp(-sq((u+.48)*9.)-sq((v+.34)*1.8))+5.*exp(-sq((u-.68)*23.)-sq(v*1.6))+2.1*exp(-sq((v+.85)*6.));
  return vec3(.012+.08*sq(d.y)+light)+vec3(.32,.64,1.)*(.35*max(0.,-d.y)+.9*exp(-sq((v-.67)*12.)))+vec3(1.,.48,.1)*1.25*exp(-sq((u+.91)*13.));
 }
 void main(){
  vec3 p=pos,N=face;if(N.z<=0.)discard;
  vec3 d=vec3(0,0,-1);
  float f=.06+.94*pow(max(0.,1.-N.z),5.);
  vec3 col=sky(reflect(d,N),p)*(vec3(f)+tint*(.28*(1.-f)))+tint*(.018+.18*max(0.,dot(N,vec3(-.55,-.8,.2))));
  d=refract(d,N,.645);
  vec3 weight=vec3(.72*(1.-f));
  for(int bounce=0;bounce<5;bounce++){
   float dist=10000.;vec3 n=vec3(0);
   for(int i=0;i<36;i++){
    vec4 plane=planes[i];float q=dot(plane.xyz,d);
    if(q>.00001){
     float k=(plane.w-dot(plane.xyz,p))/q;
     if(k<dist){dist=k;n=plane.xyz;}
    }
   }
   p+=dist*d;
   weight*=exp(-max(dist,0.)*.023*(1.04-tint));
   vec3 tr=refract(d,-n,1./.645);
   d=reflect(d,n);col+=weight*sky(d,p)*.115;
   if(dot(tr,tr)>.01){col+=weight*sky(tr,p)*.91;break;}
   weight*=.92;
  }
  col=max(col,vec3(0));
  pixel=vec4(pow(clamp((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),0.,1.),vec3(.49)),1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
 const uniform=k=>gl.getUniformLocation(program,k)
 const radius=uniform('radius'),tint=uniform('tint'),planes=uniform('planes[0]')
 surface.width=surface.height=640
 return (g,faces,points)=>{
   const size=min(640,Math.ceil(2*g.h*scale*1.25))
   gl.viewport(0,0,size,size);gl.clear(gl.COLOR_BUFFER_BIT)
   gl.uniform1f(radius,g.h+3);gl.uniform3fv(tint,g.tint)
   gl.uniform4fv(planes,new Float32Array(faces.flatMap(f=>[...f.n,f.d])))
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(faces.flatMap(f=>f.indices.flatMap(i=>[...points[i],...f.n]))),gl.DYNAMIC_DRAW)
   gl.drawArrays(gl.TRIANGLES,0,faces.length*3)
   const r=g.h+3
   ctx.drawImage(surface,0,640-size,size,size,-r,-r,r*2,r*2)
 }
}
let render
try{render=makeRenderer()}catch(error){console.warn(error)}
let scale,cx,cy,width,height,targets,pan=0,panStart=-5,depth=0
let time=0,last=0,raf,visible=false,drag,next=4,round=0,dust=[]
function layout(){
 const r=host.getBoundingClientRect()
 scale=r.width/340;cx=r.left+r.width/2;cy=r.top+scrollY+r.height/2-pan
 width=document.documentElement.clientWidth
 targets=[$('.visual.campus'),$('#end-it .visual'),$('#name'),...document.querySelectorAll('nav a')].filter(e=>e.offsetWidth).map(el=>{
   const b=el.getBoundingClientRect()
   return {el,x:b.x,y:b.y+scrollY-pan,w:b.width,h:b.height}
 })
 height=Math.ceil(targets[1].y+targets[1].h+200)
 const d=min(devicePixelRatio,1.4)
 canvas.width=width*d;canvas.height=height*d
 canvas.style.width=width+'px';canvas.style.height=height+'px';ctx.setTransform(d,0,0,d,0,0)
}
function draw(g){
 const b=g.button
 b.style.pointerEvents=['idle','held'].includes(g.state)?'auto':'none'
 if(g.state==='broken')return
 const {a,b:yaw,c}=g
 const transform=p=>rotate(p,a,yaw,c)
 const points=g.points.map(transform),faces=g.faces.map(f=>({...f,n:transform(f.n)}))

 // Project the silhouette for hit testing, even when looking down the long axis.
 const sorted=points.slice().sort((p,q)=>p[0]-q[0])
 function chain(list){
  const out=[]
  for(const p of list){
   while(out.length>1){
    const a=out.at(-2),b=out.at(-1)
    if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break
    out.pop()
   }
   out.push(p)
  }
  return out.slice(0,-1)
 }
 const hull=chain(sorted).concat(chain(sorted.reverse()))
 const r=g.h+3
 b.style.width=b.style.height=2*r*scale+'px'
 b.style.transform='translate('+(g.x-cx+(170-r)*scale)+'px,'+(g.y-cy+(170-r)*scale)+'px)'
 b.style.clipPath='polygon('+hull.map(p=>(r+p[0])*scale+'px '+(r+p[1])*scale+'px').join(',')+')'
 ctx.save();ctx.translate(g.x,g.y);ctx.scale(scale,scale);ctx.globalAlpha=smooth((time-g.born)/.56)
 if(render)render(g,faces,points)
 else for(const f of faces)if(f.n[2]>0){
   ctx.beginPath();for(const i of f.indices)ctx.lineTo(points[i][0],points[i][1])
   ctx.closePath()
   const shine=.18+Math.abs(sin(dot(f.n,[2,5,3])))**4
   ctx.fillStyle='rgb('+g.tint.map(x=>Math.round(255*(x*shine+.1))).join(',')+')'
   ctx.fill();ctx.strokeStyle='#ffffff55';ctx.lineWidth=.45;ctx.stroke()
 }
 ctx.restore()
}
function breakGlass(g){
 if(g.state==='broken')return
 if(drag?.g===g)drag=null
 // Sample the volume in local space. Fine grains lose momentum more rapidly.
 const count=g.j?72:340
 for(let i=0;i<count;i++){
   const y=random()*2-1,phi=random()*2*PI,r=g.w*Math.sqrt(random())*(1-.8*Math.abs(y))
   const [x0,y0]=rotate([r*cos(phi),y*g.h,r*sin(phi)],g.a,g.b,g.c)
   const size=.32+1.25*random()**3+(i%31===0?1.55:0)
   const speed=(25+random()*110)*scale
   dust.push({x:g.x+x0*scale,y:g.y+y0*scale,vx:(g.vx||0)*.064+cos(phi)*speed,
     vy:(g.vy||0)*.045+sin(phi)*speed-35*scale,size:size*scale,age:0,
     life:.42+random()*.79,phi,color:random()<.54?'#edf8ff':g.j<0?'#87cfe2':g.j?'#efc081':'#b8cddb'})
 }
 g.state='broken';g.until=time+1.65+random()*.45
}
function impact(g,all=false){
 if(all||!g.j)gems.forEach(breakGlass)
 else breakGlass(g)
}
function sprinkle(p,dt){
 p.age+=dt
 if(p.age>=p.life)return false
 const f=p.age/p.life,k=Math.exp(-dt*3.3/max(.6,p.size))
 p.vx*=k;p.vy=p.vy*k+dt*scale*280
 p.x+=dt*p.vx;p.y+=dt*p.vy
 const shine=Math.abs(sin(p.phi+p.age*9))**12
 ctx.globalAlpha=(1-smooth(f))*(.45+shine*.55)
 ctx.fillStyle=p.color
 ctx.beginPath();ctx.ellipse(p.x,p.y,p.size*(.4+shine*.55),p.size*.42,p.phi+p.age*4,0,2*PI);ctx.fill()
 return true
}
function launch(g,vx,vy){
 g.state='flight';g.vx=vx;g.vy=vy;g.travel=Infinity
 g.a=0;g.b=0;g.c=Math.atan2(-vx,vy)-Math.atan2(.27*g.w,g.h)
 g.reach=hypot(.27*g.w,g.h)*scale
}
function aim(g,target){
 if(!g.j){impact(g);return}
 const t=target||targets[random()<.5?0:1]
 const tx=t.x+t.w*(.19+random()*.62),ty=t.y+t.h*(t.el.matches('.visual')?.085:.45)
 const dx=tx-g.x,dy=ty-g.y,len=hypot(dx,dy)
 const seconds=min(.62,max(.29,len/1850))
 launch(g,dx/seconds,dy/seconds)
 g.travel=max(0,len-g.reach)
 if(dy>0&&!reduced.matches&&time-panStart>1.4){
   panStart=time;depth=min(innerHeight*.32,max(28,ty+60-scrollY-innerHeight))
 }
}
function inside(x,y,t){return x>=t.x&&x<=t.x+t.w&&y>=t.y&&y<=t.y+t.h}
function hitsCore(g,x,y){
 const main=gems[1]
 if(!g.j||main.state!=='idle')return false
 return main.faces.every(f=>{
   const n=rotate(f.n,main.a,main.b,main.c)
   return n[0]*(x-main.x)+n[1]*(y-main.y)<=scale*(f.d+Math.abs(n[2])*main.w*.4)
 })
}
function move(g,dt){
 const speed=hypot(g.vx,g.vy),ux=g.vx/speed,uy=g.vy/speed
 const guided=Number.isFinite(g.travel)
 let distance=dt*speed
 while(distance>0){
   const step=min(distance,g.travel,5)
   g.x+=ux*step;g.y+=uy*step;g.travel-=step;distance-=step
   const x=g.x+ux*g.reach,y=g.y+uy*g.reach
   if(!guided&&hitsCore(g,x,y)){impact(g,true);return}
   if(g.travel<=0||(!guided&&(x<0||x>width||y<0||y>height-125||targets.some(t=>inside(x,y,t))))) {
     g.state='contact';g.at=time+.045;return
   }
 }
}
function frame(now){
 const dt=min(.05,(now-last)/1000);last=now;time+=dt
 const active=!reduced.matches
 if(active&&!drag&&!document.querySelector('dialog[open]')&&time>=next&&cy>scrollY&&cy<scrollY+innerHeight){
   const reverse=round%2,alternate=round%3===2
   next=time+9+random()*4
   for(const g of gems)if(g.j&&g.state==='idle'){
     const i=g.j<0?0:1
     g.target=targets[alternate&&i===reverse?2+Math.floor(random()*(targets.length-2)):i^reverse]
     g.state='aim';g.at=time+.27+(i===reverse?0:.25+random()*.23)
   }
   round++
 }
 for(const g of gems){
   if(g.state==='broken'&&time>=g.until){g.state='idle';g.born=time;g.parked=false}
   if(g.state==='idle'||g.state==='aim'){
     const t=active?time:0
     if(!g.parked){
       g.x=cx+scale*(96*g.j+4*sin(t+g.j));g.y=cy+scale*((g.j?-22+18*g.j:0)+6*sin(t+g.j))
     }
     g.a=g.rx;g.b=g.ry+.38*sin(t+g.j);g.c=g.rz+.055*sin(t)
     g.vx=g.vy=0
     if(g.state==='aim'&&time>=g.at)aim(g,g.target)
   }
   if(g.state==='flight')move(g,dt)
   if(g.state==='contact'&&time>=g.at)impact(g)
 }
 const age=time-panStart
 pan=active&&age<1.9?-depth*smooth(age/.43)*(1-smooth((age-1.22)/.68)):0
 $('header').style.translate=$('main').style.translate=pan?'0 '+pan+'px':''
 ctx.clearRect(0,0,width,height)
 ctx.save();ctx.translate(0,pan)
 for(const g of gems)draw(g)
 dust=dust.filter(p=>sprinkle(p,dt))
 ctx.restore()
 if((visible||drag)&&(active||drag||dust.length||gems.some(g=>g.state!=='idle'||time-g.born<.6)))raf=requestAnimationFrame(frame)
}
function resume(){
 cancelAnimationFrame(raf);last=performance.now()
 if((visible||drag)&&!document.hidden)raf=requestAnimationFrame(frame)
}
function turn(g,dx,dy,roll=0){
 g.rx-=dy*.012;g.ry+=dx*.012;g.rz+=roll
 g.a-=dy*.012;g.b+=dx*.012;g.c+=roll
}
for(const g of gems){
 const button=g.button
 button.oncontextmenu=e=>e.preventDefault()
 button.onpointerdown=e=>{
   if(drag){
     if(drag.g===g&&e.pointerType==='touch'){
       button.setPointerCapture(e.pointerId)
       drag.second=e.pointerId;drag.rotate=true;drag.sx=e.pageX;drag.sy=e.pageY
     }
     return
   }
   if(!['idle','aim'].includes(g.state))return
   for(const o of gems)if(o.state==='aim')o.state='idle'
   button.setPointerCapture(e.pointerId)
   drag={g,id:e.pointerId,x:e.pageX,y:e.pageY,stamp:e.timeStamp,rotate:e.shiftKey||e.button===2,moved:false}
   g.state='held';next=time+12;resume()
 }
 button.onpointermove=e=>{
   const d=drag
   if(!d||d.g!==g)return
   if(e.pointerId===d.second){
     const angle=(x,y)=>Math.atan2(y-d.y,x-d.x)
     turn(g,e.pageX-d.sx,e.pageY-d.sy,angle(e.pageX,e.pageY)-angle(d.sx,d.sy))
     d.sx=e.pageX;d.sy=e.pageY;return
   }
   if(e.pointerId!==d.id)return
   const dx=e.pageX-d.x,dy=e.pageY-d.y
   if(!d.moved&&hypot(dx,dy)<3)return
   d.moved=true
   if(d.rotate||e.shiftKey||e.altKey){
     d.rotate=true
     if(e.altKey)turn(g,0,0,dx*.012)
     else turn(g,dx,dy)
   }else{
     const dt=max(.008,(e.timeStamp-d.stamp)/1000)
     g.x=min(width,max(0,g.x+dx));g.y=min(height,max(0,g.y+dy))
     g.vx=dx/dt;g.vy=dy/dt
     g.c=g.rz+max(-.24,min(.24,g.vx*.00012))
   }
   d.x=e.pageX;d.y=e.pageY;d.stamp=e.timeStamp
 }
 button.onpointerup=e=>{
   if(!drag||drag.g!==g||drag.id!==e.pointerId)return
   const d=drag;drag=null
   if(d.rotate){g.state='idle';return}
   if(!d.moved){aim(g);return}
   if(hitsCore(g,g.x,g.y)){impact(g,true);return}
   if(targets.some(t=>inside(g.x,g.y,t))){impact(g);return}
   const speed=hypot(g.vx,g.vy)
   if(speed<390||e.timeStamp-d.stamp>100){
     g.state='idle';g.parked=true;return
   }
   const factor=min(3400,max(960,speed))/speed
   launch(g,g.vx*factor,g.vy*factor)
 }
 button.onlostpointercapture=e=>{
   if(drag?.id===e.pointerId){drag=null;g.state='idle'}
 }
 button.onkeydown=e=>{
   if(!e.key.startsWith('Arrow'))return
   e.preventDefault()
   const x=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
   const y=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0
   turn(g,e.shiftKey?0:x*12,y*12,e.shiftKey?x*.15:0);next=time+12;resume()
 }
 button.onclick=e=>{if(!e.detail&&g.state==='idle'){aim(g);resume()}}
}
// A second touch can land outside the narrow silhouette.
host.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&drag&&drag.id!==e.pointerId&&!drag.second){
   drag.g.button.setPointerCapture(e.pointerId)
   drag.second=e.pointerId;drag.rotate=true;drag.sx=e.pageX;drag.sy=e.pageY
 }
})
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(canvas)
window.addEventListener('resize',()=>{for(const g of gems)g.parked=false;layout();resume()})
document.fonts.ready.then(()=>{layout();resume()})
document.addEventListener('visibilitychange',resume)
reduced.addEventListener('change',resume)
layout()
})()
