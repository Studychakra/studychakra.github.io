// The "Real Exam Interface": the same test on a screen laid out like a computer-based exam.
// A visitor chooses it on the start page of a test and can change the screen at any time.
// test.js finds the questions, runs the clock and works out the score for both screens; this file only draws.
import { $, $$, esc, rich, icon, plural, num, negLabel, dialog, toast, mins } from './core.js';

const L = 'ABCDEF', root = document.documentElement;
const STATES = [['a', 'Answered'], ['n', 'Not Answered'], ['x', 'Not Visited'], ['m', 'Marked for Review'], ['am', 'Answered & Marked for Review (will also be evaluated)']];
const PSTATES = [['a', 'Right'], ['n', 'Wrong'], ['m', 'Answer seen'], ['x', 'Not tried']];
export const HOW = { s: 'Sure', h: '50-50', g: 'Guess' };
let T, run, sel = null;   // sel: the option chosen on the open question. It counts only after a Save button is pressed

// Name on the screen, text size and seat number: kept in this browser only
let mine; try { mine = JSON.parse(localStorage.getItem('sc.exam')) || {}; } catch { mine = {}; }
const keepMine = o => { Object.assign(mine, o); try { localStorage.setItem('sc.exam', JSON.stringify(mine)); } catch { /* blocked */ } };
if (!mine.seat) keepMine({ seat: String(Math.floor(1e12 + Math.random() * 8.9e12)) });

const uniq = a => [...new Set(a)];
const clockText = s => { s = Math.max(0, Math.ceil(s)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const shape = (k, t) => `<span class="sh ${k}">${t}</span>`;

// Section tabs: the topics of a paper, or the part before ":" when a paper has many small topics
export function sections(qs, full) {
  let s = qs.map(q => q.topic || 'General'); if (uniq(s).length > 6) s = s.map(x => x.split(': ')[0]);
  const n = uniq(s).length, runs = s.filter((x, i) => !i || s[i - 1] !== x).length;
  return n > 1 && qs.length / n >= 5 && (full || runs === n) ? s : null;
}

// ---------- the frame ----------
const bar = (title, live) => `<header class="ex-top"><button type="button" id="ex-quit" aria-label="${live ? 'Leave the test' : 'Go back'}">${icon('prev')}</button><h1>${esc(title)}</h1>
<div class="ex-size" role="group" aria-label="Text size"><button type="button" id="smaller" aria-label="Smaller text">A−</button><output id="zoom"></output><button type="button" id="larger" aria-label="Larger text">A+</button></div>
<button type="button" id="full">Full screen</button>${live ? '<button type="button" id="swap1" class="big">Standard screen</button><button type="button" id="help" aria-label="Instructions"><span class="ic" aria-hidden="true">i</span><span class="long">Instructions</span></button>' : ''}</header>`;
function zoom(step) {
  const z = Math.min(2.4, Math.max(.7, Math.round(((mine.zoom || 1) + step) * 10) / 10)); if (step) keepMine({ zoom: z });
  $('#exam').style.setProperty('--z', z); $('#zoom').textContent = Math.round(z * 100) + '%'; $('#smaller').disabled = z <= .7; $('#larger').disabled = z >= 2.4;
}
const fit = () => { const f = $('#full'); if (f) { f.hidden = !document.fullscreenEnabled; f.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; } };
document.addEventListener('fullscreenchange', fit);
function frame(html, leave) {
  root.classList.add('hall'); document.body.classList.add('play'); T.main.innerHTML = `<div class="ex" id="exam">${html}<div class="ex-strip">${esc(T.c.site.name || 'Study Chakra')} practice test</div></div>`;
  $('#ex-quit').onclick = leave; $('#smaller').onclick = () => zoom(-.1); $('#larger').onclick = () => zoom(.1); zoom(0); fit();
  $('#full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen().catch(() => { });
}
// A box over the screen. Gives back the value of the button that was pressed, or '' when it was closed.
const box = (title, html, buttons) => new Promise(ok => {
  const d = dialog(`<h2>${esc(title)}</h2><div class="ex-in">${html}</div><div class="act">${buttons.map(([v, t], i) => `<button type="button" data-v="${v}" ${i ? '' : 'class="go" data-yes'}>${t}</button>`).join('')}</div>`, { cls: 'ex-dlg', onclose: v => ok(v) });
  $$('[data-v]', d).forEach(b => b.onclick = () => d.close(b.dataset.v));
});

function rules(clock) {
  const first = { each: 'The clock at the top right shows the time left for the open question. When it reaches zero, the option you have chosen is saved and the next question opens. You can go back to a question while it has time left.', total: 'The clock at the top right shows the time left for the whole test. When it reaches zero, the test ends by itself.', none: 'This test has no clock. Choose an option to see the answer and the explanation at once.' }[clock];
  const list = clock === 'none' ? PSTATES : STATES, how = clock === 'none' ? ['Show answer opens the explanation without trying the question. It is then counted as not answered.', 'Tap a question number or another section to open it.', 'After the last question, press Finish to see your score.'] : ['To answer, choose one option, then press Save &amp; Next. An option is not counted until you press Save &amp; Next or Mark for Review &amp; Next.', 'Pressing a question number or another section opens it without saving the option chosen on the open question.', 'Clear Response removes your answer. To change an answer, choose another option and press Save &amp; Next.', 'An answered question that is marked for review is also counted.', 'After the last question of a section, Save &amp; Next opens the next section. You can move between sections at any time.', 'Press Submit in the question list to end the test.'];
  return `<p>${first}</p><p>The question list shows the state of each question:</p><ul class="legend">${list.map(([k, t], i) => `<li>${shape(k, i + 1)}<span>${esc(t)}</span></li>`).join('')}</ul><ol>${[...how, 'On a keyboard, keys 1 to 6 choose an option. A− and A+ change the text size.'].map(t => `<li>${t}</li>`).join('')}</ol>`;
}

// ---------- instructions and declaration, before the test ----------
export function before(t, o) {
  T = t; const s = t.set, n = s.qs.length, by = sections(s.qs, s.full), names = by ? uniq(by) : [s.part], wrong = s.neg ? esc(negLabel(s)) : '0', timed = o.clock !== 'none';
  const rows = names.map(x => [esc(x), by ? by.filter(y => y === x).length : n]), row = ([x, k], total) => `<tr><td>${x}</td><td>${k}</td><td>${num(k * s.marks)}</td><td>${total ? '' : `+${num(s.marks)}`}</td><td>${total ? '' : wrong}</td></tr>`;
  const time = o.clock === 'each' ? `Time: ${o.secs} seconds for each question.` : o.clock === 'total' ? `Time: ${mins(o.all || o.secs * n)} for the whole test.` : 'No clock. The answer is shown after each question.';
  function general() {
    frame(`${bar(s.title)}<div class="ex-page"><h2>General instructions</h2>${rules(o.clock)}<div class="act"><button type="button" id="back">Previous</button><button type="button" class="go" id="nextp">Next</button></div></div>`, T.setup);
    $('#back').onclick = T.setup; $('#nextp').onclick = paper; $('#nextp').focus({ preventScroll: true });
  }
  function paper() {
    const back = s.full ? general : T.setup;
    frame(`${bar(s.title)}<div class="ex-page"><h2>${esc(s.title)}</h2>
<div class="tw"><table><thead><tr><th>Section</th><th>Questions</th><th>Marks</th><th>Right</th><th>Wrong</th></tr></thead><tbody>${rows.map(r => row(r)).join('')}${rows.length > 1 ? row(['Total', n], true) : ''}</tbody></table></div><p>${time}</p>
<label class="name">Candidate name <input id="who" maxlength="40" autocomplete="name" value="${esc(mine.name || '')}"><small>Optional. It stays on this device.</small></label>
${timed ? `<label class="tick"><input type="checkbox" id="ask-sure" ${mine.sure ? 'checked' : ''}><span>Ask how sure I am of each answer (Sure, 50-50 or Guess)</span></label>` : ''}
${s.full ? '<label class="tick"><input type="checkbox" id="agree"><span>I have read and understood the instructions.</span></label>' : ''}
<div class="act"><button type="button" id="back">Previous</button><button type="button" class="go" id="ready" ${s.full ? 'disabled' : ''}>I am ready to begin</button></div>${s.full ? '' : `<h3>Instructions</h3>${rules(o.clock)}`}</div>`, back);
    $('#back').onclick = back; $('#agree')?.addEventListener('change', e => { $('#ready').disabled = !e.target.checked; });
    $('#ready').onclick = () => {
      keepMine({ name: $('#who').value.trim(), ...(timed ? { sure: $('#ask-sure').checked } : {}) }); const at = by && new Map(s.qs.map((q, i) => [q.key, by[i]]));
      T.begin(o, r => { r.sure = timed && mine.sure; if (by) { r.names = names; r.sn = r.qs.map(q => at.get(q.key)); } });
    };
  }
  s.full ? general() : paper();
}

// ---------- the test ----------
const practice = () => run.clock === 'none';
const sec = i => run.sn ? run.sn[i] : run.part;
const inside = name => run.qs.map((_, i) => i).filter(i => name == null || sec(i) === name);
const status = i => practice() ? run.shown[i] ? run.ans[i] == null ? 'm' : run.ans[i] === run.qs[i].a ? 'a' : 'n' : 'x' : run.ans[i] != null ? run.flag[i] ? 'am' : 'a' : run.flag[i] ? 'm' : run.seen[i] ? 'n' : 'x';
const tally = (list, k) => list.filter(i => status(i) === k).length;
function step(d) { const o = run.names.flatMap(inside); let k = o.indexOf(run.i) + d; while (o[k] != null && T.isOut(o[k])) k += d; return o[k] ?? -1; }

export function play(t) {
  T = t; run = t.run; run.part ||= 'Questions'; run.conf ||= {}; run.hist ||= {}; run.last ||= {}; run.ui = 'exam';
  if (!run.names) { run.sn = sections(run.qs, run.full); run.names = run.sn ? uniq(run.sn) : [run.part]; }
  const p = practice(), marks = `Marks: +${num(run.marks)}, ${run.neg ? esc(negLabel(run)) : '0'}`;
  frame(`${bar(run.title, true)}<div class="ex-body" id="halves"><div class="ex-left">
<div class="ex-tabs" id="papers"><div class="tab on"><button type="button" aria-current="true">${esc(run.title)}</button><button type="button" class="ic" data-count="" aria-label="Count for this test">i</button></div></div>
<div class="ex-row"><span class="lab">Sections</span><span id="ex-clock" role="timer"></span></div>
<div class="ex-tabs ${run.names.length < 2 ? 'one' : run.names.length > 8 ? 'many' : ''}" id="sections"></div>
<div class="ex-row type"><span>Question Type: MCQ</span><span>${marks}</span></div>
<h2 id="ex-no" tabindex="-1"></h2><button type="button" id="open" aria-label="Question list" aria-expanded="false">☰</button>
<div id="paper"></div>
<div class="ex-foot">${p ? '<button type="button" id="ex-prev">Previous</button><button type="button" id="see">Show answer</button><span class="gap"></span><button type="button" class="go" id="save">Next</button>' : '<button type="button" id="mark">Mark for Review &amp; Next</button><button type="button" id="clear">Clear Response</button><span class="gap"></span><button type="button" class="go" id="save">Save &amp; Next</button>'}</div>
<button type="button" id="fold" aria-label="Hide or show the question list">›</button></div>
<div id="shade"></div>
<aside id="side" aria-label="Question list"><div id="side-top"><span>Question list</span><button type="button" id="shut" aria-label="Close the list">×</button></div>
<div class="who"><svg viewBox="0 0 90 100" aria-hidden="true"><path d="M8 100c2-20 14-27 27-30l10 12 10-12c13 3 25 10 27 30z" fill="#4c6b85"/><path d="M45 82l-6-8 6-4 6 4zM45 82l-4 18h8z" fill="#dfe8ef"/><ellipse cx="45" cy="42" rx="19" ry="25" fill="#c3d1dc"/><path d="M24 44C18 14 34 6 48 8c18 0 24 16 18 36-3-10-8-15-14-17-8 5-18 5-24 4-2 4-3 8-4 13z" fill="#2c4358"/></svg><b>${esc(mine.name || 'Candidate')}</b></div>
<div id="states"></div><h2 id="where"></h2><h3>Choose a Question</h3><div id="nums"></div><div id="send"><button type="button" class="go" id="submit">${p ? 'Finish' : 'Submit'}</button><button type="button" id="swap2">Standard screen</button></div></aside></div><div class="sr" id="ex-say" role="status"></div>`, T.leave);
  if (!p) $('#paper').style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="230" height="170"><text x="115" y="95" text-anchor="middle" transform="rotate(-42 115 85)" font-family="Arial" font-weight="700" font-size="19" fill="#ececec">${mine.seat}</text></svg>`)}")`;
  $('#save').onclick = () => p ? forward() : save(false); $('#submit').onclick = finish; $('#help').onclick = () => box('Instructions', rules(run.clock), [['', 'Close']]);
  if (p) { $('#ex-prev').onclick = () => go(step(-1)); $('#see').onclick = () => { T.spend(); run.shown[run.i] = true; T.keep(); paint(); }; }
  else { $('#mark').onclick = () => save(true); $('#clear').onclick = clear; }
  for (const b of ['#swap1', '#swap2']) $(b).onclick = () => { if (sel != null && !p) commit(); T.keep(); T.standard(); };
  $('#open').onclick = () => panel(!$('#exam').classList.contains('show')); $('#shut').onclick = $('#shade').onclick = () => panel(false);
  $('#fold').onclick = () => { $('#fold').textContent = $('#halves').classList.toggle('wide') ? '‹' : '›'; };
  $('#exam').onclick = e => {
    const n = e.target.closest('[data-go]'), s = e.target.closest('[data-sec]'), k = e.target.closest('[data-count]'), o = e.target.closest('button[data-o]'), h = e.target.closest('[data-how]');
    if (n) go(+n.dataset.go); else if (o) choose(+o.dataset.o); else if (k) box(k.dataset.count || run.title, summary(k.dataset.count ? [k.dataset.count] : run.names), [['', 'Close']]);
    else if (s) { const l = inside(s.dataset.sec), at = run.last[s.dataset.sec]; go(at != null && !T.isOut(at) ? at : l.find(i => !T.isOut(i)) ?? l[0]); }
    else if (h) { run.conf[run.i] = h.dataset.how; $$('[data-how]').forEach(b => b.setAttribute('aria-pressed', b === h)); T.keep(); }
  };
  $('#paper').onchange = e => { if (e.target.matches('input[data-o]')) choose(+e.target.dataset.o); };
  if (T.isOut(run.i)) { const j = run.left.findIndex(x => x > 0); if (j >= 0) run.i = j; }
  sel = run.ans[run.i]; run.at = Date.now(); T.every(beat); paint(); beat();
}
const panel = on => { $('#exam').classList.toggle('show', on); $('#open').setAttribute('aria-expanded', on); (on ? $('#shut') : $('#open')).focus({ preventScroll: true }); };
function go(j) {
  if (j < 0 || j >= run.qs.length) return; if (j !== run.i && T.isOut(j)) return toast('The time for this question is over.');
  T.spend(); run.i = j; sel = run.ans[j]; $('#exam').classList.remove('show'); $('#open').setAttribute('aria-expanded', false); T.keep(); paint(); $('#paper').scrollTop = 0; $('#ex-no').focus({ preventScroll: true });
}
function choose(j) {
  const i = run.i; if (run.shown[i] || T.isOut(i) || j >= run.qs[i].o.length) return;
  if (practice()) { T.answer(j); paint(); $('#save').focus({ preventScroll: true }); $('.verdict')?.scrollIntoView({ block: 'nearest' }); return; }
  sel = j; $$('#paper .choice').forEach((x, k) => { x.classList.toggle('on', k === j); $('input', x).checked = k === j; });
}
function commit() { const i = run.i, was = run.ans[i]; if (sel == null || was === sel) return; if (was != null) (run.hist[i] ||= []).push(was); run.ans[i] = sel; }
function save(mark) { T.spend(); if (!T.isOut(run.i)) { commit(); run.flag[run.i] = mark; } T.keep(); forward(); }
function clear() { const i = run.i; if (T.isOut(i)) return; if (run.ans[i] != null) (run.hist[i] ||= []).push(run.ans[i]); run.ans[i] = null; run.flag[i] = false; sel = null; T.keep(); paint(); }
async function forward() {
  const j = step(1); if (j >= 0) return go(j); paint();
  if (practice() || run.ans.every((a, i) => a != null || T.isOut(i))) return finish();
  const v = await box('The last question', '<p>You have reached the last question of the test. Do you want to go to the first question again?</p>', [['first', 'Yes'], ['', 'No'], ['end', 'Submit the test']]);
  if (run.done) return; if (v === 'first') go(run.names.flatMap(inside).find(i => !T.isOut(i)) ?? -1); else if (v === 'end') finish();
}
function summary(names) {
  const head = ['Section', 'Questions', 'Answered', 'Not Answered', 'Marked for Review', 'Answered & Marked', 'Not Visited'], phone = innerWidth < 600, few = !phone || names.length < 4;
  const row = (n, l) => [n, l.length, ...['a', 'n', 'm', 'am', 'x'].map(k => tally(l, k))], rows = few ? names.map(n => row(n, inside(n))) : [];
  if (names.length > 1) rows.push(row(few ? 'Total' : 'All sections', inside())); const all = [head, ...rows], M = phone ? head.map((_, c) => all.map(r => r[c])) : all;   // a section is a column on a phone
  return `<div class="tw"><table>${M.map((r, i) => `<tr>${r.map((x, j) => i && (j || !phone) ? `<td>${esc(x)}</td>` : `<th>${esc(x)}</th>`).join('')}</tr>`).join('')}</table></div>`;
}
async function finish() {
  if ($('dialog[open]')) return; $('#exam').classList.remove('show'); const left = run.ans.filter(a => a == null).length;
  if (practice() && !left) return T.submit();
  const open = !practice() && sel != null && sel !== run.ans[run.i] && !T.isOut(run.i) ? '<p><b>The option chosen on the open question is not saved yet.</b></p>' : '', time = run.clock === 'total' ? `Time left: ${clockText(run.total)}. ` : '';
  const v = practice() ? await box('Finish the test?', `<p>${plural(left, 'question')} not answered. You will see your score and the explanations.</p>`, [['y', 'Yes'], ['', 'No']])
    : await box('Exam summary', `${summary(run.names)}${open}<p>${time}Are you sure you want to submit the test for marking? You cannot change the answers after that.</p>`, [['y', 'Yes'], ['', 'No']]);
  if (v === 'y' && !run.done) T.submit();
}

let said = -1;
function beat() {
  const el = $('#ex-clock'); if (!el || run.done) return; T.spend(); if (practice()) return;
  const each = run.clock === 'each', t = each ? run.left[run.i] : run.total;
  el.textContent = `${each ? 'This question' : 'Time Left'} : ${clockText(t)}`; el.classList.toggle('low', each ? t <= 5 : t < ((run.all || run.secs * run.qs.length) > 1200 ? 300 : 60));
  if (each && t > 0 && t <= 5 && said !== run.i) { said = run.i; $('#ex-say').textContent = '5 seconds left'; }
  if (t > 0) return; if (!each) return T.submit('Time is up. Your test has been submitted.');
  if (run.seenOut?.[run.i]) return; (run.seenOut ||= {})[run.i] = 1; commit(); T.keep();
  if (run.left.every(x => x <= 0)) return T.submit('Time is up for every question. Your test has been submitted.');
  const j = step(1), rest = run.left.findIndex(x => x > 0);
  if (j >= 0) go(j); else if (run.ans[rest] == null) go(rest); else { paint(); finish(); }
}

function paint() {
  const i = run.i, q = run.qs[i], p = practice(), shown = run.shown[i], out = T.isOut(i), now = sec(i), here = inside(now), a = run.ans[i]; run.seen[i] = true; run.last[now] = i;
  $('#ex-no').innerHTML = `<span class="long">Question No. </span><span class="brief">Q. No. </span>${here.indexOf(i) + 1}<span class="of"> of ${here.length}</span>`;
  const option = (o, j) => { const b = `<b>${L[j]}.</b><span>${rich(o)}</span>`; return p ? `<button type="button" class="choice ${shown ? j === q.a ? 'right' : j === a ? 'wrong' : '' : ''}" data-o="${j}" ${shown ? 'disabled' : ''}>${b}${shown && j === q.a ? `<em>${j === a ? 'Your answer, correct' : 'Correct answer'}</em>` : shown && j === a ? '<em>Your answer</em>' : ''}</button>` : `<label class="choice ${sel === j ? 'on' : ''}"><input type="radio" name="o" data-o="${j}" ${sel === j ? 'checked' : ''} ${out ? 'disabled' : ''}>${b}</label>`; };
  $('#paper').innerHTML = `${q.topic && run.kind !== 'test' ? `<p class="chname">${esc(q.topic)}</p>` : ''}${out ? '<p class="verdict no" style="margin:0 0 .7em">The time for this question is over.</p>' : ''}<div class="stem" id="stem">${rich(q.q)}</div>${q.img ? `<img class="qimg" src="${esc(q.img)}" alt="Figure for this question">` : ''}
<div role="${p ? 'group' : 'radiogroup'}" aria-labelledby="stem">${q.o.map(option).join('')}</div>
${run.sure && !p ? `<div class="sure"><span>How sure are you?</span>${Object.entries(HOW).map(([k, t]) => `<button type="button" data-how="${k}" aria-pressed="${run.conf[i] === k}">${t}</button>`).join('')}</div>` : ''}
${shown ? `<p class="verdict ${a == null ? '' : a === q.a ? 'yes' : 'no'}" role="status">${a == null ? `Answer: ${L[q.a]}` : a === q.a ? `Right. Answer: ${L[q.a]}` : `Wrong. Answer: ${L[q.a]}`}</p>${q.x ? `<div class="why"><b>Explanation</b>${rich(q.x)}</div>` : ''}` : ''}`;
  if (p) { const all = inside(); $('#ex-clock').innerHTML = `<span class="yes" aria-label="${tally(all, 'a')} right">✓ ${tally(all, 'a')}</span><span class="no" aria-label="${tally(all, 'n')} wrong">✗ ${tally(all, 'n')}</span>`; $('#ex-prev').disabled = step(-1) < 0; $('#see').disabled = shown; $('#save').textContent = step(1) < 0 ? 'Finish' : 'Next'; }
  else $('#mark').disabled = $('#clear').disabled = out;
  $('#sections').innerHTML = run.names.map(n => `<div class="tab ${n === now ? 'on' : ''}"><button type="button" data-sec="${esc(n)}" ${n === now ? 'aria-current="true"' : ''}>${esc(n)}</button><button type="button" class="ic" data-count="${esc(n)}" aria-label="Count for ${esc(n)}">i</button></div>`).join('');
  const strip = $('#sections'), tab = $('.on', strip); if (tab) strip.scrollLeft = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
  const S = p ? PSTATES : STATES; $('#states').innerHTML = S.map(([k, t]) => `<div>${shape(k, tally(here, k))}<span>${esc(t)}</span></div>`).join('') + (run.clock === 'each' ? '<p>A pale number: its time is over.</p>' : ''); $('#where').textContent = now;
  $('#nums').innerHTML = here.map((x, n) => { const k = status(x), o = T.isOut(x); return `<button type="button" data-go="${x}" ${x === i ? 'aria-current="true"' : ''} aria-label="Question ${n + 1}, ${esc(S.find(y => y[0] === k)[1])}${o ? ', time over' : ''}">${shape(k + (o ? ' out' : ''), n + 1)}</button>`; }).join('');
  const box = $('#nums'), cur = $('[aria-current]', box), d = cur.getBoundingClientRect().top - box.getBoundingClientRect().top; if (d < 0 || d > box.clientHeight - 50) box.scrollTop += d - box.clientHeight / 2;
}
addEventListener('keydown', e => {
  if (!$('#paper') || !run || run.done || $('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase(), j = /^[1-6]$/.test(k) ? k - 1 : /^[a-f]$/.test(k) ? L.toLowerCase().indexOf(k) : -1;
  if (k === 'escape' && $('#exam').classList.contains('show')) panel(false); else if (j >= 0) choose(j);
  else if (practice() && k === 'arrowright') $('#save').click(); else if (practice() && k === 'arrowleft') $('#ex-prev').click();
});

// ---------- guess analysis for the result page ----------
// Sorts the answers into kinds of mistakes: from what the candidate said about each answer, or else from time and changes
export function analysis(r) {
  const out = {}, put = (k, i) => (out[k] ||= []).push(i), sure = r.qs.some((_, i) => r.ans[i] != null && r.conf?.[i]);
  r.qs.forEach((q, i) => {
    const a = r.ans[i]; if (a == null) return; const ok = a === q.a ? 1 : 0, t = r.used[i], was = (r.hist?.[i] || []).filter(x => x !== a);
    put(sure ? (r.conf[i] || 'no') + ok : (t < r.secs * .35 ? 'fast' : t > r.secs * 1.5 || r.clock === 'each' && t > r.secs * .85 ? 'slow' : 'even') + ok, i);
    if (!ok && was.includes(q.a)) put('lost', i); if (ok && was.length) put('gain', i);
  });
  const rows = (sure ? [['s0', 'Sure, but wrong', 'A wrong idea of the concept. Study these first.', 1], ['h0', '50-50, wrong', 'Half known. Revise these next.'], ['g0', 'Guess, wrong', 'Marks lost by guessing.'], ['g1', 'Guess, but right', 'Luck. Revise these too.'], ['h1', '50-50, right', 'Half known. Read the explanation once.'], ['s1', 'Sure and right', 'Strong.'], ['no0', 'Wrong, not marked', 'You did not say how sure you were.'], ['no1', 'Right, not marked', 'You did not say how sure you were.']]
    : [['slow0', 'Slow and wrong', 'Probably a concept or calculation problem. Study these first.', 1], ['even0', 'Normal time, wrong', 'Check the concept.'], ['fast0', 'Quick and wrong', 'Probably a guess, or read in a hurry.'], ['slow1', 'Slow but right', 'You know it. Practise for speed.'], ['even1', 'Normal time, right', 'Good.'], ['fast1', 'Quick and right', 'Strong, or a lucky guess.']])
    .concat([['lost', 'Changed from right to wrong', 'You had chosen the right answer before.'], ['gain', 'Changed to the right answer', 'Checking again helped.']]).filter(x => out[x[0]]);
  if (!rows.length) return null;
  const marks = l => { const ok = l.filter(i => r.ans[i] === r.qs[i].a).length; return ok * r.marks - (l.length - ok) * r.neg; }, g = [...(out.g0 || []), ...(out.g1 || [])], v = marks(g);
  const end = !sure ? 'This is an estimate from the time you spent and the answers you changed. For an exact report, tick “Ask how sure I am” before you begin.' : g.length ? `You guessed ${plural(g.length, 'question')}: ${(out.g1 || []).length} right and ${(out.g0 || []).length} wrong. ${v > 0 ? `Guessing gained ${num(v)} marks.` : v < 0 ? `Guessing cost ${num(-v)} marks.` : 'It made no difference to your score.'}` : '';
  return { lists: out, html: `<h2 style="margin-bottom:12px">Guess analysis</h2><div class="tw"><table class="tb slim"><thead><tr><th>Kind of answer</th><th>Questions</th><th>Marks</th><th><span class="sr">Show</span></th></tr></thead><tbody>${rows.map(([k, n, t, first]) => `<tr ${first ? 'class="first"' : ''}><th>${n}<small>${t}</small></th><td>${out[k].length}</td><td>${num(marks(out[k]))}</td><td><button type="button" class="btn line sm" data-list="${k}" aria-label="Show: ${n}">Show</button></td></tr>`).join('')}</tbody></table></div>${end ? `<p class="mute">${end}</p>` : ''}` };
}
export function marksTable(r) {
  const by = {}; r.qs.forEach((q, i) => { const t = by[q.topic || 'General'] ||= { n: 0, r: 0, w: 0 }; t.n++; if (r.ans[i] != null) r.ans[i] === q.a ? t.r++ : t.w++; });
  return Object.keys(by).length < 2 ? '' : `<h2 style="margin-bottom:12px">Score by chapter</h2><div class="tw"><table class="tb slim"><thead><tr><th>Chapter</th><th>Questions</th><th>Right</th><th>Wrong</th><th>Marks</th></tr></thead><tbody>${Object.entries(by).map(([k, t]) => `<tr><th>${esc(k)}</th><td>${t.n}</td><td>${t.r}</td><td>${t.w}</td><td>${num(t.r * r.marks - t.w * r.neg)}</td></tr>`).join('')}</tbody></table></div>`;
}
