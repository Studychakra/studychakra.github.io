import { $, $$, catalog, store, url, icon, esc, rich, plural, materialItem, testItem, dialog, quick, loadTest, toQ, shuffle, fmtDate, failed, markBtn, num, lockBox, typingCard } from './core.js';
import { wheel, gear } from './wheel.js';

const s = store.state(), t = store.today();
const lit = () => Math.min(8, Math.floor((store.state().days[t]?.q || 0) / store.state().goal * 8));
let shown = -1;
function paintWheel() { const n = lit(); if (n === shown) return; shown = n; const el = $('#spin .turn'); if (el) el.innerHTML = wheel(n); }

function paintToday(c) {
  const d = s.daily[t], st = store.streak(), track = c.sec[s.prefs.track] ? s.prefs.track : 'mix';
  const tracks = [['mix', 'Mixed'], ...c.sections.filter(x => c.tests.some(q => q.section === x.id)).map(x => [x.id, x.short || x.name])];
  $('#quiz').innerHTML = d
    ? `<h2>Today’s quiz is done</h2><p>You got <b>${d.right} of ${d.total}</b> right. A new set opens after midnight.</p><div class="row"><a class="btn" href="practice.html">Keep practising</a></div>`
    : `<h2>Today’s ${10} questions</h2><p>A new set every day, the same for everyone.${st.now && !st.doneToday ? ` Finish it to make your streak ${plural(st.now + 1, 'day')}.` : ''}</p>
<fieldset class="seg"><legend class="sr">Quiz subject</legend>${tracks.map(([k, n]) => `<label><input type="radio" name="track" value="${k}" ${k === track ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('')}</fieldset><div><a class="btn" id="dq" href="${url('test.html', { mode: 'daily', track })}">Start the quiz</a></div>`;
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
  $('#doors').innerHTML = c.sections.map((x, i) => {
    const n = c.tests.filter(q => q.section === x.id).length, m = c.materials.filter(q => q.section === x.id).length;
    return `<a class="door" data-tone="${x.tone}" href="${url('section.html', { s: x.id })}"><span class="bg">${i % 2 ? wheel(8) : gear(18, { holes: 5 })}</span><h3>${esc(x.name)}</h3><p>${esc(x.blurb || '')}</p><ul>${x.groups.slice(0, 5).map(g => `<li>${esc(g.name)}</li>`).join('')}${x.groups.length > 5 ? `<li>and ${x.groups.length - 5} more</li>` : ''}</ul><p style="margin:16px 0 0"><b>${[n && plural(n, 'mock test'), m && plural(m, 'PDF')].filter(Boolean).join(' and ') || 'Content is being added'}</b></p></a>`;
  }).join('');
}
function paintNew(c) {
  const all = [...c.materials.map(x => ({ x, k: 'm' })), ...c.tests.map(x => ({ x, k: 't' }))].sort((a, b) => (b.x.added || '').localeCompare(a.x.added || '') || (b.x.seq || 0) - (a.x.seq || 0));
  $('#new').innerHTML = all.slice(0, 6).map(({ x, k }) => k === 'm' ? materialItem(c, x) : testItem(c, x)).join('') || '<li class="empty"><b>Nothing has been added yet</b>New notes and tests will appear here first.</li>';
  if (s.lastVisit && s.lastVisit < t) { const n = all.filter(a => a.x.added > s.lastVisit).length; if (n) { $('#since').hidden = false; $('#since').textContent = `${plural(n, 'item')} added since your last visit on ${fmtDate(s.lastVisit)}.`; } }
  if (s.seen !== t) { s.lastVisit = s.seen || t; s.seen = t; store.save(); }
}
function paintExam() {
  const e = s.exam, box = $('#exam');
  if (e && e.date) {
    const days = Math.round((store.fromKey(e.date) - store.fromKey(t)) / 864e5);
    box.innerHTML = `<p style="font-size:1.15em;margin:0"><b style="font-size:2.4em;font-weight:800;line-height:1.1;display:block">${days > 0 ? plural(days, 'day') : days === 0 ? 'Today' : 'Finished'}</b>${days > 0 ? 'to go for' : days === 0 ? 'is the day of' : 'You had set'} <b>${esc(e.name)}</b>, ${fmtDate(e.date)}</p><button class="linkish" id="ex-edit">Change exam</button>`;
    $('#ex-edit').onclick = () => { s.exam = null; paintExam(); $('#ex-n').value = e.name; $('#ex-d').value = e.date; };
  } else {
    box.innerHTML = `<form><label class="field"><span>Exam name</span><input id="ex-n" required maxlength="60" placeholder="For example, SSC JE Mechanical"></label><label class="field"><span>Exam date</span><input id="ex-d" type="date" required></label><button class="btn line">Start the countdown</button><small class="hint">You set the date yourself. Check it on the official website.</small></form>`;
    $('form', box).onsubmit = ev => { ev.preventDefault(); s.exam = { name: $('#ex-n').value.trim(), date: $('#ex-d').value }; store.save(); paintExam(); };
  }
}
async function paintFormula() {
  try {
    const { items } = await (await fetch('content/formulas.json')).json();
    if (!items.length) return $('#fod').closest('div').remove();
    const f = items[Math.floor(store.fromKey(t) / 864e5) % items.length];
    $('#fod').innerHTML = `<div class="row between"><h3>${esc(f.t)}</h3>${markBtn('f', f.id, f.t)}</div>${rich(`$$${f.f}$$`)}<p class="mute">${rich(f.n)}</p><a href="formulas.html">All formulas and flash cards</a>`;
  } catch { $('#fod').innerHTML = '<p>Formulas could not be loaded.</p>'; }
}

// Tap the wheel: it speeds up, then a random question appears
let busy = false, bag = [];
async function spin(c) {
  if (busy) return; busy = true;
  const tr = $('.train'); tr.classList.add('fast');
  const wait = new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900));
  try {
    if (!bag.length) { const set = await loadTest(c, shuffle(c.tests.filter(x => x.count))[0].id); bag = shuffle(set.questions.map(q => toQ(set, q))); }
    await wait;
    const q = bag.pop(), d = dialog(`<h2>Wheel question</h2><p class="mute">From ${esc(q.from)}</p><div class="qq"></div><div class="row" style="margin-top:16px"><button class="btn" data-more>Another question</button><button class="btn line" data-close>Close</button></div>`, { cls: 'sheet wide', onclose: () => { paintToday(c); paintWheel(); } });
    quick($('.qq', d), q);
    $('[data-more]', d).onclick = () => { d.close(); spin(c); };
  } catch { dialog('<h2>No question could be loaded</h2><p>Check your internet connection and tap the wheel again.</p>'); }
  tr.classList.remove('fast'); busy = false;
}

$('#typing-card').innerHTML = typingCard(); paintWheel(); paintExam(); paintFormula();
catalog().then(c => {
  paintToday(c); paintDoors(c); paintNew(c); lockBox(c, $('#locks'), { opened: true });
  $('#spin').onclick = () => spin(c);
}).catch(() => failed($('#today')));
