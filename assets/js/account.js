// Google login. site.login in the catalog says who must log in: "all" for the whole website, "tests" for mock tests only.
// For locked content a student also asks the owner, who lets them in from the Owner desk; the key of that content then comes from the owner's Firebase project. The rules of that project decide who may read what: tools/firestore.rules.
// Nothing here runs until the owner's project is set in content/catalog.json (site.firebase), and the Firebase code itself
// is loaded only for people who log in.
import { hasKey, putKey, closeLock } from './lock.js';

const ME = 'sc.login', QUEUE = 'sc.scores', HOURS = 6 * 36e5;
const get = (k, none) => { try { return JSON.parse(localStorage.getItem(k)) ?? none; } catch { return none; } };
const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* blocked */ } };
export const hasLogin = c => !!(c.site.firebase?.apiKey && c.site.firebase.projectId);
export const me = () => get(ME, null);   // { uid, name, email, st: 'new' | 'wait' | 'ok' | 'no', at, locks }
// The privacy page always stays open, and so does the owner's preview of a test
export function mustLogin(c, page, preview) {
  if (!hasLogin(c) || me() || preview) return false;
  return c.site.login === 'all' ? !['about', 'admin', '404'].includes(page) : c.site.login === 'tests' && page === 'test';
}

// "owner" is the login of the Owner desk. It is kept apart from the login of the website, so that one never ends the other.
const fb = {};
export function firebase(c, who = '') {
  return fb[who] ||= import('../vendor/firebase.js').then(m => { const { apiKey, authDomain, projectId, appId } = c.site.firebase, set = { apiKey, authDomain, projectId, appId }, app = who ? m.initializeApp(set, who) : m.initializeApp(set); return { m, auth: m.getAuth(app), db: m.getFirestore(app) }; }).catch(e => { delete fb[who]; throw e; });
}
export async function googleLogin(c, who) {
  const { m, auth } = await firebase(c, who), g = new m.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' });
  return (await m.signInWithPopup(auth, g)).user;
}
// Google refuses to log people in inside the small browsers of some apps
export const inApp = () => /; wv\)|FBAN|FBAV|Instagram|Line\/|Telegram/i.test(navigator.userAgent);
export function sayLogin(e) {
  const k = e?.code || '';
  return e?.message === 'storage' ? 'This browser is not letting the website save anything, so you cannot stay logged in. Leave private browsing and try again.' : /popup-blocked/.test(k) ? 'Your browser stopped the login window. Allow pop-ups for this website and try again.'
    : /popup-closed|cancelled-popup|user-cancelled/.test(k) ? 'The login window was closed before you finished. Try again.'
      : /network|unavailable|failed-to-fetch/i.test(k) || e instanceof TypeError ? 'Could not reach the login service. Check your internet connection and try again.'
        : /permission-denied/.test(k) ? 'The login service refused this. Tell the owner of the website.' : 'Login did not work. Try again, or use another browser.';
}

// Notes who logged in. With "ask" it also asks the owner for the locked content. Then finds out what the owner decided.
export async function enter(c, user, ask) {
  const { m, db } = await firebase(c), ref = m.doc(db, 'students', user.uid); let s = await m.getDoc(ref);
  if (!s.exists()) { await m.setDoc(ref, { name: (user.displayName || user.email).slice(0, 100), email: user.email, status: ask ? 'wait' : 'new', asked: m.serverTimestamp() }); s = await m.getDoc(ref); }
  else if (ask && s.data().status === 'new') { await m.updateDoc(ref, { status: 'wait', asked: m.serverTimestamp() }); s = await m.getDoc(ref); }
  return settle(c, user, s.data());
}
async function settle(c, user, d) {
  const { m, db } = await firebase(c), st = d?.status || 'no', old = me(), now = { uid: user.uid, name: d?.name || user.displayName || '', email: user.email, st, at: Date.now(), locks: old?.uid === user.uid ? old.locks || [] : [] };
  let changed = old?.st !== st;
  for (const l of c.locks || []) {
    if (st === 'ok') { const k = await m.getDoc(m.doc(db, 'packs', l.id)); if (k.exists() && !l.open && await putKey(l, k.data().key)) { changed = true; if (!now.locks.includes(l.id)) now.locks.push(l.id); } }
    else if (now.locks.includes(l.id) && hasKey(l)) { closeLock(l); changed = true; }
  }
  if (st !== 'ok') now.locks = [];
  put(ME, now); if (!me()) throw new Error('storage'); return { st, changed };
}
const session = async c => { const { auth } = await firebase(c); await auth.authStateReady(); return auth.currentUser; };
export async function askOwner(c) { const u = await session(c); if (!u) { forget(c); return; } await enter(c, u, true); }
export async function check(c) {
  const mine = me(), user = await session(c);
  if (!user || user.uid !== mine?.uid) { forget(c); return { st: '', changed: true }; }
  const { m, db } = await firebase(c), s = await m.getDoc(m.doc(db, 'students', user.uid));
  if (!s.exists()) { forget(c); return { st: '', changed: true }; }   // the owner deleted this record: they can log in again
  return settle(c, user, s.data());
}
function forget(c) { for (const l of c.locks || []) if (me()?.locks?.includes(l.id)) closeLock(l); put(ME, null); put(QUEUE, null); }
export async function logout(c) { try { await flush(c); } catch { /* scores that could not be sent stay only on this device */ } forget(c); try { const { m, auth } = await firebase(c); await m.signOut(auth); } catch { /* offline */ } }
export async function deleteMine(c) {
  const user = await session(c), { m, db } = await firebase(c); if (!user) throw new Error('login');
  put(QUEUE, null);
  for (;;) { const r = await m.getDocs(m.query(m.collection(db, 'scores'), m.where('uid', '==', user.uid), m.limit(200))); if (r.empty) break; const b = m.writeBatch(db); r.docs.forEach(d => b.delete(d.ref)); await b.commit(); }
  await m.deleteDoc(m.doc(db, 'students', user.uid)); forget(c); await m.signOut((await firebase(c)).auth);
}

// ---------- scores ----------
// Gives a promise that says whether the score has reached the owner, or nothing if this score is not sent at all
export function saveScore(c, run, r) {
  if (!hasLogin(c) || !me() || run.kind !== 'test') return;
  // Where the mistakes were: right, wrong and left out for each topic, and the numbers of the wrong questions
  const topics = new Map(), missed = [];
  run.qs.forEach((q, i) => {
    const t = String(q.topic || 'General').slice(0, 120), a = run.ans[i]; if (!topics.has(t)) topics.set(t, { t, r: 0, w: 0, s: 0 });
    topics.get(t)[a == null ? 's' : a === q.a ? 'r' : 'w']++; if (a != null && a !== q.a) missed.push(q.key.slice(q.key.indexOf(':') + 1));
  });
  put(QUEUE, [...get(QUEUE, []), { topics: [...topics.values()].slice(0, 100), missed: missed.slice(0, 300), test: run.id, title: String(run.title).slice(0, 200), score: r.score, max: r.max, right: r.right, wrong: r.wrong, skip: r.skip, time: Math.round(r.time), at: Date.now() }].slice(-100));
  return flush(c).then(() => !get(QUEUE, []).length, e => { console.warn(e); return false; });   // sent again on the next page if it did not work now
}
let sending;
export function flush(c) {
  return sending ||= (async () => {
    if (!get(QUEUE, []).length) return; const user = await session(c); if (!user || user.uid !== me()?.uid) return; const { m, db } = await firebase(c);
    for (const { tries = 0, ...x } of get(QUEUE, [])) {
      const ref = m.doc(db, 'scores', `${user.uid}_${x.at}`); let done = true;
      const send = y => m.setDoc(ref, { ...y, uid: user.uid, when: m.serverTimestamp() });
      // Older rules in Firebase do not know the topics and the wrong questions. The score matters most, so it then goes without them.
      try { await send(x).catch(e => { if (!x.topics || !/permission-denied/.test(e.code)) throw e; const { topics, missed, ...y } = x; return send(y); }); } catch (e) {
        if (!/permission-denied|invalid-argument/.test(e.code)) throw e;
        done = tries >= 5 || await m.getDoc(ref).then(d => d.exists(), () => false); console.warn('score refused', e);   // it may be there already; otherwise it is tried a few more times
      }
      put(QUEUE, done ? get(QUEUE, []).filter(y => y.at !== x.at) : get(QUEUE, []).map(y => y.at === x.at ? { ...y, tries: tries + 1 } : y));
    }
  })().finally(() => { sending = null; });
}

// On each page: sends waiting scores, and now and then asks whether the owner has let this person in or taken them out
export async function keepUp(c) {
  const mine = me(); if (!hasLogin(c) || !mine) return false;
  const age = Date.now() - mine.at, missing = (c.locks || []).some(l => !l.open && !l.offline);
  if (get(QUEUE, []).length) await flush(c).catch(() => { });
  if (mine.st === 'wait' ? age < 3e4 : !(age > HOURS || mine.st === 'ok' && missing && age > 6e4)) return false;
  try { return (await check(c)).changed; } catch { return false; }
}
