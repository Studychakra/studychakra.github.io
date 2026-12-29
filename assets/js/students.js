// Owner desk, "Students" tab: who asked to be let in, who is in, and the tests each student finished.
// The owner logs in here with the Google account named in the rules of the Firebase project. For any other account the project refuses.
import { $, $$, esc, plural, num, mins, ask, toast, catalog } from './core.js';
import { firebase, googleLogin, hasLogin, sayLogin, inApp } from './account.js';
import { rawKey } from './lock.js';

const day = t => t ? new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const ms = t => t?.toMillis ? t.toMillis() : 0, MAX = 1000;
const table = (head, rows) => `<div style="overflow-x:auto"><table class="nums"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

export async function studentsPane(p, { cat, say }) {
  if (!hasLogin(cat)) { p.innerHTML = '<h2>Students</h2><p class="mute">Google login is not set up yet. Once it is, students who ask to be let in appear here, with the tests they finish.</p>'; return; }
  p.innerHTML = '<h2>Students</h2><p class="load" role="status">Loading…</p>';
  let f, user; try { f = await firebase(cat); await f.auth.authStateReady(); user = f.auth.currentUser; } catch (e) { p.innerHTML = `<h2>Students</h2><p class="own-msg" role="alert">${esc(sayLogin(e))}</p>`; return; }
  if (!p.isConnected) return;
  const signIn = msg => {
    p.innerHTML = `<h2>Students</h2><p>Log in with your own Google account, the one you made the Firebase project with. Only that account can see students and scores.</p>${inApp() ? '<p class="own-msg">Google does not allow login inside this app. Open this page in Chrome or Safari.</p>' : ''}<div id="serr"></div><button class="btn" id="gin">Login with Google</button>`; if (msg) say($('#serr'), msg);
    $('#gin').onclick = async () => { try { await googleLogin(cat); studentsPane(p, { cat, say }); } catch (e) { say($('#serr'), sayLogin(e)); } };
  };
  if (!user) return signIn();
  const { m, db } = f; let studs, scores, packs, c;
  try {
    const all = async (name, ...q) => (await m.getDocs(m.query(m.collection(db, name), ...q))).docs.map(d => ({ id: d.id, ...d.data() }));
    [studs, scores, packs, c] = await Promise.all([all('students', m.limit(MAX)), all('scores', m.orderBy('when', 'desc'), m.limit(MAX)), all('packs'), catalog()]);
  } catch (e) { return signIn(/permission-denied/.test(e.code) ? `${user.email} is not the owner’s account. Log in with the owner’s Google account.` : sayLogin(e)); }
  if (!p.isConnected) return;

  const by = {}; for (const s of scores) (by[s.uid] ||= []).push(s);
  const key = Object.fromEntries(packs.map(x => [x.id, x.key])), locks = (c.locks || []).filter(l => !key[l.id] || l.open && key[l.id] !== rawKey(l));
  const pick = st => studs.filter(s => s.status === st).sort((a, b) => st === 'ok' ? a.name.localeCompare(b.name) : ms(b.asked) - ms(a.asked)), wait = pick('wait'), ok = pick('ok'), no = pick('no');
  const avg = l => Math.round(l.reduce((a, s) => a + Math.max(0, s.score / s.max), 0) / l.length * 100);
  const who = s => `<b>${esc(s.name)}</b><small>${esc(s.email)}</small>`, b = (id, act, text, cls = 'line') => `<button class="btn ${cls} sm" data-do="${act}" data-id="${esc(id)}">${text}</button>`;
  p.innerHTML = `<div class="row between"><h2>Students</h2><button class="btn line sm" id="again">Refresh</button></div>
${locks.map(l => `<div class="own-msg" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between"><span>${l.open ? `Students you let in cannot open ${esc(l.name)} yet.` : `Students you let in cannot open ${esc(l.name)} yet. First open it on this device with its password, from the home page, and then come back here.`}</span>${l.open ? `<button class="btn sm" data-key="${esc(l.id)}">Give them the key</button>` : ''}</div>`).join('')}
<section class="sect" style="margin-top:22px"><h3>Waiting for you (${wait.length})</h3>${wait.length ? `<ul class="own-list">${wait.map(s => `<li class="own-row"><div>${who(s)}<small>Asked on ${day(ms(s.asked))}</small></div><div class="row">${b(s.id, 'ok', 'Let in', '')}${b(s.id, 'no', 'Refuse')}</div></li>`).join('')}</ul>` : '<p class="mute">Nobody is waiting.</p>'}</section>
<section class="sect"><h3>Students (${ok.length})</h3>${ok.length ? `<ul class="own-list">${ok.map(s => { const l = by[s.id] || []; return `<li class="own-row"><div>${who(s)}<small>${l.length ? `${plural(l.length, 'test')} finished, average ${avg(l)}%, last on ${day(ms(l[0].when))}` : 'No test finished yet'}</small>${l.length ? `<details><summary class="linkish">See the tests</summary>${table(['Date', 'Test', 'Score', 'Right', 'Wrong', 'Time'], l.map(x => [day(ms(x.when)), esc(x.title), `${num(x.score)} of ${num(x.max)}`, +x.right || 0, +x.wrong || 0, mins(+x.time || 0)]))}</details>` : ''}</div><div class="row">${b(s.id, 'no', 'Remove')}</div></li>`; }).join('')}</ul>` : '<p class="mute">You have not let anyone in yet.</p>'}</section>
${no.length ? `<section class="sect"><h3>Not let in (${no.length})</h3><ul class="own-list">${no.map(s => `<li class="own-row"><div>${who(s)}</div><div class="row">${b(s.id, 'ok', 'Let in')}${b(s.id, 'del', 'Delete')}</div></li>`).join('')}</ul></section>` : ''}
${scores.length === MAX ? `<p class="mute small">Only the newest ${MAX} tests are shown.</p>` : ''}
<section class="panel own-form sect"><p class="mute small" style="margin:0 0 10px">Logged in as ${esc(user.email)}. Names, emails and scores are private: do not share this page or a picture of it. A score is worked out on the student’s own phone, so treat it as practice, not as an exam result.</p><button class="linkish" id="gout">Log out of Google here</button></section>`;
  const again = () => studentsPane(p, { cat, say });
  $('#again').onclick = again; $('#gout').onclick = async () => { await m.signOut(f.auth); again(); };
  const run = async (btn, fn, done) => { btn.disabled = true; try { await fn(); toast(done); again(); } catch (e) { btn.disabled = false; toast(sayLogin(e)); } };
  $$('[data-key]', p).forEach(x => x.onclick = () => { const l = c.locks.find(y => y.id === x.dataset.key); run(x, () => m.setDoc(m.doc(db, 'packs', l.id), { key: rawKey(l), at: m.serverTimestamp() }), `Students you let in can now open ${l.name}.`); });
  $$('[data-do]', p).forEach(x => x.onclick = async () => {
    const s = studs.find(y => y.id === x.dataset.id), act = x.dataset.do, ref = m.doc(db, 'students', s.id);
    if (act === 'no' && s.status === 'ok' && !await ask(`Remove ${s.name}?`, 'The content closes the next time they open the website, or up to 6 hours later. What they already saw or saved cannot be taken back. Their scores stay here.', 'Remove', { danger: true })) return;
    if (act === 'del') {
      if (!await ask(`Delete ${s.name}?`, 'Their name, email and scores will be deleted. They can ask again later.', 'Delete', { danger: true })) return;
      return run(x, async () => { for (;;) { const r = await m.getDocs(m.query(m.collection(db, 'scores'), m.where('uid', '==', s.id), m.limit(200))); if (r.empty) break; const w = m.writeBatch(db); r.docs.forEach(d => w.delete(d.ref)); await w.commit(); } await m.deleteDoc(ref); }, 'Deleted.');
    }
    run(x, () => m.updateDoc(ref, { status: act, decided: m.serverTimestamp() }), act === 'ok' ? `${s.name} can now open the locked content.` : 'Done.');
  });
}
