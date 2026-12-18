const rangeControl = document.getElementById('song-range-control');
let rangeStart = 1;
const catalogueHeading = document.getElementById('catalogue-heading');
const moreResults = document.getElementById('more-results');
const pageSize = 50;
let visibleLimit = pageSize;

const searchInput = document.querySelector('#search');
const completion = document.querySelector('#completion');
const completionPrefix = document.querySelector('#completion-prefix');
const clearBtn = document.querySelector('#clearBtn');
const resultsEl = document.querySelector('#results');
const resultCountEl = document.querySelector('#resultCount');
const resultsTitleEl = document.querySelector('#results-title');
const emptyEl = document.querySelector('#empty');
const collectionTabs = document.querySelectorAll('[data-collection]');
const recentSection = document.querySelector('#recent-section');
const recentResults = document.querySelector('#recent-results');
const recentClear = document.querySelector('#recent-clear');

const songs = EMBEDDED_SONGS;
const doxologies = EMBEDDED_DOXOLOGIES;
const maramon = EMBEDDED_MARAMON_2026;
const catalogue = [...songs, ...doxologies, ...maramon];
let currentResults = [];
let activeCollection = 'songs';

function normalize(value = '') {
  return String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
function displayNumber(item) { return item.collection === 'Doxologies' ? item.number : String(item.number); }
function itemLabel(item) { if(item.collection === 'Doxologies') return `Doxology ${item.number}`; if(item.collection === 'Maramon Convention 2026') return `Maramon 2026 song ${item.number}`; return `Song ${item.number}`; }
function scoreItem(item, query) {
  if (!query) return 1;
  const q = normalize(query), num = normalize(displayNumber(item));
  const arabic = item.arabicNumber ? String(item.arabicNumber) : '';
  const id = normalize(item.id);
  const collectionTerm = item.collection === 'Doxologies' ? `doxology ${arabic} ${num}` : item.collection === 'Maramon Convention 2026' ? `maramon convention 2026 song ${num}` : `song ${num}`;
  if (q === num || q === arabic || q === id || q === normalize(collectionTerm)) return 1000;
  const en=normalize(item.english), ml=normalize(item.malayalam||''), aliases=normalize((item.aliases||[]).join(' '));
  const haystack=`${en} ${ml} ${aliases} ${num} ${arabic} ${normalize(collectionTerm)}`;
  let score=0;
  if(en===q||ml===q) score+=700;
  if(en.startsWith(q)||ml.startsWith(q)) score+=500;
  if(en.includes(q)||ml.includes(q)) score+=350;
  if(aliases.includes(q)||normalize(collectionTerm).includes(q)) score+=250;
  const tokens=q.split(' ').filter(Boolean);
  if(tokens.length>1){const matched=tokens.filter(t=>haystack.includes(t)).length;score+=matched*60;if(matched!==tokens.length)score-=200;}
  return score;
}
function escapeHtml(s){return String(s||'').replace(/[&<>'"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));}

function saveRecent(item){
  if(!item || !item.notationFile) return;
  if (typeof recentSongs === "undefined") return;
  recentSongs.save(item.id);
  renderRecent();
}
function renderRecent(){
  if (typeof recentSongs === "undefined") return;
  const items=recentSongs.read().map(id=>catalogue.find(x=>x.id===id)).filter(Boolean);
  recentSection.hidden=items.length===0;
  recentResults.innerHTML=items.map(i=>compactCard(i)).join('');
}
function compactCard(item){
  const ml=item.malayalam?`<span class="recent-ml" lang="ml">${escapeHtml(item.malayalam)}</span>`:'';
  return `<button class="recent-card" type="button" data-open-recent="${escapeHtml(item.id)}">
    <span class="recent-no">${escapeHtml(displayNumber(item))}</span><span>${ml}<span class="recent-en">${escapeHtml(item.english)}</span></span>
  </button>`;
}

function actionButtons(item){
  if(!item.notationFile) return `<span class="open-btn disabled">Not mapped</span>`;
  if(item.collection==='Maramon Convention 2026'){
    return `<div class="actions"><a class="action-btn choir-btn" href="choir.html?id=${encodeURIComponent(item.id)}" data-choir-id="${escapeHtml(item.id)}">Choir View</a><a class="action-btn notation-btn" href="${item.notationFile}" target="_blank" rel="noopener" data-notation-id="${escapeHtml(item.id)}">Original Sheet</a></div>`;
  }
  const choir = item.collection==='Kristheeya Keerthanangal'
    ? `<a class="action-btn choir-btn" href="choir.html?id=${encodeURIComponent(item.id)}" data-choir-id="${escapeHtml(item.id)}">Choir View</a>`
    : item.choirView
      ? `<a class="action-btn choir-btn" href="choir.html?id=${encodeURIComponent(item.id)}" data-choir-id="${escapeHtml(item.id)}">Choir View</a>`
      : `<button class="action-btn choir-btn disabled-action" type="button" data-choir-unavailable="${escapeHtml(item.id)}" title="Choir View is not available for this item">Choir View</button>`;
  return `<div class="actions"><a class="action-btn notation-btn" href="${item.notationFile}" target="_blank" rel="noopener" data-notation-id="${escapeHtml(item.id)}">Open Notation</a>${choir}</div>`;
}
function itemCard(item){
  const isDox=item.collection==='Doxologies';
  const isMaramon=item.collection==='Maramon Convention 2026';
  const label=isDox?`Doxology ${item.number}`:item.number;
  const ml=item.malayalam?`<p class="malayalam" lang="ml">${escapeHtml(item.malayalam)}</p>`:'';
  const badge=isDox?'<span class="collection-badge">Doxology</span>':isMaramon?'<span class="collection-badge">Maramon 2026</span>':'';
  return `<article class="song-card ${!item.notationFile?'unavailable':''}" aria-label="${escapeHtml(itemLabel(item))}: ${escapeHtml(item.english)}">
    <div class="song-no">${escapeHtml(displayNumber(item))}</div>
    <div class="song-title">${ml}<p class="english">${escapeHtml(item.english)} ${badge}</p></div>
    ${actionButtons(item)}
  </article>`;
}
const lastSongNumber = Math.max(...songs.map(song => Number(song.number)));
for (let start = 1; rangeControl && start <= lastSongNumber; start += pageSize) {
  const end = Math.min(start + pageSize - 1, lastSongNumber);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'collection-tab';
  button.textContent = `KK${start}–${end}`;
  button.setAttribute('aria-controls', 'results');
  button.setAttribute('aria-pressed', String(start === rangeStart));
  button.classList.toggle('active', start === rangeStart);
  button.addEventListener('click', () => {
    rangeStart = start;
    rangeControl.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
    rangeControl.querySelector('.active')?.classList.remove('active');
    button.setAttribute('aria-pressed', 'true');
    button.classList.add('active');
    render();
  });
  rangeControl.append(button);
}
function visibleBase(query) {
  if (query) return catalogue;
  if (activeCollection === 'doxologies') return doxologies;
  if (activeCollection === 'maramon') return maramon;
  return songs.filter(song => song.number >= rangeStart && song.number < rangeStart + pageSize);
}
function updateCompletion(query, item) {
  if (!completion || !completionPrefix) return;
  const title = query && [item?.english, item?.malayalam].find(value =>
    value?.length > query.length && value.toLowerCase().startsWith(query.toLowerCase()));
  completion.hidden = !title;
  completionPrefix.textContent = title ? query : '';
  completion.textContent = title ? title.slice(query.length) : '';
  completion.setAttribute('aria-label', title ? `Search for ${title}` : '');
  completion.dataset.query = title || '';
}
function render(query = '', resetLimit = true) {
  if (resetLimit) visibleLimit = pageSize;
  const q=query.trim(), base=visibleBase(q);
  currentResults=base.map(item=>({item,score:scoreItem(item,q)})).filter(x=>x.score>0)
   .sort((a,b)=>q?(b.score-a.score||((a.item.arabicNumber||a.item.number)-(b.item.arabicNumber||b.item.number))):((a.item.arabicNumber||a.item.number)-(b.item.arabicNumber||b.item.number))).map(x=>x.item);
  updateCompletion(searchInput.value, q ? currentResults[0] : undefined);
  if (catalogueHeading) catalogueHeading.hidden = false;
  if (rangeControl) rangeControl.hidden = Boolean(q) || activeCollection !== 'songs';
  const shown = Math.min(visibleLimit, currentResults.length);
  if (resetLimit) {
    resultsEl.innerHTML = currentResults.slice(0, shown).map(itemCard).join('');
  } else {
    resultsEl.insertAdjacentHTML('beforeend', currentResults.slice(resultsEl.children.length, shown).map(itemCard).join(''));
  }
  if (moreResults) moreResults.hidden = shown >= currentResults.length;
  emptyEl.hidden = !q || currentResults.length !== 0;
  clearBtn.hidden = !q;
  if(q){resultsTitleEl.textContent='Search results';resultCountEl.textContent=`${shown < currentResults.length ? shown + ' of ' : ''}${currentResults.length} ${currentResults.length===1?'match':'matches'}`;}
  else if(activeCollection==='doxologies'){resultsTitleEl.textContent='Doxologies';resultCountEl.textContent=`${doxologies.length} doxologies`;}
  else if(activeCollection==='maramon'){resultsTitleEl.textContent='Maramon Convention 2026';resultCountEl.textContent=`${maramon.length} songs`; }
  else {
    resultsTitleEl.textContent = `KK${rangeStart}–${Math.min(rangeStart + pageSize - 1, lastSongNumber)}`;
    resultCountEl.textContent = `${currentResults.length} songs`;
  }
}
function byId(id){return catalogue.find(x=>x.id===id);}

document.addEventListener('click',e=>{
  const notation=e.target.closest('[data-notation-id]'); if(notation){saveRecent(byId(notation.dataset.notationId)); return;}
  const choir=e.target.closest('[data-choir-id]'); if(choir){saveRecent(byId(choir.dataset.choirId)); return;}
  const recent=e.target.closest('[data-open-recent]'); if(recent){const item=byId(recent.dataset.openRecent); if(item){saveRecent(item); if(item.collection==='Kristheeya Keerthanangal'||item.collection==='Maramon Convention 2026'){window.location.href=`choir.html?id=${encodeURIComponent(item.id)}`;} else if(item.choirView){window.location.href=`choir.html?id=${encodeURIComponent(item.id)}`;} else if(item.notationFile){window.open(item.notationFile,'_blank','noopener');}} return;}
  const unavailable=e.target.closest('[data-choir-unavailable]'); if(unavailable){
    alert('Choir View is not available for this item.');
  }
});
completion?.addEventListener('click', () => {
  searchInput.value = completion.dataset.query;
  render(searchInput.value);
  searchInput.focus();
});
searchInput.addEventListener('input',e=>render(e.target.value));
searchInput.addEventListener('keydown',e=>{if(e.key!=='Enter'||currentResults.length===0||!currentResults[0].notationFile)return;e.preventDefault();const item=currentResults[0];saveRecent(item);if(item.collection==='Maramon Convention 2026')window.location.href=`choir.html?id=${encodeURIComponent(item.id)}`;else window.open(item.notationFile,'_blank','noopener');});
clearBtn.addEventListener('click',()=>{searchInput.value='';searchInput.focus();render('');});
collectionTabs.forEach(button => button.addEventListener('click', () => {
  activeCollection = button.dataset.collection;
  for (const tab of collectionTabs) {
    tab.classList.toggle('active', tab === button);
    tab.setAttribute('aria-pressed', String(tab === button));
  }
  searchInput.value = '';
  render();
}));
moreResults?.addEventListener('click', () => {
  const firstNew = visibleLimit;
  visibleLimit += pageSize;
  render(searchInput.value, false);
  resultsEl.children[firstNew]?.querySelector('a, button')?.focus({preventScroll: true});
});
recentClear.addEventListener('click',()=>{localStorage.removeItem(recentSongs.key);renderRecent();});
document.addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement!==searchInput){e.preventDefault();searchInput.focus();}});
render(''); renderRecent();

function renderServiceShortcuts() {
  const container = document.getElementById('saved-service-shortcuts');
  if (!container || typeof serviceLists === 'undefined') return;

  const saved = serviceLists.getSaved(id => Boolean(byId(id)));
  container.replaceChildren();
  if (!saved.length) {
    const empty = document.createElement('p');
    empty.textContent = 'No saved lists yet.';
    container.append(empty);
    return;
  }

  for (const list of saved) {
    const row = document.createElement('div');
    row.className = 'saved-service-shortcut';
    const title = document.createElement('span');
    title.textContent = list.name;
    const open = document.createElement('a');
    open.className = 'action-btn choir-btn';
    open.href = serviceLists.urlFor(list);
    open.textContent = 'Open';
    open.setAttribute('aria-label', 'Open ' + list.name);
    row.append(title, open);
    container.append(row);
  }
}
window.addEventListener('pageshow', renderServiceShortcuts);
window.addEventListener('storage', renderServiceShortcuts);

window.addEventListener('pageshow', renderRecent);
window.addEventListener('storage', event => {
  if (typeof recentSongs !== 'undefined' && (event.key === recentSongs.key || event.key === null)) renderRecent();
});
