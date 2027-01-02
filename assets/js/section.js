import { $, inGroup, inSection, topicIn, catalog, params, url, icon, esc, plural, failed, materialItem, testItem, lockBox, field } from './core.js';
import { wheel, gear } from './wheel.js';

const main = $('#main');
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
  const open = params.get('g');
  const groups = s.groups.map(g => ({ g, n: counts(c, i => inGroup(i, s.id, g.id)) })).map(x => ({ ...x, any: x.n.t + x.n.m }));
  const row = ({ g, n, any }, i) => {
    const extra = [...new Set([...c.tests, ...c.materials].filter(x => inGroup(x, s.id, g.id)).map(x => topicIn(x, g.id)))].filter(t => t && !g.topics.includes(t));
    const tops = [...g.topics, ...extra].map(t => ({ t, n: counts(c, x => inGroup(x, s.id, g.id) && topicIn(x, g.id) === t) }));
    const has = tops.filter(t => t.n.t + t.n.m), no = tops.filter(t => !(t.n.t + t.n.m));
    return `<details class="group" id="g-${esc(g.id)}" ${open === g.id || (!open && any && i < 3) ? 'open' : ''}><summary><span><h3>${esc(g.name)}</h3><small>${any ? text(n) : 'Being added'}</small></span>${icon('chev', 'chev')}</summary>
${has.length || g.links ? `<ul class="topics">${has.map(({ t, n }) => `<li><span>${esc(t)}</span><span class="row" style="gap:2px 16px">${n.t ? `<a href="${url('tests.html', { s: s.id, g: g.id, t })}">${plural(n.t, 'test')}</a>` : ''}${n.m ? `<a href="${url('library.html', { s: s.id, g: g.id, t })}">${plural(n.m, 'PDF')}</a>` : ''}</span></li>`).join('')}${(g.links || []).map(l => `<li><span>${esc(l.t)}</span><a href="${esc(l.url)}">${esc(l.b || 'Open')}</a></li>`).join('')}</ul>` : ''}
${no.length ? `<p class="mute">Topics to come: ${no.map(x => esc(x.t)).join(', ')}.</p>` : ''}</details>`;
  };
  const newest = [...c.tests.map(x => ['t', x]), ...c.materials.map(x => ['m', x])].filter(([, x]) => inSection(x, s.id)).sort((a, b) => (b[1].added || '').localeCompare(a[1].added || '') || (b[1].seq || 0) - (a[1].seq || 0)).slice(0, 4);
  const top = document.createElement('section'); top.className = 'sec-top'; top.dataset.tone = s.tone; top.style.marginTop = '0';
  top.innerHTML = `<div class="wrap"><h1>${esc(s.name)}</h1><p>${esc(s.blurb || '')}</p><div class="row" style="margin-top:18px"><a class="btn gold" href="${url('tests.html', { s: s.id })}">All ${esc(s.short || s.name)} tests</a><a class="btn gold" style="background:transparent;color:#fff;border-color:#ffffff8c" href="${url('library.html', { s: s.id })}">All PDFs</a></div></div>`;
  main.before(top); main.style.paddingTop = '0'; main.dataset.tone = s.tone;
  main.innerHTML = `${[...groups].sort((a, b) => !!b.any - !!a.any).map(row).join('')}
${newest.length ? `<section class="sect"><h2>Newly added here</h2><ul class="items cols">${newest.map(([k, x]) => k === 't' ? testItem(c, x) : materialItem(c, x)).join('')}</ul></section>` : ''}`;
  const lk = document.createElement('div'); main.prepend(lk); lockBox(c, lk, { s: s.id });
  if (open) $('#g-' + CSS.escape(open))?.scrollIntoView();
}).catch(() => failed(main));
