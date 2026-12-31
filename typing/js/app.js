import { mark, cutTo, split } from './engine.js';
import { EXAMS, exam as examOf } from './exams.js';
import { PASSAGES, passage } from './passages.js';
import { LESSONS, lessonText, weakText } from './lessons.js';
import { keyboard, baseKey } from './keyboard.js';
import { live } from './live.js';
import { hands, auto, desk } from './hands.js';
import { watch, leave as leaveWatch, sample } from './watch.js';
import { room, clock } from './run.js';
import { paceChart, speedChart, tips } from './charts.js';
import * as store from './store.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), plural = (n, w, ws = w + 's') => `${n} ${n === 1 ? w : ws}`;
const APP = document.documentElement.classList.contains('in-app'), SITE = 'https://studychakra.github.io/';
const app = $('#app'), S = store.state(), P = S.prefs;
const day = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const out = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener">${text}</a>`;

// ---------- small dialog ----------
function ask(title, body, yes, no = 'Cancel') {
  return new Promise(ok => {
    const d = document.createElement('dialog'); d.innerHTML = `<h2 tabindex="-1" autofocus>${esc(title)}</h2><p>${esc(body)}</p><div class="row"><button class="btn" value="y">${esc(yes)}</button><button class="btn line" value="">${esc(no)}</button></div>`;
    document.body.append(d); d.showModal(); d.onclick = e => { if (e.target === d) d.close(''); else if (e.target.closest('button')) d.close(e.target.closest('button').value); };
    d.onclose = () => { d.remove(); ok(d.returnValue === 'y'); };
  });
}
let tt; function toast(msg) { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = msg; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, 2800); }

// ---------- passages ----------
const lengthOf = e => e.keys ? { keys: e.keys } : e.words && e.words < 400 ? { words: e.words } : null;
const textFor = (e, p) => { const l = lengthOf(e); return l ? cutTo(p.text, l) : p.text; };
function nextPassage(e) {
  const used = {}; for (const t of S.tests) if (t.exam === e.id && t.passage) used[t.passage] = (used[t.passage] || 0) + 1;
  const least = Math.min(...PASSAGES.map(p => used[p.id] || 0)), list = PASSAGES.filter(p => (used[p.id] || 0) === least), start = PASSAGES.filter(p => used[p.id]).length;
  return list[start % list.length];
}

// ---------- front page ----------
const DEMO = 'The file was put up on Monday with a short note.';
let demo = null;
function home() {
  app.innerHTML = `<section class="hero"><div class="wrap"><div class="hero-text"><h1>400 words in 10 minutes</h1>
<p>That is the typing test for OSSC Junior Executive Assistant. Practise it here with the real time, passage length and marking. SSC, RRB and court typing tests are here too.</p>
<div class="row"><a class="btn gold" href="#/test/ossc-jea">Take the OSSC JEA test</a><a class="btn ghost" href="#/learn">Learn to type</a></div></div>
<div class="try"><p class="try-h" id="try-h">Type this line to see your speed</p><div id="demo"></div><p class="hintline" id="demo-hint"></p>${keyboard({ label: 'Keyboard that lights up as you type' })}</div></div></section>
<div class="wrap"><section class="sect"><h2>Choose your exam</h2><ul class="exams">${EXAMS.map(e => {
    const mine = S.tests.filter(t => t.exam === e.id), last = mine.at(-1);
    return `<li data-tone="${e.tone}"><div class="ex-n"><h3><a href="#/test/${e.id}">${esc(e.name)}</a></h3><p>${esc(e.line)}</p></div><dl><div><dt>Time</dt><dd>${e.own ? '1 to 15 min' : `${e.mins} min`}</dd></div><div><dt>Passage</dt><dd>${e.own ? 'You choose' : e.keys ? `${e.keys.toLocaleString('en-IN')} keys` : `${e.words} words`}</dd></div><div><dt>Speed</dt><dd>${e.own ? 'You choose' : `${e.wpm} wpm`}</dd></div></dl>${last ? `<p class="ex-l">Last: ${esc(last.head)}</p>` : ''}</li>`;
  }).join('')}</ul></section>
<section class="sect duo"><div><h2>New to typing?</h2><p class="mute">Fifteen short lessons take you from the F and J keys to full office sentences without looking down.</p><a class="btn line" href="#/learn">${Object.keys(S.lessons).length ? 'Continue the lessons' : 'Start lesson 1'}</a> <a class="btn line" href="#/watch">Watch the fingers</a></div>
<div><h2>Practise like the exam</h2><p class="mute">The real test is on a computer keyboard in MS Word. Build your speed on a computer. A phone is fine for reading the rules, or for typing with a keyboard connected to it.</p></div></section>
${APP ? '' : `<section class="sect" id="get"><h2>Get the app</h2><p class="mute">It works without internet, and your results stay on your device.</p><div class="getapp"><div><h3>Windows, Mac or Chromebook</h3><p>Best for real practice. It opens in its own window like any other program.</p><button class="btn" id="install" hidden>Install on this computer</button><p class="small" id="howto">Open this page in Chrome or Edge, then choose the install icon at the right end of the address bar.</p></div>
<div><h3>Android phone or tablet</h3><p>For phones and tablets with Android 7 or newer.</p><a class="btn line" href="app/study-chakra-typing.apk" download>Download the Android app</a><p class="small">Open the downloaded file. Android will ask you to allow installing from your browser, because the app is not on the Play Store.</p></div></div></section>`}</div>`;
  startDemo(); paintInstall();
}
function startDemo() {
  const kb = $('.try .kb'), h = $('#try-h');
  demo = live($('#demo'), DEMO, {
    kb, hint: $('#demo-hint'), done(r) {
      h.textContent = `${r.wpm} words a minute, ${r.acc}% correct`; $('#demo-hint').innerHTML = `${r.wpm >= 40 ? 'That is fast enough for one line. Now hold it for 10 minutes.' : 'You need 40 for OSSC JEA.'} <button class="linkish" id="again">Type it again</button>`;
      demo = null; $('#again').onclick = () => { h.textContent = 'Type this line to see your speed'; startDemo(); demo.input.focus({ preventScroll: true }); };
    }
  });
}
// On the front page you can simply start typing the line; there is no need to click on it first
addEventListener('keydown', e => {
  if (!demo || demo.started || e.ctrlKey || e.metaKey || e.altKey || e.key !== demo.next() || e.target.closest?.('textarea,input,select,dialog') || !document.contains(demo.input)) return;
  e.preventDefault(); demo.input.focus({ preventScroll: true }); demo.feed(e.key);
});

// ---------- setting up a test ----------
const seg = (name, legend, opts, cur) => `<fieldset class="seg"><legend>${legend}</legend>${opts.map(([v, n]) => `<label><input type="radio" name="${name}" value="${v}" ${String(v) === String(cur) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>`;
function setup(id, q) {
  const e = examOf(id); if (!e) return missing();
  P.lastExam = id; if (!P.screens && e.word) P.layout = 'side'; let pick = passage(q.get('p')) || nextPassage(e);
  const kinds = [...new Set(PASSAGES.map(p => p.kind))], done = new Set(S.tests.filter(t => t.exam === id).map(t => t.passage));
  app.innerHTML = `<div class="wrap"><div class="page-head"><h1>${esc(e.name)}</h1><p>${esc(e.line)}.</p></div><div class="two-col"><form class="setup" id="f">
${e.own ? `${seg('mins', 'Time', [1, 2, 3, 5, 10, 15].map(m => [m, `${m} min`]), P.mins)}<label class="field"><span>Target speed, in words a minute</span><input type="number" name="wpm" min="5" max="150" required value="${P.wpm}" inputmode="numeric"></label>` : ''}
<label class="field"><span>Passage</span><select name="p">${kinds.map(k => `<optgroup label="${esc(k)}">${PASSAGES.filter(p => p.kind === k).map(p => `<option value="${p.id}" ${p.id === pick.id ? 'selected' : ''}>${esc(p.title)}${done.has(p.id) ? ' (typed before)' : ''}</option>`).join('')}</optgroup>`).join('')}${e.own ? `<option value="mine">My own passage</option>` : ''}</select></label>
${e.own ? `<label class="field" id="mine" hidden><span>Paste your passage</span><textarea name="mine" rows="6" placeholder="At least 20 words"></textarea></label>` : ''}
${e.cats ? seg('cat', 'Your category', e.cats.map(c => [c.id, esc(c.name)]), P.cat[id] || e.cats[0].id) : ''}
${seg('screen', 'Typing screen', [['word', 'Like MS Word'], ['plain', 'Plain box']], P.screens?.[id] || (e.word ? 'word' : 'plain'))}
${seg('layout', 'Where the passage is', [['top', 'Above'], ['side', 'Beside'], ['paper', 'On paper']], P.layout)}
<div id="paper" hidden><p class="small">Print the passage and keep it beside the keyboard, as in many exam centres. It will not be shown on the screen.</p>${APP ? '' : '<button type="button" class="btn line sm" id="print">Print the passage</button>'}</div>
${seg('size', 'Text size', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']], P.size)}
<div><label class="check"><input type="checkbox" name="mark" ${P.mark ? 'checked' : ''}><span>Show where I am in the passage<small class="hint">Turn this off once you are comfortable. The exam will not show it.</small></span></label>
<label class="check"><input type="checkbox" name="back" ${P.back ? 'checked' : ''}><span>Let me use backspace</span></label></div>
<div><button class="btn">Start the test</button><small class="hint">The clock starts with your first key.</small></div></form>
<aside class="rules"><h2>How it is marked</h2><ul>${e.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>${e.ours ? `<p class="note">${esc(e.ours)}</p>` : ''}${e.src ? `<p class="small mute">Source: ${out(e.url, esc(e.src))}</p>` : ''}</aside></div></div><div id="printed" aria-hidden="true"></div>`;
  const f = $('#f'), v = n => f.elements[n].value;
  const keep = () => {
    (P.screens ||= {})[id] = v('screen'); P.layout = v('layout'); P.size = v('size'); P.mark = f.elements.mark.checked; P.back = f.elements.back.checked; if (e.cats) P.cat[id] = v('cat');
    if (e.own) { P.mins = +v('mins'); P.wpm = Math.min(150, Math.max(5, +v('wpm') || 40)); $('#mine').hidden = v('p') !== 'mine'; }
    $('#paper').hidden = P.layout !== 'paper'; store.save();
  };
  f.onchange = keep; keep();
  const chosen = () => { const own = v('p') === 'mine', text = own ? f.elements.mine.value.trim().replace(/[ \t]+/g, ' ').replace(/ ?\n\s*/g, '\n\n') : textFor(e, passage(v('p'))); return { text, title: own ? 'My own passage' : passage(v('p')).title, id: own ? '' : v('p') }; };
  if ($('#print')) $('#print').onclick = () => { const c = chosen(); $('#printed').innerHTML = `<h1>${esc(c.title)}</h1>${c.text.split(/\n+/).map(p => `<p>${esc(p)}</p>`).join('')}<p>${split(c.text).length} words</p>`; print(); };
  f.onsubmit = ev => {
    ev.preventDefault(); keep(); const c = chosen();
    if (split(c.text).length < 20) { toast('Paste a passage of at least 20 words.'); return f.elements.mine.focus(); }
    job = { e: e.own ? { ...e, mins: P.mins, wpm: P.wpm } : e, cat: P.cat[id], ...c }; location.hash = '#/run';
  };
}

// ---------- the test ----------
let job = null, now = null;
function run() {
  if (!job) { location.replace('#/'); return; }
  const j = job; document.body.classList.add('running');
  now = room(app, {
    exam: j.e, text: j.text, title: j.title, prefs: { ...P, screen: P.screens?.[j.e.id] || (j.e.word ? 'word' : 'plain') }, need: j.e.own ? Math.min(j.e.mins * j.e.wpm, 9999) : split(j.text).length, ask,
    end({ typed, secs, pace }) {
      $$('dialog').forEach(d => d.close(''));
      now = null; job = null;
      const r = mark({ text: j.text, typed, secs, exam: j.e, cat: j.cat }), id = Date.now().toString(36), v = verdict(j.e, r);
      store.addKeys(r.keys);
      store.addTest({ id, at: Date.now(), exam: j.e.id, passage: j.id, title: j.title, mins: j.e.mins, goal: j.e.wpm, cat: j.cat, secs, pace, typed, text: j.text, wpm: r.wpm, acc: r.acc, pass: r.pass, head: v.head });
      location.replace('#/result/' + id);
    }
  });
}

// ---------- result ----------
const n1 = n => Number.isInteger(n) ? n : n.toFixed(1);
function verdict(e, r) {
  if (!r.typed) return { head: 'Nothing was typed', big: '0', unit: 'words', body: 'The clock starts with your first key. Try again when you are ready.' };
  if (e.rule === 'ossc') {
    const sum = `${r.correct} correct words ÷ ${e.per} = ${plural(r.marks, 'mark')}.`;
    if (r.short) return { head: 'Disqualified', big: r.marks, unit: `of ${e.max} marks`, body: `You typed ${r.from} of the 400 words. ${r.short === 1 ? 'One word is' : `${r.short} words are`} missing, so the marks would not count. ${sum}` };
    return r.pass ? { head: `Qualified with ${r.marks} marks`, big: r.marks, unit: `of ${e.max} marks`, body: `You typed all 400 words. ${sum} You need ${e.min}.` } : { head: `${r.marks} marks, ${e.min} needed`, big: r.marks, unit: `of ${e.max} marks`, body: `You typed all 400 words, but too many had mistakes. ${sum}` };
  }
  if (e.rule === 'finish') return r.pass ? { head: 'Passage completed', big: r.wpm, unit: 'words a minute', body: `You typed the whole passage in ${clock(r.secs)}. ${r.mistakes ? `Bring down your ${plural(n1(r.mistakes), 'mistake')}, because the selection may count them.` : 'There was not a single mistake.'}` } : { head: `${plural(r.short, 'word')} short`, big: r.from, unit: `of ${r.len} words`, body: 'You have to type the whole passage in the time given.' };
  if (e.rule === 'rrb') return {
    head: r.pass ? 'Qualified' : !r.finished ? 'Passage not completed' : 'Not qualified', big: r.net, unit: `words a minute, ${e.wpm} needed`,
    body: `You typed ${r.typed} words with ${plural(n1(r.mistakes), 'mistake')}. 5% of your words, ${r.forgiven}, is forgiven. ${r.left ? `The other ${r.left} take away 10 words each: (${r.typed} − ${n1(Math.round(r.left * 100) / 10)}) ÷ ${e.mins} = ${r.net}.` : `So nothing is taken away: ${r.typed} ÷ ${e.mins} = ${r.net}.`}${r.finished ? '' : ' You must also type the whole passage at least once.'}`
  };
  if (e.rule === 'ssc') return { head: r.pass ? 'Within the limit' : 'Over the limit', big: `${r.pct}%`, unit: `mistakes, ${r.limit}% allowed`, body: `${n1(r.total)} mistakes in a passage of ${r.len} words.${r.rest ? ` ${plural(r.rest, 'word')} you did not reach ${r.rest === 1 ? 'is' : 'are'} counted in this.` : ''}` };
  return { head: r.pass ? 'Target reached' : r.early ? 'Stopped early' : 'Below your target', big: r.net, unit: `words a minute, target ${e.wpm}`, body: `You typed ${r.typed} words in ${clock(r.secs)} with ${plural(n1(r.mistakes), 'mistake')}. Each mistake takes away one word.` };
}
const KINDS = [['omit', 'Words left out'], ['sub', 'Wrong or misspelt words'], ['add', 'Extra words'], ['capital', 'Capital letters'], ['punctuation', 'Punctuation'], ['spacing', 'Spacing'], ['order', 'Words in the wrong order'], ['paragraph', 'Paragraph breaks']];
const NAMES = { ' ': 'space', ',': 'comma', '.': 'full stop', ';': 'semicolon', ':': 'colon', "'": 'apostrophe', '"': 'quotation mark', '-': 'hyphen' }, show = k => NAMES[k] || k;
function result(id) {
  const t = store.getTest(id); if (!t) return missing();
  const base = examOf(t.exam), e = base.own ? { ...base, mins: t.mins, wpm: t.goal } : base;
  if (t.typed == null) { app.innerHTML = `<div class="wrap"><div class="page-head"><h1>${esc(t.head)}</h1><p>${esc(base.name)}, ${esc(t.title)}, ${day(t.at)}. ${t.wpm} words a minute, ${t.acc}% of the words correct.</p></div><p>The full details are kept for your last 25 tests only.</p><a class="btn" href="#/test/${t.exam}">Take a new test</a></div>`; return; }
  const r = mark({ text: t.text, typed: t.typed, secs: t.secs, exam: e, cat: t.cat }), v = verdict(e, r), M = split(t.text), T = split(t.typed), at = i => M[i % M.length].w;
  const kinds = KINDS.map(([k, n]) => [n, r[k] ?? r.why[k], ['omit', 'sub', 'add'].includes(k) ? 'Full' : 'Half']).filter(k => k[1]);
  const weak = Object.entries(r.keys).filter(([k, [, m]]) => m && k !== ' ').sort((a, b) => b[1][1] - a[1][1]).slice(0, 6);
  const para = i => i && M[i % M.length].para || i && i % M.length === 0 ? '<br><br>' : '';
  const marked = r.ops.map(o => {
    const br = o.m != null ? para(o.m) : '', w = o.y != null ? esc(T[o.y].w) : '';
    if (o.t === 'ok') return br + w;
    if (o.t === 'omit') return `${br}<ins title="Left out">${esc(at(o.m))}</ins>`;
    if (o.t === 'add') return `<del title="Extra word">${w}</del>`;
    if (o.t === 'half') return `${br}<u title="${o.why === 'capital' ? 'Capital letter' : 'Punctuation'}">${w}</u> <ins>${esc(at(o.m))}</ins>`;
    if (o.t === 'join') return `${br}<u title="Space missing">${w}</u> <ins>${esc(at(o.m))} ${esc(at(o.m + 1))}</ins>`;
    if (o.t === 'cut') return `${br}<u title="Extra space">${w} ${esc(T[o.y + 1].w)}</u> <ins>${esc(at(o.m))}</ins>`;
    if (o.t === 'swap') return `${br}<u title="Wrong order">${w} ${esc(T[o.y + 1].w)}</u> <ins>${esc(at(o.m))} ${esc(at(o.m + 1))}</ins>`;
    return `${br}<del>${w}</del> <ins>${esc(at(o.m))}</ins>`;
  }).join(' ') + (r.rest ? ` <span class="rest">${M.slice(r.end).map((w, i) => (w.para && r.end + i ? '<br><br>' : '') + esc(w.w)).join(' ')}</span>` : '');
  app.innerHTML = `<div class="wrap"><div class="page-head"><h1>${esc(v.head)}</h1><p>${esc(e.name)}, ${esc(t.title)}, ${day(t.at)}</p></div>
<div class="result" data-pass="${!!r.pass}"><div class="score">${v.big}<small>${esc(v.unit)}</small></div><p>${esc(v.body)}</p></div>
<div class="row acts"><a class="btn" href="#/test/${t.exam}">Next passage</a>${t.passage ? `<a class="btn line" href="#/test/${t.exam}?p=${t.passage}">Same passage again</a>` : ''}</div>
<dl class="facts"><div><dt>Words typed</dt><dd>${r.typed}</dd></div><div><dt>Correct words</dt><dd>${r.correct}</dd></div><div><dt>Speed</dt><dd>${r.wpm} wpm</dd></div><div><dt>Time used</dt><dd>${clock(r.secs)}</dd></div><div><dt>Full mistakes</dt><dd>${r.full}</dd></div><div><dt>Half mistakes</dt><dd>${r.half}</dd></div></dl>
${r.typed ? `<div class="duo sect"><section><h2>What went wrong</h2>${kinds.length ? `<table class="tb slim2"><thead><tr><th>Mistake</th><th>Counted as</th><th>Times</th></tr></thead><tbody>${kinds.map(([n, c, k]) => `<tr><td>${n}</td><td>${k}</td><td>${c}</td></tr>`).join('')}</tbody></table>` : '<p>No mistakes in what you typed.</p>'}
${weak.length ? `<h3 style="margin-top:22px">Letters to practise</h3><p class="caps">${weak.map(([k, [n, m]]) => `<span class="cap" title="${esc(show(k))}: missed ${m} of ${n} times">${esc(k)}</span>`).join('')}</p><a class="btn line sm" href="#/drill?k=${encodeURIComponent(weak.map(w => w[0]).join(''))}">Drill these keys</a>` : ''}</section>
${t.pace?.length > 1 ? `<section><h2>Words in each minute</h2>${paceChart(t.pace, e.wpm, t.secs)}</section>` : ''}</div>
<section class="sect"><h2>Your typing, marked</h2><p class="key"><span><del>typed</del> wrong or extra</span><span><u>typed</u> small slip</span><span><ins>passage</ins> what it should be</span>${r.rest ? '<span><span class="rest">grey</span> not reached</span>' : ''}</p><div class="sheet marked">${marked}</div></section>` : ''}</div>`;
  tips(app);
}

// ---------- lessons and drills ----------
function learn() {
  const next = LESSONS.find(l => !(S.lessons[l.id]?.acc >= 95));
  app.innerHTML = `<div class="wrap"><div class="page-head"><h1>Learn to type without looking</h1><p>Do the lessons in order. Move on when you reach 95% correct, and do not worry about speed until lesson 13.</p></div><p class="row">${next ? `<a class="btn" href="#/lesson/${next.id}">${next.id === 1 ? 'Start lesson 1' : `Go to lesson ${next.id}`}</a>` : ''}<a class="btn line" href="#/watch">Watch how the fingers move</a></p>
<ol class="lessons">${LESSONS.map(l => { const d = S.lessons[l.id]; return `<li${d?.acc >= 95 ? ' class="done"' : ''}><a href="#/lesson/${l.id}"><span class="ln">${l.id}</span><span><b>${esc(l.name)}</b><small>${d ? `Best: ${d.wpm} words a minute, ${d.acc}% correct` : esc(l.tip)}</small></span></a></li>`; }).join('')}</ol></div>`;
}
function practice({ title, intro, text, back, onDone, less }) {
  app.innerHTML = `<div class="wrap lesson"><div class="page-head"><h1>${esc(title)}</h1><p>${esc(intro)}</p></div>${desk(esc(title), '<div id="lt"></div><div id="res" role="status"></div>', keyboard(), `<p class="hintline" id="hl" aria-live="off"></p><div class="row hand-c"><label class="check"><input type="checkbox" id="hon" ${P.hands === false ? '' : 'checked'}><span>Hands</span></label><button class="btn sm" id="demo-go">Show me first</button></div>`)}</div>`;
  const kb = $('.kb'), hand = hands(kb), hint = $('#hl'), b = $('#demo-go'); hand.show(P.hands !== false); let halt = null, l;
  const quit = () => { if (!halt) return; halt(); halt = null; b.textContent = 'Show me first'; l.point(); };
  $('#hon').onchange = e => { P.hands = e.target.checked; store.save(); hand.show(P.hands); l.input.focus({ preventScroll: true }); };
  // The hands type the new keys once. The first key the student presses ends it.
  b.onclick = () => { if (halt) { quit(); return l.input.focus({ preventScroll: true }); } b.textContent = 'Stop'; halt = auto(sample(less, words), { kb, hand, hint, every: 700, done() { halt = null; b.textContent = 'Show me first'; l.point(); } }); l.input.focus({ preventScroll: true }); };
  let words = '';
  const go = () => {
    halt?.(); halt = null; b.textContent = 'Show me first'; $('#res').innerHTML = ''; words = text();
    l = live($('#lt'), words, { kb, hand, hint, start: quit, done(r) { store.addKeys(r.keys); $('#res').innerHTML = `<div class="done-box"><p><b>${r.wpm} words a minute, ${r.acc}% correct</b></p>${onDone(r)}<div class="row"><button class="btn line" id="re">Do it again</button>${back}</div></div>`; store.save(); $('#re').onclick = go; ($('#res a.btn') || $('#re')).focus(); } });
    l.input.focus({ preventScroll: true });
  };
  go(); kb.closest('.rig')?.scrollIntoView({ block: 'nearest' });
}
function lesson(id) {
  const l = LESSONS.find(x => x.id === +id); if (!l) return missing();
  const nx = LESSONS.find(x => x.id === l.id + 1);
  practice({
    title: `Lesson ${l.id}: ${l.name}`, intro: l.tip, text: () => lessonText(l), back: '<a href="#/learn">All lessons</a>', less: l,
    onDone(r) { const o = S.lessons[l.id]; if (!o || (r.acc >= 95) > (o.acc >= 95) || (r.acc >= 95) === (o.acc >= 95) && r.wpm > o.wpm) S.lessons[l.id] = { wpm: r.wpm, acc: r.acc }; return r.acc >= 95 ? `<p>Good. ${nx ? `You are ready for the next lesson.` : 'You have finished the lessons. Take a full test now.'}</p><p>${nx ? `<a class="btn" href="#/lesson/${nx.id}">Lesson ${nx.id}: ${esc(nx.name)}</a>` : '<a class="btn" href="#/">Choose a test</a>'}</p>` : '<p>Slow down a little and aim for 95% before you move on.</p>'; }
  });
}
function drill(q) {
  const given = [...new Set([...(q.get('k') || '')])].filter(c => baseKey(c)), keys = given.length ? given : store.weakKeys().map(w => w.k);
  if (!keys.length) { app.innerHTML = `<div class="wrap"><div class="empty"><b>No weak keys yet</b>Finish a test or a few lessons, and the keys you miss most will come here.<br><a class="btn" href="#/learn">Go to the lessons</a></div></div>`; return; }
  practice({ title: 'Drill your weak keys', intro: `Words with ${keys.map(show).join(', ')}. Go slowly enough to get each one right.`, text: () => weakText(keys), back: '<a href="#/progress">My progress</a>', onDone: () => '' });
}

// ---------- progress ----------
function progress() {
  const T = S.tests, weak = store.weakKeys(6);
  if (!T.length && !Object.keys(S.keys).length) { app.innerHTML = `<div class="wrap"><div class="page-head"><h1>My progress</h1></div><div class="empty"><b>No results yet</b>Your speed, marks and weak keys will show here after your first test.<br><a class="btn" href="#/test/ossc-jea">Take a test</a></div></div>`; return; }
  const last = T.slice(-30).map(t => ({ ...t, when: day(t.at) })), long = T.filter(t => t.secs >= 60 && t.acc >= 80), best = long.length ? Math.max(...long.map(t => t.wpm)) : 0, pass = T.filter(t => t.pass).length;
  const rate = k => { let n = 0, m = 0; for (const [c, [a, b]] of Object.entries(S.keys)) if (baseKey(c) === k) { n += a; m += b; } return n >= 15 ? { n, m, r: m / n } : null; };
  app.innerHTML = `<div class="wrap"><div class="page-head"><h1>My progress</h1></div>
${T.length ? `<dl class="facts"><div><dt>Best speed</dt><dd>${best ? `${best} wpm` : 'None yet'}</dd></div><div><dt>Tests taken</dt><dd>${T.length}</dd></div><div><dt>Passed</dt><dd>${pass}</dd></div><div><dt>Lessons done</dt><dd>${Object.values(S.lessons).filter(l => l.acc >= 95).length} of ${LESSONS.length}</dd></div></dl><p class="mute small" style="margin-top:8px">Best speed counts tests of a minute or more with at least 80% of the words correct.</p>
<section class="sect"><h2>Speed in words a minute</h2>${speedChart(last, 40)}</section>` : ''}
<section class="sect"><h2>Keys that go wrong</h2><p class="mute">${weak.length ? `You miss ${weak.map(w => show(w.k)).join(', ')} most often.` : 'Nothing stands out yet. A key is judged after you have typed it 15 times.'}</p>${keyboard({ colours: false, label: 'Keyboard with the keys you miss most in a darker colour', heat: k => { const x = rate(k); return x && x.m ? { level: x.r >= .1 ? 4 : x.r >= .05 ? 3 : x.r >= .02 ? 2 : 1, title: `Missed ${x.m} of ${x.n} times` } : null; } })}
<p class="key heatkey"><span><i data-h="1"></i>Under 2% missed</span><span><i data-h="2"></i>2 to 5%</span><span><i data-h="3"></i>5 to 10%</span><span><i data-h="4"></i>10% or more</span></p>${weak.length ? '<a class="btn line" href="#/drill">Drill my weak keys</a>' : ''}</section>
${T.length ? `<section class="sect"><h2>All tests</h2><div class="tw"><table class="tb"><thead><tr><th>Date</th><th>Exam</th><th>Passage</th><th>Speed</th><th>Correct</th><th>Result</th></tr></thead><tbody>${[...T].reverse().map(t => `<tr><td>${day(t.at)}</td><td>${esc(examOf(t.exam)?.short || '')}</td><td>${esc(t.title)}</td><td>${t.wpm} wpm</td><td>${t.acc}%</td><td><a href="#/result/${t.id}">${esc(t.head)}</a></td></tr>`).join('')}</tbody></table></div></section>` : ''}
<section class="sect"><button class="btn red line sm" id="clear">Delete all my results</button></section></div>`;
  tips(app);
  $('#clear').onclick = async () => { if (await ask('Delete all your results?', 'Your tests, lessons and weak keys will be removed from this device. This cannot be undone.', 'Delete')) { store.clearAll(); location.reload(); } };
}

// ---------- rules ----------
function rules() {
  const E = EXAMS.filter(e => !e.own);
  app.innerHTML = `<div class="wrap"><div class="page-head"><h1>Typing test rules</h1><p>What each exam asks for, where the rule comes from, and what the notice leaves open. This is a practice website and not an official one, so read the notice of your own exam as well.</p></div>
<div class="tw"><table class="tb"><thead><tr><th>Exam</th><th>Time</th><th>Passage</th><th>Speed</th><th>To pass</th></tr></thead><tbody>${E.map(e => `<tr><th scope="row"><a href="#/test/${e.id}">${esc(e.short)}</a></th><td>${e.mins} min</td><td>${e.keys ? `About ${e.keys.toLocaleString('en-IN')} key presses` : `${e.words} words`}</td><td>${e.wpm} words a minute</td><td>${esc(e.line)}</td></tr>`).join('')}</tbody></table></div>
<div class="prose">${E.map(e => `<h2>${esc(e.name)}</h2><ul>${e.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul><p class="note">${esc(e.ours)}</p><p class="small mute">Source: ${out(e.url, esc(e.src))}</p>`).join('')}
<h2>How mistakes are counted</h2><p>SSC and RRB divide mistakes into full and half, and this website uses the same division everywhere.</p><ul><li><b>Full mistakes:</b> a word left out, a wrong word, an extra or repeated word, a spelling mistake, a word left incomplete.</li><li><b>Half mistakes:</b> a wrong capital letter, wrong punctuation, a missing or extra space inside or between words, two words in the wrong order, a paragraph break in the wrong place.</li></ul>
<p>Two spaces after a full stop are not counted as a mistake. Curly and straight quotation marks are treated as the same.</p>
<h2>About the passages</h2><p>All ${PASSAGES.length} passages were written for this website and have exactly 400 words. They are not from any official paper. The practice letter is invented. For SSC and RRB the passage is shortened to the length of that test.</p>
<h2>Privacy</h2><p>What you type and your results stay on this device. ${APP ? 'The app has no access to the internet.' : `The website counts visits without knowing who you are. ${`<a href="../about.html">Read more</a>`}.`}</p></div></div>`;
}
function missing() { app.innerHTML = `<div class="wrap"><div class="empty"><b>This page is not here</b>The link may be old, or the result may have been deleted.<br><a class="btn" href="#/">Go to the typing tests</a></div></div>`; }

// ---------- pages ----------
const TITLES = { '': 'Typing test for OSSC JEA, SSC and RRB', test: 'Set up your test', run: 'Test', result: 'Result', learn: 'Learn to type', watch: 'How your fingers should move', lesson: 'Lesson', drill: 'Drill', progress: 'My progress', rules: 'Typing test rules' };
let here = '', asking = false;
async function route() {
  if (now?.busy && location.hash !== '#/run') {
    // Put the test page back on top, so that the back button asks again the next time as well
    const to = location.hash; history.pushState(null, '', '#/run'); if (asking) return; asking = true;
    const leave = await ask('Leave this test?', 'What you have typed will be lost.', 'Leave', 'Keep typing'); asking = false;
    if (!now?.busy) return;   // the time ran out while the question was open
    if (!leave) return now.focus();
    now.stop(); now = null; job = null; location.hash = to || '#/'; return;
  }
  if (location.hash === here && here === '#/run') return;
  here = location.hash; now?.stop(); now = null; demo = null; leaveWatch(); document.body.classList.remove('running');
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?'), [page = '', id] = path.split('/'), q = new URLSearchParams(query);
  document.body.dataset.page = page || 'home'; document.title = `${TITLES[page] || TITLES['']} | Study Chakra`;
  const tab = { '': '', test: '', result: '', lesson: 'learn', watch: 'learn', drill: 'learn' }[page] ?? page;
  $$('[data-tab]').forEach(a => a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  ({ '': home, test: () => setup(id, q), run, result: () => result(id), learn, watch: () => watch(app, P, store.save), lesson: () => lesson(id), drill: () => drill(q), progress, rules }[page] || missing)();
  if (page !== 'run') scrollTo(0, 0);
}
addEventListener('hashchange', route);

// ---------- frame ----------
$('#go-theme').onclick = () => { const d = document.documentElement, t = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = t; try { localStorage.setItem('sc.theme', t); } catch { /* blocked */ } };
let prompt_ = null;
function paintInstall() { const b = $('#install'); if (!b) return; const own = matchMedia('(display-mode: standalone)').matches; b.hidden = !prompt_ || own; $('#howto').hidden = !!prompt_ && !own; if (own) $('#howto').textContent = 'You are using the installed app.'; b.onclick = async () => { prompt_.prompt(); await prompt_.userChoice; prompt_ = null; paintInstall(); }; }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt_ = e; paintInstall(); });
addEventListener('appinstalled', () => { prompt_ = null; toast('Installed. Look for Typing Test among your apps.'); paintInstall(); });
if (APP) $$('a[data-out]').forEach(a => { a.href = SITE; a.target = '_blank'; });
route();

if (!APP && location.protocol === 'https:') {
  navigator.serviceWorker?.register('sw.js').catch(() => { });
  // The same visit counter as the rest of the website, with the same privacy switches
  setTimeout(() => Promise.all([import('../../assets/js/count.js'), fetch('../content/catalog.json').then(r => r.json())]).then(([m, c]) => m.startCount(c)).catch(() => { }), 2500);
}
