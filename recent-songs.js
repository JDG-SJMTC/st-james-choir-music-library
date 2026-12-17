const recentSongs = (() => {
  const key = 'stJamesChoirRecentV2';

  function read() {
    try {
      const ids = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(ids) ? ids : [];
    } catch {
      return [];
    }
  }

  function save(id) {
    try {
      localStorage.setItem(key, JSON.stringify([id, ...read().filter(value => value !== id)].slice(0, 10)));
    } catch {
      // Opening a song also works when browser storage is unavailable.
    }
  }

  return { key, read, save };
})();
