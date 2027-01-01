// The translation engine in a real browser, with the rules (CSP) of the page
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), ROOT = process.argv[2];
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', wasm: 'application/wasm', svg: 'image/svg+xml' };
const s = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f).slice(1)] || 'application/octet-stream', 'Content-Length': b.length }); r.end(b); }); }).listen(0, async () => {
  const U = `http://localhost:${s.address().port}/`, b = await chromium.launch(), c = await b.newContext({ serviceWorkers: 'block' }), p = await c.newPage(); p.on('console', m => console.log('page:', m.text().slice(0, 200))); p.on('pageerror', e => console.log('error:', e.message));
  await p.goto(U + 'english.html?do=check'); const r = await p.evaluate(async list => {
    const M = await import('./assets/js/english-translate.js'), t = [], at = performance.now(), out = { able: M.able, before: await M.ready('hi') }; let last = 0; await M.fetchModel('hi', x => { last = x; }); out.fetched = Math.round(performance.now() - at); out.part = last; out.after = await M.ready('hi');
    for (const x of list) { const a = performance.now(); t.push([x, M.which(x), await M.translate(x, 'hi'), Math.round(performance.now() - a)]); } out.t = t; return out;
  }, ['मुझे पानी चाहिए', 'मैं कल बाज़ार गया था। वहाँ बहुत भीड़ थी। क्या तुम भी आओगे?', 'कल मेरी परीक्षा है']);
  console.log(JSON.stringify(r, null, 1)); await b.close(); s.close();
});
