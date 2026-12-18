(function(){
  const id=new URLSearchParams(location.search).get('id');
  if(!id || !id.startsWith('MC26-')) return;
  const item=(window.EMBEDDED_MARAMON_2026||EMBEDDED_MARAMON_2026||[]).find(x=>x.id===id);
  if(!item) return;
  document.documentElement.classList.add('maramon-reader');
  document.title=`Maramon 2026 · ${item.number}`;
  const title=document.getElementById('title'), subtitle=document.getElementById('subtitle');
  title.textContent=`Maramon 2026 · ${item.number}. ${item.english}`; subtitle.textContent=item.malayalam||'';
  const main=document.querySelector('.cv-main');
  main.innerHTML=`<section class="mc-reader-panel"><div class="p1switch mc-switch" role="tablist" aria-label="Lyrics language"><button type="button" data-mc-lang="malayalam">Malayalam</button><button type="button" data-mc-lang="manglish">Manglish</button></div><div class="p1zoom-host"><div class="p1zoom p1zoom-mc"><button type="button" data-d="-" aria-label="Zoom out">−</button><button type="button" class="p1val" title="Reset to 100%">100%</button><button type="button" data-d="+" aria-label="Zoom in">+</button></div></div><div id="mcViewport" class="mc-viewport"><img id="mcImage" alt="Maramon 2026 lyrics"></div><div class="mc-original"><a href="${item.notationFile}" target="_blank" rel="noopener">Original</a></div></section>`;
  const img=document.getElementById('mcImage'), viewport=document.getElementById('mcViewport'), val=document.querySelector('.p1zoom-mc .p1val');
  const langs={malayalam:item.malayalamImage,manglish:item.manglishImage};
  const lyrics = new URLSearchParams(location.search).get('lyrics');
  let lang = Object.hasOwn(langs, lyrics) ? lyrics : sessionStorage.getItem('sj-mc-lang') || 'malayalam'; let zoom=Number(localStorage.getItem('sj-mc-zoom'))||100;
  const clamp=v=>Math.max(75,Math.min(200,v));
  function apply(){img.src=langs[lang];img.alt=`Maramon ${item.number} ${lang} lyrics`;img.style.width=zoom+'%';img.style.maxWidth='none';viewport.style.touchAction=zoom===100?'pan-y':'pan-x pan-y';val.textContent=zoom+'%';document.querySelectorAll('[data-mc-lang]').forEach(b=>b.classList.toggle('active',b.dataset.mcLang===lang));}
  document.querySelector('.mc-switch').onclick=e=>{const b=e.target.closest('[data-mc-lang]');if(!b)return;lang=b.dataset.mcLang;sessionStorage.setItem('sj-mc-lang',lang);viewport.scrollTo(0,0);apply();};
  function setZoom(value) {
    zoom = clamp(value);
    localStorage.setItem('sj-mc-zoom', zoom);
    apply();
  }
  function resetZoom() {
    setZoom(100);
    viewport.scrollTo({top: 0, left: 0, behavior: 'instant'});
  }
  document.querySelector('.p1zoom-mc').onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.classList.contains('p1val')) resetZoom();
    else setZoom(zoom + (button.dataset.d === '+' ? 25 : -25));
  };
  const touchFirst = matchMedia('(pointer: coarse) and (hover: none)');
  let pinchDistance = 0;
  let pinchZoom = 100;
  let gesture;
  let previousTap;
  const distance = ([first, second]) =>
    Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);

  viewport.addEventListener('touchstart', event => {
    gesture = event.touches.length === 1
      ? {point: event.touches[0], time: performance.now(), atFit: zoom === 100}
      : null;
    pinchDistance = event.touches.length === 2 ? distance(event.touches) : 0;
    if (event.touches.length > 1) previousTap = null;
    pinchZoom = zoom;
  }, {passive: true});
  viewport.addEventListener('touchmove', event => {
    if (event.touches.length !== 2 || !pinchDistance) return;
    if (event.cancelable) event.preventDefault();
    setZoom(Math.round(pinchZoom * distance(event.touches) / pinchDistance / 25) * 25);
  }, {passive: false});
  viewport.addEventListener('touchcancel', () => {
    gesture = null;
    previousTap = null;
    pinchDistance = 0;
  }, {passive: true});
  viewport.addEventListener('touchend', event => {
    pinchDistance = 0;
    if (!gesture) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - gesture.point.clientX;
    const dy = touch.clientY - gesture.point.clientY;
    const now = performance.now();
    if (gesture.atFit && zoom === 100 && Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      window.openAdjacentChoirSong(dx < 0 ? 1 : -1, lang);
      previousTap = null;
    } else if (touchFirst.matches && now - gesture.time < 250 && Math.hypot(dx, dy) < 12) {
      if (previousTap && now - previousTap.time < 320 &&
          Math.hypot(touch.clientX - previousTap.x, touch.clientY - previousTap.y) < 24) {
        if (event.cancelable) event.preventDefault();
        resetZoom();
        previousTap = null;
      } else {
        previousTap = {x: touch.clientX, y: touch.clientY, time: now};
      }
    } else {
      previousTap = null;
    }
    gesture = null;
  }, {passive: false});
  window.attachChoirServiceNavigation(viewport, document.querySelector('.cv-tools a'), null, () => lang);
  apply();
})();
