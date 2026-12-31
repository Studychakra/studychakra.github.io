// Owner desk, "Students" tab: who logged in, who asks for the locked content, and the mock tests each of them finished.
// The owner logs in here with the Google account named in the rules of the Firebase project. For any other account the project refuses.
import { $, $$, esc, plural, num, mins, ask, toast, catalog } from './core.js';
import { firebase, flush, googleLogin, hasLogin, sayLogin, inApp } from './account.js';
import { rawKey } from './lock.js';

const day = t => t ? new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const clock = t => t ? new Date(t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }) : '';
const stamp = t => t ? `${day(t)}, ${clock(t)}` : '', cell = t => t ? `<span style="white-space:nowrap">${day(t)}</span><br><span style="white-space:nowrap">${clock(t)}</span>` : '';
// The time the test was finished. A score can arrive later, so the phone's own time counts, unless its clock runs ahead.
const done = x => x.at && x.at < ms(x.when) + 3e5 ? x.at : ms(x.when);
const ms = t => t?.toMillis ? t.toMillis() : 0, MAX = 1000;
const table = (head, rows) => `<div style="overflow-x:auto"><table class="nums"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

export async function studentsPane(p, { cat, say }) {
  if (!hasLogin(cat)) { p.innerHTML = '<h2>Students</h2><p class="mute">Google login is not set up yet. Once it is, everyone who logs in appears here, with the mock tests they finish.</p>'; return; }
  p.innerHTML = '<h2>Students</h2><p class="load" role="status">Loading…</p>';
  let f, user; try { await flush(cat).catch(() => { }); f = await firebase(cat, 'owner'); await f.auth.authStateReady(); user = f.auth.currentUser; } catch (e) { p.innerHTML = `<h2>Students</h2><p class="own-msg" role="alert">${esc(sayLogin(e))}</p>`; return; }
  if (!p.isConnected) return;
  const signIn = msg => {
    p.innerHTML = `<h2>Students</h2><p>Log in with your own Google account, the one you made the Firebase project with. Only that account can see students and scores.</p>${inApp() ? '<p class="own-msg">Google does not allow login inside this app. Open this page in Chrome or Safari.</p>' : ''}<div id="serr"></div><button class="btn" id="gin">Login with Google</button>`; if (msg) say($('#serr'), msg);
    $('#gin').onclick = async () => { try { await googleLogin(cat, 'owner'); studentsPane(p, { cat, say }); } catch (e) { say($('#serr'), sayLogin(e)); } };
  };
  if (!user) return signIn();
  const { m, db } = f; let studs, scores, packs, c;
  try {
    const all = async (name, ...q) => (await m.getDocs(m.query(m.collection(db, name), ...q))).docs.map(d => ({ id: d.id, ...d.data() }));
    [studs, scores, packs, c] = await Promise.all([all('students', m.orderBy('asked', 'desc'), m.limit(MAX)), all('scores', m.orderBy('when', 'desc'), m.limit(MAX)), all('packs'), catalog()]);
  } catch (e) { return signIn(/permission-denied/.test(e.code) ? `${user.email} is not the owner’s account. Log in with the owner’s Google account.` : sayLogin(e)); }
  if (!p.isConnected) return;

  const by = {}, same = {}; for (const s of scores) (by[s.uid] ||= []).push(s);
  for (const s of [...scores].sort((x, y) => done(x) - done(y))) { const l = same[`${s.uid}|${s.test}`] ||= []; l.push(s); s.nth = l.length; }   // which try at the same test this was
  const attempt = x => `${x.nth} of ${same[`${x.uid}|${x.test}`].length}`;
  const key = Object.fromEntries(packs.map(x => [x.id, x.key])), locks = (c.locks || []).filter(l => !key[l.id] || l.open && key[l.id] !== rawKey(l));
const wait = studs.filter(s => s.status === 'wait').sort((x, y) => ms(y.asked) - ms(x.asked)), last = s => ms(by[s.id]?.[0].when) || ms(s.asked), rest = studs.filter(s => s.status !== 'wait').sort((x, y) => last(y) - last(x));
  const avg = l => Math.round(l.reduce((a, s) => a + Math.max(0, s.score / s.max), 0) / l.length * 100), lock = esc(c.locks?.[0]?.name || 'the locked content'), name = Object.fromEntries(studs.map(s => [s.id, s]));
  const who = s => `<b>${esc(s.name)}</b><small>${esc(s.email)}</small>`, b = (id, act, text, cls = 'line') => `<button class="btn ${cls} sm" data-do="${act}" data-id="${esc(id)}">${text}</button>`;
  const pct = x => Math.round(Math.max(0, x.score / x.max) * 100), signed = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${num(Math.abs(Math.round(n * 100) / 100))}`;
  // One test of one student: every attempt in order, and how the marks moved
  const story = g => { const d = pct(g.at(-1)) - pct(g[0]), ps = g.map(x => `${pct(x)}%`);
    return `<div style="margin-top:18px"><b>${esc(g.at(-1).title)}</b>${g.length > 1 ? `<small>${plural(g.length, 'attempt')}: ${ps.length > 6 ? `${ps[0]} at first, ${ps.at(-1)} now` : ps.join(', then ')}. ${d > 0 ? `Up ${d} points since the first attempt.` : d < 0 ? `Down ${-d} points since the first attempt.` : 'Same as the first attempt.'}</small>` : ''}${table(['Attempt', 'Score', 'Change', 'Right', 'Wrong', 'Time taken', 'Finished on'], g.map((x, i) => [x.nth, `<span style="white-space:nowrap">${num(x.score)} of ${num(x.max)}</span><br>${pct(x)}%`, i ? signed(x.score - g[i - 1].score) : '', +x.right || 0, +x.wrong || 0, mins(+x.time || 0), cell(done(x))]))}</div>`; };
  const tests = s => { const l = by[s.id] || [], g = [...new Set(l.map(x => x.test))].map(t => same[`${s.id}|${t}`]).sort((x, y) => done(y.at(-1)) - done(x.at(-1))), more = g.length < l.length;
    return `<small>${s.status === 'new' ? 'Logged in' : `Asked for ${lock}`} on ${stamp(ms(s.asked))}</small><small>${l.length ? `${plural(g.length, 'test')} finished${more ? ` in ${plural(l.length, 'attempt')}` : ''}, last on ${stamp(done(g[0].at(-1)))}</small><small>${more ? `Average of first attempts ${avg(g.map(x => x[0]))}%, of latest attempts ${avg(g.map(x => x.at(-1)))}%` : `Average ${avg(l)}%`}` : 'No test finished yet'}</small>${l.length ? `<details><summary class="linkish">See the tests</summary>${g.map(story).join('')}</details>` : ''}`; };
  p.innerHTML = `<div class="row between"><h2>Students</h2><button class="btn line sm" id="again">Refresh</button></div>
${locks.map(l => `<div class="own-msg" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between"><span>${l.open ? `Students you let in cannot open ${esc(l.name)} yet.` : `Students you let in cannot open ${esc(l.name)} yet. First open it on this device with its password, from the home page, and then come back here.`}</span>${l.open ? `<button class="btn sm" data-key="${esc(l.id)}">Give them the key</button>` : ''}</div>`).join('')}
${wait.length ? `<section class="sect" style="margin-top:22px"><h3>Asking for ${lock} (${wait.length})</h3><ul class="own-list">${wait.map(s => `<li class="own-row"><div>${who(s)}${tests(s)}</div><div class="row">${b(s.id, 'ok', 'Let in', '')}${b(s.id, 'no', 'Refuse')}</div></li>`).join('')}</ul></section>` : ''}
<section class="sect" style="margin-top:22px"><h3>Newest scores</h3>${scores.length ? `<label class="field"><span>Find a student or a test</span><input type="search" id="find" autocomplete="off"></label><div id="new"></div>` : '<p class="mute">Nobody has finished a mock test after logging in yet.</p>'}</section>
<section class="sect"><h3>Everyone who logged in (${rest.length + wait.length})</h3>${scores.length ? '<p class="mute small">The answers are shown after each test, so the first attempt says the most about what a student knew. “See the tests” shows every attempt.</p>' : ''}${rest.length ? `<ul class="own-list">${rest.map(s => `<li class="own-row"><div>${who(s)}${s.status === 'ok' ? `<small>Can open ${lock}</small>` : s.status === 'no' ? `<small>Not let in to ${lock}</small>` : ''}${tests(s)}</div><div class="row">${s.status === 'ok' ? b(s.id, 'no', `Remove from ${lock}`) : b(s.id, 'ok', `Let in to ${lock}`)}${b(s.id, 'del', 'Delete')}</div></li>`).join('')}</ul>` : `<p class="mute">${wait.length ? 'Only the people listed above so far.' : 'Nobody has logged in yet.'}</p>`}</section>
${scores.length === MAX || studs.length === MAX ? `<p class="mute small">Only the newest ${MAX} students and ${MAX} tests are shown, so older attempts are not counted.</p>` : ''}
<section class="panel own-form sect"><p class="mute small" style="margin:0 0 10px">Logged in as ${esc(user.email)}. Names, emails and scores are private: do not share this page or a picture of it. A score is worked out on the student’s own phone, so treat it as practice, not as an exam result.</p><button class="linkish" id="gout">Log out of Google here</button></section>`;
  const newest = () => { const w = $('#find').value.toLowerCase().trim().split(/\s+/), l = scores.filter(x => { const h = `${name[x.uid]?.name || ''} ${name[x.uid]?.email || ''} ${x.title}`.toLowerCase(); return w.every(y => h.includes(y)); }); $('#new').innerHTML = l.length ? table(['Student', 'Test', 'Attempt', 'Score', 'Finished on', 'Time taken'], l.slice(0, 50).map(x => [esc(name[x.uid]?.name || 'Deleted'), esc(x.title), attempt(x), `${num(x.score)} of ${num(x.max)}`, cell(done(x)), mins(+x.time || 0)])) + (l.length > 50 ? `<p class="mute small">The newest 50 of ${l.length}.</p>` : '') : '<p class="mute">Nothing matches.</p>'; };
  if (scores.length) { newest(); $('#find').oninput = newest; }
  const again = () => studentsPane(p, { cat, say });
  $('#again').onclick = again; $('#gout').onclick = async () => { await m.signOut(f.auth); again(); };
  const run = async (btn, fn, done) => { btn.disabled = true; try { await fn(); toast(done); again(); } catch (e) { btn.disabled = false; toast(sayLogin(e)); } };
  $$('[data-key]', p).forEach(x => x.onclick = () => { const l = c.locks.find(y => y.id === x.dataset.key); run(x, () => m.setDoc(m.doc(db, 'packs', l.id), { key: rawKey(l), at: m.serverTimestamp() }), `Students you let in can now open ${l.name}.`); });
  $$('[data-do]', p).forEach(x => x.onclick = async () => {
    const s = studs.find(y => y.id === x.dataset.id), act = x.dataset.do, ref = m.doc(db, 'students', s.id);
    if (act === 'no' && s.status === 'ok' && !await ask(`Remove ${s.name}?`, 'The content closes the next time they open the website, or up to 6 hours later. What they already saw or saved cannot be taken back. Their scores stay here.', 'Remove', { danger: true })) return;
    if (act === 'del') {
      if (!await ask(`Delete ${s.name}?`, 'Their name, email and scores will be deleted. They can log in again later.', 'Delete', { danger: true })) return;
      return run(x, async () => { for (;;) { const r = await m.getDocs(m.query(m.collection(db, 'scores'), m.where('uid', '==', s.id), m.limit(200))); if (r.empty) break; const w = m.writeBatch(db); r.docs.forEach(d => w.delete(d.ref)); await w.commit(); } await m.deleteDoc(ref); }, 'Deleted.');
    }
    run(x, () => m.updateDoc(ref, { status: act, decided: m.serverTimestamp() }), act === 'ok' ? `${s.name} can now open the locked content.` : 'Done.');
  });
}
