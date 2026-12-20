(() => {
  const compactStyles = new URL('compact-touch.css?v=toolbar-reset', document.currentScript.src).href;

  const fromLibrary = new URLSearchParams(location.search).get('from') === 'library';
  if (fromLibrary) {
    const productionStyles = document.createElement('style');
    productionStyles.textContent = 'details:is(#printed, #appendix, #full-source) { display: none !important; }';
    productionStyles.textContent += `
      html:root { background-color:#fcf9f3; color:#391d24 }
      body .title-bar, body #tune-buttons button[aria-pressed="true"] { background-color:#701930; color:#fffaf1 }
      body .back { color:#f2cf94 }
      body .language select { color:#391d24 }
      body #status { color:#73575c }
      body text.phrase, body .phrase { fill:#701930 }
      body .lane-label { fill:#73575c }
      body #source-text { color:#701930 }
      body .lyrics, body .voice-label { background-color:#faf3e9; color:#391d24 }
      body .lyrics + .lyrics { background-color:#f7ecda }
      body #choir-frame:fullscreen, body #choir-frame.expanded { background-color:#fcf9f3 }
    `;
    document.head.append(productionStyles);
  }

  const navigation = window.choirSongNavigation || new URLSearchParams(location.search);
  const libraryEntry = new URL('../choir.html', document.currentScript.src);
  window.choirProductionSwipes = fromLibrary;

  window.openAdjacentChoirSong = (direction, language) => {
    const id = navigation.get(direction > 0 ? 'nextSong' : 'previousSong');
    if (!/^(?:KK-0\d{3}|DOX-0\d{2}|MC26-\d{3})$/.test(id ?? '')) return;
    const url = new URL(libraryEntry);
    url.searchParams.set('id', id);
    url.searchParams.set('swiped', '1');
    url.searchParams.set('edge', direction > 0 ? 'first' : 'last');
    if (document.fullscreenElement ||
        document.getElementById('choir-frame')?.classList.contains('expanded') ||
        document.documentElement.classList.contains('focus-mode')) {
      url.searchParams.set('expanded', '1');
    }
    if (language === 'malayalam' || language === 'manglish') url.searchParams.set('lyrics', language);
    if (navigation.has('order')) {
      url.searchParams.set('order', navigation.get('order'));
      url.searchParams.set('position', String(Number(navigation.get('position')) + direction));
    }
    if (navigation.get('returnToService') === '1') url.hash = location.hash;
    location.assign(url);
  };

  window.attachChoirServiceNavigation = (container, libraryLink, stanza, getLanguage) => {
    if (navigation.get('returnToService') !== '1' || !location.hash) return;
    const url = new URL('service.html?view=2', libraryEntry);
    url.searchParams.set('song', navigation.get('position'));
    url.hash = location.hash;
    function setBackLink(link) {
      link.href = url;
      link.textContent = '‹ Back to Service List';
    }
    if (libraryLink) setBackLink(libraryLink);
    const footer = document.createElement('nav');
    footer.setAttribute('aria-label', 'Service List navigation');
    footer.style.cssText = 'display:flex;flex-wrap:nowrap;justify-content:flex-end;align-items:center;gap:8px;padding:8px 12px 8px 48px;background:#f7ecda;color:#701930';
    const back = document.createElement('a');
    const actionStyle = 'min-width:0;overflow-wrap:anywhere;text-align:center;font:inherit;color:inherit;background:white;border:1px solid #a4b4c8;border-radius:.4rem;padding:.38rem .5rem';
    back.style.cssText = actionStyle + ';text-decoration:none';
    setBackLink(back);
    footer.append(back);
    const nextLabel = navigation.get('nextLabel');
    if (nextLabel) {
      const next = document.createElement('button');
      next.type = 'button';
      next.style.cssText = actionStyle;
      next.textContent = `Next: ${nextLabel} →`;
      next.addEventListener('click', () => window.openAdjacentChoirSong(1, getLanguage()));
      footer.append(next);
      if (stanza) {
        const update = () => { next.hidden = stanza.selectedIndex !== stanza.options.length - 1; };
        stanza.addEventListener('change', update);
        const nextStanza = document.getElementById('next');
        if (nextStanza) new MutationObserver(update).observe(nextStanza, {
          attributes: true, attributeFilter: ['disabled'],
        });
        update();
      }
    }
    container.append(footer);
  };

  function enableCompactLayout(viewer) {
    const frame = viewer.closest('#choir-frame');
    const controls = frame.querySelector('.score-controls');
    const language = frame.querySelector('.language');
    controls.insertBefore(language, controls.querySelector('.zoom-controls'));
    for (const option of frame.querySelectorAll('#stanza option')) {
      option.label = option.textContent.replace(/^Stanza (\d+) of (\d+)$/, '$1 / $2');
    }
    for (const button of frame.querySelectorAll('#tune-buttons button')) {
      const label = button.textContent;
      const number = /^Tune (\d+)$/.exec(label);
      if (!number) continue;
      button.setAttribute('aria-label', label);
      button.textContent = number[1];
    }
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.href = compactStyles;
    document.head.append(sheet);
    frame.classList.add('compact-touch');
  }

  window.enableChoirPinchZoom = ({viewer, score, getZoom, setZoom, getScrollContainer}) => {
    const stanza = document.getElementById('stanza');
    const language = document.getElementById('language');
    const edge = navigation.get('edge');
    if (fromLibrary && navigation.get('expanded') === '1') {
      viewer.closest('#choir-frame').classList.add('expanded');
      document.dispatchEvent(new Event('fullscreenchange'));
    }
    if (fromLibrary && stanza && (edge === 'first' || edge === 'last')) {
      const lyrics = navigation.get('lyrics');
      if (language && [...language.options].some(option => option.value === lyrics)) {
        language.value = lyrics;
      }
      stanza.selectedIndex = edge === 'last' ? stanza.options.length - 1 : 0;
      stanza.dispatchEvent(new Event('change'));
    }
    if (fromLibrary) {
      const frame = viewer.closest('#choir-frame');
      window.attachChoirServiceNavigation(frame, frame.querySelector('.back'), stanza, () => language?.value);
    }
    if (!matchMedia('(any-pointer: coarse)').matches && !navigator.maxTouchPoints) return;

    const touchFirst = matchMedia('(pointer: coarse) and (hover: none)').matches;
    const compact = fromLibrary && touchFirst;
    if (compact) enableCompactLayout(viewer);
    if (touchFirst) {
      document.getElementById('zoom-in').hidden = true;
      document.getElementById('zoom-out').hidden = true;
    }

    function measure(touches) {
      const [first, second] = touches;
      return {
        distance: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY),
        x: (first.clientX + second.clientX) / 2,
        y: (first.clientY + second.clientY) / 2,
      };
    }

    let pinch;
    let touchStart;
    let previousTap;
    function swipeDirection(point, minimumDistance) {
      if (!stanza || !touchStart || touchStart.zoom !== getZoom()) return 0;
      const dx = point.clientX - touchStart.point.clientX;
      const dy = point.clientY - touchStart.point.clientY;
      if (Math.abs(dx) <= minimumDistance || Math.abs(dx) <= 1.5 * Math.abs(dy)) return 0;
      if (dx < 0 && touchStart.canAdvance) return 1;
      if (dx > 0 && touchStart.canGoBack) return -1;
      return 0;
    }

    viewer.addEventListener('touchstart', event => {
      pinch = undefined;
      const zoom = getZoom();
      const scrollLeft = viewer.scrollLeft;
      // Capture the starting edge so this gesture can pan to the edge without turning a stanza.
      touchStart = fromLibrary && event.touches.length === 1
        ? {
            point: event.touches[0], time: performance.now(), zoom,
            canAdvance: zoom === 100 || (zoom > 100 && scrollLeft >= viewer.scrollWidth - viewer.clientWidth - 1),
            canGoBack: zoom === 100 || (zoom > 100 && scrollLeft <= 1),
          }
        : null;
      if (event.touches.length > 1) previousTap = null;
      if (event.touches.length !== 2) return;
      const start = measure(event.touches);
      const rect = score.getBoundingClientRect();
      if (!start.distance || !rect.width || !rect.height) return;
      pinch = {
        distance: start.distance,
        zoom: getZoom(),
        anchorX: (start.x - rect.left) / rect.width,
        anchorY: (start.y - rect.top) / rect.height,
      };
      if (event.cancelable) event.preventDefault();
    }, {passive: false});

    viewer.addEventListener('touchmove', event => {
      if (event.touches.length === 1 && touchStart?.zoom > 100 &&
          swipeDirection(event.touches[0], 4) && event.cancelable) {
        event.preventDefault();
      }
      if (!pinch || event.touches.length !== 2) return;
      if (event.cancelable) event.preventDefault();
      const current = measure(event.touches);
      const zoom = Math.max(25, Math.min(300, Math.round(pinch.zoom * current.distance / pinch.distance)));
      setZoom(zoom);
      const rect = score.getBoundingClientRect();
      viewer.scrollLeft += rect.left + pinch.anchorX * rect.width - current.x;
      getScrollContainer().scrollBy(0, rect.top + pinch.anchorY * rect.height - current.y);
    }, {passive: false});

    viewer.addEventListener('touchend', event => {
      pinch = undefined;
      if (!touchStart) return;
      const point = event.changedTouches[0];
      const now = performance.now();
      const direction = swipeDirection(point, 55);
      if (direction) {
        const next = stanza.selectedIndex + direction;
        if (next >= 0 && next < stanza.options.length) {
          stanza.selectedIndex = next;
          stanza.dispatchEvent(new Event('change'));
          viewer.scrollLeft = 0;
        } else {
          window.openAdjacentChoirSong(direction, language?.value);
        }
        previousTap = null;
      } else if (compact && now - touchStart.time < 250 &&
          Math.hypot(point.clientX - touchStart.point.clientX, point.clientY - touchStart.point.clientY) < 12) {
        if (previousTap && now - previousTap.time < 320 &&
            Math.hypot(point.clientX - previousTap.x, point.clientY - previousTap.y) < 24) {
          if (event.cancelable) event.preventDefault();
          document.getElementById('reset').click();
          getScrollContainer().scrollTo({top: 0, left: 0, behavior: 'instant'});
          previousTap = null;
        } else {
          previousTap = {x: point.clientX, y: point.clientY, time: now};
        }
      } else {
        previousTap = null;
      }
      touchStart = null;
    }, {passive: false});
    viewer.addEventListener('touchcancel', () => {
      pinch = undefined;
      touchStart = null;
      previousTap = null;
    }, {passive: true});
  };
})();
