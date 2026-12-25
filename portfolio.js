const galleries=[
 ['StrideFound',['login','Sign in with a sample account'],['home','Choose a task'],['browse','Search campus reports'],['matches','Compare ranked matches'],['admin','Review a report']],
 ['Every Stem Teaches Me',['stem-notes','Notes · What would you take to a new city?'],['cover','Title screen'],['story','The chipped cup'],['puzzle','Flower arrangement'],['loom','The little loom'],['tree','The apple tree']],
 ['Fieldar',['fieldar','Start an investigation'],['study-kenya','Kenya · The last observed price narrowly beat the model on 1,477 test cases.'],['study-austin','Austin · The forecast of 240 requests fell below the 250-request alert threshold.'],['study-nyc','NYC · Deed filing estimates vs. recorded counts. Chart reconstructed from saved results.']],
 ['Gholdi',['gholdi-search','Conversational search for GhanaMoves']],
 ['End It',['endit-nigeria','Nigeria · Archived reports and historical estimates'],['endit-north','Northern Nigeria · Historical map overview'],['endit','Historical prototype screen · Not a live alert map']],
 ['Storyd',['storyd-seed','Story Seed'],['storyd-feature-inspiration','Inspiration Library']],
 ['Passage',['passage','Game preview'],['prints','Artwork']],
 ['GhanaMoves.com',['ghanamoves','A home away from home'],['gm-home-wide','Community notice board'],['gm-entertainment-wide','Entertainment'],['gm-news-wide','News']],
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

const prism=document.querySelector('.prism')
const motion=document.querySelector('#motion')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let playing=!reduced.matches,visible=false
function sync(){
 if(playing&&visible&&!document.hidden){
  prism.play().catch(error=>{
   if(error.name==='NotAllowedError'){playing=false;sync()}
  })
 }else prism.pause()
 motion.textContent=playing?'Ⅱ':'▶'
 motion.setAttribute('aria-label',playing?'Pause animation':'Play animation')
}
motion.onclick=()=>{playing=!playing;sync()}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(prism)
document.addEventListener('visibilitychange',sync)
reduced.onchange=()=>{playing=!reduced.matches;sync()}
sync()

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
