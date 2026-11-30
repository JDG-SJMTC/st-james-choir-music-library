const searchInput = document.querySelector('#search');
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
const RECENT_KEY = 'stJamesChoirRecentV2';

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

function getRecentIds(){return ChoirNavigation.recentIds();}
function saveRecent(item){
  if(!item || !item.notationFile) return;
  ChoirNavigation.recordRecent(item.id);
  renderRecent();
}
function renderRecent(){
  const items=getRecentIds().map(id=>catalogue.find(x=>x.id===id)).filter(Boolean);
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
      ? `<a class="action-btn choir-btn" href="${item.choirView}" data-choir-id="${escapeHtml(item.id)}">Choir View</a>`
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
function visibleBase(query){if(query.trim())return catalogue;if(activeCollection==='doxologies')return doxologies;if(activeCollection==='maramon')return maramon;return songs;}
function render(query=''){
  const q=query.trim(), base=visibleBase(q);
  currentResults=base.map(item=>({item,score:scoreItem(item,q)})).filter(x=>x.score>0)
   .sort((a,b)=>q?(b.score-a.score||((a.item.arabicNumber||a.item.number)-(b.item.arabicNumber||b.item.number))):((a.item.arabicNumber||a.item.number)-(b.item.arabicNumber||b.item.number))).map(x=>x.item);
  const first = currentResults.find(item => item.notationFile);
  const ghost = document.getElementById('search-ghost');
  ghost.hidden = !q || !first;
  if (!ghost.hidden) {
    const typed = searchInput.value;
    const suggestion = document.getElementById('search-suggestion');
    const title = [first.english, first.malayalam].find(value => value?.toLowerCase().startsWith(typed.toLowerCase()) && value.length > typed.length);
    document.getElementById('typed-prefix').textContent = typed;
    suggestion.textContent = title ? title.slice(typed.length) : '  → ' + first.english;
    suggestion.href = ChoirNavigation.songUrl(first);
    suggestion.dataset.choirId = first.id;
    suggestion.setAttribute('aria-label', 'Open ' + first.english);
  }
  resultsEl.innerHTML=currentResults.map(itemCard).join(''); emptyEl.hidden=currentResults.length!==0; clearBtn.hidden=!q;
  if(q){resultsTitleEl.textContent='Search results';resultCountEl.textContent=`${currentResults.length} ${currentResults.length===1?'match':'matches'}`;}
  else if(activeCollection==='doxologies'){resultsTitleEl.textContent='Doxologies';resultCountEl.textContent=`${doxologies.length} doxologies`;}
  else if(activeCollection==='maramon'){resultsTitleEl.textContent='Maramon Convention 2026';resultCountEl.textContent=`${maramon.length} songs`; }
  else{resultsTitleEl.textContent='Kristheeya Keerthanangal';resultCountEl.textContent=`${songs.length} songs`;}
}
function byId(id){return catalogue.find(x=>x.id===id);}

document.addEventListener('click',e=>{
  const notation=e.target.closest('[data-notation-id]'); if(notation){saveRecent(byId(notation.dataset.notationId)); return;}
  const choir=e.target.closest('[data-choir-id]'); if(choir){saveRecent(byId(choir.dataset.choirId)); return;}
  const recent=e.target.closest('[data-open-recent]'); if(recent){const item=byId(recent.dataset.openRecent); if(item){saveRecent(item); if(item.collection==='Kristheeya Keerthanangal'||item.collection==='Maramon Convention 2026'){window.location.href=`choir.html?id=${encodeURIComponent(item.id)}`;} else if(item.choirView){window.location.href=item.choirView;} else if(item.notationFile){window.open(item.notationFile,'_blank','noopener');}} return;}
  const unavailable=e.target.closest('[data-choir-unavailable]'); if(unavailable){
    alert('Choir View is not available for this item.');
  }
});
searchInput.addEventListener('input',e=>render(e.target.value));
searchInput.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||!searchInput.value.trim())return;
  const item=currentResults.find(result=>result.notationFile);
  if(!item)return;
  e.preventDefault();saveRecent(item);window.location.href=ChoirNavigation.songUrl(item);
});
clearBtn.addEventListener('click',()=>{searchInput.value='';searchInput.focus();render('');});
collectionTabs.forEach(btn=>btn.addEventListener('click',()=>{activeCollection=btn.dataset.collection;collectionTabs.forEach(b=>b.classList.toggle('active',b===btn));searchInput.value='';render('');}));
recentClear.addEventListener('click',()=>{localStorage.removeItem(RECENT_KEY);renderRecent();});
document.addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement!==searchInput){e.preventDefault();searchInput.focus();}});
function renderSavedServices() {
  const box = document.getElementById('saved-services');
  box.replaceChildren();
  for (const list of ChoirNavigation.savedLists()) {
    const link = document.createElement('a');
    link.className = 'action-btn choir-btn';
    link.href = ChoirNavigation.listUrl(list);
    link.textContent = list.name;
    box.append(link);
  }
}
window.addEventListener('pageshow',()=>{renderRecent();renderSavedServices();});
render('');renderRecent();renderSavedServices();
