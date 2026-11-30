(() => {
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const song = EMBEDDED_SONGS.find(item => item.id === id);
  const data = song && CHOIR_DATA[id];
  const byId = id => document.getElementById(id);
  if (!data?.notation?.length) {
    byId('unavailable').hidden = false;
    byId('toolbar').hidden = true;
    return;
  }
  const approvedViewer = ChoirNavigation.interactive.get(id);
  if (approvedViewer) {
    location.replace('interactive-score.html' + location.search + location.hash);
    return;
  }
  ChoirNavigation.recordRecent(id);
  byId('title').textContent = song.number + '. ' + song.english;
  byId('subtitle').textContent = song.malayalam || '';
  document.title = byId('title').textContent + ' · Choir View';

  const service = ChoirNavigation.context(params,id);
  if (service) {
    byId('back').href = ChoirNavigation.listUrl(service.list);
    byId('back').textContent = '‹ Back to service list';
    const next = service.list.items[service.index + 1];
    if (next) {
      byId('next').href = ChoirNavigation.songUrl(next, service.list, service.index + 1);
      byId('next').hidden = false;
    }
  }
  function image(src,alt) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt;
    return img;
  }
  if (data.malayalam?.length) {
    byId('malayalam-pages').append(...data.malayalam.map((src,i) => image(src,'Malayalam lyrics, page ' + (i+1))));
    byId('malayalam').hidden = false;
  }
  if (data.manglish?.trim()) {
    byId('manglish-text').textContent = data.manglish;
    byId('manglish').hidden = false;
  }
  const frame = byId('choir-frame');
  const viewer = byId('viewer');
  const score = byId('score');
  const values = [...new Set(data.notation.map(page => page.tune))];
  const buttons = new Map();
  let zoom = 100;
  function resize() {
    const style = getComputedStyle(viewer);
    const fit = Math.max(1,viewer.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
    score.style.width = fit * zoom / 100 + 'px';
    byId('reset').textContent = zoom + '%';
    byId('zoom-out').disabled = zoom === 25;
    byId('zoom-in').disabled = zoom === 300;
  }
  function showTune(tune) {
    score.replaceChildren(...data.notation.filter(page => page.tune === tune).map((page,i) =>
      image(page.file, 'Tune ' + tune + ', staff notation page ' + (i+1))
    ));
    for (const [value,button] of buttons) button.setAttribute('aria-pressed',String(value === tune));
    viewer.scrollLeft = 0;
    if (isFullScreen()) frame.scrollTop = 0;
    else window.scrollTo(0,0);
    resize();
  }
  if (values.length > 1) {
    for (const value of values) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Tune ' + value;
      button.onclick = () => showTune(value);
      buttons.set(value,button);
      byId('tunes').append(button);
    }
  }
  byId('zoom-out').onclick = () => { zoom = Math.max(25,zoom - 25); resize(); };
  byId('zoom-in').onclick = () => { zoom = Math.min(300,zoom + 25); resize(); };
  byId('reset').onclick = () => { zoom = 100; viewer.scrollLeft = 0; resize(); };
  function isFullScreen() {
    return document.fullscreenElement === frame || frame.classList.contains('expanded');
  }
  function syncFullScreen() {
    byId('fullscreen').textContent = isFullScreen() ? 'Exit full screen' : 'Full screen';
    resize();
  }
  byId('fullscreen').onclick = async () => {
    if (document.fullscreenElement === frame) await document.exitFullscreen();
    else if (frame.classList.contains('expanded')) frame.classList.remove('expanded');
    else {
      try { await frame.requestFullscreen(); }
      catch { frame.classList.add('expanded'); }
    }
    syncFullScreen();
  };
  document.addEventListener('fullscreenchange',syncFullScreen);
  window.addEventListener('keydown',event => {
    if (event.key === 'Escape' && frame.classList.contains('expanded')) {
      frame.classList.remove('expanded');
      syncFullScreen();
    }
  });
  window.addEventListener('resize',resize);
  showTune(values[0]);
})();
