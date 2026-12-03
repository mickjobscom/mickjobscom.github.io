(() => {
  const d=document.getElementById('viewer');
  if (typeof d.showModal!=='function') return;
  const title=document.getElementById('art-name'), img=document.getElementById('large');
  let active;
  document.querySelectorAll('[data-work]').forEach(a=>a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    e.preventDefault(); active=a; title.textContent=a.dataset.work; img.src=a.href; img.alt=a.querySelector('img').alt; d.showModal();
  }));
  d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close();}});
  document.getElementById('art-inquiry').addEventListener('click',()=>{d.close('inquiry'); location.hash='contact'; document.getElementById('contact').querySelector('a').focus({preventScroll:true});});
  d.addEventListener('close',()=>{if(d.returnValue!=='inquiry')active?.focus({preventScroll:true});d.returnValue='';});
})();
