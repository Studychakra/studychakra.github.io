// The test player: mock tests, daily quiz, wrong answers, spaced revision, mixed quiz and owner preview.
// The standard screen is in this file. The "Real Exam Interface", which a visitor can choose instead, is in exam.js.
import { countScore } from './count.js';
import { saveScore } from './account.js';
import { $, $$, inGroup, inSection, catalog, params, url, icon, esc, rich, plural, store, loadTest, toQ, questionsByKeys, dailyQuestions, shuffle, whereName, num, negLabel, mins, badges, ORIGIN, markBtn, dialog, ask, reviewCard, share, failed, fmtDate, toast, lockGate } from './core.js';
import { partBars, partOf, clockTime, reviewLink } from './result.js';

const main = $('#main'), mode = params.get('mode') || 'test', id = params.get('id') || '';
const SECS = [20, 30, 45, 60], L = 'ABCDEF';
let c, set, run, tick, X, E;      // E: what the English course adds to its level tests

// ---------- which screen: standard, or the one that looks like a computer-based exam ----------
const examOn = () => store.state().prefs.screen === 'exam';
const screen = v => { store.state().prefs.screen = v; store.save(); };
const exam = async () => X ||= await import('./exam.js');
// Everything the exam screen may use
const shared = {
  main, get c() { return c; }, get set() { return set; }, get run() { return run; }, setup: () => setup(), begin: (o, init) => begin(o, init), spend: () => spend(), keep: () => keep(), isOut: i => isOut(i), submit: m => submit(m), leave: () => leave(),
  every(f) { clearInterval(tick); tick = setInterval(f, 200); }, standard() { screen('simple'); standard(); },
  answer(j) { spend(); run.ans[run.i] = j; reveal(j); keep(); }
};
const noExam = e => { console.warn(e); screen('simple'); toast('The Real Exam Interface could not load. The standard screen is shown.'); };
async function play() { if (examOn()) { try { const x = await exam(); return x.play(shared); } catch (e) { noExam(e); } } standard(); }

const empty = (b, p, href, label) => { main.innerHTML = `<div class="wrap" style="padding-top:26px"><div class="empty"><b>${b}</b>${p}<br><a class="btn" href="${href}">${label}</a></div></div>`; };

// ---------- find the questions ----------
async function prepare() {
  const day = store.today();
  if (mode === 'preview') {
    const d = JSON.parse(localStorage.getItem('sc.preview') || 'null'); if (!d) return empty('Nothing to preview', 'Open the preview again from the Owner desk.', 'admin.html', 'Go to the Owner desk');
    return { kind: 'preview', full: d.type === 'full', part: d.topic || 'Questions', title: d.title, desc: d.desc, marks: d.marks, neg: d.neg, negText: d.negText, secs: d.secs, origin: d.origin, note: d.originNote, qs: d.questions.map(q => toQ(d, q)) };
  }
  if (mode === 'daily') {
    const track = c.sec[params.get('track')] ? params.get('track') : 'mix', done = store.state().daily[day];
    if (done) return empty('Today’s quiz is done', `You got ${done.right} of ${done.total} right. A new set opens after midnight.`, 'practice.html', 'Keep practising');
    return { kind: 'daily', part: 'Daily quiz', title: `Daily quiz, ${fmtDate(day)}`, desc: `10 questions, ${track === 'mix' ? 'from every section' : c.sec[track].name}. The same set for everyone today.`, marks: 1, neg: 0, qs: await dailyQuestions(c, track), day };
  }
  if (mode === 'review') return review();
  if (mode === 'wrong' || mode === 'revise' || mode === 'saved' || mode === 'skip') {
    const topic = params.get('topic'), keys = mode === 'skip' ? store.skips(params.get('from') || '', topic).map(x => x.key) : mode === 'wrong' ? store.wrongKeys() : mode === 'revise' ? store.dueKeys() : Object.keys(store.state().marks.q);
    const { list, gone } = await questionsByKeys(c, keys.slice(0, 200));
    if (gone.length) { if (mode === 'skip') store.dropSkips(gone); else if (mode === 'saved') { gone.forEach(k => delete store.state().marks.q[k]); store.save(); } else store.dropCards(gone); }
    if (!list.length && keys.length > gone.length && lockGate(c, main)) return;
    if (!list.length) return mode === 'skip' ? empty('No skipped questions here', 'Questions you leave out in a test are kept here so you can try them later.', 'practice.html', 'Go to practice') : mode === 'wrong' ? empty('No wrong answers waiting', 'When you get a question wrong in any test, it is kept here so you can try it again.', 'tests.html', 'Take a test')
      : mode === 'revise' ? empty('Nothing is due today', 'Questions you miss or save come back after 1, 3, 7, 15 and 30 days.', 'practice.html', 'Go to practice') : empty('No saved questions', 'Tap the bookmark beside a question in any review to save it.', 'tests.html', 'Take a test');
    const n = Math.min(list.length, 20);
    return { kind: mode, part: { wrong: 'Wrong answers', revise: 'Revision', saved: 'Saved questions', skip: 'Skipped questions' }[mode], title: { wrong: 'Retry wrong answers', revise: 'Revision for today', saved: 'Saved questions', skip: topic ? `Skipped questions: ${topic.replace(/: $/, '')}` : 'Skipped questions' }[mode], desc: list.length > n ? `${n} of ${list.length} questions. Come back for the rest.` : { wrong: 'A question leaves this list once you get it right.', revise: 'Get one right and it returns after a longer gap. Get it wrong and it returns tomorrow.', saved: 'Questions you bookmarked.', skip: 'A question leaves this list once you get it right.' }[mode], marks: 1, neg: 0, qs: shuffle(list).slice(0, n), learn: true };
  }
  if (mode === 'mix') {
    const want = (params.get('from') || '').split(',').filter(Boolean), n = Math.min(100, Math.max(5, +params.get('n') || 10)), topic = params.get('topic');
    let pool = c.tests.filter(t => !t.course && (!want.length || want.some(w => w.includes('/') ? inGroup(t, ...w.split('/')) : inSection(t, w))));
    // a chosen topic is looked for in the likely tests first, 12 files at a time, until there are enough questions
    const near = t => !!topic && (t.topic === topic || t.title.toLowerCase().includes(topic.toLowerCase()));
    pool = shuffle(pool).sort((a, b) => near(b) - near(a)); let qs = [];
    for (let i = 0; i < pool.length && (!i || qs.length < n); i += 12) { const sets = (await Promise.all(pool.slice(i, i + 12).map(t => loadTest(c, t.id).catch(() => null)))).filter(Boolean); qs.push(...sets.flatMap(t => t.questions.map(q => toQ(t, q))).filter(q => !topic || q.topic === topic)); }
    qs = shuffle(qs);
    if (!qs.length) return empty('No questions found', 'Choose another subject or topic.', 'practice.html', 'Choose again');
    return { kind: 'mix', part: 'Mixed quiz', title: topic || 'Mixed quiz', desc: qs.length < n ? `Only ${plural(qs.length, 'question')} available for this choice.` : 'Questions picked at random from the subjects you chose.', marks: 1, neg: params.get('neg') === '1' ? .25 : 0, qs: qs.slice(0, n) };
  }
  const t = c.tests.find(x => x.id === id); if (!t && lockGate(c, main)) return; if (!t) return empty('This test is not here any more', 'It may have been replaced or removed.', 'tests.html', 'See all tests');
  if (t.course) { E = await import('./english-test.js'); const shut = await E.gate(c, t); if (shut) return empty(...shut); }
  const d = await loadTest(c, id);
  return { kind: 'test', id, t, full: t.type === 'full', part: t.topic || whereName(c, t) || 'Questions', title: t.title, desc: t.desc, where: whereName(c, t), marks: t.marks || 1, neg: t.neg || 0, negText: t.negText, secs: t.secs, mins: t.mins, origin: t.origin, note: t.originNote, badges: badges(t), qs: d.questions.map(q => toQ(t, q)) };
}

// An attempt from before, with the answers given then. Its questions are loaded again, so a locked test stays locked
async function review() {
  const at = +params.get('at'), a = store.state().attempts.find(x => x.ts === at), d = a && store.taken(at), all = 'practice.html?view=attempted';
  if (!d) return empty('The answers of this attempt are not on this device', 'They are kept only in the browser in which you took the test.', all, 'See attempted tests');
  const { list } = await questionsByKeys(c, d.keys), by = new Map(list.map(q => [q.key, q])), pick = d.keys.map((_, i) => i).filter(i => by.has(d.keys[i])), of = l => pick.map(i => l[i]), at2 = o => o && Object.fromEntries(pick.map((i, k) => [k, o[i]]).filter(x => x[1] != null));
  if (!list.length) { if (!lockGate(c, main)) empty('The questions of this test are not here any more', `You got ${a.right} right and ${a.wrong} wrong. The test was removed after that.`, all, 'See attempted tests'); return; }
  const old = c.tests.find(x => x.id === d.id);
  run = { ...d, v: 1, title: a.title, done: true, qs: pick.map(i => by.get(d.keys[i])), ans: of(d.ans), used: of(d.used), flag: of(d.flag), conf: at2(d.conf), hist: at2(d.hist) };
  set = { kind: d.kind, id: old ? d.id : '', t: old, full: d.full, part: d.part, title: a.title, marks: d.marks, neg: d.neg, negText: d.negText, secs: d.secs, qs: run.qs };
  if (d.ui === 'exam') await exam().catch(noExam);
  document.title = `${a.title}: review | ${c.site.name}`; result({ ...score(run), time: a.time }, '', null, a);
}

const home = () => set?.t?.course ? 'english.html' : set?.id || run?.id ? 'tests.html' : 'practice.html';

// ---------- start page ----------
function setup() {
  document.body.classList.remove('play'); document.documentElement.classList.remove('hall'); scrollTo(0, 0);
  const p = store.state().prefs, secs = SECS.includes(set.secs) ? set.secs : p.secs, n = set.qs.length, clock = set.learn ? 'none' : set.mins ? 'total' : p.clock;   // mins: the real time of the paper, kept in catalog.json
  const tries = set.id ? store.state().attempts.filter(a => a.id === set.id) : [], old = store.getRun(), same = old && old.href === location.pathname.split('/').pop() + location.search;
  const radio = (name, v, text, on) => `<label><input type="radio" name="${name}" value="${v}" ${on ? 'checked' : ''}><span>${text}</span></label>`;
  const source = set.origin && mode !== 'daily' ? `<p class="origin"><b>Source.</b> ${esc(ORIGIN[set.origin] || '')}${set.note ? `: ${esc(set.note)}` : '.'}</p>` : '';
  const course = !!set.t?.course, ways = `<fieldset class="seg"><legend>Which test screen?</legend>${radio('screen', 'simple', 'Standard', !examOn())}${radio('screen', 'exam', 'Real Exam Interface', examOn())}</fieldset>
<p class="hint" id="look" style="margin:-12px 0 0" role="status"></p>
<fieldset class="seg"><legend>How should the clock work?</legend>${radio('clock', 'each', 'For each question', clock === 'each')}${radio('clock', 'total', 'For the whole test', clock === 'total')}${radio('clock', 'none', 'No clock, show answers as I go', clock === 'none')}</fieldset>
<fieldset class="seg" id="secs"><legend>Seconds for each question</legend>${SECS.map(s => radio('secs', s, s, s === secs)).join('')}</fieldset>
<p class="hint" id="explain" style="margin:-12px 0 0" role="status"></p>
<label class="check"><input type="checkbox" id="mixup"><span>Mix the order of the questions</span></label>`;
  main.innerHTML = `<div class="wrap setup" style="padding-top:26px"><div><h1 style="font-size:calc(clamp(27px,6vw,38px)*var(--step))">${esc(set.title)}</h1>${set.where ? `<p class="mute" style="margin:8px 0 0">${esc(set.where)}</p>` : ''}${set.badges ? `<p style="margin:10px 0 0">${set.badges}</p>` : ''}${set.desc && !course ? `<p style="margin:10px 0 0;max-width:62ch">${esc(set.desc)}</p>` : ''}</div>${course ? E.start(set.t) : ''}
${same ? `<div class="panel"><h3>You have an unfinished attempt</h3><p style="margin:6px 0 14px">${plural(old.ans.filter(a => a != null).length, 'question')} answered.</p><div class="row"><button class="btn" id="resume">Continue it</button></div></div>` : ''}
<dl class="facts"><div><dt>Questions</dt><dd>${n}</dd></div><div><dt>Right answer</dt><dd>+${num(set.marks)}</dd></div><div><dt>Wrong answer</dt><dd>${set.neg ? esc(negLabel(set)) : '0'}</dd></div><div><dt>Total marks</dt><dd>${num(n * set.marks)}</dd></div></dl>
${course ? E.more(ways) : ways}
${course ? '' : source}
<div class="row"><button class="btn" id="go" style="min-width:180px">${same ? 'Start again' : 'Start'}</button><a class="btn line" href="${home()}">Back</a></div>${course ? source : ''}
${tries.length ? `<div><h3 style="margin-bottom:6px">Your earlier attempts</h3>${tries.slice(-5).reverse().map(a => `<p style="margin:0 0 4px">${fmtDate(a.date)}: <b>${num(a.score)}</b> of ${num(a.max)}, ${a.right} right, ${a.wrong} wrong, ${a.skip} skipped${reviewLink(a) ? `. <a href="${reviewLink(a)}">Review</a>` : ''}</p>`).join('')}</div>` : ''}</div>`;
  const val = k => $(`[name=${k}]:checked`).value;
  const upd = () => {
    const k = val('clock'), s = +val('secs'), real = k === 'total' && set.mins; $('#secs').hidden = k === 'none' || !!real;
    $('#explain').textContent = k === 'each' ? `Each question gets ${s} seconds, then the test moves on. You can go back to a question while it has time left. Longest possible time: ${mins(s * n)}.` : k === 'total' ? `You get ${mins(real ? real * 60 : s * n)} for all ${n} questions${real && !course ? ', the time of the real paper,' : ''} and can move freely between them, as in a computer-based exam.` : 'You see the answer and explanation straight after each question.';
  };
  $$('[name=clock],[name=secs]').forEach(r => r.onchange = upd); upd();
  const look = () => { $('#look').textContent = val('screen') === 'exam' ? 'Looks and works like a computer-based exam: Save & Next, Mark for Review, section tabs and the coloured question list. You can change the screen during the test.' : 'The simple screen of this website. An option counts as soon as you tap it.'; };
  $$('[name=screen]').forEach(r => r.onchange = () => { screen(val('screen')); look(); if (examOn()) exam().catch(noExam); }); look();
  $('#go').onclick = () => {
    p.clock = set.learn || set.mins ? p.clock : val('clock'); p.secs = +val('secs'); store.save();
    const o = { clock: val('clock'), secs: +val('secs'), all: val('clock') === 'total' && set.mins ? set.mins * 60 : 0, qs: $('#mixup').checked ? shuffle(set.qs) : set.qs };
    if (examOn()) exam().then(x => x.before(shared, o)).catch(e => { noExam(e); begin(o); }); else begin(o);
  };
  $('#resume')?.addEventListener('click', () => { run = old; run.at = Date.now(); play(); });
}

// ---------- playing ----------
function begin({ clock, secs, qs, all }, init) {
  const n = qs.length;
  run = { v: 1, kind: set.kind, full: set.full, part: set.part, id: set.id || '', title: set.title, href: location.pathname.split('/').pop() + location.search, day: set.day, marks: set.marks, neg: set.neg, negText: set.negText, clock, secs, qs, i: 0, ans: Array(n).fill(null), seen: Array(n).fill(false), flag: Array(n).fill(false), shown: Array(n).fill(false), left: Array(n).fill(secs), used: Array(n).fill(0), all: all || secs * n, total: all || secs * n, at: Date.now(), start: Date.now() };
  init?.(run); keep(); play();
}
const isOut = i => run.clock === 'each' && run.left[i] <= 0;
const keep = () => { if (run && run.kind !== 'preview') store.setRun(run); };

// Adds the real time that passed since the last check, so a slow or sleeping phone cannot cheat the clock
function spend() {
  const now = Date.now(), d = Math.max(0, (now - run.at) / 1000); run.at = now;
  if (run.shown[run.i]) return;
  const used = run.clock === 'each' ? Math.min(d, run.left[run.i]) : d;
  run.used[run.i] += used; if (run.clock === 'each') run.left[run.i] -= used; if (run.clock === 'total') run.total = Math.max(0, run.total - d);
}
function standard() {
  document.body.classList.add('play'); document.documentElement.classList.remove('hall'); scrollTo(0, 0); run.ui = 'simple';
  main.innerHTML = `<div class="bar"><div class="wrap"><button class="icon-btn" id="quit" aria-label="Leave the test">${icon('x')}</button><div class="t"><b>${esc(run.title)}</b><small id="pos"></small></div><div class="clock" id="clock" role="timer" hidden></div><button class="btn sm" id="fin">Finish</button></div><div class="strip"><i id="prog"></i></div></div>
<div class="wrap stage"><section id="q" aria-live="off"></section><aside class="side-pal"><div id="pal1"></div><button class="linkish" id="swap" style="margin-top:14px">Change to the Real Exam Interface</button></aside></div>
<div class="ctl"><div class="wrap"><button class="btn line sm" id="prev" aria-label="Previous question">${icon('prev')}</button><button class="btn line sm" id="flag" aria-pressed="false">${icon('flag')}<span>Mark</span></button><button class="btn line sm pal-btn" id="all">${icon('grid')}<span class="sr">All questions</span></button><span class="grow"></span><button class="btn sm" id="next" style="min-width:112px">Next</button></div></div><div class="sr" id="say" role="status"></div>`;
  $('#prev').onclick = () => go(nextOpen(-1)); $('#next').onclick = () => run.i === run.qs.length - 1 ? finish() : go(nextOpen(1));
  $('#flag').onclick = () => { run.flag[run.i] = !run.flag[run.i]; keep(); paint(); };
  $('#all').onclick = () => { const d = dialog(`<h2>All questions</h2><div class="p"></div><button class="linkish" data-swap style="margin-top:14px">Change to the Real Exam Interface</button>`, { cls: 'sheet' }); $('[data-swap]', d).onclick = () => { d.close(); swap(); }; $('.p', d).innerHTML = palette(); $('.p', d).onclick = e => { const b = e.target.closest('[data-go]'); if (b) { d.close(); go(+b.dataset.go); } }; };
  $('#pal1').onclick = e => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); };
  $('#fin').onclick = finish; $('#quit').onclick = leave; $('#swap').onclick = swap;
  if (isOut(run.i)) { const j = run.left.findIndex(x => x > 0); if (j >= 0) run.i = j; }
  run.at = Date.now(); shared.every(beat); paint(); beat();
}
const swap = () => { spend(); screen('exam'); play(); };
async function leave() { if (run.kind === 'preview') { close(); return; } if (await ask('Leave this test?', 'Your answers are kept on this device, so you can continue later.', 'Leave', { no: 'Stay' })) { spend(); keep(); location.href = home(); } }
const nextOpen = step => { let j = run.i + step; while (run.clock === 'each' && j >= 0 && j < run.qs.length && isOut(j)) j += step; return Math.max(0, Math.min(run.qs.length - 1, j)); };
function go(j) { if (j < 0 || j >= run.qs.length) return; if (j !== run.i && isOut(j)) { toast('The time for this question is over.'); return; } spend(); run.i = j; keep(); paint(); scrollTo(0, 0); $('#q h2')?.focus({ preventScroll: true }); }
let lastSay = -1;
function beat() {
  spend();
  if (run.clock === 'none') return;
  const each = run.clock === 'each', t = each ? run.left[run.i] : run.total, full = each ? run.secs : run.all || run.secs * run.qs.length, s = Math.ceil(t), el = $('#clock');
  el.hidden = false; el.style.setProperty('--p', Math.max(0, t / full)); el.classList.toggle('low', each ? s <= 5 : s <= 60); el.classList.toggle('long', s > 99); el.textContent = s > 99 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : s;
  if (s === 5 && lastSay !== run.i && each) { lastSay = run.i; $('#say').textContent = '5 seconds left'; }
  if (t > 0) return;
  if (!each) return submit('Time is up. Your test has been submitted.');
  if (run.seenOut?.[run.i]) return; (run.seenOut ||= {})[run.i] = 1;
  if (run.left.every(x => x <= 0)) return submit('Time is up for every question. Your test has been submitted.');
  const j = run.left.findIndex((x, k) => k > run.i && x > 0), rest = run.left.findIndex(x => x > 0);
  if (j >= 0) go(j); else if (run.ans[rest] == null) go(rest); else { paint(); finish(); }
}
function palette() {
  const r = (i) => run.shown[i] ? (run.ans[i] === run.qs[i].a ? 'r' : 'w') : run.ans[i] != null ? 'ans' : isOut(i) ? 'out' : run.seen[i] ? 'seen' : '';
  const name = { r: 'right', w: 'wrong', ans: 'answered', out: 'time over', seen: 'not answered', '': 'not opened' };
  return `<div class="pal">${run.qs.map((_, i) => `<button type="button" data-go="${i}" class="${r(i)} ${i === run.i ? 'cur' : ''} ${run.flag[i] ? 'flag' : ''}" aria-label="Question ${i + 1}, ${name[r(i)]}${run.flag[i] ? ', marked' : ''}">${i + 1}</button>`).join('')}</div>
<p class="key">${run.clock === 'none' ? '<span><i style="background:var(--good)"></i>Right</span><span><i style="background:var(--bad)"></i>Wrong</span>' : '<span><i style="background:var(--blue)"></i>Answered</span>'}<span><i style="background:var(--haldi-s)"></i>Not answered</span><span><i></i>Not opened</span><span><i style="background:var(--red);border-radius:50%"></i>Marked</span>${run.clock === 'each' ? '<span><i style="border-style:dashed;background:var(--sunk)"></i>Time over</span>' : ''}</p>`;
}
function paint() {
  const i = run.i, q = run.qs[i], n = run.qs.length, shown = run.shown[i], out = isOut(i); run.seen[i] = true;
  $('#pos').innerHTML = `Question ${i + 1} of ${n}<span>, ${run.ans.filter(a => a != null).length} answered</span>`; $('#prog').style.width = `${(i + 1) / n * 100}%`;
  $('#q').innerHTML = `<h2 class="qno" tabindex="-1" style="font-size:1em;font-weight:500;font-stretch:100%;outline:0"><b>Question ${i + 1}</b>${q.topic && run.kind !== 'test' ? `<span>${esc(q.topic)}</span>` : ''}${out && !shown ? '<span class="badge bad">Time over</span>' : ''}</h2>
<div class="qtext" id="qt">${rich(q.q)}</div>${q.img ? `<img class="qimg" src="${esc(q.img)}" alt="Figure for question ${i + 1}">` : ''}
<div class="opts" role="radiogroup" aria-labelledby="qt">${q.o.map((o, j) => `<button type="button" role="radio" class="opt ${shown ? j === q.a ? 'right' : j === run.ans[i] ? 'wrong' : '' : ''}" aria-checked="${run.ans[i] === j}" data-o="${j}" ${shown || out ? 'disabled' : ''}><span class="k">${L[j]}</span><span>${rich(o)}</span><em>${shown ? j === q.a ? 'Correct answer' : j === run.ans[i] ? 'Your answer' : '' : ''}</em></button>`).join('')}</div>
${shown ? `<div class="why ${run.ans[i] === q.a ? '' : 'miss'}" role="status"><b>${run.ans[i] === q.a ? 'Right.' : `The answer is ${L[q.a]}.`}</b>${rich(q.x)}</div>` : run.ans[i] != null && !out ? '<button class="linkish" id="clr" style="margin-top:12px">Clear my answer</button>' : ''}`;
  $('#q .opts').onclick = e => { const b = e.target.closest('.opt'); if (b && !b.disabled) pick(+b.dataset.o); };
  $('#clr')?.addEventListener('click', () => { run.ans[i] = null; keep(); paint(); });
  $('#prev').disabled = i === 0; $('#next').textContent = i === n - 1 ? 'Finish' : 'Next'; $('#flag').setAttribute('aria-pressed', run.flag[i]); $('#flag').hidden = run.clock === 'none';
  $('#pal1').innerHTML = palette(); $('#clock').hidden = run.clock === 'none';
}
function reveal(j) { run.shown[run.i] = true; const q = run.qs[run.i]; if (run.kind !== 'preview') { store.recordAnswer({ key: q.key, correct: j === q.a, where: `${q.sec}|${q.grp}|${q.topic}` }); store.save(); } }
function pick(j) {
  if (run.shown[run.i] || isOut(run.i)) return;
  spend(); run.ans[run.i] = j;
  if (run.clock === 'none') reveal(j);
  keep(); paint(); $(`[data-o="${j}"]`)?.focus({ preventScroll: true });
}
addEventListener('keydown', e => {
  if (!$('#q') || !run || run.done || $('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase(), n = run.qs[run.i].o.length, j = /^[1-6]$/.test(k) ? k - 1 : /^[a-f]$/.test(k) ? L.toLowerCase().indexOf(k) : -1;
  if (j >= 0 && j < n) pick(j); else if (k === 'arrowright') { if (run.i < run.qs.length - 1) go(nextOpen(1)); } else if (k === 'arrowleft') { if (run.i > 0) go(nextOpen(-1)); } else if (k === 'm' && run.clock !== 'none') $('#flag').click();
});
addEventListener('pagehide', () => { if (run && !run.done && document.body.classList.contains('play')) { spend(); keep(); } });
addEventListener('beforeunload', e => { if (run && !run.done && run.clock !== 'none' && document.body.classList.contains('play') && run.ans.some(a => a != null) && run.kind === 'preview') e.preventDefault(); });

async function finish() {
  if ($('dialog[open]')) return;
  const left = run.ans.filter(a => a == null).length, fl = run.flag.filter(Boolean).length;
  if (run.clock === 'none' && !left) return submit();
  if (await ask('Finish the test?', `${left ? `${plural(left, 'question')} not answered. ` : 'Every question is answered. '}${fl ? `${plural(fl, 'question')} marked to check again. ` : ''}You will see your score and the explanations.`, 'Finish and see score', { no: 'Go back' }) && !run.done) submit();
}

// ---------- scoring ----------
export function score(r) {
  let right = 0, wrong = 0; r.qs.forEach((q, i) => { if (r.ans[i] == null) return; r.ans[i] === q.a ? right++ : wrong++; });
  const s = right * r.marks - wrong * r.neg;
  return { right, wrong, skip: r.qs.length - right - wrong, score: Math.round(s * 100) / 100, max: Math.round(r.qs.length * r.marks * 100) / 100, lost: Math.round(wrong * r.neg * 100) / 100, time: Math.round(r.used.reduce((a, b) => a + b, 0)) };
}
function submit(msg) {
  if (run.done) return; run.done = true; clearInterval(tick); $$('dialog[open]').forEach(d => d.close());
  const r = score(run), real = run.kind !== 'preview', before = store.streak(); let sent;
  if (real) {
    if (run.clock !== 'none') run.qs.forEach((q, i) => { if (run.ans[i] != null) store.recordAnswer({ key: q.key, correct: run.ans[i] === q.a, where: `${q.sec}|${q.grp}|${q.topic}` }); });
    if (r.right + r.wrong) { countScore(run, r); sent = saveScore(c, run, r); }
    if (r.right + r.wrong) store.addAttempt({ id: run.id, kind: run.kind, title: run.title, date: store.today(), ts: Date.now(), score: r.score, max: r.max, right: r.right, wrong: r.wrong, skip: r.skip, time: r.time }, run);
    if (['test', 'mix', 'daily'].includes(run.kind)) store.addSkips(run.qs.filter((q, i) => run.ans[i] == null).map(q => ({ key: q.key, where: `${q.sec}|${q.grp}|${q.topic}` })));
    if (run.kind === 'daily') store.state().daily[run.day || store.today()] = { right: r.right, total: run.qs.length };
    store.setRun(null); store.save();
  }
  result(r, msg, before);
  if (sent) { const p = document.createElement('p'); p.className = 'mute small'; p.id = 'sent'; p.setAttribute('role', 'status'); p.textContent = 'Saving your score with your name…'; $('.result').after(p); sent.then(ok => { p.textContent = ok ? 'Your score is saved with your name.' : 'Your score is kept on this device. It is sent with your name the next time you open this website with internet.'; }); }
}
// "past" is the entry of an attempt from before, when it is opened again for a look
function result(r, msg, before, past) {
  document.body.classList.remove('play'); document.documentElement.classList.remove('hall'); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); scrollTo(0, 0);
  const real = run.ui === 'exam' && X, guess = real && run.clock !== 'none' ? X.analysis(run) : null, flagged = run.flag.filter(Boolean).length;
  const acc = r.right + r.wrong ? Math.round(r.right / (r.right + r.wrong) * 100) : 0, n = run.qs.length, now = store.streak(), tp = {};
  run.qs.forEach((q, i) => { const t = tp[q.topic || 'General'] ||= { n: 0, r: 0, w: 0 }; t.n++; if (run.ans[i] != null) run.ans[i] === q.a ? t.r++ : t.w++; });
  const prev = run.id && !past ? store.state().attempts.filter(a => a.id === run.id).slice(-2) : [], diff = prev.length === 2 ? Math.round((prev[1].score - prev[0].score) * 100) / 100 : null;
  const line = past ? '' : !before.doneToday && now.doneToday ? `Today counts. Your streak is ${plural(now.now, 'day')}.` : !now.doneToday && run.kind !== 'preview' ? `${plural(store.COUNT_FOR_STREAK - now.today, 'more question')} today to keep your streak.` : '';
  const parts = partOf(run), names = [...new Set(parts)], changed = past && (past.right !== r.right || past.wrong !== r.wrong || past.skip !== r.skip);
  const slow = run.clock !== 'none' ? run.used.map((u, i) => [u, i]).sort((a, b) => b[0] - a[0]).slice(0, 1)[0] : null;
  main.innerHTML = `<div class="wrap" style="padding-top:26px"><h1 style="font-size:calc(clamp(26px,6vw,36px)*var(--step));margin-bottom:${past ? 8 : 16}px">${esc(run.title)}: ${past ? 'review' : 'result'}</h1>${past ? `<p class="mute" style="margin-bottom:16px">Attempted on ${fmtDate(past.date)} at ${clockTime(past.ts)}. <a href="practice.html?view=attempted">All attempted tests</a></p>${changed ? `<p class="note-in">Some questions were corrected, removed or locked after this attempt. Your result then was ${num(past.score)} of ${num(past.max)}.</p>` : ''}` : ''}${msg ? `<p><b>${esc(msg)}</b></p>` : ''}${run.id && set.t?.course && !past ? `<div style="margin-bottom:20px">${E.outcome(set.t, r, tp)}</div>` : ''}
<section class="result"><div><div class="score">${num(r.score)}<small>of ${num(r.max)}</small></div><p>${r.lost ? `${num(r.right * run.marks)} earned, ${num(r.lost)} lost to negative marking` : `${acc}% of your answers were right`}</p></div>
<div><div class="mix" role="img" aria-label="${r.right} right, ${r.wrong} wrong, ${r.skip} skipped"><i class="c" style="width:${r.right / n * 100}%"></i><i class="w" style="width:${r.wrong / n * 100}%"></i></div><div class="mixkey"><span><i style="background:#39b98a"></i>${r.right} right</span><span><i style="background:#ff7a68"></i>${r.wrong} wrong</span><span><i style="background:#8c8ab8"></i>${r.skip} skipped</span></div>
<p style="margin-top:12px">Accuracy ${acc}%. Time ${mins(r.time)}${slow && slow[0] > 1 ? `, longest on question ${slow[1] + 1} (${mins(Math.round(slow[0]))})` : ''}.${diff != null ? ` ${diff > 0 ? `${num(diff)} more than` : diff < 0 ? `${num(-diff)} less than` : 'Same as'} your last attempt.` : ''} ${line}</p></div></section>
<div class="row" style="margin:20px 0 34px">${r.wrong && run.kind !== 'preview' ? `<button class="btn" data-redo="wrong">Retry the ${plural(r.wrong, 'wrong answer')} now</button>` : ''}${r.skip && run.kind !== 'preview' ? `<button class="btn${r.wrong ? ' line' : ''}" data-redo="skip">Try the ${plural(r.skip, 'skipped question')} now</button>` : ''}${run.kind === 'preview' ? '<button class="btn" id="cl">Close preview</button>' : past ? (set.t ? `<a class="btn line" href="${url('test.html', { id: run.id })}">Take it again</a>` : '') : run.kind === 'test' ? '<button class="btn line" id="re">Take it again</button>' : '<a class="btn line" href="practice.html">More practice</a>'}${run.kind === 'preview' || past ? '' : `<button class="btn line" id="sh">${icon('share')}Share</button>`}</div>
${[partBars(run), guess?.html].filter(Boolean).map(h => `<section style="margin-bottom:34px;max-width:820px">${h}</section>`).join('')}
<div class="row between"><h2 id="ans">Answers and explanations</h2><fieldset class="seg"><legend class="sr">Show</legend>${[['', 'All'], ['wrong', `Wrong ${r.wrong}`], ['skip', `Skipped ${r.skip}`], ['right', `Right ${r.right}`], ...(flagged ? [['mark', `Marked ${flagged}`]] : [])].map(([v, t]) => `<label><input type="radio" name="f" value="${v}" ${v === '' ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset></div>
${n > 10 ? `<div class="find">${names.length > 1 ? `<label class="field"><span>${names.length < 12 ? 'Section' : 'Topic'}</span><select id="part"><option value="">All</option>${names.map(x => `<option>${esc(x)}</option>`).join('')}</select></label>` : ''}<details><summary>Go to a question</summary><div class="pal">${run.qs.map((q, i) => { const k = run.ans[i] == null ? '' : run.ans[i] === q.a ? 'r' : 'w'; return `<button type="button" data-see="${i}" class="${k}" aria-label="Question ${i + 1}, ${{ r: 'right', w: 'wrong', '': 'skipped' }[k]}">${i + 1}</button>`; }).join('')}</div></details></div>` : ''}
<div id="rev">${run.qs.map((q, i) => reviewCard(c, q, i, run.ans[i], (run.used[i] >= 1 ? `<span>${mins(Math.round(run.used[i]))}</span>` : '') + (run.conf?.[i] && X ? `<span>${X.HOW[run.conf[i]]}</span>` : ''))).join('')}</div><p class="empty" id="none" hidden>No questions in this group.</p></div>`;
  const show = f => { let k = 0; $$('.rev').forEach((a, i) => { a.hidden = !f(a, i); k += !a.hidden; }); $('#none').hidden = !!k; };
  const sift = () => { const v = $('[name=f]:checked')?.value || '', p = $('#part')?.value; show((a, i) => (!v || (v === 'mark' ? run.flag[i] : a.dataset.res === v)) && (!p || parts[i] === p)); };
  $$('[name=f]').forEach(x => x.onchange = sift); if ($('#part')) $('#part').onchange = sift;
  $$('[data-list]').forEach(b => b.onclick = () => { const l = guess.lists[b.dataset.list]; $$('[name=f]').forEach(x => x.checked = false); if ($('#part')) $('#part').value = ''; show((a, i) => l.includes(i)); $('#ans').scrollIntoView(); });
  $$('[data-see]').forEach(b => b.onclick = () => { const a = $$('.rev')[b.dataset.see]; if (a.hidden) { $('[name=f][value=""]').checked = true; if ($('#part')) $('#part').value = ''; sift(); } a.tabIndex = -1; a.focus({ preventScroll: true }); a.scrollIntoView(); });
  $('#re')?.addEventListener('click', () => { setup(); scrollTo(0, 0); }); $('#cl')?.addEventListener('click', () => close());
  $('#sh')?.addEventListener('click', () => share(run.title, `I scored ${num(r.score)} of ${num(r.max)} in “${run.title}”. Try it free:`, run.kind === 'test' ? location.href : new URL('index.html', location.href).href));
  const redo = { wrong: ['Wrong answers', (q, i) => run.ans[i] != null && run.ans[i] !== q.a], skip: ['Skipped questions', (q, i) => run.ans[i] == null] };
  $$('[data-redo]').forEach(b => b.onclick = () => { const kind = b.dataset.redo, [part, f] = redo[kind], qs = run.qs.filter(f), t = run.title.replace(/^(Wrong answers|Skipped questions): /, ''); set = { ...set, id: '', kind, full: false, part, title: `${part}: ${t}`, neg: 0, marks: 1 }; begin({ clock: 'none', secs: 45, qs }); run.href = `test.html?mode=${kind}`; keep(); });
}

catalog().then(async x => { c = x; set = await prepare(); if (set) { document.title = `${set.title} | ${c.site.name}`; setup(); } }).catch(e => { console.warn(e); main.innerHTML = '<div class="wrap" id="er" style="padding-top:26px"></div>'; failed($('#er')); });
