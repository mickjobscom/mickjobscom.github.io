const gallery=[...document.querySelectorAll('.card a.photo')];
const viewer=document.querySelector('dialog');
const image=viewer.querySelector('img');
const caption=viewer.querySelector('#viewer-title');
const detail=viewer.querySelector('#viewer-detail');
const statusLabel=viewer.querySelector('#viewer-status');
const position=viewer.querySelector('#viewer-position');
let active=0, previousFocus=null;
function show(n){
 active=(n+gallery.length)%gallery.length;
 const link=gallery[active];
 image.src=link.href;
 image.alt=link.querySelector('img').alt;
 caption.textContent=link.dataset.title;
 detail.textContent=link.dataset.detail;
 statusLabel.textContent=link.dataset.status;
 position.textContent=(active+1)+" / "+gallery.length;
}
document.querySelectorAll('[data-work]').forEach(link=>link.addEventListener('click',event=>{
 if(typeof viewer.showModal!=='function'||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
 event.preventDefault();
 previousFocus=link;show(Number(link.dataset.work));viewer.showModal();
}));
viewer.querySelector('[data-prev]').addEventListener('click',()=>show(active-1));
viewer.querySelector('[data-next]').addEventListener('click',()=>show(active+1));
viewer.addEventListener('keydown',event=>{
 if(event.key==='ArrowLeft'){event.preventDefault();show(active-1);}
 if(event.key==='ArrowRight'){event.preventDefault();show(active+1);}
});
let swipeStart=null;
image.addEventListener('touchstart',event=>{
 swipeStart=event.touches.length===1 ? event.touches[0] : null;
},{passive:true});
image.addEventListener('touchmove',event=>{
 if(event.touches.length!==1) swipeStart=null;
},{passive:true});
image.addEventListener('touchcancel',()=>{swipeStart=null;},{passive:true});
image.addEventListener('touchend',event=>{
 const start=swipeStart;
 swipeStart=null;
 if(!start||event.touches.length) return;
 const end=Array.from(event.changedTouches).find(touch=>touch.identifier===start.identifier);
 if(!end) return;
 const dx=end.clientX-start.clientX, dy=end.clientY-start.clientY;
 if(Math.abs(dx)>=42 && Math.abs(dx)>Math.abs(dy)*1.5) show(active+(dx<0?1:-1));
},{passive:true});
viewer.addEventListener('close',()=>{swipeStart=null;previousFocus?.focus();});
