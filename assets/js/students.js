// Owner desk, "Students" tab: who logged in, who asks for the locked content, and the mock tests each of them finished.
// The owner logs in here with the Google account named in the rules of the Firebase project. For any other account the project refuses.
import { $, $$, esc, icon, plural, num, ask, toast, catalog } from './core.js';
import { sayLogin } from './account.js';
import { rawKey } from './lock.js';
import { withRecords, privacy, stamp, cell, table, pct, avg, face, chip, tiles, day, took, bandTone } from './records.js';
import { analyse, story, rw } from './analysis.js';

const FIRST = 50;
export const studentsPane = (p, o) => withRecords(p, 'Students', o, async (d, f) => {
  const c = await catalog(), { m, db } = f; if (!p.isConnected) return;
  const locks = (c.locks || []).filter(l => !d.packs[l.id] || l.open && d.packs[l.id] !== rawKey(l)), lock = esc(c.locks?.[0]?.name || 'the locked content');
  const last = s => d.of(s.id).at(-1)?.at || s.asked, wait = d.people.filter(s => s.status === 'wait').sort((x, y) => y.asked - x.asked), rest = d.people.filter(s => s.status !== 'wait').sort((x, y) => last(y) - last(x)), newest = [...d.scores].reverse();
  const who = s => `${face(s)}<b>${esc(s.name)}</b><small>${esc(s.email)}</small>`, b = (id, act, text, cls = 'line') => `<button class="btn ${cls} sm" data-do="${act}" data-id="${esc(id)}">${text}</button>`;
  const tests = s => {
    const l = d.of(s.id), g = d.tests(s.id), more = g.length < l.length;
    return `<small>${s.status === 'new' ? 'Logged in' : `Asked for ${lock}`} on ${stamp(s.asked)}</small><small>${l.length ? `${plural(g.length, 'test')} finished${more ? ` in ${plural(l.length, 'attempt')}` : ''}, last on ${stamp(l.at(-1).at)}</small><small>${more ? `Average of first attempts ${chip(avg(g.map(x => x[0])))}, of latest attempts ${chip(avg(g.map(x => x.at(-1))))}` : `Average ${chip(avg(l))}`}` : 'No test finished yet'}</small>${l.length ? `<details data-tests="${esc(s.id)}"><summary class="linkish">See the tests</summary></details>` : ''}`;
  };
  const now = day(Date.now()), today = d.scores.filter(x => day(x.at) === now);
  p.innerHTML = `<div class="row between"><h2>Students</h2><button class="btn line sm" id="again">Refresh</button></div>
${d.people.length ? tiles([['Logged in', d.people.length, 'blue'], ['Tests finished', d.scores.length, 'plum'], ['Tests today', today.length, 'haldi'], ['Average score', d.scores.length ? `${avg(d.scores)}%` : 'None yet', bandTone(avg(d.scores))]]) : ''}
${locks.map(l => `<div class="own-msg" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between"><span>${l.open ? `Students you let in cannot open ${esc(l.name)} yet.` : `Students you let in cannot open ${esc(l.name)} yet. First open it on this device with its password, from the home page, and then come back here.`}</span>${l.open ? `<button class="btn sm" data-key="${esc(l.id)}">Give them the key</button>` : ''}</div>`).join('')}
${wait.length ? `<section class="box" data-tone="red"><h3><span class="ic">${icon('lock')}</span>Asking for ${lock} (${wait.length})</h3><ul class="own-list">${wait.map(s => `<li class="own-row"><div>${who(s)}${tests(s)}</div><div class="row">${b(s.id, 'ok', 'Let in', '')}${b(s.id, 'no', 'Refuse')}</div></li>`).join('')}</ul></section>` : ''}
${d.people.length ? '<label class="field" style="margin-top:22px"><span>Find a student or a test</span><input type="search" id="find" autocomplete="off"></label>' : ''}
<section class="box" data-tone="plum"><h3><span class="ic">${icon('test')}</span>Newest scores</h3><div id="new"></div></section>
<section class="box" data-tone="blue"><h3><span class="ic">${icon('me')}</span>Everyone who logged in (${d.people.length})</h3>${d.scores.length ? '<p class="mute small">The answers are shown after each test, so the first attempt says the most about what a student knew. “See the tests” shows every attempt.</p>' : ''}<div id="all"></div></section>
${privacy(f.user)}`;
  let showNew = FIRST, showAll = FIRST;
  const more = (n, id) => n > 0 ? `<p><button class="btn line sm" id="${id}">Show ${Math.min(n, 100)} more</button></p>` : '';
  const paint = () => {
    const w = ($('#find')?.value || '').toLowerCase().trim().split(/\s+/), hit = t => { t = t.toLowerCase(); return w.every(y => t.includes(y)); }, label = x => { const s = d.who.get(x.uid); return `${s?.name || ''} ${s?.email || ''}`; };
    const l = newest.filter(x => hit(`${label(x)} ${x.title}`)), e = rest.filter(s => hit(`${s.name} ${s.email}`) || d.of(s.id).some(x => hit(`${s.name} ${s.email} ${x.title}`)));
    $('#new').innerHTML = l.length ? table(['Student', 'Test', 'Attempt', 'Score', 'Right', 'Wrong', 'Finished on', 'Time taken'], l.slice(0, showNew).map(x => [`<span class="fc">${face(d.who.get(x.uid) || { id: x.uid })}${esc(d.who.get(x.uid)?.name || 'Deleted')}</span>`, esc(x.title), `<span style="white-space:nowrap">${x.nth} of ${d.tries(x).length}</span>`, `<span style="white-space:nowrap">${num(x.score)} of ${num(x.max)}</span> ${chip(pct(x))}`, rw(x.right, 1), rw(x.wrong), cell(x.at), took(x.time)])) + more(l.length - showNew, 'mn') : `<p class="mute">${newest.length ? 'Nothing matches.' : 'Nobody has finished a mock test after logging in yet.'}</p>`;
    $('#all').innerHTML = e.length ? `<ul class="own-list">${e.slice(0, showAll).map(s => `<li class="own-row"><div>${who(s)}${s.status === 'ok' ? `<small>Can open ${lock}</small>` : s.status === 'no' ? `<small>Not let in to ${lock}</small>` : ''}${tests(s)}</div><div class="row">${d.of(s.id).length ? `<button class="btn sm" data-look="${esc(s.id)}">See progress</button>` : ''}${s.status === 'ok' ? b(s.id, 'no', `Remove from ${lock}`) : b(s.id, 'ok', `Let in to ${lock}`)}${b(s.id, 'del', 'Delete', 'red line')}</div></li>`).join('')}</ul>${more(e.length - showAll, 'ma')}` : `<p class="mute">${rest.length ? 'Nobody matches.' : wait.length ? 'Only the people listed above so far.' : 'Nobody has logged in yet.'}</p>`;
    $('#mn')?.addEventListener('click', () => { showNew += 100; paint(); }); $('#ma')?.addEventListener('click', () => { showAll += 100; paint(); }); wire();
  };
  const run = async (btn, fn, done) => { btn.disabled = true; try { await fn(); toast(done); f.again(); } catch (e) { btn.disabled = false; toast(sayLogin(e)); } };
  const wire = () => {
    $$('[data-tests]', p).forEach(x => x.ontoggle = () => { if (x.open && !x.dataset.full) { x.dataset.full = 1; x.insertAdjacentHTML('beforeend', d.tests(x.dataset.tests).sort((a, y) => y.at(-1).at - a.at(-1).at).map(story).join('')); } });
    $$('[data-look]', p).forEach(x => x.onclick = () => analyse(x.dataset.look));
    $$('[data-do]', p).forEach(x => x.onclick = async () => {
      const s = d.who.get(x.dataset.id), act = x.dataset.do, ref = m.doc(db, 'students', s.id);
      if (act === 'no' && s.status === 'ok' && !await ask(`Remove ${s.name}?`, 'The content closes the next time they open the website, or up to 6 hours later. What they already saw or saved cannot be taken back. Their scores stay here.', 'Remove', { danger: true })) return;
      if (act === 'del') {
        if (!await ask(`Delete ${s.name}?`, 'Their name, email and scores will be deleted for good. They can log in again later.', 'Delete', { danger: true })) return;
        return run(x, async () => { for (; ;) { const r = await m.getDocs(m.query(m.collection(db, 'scores'), m.where('uid', '==', s.id), m.limit(200))); if (r.empty) break; const w = m.writeBatch(db); r.docs.forEach(y => w.delete(y.ref)); await w.commit(); } await m.deleteDoc(ref); }, 'Deleted.');
      }
      run(x, () => m.updateDoc(ref, { status: act, decided: m.serverTimestamp() }), act === 'ok' ? `${s.name} can now open the locked content.` : 'Done.');
    });
  };
  paint(); if ($('#find')) $('#find').oninput = () => { showNew = showAll = FIRST; paint(); };
  $('#again').onclick = f.again; $('#gout').onclick = f.out;
  $$('[data-key]', p).forEach(x => x.onclick = () => { const l = c.locks.find(y => y.id === x.dataset.key); run(x, () => m.setDoc(m.doc(db, 'packs', l.id), { key: rawKey(l), at: m.serverTimestamp() }), `Students you let in can now open ${l.name}.`); });
});
