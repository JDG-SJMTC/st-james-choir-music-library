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
    const url = new URL("service.html?view=1", location.href);
    url.hash = new URLSearchParams({ list: JSON.stringify(data) }).toString();
    return url.href;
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
  return { validList, urlFor, getSaved, save };
})();
