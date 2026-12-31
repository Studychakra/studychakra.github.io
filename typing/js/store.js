// Results and settings of the typing test. They stay on this device; nothing here talks to a server.
const KEY = 'studychakra.typing.v1', KEEP = 200, KEEP_TEXT = 25;
const blank = () => ({ v: 1, tests: [], lessons: {}, keys: {}, prefs: { cat: {}, back: true, mark: true, size: 'm', layout: 'top', wpm: 40, mins: 5, lastExam: 'ossc-jea' } });
let mem = null, blocked = false;
export function state() {
  if (mem) return mem;
  try { const j = JSON.parse(localStorage.getItem(KEY) || '{}'), b = blank(); mem = { ...b, ...j, prefs: { ...b.prefs, ...j.prefs } }; } catch { mem = blank(); }
  return mem;
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state())); blocked = false; } catch { blocked = true; } return !blocked; }
addEventListener('storage', e => { if (e.key === KEY) mem = null; });
export const isBlocked = () => blocked;

export function addKeys(keys) {
  const all = state().keys;
  for (const [k, [n, miss]] of Object.entries(keys)) { const x = all[k] ||= [0, 0]; x[0] += n; x[1] += miss; if (x[0] > 4000) { x[0] = Math.round(x[0] / 2); x[1] = Math.round(x[1] / 2); } }   // old practice slowly counts less
}
export function addTest(t) {
  const s = state(); s.tests.push(t);
  if (s.tests.length > KEEP) s.tests.splice(0, s.tests.length - KEEP);
  s.tests.slice(0, -KEEP_TEXT).forEach(x => { delete x.typed; delete x.text; });   // the typed text of older tests is dropped to save space
  save();
}
export const getTest = id => state().tests.find(t => t.id === id);
export function clearAll() { const p = state().prefs; mem = blank(); mem.prefs = p; save(); }

// Keys that go wrong most, once there is enough practice to judge
export function weakKeys(max = 6) {
  return Object.entries(state().keys).filter(([k, [n, m]]) => k.length === 1 && k !== ' ' && n >= 15 && m >= 2 && m / n >= .02).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]).slice(0, max).map(([k, [n, m]]) => ({ k, n, m, rate: m / n }));
}
