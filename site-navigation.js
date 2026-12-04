(() => {
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 640px)');
  const brand = document.querySelector('header.bar > a.brand');
  const plainClick = event => !event.defaultPrevented && event.button === 0 &&
    !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  const motion = () => lessMotion.matches ? 'instant' : 'smooth';
  const afterPaint = fn => requestAnimationFrame(() => requestAnimationFrame(fn));
  const openHome = (href, action) => {
    const next = new URL(href);
    next.searchParams.set('nav', action);
    next.hash = '';
    location.assign(next.href);
  };

  brand?.addEventListener('click', event => {
    if (!plainClick(event)) return;
    if (brand.getAttribute('href') === '#top') {
      event.preventDefault();
      if (location.hash) {
        const top = new URL(location.href);
        top.hash = '';
        history.pushState(null, '', top);
      }
      window.scrollTo({ top: 0, behavior: motion() });
    } else if (!lessMotion.matches) {
      event.preventDefault();
      openHome(brand.href, 'top');
    }
  });

  document.querySelector('[data-mobile-crew]')?.addEventListener('click', event => {
    if (!mobile.matches || !plainClick(event)) return;
    event.preventDefault();
    // Arrive without a fragment. A fragment on the initial load makes Safari
    // pick a position before its toolbar and the new page have settled.
    openHome(event.currentTarget.href, 'crew');
  });

  const destination = new URL(location.href);
  const action = destination.searchParams.get('nav');
  const crew = document.querySelector('main > #crew');
  if (!crew || !['crew', 'top'].includes(action)) return;
  destination.searchParams.delete('nav');
  destination.hash = action === 'crew' ? '#crew' : '';
  let interrupted = false;
  const interrupt = () => { interrupted = true; };
  for (const type of ['pointerdown', 'touchstart', 'wheel', 'keydown'])
    window.addEventListener(type, interrupt, { once: true, passive: true });

  window.addEventListener('pageshow', event => {
    if (event.persisted) return;
    afterPaint(() => {
      history.replaceState(history.state, '', destination);
      if (interrupted) return;
      if (action === 'top') {
        if (lessMotion.matches) return;
        // The logo still returns to the portfolio. Animate the final part
        // inside that document, even when the previous page was at its top.
        window.scrollTo({ top: 112, behavior: 'instant' });
        afterPaint(() => {
          if (!interrupted) window.scrollTo({ top: 0, behavior: motion() });
        });
        return;
      }

      if (!mobile.matches) {
        crew.scrollIntoView({ behavior: motion(), block: 'start' });
        return;
      }
      const alignCrew = behavior => {
        const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        // iPhone Safari extends page content behind the top browser UI.
        // Match the same inset as the already approved in-page crew link.
        const safariInset = matchMedia('(display-mode: browser)').matches &&
          CSS.supports('-webkit-touch-callout', 'none') ? 62 : 0;
        const framing = Math.min(132, Math.max(98, innerWidth * .305)) + padding - safariInset;
        const relativeY = crew.getBoundingClientRect().top - (window.visualViewport?.offsetTop ?? 0);
        if (Math.abs(relativeY - framing) > 3) {
          window.scrollTo({ top: window.scrollY + relativeY - framing, behavior });
        }
      };
      alignCrew(motion());
      // Once the animation and Safari's toolbar resize settle, recheck once.
      let last = null, stableAt = performance.now(), started = stableAt;
      function settle(time) {
        if (interrupted) return;
        const state = [window.scrollY, crew.offsetTop, window.visualViewport?.offsetTop ?? 0,
          window.visualViewport?.height ?? innerHeight].join(':');
        if (state !== last) { last = state; stableAt = time; }
        if (time - started > 1600 || (time - started > 240 && time - stableAt > 140)) {
          alignCrew('instant');
        } else {
          requestAnimationFrame(settle);
        }
      }
      requestAnimationFrame(settle);
    });
  }, { once: true });
})();
