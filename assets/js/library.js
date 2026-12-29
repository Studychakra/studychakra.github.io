// Study material and Mock tests share this page: search, filters and sorting
import { $, $$, catalog, params, url, icon, esc, plural, materialItem, testItem, hay, isNew, failed, store, lockBox } from './core.js';

const TESTS = document.body.dataset.page === 'tests', app = $('#app');
const F = { q: params.get('q') || '', s: params.get('s') || '', g: params.get('g') || '', t: params.get('t') || '', k: params.get('k') || '', sort: params.get('sort') || 'new', fresh: params.get('fresh') || '' };

function draw(c) {
  const all = TESTS ? c.tests : c.materials, used = c.sections.filter(x => all.some(i => i.section === x.id));
  if (!all.length) { app.innerHTML = `<div class="empty"><b>${TESTS ? 'No mock tests yet' : 'No study material yet'}</b>New items will appear here as soon as they are added.</div>`; return; }
  app.innerHTML = `<div class="filters"><div class="search">${icon('search')}<input type="search" id="q" placeholder="${TESTS ? 'Search tests by subject, topic or exam' : 'Search notes by title, subject or topic'}" aria-label="Search" value="${esc(F.q)}"></div>
<fieldset class="seg"><legend class="sr">Section</legend>${[{ id: '', short: 'All' }, ...used].map(x => `<label><input type="radio" name="s" value="${x.id}"><span>${esc(x.short || x.name)}</span></label>`).join('')}</fieldset>
<div class="two"><select id="g" aria-label="Subject or exam"></select><select id="t" aria-label="Topic"></select><select id="k" aria-label="Type"></select>
<select id="sort" aria-label="Sort"><option value="new">Newest first</option><option value="az">Title A to Z</option>${TESTS ? '<option value="todo">Not tried first</option>' : ''}</select></div></div>
<div class="count" style="margin-bottom:4px"><span id="n" role="status"></span><label class="check" style="margin:0"><input type="checkbox" id="fresh"><span>New only</span></label></div><ul class="items cols" id="list"></ul><div id="more" style="margin-top:20px"></div>`;
  const opt = (v, n, cur) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(n)}</option>`;
  let limit = 24;
  const selects = () => {
    const inS = all.filter(i => !F.s || i.section === F.s), secs = F.s ? [c.sec[F.s]].filter(Boolean) : used;
    const groups = secs.flatMap(x => x.groups.filter(g => inS.some(i => i.section === x.id && i.group === g.id)).map(g => [x.id + '/' + g.id, g.name]));
    if (F.g && !F.g.includes('/')) F.g = (F.s || secs.find(x => x.groups.some(g => g.id === F.g))?.id) + '/' + F.g;
    if (!groups.some(g => g[0] === F.g)) { if (F.g) groups.push([F.g, nameOf(c, F.g)]); }
    $('#g').innerHTML = opt('', F.s ? `Every ${c.sec[F.s]?.groupWord || 'subject'}` : 'Every subject and exam', F.g) + groups.map(g => opt(g[0], g[1], F.g)).join('');
    const topics = [...new Set(inS.filter(i => !F.g || i.section + '/' + i.group === F.g).map(i => i.topic).filter(Boolean))].sort();
    if (F.t && !topics.includes(F.t)) topics.push(F.t);
    $('#t').innerHTML = opt('', 'Every topic', F.t) + topics.map(t => opt(t, t, F.t)).join('');
    $('#k').innerHTML = TESTS ? opt('', 'Chapter and full', F.k) + opt('chapter', 'Chapter tests', F.k) + opt('full', 'Full mocks', F.k)
      : opt('', 'Every type', F.k) + [...new Set(all.map(i => i.kind || 'Notes'))].sort().map(k => opt(k, k, F.k)).join('');
  };
  const list = () => {
    const words = F.q.toLowerCase().split(/\s+/).filter(Boolean), tried = new Set(store.state().attempts.map(a => a.id));
    let r = all.filter(i => (!F.s || i.section === F.s) && (!F.g || i.section + '/' + i.group === F.g) && (!F.t || i.topic === F.t) && (!F.k || (TESTS ? i.type === F.k : (i.kind || 'Notes') === F.k)) && (!F.fresh || isNew(i)) && words.every(w => hay(c, i).toLowerCase().includes(w)));
    r.sort(F.sort === 'az' ? (a, b) => a.title.localeCompare(b.title, 'en', { numeric: true }) : (a, b) => (F.sort === 'todo' ? tried.has(a.id) - tried.has(b.id) : 0) || (b.added || '').localeCompare(a.added || '') || (b.seq || 0) - (a.seq || 0));
    $('#n').textContent = plural(r.length, TESTS ? 'test' : 'item');
    $('#list').innerHTML = r.slice(0, limit).map(i => TESTS ? testItem(c, i) : materialItem(c, i)).join('');
    const any = F.q || F.s || F.g || F.t || F.k || F.fresh;
    $('#more').innerHTML = !r.length ? `<div class="empty"><b>Nothing matches yet</b>Try fewer filters or a shorter word.<br>${any ? '<button class="btn" id="clear">Clear filters</button>' : ''}</div>` : r.length > limit ? `<button class="btn line" id="showmore">Show ${Math.min(24, r.length - limit)} more</button>` : '';
    history.replaceState(null, '', url(location.pathname, { ...F, sort: F.sort === 'new' ? '' : F.sort }));
  };
  $$('[name=s]').forEach(r => { r.checked = r.value === F.s; r.onchange = () => { F.s = r.value; F.g = F.t = ''; limit = 24; selects(); list(); }; });
  selects(); $('#sort').value = F.sort; if (!$('#sort').value) $('#sort').value = 'new'; $('#fresh').checked = !!F.fresh;
  $('#q').oninput = e => { F.q = e.target.value; limit = 24; list(); };
  $('#g').onchange = e => { F.g = e.target.value; F.t = ''; selects(); list(); };
  for (const k of ['t', 'k', 'sort']) $('#' + k).onchange = e => { F[k] = e.target.value; limit = 24; list(); };
  $('#fresh').onchange = e => { F.fresh = e.target.checked ? 1 : ''; list(); };
  $('#more').onclick = e => { if (e.target.id === 'showmore') { limit += 24; list(); } if (e.target.id === 'clear') { Object.assign(F, { q: '', s: '', g: '', t: '', k: '', fresh: '' }); draw(c); } };
  list();
}
const nameOf = (c, sg) => { const [s, g] = sg.split('/'); return c.sec[s]?.groups.find(x => x.id === g)?.name || g; };
catalog().then(c => { draw(c); const el = document.createElement('div'); app.before(el); lockBox(c, el); }).catch(() => failed(app));
