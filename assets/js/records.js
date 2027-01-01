// Owner desk: every student and every finished mock test, for the "Students" and "Analysis" tabs.
// Scores already read stay in this browser until the owner logs out, so each one is read from Firebase only once.
import { $, esc, mins } from './core.js';
import { kv } from './github.js';
import { firebase, flush, googleLogin, hasLogin, sayLogin, inApp } from './account.js';

export const day = t => t ? new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
export const clock = t => t ? new Date(t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }) : '';
export const stamp = t => t ? `${day(t)}, ${clock(t)}` : '';
export const cell = t => t ? `<span style="white-space:nowrap">${day(t)}</span><br><span style="white-space:nowrap">${clock(t)}</span>` : '';
export const took = s => `<span style="white-space:nowrap">${mins(s)}</span>`;
export const table = (head, rows) => `<div style="overflow-x:auto"><table class="nums"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
export const pct = x => x.max > 0 ? Math.round(Math.min(1, Math.max(0, x.score / x.max)) * 100) : 0;   // below zero counts as 0
// Colours: one for each student, and four steps for scores. The number always stands beside the colour.
// Red and green are kept for wrong and right, so no student gets them.
const TONES = ['blue', 'plum', 'teal', 'haldi'];
export const toneOf = id => TONES[[...String(id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % TONES.length];
export const face = s => { const w = (s?.name || '?').trim().split(/\s+/).map(x => [...x][0] || ''), t = (w[0] + (w.length > 1 ? w.at(-1) : '')).toUpperCase(); return `<span class="face" data-tone="${toneOf(s?.id || '')}" aria-hidden="true">${esc(t)}</span>`; };
export const BANDS = [['low', 'Below 40%'], ['mid', '40 to 59%'], ['fair', '60 to 79%'], ['top', '80% or more']], band = pc => pc < 40 ? 'low' : pc < 60 ? 'mid' : pc < 80 ? 'fair' : 'top', bandTone = pc => ({ low: 'red', mid: 'haldi', fair: 'blue', top: 'leaf' })[band(pc)];
export const chip = (pc, text = `${pc}%`) => `<span class="chip" data-b="${band(pc)}">${text}</span>`;
export const tiles = l => `<dl class="facts tiles">${l.map(([t, v, tone]) => `<div data-tone="${tone}"><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
export const avg = l => l.length ? Math.round(l.reduce((a, x) => a + pct(x), 0) / l.length) : 0;

const ms = t => t?.toMillis ? t.toMillis() : 0, PAGE = 1000, text = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', list = v => Array.isArray(v) ? v : [];
// What a student's phone sent is not trusted: only text and numbers of the expected kind are kept.
// The phone's own time says when a test was finished, unless its clock runs ahead, because a score can arrive later.
function tidy(id, x) {
  const n = k => Number.isFinite(x[k]) ? x[k] : 0, when = ms(x.when);
  return { id, uid: text(x.uid, 200), test: text(x.test, 100), title: text(x.title, 200), score: n('score'), max: n('max'), right: n('right'), wrong: n('wrong'), skip: n('skip'), time: Math.max(0, Math.round(n('time'))), when, at: n('at') && n('at') < when + 3e5 ? n('at') : when,
    topics: x.topics ? list(x.topics).map(t => ({ t: text(t?.t, 120) || 'General', r: +t?.r || 0, w: +t?.w || 0, s: +t?.s || 0 })) : null, missed: list(x.missed).map(q => text(q, 60)).filter(Boolean) };
}
// Reads a whole list in pages, oldest first, from a given time on
async function pages({ m, db }, name, field, have, make, from = 0) {
  for (; ;) {
    const r = await m.getDocs(m.query(m.collection(db, name), m.where(field, '>=', new Date(from)), m.orderBy(field), m.limit(PAGE))), before = have.size;
    r.docs.forEach(d => { have.set(d.id, make(d.id, d.data())); from = Math.max(from, ms(d.data()[field])); });
    if (r.docs.length < PAGE || have.size === before) return have;
  }
}
let mem = null;
export async function forget() { mem = null; try { await kv.del('records'); } catch { /* private mode */ } }
export async function records(cat, f, fresh) {
  if (mem && !fresh) return mem;
  const { m, db } = f, project = cat.site.firebase.projectId;
  // The students come first: they show that this account may see the rest
  const people = await pages(f, 'students', 'asked', new Map(), (id, x) => ({ id, name: text(x.name, 100) || text(x.email, 200), email: text(x.email, 200), status: text(x.status, 10), asked: ms(x.asked) }));
  const packs = Object.fromEntries((await m.getDocs(m.collection(db, 'packs'))).docs.map(d => [d.id, d.data().key]));
  let kept; try { kept = await kv.get('records'); } catch { /* private mode */ }
  let have = new Map(kept?.project === project && kept.v === 1 ? kept.rows.map(x => [x.id, x]) : []);
  const add = () => pages(f, 'scores', 'when', have, tidy, [...have.values()].reduce((a, x) => Math.max(a, x.when), 0)); await add();
  // A different number can mean that a score has just arrived. If it still differs, scores were deleted on another device:
  // then everything is read again, and the copy here goes too.
  const total = (await m.getCount(m.collection(db, 'scores'))).data().count; if (total > have.size) await add();
  if (total !== have.size) have = await pages(f, 'scores', 'when', new Map(), tidy);
  try { await kv.set('records', { project, v: 1, rows: [...have.values()] }); } catch { /* read again next time */ }
  const scores = [...have.values()].sort((x, y) => x.at - y.at), by = new Map(), same = new Map(), into = (map, k, x) => { if (!map.has(k)) map.set(k, []); map.get(k).push(x); return map.get(k).length; };
  const all = scores.map(x => { into(by, x.uid, x); return { x, nth: into(same, `${x.uid}|${x.test}`, x) }; }); all.forEach(({ x, nth }) => { x.nth = nth; });
  return mem = {
    people: [...people.values()], packs, scores, who: new Map(people),
    of: uid => by.get(uid) || [],                                   // the tests of one student, oldest first
    tries: x => same.get(`${x.uid}|${x.test}`),                     // every attempt of that student at that test
    tests: uid => [...new Set((by.get(uid) || []).map(x => x.test))].map(t => same.get(`${uid}|${t}`))
  };
}

// Shows the login if it is needed, reads the records, and hands them to "show"
export async function withRecords(p, title, { cat, say }, show, fresh) {
  const h = `<h2>${title}</h2>`;
  if (!hasLogin(cat)) { p.innerHTML = `${h}<p class="mute">Google login is not set up yet. Once it is, everyone who logs in appears here, with the mock tests they finish.</p>`; return; }
  if (!mem || fresh) p.innerHTML = `${h}<p class="load" role="status">Loading…</p>`;
  const again = () => withRecords(p, title, { cat, say }, show, true), signIn = msg => {
    p.innerHTML = `${h}<p>Log in with your own Google account, the one you made the Firebase project with. Only that account can see students and scores.</p>${inApp() ? '<p class="own-msg">Google does not allow login inside this app. Open this page in Chrome or Safari.</p>' : ''}<div id="serr"></div><button class="btn" id="gin">Login with Google</button>`; if (msg) say($('#serr'), msg);
    $('#gin').onclick = async () => { try { await googleLogin(cat, 'owner'); again(); } catch (e) { say($('#serr'), sayLogin(e)); } };
  };
  let f, user; try { if (!mem || fresh) await flush(cat).catch(() => { }); f = await firebase(cat, 'owner'); await f.auth.authStateReady(); user = f.auth.currentUser; } catch (e) { p.innerHTML = `${h}<p class="own-msg" role="alert">${esc(sayLogin(e))}</p>`; return; }
  if (!p.isConnected) return; if (!user) { await forget(); return signIn(); }
  let d; try { d = await records(cat, f, fresh); } catch (e) { const no = /permission-denied/.test(e.code); if (no) await forget(); if (p.isConnected) signIn(no ? `${user.email} is not the owner’s account. Log in with the owner’s Google account.` : sayLogin(e)); return; }
  if (p.isConnected) show(d, { ...f, user, again, out: async () => { await forget(); await f.m.signOut(f.auth); again(); } });
}
export const privacy = user => `<section class="panel own-form sect"><p class="mute small" style="margin:0 0 10px">Logged in as ${esc(user.email)}. Names, emails and scores are private: do not share this page or a picture of it. A score is worked out on the student’s own phone, so treat it as practice, not as an exam result.</p><button class="linkish" id="gout">Log out of Google here</button></section>`;
