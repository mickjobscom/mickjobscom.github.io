(() => {
  const d = document.getElementById('viewer');
  if (typeof d?.showModal !== 'function') return;
  const items = Array.from(document.querySelectorAll('[data-work]'));
  if (!items.length) return;
  const label = document.getElementById('art-name');
  const count = document.getElementById('art-count');
  const img = document.getElementById('large');
  const apple = document.getElementById('apple-signal');
  const status = document.getElementById('art-status');
  const inquiry = document.getElementById('art-inquiry');
  let current = 0, origin = null, touch = null;
  const show = index => {
    d.classList.remove("apple-entry");
    current = (index + items.length) % items.length;
    const link = items[current];
    label.textContent = link.dataset.work;
    count.textContent = `${current + 1} / ${items.length}`;
    img.alt = link.querySelector('img').alt;
    img.src = link.href;
    const available = link.dataset.available !== 'false';
    status.textContent = link.closest('.work').querySelector('.work-status').textContent;
    status.classList.toggle('unavailable', !available);
    inquiry.hidden = !available;
    if (!available && document.activeElement === inquiry) document.getElementById('art-next').focus();
  };
  const open = (index, trigger, reveal = false) => {
    origin = trigger;
    show(index);
    d.classList.toggle('apple-entry', reveal);
    d.showModal();
  };
  if (apple) {
    const first = items.findIndex(a => a.dataset.work === 'Mick I');
    apple.hidden = false;
    apple.addEventListener('click', () => open(Math.max(first, 0), apple, true));
  }
  items.forEach((a, i) => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    open(i, a);
  }));
  document.getElementById('art-prev').onclick = () => show(current - 1);
  document.getElementById('art-next').onclick = () => show(current + 1);
  d.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      show(current + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  img.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  img.addEventListener('touchcancel', () => { touch = null; });
  img.addEventListener('touchend', e => {
    const start = touch;
    touch = null;
    if (!start || e.touches.length || e.changedTouches.length !== 1) return;
    const end = e.changedTouches[0];
    const x = end.clientX - start.clientX, y = end.clientY - start.clientY;
    if (Math.abs(x) > 45 && Math.abs(x) > 1.4 * Math.abs(y)) show(current + (x < 0 ? 1 : -1));
  }, {passive:true});
  d.addEventListener('click', e => {
    if (e.target !== d) return;
    const b = d.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) d.close();
  });
  inquiry.addEventListener('click', event => {
    if (!d.open || inquiry.hidden) return;
    const keyboard = event.detail === 0;
    d.close('inquiry');
    // Wait for the dialog and its previous focus to leave the top layer.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (d.open) return;
      if (!document.dispatchEvent(new CustomEvent('site:contact', {
        cancelable: true, detail: { keyboard }
      }))) return;
      const contact = document.getElementById('contact');
      if (!contact) return;
      if (location.hash !== '#contact') history.pushState(null, '', '#contact');
      contact.scrollIntoView();
    }));
  });
  d.addEventListener('close', () => {
    touch = null;
    d.classList.remove('apple-entry');
    if (d.returnValue !== 'inquiry') origin?.focus({preventScroll:true});
    d.returnValue = '';
  });
})();
