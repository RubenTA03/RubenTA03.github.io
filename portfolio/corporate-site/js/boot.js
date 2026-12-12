/* Runs before first paint (a classic, blocking script in <head>): theme + language, so there is no flash.
   It lives in its own file, not inline, so the Content-Security-Policy can forbid inline scripts. */
(function () {
  var d = document.documentElement;
  d.classList.replace('no-js', 'js');
  try {
    var theme = localStorage.getItem('faroluz-theme');
    if (theme === 'dark' || theme === 'light') d.dataset.theme = theme;
    var lang = localStorage.getItem('faroluz-lang') ||
      ((navigator.language || '').toLowerCase().indexOf('es') === 0 ? 'es' : 'en');
    if (lang === 'es') {
      d.lang = 'es';
      d.classList.add('i18n-pending');
      setTimeout(function () { d.classList.remove('i18n-pending'); }, 1500);
    }
  } catch (e) { /* storage blocked: defaults apply */ }
})();
