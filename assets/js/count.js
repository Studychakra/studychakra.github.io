// Counts visits, opened content and finished tests for the owner, without knowing who anyone is.
// Nothing is sent until the owner puts a GoatCounter account name in content/catalog.json (site.counter).
// No name, no cookie and no visitor number is ever sent, so one person's visits cannot be joined together.

const SEEN = 'sc.seen', OFF = 'sc.nocount';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* blocked */ } };
export const okCode = s => /^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])?$/.test(s || '');
export const isOff = () => get(OFF) === '1';
export const setOff = v => put(OFF, v ? '1' : null);

let base = '', cat = null;
const day = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function send(q) {
  if (!base) return;
  const u = `${base}?${new URLSearchParams({ ...q, rnd: Math.random().toString(36).slice(2, 8) })}`;
  try { if (!navigator.sendBeacon?.(u)) fetch(u, { method: 'POST', mode: 'no-cors', keepalive: true }).catch(() => { }); } catch { /* counting must never break a page */ }
}
export const count = (name, title = '') => send({ p: name, t: title, e: 'true' });

// A page is counted once a day on each device, so reloading does not raise the number
function where(c) {
  const q = new URLSearchParams(location.search), f = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index', id = q.get('id');
  if (/\/typing\/(index\.html)?$/.test(location.pathname)) return ['/typing', 'Typing test'];
  if (f === 'admin') return null;
  if (f === 'read') { const m = c.materials.find(x => x.id === id); return m ? [`/read/${m.id}`, m.title] : null; }
  if (f === 'test') { const mode = q.get('mode') || 'test', t = c.tests.find(x => x.id === id); return mode !== 'test' ? null : t ? [`/test/${t.id}`, t.title] : null; }
  if (f === 'english') { const l = (q.get('l') || q.get('do') || '').replace(/[^a-z-]/g, ''); return l ? [`/english/${l}`, `English course: ${l}`] : ['/english', 'English from zero']; }
  if (f === 'section') { const s = c.sec[q.get('s')]; return s ? [`/section/${s.id}`, s.name] : ['/section', 'Subjects and exams']; }
  return [f === 'index' ? '/' : `/${f}`, document.querySelector('h1')?.textContent.trim().slice(0, 80) || document.title];
}
export function startCount(c) {
  cat = c;
  const host = location.hostname, private_ = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  if (!okCode(c.site.counter) || isOff() || private_ || location.protocol !== 'https:' || host === 'localhost' || document.body.dataset.page === 'admin') return;
  base = `https://${c.site.counter}.goatcounter.com/count`;
  let s; try { s = JSON.parse(get(SEEN)); } catch { /* damaged */ }
  const first = !s?.d, today = day(); if (s?.d !== today) { s = { d: today, p: [] }; count(first ? 'visitor/new' : 'visitor/back', first ? 'First visit on a device' : 'Came back on another day'); }
  const at = where(c);
  if (at && !s.p.includes(at[0])) { const from = document.referrer && !document.referrer.startsWith(location.origin) ? { r: document.referrer } : {}; send({ p: at[0], t: at[1], ...from }); s.p.push(at[0]); }
  put(SEEN, JSON.stringify(s));
  document.addEventListener('click', e => { const a = e.target.closest?.('a[download]'), m = a && cat.materials.find(x => x.file === a.getAttribute('href')); if (m) count(`save/${m.id}`, m.title); });
}
// Scores go out as a percentage rounded to the nearest 5, only when a test is finished
export const countScore = (run, r) => count(`${run.kind === 'test' ? 'done' : 'quiz'}/${run.kind === 'test' ? run.id : run.kind}/${band(r.score, r.max)}`, run.kind === 'test' ? run.title : { daily: 'Daily quiz', wrong: 'Retry wrong answers', revise: 'Revision', saved: 'Saved questions', skip: 'Skipped questions', mix: 'Mixed quiz' }[run.kind] || run.kind);
export const band = (score, max) => max > 0 ? Math.min(100, Math.max(0, Math.round(score / max * 20) * 5)) : 0;
