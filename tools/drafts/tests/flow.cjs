// Goes through the course in a browser like a learner: home, one lesson with all four steps, the lock, the talk, the tools.
const { chromium } = require('playwright'), serve = require('./serve.cjs'), fonts = require('./fonts.cjs'), fs = require('fs');
const root = process.argv[2] || '/home/user/studychakra.github.io', out = process.argv[3] || '/tmp/claude-0/s/439134525963/scratchpad/eng/shots/flow'; fs.mkdirSync(out, { recursive: true });
let bad = 0, n = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('NOT OK', t); } };
// speech: the browser "says" things at once, and "hears" what the test tells it
const fake = require('./fake.cjs');
(async () => {
  const s = await serve(root), b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 360, height: 760 }, hasTouch: true, serviceWorkers: 'block' }); await fonts(ctx); await ctx.addInitScript(fake);
  await ctx.addInitScript(() => { if (location.protocol !== 'about:') localStorage.setItem('sc.login', JSON.stringify({ uid: 'u', name: 'Test Student', email: 'x@example.com', st: 'new', at: Date.now(), locks: [] })); });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => !/ViewTransition opt-in/.test(e.message) && errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED|Failed to load/.test(m.text()) && errs.push(m.text())); p.setDefaultTimeout(6000);
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('studychakra.v1') || '{}').english), open = async u => { await p.goto('about:blank'); await p.goto(s.url + u); }, wide = async t => ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${t} is wider than the screen`);
  const level1 = JSON.parse(fs.readFileSync(root + '/content/english/level-1.json')).lessons, K = await import('file://' + root + '/assets/js/english-core.js');

  // home for a new learner
  await open('english.html'); await p.waitForSelector('.temple'); await wide('home'); ok(await p.locator('.temple use').count() === 77, '77 lamps'); ok(await p.locator('.en-less a[href*="l="]').count() === 11, 'only level 1 is open');
  ok(/l=letters/.test(await p.locator('.en-go').getAttribute('href')), 'the first lesson is offered'); ok(await p.locator('#level-2 .en-shut').count() === 1, 'level 2 is shut'); ok(await p.locator('#level-1 .en-extra .shut').count() === 1, 'the test of level 1 is shut');
  await open('english.html?l=verbs'); await p.waitForSelector('h1'); ok(await p.locator('.en-read').count() === 0 && /Level.2/.test(await p.locator("h1").textContent()), 'a lesson of a shut level does not open'); await open('english.html?do=talk&id=interview'); await p.waitForSelector('h1'); ok(await p.locator('#call').count() === 0, 'a talk of a shut level does not open');
  await open('english.html?l=nothing'); await p.waitForSelector('h1'); ok(/ମିଳିଲା/.test(await p.locator('h1').textContent()), 'an unknown lesson says so');

  // one sentence lesson, all four steps
  const L = level1.find(l => l.id === 'am-is-are'); await open('english.html?l=am-is-are'); await p.waitForSelector('.en-read'); await wide('learn'); ok(await p.locator('.en-ex li').count() === L.e.length && await p.locator('.en-mis li').count() === L.x.length, 'all examples and mistakes are there');
  await p.locator('.en-ex button').first().click(); await p.waitForTimeout(60); ok((await p.evaluate(() => window.__said)).at(-1) === L.e[0][0].replace('’', "'"), 'an example is read aloud'); await p.locator('[data-all]').click(); await p.waitForTimeout(700); ok((await p.evaluate(() => window.__said)).length >= 2, 'all are read');
  await p.locator('#go').click(); await p.waitForSelector('.en-line');
  const build = async (wrong) => { const m = await p.locator('.en-mean').textContent(), e = L.e.find(x => x[1] === m), want = K.chips(e[0]); const order = wrong ? [...want].reverse() : want; for (const w of order) await p.locator('.en-bank .tile:not(:disabled)').filter({ hasText: new RegExp(`^${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).first().click(); await p.locator('#go').click(); };
  await build(true); ok(await p.locator('.en-line .bad').count() === 1 && await p.locator('#after .bad').count() === 1, 'the first wrong word is marked'); await p.screenshot({ path: out + '/build-wrong.png' });
  await p.locator('#go').click(); ok(await p.locator('.why.miss').count() === 1, 'after two tries the answer is shown'); await p.locator('#go').click();
  for (let i = 0; i < 4; i++) { await build(false); ok(await p.locator('.en-line.ok').count() === 1, `sentence ${i + 2} is right`); if (i === 0) await p.screenshot({ path: out + '/build-right.png' }); await p.locator('#go').click(); }
  ok(/୫ଟିରୁ ୪ଟି/.test(await p.locator('.en-end').textContent()), 'game score 4 of 5'); ok((await state()).stars['am-is-are'] === 'g', 'a star for the game'); await p.screenshot({ path: out + '/game-end.png' }); await p.locator('#go').click();
  // questions: the first is answered wrongly and comes back
  await p.waitForSelector('.opts'); let seen = 0, second = 0, first = true;
  while (await p.locator('.opts').count()) {
    if (await p.locator('.qno .badge').count()) second++; else seen++;
    const t = await p.locator('#qt').textContent(), os = await p.locator('.opt').evaluateAll(l => l.map(x => x.children[1].textContent)), right = await p.evaluate(() => 0);
    // the right answer is looked up in the lesson itself
    const own = L.q.find(q => K.inLang(q[0], 'or').replace(/_+/g, 'blank') === t), said = (await p.locator('.en-hear').count()) ? await p.locator('.en-hear').getAttribute('data-say') : null; let want = own ? K.inLang(own[1][own[2]], 'or') : said ? L.e.find(e => e[0] === said)[1] : t.startsWith('ଇଂରାଜୀରେ') ? L.e.find(e => t.includes(`“${e[1]}”`))[0] : null; if (!want) want = L.x.map(x => K.inLang(x[1], 'or')).find(x => os.includes(x));
    let k = os.indexOf(want); ok(k >= 0, `an answer for “${t}”`); if (first) { k = (k + 1) % os.length; first = false; }
    await p.locator('.opt').nth(k).click(); if (seen === 1 && !second) { ok(await p.locator('.why.miss').count() === 1 && await p.locator('.opt.right').count() === 1, 'a wrong answer shows the right one'); await p.screenshot({ path: out + '/ask-wrong.png' }); ok((await state()).miss.length === 1, 'the wrong question is kept'); }
    await p.locator('#go').click();
  }
  ok(second === 1, 'the wrong question came back once'); ok((await state()).miss.length === 0, 'and it leaves the list when it is right'); ok(/ଦୀପ/.test(await p.locator('.en-end').textContent()) && await p.locator('.confetti i').count() > 0, 'the lamp is lit with confetti'); ok((await state()).stars['am-is-are'] === 'gq', 'star for the questions'); await p.screenshot({ path: out + '/lamp.png' }); await p.locator('#go').click();
  // speaking: wrong, then right
  await p.waitForSelector('#mic'); await p.evaluate(() => { window.__hear = ['hello world']; }); await p.locator('#mic').click(); await p.waitForSelector('.why.miss'); ok(await p.locator('#tx .bad').count() > 0, 'words that were not heard are red'); await p.screenshot({ path: out + '/speak-wrong.png' });
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { window.__hear = [document.querySelector('#tx').textContent.toLowerCase().replace(/[.?!]/g, '')]; }); await p.locator('#mic').click(); await p.waitForSelector('.why:not(.miss)'); if (!i) await p.screenshot({ path: out + '/speak-right.png' }); await p.locator('#go').click(); }
  await p.waitForSelector('.en-three'); ok(await p.locator('.en-three .on').count() === 3, 'three stars'); ok((await state()).stars['am-is-are'] === 'gqs', 'all stars are saved'); await p.screenshot({ path: out + '/finish.png' });
  await p.locator('#go').click(); await p.waitForSelector('.en-read'); ok(/l=not-question/.test(p.url()), 'the next lesson follows');

  // microphone not allowed, and nothing heard
  await open('english.html?l=am-is-are#4'); await p.waitForSelector('#mic'); await p.evaluate(() => { window.__hear = { error: 'not-allowed' }; }); await p.locator('#mic').click(); await p.waitForSelector('#after .en-help'); ok(/ମାଇକ୍ ଛୁଅନ୍ତୁ/.test(await p.locator('#after').textContent()), 'a shut microphone is explained'); await p.evaluate(() => { window.__hear = null; }); await p.locator('#mic').click(); await p.waitForFunction(() => /ଶୁଣାଗଲା ନାହିଁ/.test(document.querySelector('#after').textContent), null, { timeout: 4000 }).catch(() => { }); ok(/ଶୁଣାଗଲା ନାହିଁ/.test(await p.locator('#after').textContent()), 'silence is explained'); await p.locator('#said').click(); ok(/୨ \/ ୪/.test(await p.locator('.qno').textContent()), '“I said it” goes on');

  // a word lesson: pairs, listening
  const W = level1.find(l => l.id === 'first-words'); await open('english.html?l=first-words#2'); await p.waitForSelector('.en-pairs'); await wide('pairs');
  for (let bd = 0; bd < 2; bd++) { const left = await p.locator('.en-pairs [data-s="0"]').evaluateAll(l => l.map(x => x.dataset.i)); if (!bd) { const o = (await p.locator('.en-pairs [data-s="1"]').evaluateAll(l => l.map(x => x.dataset.i))).find(x => x !== left[0]); await p.locator(`.en-pairs [data-s="0"][data-i="${left[0]}"]`).click(); await p.locator(`.en-pairs [data-s="1"][data-i="${o}"]`).click(); ok(await p.locator('.en-pairs .bad').count() === 2, 'a wrong pair is red'); await p.screenshot({ path: out + '/pairs.png' }); } for (const i of left) { await p.locator(`.en-pairs [data-s="0"][data-i="${i}"]`).click(); await p.locator(`.en-pairs [data-s="1"][data-i="${i}"]`).click(); } ok(await p.locator('.en-pairs .ok').count() === 10, 'all pairs are found'); await p.locator('#go').click(); }
  for (let i = 0; i < 4; i++) { await p.waitForSelector('.en-hear'); const w = await p.locator('.en-hear').getAttribute('data-say'); await p.locator('.opt').filter({ hasText: new RegExp(`^[A-D]${w}$`) }).first().click(); ok(await p.locator('.why:not(.miss)').count() === 1, `heard ${w}`); await p.locator('#go').click(); } ok(/୧୪ଟିରୁ ୧୩ଟି/.test(await p.locator('.en-end').textContent()), `pairs score, got ${await p.locator('.en-end').textContent()}`);
  ok(!errs.length, 'page errors: ' + errs.join(' | ')); console.log(`${n} checks, ${bad} not ok`); await b.close(); s.close();
})().catch(e => { console.log('STOPPED', e.message.slice(0, 600)); process.exit(1); });
