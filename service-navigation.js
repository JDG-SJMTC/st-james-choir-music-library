const ChoirNavigation = (() => {
  const recentKey = 'stJamesChoirRecentV2';
  const serviceKey = 'sjmtcBetaServiceListsV1';
  const base = new URL('.', document.currentScript.src);
  const interactive = new Map([8,30,36,40,78,113,150,251,461].map(number => [
    'KK-' + String(number).padStart(4,'0'),
    number === 30 ? 'KK30-Choir-View.html' : 'KK' + number + '-Malayalam-and-Manglish.html'
  ]));
  function readArray(key) {
    try { const value = JSON.parse(localStorage.getItem(key)||'[]'); return Array.isArray(value) ? value : []; }
    catch { return []; }
  }
  function recordRecent(id) {
    try {localStorage.setItem(recentKey, JSON.stringify([id,...readArray(recentKey).filter(value=>value!==id)].slice(0,10)));}
    catch {}
  }
  function validList(list) {
    return typeof list?.name==='string' && list.name.length<=80 && Array.isArray(list.items) &&
      list.items.length>0 && list.items.length<=30 && list.items.every(item =>
        typeof item?.id==='string' && /^(KK|DOX|MC26)-[0-9]+$/.test(item.id) && typeof item.label==='string' && item.label.length<=80);
  }
  function listUrl(list) {
    const url=new URL('service.html',base);
    url.searchParams.set('list',JSON.stringify(list));
    return url.href;
  }
  function songUrl(item,list,index) {
    const url=new URL('choir.html',base);
    url.searchParams.set('id',item.id);
    if(list) {
      url.searchParams.set('list',JSON.stringify(list));
      url.searchParams.set('position',String(index));
    }
    return url.href;
  }
  function context(params,id) {
    try {
      const list=JSON.parse(params.get('list'));
      const index=Number(params.get('position'));
      if(validList(list)&&Number.isInteger(index)&&list.items[index]?.id===id)return {list,index};
    } catch {}
    return null;
  }
  return {base,interactive,recordRecent,recentIds:()=>readArray(recentKey),validList,listUrl,songUrl,context,
    savedLists:()=>readArray(serviceKey).filter(validList)};
})();
