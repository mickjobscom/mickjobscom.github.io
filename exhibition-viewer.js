(() => {
  const d = document.getElementById('photo-dialog');
  if (typeof d.showModal !== 'function') return;
  const photos = Array.from(document.querySelectorAll('[data-photo]'));
  const img = document.getElementById('photo-large');
  const video = document.getElementById('photo-video');
  const label = document.getElementById('photo-title');
  const caption = document.getElementById('photo-performance-caption');
  const videoFallback = video?.querySelector('a');
  let activeVideo = null;
  let current = 0, origin = null, touch = null;
  function show(index) {
    current = (index + photos.length) % photos.length;
    const link = photos[current];
    const isVideo = link.dataset.kind === 'video' && video;
    if (video) {
      video.pause();
      video.hidden = !isVideo;
      if (isVideo) {
        const videoLabel = link.getAttribute('aria-label');
        if (activeVideo !== link.href) {
          video.poster = link.querySelector('img').src;
          video.src = link.dataset.videoHdr && video.canPlayType('video/mp4; codecs="hvc1.2.4.L123.B0"')
            ? link.dataset.videoHdr
            : link.href;
          if (videoFallback) videoFallback.href = link.href;
          activeVideo = link.href;
        }
        video.setAttribute('aria-label', videoLabel || '');
      }
    }
    if (caption) {
      const description = isVideo && link.id === 'performance' ? link.getAttribute('aria-label') : null;
      caption.textContent = description || '';
      caption.hidden = !description;
    }
    img.hidden = Boolean(isVideo);
    if (!isVideo) {
      img.src = link.href;
      img.alt = link.querySelector('img').alt;
    }
    label.textContent = document.documentElement.lang === "en"
      ? `Frame ${current + 1} of ${photos.length}`
      : `Кадр ${current + 1} из ${photos.length}`;
  }
  video?.addEventListener('error', () => {
    const link = photos[current];
    if (!link?.dataset.videoHdr || !video.src.endsWith('/' + link.dataset.videoHdr)) return;
    video.src = link.href;
  });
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
    if (e.target === video) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      show(current + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  [img, video].filter(Boolean).forEach(media => {
  media.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  media.addEventListener('touchcancel', () => { touch = null; });
  media.addEventListener('touchend', e => {
    const start = touch;
    touch = null;
    if (!start || e.touches.length || e.changedTouches.length !== 1) return;
    const end = e.changedTouches[0];
    const x = end.clientX - start.clientX, y = end.clientY - start.clientY;
    if (Math.abs(x) > 45 && Math.abs(x) > 1.4 * Math.abs(y)) show(current + (x < 0 ? 1 : -1));
  }, {passive:true});
  });
  d.addEventListener('close', () => {
    video?.pause();
    touch = null;
    origin?.focus({preventScroll:true});
  });
})();
