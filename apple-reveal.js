(() => {
  const button = document.getElementById('apple-signal');
  const dialog = document.getElementById('hidden-signal');
  if (!button || typeof dialog?.showModal !== 'function') return;
  button.hidden = false;
  button.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => button.focus({preventScroll:true}));
})();
