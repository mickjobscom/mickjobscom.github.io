(() => {
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const brand = document.querySelector('header.bar > a.brand');

  brand?.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;

    const destination = new URL(brand.href);
    const localTop = brand.getAttribute('href') === '#top';
    if (!localTop && (window.scrollY <= 1 || lessMotion.matches)) return;

    event.preventDefault();
    if (localTop) {
      if (location.hash !== '#top') history.pushState(null, '', '#top');
      window.scrollTo({ top: 0, behavior: lessMotion.matches ? 'instant' : 'smooth' });
      return;
    }

    // On the gallery pages keep the logo's return-to-portfolio action.
    // Finish the scroll before swapping pages so the current view doesn't jump.
    const started = performance.now();
    const returnHome = () => {
      if (window.scrollY <= 1 || performance.now() - started > 950) {
        location.assign(destination.href);
      } else {
        requestAnimationFrame(returnHome);
      }
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
    requestAnimationFrame(returnHome);
  });

  // iPhone lays out a newly opened fragment with different browser chrome
  // than an in-page click. Match the visual framing only on this arrival.
  if (!matchMedia('(max-width: 640px)').matches ||
      !CSS.supports('-webkit-touch-callout', 'none') ||
      location.hash !== '#crew' || !document.referrer) return;
  const from = new URL(document.referrer);
  if (from.origin !== location.origin ||
      !/^\/exhibition(?:-en)?(?:\.html)?\/?$/.test(from.pathname)) return;

  const crew = document.querySelector('main > #crew');
  if (!crew) return;
  let interacted = false;
  const stop = () => { interacted = true; };
  window.addEventListener('pointerdown', stop, { once: true });
  window.addEventListener('touchstart', stop, { once: true, passive: true });
  window.addEventListener('keydown', stop, { once: true });

  window.addEventListener('pageshow', event => {
    if (event.persisted || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (interacted || location.hash !== '#crew') return;
      const framing = Math.min(132, Math.max(98, innerWidth * .305)) +
        (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
      const relativeTop = crew.getBoundingClientRect().top - (visualViewport?.offsetTop ?? 0);
      const end = window.scrollY + relativeTop - framing;
      if (Math.abs(relativeTop - framing) > 2) {
        window.scrollTo({ top: end, behavior: lessMotion.matches ? 'instant' : 'smooth' });
      }
    }));
  }, { once: true });
})();
