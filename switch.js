(()=>{
const tabs=[...document.querySelectorAll('#switcher [role=tab]')]
const panels=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')))
function select(n,change=false){
tabs.forEach((t,i)=>{t.tabIndex=i===n?0:-1;t.setAttribute('aria-selected',i===n);panels[i].inert=i!==n;panels[i].setAttribute('aria-hidden',i!==n)})
if(change)history.replaceState(null,'','#'+panels[n].id)
syncReel()
}
tabs.forEach((t,i)=>{t.onclick=()=>select(i,true);t.onkeydown=e=>{let j=({ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3})[e.key];if(j!==undefined){e.preventDefault();tabs[j].focus();select(j,true)}}})
function restore(){let i=panels.findIndex(e=>location.hash==='#'+e.id);select(Math.max(0,i));if(i>=0)document.querySelector('#switcher').scrollIntoView({behavior:'instant'})}
restore();addEventListener('hashchange',restore)
})()
