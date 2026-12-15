window.enableChoirPinchZoom = ({viewer, score, getZoom, setZoom, getScrollContainer, enabledInProduction = false}) => {
  const fromLibrary = new URLSearchParams(location.search).get('from') === 'library';
  if (fromLibrary && !enabledInProduction) return;
  if (!matchMedia('(any-pointer: coarse)').matches && !navigator.maxTouchPoints) return;

  if (matchMedia('(pointer: coarse) and (hover: none)').matches) {
    document.getElementById('zoom-in').hidden = true;
    document.getElementById('zoom-out').hidden = true;
    document.getElementById('reset').hidden = true;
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
  viewer.addEventListener('touchstart', event => {
    pinch = undefined;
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

  function endPinch() {
    pinch = undefined;
  }
  viewer.addEventListener('touchend', endPinch, {passive: true});
  viewer.addEventListener('touchcancel', endPinch, {passive: true});
};
