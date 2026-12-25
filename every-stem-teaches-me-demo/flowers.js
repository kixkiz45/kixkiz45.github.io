// A fictional family of paper dahlias. The plant's compact seed record drives the artwork.
const wild={
 C:[345,8,2,.94,0,0,11],D:[48,21,2,.48,1,1,23],S:[42,29,3,.56,2,2,37],
 V:[269,5,2,1.24,0,3,49],P:[9,6,2,1.32,1,4,57],B:[211,7,2,.92,2,5,69],
 ruby:[8,16,6,.72,2,0,41],pearl:[321,13,5,.84,0,1,7],sun:[38,18,4,.62,1,2,13],dusk:[273,14,6,.7,0,3,79]
}
function rng(seed){
 let a=seed|0
 return ()=>{a=(a+0x6d2b79f5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}
}
const pi=Math.PI,tau=2*pi
const mix=(a,b,u)=>a+(b-a)*u
const clip=(a,x,b)=>Math.min(b,Math.max(a,x))
function gradient(g,points,colors,radial=false){
 const fill=radial?g.createRadialGradient(...points):g.createLinearGradient(...points)
 colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));return fill
}
function line(g,d,stroke,width=1){
 g.strokeStyle=stroke;g.lineWidth=width;g.stroke(new Path2D(d))
}
function oval(g,x,y,r,c,ry=r){g.beginPath();g.ellipse(x,y,r,ry,0,0,tau);g.fillStyle=c;g.fill()}
function surface(w,h){
 const canvas=document.createElement('canvas');canvas.width=w*3;canvas.height=h*3
 const g=canvas.getContext('2d');g.scale(3,3);return g
}
function leafArt(){
 const g=surface(115,61);g.translate(3,31)
 const path=new Path2D('M0 0 Q20 -18 32 -18 L29 -20 Q47 -24 59 -21 L55 -24 Q79 -24 91 -12 L88 -15 L109 -6 Q76 -3 64 13 L63 10 Q48 22 34 15 L36 19 Q14 14 0 0')
 g.fillStyle=gradient(g,[40,-23,49,23],['#e7d97a','#8baf40','#416c2e','#214525','#587336']);g.fill(path)
 g.save();g.clip(path)
 for(let i=1;i<13;i++){
 const x=i*7,y=-4*Math.sin(i*.24)
 line(g,`M${x} ${y}q8 -15 36 -19 M${x} ${y}q9 9 24 18`,'#f8ed897d',.65)
 }
 g.restore();line(g,'M0 0 Q54 -10 108 -6','#c4c77a',1.7);line(g,'M14 -13 Q39 -26 75 -20','#ffed957e',1.2)
 return g.canvas
}
const leaf=leafArt(),artCache=new Map()
function bloomArt(genome,kind){
 const key=kind+genome.join(',')
 if(artCache.has(key))return artCache.get(key)
 const [h,n,layers,width,,,seed]=genome,r=rng(seed),g=surface(260,260)
 g.translate(130,130)
 const center=kind==='S'?43:kind==='P'?21:layers>3?11:kind==='D'?24:16
 for(let z=0;z<layers;z++){
 const count=Math.round(n*(1-z/(layers+2)*.59)),base=106*Math.pow(layers>3?.79:kind==='S'?.91:.85,z)
 for(let j=0;j<count;j++){
 const angle=tau*(j+.45*z+(r()-.5)*.16)/count+seed*.13
 const light=Math.cos(angle+.62),L=base*(.94+r()*.12)
 const w=L*width*(layers>3?.32:.39)*(1+r()*.14)
 const fold=(r()-.5)*w*.62,point=(layers>3&&seed%4!==3)||kind==='S'||kind==='B'
 const H=h+(genome[7]>=3&&j%3===0?38:0)+8*light+r()*7-4-z*1.7
 const color=(lum,sat=85)=>'hsl('+H+' '+sat+'% '+clip(9,lum+(kind==='D'?27:0)+light*11-z*1.65,98)+'%)'
 g.save();g.rotate(angle);g.translate(0,-center*.28)
 const p=new Path2D()
 p.moveTo(0,0)
 p.bezierCurveTo(-w*.16,-L*.3,-w*1.17,-L*.69,-w*.65,-L*.89)
 if(point){p.quadraticCurveTo(-w*.18,-L*.98,fold,-L*1.04);p.quadraticCurveTo(w*.43,-L*.91,w*.54,-L*.9)}
 else {for(let q=0;q<6;q++){const k=q/6;p.quadraticCurveTo(w*(-.65+1.3*(k+.08)),-L*(.94+.11*Math.sin(pi*k)),w*(-.65+1.3*(k+1/6)),-L*(.89+.11*Math.sin(pi*(k+1/6))))}}
 p.bezierCurveTo(w*1.08,-L*.61,w*.26,-L*.27,0,0);p.closePath()
 g.shadowColor='#4613288c';g.shadowOffsetX=3;g.shadowOffsetY=6;g.shadowBlur=9
 g.fillStyle=gradient(g,[0,0,fold,-L],[color(12),color(23),color(40),color(56),color(77)]);g.fill(p)
 g.shadowColor='transparent'
 if(genome[7]>=4){g.strokeStyle='#ffe7ae';g.lineWidth=1.5;g.stroke(p)}
 g.clip(p)
 g.fillStyle=gradient(g,[-w*.78,-L*.6,w*.8,-L*.65],['#ffefac9c','#ffcd951c','#70153230','#54112662','#ffedb78c']);g.fill(p)
 for(let v=0;v<22;v++){
 const k=(v-10.5)/12,t=k*w
 line(g,`M0 0 Q${t*.8+fold} ${-L*.76} ${t+fold*.4} ${-L*(.82+r()*.25)}`,v%3?'#fffbb336':'#80272c29',.23+r()*.8)
 }
 g.beginPath();g.moveTo(fold,-L);g.bezierCurveTo(-w*.7,-L*.92,-w*.7,-L*.6,0,0);g.quadraticCurveTo(-w*.25,-L*.66,fold,-L)
 g.fillStyle=gradient(g,[0,-L,0,-L*.4],['#fffad688','#ffca7444','#61172717']);g.fill()
 g.strokeStyle=color(83,94);g.lineWidth=.82;g.stroke(p)
 line(g,`M0 0Q${fold+w*.4} ${-L*.63} ${fold} ${-L}`,'#fff3c586',1)
 for(let k=0;k<27;k++)oval(g,(r()-.5)*w*1.5,-L*(.2+r()*.79),r()*.85,'#ffe39259')
 g.restore()
 }
 }
 const dark=kind==='S'||kind==='P'
 oval(g,0,0,center+2,gradient(g,[-6,-8,0,0,0,center+4],dark?['#78492a','#301326','#8d4310']:['#fff18c','#f9aa17','#9e330c'],true))
 for(let i=0,N=Math.max(82,center*12);i<N;i++){
 const a=i*2.39996323,d=Math.sqrt(i/N)*center,x=d*Math.cos(a),y=d*Math.sin(a),s=.7+r()*1.7
 oval(g,x,y,s,dark?'#301820':'#c5560f')
 oval(g,x-.45,y-.8,s*.72,dark&&i<N*.83?'#a06a38':i%3?'#fff18b':'#ffb120')
 }
 if(artCache.size>32)artCache.delete(artCache.keys().next().value)
 artCache.set(key,g.canvas);return g.canvas
}
function stem(id,stage=3,kind='hybrid'){
 const genes=typeof id==='string'?wild[id]:id
 return '<canvas class="flower plant" width="520" height="724" data-kind="'+kind+'" data-dna="'+genes.join(',')+'" data-stage="'+stage+'" aria-hidden="true"></canvas>'
}
function flower(id){return stem(id,3,id)}
function renderPlant(canvas,t,growth=+canvas.dataset.stage){
 const dna=canvas.dataset.dna.split(',').map(Number),seed=dna[6],stage=+canvas.dataset.stage
 const g=canvas.getContext('2d'),phase=(seed%17)*.45
 const wind=data.still?0:Math.sin(t*1.2+phase*.42)*6+Math.sin(t*.62)*8+Math.sin(t*2.37+phase)*2
 const x=130+wind,y=mix([296,223,157,126][stage],[223,157,126,126][stage],growth-stage),bend=18*Math.cos(phase)+wind*.5
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,260,362)
 const stalk=`M130 365 Q${130+bend} ${y+48} ${x} ${y}`
 line(g,stalk,'#264224',8);line(g,stalk,'#718741',5)
 g.translate(-2,0);line(g,stalk,'#d6d270',1.2);g.translate(2,0)
 for(let j=0;j<4;j++){
 const f=.15+j*.18,X=130+2*f*(1-f)*bend+f*f*wind,Y=(1-f)**2*365+2*f*(1-f)*(y+48)+f*f*y
 let scale=(.4+.55*Math.min(1,growth))*(1-j*.092)*(j<2?1:Math.min(1,growth))
 if(!scale)continue
 g.save();g.translate(X,Y);g.scale(j%2?scale:-scale,scale);g.rotate(-.38-.12*j+.15*Math.sin(phase+j)+wind*.009);g.drawImage(leaf,-2,-31,115,61);g.restore()
 }
 if(growth<=1)return
 g.save();g.translate(x,y);g.rotate(wind*.008+Math.cos(phase)*.11)
 const size=growth<2?.32*(growth-1):.32+.68*(growth-2)
 g.scale(size,size*(.88+.045*Math.sin(phase)+wind*.001))
 g.drawImage(bloomArt(dna,canvas.dataset.kind),-130,-130,260,260)
 g.restore()
}
