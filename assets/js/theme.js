// Runs before the page is drawn so that dark mode and text size never flash.
(function () {
  var d = document.documentElement, t = null, s = null;
  try { t = localStorage.getItem('sc.theme'); s = localStorage.getItem('sc.size'); } catch (e) { }
  d.dataset.theme = t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  if (s) d.dataset.size = s;
  // Anek Odia (Ek Type, open licence) covers Odia and English. Loaded without holding up the page.
  var l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Anek+Odia:wdth,wght@75..125,300..800&display=swap';
  document.head.appendChild(l);
})();
