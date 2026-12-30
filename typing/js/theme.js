// Runs before the page is drawn so that dark mode and text size never flash. Shares its two settings with the main website.
(function () {
  var d = document.documentElement, t = null, s = null;
  try { t = localStorage.getItem('sc.theme'); s = localStorage.getItem('sc.size'); } catch (e) { }
  d.dataset.theme = t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  if (s) d.dataset.size = s;
  // The Android app carries this page inside it. See tools/typing-android.
  if (location.hostname === 'appassets.androidplatform.net') d.classList.add('in-app');
})();
