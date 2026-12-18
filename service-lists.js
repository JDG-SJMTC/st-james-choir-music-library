const serviceLists = (() => {
  function validList(value, hasSong = () => true) {
    if (
      !value ||
      typeof value !== "object" ||
      typeof value.name !== "string" ||
      !Array.isArray(value.items) ||
      value.items.length < 1 ||
      value.items.length > 30
    )
      return false;
    return (
      value.name.length <= 80 &&
      value.items.every(
        (x) =>
          x &&
          typeof x.label === "string" &&
          x.label.length <= 80 &&
          typeof x.id === "string" && hasSong(x.id),
      )
    );
  }
  function urlFor(data) {
    const url = new URL("service.html?view=2", location.href);
    const params = new URLSearchParams({ s: data.name });
    for (const { id, label } of data.items) {
      const kk = /^KK-(\d{4})$/.exec(id);
      params.append(kk ? String(Number(kk[1])) : id, label);
    }
    url.hash = params.toString();
    return url.href;
  }
  function parseLink(params) {
    if (params.has("s")) {
      const items = [];
      for (const [key, label] of params) {
        if (key === "s") continue;
        const id = /^\d{1,3}$/.test(key) ? "KK-" + key.padStart(4, "0") : key;
        items.push({ label, id });
      }
      return { name: params.get("s"), items };
    }
    return params.has("list") ? JSON.parse(params.get("list")) : null;
  }
  function parseWhatsApp(text, findSong) {
    const lines = text.split(/\r?\n/)
      .map(line => line.replace(/\\(?=[:/])/g, "").replace(/(?:https?:\/\/|www\.|youtu\.be\/)\S+/gi, "").trim())
      .filter(Boolean);
    const items = [];
    let name = "";
    let matched = 0;
    for (const line of lines) {
      const clean = line.replace(/^[-•]\s+/, "").replace(/^[*_]+|[*_]+$/g, "");
      const entry = /^([^:]+):\s*(.*)$/.exec(clean);
      if (!entry || (!items.length && /^(proposed songs|service list)\b/i.test(clean))) {
        if (!items.length && !name) name = clean;
        continue;
      }
      const [, label, value] = entry;
      const song = /^(?:(kk|doxology|dox|maramon)\s*[-#]?\s*)?(\d+|[ivx]+)(?=\s|[,.;)–—-]|$)/i.exec(value.replace(/^[*_]+/, ""));
      let id = "";
      if (song) {
        const prefix = song[1]?.toLowerCase() || "kk";
        const collection = prefix === "dox" ? "doxology" : prefix;
        const number = /^\d+$/.test(song[2]) ? String(Number(song[2])) : song[2].toUpperCase();
        id = findSong(collection, number);
        if (id) matched++;
      }
      items.push({ label: label.replace(/[*_]+$/g, "").trim(), id });
    }
    return matched ? { name: name || "Sunday Service", items } : null;
  }
  const STORE = "sjmtcServiceListsV1";
  function getSaved(hasSong) {
    try {
      const x = JSON.parse(localStorage.getItem(STORE) || "[]");
      return Array.isArray(x) ? x.filter(list => validList(list, hasSong)).slice(0, 20) : [];
    } catch (e) {
      return [];
    }
  }
  function save(lists) {
    localStorage.setItem(STORE, JSON.stringify(lists.slice(0, 20)));
  }
  return { validList, urlFor, parseLink, getSaved, save, parseWhatsApp };
})();
