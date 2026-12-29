import { $, $$, catalog, store, esc, rich, plural, materialItem, testItem, questionsByKeys, reviewCard, markBtn, failed } from './core.js';

const app = $('#app');
(async () => {
  const c = await catalog(), m = store.state().marks, by = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const T = by(m.t).map(i => c.tests.find(t => t.id === i)).filter(Boolean), M = by(m.m).map(i => c.materials.find(t => t.id === i)).filter(Boolean), keys = by(m.q);
  const F = by(m.f).length ? [...(await fetch('content/formulas.json').then(r => r.json()).catch(() => ({ items: [] }))).items, ...c.formulas].filter(f => m.f[f.id]) : [];
  const { list } = await questionsByKeys(c, keys.slice(0, 100));
  const last = Object.entries(store.state().pdf).sort((a, b) => b[1].at - a[1].at).map(([i, p]) => [c.materials.find(x => x.id === i), p]).filter(([x, p]) => x && p.page < p.of).slice(0, 3);
  app.innerHTML = (last.length ? `<h2>Continue reading</h2><div class="todo" style="margin-bottom:34px">${last.map(([x, p]) => `<a href="read.html?id=${encodeURIComponent(x.id)}"><span class="num">${p.page}</span><span><b>${esc(x.title)}</b><small>Page ${p.page} of ${p.of}</small></span></a>`).join('')}</div>` : '') +
    (T.length + M.length + F.length + list.length ? '' : '<div class="empty"><b>Nothing saved yet</b>Tap the bookmark on any question, test, PDF or formula to keep it here.<br><a class="btn" href="tests.html">See mock tests</a></div>') +
    (list.length ? `<div class="row between"><h2>${plural(list.length, 'question')}</h2><a class="btn sm" href="test.html?mode=saved">Practise these</a></div>${list.map((q, i) => reviewCard(c, q, i, null)).join('')}` : '') +
    (T.length ? `<h2 class="sect">Tests</h2><ul class="items cols">${T.map(t => testItem(c, t)).join('')}</ul>` : '') + (M.length ? `<h2 class="sect">Study material</h2><ul class="items cols">${M.map(t => materialItem(c, t)).join('')}</ul>` : '') +
    (F.length ? `<h2 class="sect" style="margin-bottom:14px">Formulas</h2><div class="formulas">${F.map(f => `<article class="fcard"><h3>${esc(f.t)}</h3>${markBtn('f', f.id, f.t)}<div class="fbig">${rich(`$${f.f}$`)}</div><p>${rich(f.n)}</p></article>`).join('')}</div>` : '');
})().catch(() => failed(app));
