// Everything a visitor does is saved here, on their own device only.
// Nothing in this file ever talks to a server.

const KEY = 'studychakra.v1';
export const COUNT_FOR_STREAK = 10;           // questions that make a day count
const INTERVALS = [1, 3, 7, 15, 30];          // spaced revision gaps, in days

const blank = () => ({
  v: 1, goal: 20, days: {}, attempts: [], cards: {}, stats: {}, marks: { q: {}, m: {}, t: {}, f: {} },
  pdf: {}, daily: {}, exam: null, prefs: { secs: 45, clock: 'each', track: 'mix' }, seen: '', lastVisit: ''
});

let memory = null, blocked = false;
export function state() {
  if (memory) return memory;
  try { memory = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { memory = blank(); }
  memory.marks = { q: {}, m: {}, t: {}, f: {}, ...memory.marks };
  memory.prefs = { ...blank().prefs, ...memory.prefs };
  return memory;
}
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state())); blocked = false; }
  catch { blocked = true; }
  document.dispatchEvent(new CustomEvent('sc:change'));
  return !blocked;
}
// Another tab changed the record: read it again next time
addEventListener('storage', e => { if (e.key === KEY) { memory = null; document.dispatchEvent(new CustomEvent('sc:change')); } });

// ---- dates (always the visitor's own calendar day) ----
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return dayKey(d); };
export const today = () => dayKey();

// ---- answering a question ----
export function recordAnswer({ key, correct, where }) {
  const s = state(), t = today();
  const d = s.days[t] ||= { q: 0, c: 0 };
  d.q++; if (correct) d.c++;
  if (where) { const g = s.stats[where] ||= { q: 0, c: 0 }; g.q++; if (correct) g.c++; }
  if (key) {
    const c = s.cards[key];
    if (!correct) s.cards[key] = { b: 0, d: addDays(t, INTERVALS[0]), r: 0, w: (c?.w || 0) + 1 };
    else if (c) {
      c.r = 1;
      if (c.d <= t) {                          // only a due card moves forward
        if (c.b + 1 >= INTERVALS.length) delete s.cards[key];
        else { c.b++; c.d = addDays(t, INTERVALS[c.b]); }
      }
    }
  }
}
export const wrongKeys = () => Object.entries(state().cards).filter(([, c]) => c.r === 0).map(([k]) => k);
export const dueKeys = () => { const t = today(); return Object.entries(state().cards).filter(([, c]) => c.d <= t).sort((a, b) => a[1].d < b[1].d ? -1 : 1).map(([k]) => k); };
export function nextDue() {
  const t = today(), later = Object.values(state().cards).map(c => c.d).filter(d => d > t).sort();
  return later.length ? { date: later[0], count: later.filter(d => d === later[0]).length } : null;
}
export function dropCards(keys) { const s = state(); keys.forEach(k => delete s.cards[k]); save(); }

// ---- streak ----
export function streak() {
  const { days } = state(), ok = k => (days[k]?.q || 0) >= COUNT_FOR_STREAK;
  let k = today(), n = 0;
  const doneToday = ok(k);
  if (!doneToday) k = addDays(k, -1);
  while (ok(k)) { n++; k = addDays(k, -1); }
  let best = 0, run = 0, prev = '';
  for (const d of Object.keys(days).filter(ok).sort()) { run = prev && addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return { now: n, best, doneToday, today: days[today()]?.q || 0 };
}

// ---- bookmarks: q = question, m = study material, t = test, f = formula ----
export const isMarked = (kind, id) => !!state().marks[kind][id];
export function toggleMark(kind, id) {
  const s = state();
  if (s.marks[kind][id]) delete s.marks[kind][id];
  else {
    s.marks[kind][id] = Date.now();
    if (kind === 'q' && !s.cards[id]) s.cards[id] = { b: 0, d: addDays(today(), 1), r: null, w: 0 };
  }
  save();
  return isMarked(kind, id);
}

// ---- attempts ----
export function addAttempt(a) {
  const s = state(); s.attempts.push(a); if (s.attempts.length > 300) s.attempts.splice(0, s.attempts.length - 300);
  const n = /^english-level-(\d+)$/.exec(a.id || '')?.[1]; if (n && a.max > 0) { const t = english().tests; t[n] = Math.max(t[n] || 0, Math.round(a.score / a.max * 100)); }
}

// ---- the English course: language, stars of every lesson, best result in per cent of every level test, questions to repeat, talks ----
export function english() { const o = state().english ||= {}, d = { lang: 'or', stars: {}, tests: {}, miss: [], talk: {} }; for (const k in d) o[k] ??= d[k]; return o; }

// ---- a test in progress (kept apart because it is written often) ----
const RUN = 'studychakra.run';
export const getRun = () => { try { return JSON.parse(localStorage.getItem(RUN) || 'null'); } catch { return null; } };
export const setRun = r => { try { r ? localStorage.setItem(RUN, JSON.stringify(r)) : localStorage.removeItem(RUN); } catch { /* storage full or blocked */ } };

// ---- backup ----
export const exportAll = () => JSON.stringify({ app: 'study-chakra', saved: new Date().toISOString(), data: state() });
export function importAll(text) {
  const j = JSON.parse(text);
  if (j.app !== 'study-chakra' || typeof j.data !== 'object' || !j.data.days) throw new Error('This is not a progress backup from this website.');
  memory = { ...blank(), ...j.data };
  return save();
}
export function resetAll() { memory = blank(); setRun(null); try { localStorage.removeItem('sc.exam'); } catch { /* blocked */ } save(); }
export const storageBlocked = () => { try { localStorage.setItem('sc.t', '1'); localStorage.removeItem('sc.t'); return blocked; } catch { return true; } };
