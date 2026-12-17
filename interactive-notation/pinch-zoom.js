(() => {
  const compactStyles = new URL('compact-touch.css?v=toolbar-reset', document.currentScript.src).href;

  const fromLibrary = new URLSearchParams(location.search).get('from') === 'library';
  if (fromLibrary) {
    const productionStyles = document.createElement('style');
    productionStyles.textContent = 'details:is(#printed, #appendix, #full-source) { display: none !important; }';
    document.head.append(productionStyles);
  }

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
    viewer.addEventListener('touchstart', event => {
      pinch = undefined;
      touchStart = compact && event.touches.length === 1
        ? {point: event.touches[0], time: performance.now()}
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
      if (now - touchStart.time < 250 &&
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
