import { $, $$, catalog, store, url, icon, esc, rich, plural, materialItem, testItem, dialog, quick, loadTest, toQ, shuffle, fmtDate, failed, markBtn, num, lockBox, typingCard, mine, fieldName, hasTyping, formulasFor, inGroup } from './core.js';
import { wheel, gear } from './wheel.js';

const s = store.state(), t = store.today();
const lit = () => Math.min(8, Math.floor((store.state().days[t]?.q || 0) / store.state().goal * 8));
let shown = -1;
function paintWheel() { const n = lit(); if (n === shown) return; shown = n; const el = $('#spin .turn'); if (el) el.innerHTML = wheel(n); }

function paintToday(c) {
  const d = s.daily[t], st = store.streak(), track = c.field?.id || (c.sec[s.prefs.track] ? s.prefs.track : 'mix');
  const tracks = c.field ? [] : [['mix', 'Mixed'], ...c.sections.filter(x => c.tests.some(q => q.section === x.id && q.daily !== false && !q.lock)).map(x => [x.id, x.short || x.name])];
  $('#quiz').innerHTML = d
    ? `<h2>Today’s quiz is done</h2><p>You got <b>${d.right} of ${d.total}</b> right. A new set opens after midnight.</p><div class="row"><a class="btn" href="practice.html">Keep practising</a></div>`
    : `<h2>Today’s ${10} questions</h2><p>A new set every day, ${c.field ? `for everyone who prepares for ${esc(fieldName(c.field))}` : 'the same for everyone'}.${st.now && !st.doneToday ? ` Finish it to make your streak ${plural(st.now + 1, 'day')}.` : ''}</p>
${tracks.length ? `<fieldset class="seg"><legend class="sr">Quiz subject</legend>${tracks.map(([k, n]) => `<label><input type="radio" name="track" value="${k}" ${k === track ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('')}</fieldset>` : ''}<div><a class="btn" id="dq" href="${url('test.html', { mode: 'daily', track })}">Start the quiz</a></div>`;
  if (d) { const h = $('#hero-quiz'); h.textContent = 'Keep practising'; h.href = 'practice.html'; } else $('#hero-quiz').href = url('test.html', { mode: 'daily', track });
  $$('#quiz [name=track]').forEach(r => r.onchange = () => { store.state().prefs.track = r.value; store.save(); $('#dq').href = $('#hero-quiz').href = url('test.html', { mode: 'daily', track: r.value }); });

  const run = store.getRun(), due = store.dueKeys().length, wrong = store.wrongKeys().length, q = s.days[t]?.q || 0, nx = store.nextDue();
  const rows = [];
  if (run && run.kind !== 'preview') rows.push(`<a href="${esc(run.href)}" data-tone="red"><span class="num">${icon('test')}</span><span><b>Continue your test</b><small>${esc(run.title)}, ${plural(run.ans.filter(a => a != null).length, 'answer')} so far</small></span></a>`);
  rows.push(`<a href="progress.html"><span class="num">${wheel(lit(), { teeth: false })}</span><span><b>${q >= s.goal ? 'Daily goal reached' : `${q} of ${s.goal} questions today`}</b><small>${q >= s.goal ? 'All eight spokes are lit.' : 'Each spoke lights up as you get closer to your goal.'}</small></span></a>`);
  rows.push(due ? `<a href="test.html?mode=revise" data-tone="leaf"><span class="num">${due}</span><span><b>Revise today</b><small>${plural(due, 'question')} due before you forget ${due === 1 ? 'it' : 'them'}</small></span></a>`
    : `<a href="practice.html" data-tone="leaf"><span class="num">0</span><span><b>Nothing to revise today</b><small>${nx ? `Next: ${plural(nx.count, 'question')} on ${fmtDate(nx.date)}` : 'Questions you get wrong come back here after 1, 3, 7, 15 and 30 days.'}</small></span></a>`);
  if (wrong) rows.push(`<a href="test.html?mode=wrong" data-tone="plum"><span class="num">${wrong}</span><span><b>Retry wrong answers</b><small>They leave this list once you get them right</small></span></a>`);
  $('#todo').innerHTML = rows.join('');
}

function paintDoors(c) {
  const f = c.field, box = $('#doors');
  if (f) {       // one exam is chosen: its folders instead of a door for every exam
    const all = f.groups.map(g => [g, c.tests.filter(x => inGroup(x, f.id, g.id)).length, c.materials.filter(x => inGroup(x, f.id, g.id)).length]).filter(x => x[1] + x[2]), T = ['blue', 'red', 'leaf', 'plum', 'teal'], at = Math.max(0, T.indexOf(f.tone));
    box.closest('section').querySelector('h2').textContent = `Tests and notes for ${fieldName(f)}`; box.className = 'in-folds';
    box.innerHTML = `<ul class="folds">${all.map(([g, n, m], i) => `<li><a class="fold" data-tone="${T[(i + at) % 5]}" href="${url('section.html', { s: f.id, g: g.id })}"><b>${esc(g.name)}</b><span>${[n && plural(n, 'test'), m && plural(m, 'PDF')].filter(Boolean).join(', ')}</span></a></li>`).join('')}</ul>`;
    return;
  }
  $('#doors').innerHTML = c.sections.map((x, i) => {
    const n = c.tests.filter(q => q.section === x.id).length, m = c.materials.filter(q => q.section === x.id).length;
    return `<a class="door" data-tone="${x.tone}" href="${x.page || url('section.html', { s: x.id })}"><span class="bg">${i % 2 ? wheel(8) : gear(18, { holes: 5 })}</span><h3>${esc(x.name)}</h3><p>${esc(x.blurb || '')}</p><ul>${x.groups.slice(0, 5).map(g => `<li>${esc(g.name)}</li>`).join('')}${x.groups.length > 5 ? `<li>and ${x.groups.length - 5} more</li>` : ''}</ul><p style="margin:16px 0 0"><b>${esc(x.holds || '') || [n && plural(n, 'mock test'), m && plural(m, 'PDF')].filter(Boolean).join(' and ') || 'Content is being added'}</b></p></a>`;
  }).join('');
}
function paintNew(c) {
  const own = x => c.sec[x.section]?.page, all = [...c.materials.filter(x => !own(x)).map(x => ({ x, k: 'm' })), ...c.tests.filter(x => !own(x)).map(x => ({ x, k: 't' }))].sort((a, b) => (b.x.added || '').localeCompare(a.x.added || '') || (b.x.seq || 0) - (a.x.seq || 0));
  $('#new').innerHTML = all.slice(0, 6).map(({ x, k }) => k === 'm' ? materialItem(c, x) : testItem(c, x)).join('') || '<li class="empty"><b>Nothing has been added yet</b>New notes and tests will appear here first.</li>';
  if (s.lastVisit && s.lastVisit < t) { const n = all.filter(a => a.x.added > s.lastVisit).length; if (n) { $('#since').hidden = false; $('#since').textContent = `${plural(n, 'item')} added since your last visit on ${fmtDate(s.lastVisit)}.`; } }
  if (s.seen !== t) { s.lastVisit = s.seen || t; s.seen = t; store.save(); }
}
function paintExam(f) {
  const e = s.exam, box = $('#exam');
  if (e && e.date) {
    const days = Math.round((store.fromKey(e.date) - store.fromKey(t)) / 864e5);
    box.innerHTML = `<p style="font-size:1.15em;margin:0"><b style="font-size:2.4em;font-weight:800;line-height:1.1;display:block">${days > 0 ? plural(days, 'day') : days === 0 ? 'Today' : 'Finished'}</b>${days > 0 ? 'to go for' : days === 0 ? 'is the day of' : 'You had set'} <b>${esc(e.name)}</b>, ${fmtDate(e.date)}</p><button class="linkish" id="ex-edit">Change exam</button>`;
    $('#ex-edit').onclick = () => { s.exam = null; paintExam(f); $('#ex-n').value = e.name; $('#ex-d').value = e.date; };
  } else {
    box.innerHTML = `<form><label class="field"><span>Exam name</span><input id="ex-n" required maxlength="60" placeholder="For example, ${esc(f?.groupWord === 'exam' && f.groups.find(g => !/^All /.test(g.name))?.name || 'SSC JE Mechanical')}"></label><label class="field"><span>Exam date</span><input id="ex-d" type="date" required></label><button class="btn line">Start the countdown</button><small class="hint">You set the date yourself. Check it on the official website.</small></form>`;
    $('form', box).onsubmit = ev => { ev.preventDefault(); s.exam = { name: $('#ex-n').value.trim(), date: $('#ex-d').value }; store.save(); paintExam(f); };
  }
}
async function paintFormula(c) {
  try {
    const items = formulasFor(c, (await (await fetch('content/formulas.json')).json()).items);
    if (!items.length) return $('#fod').parentElement.remove();
    const f = items[Math.floor(store.fromKey(t) / 864e5) % items.length];
    $('#fod').innerHTML = `<div class="row between"><h3>${esc(f.t)}</h3>${markBtn('f', f.id, f.t)}</div>${rich(`$$${f.f}$$`)}<p class="mute">${rich(f.n)}</p><a href="formulas.html">All formulas and flash cards</a>`;
  } catch { $('#fod').innerHTML = '<p>Formulas could not be loaded.</p>'; }
}

// The English course: the roof of Konark in six steps, one for each level
function paintCourse() {
  const lit = Object.values(store.english().stars).filter(x => x.includes('q')).length, roof = ['#2338c4', '#0b7650', '#c42a1b', '#8c1d68', '#0a6f83', '#9a6400'].map((f, i) => { const w = 108 - i * 13, x = 60 - w / 2, y = 104 - i * 15; return `<path fill="${f}" d="M${x} ${y}v-9l3-3h${w - 6}l3 3v9z"/><path fill="#ffc629" d="M${x - 2} ${y}h${w + 4}v2h-${w + 4}z"/>`; }).join('');
  $('#english-card').innerHTML = `<section class="eng" aria-labelledby="eng-h"><svg viewBox="0 0 120 110" aria-hidden="true">${roof}<path fill="#ffc629" d="M46 17h28v-2a14 5 0 0 0-10-5v-3a4 4 0 0 0-3-4V0h-2v3a4 4 0 0 0-3 4v3a14 5 0 0 0-10 5z"/></svg><div><h2 id="eng-h">English from zero</h2><p lang="or">ଶୂନରୁ ଇଂରାଜୀ ଶିଖନ୍ତୁ, ଓଡ଼ିଆରେ</p><p>77 short lessons explained in Odia or Hindi, with games, questions and speaking. Six levels, from the first sentence to a job interview.${lit ? ` <b>${lit} of 77 lamps are lit.</b>` : ''}</p><div class="row"><a class="btn gold" href="english.html">${lit ? 'Continue learning' : 'Start learning'}</a><a class="btn line" href="english.html?do=talk">Talk in English</a></div></div></section>`;
}

// Tap the wheel: it speeds up, then a random question appears
let busy = false, bag = [];
async function spin(c) {
  if (busy) return; busy = true;
  const tr = $('.train'); tr.classList.add('fast');
  const wait = new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900));
  try {
    if (!bag.length) { const set = await loadTest(c, shuffle(c.tests.filter(x => x.count && !x.course))[0].id); bag = shuffle(set.questions.map(q => toQ(set, q))); }
    await wait;
    const q = bag.pop(), d = dialog(`<h2>Wheel question</h2><p class="mute">From ${esc(q.from)}</p><div class="qq"></div><div class="row" style="margin-top:16px"><button class="btn" data-more>Another question</button><button class="btn line" data-close>Close</button></div>`, { cls: 'sheet wide', onclose: () => { paintToday(c); paintWheel(); } });
    quick($('.qq', d), q);
    $('[data-more]', d).onclick = () => { d.close(); spin(c); };
  } catch { dialog('<h2>No question could be loaded</h2><p>Check your internet connection and tap the wheel again.</p>'); }
  tr.classList.remove('fast'); busy = false;
}

// What does not depend on the chosen exam is there at once
const chosen = s.prefs.field && s.prefs.field !== 'all';
if (!chosen) $('#typing-card').innerHTML = typingCard();
paintCourse(); paintWheel(); paintExam();
catalog().then(all => {
  const c = mine(all), f = c.field; if (chosen && hasTyping(f)) $('#typing-card').innerHTML = typingCard();
  if (f && !s.exam) paintExam(f);
  if (f) $('.hero-text p').textContent = `Free notes and mock tests for ${fieldName(f)}, with nothing to pay.`;
  paintToday(c); paintDoors(c); paintNew(c); paintFormula(c); lockBox(c, $('#locks'), { opened: true, s: f?.id || '' });
  $('#spin').onclick = () => spin(c);
}).catch(() => failed($('#today')));
