// Keeps pages and tests that were opened before working without internet.
// The newest version always wins when there is a connection. PDFs are not kept, to save space on phones.
const CACHE = 'study-4';
const SHELL = ['index.html', 'english.html', 'assets/css/english.css', 'content/english/index.json', 'content/english/level-1.json', 'content/english/words.json', 'content/english/talk.json', 'content/english/free.json', 'content/english/odia.txt', 'assets/translate/worker.js', 'assets/translate/bergamot-translator-worker.js', 'assets/voice/index.json', 'section.html', 'library.html', 'tests.html', 'test.html', 'practice.html', 'progress.html', 'saved.html', 'formulas.html', 'about.html', '404.html', 'assets/css/site.css', 'assets/css/exam.css', 'manifest.webmanifest', 'assets/icons/icon.svg', 'content/catalog.json', 'content/formulas.json',
  ...['core', 'store', 'lock', 'count', 'account', 'math', 'wheel', 'theme', 'home', 'section', 'library', 'folders', 'test', 'exam', 'practice', 'progress', 'saved', 'formulas', 'formula-card', 'about', 'english', 'english-ui', 'english-core', 'english-say', 'english-voice', 'english-mic', 'english-talk', 'english-free', 'english-partner', 'english-phone', 'english-tools', 'english-tense', 'english-check', 'english-any', 'english-translate', 'english-bridge', 'english-roman', 'english-odia', 'english-test'].map(n => `assets/js/${n}.js`)];
const root = new URL('./', self.location).href;
const keyOf = a => { const u = new URL(a, root); u.search = u.hash = ''; if (u.href === root) u.pathname += 'index.html'; return u.href; };

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(p => fetch(p, { cache: 'no-cache' }).then(r => r.ok && c.put(keyOf(p), r)).catch(() => { }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('study-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || !u.href.startsWith(root) || /\.(pdf(\.enc)?|apk|gz)$|admin/.test(u.pathname) || r.headers.has('range') || u.searchParams.has('t')) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = keyOf(u);
    const net = fetch(r).then(x => { if (x.ok && x.type === 'basic') c.put(key, x.clone()); return x; });
    const old = await c.match(key);
    if (!old) return net.catch(async () => (r.mode === 'navigate' && await c.match(keyOf('404.html'))) || Response.error());
    // A slow connection should not hold up a page that is already on the device.
    return Promise.race([net.catch(() => old), new Promise(ok => setTimeout(() => ok(old), 3000))]);
  })());
});
