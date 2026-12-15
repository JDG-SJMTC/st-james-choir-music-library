(() => {
  if (new URLSearchParams(location.search).get('from') !== 'library') return;

  const guides = document.getElementById('guides');
  guides.checked = true;
  guides.disabled = true;
  guides.closest('label').hidden = true;
  document.getElementById('status').hidden = true;
})();
