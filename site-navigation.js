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

  // On the home page Safari can stop a long fragment scroll above the footer.
  // Aim at the actual contact heading and recheck after scrolling settles.
  const contact = document.querySelector('#contact h2');
  if (contact) {
    let run = 0;
    for (const type of ['touchstart', 'pointerdown', 'wheel', 'keydown', 'popstate']) {
      window.addEventListener(type, () => { run++; }, { passive: true });
    }
    const scrollToContact = keyboard => {
      const ticket = ++run;
      if (location.hash !== '#contact') history.pushState(null, '', '#contact');

      const scroller = document.scrollingElement || document.documentElement;
      const target = () => {
        const y = window.scrollY + contact.getBoundingClientRect().top;
        const inset = (window.visualViewport?.offsetTop ?? 0) +
          (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
        return Math.max(0, Math.min(y - inset, scroller.scrollHeight - scroller.clientHeight));
      };
      const finish = () => {
        if (keyboard) {
          contact.setAttribute('tabindex', '-1');
          contact.focus({ preventScroll: true });
        }
        if (Math.abs(window.scrollY - target()) > 3) {
          window.scrollTo({ top: target(), behavior: 'instant' });
        }
      };
      if (lessMotion.matches) { finish(); return; }
      window.scrollTo({ top: target(), behavior: 'smooth' });
      let previous = '', stable = performance.now(), started = stable;
      const confirmLanding = now => {
        if (ticket !== run) return;
        const state = [window.scrollY, target(), window.visualViewport?.height].join(':');
        if (state !== previous) { previous = state; stable = now; }
        if (now - started > 1600 ||
            (now - started > 320 && now - stable > 150)) finish();
        else requestAnimationFrame(confirmLanding);
      };
      requestAnimationFrame(confirmLanding);
    };
    for (const link of document.querySelectorAll('a[href="#contact"]')) {
      link.addEventListener('click', event => {
        if (!plainClick(event)) return;
        event.preventDefault();
        scrollToContact(event.detail === 0);
      });
    }
    document.addEventListener('site:contact', event => {
      event.preventDefault();
      scrollToContact(event.detail.keyboard);
    });
  }

  const scrollToTop = keyboard => {
    if (location.hash) {
      const top = new URL(location.href);
      top.hash = '';
      history.pushState(null, '', top);
    }
    if (keyboard) {
      const heading = document.querySelector('main h1');
      heading?.setAttribute('tabindex', '-1');
      heading?.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: motion() });
  };

  document.querySelector('.back-to-top')?.addEventListener('click', event => {
    if (!plainClick(event)) return;
    event.preventDefault();
    scrollToTop(event.detail === 0);
  });

  brand?.addEventListener('click', event => {
    if (!plainClick(event)) return;
    if (brand.getAttribute('href') === '#top') {
      event.preventDefault();
      if (window.scrollY <= 2) {
        if (location.hash) {
          const top = new URL(location.href);
          top.hash = '';
          history.replaceState(history.state, '', top);
        }
        location.reload();
        return;
      }
      scrollToTop(false);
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
