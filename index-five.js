(()=>{
 const btns=[...document.querySelectorAll('.pick')]
 function show(k){for(const b of btns){
 const id=b.getAttribute('aria-controls')
 b.setAttribute('aria-pressed',id===k)
 document.getElementById(id).hidden=id!==k
 }}
 for(const b of btns)b.onclick=()=>{const id=b.getAttribute('aria-controls');show(id);history.replaceState(null,'','#'+id)}
 function hash(){const id=location.hash.slice(1);if(btns.some(b=>b.getAttribute('aria-controls')===id)){show(id);document.querySelector('.work-index').scrollIntoView({block:'center',behavior:'instant'})}}
 addEventListener('hashchange',hash);hash()
})()
