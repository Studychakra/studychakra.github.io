import { $, foldName, inGroup, inSection, catalog, params, url, esc, plural, failed, materialItem, testItem, lockBox, field } from './core.js';
import { wheel, gear } from './wheel.js';

const main = $('#main'), TONES = ['blue', 'red', 'leaf', 'plum', 'teal'];
const counts = (c, f) => ({ t: c.tests.filter(f).length, m: c.materials.filter(f).length });
const text = n => [n.t && plural(n.t, 'test'), n.m && plural(n.m, 'PDF')].filter(Boolean).join(', ');

catalog().then(c => {
  const s = c.sec[params.get('s')] || field(c);      // without a name in the link: the exam the student has chosen
  if (!s) {
    main.innerHTML = `<div class="page-head"><h1>Subjects and exams</h1><p>Pick a section to see everything in it.</p></div><div class="doors">${c.sections.map((x, i) => `<a class="door" data-tone="${x.tone}" href="${x.page || url('section.html', { s: x.id })}"><span class="bg">${i % 2 ? wheel(8) : gear(18)}</span><h3>${esc(x.name)}</h3><p>${esc(x.blurb || '')}</p><ul>${x.groups.map(g => `<li>${esc(g.name)}</li>`).join('')}</ul></a>`).join('')}</div>`;
    return;
  }
  if (s.page) return location.replace(s.page);      // a section with a page of its own
  document.title = document.title.replace('Subjects and exams', s.name);
  const groups = s.groups.map(g => ({ g, n: counts(c, i => inGroup(i, s.id, g.id)) })).map(x => ({ ...x, any: x.n.t + x.n.m, to: url(x.n.t ? 'tests.html' : 'library.html', { s: s.id, g: x.g.id }) }));
  const wanted = groups.find(x => x.g.id === params.get('g')); if (wanted?.any) return location.replace(wanted.to);      // a link to one subject opens its folder
  const full = groups.filter(x => x.any), empty = groups.filter(x => !x.any), at = Math.max(0, TONES.indexOf(s.tone));
  const newest = [...c.tests.map(x => ['t', x]), ...c.materials.map(x => ['m', x])].filter(([, x]) => inSection(x, s.id)).sort((a, b) => (b[1].added || '').localeCompare(a[1].added || '') || (b[1].seq || 0) - (a[1].seq || 0)).slice(0, 4);
  const top = document.createElement('section'); top.className = 'sec-top'; top.dataset.tone = s.tone; top.style.marginTop = '0';
  top.innerHTML = `<div class="wrap"><h1>${esc(s.name)}</h1><p>${esc(s.blurb || '')}</p><div class="row" style="margin-top:18px"><a class="btn gold" href="${url('tests.html', { s: s.id })}">All ${esc(s.short || s.name)} tests</a><a class="btn gold" style="background:transparent;color:#fff;border-color:#ffffff8c" href="${url('library.html', { s: s.id })}">All PDFs</a></div></div>`;
  main.before(top); main.style.paddingTop = '0'; main.dataset.tone = s.tone;
  main.innerHTML = `<ul class="folds" style="margin-top:22px;isolation:isolate">${full.map(({ g, n, to }, i) => `<li><a class="fold" data-tone="${TONES[(i + at) % 5]}" href="${to}"><b>${foldName(g.name)}</b><span>${text(n)}</span></a></li>`).join('')}</ul>
${empty.length ? `<p class="mute">Being added: ${empty.map(x => esc(x.g.name)).join(', ')}.</p>` : ''}
${newest.length ? `<section class="sect"><h2>Newly added here</h2><ul class="items cols">${newest.map(([k, x]) => k === 't' ? testItem(c, x) : materialItem(c, x)).join('')}</ul></section>` : ''}`;
  const lk = document.createElement('div'); main.prepend(lk); lockBox(c, lk, { s: s.id });
}).catch(() => failed(main));
