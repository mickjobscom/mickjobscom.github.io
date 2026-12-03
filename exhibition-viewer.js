(() => {
  const d = document.getElementById('photo-dialog');
  if (typeof d.showModal !== 'function') return;
  const photos = Array.from(document.querySelectorAll('[data-photo]'));
  const img = document.getElementById('photo-large');
  const label = document.getElementById('photo-title');
  let current = 0, origin = null;
  function show(index) {
    current = (index + photos.length) % photos.length;
    const link = photos[current];
    img.src = link.href;
    img.alt = link.querySelector('img').alt;
    label.textContent = document.documentElement.lang === "en"
      ? `Photo ${current + 1} of ${photos.length}`
      : `Кадр ${current + 1} из ${photos.length}`;
  }
  photos.forEach((link, index) => link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    origin = link;
    show(index);
    d.showModal();
  }));
  document.getElementById('photo-prev').onclick = () => show(current - 1);
  document.getElementById('photo-next').onclick = () => show(current + 1);
  d.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      show(current + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  d.addEventListener('close', () => origin?.focus({preventScroll:true}));
})();
