// Google login for locked content. A student logs in, the owner lets them in from the Owner desk, and the key of the locked
// content then comes from the owner's Firebase project. The rules of that project decide who may read what: tools/firestore.rules.
// Nothing here runs until the owner's project is set in content/catalog.json (site.firebase), and the Firebase code itself
// is loaded only for people who log in.
import { hasKey, putKey, closeLock } from './lock.js';

const ME = 'sc.login', QUEUE = 'sc.scores', HOURS = 6 * 36e5;
const get = (k, none) => { try { return JSON.parse(localStorage.getItem(k)) ?? none; } catch { return none; } };
const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* blocked */ } };
export const hasLogin = c => !!(c.site.firebase?.apiKey && c.site.firebase.projectId);
export const me = () => get(ME, null);   // { uid, name, email, st: 'wait' | 'ok' | 'no', at, locks }

let fb;
export function firebase(c) {
  return fb ||= import('../vendor/firebase.js').then(m => { const { apiKey, authDomain, projectId, appId } = c.site.firebase, app = m.initializeApp({ apiKey, authDomain, projectId, appId }); return { m, auth: m.getAuth(app), db: m.getFirestore(app) }; }).catch(e => { fb = null; throw e; });
}
export async function googleLogin(c) {
  const { m, auth } = await firebase(c), g = new m.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' });
  return (await m.signInWithPopup(auth, g)).user;
}
// Google refuses to log people in inside the small browsers of some apps
export const inApp = () => /; wv\)|FBAN|FBAV|Instagram|Line\/|Telegram/i.test(navigator.userAgent);
export function sayLogin(e) {
  const k = e?.code || '';
  return /popup-blocked/.test(k) ? 'Your browser stopped the login window. Allow pop-ups for this website and try again.'
    : /popup-closed|cancelled-popup|user-cancelled/.test(k) ? 'The login window was closed before you finished. Try again.'
      : /network|unavailable|failed-to-fetch/i.test(k) || e instanceof TypeError ? 'Could not reach the login service. Check your internet connection and try again.'
        : /permission-denied/.test(k) ? 'The login service refused this. Tell the owner of the website.' : 'Login did not work. Try again, or use another browser.';
}

// Asks the owner to let this person in, or finds out what the owner decided
export async function enter(c, user) {
  const { m, db } = await firebase(c), ref = m.doc(db, 'students', user.uid); let s = await m.getDoc(ref);
  if (!s.exists()) { await m.setDoc(ref, { name: (user.displayName || user.email).slice(0, 100), email: user.email, status: 'wait', asked: m.serverTimestamp() }); s = await m.getDoc(ref); }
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
  put(ME, now); return { st, changed };
}
const session = async c => { const { auth } = await firebase(c); await auth.authStateReady(); return auth.currentUser; };
export async function check(c) {
  const mine = me(), user = await session(c);
  if (!user || user.uid !== mine?.uid) { forget(c); return { st: '', changed: true }; }
  const { m, db } = await firebase(c), s = await m.getDoc(m.doc(db, 'students', user.uid));
  return settle(c, user, s.exists() ? s.data() : { status: 'no' });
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
export function saveScore(c, run, r) {
  if (!hasLogin(c) || me()?.st !== 'ok' || run.kind !== 'test') return;
  put(QUEUE, [...get(QUEUE, []), { test: run.id, title: String(run.title).slice(0, 200), score: r.score, max: r.max, right: r.right, wrong: r.wrong, skip: r.skip, time: Math.round(r.time), at: Date.now() }].slice(-100));
  flush(c).catch(() => { });   // sent again on the next page if there is no internet now
}
let sending;
export function flush(c) {
  return sending ||= (async () => {
    if (!get(QUEUE, []).length) return; const user = await session(c); if (!user || user.uid !== me()?.uid) return; const { m, db } = await firebase(c);
    for (let x; (x = get(QUEUE, [])[0]);) {
      try { await m.setDoc(m.doc(db, 'scores', `${user.uid}_${x.at}`), { ...x, uid: user.uid, when: m.serverTimestamp() }); } catch (e) { if (!/permission-denied|invalid-argument/.test(e.code)) throw e; }   // already saved, or no longer let in
      put(QUEUE, get(QUEUE, []).filter(y => y.at !== x.at));
    }
  })().finally(() => { sending = null; });
}

// On each page: sends waiting scores, and now and then asks whether the owner has let this person in or taken them out
export async function keepUp(c) {
  const mine = me(); if (!hasLogin(c) || !mine) return false;
  const age = Date.now() - mine.at, missing = (c.locks || []).some(l => !l.open && !l.offline);
  if (get(QUEUE, []).length) await flush(c).catch(() => { });
  if (mine.st === 'ok' ? !(age > HOURS || missing && age > 6e4) : age < 3e4) return false;
  try { return (await check(c)).changed; } catch { return false; }
}
