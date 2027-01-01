import { esc, rich, plain } from './math.js';
import * as store from './store.js';
import { addLocked, readJSON, openLock, closeLock, shut, hasKey } from './lock.js';
import { startCount, count } from './count.js';
import { hasLogin, mustLogin, me, firebase, googleLogin, enter, askOwner, check, logout, deleteMine, keepUp, sayLogin, inApp } from './account.js';
export { esc, rich, plain, store };

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const params = new URLSearchParams(location.search);
export const url = (page, o = {}) => { const q = new URLSearchParams(Object.entries(o).filter(([, v]) => v !== '' && v != null)); const s = q.toString(); return page + (s ? '?' + s : ''); };

const I = {
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>', sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.800 1.800M17.200 17.200L19 19M19 5l-1.800 1.800M6.800 17.200L5 19"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>', home: '<path d="M3 11l9-7.500L21 11M5.500 9.500V20h13V9.500M10 20v-5.500h4V20"/>', book: '<path d="M12 6C9.500 4.200 6.500 3.800 3 4v14.500c3.500-.2 6.500.200 9 2 2.500-1.800 5.500-2.200 9-2V4c-3.500-.2-6.500.200-9 2zM12 6v14.500"/>',
  test: '<rect x="4" y="3" width="16" height="18" rx="2.500"/><path d="M8 9l1.500 1.500L12 8M8 15.500l1.500 1.500 2.500-2.500M15 9.500h2M15 16h2"/>', bolt: '<path d="M13 2.500L5 13.500h6l-1 8 8.500-11.500H12.500z"/>', me: '<path d="M4 20V11M10 20V4M16 20v-6M21.500 20H2.500"/>',
  mark: '<path d="M6 3.500h12V21l-6-4.500L6 21z"/>', down: '<path d="M12 3.500v11.500M7 10.500l5 5 5-5M4 20.500h16"/>', x: '<path d="M5 5l14 14M19 5L5 19"/>', chev: '<path d="M5 9l7 7 7-7"/>', pdf: '<path d="M6 2.500h8.500L19 7v14.500H6zM14 2.500V7.500h5M9 12h7M9 16h7"/>',
  share: '<circle cx="6" cy="12" r="2.800"/><circle cx="17.500" cy="5.500" r="2.800"/><circle cx="17.500" cy="18.500" r="2.800"/><path d="M8.500 10.700l6.500-3.800M8.500 13.300l6.500 3.800"/>', grid: '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>',
  flag: '<path d="M5.500 21.500V3.500M5.500 4.500h12l-2.500 4 2.500 4h-12"/>', fx: '<path d="M14.500 4.500c-3-1-4 .5-4.500 3L7.500 19c-.4 2-1.500 2.500-3 2M6.500 10.500h7M14 13l5.500 7M19.500 13L14 20"/>', link: '<path d="M13 4.500h6.500V11M19 5l-9 9M10.500 6H5v13.500h13.500V14"/>', plus: '<path d="M12 4.500v15M4.500 12h15"/>', minus: '<path d="M4.500 12h15"/>',
  edit: '<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500"/>', bin: '<path d="M4 6.500h16M9 6V3.500h6V6M6.500 6.500l1 14h9l1-14M10 10.500v6M14 10.500v6"/>', up: '<path d="M12 20.500V8M7 12.500l5-5 5 5M4 3.500h16"/>', prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>', wa: '<path d="M4 20.500l1.300-4.200a8.300 8.300 0 1 1 3 2.900zM9 8.500c0 4 2.500 6.500 6.500 6.500"/>'
};
I.keys = '<rect x="2.500" y="6" width="19" height="12.500" rx="2.500"/><path d="M6.500 10h.01M10.200 10h.01M13.800 10h.01M17.500 10h.01M8.500 14.500h7"/>';
I.lock = '<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3M12 14.500v2.500"/>';
export const icon = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;

// ---------- content ----------
let cat;
export function catalog() {
  return cat ||= fetch('content/catalog.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(prep).then(addLocked);
}
export function prep(c) {
  c.materials ||= []; c.tests ||= []; c.sections ||= []; c.site ||= {};
  c.sec = Object.fromEntries(c.sections.map(s => [s.id, s]));
  return c;
}
const cache = {};
export function loadTest(c, id) {
  const t = c.tests.find(x => x.id === id);
  if (!t) return Promise.reject(new Error('missing'));
  return cache[id] ||= (t.lockKey ? readJSON(t) : fetch(t.file + (t.rev ? `?v=${t.rev}` : '')).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })).then(d => ({ ...t, questions: d.questions }));
}
// Question key = "test id:question id". It stays the same when the owner corrects a question.
export function toQ(test, q) { return { key: `${test.id}:${q.id}`, q: q.q, o: q.o, a: q.a, x: q.x || '', img: q.img || '', topic: q.t || test.topic || '', sec: test.section, grp: test.group, from: test.title, sample: test.sample, origin: test.origin }; }
export async function questionsByKeys(c, keys) {
  const need = [...new Set(keys.map(k => k.split(':')[0]))].filter(id => c.tests.some(t => t.id === id));
  const loaded = Object.fromEntries((await Promise.all(need.map(id => loadTest(c, id).catch(() => null)))).filter(Boolean).map(t => [t.id, t]));
  const out = [], gone = [];
  for (const k of keys) {
    const i = k.indexOf(':'), t = loaded[k.slice(0, i)], q = t?.questions.find(x => x.id === k.slice(i + 1));
    if (q) out.push(toQ(t, q)); else if (need.includes(k.slice(0, i)) ? t : !shut(c).length) gone.push(k);   // a locked test is not gone, so its questions are kept
  }
  return { list: out, gone };
}
// A test may be listed under more exams than its own: also: ['osssc', 'ossc']
export const inGroup = (x, s, g) => x.section === s && (x.group === g || !!x.also?.includes(g));
export const groupName = (c, s, g) => c.sec[s]?.groups.find(x => x.id === g)?.name || '';
export const whereName = (c, x) => [groupName(c, x.section, x.group) || c.sec[x.section]?.name, x.topic].filter(Boolean).join(', ');

// Same day → same quiz for everybody
export function rng(seed) { let h = 2166136261; for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function shuffle(a, r = Math.random) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export async function dailyQuestions(c, track, day = store.today(), n = 10) {
  const r = rng(day + '|' + track);
  const pool = shuffle(c.tests.filter(t => t.daily !== false && !t.lock && t.count && (track === 'mix' || t.section === track)), r);
  let pick = [];
  if (track === 'mix') { const seen = new Set(); for (const t of pool) if (!seen.has(t.section)) { seen.add(t.section); pick.push(t); } }
  for (const t of pool) if (!pick.includes(t) && pick.length < 4) pick.push(t);
  let more = pool.filter(t => !pick.includes(t));
  while (pick.reduce((s, t) => s + t.count, 0) < n && more.length) pick.push(more.shift());
  const sets = (await Promise.all(pick.map(t => loadTest(c, t.id).catch(() => null)))).filter(Boolean).map(t => shuffle(t.questions.map(q => toQ(t, q)), r));
  const out = []; for (let i = 0; out.length < n && sets.some(s => s[i]); i++) for (const s of sets) if (s[i] && out.length < n) out.push(s[i]);
  return out;
}

// ---------- small formats ----------
export const fmtDate = k => { if (!k) return ''; const d = store.fromKey(k); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
export const fmtSize = b => !b ? '' : b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1)} MB`;
export const num = n => String(Math.round(n * 100) / 100).replace('-', '−');
export const plural = (n, w, ws = w + 's') => `${n} ${n === 1 ? w : ws}`;
export const isNew = x => x.added && store.addDays(x.added, 14) >= store.today();
export const negLabel = t => t.neg ? `−${t.negText || num(t.neg)}` : 'None';
export const mins = s => s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`;
export const ORIGIN = { original: 'Original practice questions, not from an official paper', memory: 'Written from candidates’ memory of the exam, not official', official: 'From an official previous-year paper', mixed: 'Practice mock, not an official paper' };
export const ORIGIN_SHORT = { memory: 'Memory based', official: 'Previous year' };

export function badges(x) {
  return [x.lock && `<span class="badge">${icon('lock')}${esc(x.lock)}</span>`, isNew(x) && '<span class="badge new">New</span>', x.sample && '<span class="badge sample">Sample</span>', ORIGIN_SHORT[x.origin] && `<span class="badge">${ORIGIN_SHORT[x.origin]}</span>`].filter(Boolean).join('');
}
export function markBtn(kind, id, label) {
  const on = store.isMarked(kind, id);
  return `<button type="button" class="icon-btn" data-mark="${kind}" data-id="${esc(id)}" aria-pressed="${on}" aria-label="Save ${esc(label)}" title="Save">${icon('mark')}</button>`;
}
export function materialItem(c, m) {
  const tone = c.sec[m.section]?.tone || 'blue', ext = !m.file && /^https?:/i.test(m.url || ''), open = m.url && !m.file ? m.url : url('read.html', { id: m.id });
  return `<li class="item" data-tone="${tone}"><span class="spine">${icon('pdf')}</span>
<div><h3><a href="${esc(open)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(m.title)}</a></h3></div>
<div class="acts">${markBtn('m', m.id, m.title)}</div>
<div class="meta"><span>${esc(m.kind || 'Notes')}</span><span>${esc(whereName(c, m))}</span>${m.pages ? `<span>${plural(m.pages, 'page')}</span>` : ''}${m.size ? `<span>${fmtSize(m.size)}</span>` : ''}${m.lang && m.lang !== 'English' ? `<span>${esc(m.lang)}</span>` : ''}<span>${ext ? 'Opens another website' : `Added ${fmtDate(m.added)}`}</span><span class="badges">${badges(m)}</span></div></li>`;
}
// The typing test has its own pages under typing/. These entries let people find it here as well.
const TYPING = [['OSSC JEA typing test', '400 words in 10 minutes, with marks', 'ossc-jea', 'odisha junior executive assistant'], ['SSC CHSL typing test', '35 words a minute', 'ssc-chsl', 'ldc jsa'], ['SSC CGL typing test', 'About 2,000 key presses in 15 minutes', 'ssc-cgl', 'dest data entry speed'], ['RRB NTPC typing test', '30 words a minute', 'rrb-ntpc', 'railway'], ['Odisha district courts typing test', '400 words in 10 minutes', 'odisha-courts', 'junior typist high court']];
const TYPED = 'type typist speed wpm words a minute keyboard finger mock टाइपिंग टाइप टेस्ट ଟାଇପିଂ ଟାଇପ ଟେଷ୍ଟ';
export const typingFor = words => { const l = words.length ? TYPING.filter(x => words.every(w => `${x[0]} ${x[1]} ${x[3]} ${TYPED}`.toLowerCase().includes(w))) : []; return l.length ? `<ul class="items cols">${l.map(([n, d, id]) => `<li class="item" data-tone="teal"><span class="spine q">${icon('keys')}</span><div><h3><a href="typing/#/test/${id}">${n}</a></h3></div><div class="acts"></div><div class="meta"><span>${d}</span><span class="badges"><span class="badge new">Typing</span></span></div></li>`).join('')}</ul>` : ''; };
// The English course has its own page and its own lessons
const ENGLISH = 'english course grammar tense tenses verb verbs speaking spoken vocabulary pronunciation translation translate learn zero इंग्लिश अंग्रेजी अंग्रेज़ी ଇଂରାଜୀ';
const lessonsFor = (words, levels) => {
  const all = levels.flatMap(v => v.lessons.map(l => [v, l])), hit = all.filter(([, l]) => words.every(w => `${l.en} ${l.or} ${l.hi} ${l.id.replace(/-/g, ' ')}`.toLowerCase().includes(w))).slice(0, 8), row = (href, name, small, or) => `<li class="item" data-tone="plum"><span class="spine q">${icon('book')}</span><div><h3><a href="${href}">${esc(name)}</a></h3></div><div class="acts"></div><div class="meta"><span>${small}</span>${or ? `<span lang="or">${esc(or)}</span>` : ''}</div></li>`;
  const course = words.every(w => ENGLISH.includes(w)); if (!course && !hit.length) return '';
  return `<h3 style="margin-top:14px">English from zero</h3><ul class="items">${course ? row('english.html', 'English from zero', `${all.length} lessons in Odia and Hindi`, 'ଶୂନରୁ ଇଂରାଜୀ') : ''}${hit.map(([v, l]) => row(url('english.html', { l: l.id }), l.en, `Lesson in level ${v.n}`, l.or)).join('')}</ul>`;
};
export const typingCard = () => `<section class="typ" aria-labelledby="typ-h"><div class="typ-k" aria-hidden="true">${['T', 'Y', 'P', 'E'].map(k => `<i>${k}</i>`).join('')}<i class="sp"></i></div><div><h2 id="typ-h">Typing test</h2><p>400 words in 10 minutes, on a screen like the real exam and marked like it. For OSSC JEA, SSC CHSL, SSC CGL, RRB NTPC and Odisha courts.</p><div class="row"><a class="btn" href="typing/#/test/ossc-jea">Take the typing test</a><a class="btn line" href="typing/#/learn">Learn to type</a></div></div></section>`;
export const fileName = m => m.title.replace(/[^\w\u0B00-\u0B7F ()-]+/g, ' ').replace(/\s+/g, ' ').trim() + '.pdf';
export function testItem(c, t) {
  const tone = c.sec[t.section]?.tone || 'blue', last = store.state().attempts.filter(a => a.id === t.id).pop();
  return `<li class="item" data-tone="${tone}"><span class="spine q">${t.count}</span>
<div><h3><a href="${url('test.html', { id: t.id })}">${esc(t.title)}</a></h3></div><div class="acts">${markBtn('t', t.id, t.title)}</div>
<div class="meta"><span>${plural(t.count, 'question')}</span><span>${t.type === 'full' ? 'Full mock' : 'Chapter test'}</span><span>${esc(whereName(c, t))}</span><span>Negative: ${t.neg ? esc(negLabel(t)) : 'none'}</span>${last ? `<span class="badge good">Last score ${num(last.score)} of ${num(last.max)}</span>` : ''}<span class="badges">${badges(t)}</span></div></li>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-mark]'); if (!b) return;
  const on = store.toggleMark(b.dataset.mark, b.dataset.id);
  $$(`[data-mark="${b.dataset.mark}"]`).filter(x => x.dataset.id === b.dataset.id).forEach(x => x.setAttribute('aria-pressed', on));
  toast(on ? 'Saved. Find it under Saved.' : 'Removed from Saved.');
});

let tt;
export function toast(msg) { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = msg; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 2800); }

export function dialog(html, { cls = '', onclose, stay } = {}) {
  const d = document.createElement('dialog'); d.className = cls;
  d.innerHTML = `${stay ? '' : `<button type="button" class="icon-btn x" data-close aria-label="Close">${icon('x')}</button>`}${html}`;
  const h = $('h2', d); if (h) { h.tabIndex = -1; h.autofocus = true; }
  document.body.append(d); d.showModal();
  if (stay) { d.addEventListener('cancel', e => e.preventDefault()); d.addEventListener('close', () => { document.body.append(d); d.showModal(); }); return d; }
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  d.addEventListener('close', () => { const v = d.returnValue; d.remove(); onclose?.(v); });
  return d;
}
export const ask = (title, body, yes, { no = 'Cancel', danger } = {}) => new Promise(ok => {
  const d = dialog(`<h2>${esc(title)}</h2><p>${body}</p><div class="row"><button class="btn ${danger ? 'red' : ''}" data-yes>${esc(yes)}</button><button class="btn line" data-close>${esc(no)}</button></div>`, { onclose: v => ok(v === 'y') });
  $('[data-yes]', d).onclick = () => d.close('y');
});

// ---------- content behind a password ----------
export const lockNames = c => (c.locks || []).map(l => l.name).join(' and ') || 'the locked content';
// "s" shows only the packs of one section. A pack without a section belongs to Mechanical
export const lockSection = l => l.section || 'mechanical';
export function lockBox(c, el, { opened = false, s = '' } = {}) {
  const list = (c.locks || []).filter(l => (opened || !l.open) && (!s || lockSection(l) === s)); if (!el || !list.length) return;
  const login = hasLogin(c), m = login ? me() : null, first = m?.name.split(' ')[0];
  const about = l => esc(l.about || 'Tests, formulas and notes for students.');
  const say = l => l.open ? (m?.locks.includes(l.id) ? `Open on this device for ${esc(first)}.` : 'Open on this device.') : l.offline ? 'Could not be loaded. Check your internet connection and reload the page.'
    : m?.st === 'wait' ? `${esc(first)}, you have asked to be let in. It opens here once the owner says yes.` : m?.st === 'no' ? 'The owner has not let this Google account in.' : m?.st === 'new' ? `${about(l)} Ask the owner to let you in.` : m ? 'The owner has let you in, but it is not ready to open yet. Check again later.'
      : login ? `${about(l)} Log in with Google and ask the owner to let you in.` : `${about(l)} Behind a password.`;
  const b = (act, text, cls = '') => `<button class="${cls === 'linkish' ? cls : `btn sm ${cls}`}" data-act="${act}">${text}</button>`;
  const btn = l => l.offline ? '' : l.open ? (m?.locks.includes(l.id) ? '' : b('close', 'Lock again', 'line')) : m?.st === 'new' ? b('ask', 'Ask to be let in') + b('open', 'I have a password', 'linkish') : m ? (m.st === 'no' ? '' : b('check', 'Check again')) : login ? b('login', 'Login with Google') + b('open', 'I have a password', 'linkish') : b('open', 'Enter password');
  el.innerHTML = list.map((l, i) => `<div class="lockbox" data-i="${i}" data-s="${esc(lockSection(l))}">${icon('lock')}<div><b>${esc(l.name)}</b><span>${say(l)}</span></div><div class="row">${btn(l)}${m ? b('me', 'My account', 'line') : ''}</div></div>`).join('');
  $$('[data-act]', el).forEach(x => x.onclick = async () => {
    const l = list[x.closest('[data-i]').dataset.i], act = x.dataset.act;
    if (act === 'open') return unlock(l);
    if (act === 'login') return loginBox(c, l);
    if (act === 'me') return accountBox(c);
    if (act === 'ask') { x.disabled = true; try { await askOwner(c); return location.reload(); } catch (e) { toast(sayLogin(e)); } x.disabled = false; return; }
    if (act === 'check') { x.disabled = true; try { if ((await check(c)).changed) return location.reload(); toast('No answer yet.'); } catch (e) { toast(sayLogin(e)); } x.disabled = false; return; }
    if (await ask(`Lock ${l.name} on this device?`, 'You will need the password to open it again. Your scores and saved items stay here.', 'Lock it')) { closeLock(l); location.reload(); }
  });
}
// The login code is fetched while the notice is being read, because browsers open the Google window only right after a tap
// Without "l" it is the login for the website itself, and it stays until the visitor has logged in
function loginBox(c, l) {
  const d = dialog(`<h2>${l ? `Open ${esc(l.name)}` : `Log in to ${esc(c.site.name || 'this website')}`}</h2><p>${l ? 'Log in with your Google account. The owner of this website then decides whether to let you in.' : `Use your Google account${c.site.login === 'all' ? '' : ' to take mock tests'}. It is free, and there is no new password to remember.`}</p>${inApp() ? '<p class="lock-msg">Google does not allow login inside this app. Open this website in Chrome or Safari.</p>' : ''}<div class="prose"><p style="margin-bottom:6px"><b>What the owner will see</b></p><ul style="margin-top:0"><li>Your name and email address</li><li>Each mock test you finish while logged in, with its date, score and time, and the questions you got wrong</li></ul><p>This is kept in the owner’s Google Firebase project and is not shown to other students. You can delete it at any time from “My account”.</p></div><form><label class="check"><input type="checkbox" name="ok" required><span>I am 18 or older and I agree to this.</span></label><p class="lock-msg" role="alert" hidden></p><div class="row" style="margin-top:14px"><button class="btn" disabled>Loading…</button>${l ? '<button type="button" class="btn line" data-close>Cancel</button>' : `<a class="btn line" href="${c.site.login === 'all' ? 'about.html' : 'tests.html'}">${c.site.login === 'all' ? 'About and privacy' : 'Back to the tests'}</a>`}</div></form>`, { stay: !l });
  const f = $('form', d), b = $('.btn', f), msg = $('.lock-msg', f), say = t => { msg.textContent = t; msg.hidden = !t; }, ready = () => { b.disabled = false; b.textContent = 'Continue with Google'; };
  const get = () => firebase(c).then(ready, e => { say(sayLogin(e)); b.disabled = false; b.textContent = 'Try again'; }); get();
  f.onsubmit = async e => {
    e.preventDefault(); say(''); b.disabled = true; if (b.textContent === 'Try again') return get();
    b.textContent = 'Waiting for Google…';
    try { await enter(c, await googleLogin(c), !!l); location.reload(); } catch (z) { console.warn(z); say(sayLogin(z)); ready(); }
  };
}
function accountBox(c) {
  const m = me(), d = dialog(`<h2>My account</h2><p><b>${esc(m.name)}</b><br>${esc(m.email)}</p><p class="mute">${{ new: 'You are logged in. The mock tests you finish are also shown to the owner.', ok: `The owner has let you in to ${esc(lockNames(c))}.`, wait: 'You are waiting for the owner to let you in.', no: 'The owner has not let this account in to the locked content.' }[m.st]}</p><div class="row"><button class="btn" data-out>Log out</button><button class="btn red line" data-del>Delete my data</button></div><small class="hint">Logging out closes the locked content on this device. Your own record in “My progress” stays.</small>`);
  const go = async (x, fn) => { x.disabled = true; x.textContent = 'Please wait…'; try { await fn(c); location.reload(); } catch (e) { d.close(); toast(sayLogin(e)); } };
  $('[data-out]', d).onclick = e => go(e.target, logout);
  $('[data-del]', d).onclick = async e => { const x = e.target; if (await ask('Delete your data?', 'Your name, email and the scores the owner can see will be deleted, and you will be logged out. To open the content again you will have to ask again.', 'Delete', { danger: true })) go(x, deleteMine); };
}
export function unlock(l) {
  const d = dialog(`<h2>Open ${esc(l.name)}</h2><form><label class="field"><span>Password</span><input type="password" name="p" required autocomplete="off" autocapitalize="none" spellcheck="false"></label><label class="check"><input type="checkbox" name="show"><span>Show the password</span></label><p class="lock-msg" role="alert" hidden></p><div class="row"><button class="btn">Open</button><button type="button" class="btn line" data-close>Cancel</button></div><small class="hint">It stays open on this device until you lock it again.</small></form>`);
  const f = $('form', d), b = $('.btn', f), msg = $('.lock-msg', f), p = f.elements.p; p.focus();
  f.elements.show.onchange = e => { p.type = e.target.checked ? 'text' : 'password'; };
  f.onsubmit = async e => {
    e.preventDefault(); b.disabled = true; b.textContent = 'Checking…'; msg.hidden = true;
    let say = 'That password is not right. Check it and try again.';
    try { if (await openLock(l, p.value)) { count(`unlock/${l.id}`, l.name); return location.reload(); } } catch (z) { say = z.name === 'Error' ? z.message : 'This browser cannot open locked content. Update it, or use another browser.'; }
    msg.textContent = say; msg.hidden = false; b.disabled = false; b.textContent = 'Open'; p.focus(); p.select();
  };
}
// A link to a locked test or PDF shows the lock, not "not here any more"
export function lockGate(c, el) {
  if (!shut(c).length) return false;
  el.innerHTML = '<div class="wrap" style="padding-top:26px"><div class="empty"><b>This may be locked content</b>Open it below. If it still does not open, it may have been removed.</div><div data-locks style="margin-top:16px"></div></div>';
  lockBox(c, $('[data-locks]', el)); return true;
}

export async function share(title, text, link = location.href) {
  if (navigator.share) { try { await navigator.share({ title, text, url: link }); } catch { /* closed by the visitor */ } return; }
  const d = dialog(`<h2>Share</h2><p>${esc(text)}</p><div class="row"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text + ' ' + link)}">Send on WhatsApp</a><button class="btn line" data-copy>Copy link</button></div>`);
  $('[data-copy]', d).onclick = async () => { try { await navigator.clipboard.writeText(link); toast('Link copied.'); d.close(); } catch { toast('Copy the address from the address bar.'); } };
}
export function reportLink(c, ref) {
  const k = c.site.contact; if (!k) return '';
  const msg = `Correction for ${ref}: `;
  const href = /^[^\s@:/]+@[^\s@]+$/.test(k) ? `mailto:${k}?subject=${encodeURIComponent('Correction')}&body=${encodeURIComponent(msg)}` : /wa\.me\//.test(k) ? k + (k.includes('?') ? '&' : '?') + 'text=' + encodeURIComponent(msg) : k;
  return /^(https:|mailto:)/.test(href) ? `<a class="small" target="_blank" rel="noopener" href="${esc(href)}">Report a mistake</a>` : '';
}

// ---------- one question with an instant answer (wheel question, reviews) ----------
export function quick(box, q, done) {
  box.innerHTML = `<div class="qtext">${rich(q.q)}</div>${q.img ? `<img class="qimg" src="${esc(q.img)}" alt="Figure for this question">` : ''}<div class="opts">${q.o.map((o, i) => `<button type="button" class="opt" data-i="${i}"><span class="k">${'ABCDEF'[i]}</span><span>${rich(o)}</span><em></em></button>`).join('')}</div><div class="after"></div>`;
  $('.opts', box).onclick = e => {
    const b = e.target.closest('.opt'); if (!b || b.disabled) return;
    const i = +b.dataset.i, ok = i === q.a;
    $$('.opt', box).forEach((x, j) => { x.disabled = true; if (j === q.a) { x.classList.add('right'); $('em', x).textContent = 'Correct answer'; } else if (j === i) { x.classList.add('wrong'); $('em', x).textContent = 'Your answer'; } });
    $('.after', box).innerHTML = `<div class="why ${ok ? '' : 'miss'}" role="status"><b>${ok ? 'Right.' : `The answer is ${'ABCDEF'[q.a]}.`}</b>${rich(q.x)}</div>`;
    store.recordAnswer({ key: q.key, correct: ok, where: `${q.sec}|${q.grp}|${q.topic}` }); store.save();
    done?.(ok);
  };
}
export function reviewCard(c, q, i, given, extra = '') {
  return `<article class="rev" data-res="${given == null ? 'skip' : given === q.a ? 'right' : 'wrong'}"><div class="qno"><b>Question ${i + 1}</b>${q.topic ? `<span>${esc(q.topic)}</span>` : ''}${extra}<span style="margin-left:auto">${markBtn('q', q.key, 'question ' + (i + 1))}</span></div>
<div class="qtext">${rich(q.q)}</div>${q.img ? `<img class="qimg" loading="lazy" src="${esc(q.img)}" alt="Figure for question ${i + 1}">` : ''}<div class="opts">${q.o.map((o, j) => `<div class="opt ${j === q.a ? 'right' : j === given ? 'wrong' : ''}"><span class="k">${'ABCDEF'[j]}</span><span>${rich(o)}</span><em>${j === q.a ? (j === given ? 'Your answer, correct' : 'Correct answer') : j === given ? 'Your answer' : ''}</em></div>`).join('')}</div>
${q.x ? `<div class="why"><b>Explanation</b>${rich(q.x)}</div>` : ''}<div class="row" style="margin-top:8px">${reportLink(c, `“${q.from}”, question: ${plain(q.q).slice(0, 80)}`)}</div></article>`;
}

// ---------- page frame ----------
function theme() { return document.documentElement.dataset.theme; }
function paintTop() {
  const s = store.streak(), el = $('.streak');
  if (el) { el.classList.toggle('lit', s.doneToday); $('b', el).textContent = s.now; el.setAttribute('aria-label', `Study streak: ${plural(s.now, 'day')}${s.doneToday ? ', today is done' : ''}`); }
  const due = store.dueKeys().length;
  $$('[data-due]').forEach(d => { d.hidden = !due; d.textContent = due > 99 ? '99+' : due; });
}
export function searchBox() {
  const d = dialog(`<h2>Search everything</h2><div class="search">${icon('search')}<input type="search" placeholder="Try “stress” or “Odisha”" aria-label="Search notes, tests and formulas" autocomplete="off"></div><div class="res" aria-live="polite" style="margin-top:10px;min-height:40vh"></div>`, { cls: 'wide' });
  const inp = $('input', d), res = $('.res', d); inp.focus();
  const F = fetch('content/formulas.json').then(r => r.json()).catch(() => ({ items: [] })), EN = fetch('content/english/index.json').then(r => r.json()).catch(() => ({ levels: [] }));
  const go = async () => {
    const words = inp.value.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) { res.innerHTML = '<p class="mute">Type a subject, topic, exam or title.</p>'; return; }
    try {
      const c = await catalog(), f = [...(await F).items, ...c.formulas], hit = s => words.every(w => s.toLowerCase().includes(w));
      const T = c.tests.filter(t => hit(hay(c, t))), M = c.materials.filter(m => hit(hay(c, m))), Q = f.filter(x => hit(`${x.t} ${x.g} ${x.n}`)).slice(0, 8);
      const typing = typingFor(words), english = lessonsFor(words, (await EN).levels);
      res.innerHTML = english + (typing ? `<h3 style="margin-top:14px">Typing test</h3>${typing}` : '') + (T.length + M.length + Q.length || typing || english ? '' : `<p>Nothing matches “${esc(inp.value)}”. Try a shorter word.</p>`) +
        (T.length ? `<h3 style="margin-top:14px">Mock tests</h3><ul class="items">${T.slice(0, 15).map(t => testItem(c, t)).join('')}</ul>` : '') + (M.length ? `<h3 style="margin-top:18px">Study material</h3><ul class="items">${M.slice(0, 15).map(m => materialItem(c, m)).join('')}</ul>` : '') +
        (Q.length ? `<h3 style="margin:18px 0 8px">Formulas</h3>${Q.map(x => `<p>${esc(x.t)}: ${rich('$' + x.f + '$')}</p>`).join('')}` : '');
    } catch { res.innerHTML = '<p>The list could not be loaded. Check your connection and try again.</p>'; }
  };
  inp.oninput = go; go();
}
export const hay = (c, x) => `${x.title} ${whereName(c, x)} ${c.sec[x.section]?.name || ''} ${x.kind || ''} ${x.type === 'full' ? 'full mock' : ''} ${x.desc || ''} ${x.tags || ''} ${x.lang || ''}`;

export function failed(box, retry = true) { box.innerHTML = `<div class="empty"><b>This page could not load its content</b>Check your internet connection, then try again.${retry ? '<br><button class="btn" data-reload>Try again</button>' : ''}</div>`; }

function frame() {
  document.addEventListener('click', e => { if (e.target.closest('[data-reload]')) location.reload(); });
  $('#go-search')?.addEventListener('click', searchBox);
  $('#go-theme')?.addEventListener('click', () => { const n = theme() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; try { localStorage.setItem('sc.theme', n); } catch { /* blocked */ } });
  addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !$('dialog[open]') && !document.body.classList.contains('play')) { e.preventDefault(); searchBox(); } });
  paintTop(); document.addEventListener('sc:change', paintTop);
  catalog().then(c => {
    if (c.site.name) { $$('.brand span,[data-site]').forEach(b => b.textContent = c.site.name); if (!document.title.includes(c.site.name)) document.title = document.title.replace(/Study Chakra/g, c.site.name); }
    if (c.site.notice && !document.body.classList.contains('play')) { const n = document.createElement('div'); n.className = 'notice'; n.innerHTML = `<div class="wrap">${/^https:/.test(c.site.noticeUrl || '') ? `<a href="${esc(c.site.noticeUrl)}">${esc(c.site.notice)}</a>` : esc(c.site.notice)}</div>`; $('.top')?.after(n); }
    startCount(c); const page = document.body.dataset.page;
    if (mustLogin(c, page, params.get('mode') === 'preview')) loginBox(c);
    if (hasLogin(c) && me() && page !== 'admin') { $('.foot ul')?.insertAdjacentHTML('beforeend', '<li><button class="linkish" id="my-acc" style="color:inherit;font:inherit">My account</button></li>'); $('#my-acc')?.addEventListener('click', () => accountBox(c)); }
    if (document.body.dataset.page !== 'admin') keepUp(c).then(changed => { if (changed && !document.body.classList.contains('play')) location.reload(); });
    if (!c.owner || hasKey(c.owner)) $('.foot ul')?.insertAdjacentHTML('beforeend', '<li><a href="admin.html" rel="nofollow">Owner desk</a></li>');   // only on the owner's devices
  }).catch(() => { });
  const secure = location.protocol === 'https:' || params.has('sw');
  if ('serviceWorker' in navigator && secure && document.body.dataset.page !== 'admin') navigator.serviceWorker.register('sw.js').catch(() => { });
}
frame();
