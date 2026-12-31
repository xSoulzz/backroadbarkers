// Honour the original 'evergreen' preference as well as the current theme name.
(function () {
  var night = false;
  try {
    var saved = localStorage.getItem('barkers-theme');
    night = saved === 'night' || saved === 'evergreen';
  } catch { /* Storage may be disabled. */ }
  document.documentElement.dataset.theme = night ? 'night' : 'day';
  document.documentElement.style.colorScheme = night ? 'dark' : 'light';
})();
