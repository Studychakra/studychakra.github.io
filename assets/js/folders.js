// Mock tests in folders: section, then subject or exam, then topic, then chapter.
// A search or a quick list shows plain results instead of folders.
// When a student has chosen an exam, the folders start inside it.
import { $, $$, foldName, inGroup, inSection, topicIn, catalog, url, icon, esc, plural, testItem, hay, isNew, failed, store, lockBox, typingCard, typingFor, mine, hasTyping, fieldName } from './core.js';

const app = $('#app'), TONES = ['blue', 'red', 'leaf', 'plum', 'teal'], KEYS = ['q', 's', 'g', 't', 'c', 'k', 'sort', 'fresh', 'all', 'wide'], blank = Object.fromEntries(KEYS.map(k => [k, '']));
const EXPECTED = 'Expected questions', FIRST = ['Full mocks', 'Previous-year papers'], MONTHS = 'January February March April May June July August September October November December'.split(' ');
const read = () => { const p = new URLSearchParams(location.search), o = Object.fromEntries(KEYS.map(k => [k, p.get(k) || ''])); if (o.g.includes('/')) [o.s, o.g] = o.g.split('/'); return o; };
let F = read(), c, all, own, limit = 24, before = null;      // all = the whole catalog, own = the part for the chosen exam, c = the one on show

// The date and shift of a previous-year paper, so that papers can stand in the order in which they were held
const shift = t => { const m = t.match(/\b(\d{1,2}) ([A-Z][a-z]+) (\d{4}), (\d{1,2}):(\d\d) ([AP])M/), at = m ? MONTHS.indexOf(m[2]) : -1; return at < 0 ? null : { month: `${m[2]} ${m[3]}`, n: Date.UTC(m[3], at, m[1], m[4] % 12 + (m[6] === 'P' ? 12 : 0), m[5]) }; };
// "Tenses 3: chapter test" belongs to the chapter "Tenses", "ASO mock 2, Paper I" to "ASO mock 2"
const chapter = t => {
  const d = shift(t); if (d) return d.month;
  const m = t.match(/(\w+) (?:practice )?mock (\d+)[,:] Paper/); if (m) return `${m[1]} mock ${m[2]}`;
  return t.replace(/:? ?\(?\b(chapter test|practice set|set|part|test)\)? ?\w{0,2}$/i, '').replace(/(^|\D)\d{1,2}$/, '$1').replace(/[\s:,-]+$/, '');
};
const byTitle = (a, b) => { const x = shift(a.title), y = shift(b.title); return x && y ? x.n - y.n : chapter(a.title).localeCompare(chapter(b.title), 'en', { numeric: true }) || a.title.localeCompare(b.title, 'en', { numeric: true }); };
const byNew = (a, b) => (b.added || '').localeCompare(a.added || '') || (b.seq || 0) - (a.seq || 0);
const split = (T, f) => { const m = new Map(); for (const t of T) { const k = f(t); m.has(k) ? m.get(k).push(t) : m.set(k, [t]); } return m; };
const href = o => url('tests.html', o), items = T => `<ul class="items cols">${T.map(t => testItem(c, t)).join('')}</ul>`;
const done = () => new Set(store.state().attempts.map(a => a.id));

const folder = (name, o, T, tone, tried, small = '') => { const n = T.filter(t => tried.has(t.id)).length; return `<li><a class="fold" data-tone="${tone}" data-in href="${href(o)}"><b>${foldName(name)}</b>${small ? `<small>${esc(small)}</small>` : ''}<span>${plural(T.length, 'test')}${n ? `<i>${n} done</i>` : ''}</span></a></li>`; };
// A topic with a single test: its folder opens the test itself, without a list with one line in between
const single = (name, t, tone, tried) => `<li><a class="fold" data-tone="${tone}" href="${url('test.html', { id: t.id })}"><b>${foldName(name)}</b><span>${plural(t.count, 'question')}${tried.has(t.id) ? '<i>done</i>' : ''}</span></a></li>`;
const folders = (list, cls = '') => `<ul class="folds ${cls}">${list.join('')}</ul>`;
const typingFolder = '<li><a class="fold typ-f" href="typing/"><b>Typing test</b><small>400 words in 10 minutes</small><span>Open</span></a></li>';

const quickLists = `<h3 class="folds-h">Quick lists</h3><div class="row quick">${[['Newest tests', { all: 1 }], ['Full mocks', { k: 'full' }], ['Chapter tests', { k: 'chapter' }], ['Not tried yet', { all: 1, sort: 'todo' }]].map(([n, o]) => `<a class="btn line sm" data-in href="${href(o)}">${n}</a>`).join('')}</div>`;

function inFolder() {
  const top = !F.s && c.field, tried = done(), { g, t, c: ch } = F, s = F.s || c.field?.id || '', S = c.sec[s], G = S?.groups.find(x => x.id === g), at = { s, g };
  let T = c.tests.filter(x => (!S || inSection(x, s)) && (!G || inGroup(x, s, g)) && (!t || topicIn(x, g) === t) && (!ch || chapter(x.title) === ch)), body;
  const path = [c.field ? [fieldName(c.field), {}] : ['All folders', {}], S && S !== c.field && [S.name, { s }], G && [G.name, at], t && [t, { ...at, t }], ch && [ch, { ...at, t, c: ch }]].filter(Boolean);
  const topicOrder = k => { const i = FIRST.indexOf(k); return i >= 0 ? i - 9 : (G?.topics.indexOf(k) + 1 || 99); };
  const chapters = T => {
    const m = split(T, x => chapter(x.title)), many = [...m].filter(([, l]) => l.length > 1), one = [...m].filter(([, l]) => l.length < 2).flatMap(([, l]) => l).sort(byTitle);
    if (T.length <= 12 || many.length < 2 || one.length > T.length / 2) return items([...T].sort(byTitle));
    many.sort((a, b) => byTitle(a[1][0], b[1][0]));
    return folders(many.map(([k, l], i) => folder(k, { ...at, t: topicIn(l[0], g), c: k }, l, TONES[i % 5], tried)), 'mini') + (one.length ? `<h3 class="folds-h">More tests</h3>${items(one)}` : '');
  };
  // "Odisha GK: history", "Odisha GK: land": one heading for all topics with the same first words
  const topicFolders = (m, head) => { const card = (name, [k, l], i) => l.length < 2 ? single(name, l[0], TONES[i % 5], tried) : folder(name, { ...at, t: k }, l, TONES[i % 5], tried), cut = k => k.indexOf(': '), up = k => k.slice(cut(k) + 2).replace(/^./, a => a.toUpperCase()); return m.length && m.every(([k]) => cut(k) > 0) ? (head.length ? folders(head) : '') + [...split(m, ([k]) => k.slice(0, cut(k)))].map(([h, l]) => `<h3 class="folds-h">${esc(h)}</h3>${folders(l.map((x, i) => card(up(x[0]), x, i)))}`).join('') : folders([...head, ...m.map((x, i) => card(x[0], x, i))]); };
  if (!S) body = typingCard() + folders(c.sections.map(x => [x, c.tests.filter(q => inSection(q, x.id))]).filter(x => x[1].length).map(([x, l]) => folder(x.name, { s: x.id }, l, x.tone, tried, x.groups.filter(q => l.some(i => inGroup(i, x.id, q.id))).slice(0, 5).map(q => q.name).join(', ') + ' and more')), 'big') + quickLists;
  else if (!G && S.page) body = `<p><a class="btn line sm" href="${S.page}">Open the course</a></p>${items([...T].sort(byTitle))}`;
  else if (!G) {
    const list = S.groups.map(q => [q, T.filter(x => inGroup(x, s, q.id))]).filter(x => x[1].length), typing = S.groups.findIndex(q => q.links?.some(l => /^typing\//.test(l.url)));
    const out = list.map(([q, l], i) => folder(q.name, { s, g: q.id }, l, TONES[(i + Math.max(0, TONES.indexOf(S.tone))) % 5], tried));
    if (typing >= 0 && !top) out.splice(Math.min(typing, out.length), 0, typingFolder);
    if (top) out.push(...c.sections.filter(x => x.page).map(x => [x, c.tests.filter(q => q.section === x.id)]).filter(x => x[1].length).map(([x, l]) => folder(x.name, { s: x.id }, l, x.tone, tried)));
    const rest = T.filter(x => !S.groups.some(q => inGroup(x, s, q.id))); body = (top && hasTyping(S) ? typingCard() : '') + folders(out) + (rest.length ? items(rest) : '') + (top ? quickLists : '');
  } else if (!t && !ch) {
    const hard = T.filter(x => x.topic === EXPECTED), all = T; T = T.filter(x => x.topic !== EXPECTED);      // the expected questions always have a folder of their own, at the top
    const m = [...split(T, x => topicIn(x, g))].sort((a, b) => topicOrder(a[0]) - topicOrder(b[0]) || a[0].localeCompare(b[0]));
    const named = m.filter(x => x[0]), other = m.find(x => !x[0]);       // every topic is a folder, however few tests there are
    // "Thermodynamics: topic-wise questions" has a folder of its own, and can also be reached from "Thermodynamics"
    const next = S.groups.filter(q => q.name.startsWith(G.name + ': ')).map(q => [q, c.tests.filter(x => inGroup(x, s, q.id))]).filter(x => x[1].length);
    const head = [...next.map(([q, l]) => folder(q.name, { s, g: q.id }, l, 'leaf', tried)), ...(hard.length ? [folder(EXPECTED, { ...at, t: EXPECTED }, hard, 'red', tried, 'Hard level, the whole subject')] : [])];
    body = (G.links?.some(l => /^typing\//.test(l.url)) ? typingCard() : '') + (m.length < 2 && !head.length ? chapters(T) : topicFolders(named, head) + (other ? `<h3 class="folds-h">Other tests</h3>${items(other[1].sort(byTitle))}` : '')); T = all;
  } else body = ch ? items(T.sort(byTitle)) : chapters(T);
  const pdfs = G && !t && !ch ? c.materials.filter(x => inGroup(x, s, g)).length : 0;
  if (pdfs) body += `<h3 class="folds-h">Notes and books</h3>${folders([`<li><a class="fold" data-tone="teal" href="${url('library.html', { s, g })}"><b>PDF notes</b><span>${plural(pdfs, 'PDF')}</span></a></li>`])}`;
  const n = T.filter(x => tried.has(x.id)).length, last = path.at(-1)[0];
  $('#view').innerHTML = (S ? `${path.length > 1 ? `<nav class="crumbs" aria-label="Folders">${path.slice(0, -1).map(([n, o]) => `<a data-in href="${href(o)}">${esc(n)}</a>`).join(icon('chev'))}</nav>` : ''}<div class="folds-top"><h2 tabindex="-1">${esc(last)}</h2><p id="n" role="status">${plural(T.length, 'test')}${n ? `, ${n} done` : ''}</p></div>` : `<p class="sr" id="n" role="status">${plural(T.length, 'test')}</p>`) + (T.length ? body : '<div class="empty"><b>This folder is empty</b>New tests will appear here as soon as they are added.</div>');
}

function results() {
  const words = F.q.toLowerCase().split(/\s+/).filter(Boolean), tried = done(), opt = (v, n, cur) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(n)}</option>`, sg = F.s && F.g ? `${F.s}/${F.g}` : F.s, typing = F.q ? typingFor(words) : '';
  const fits = t => (!F.s || inSection(t, F.s)) && (!F.g || inGroup(t, F.s, F.g)) && (!F.t || topicIn(t, F.g) === F.t) && (!F.k || t.type === F.k) && (!F.fresh || isNew(t)) && words.every(w => hay(c, t).toLowerCase().includes(w)), T = c.tests.filter(fits), more = F.q && c.field && !F.s ? all.tests.filter(fits).length - T.length : 0;
  T.sort(F.sort === 'az' ? byTitle : (a, b) => (F.sort === 'todo' ? tried.has(a.id) - tried.has(b.id) : 0) || byNew(a, b));
  const pick = $('#view .picks');                     // the lists stay in place while the results change
  if (!pick) $('#view').innerHTML = `<nav class="crumbs" aria-label="Folders"><a data-in href="tests.html">${esc(own.field ? fieldName(own.field) : 'All folders')}</a></nav><p style="margin:0 0 14px"><a class="btn line sm" data-in href="tests.html">Show folders</a></p><div class="filters picks"><div class="two three"><select id="g" aria-label="Subject or exam"></select><select id="k" aria-label="Type"></select><select id="sort" aria-label="Sort"></select></div></div><div class="count" style="margin-bottom:4px"><span id="n" role="status"></span><label class="check" style="margin:0"><input type="checkbox" id="fresh"><span>New only</span></label></div><div id="typ"></div><ul class="items cols" id="list"></ul><div id="more" style="margin-top:20px"></div>`;
  $('#g').innerHTML = opt('', 'Every subject and exam', sg) + c.sections.map(x => `<optgroup label="${esc(x.name)}">${opt(x.id, 'All ' + x.name, sg)}${x.groups.filter(g => c.tests.some(t => inGroup(t, x.id, g.id))).map(g => opt(`${x.id}/${g.id}`, g.name, sg)).join('')}</optgroup>`).join('');
  $('#k').innerHTML = opt('', 'Chapter and full', F.k) + opt('chapter', 'Chapter tests', F.k) + opt('full', 'Full mocks', F.k); $('#sort').innerHTML = opt('', 'Newest first', F.sort) + opt('az', 'Title A to Z', F.sort) + opt('todo', 'Not tried first', F.sort); $('#fresh').checked = !!F.fresh;
  $('#n').textContent = plural(T.length + (typing.match(/<li /g) || []).length, 'test'); $('#typ').innerHTML = typing; $('#list').innerHTML = T.slice(0, limit).map(t => testItem(c, t)).join('');
  $('#more').innerHTML = !T.length ? (typing ? '' : '<div class="empty"><b>Nothing matches yet</b>Try a shorter word, or look in the folders.<br><a class="btn" data-in href="tests.html">Open the folders</a></div>') : T.length > limit ? `<button class="btn line" id="showmore">Show ${Math.min(24, T.length - limit)} more</button>` : '';
  if (more) $('#more').insertAdjacentHTML('beforeend', `<p style="margin:18px 0 0"><button class="btn line" id="wide">Show ${more}${T.length ? ' more' : ''} from other exams</button></p>`);
}

const flat = () => F.q || F.k || F.fresh || F.all;
function draw() {
  c = F.wide || F.s && !own.sections.some(x => x.id === F.s) ? all : own;      // a link to another exam, and a search in everything, still work
  flat() ? results() : inFolder();
  $('.page-head p').hidden = !!(flat() || F.s); $('#lock').hidden = !!(flat() || F.g);   // inside a folder only the folder matters
  $$('.lockbox', $('#lock')).forEach(x => { const s = F.s || c.field?.id; x.hidden = !!s && x.dataset.s !== s; });
}
const keep = () => history.replaceState(null, '', href(F));
function open(to) { history.pushState(null, '', to); F = read(); limit = 24; before = null; $('#q').value = F.q; $('#view').innerHTML = ''; draw(); const y = app.getBoundingClientRect().top + scrollY - 90; if (scrollY > y) scrollTo(0, y); $('#view h2')?.focus({ preventScroll: true }); }

catalog().then(cat => {
  all = c = cat; own = mine(cat); if (!c.tests.length) { app.innerHTML = '<div class="empty"><b>No mock tests yet</b>New items will appear here as soon as they are added.</div>'; return; }
  if (F.g && !F.s) F.s = c.sections.find(x => x.groups.some(g => g.id === F.g))?.id || '';
  app.innerHTML = `<div class="search" style="margin-bottom:22px">${icon('search')}<input type="search" id="q" placeholder="Search tests or typing test" aria-label="Search tests by subject, topic or exam" value="${esc(F.q)}"></div><div id="view"></div><div id="lock" style="margin-top:26px"></div>`;
  lockBox(c, $('#lock')); draw();
  $('#q').oninput = e => {
    const q = e.target.value; limit = 24;
    if (q.trim() && !F.q) { if (!flat()) { before = F; F = { ...blank }; } } else if (!q.trim() && before) { F = before; before = null; }
    F.q = q.trim() ? q : ''; if (!F.q) F.wide = ''; if (!flat()) $('#view').innerHTML = ''; draw(); keep();
  };
  app.addEventListener('click', e => {
    const a = e.target.closest('a[data-in]'); if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); open(a.href); }
    if (e.target.id === 'showmore') { limit += 24; draw(); }
    if (e.target.id === 'wide') { F.wide = '1'; draw(); keep(); }
  });
  app.addEventListener('change', e => {
    const { id, value, checked } = e.target; if (!['g', 'k', 'sort', 'fresh'].includes(id)) return;
    limit = 24; if (id === 'g') { [F.s, F.g = ''] = value.split('/'); F.t = ''; } else F[id] = id === 'fresh' ? (checked ? '1' : '') : value;
    if (!flat()) F.all = '1'; draw(); keep();
  });
  addEventListener('popstate', () => { F = read(); before = null; limit = 24; $('#q').value = F.q; $('#view').innerHTML = ''; draw(); });
}).catch(() => failed(app));
