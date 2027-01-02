import { $, $$, inGroup, catalog, store, url, icon, esc, plural, fmtDate, failed, mine, fieldName, groupName, questionsByKeys, quick, markBtn, ask, toast, lockBox, params } from './core.js';
import { attempted, attemptItem } from './result.js';

const app = $('#app'), view = params.get('view');
const head = (title, text) => { $('.page-head').innerHTML = `<p class="back"><a href="practice.html">${icon('prev')}Practice</a></p><h1>${title}</h1><p>${text}</p>`; document.title = document.title.replace(/^[^|]*/, title + ' '); };
const nothing = (b, text) => `<div class="empty"><b>${b}</b>${text}<br><a class="btn" href="tests.html">Take a test</a></div>`;

// ---------- questions left out in a test: look at them and answer them right here ----------
function skipped(c) {
  head('Skipped questions', 'Questions you left out in a test. Answer one right and it leaves this list.');
  const SOME = 10, pick = { from: params.get('from') || '', topic: params.get('topic') }; let shown = 0, no = 0;
  const name = f => { const [s, g] = f.split('/'); return groupName(c, s, g) || c.sec[s]?.name || 'Other'; }, count = (l, k) => Object.entries(l.reduce((o, x) => { o[x[k]] = (o[x[k]] || 0) + 1; return o; }, {})).sort((a, b) => b[1] - a[1]);
  const opt = (v, text, n, on) => `<option value="${esc(v)}" ${on ? 'selected' : ''}>${esc(text)} (${n})</option>`;
  // The topics of a full paper are named "Mathematics: Percentage". They stand together, below one entry for all of Mathematics
  const topics = l => {
    const sets = {}; for (const [t, n] of l) { const i = t.indexOf(': '); (sets[i > 0 ? t.slice(0, i) : ''] ||= []).push([t, n]); }
    return Object.entries(sets).map(([p, x]) => p ? `<optgroup label="${esc(p)}">${x.length > 1 ? opt(`${p}: `, `All of ${p}`, x.reduce((a, [, n]) => a + n, 0), pick.topic === `${p}: `) : ''}${x.map(([t, n]) => opt(t, t.slice(p.length + 2), n, t === pick.topic)).join('')}</optgroup>` : x.map(([t, n]) => opt(t, t || 'General', n, t === pick.topic)).join('')).join('');
  };
  const now = () => store.skips(pick.from, pick.topic);
  function bar() {
    const all = store.skips(), subj = count(all, 'from'), tops = pick.from ? count(store.skips(pick.from), 'topic') : [], l = now();
    $('#pick').innerHTML = `<div class="filters"><div class="two"><label class="field"><span>Subject</span><select id="from">${opt('', 'All subjects', all.length, !pick.from)}${subj.map(([f, n]) => opt(f, name(f), n, f === pick.from)).join('')}</select></label>${tops.length > 1 ? `<label class="field"><span>Topic</span><select id="topic"><option value="*">All topics (${store.skips(pick.from).length})</option>${topics(tops)}</select></label>` : ''}</div></div>
<div class="row"><a class="btn" href="${url('test.html', { mode: 'skip', from: pick.from, topic: pick.topic })}">Attempt ${l.length > 1 ? `${Math.min(20, l.length)} as a test` : 'it as a test'}</a><button class="linkish" id="drop">Remove ${l.length > 1 ? `these ${l.length}` : 'it'} from the list</button></div>`;
    $('#from').onchange = e => { pick.from = e.target.value; pick.topic = null; draw(); };
    if ($('#topic')) $('#topic').onchange = e => { pick.topic = e.target.value === '*' ? null : e.target.value; draw(); };
    $('#drop').onclick = async () => { const k = now().map(x => x.key); if (await ask(`Remove ${plural(k.length, 'question')} from this list?`, 'They stay in their tests. Only this list forgets them.', 'Remove')) { store.dropSkips(k); pick.from = ''; pick.topic = null; draw(); toast('Removed from the list.'); } };
  }
  function draw() {
    if (!store.skips().length) { app.innerHTML = nothing('No skipped questions', 'When you leave out a question in a test, it is kept here so you can try it later.'); return; }
    if (!now().length) { pick.from = ''; pick.topic = null; }
    app.innerHTML = '<div id="pick"></div><div id="list" aria-live="polite"></div><div id="shut"></div><div class="row" id="more"></div>'; shown = no = 0; bar(); add();
  }
  // Ten at a time. A question that was answered stays on the screen until the page is opened again
  async function add() {
    const l = now().filter(x => !$$('#list [data-key]').some(a => a.dataset.key === x.key)), next = l.slice(0, SOME), more = $('#more'); more.innerHTML = '<p class="load">Loading…</p>';
    const { list, gone } = await questionsByKeys(c, next.map(x => x.key)), info = new Map(next.map(x => [x.key, x])), shut = next.length - list.length - gone.length; if (gone.length) { store.dropSkips(gone); bar(); }
    if (!more.isConnected) return;
    for (const q of list) {
      const x = info.get(q.key), a = document.createElement('article'); a.className = 'rev'; a.dataset.key = q.key;
      a.innerHTML = `<div class="left-out"><div><b>${esc(q.topic || 'General')}</b><span>${esc(q.from)}, skipped ${x.n > 1 ? `${x.n} times, last ` : ''}on ${fmtDate(x.day)}</span></div>${markBtn('q', q.key, 'this question')}</div><div class="ask"></div>`;
      $('#list').append(a); quick($('.ask', a), q, ok => { $('.after', a).insertAdjacentHTML('beforeend', `<p class="mute small" style="margin:8px 0 0">${ok ? 'This question has left the list.' : 'It stays in this list and comes back for revision tomorrow.'}</p>`); if (now().length || store.skips().length) bar(); else $('#pick').innerHTML = '<p><b>Every skipped question is done.</b></p>'; });
    }
    for (const x of next.filter(x => shut && !list.some(q => q.key === x.key) && !gone.includes(x.key))) { const a = document.createElement('i'); a.hidden = true; a.dataset.key = x.key; $('#list').append(a); no++; }   // in a locked test
    if (no && !$('#shut').childElementCount) { lockBox(c, $('#shut')); } if (no) { let p = $('#shutn'); if (!p) { p = document.createElement('p'); p.id = 'shutn'; p.style.marginTop = '18px'; $('#shut').before(p); } p.textContent = `${plural(no, 'question')} of this list ${no === 1 ? 'is' : 'are'} in locked content or could not be loaded.`; }
    shown += list.length; const rest = l.length - next.length; more.innerHTML = rest > 0 ? `<button class="btn line" style="margin-top:20px">Show ${Math.min(SOME, rest)} more of ${rest}</button>` : ''; if (rest > 0) $('button', more).onclick = add; if (!list.length && rest > 0) return add();
  }
  draw();
}

// ---------- every attempted test ----------
function tests(c) {
  head('Attempted mock tests', 'Open a test to see your answers, what you skipped and the time of each question.');
  const all = attempted(); if (!all.length) { app.innerHTML = nothing('No attempted tests yet', 'Every test you finish is kept here, with your answers.'); return; }
  const kind = a => a.kind && a.kind !== 'test' ? 'quiz' : c.tests.find(t => t.id === a.id)?.type === 'full' ? 'full' : 'chap', has = new Set(all.map(kind)), names = [['', 'All'], ['full', 'Full mocks'], ['chap', 'Chapter tests'], ['quiz', 'Quizzes']].filter(([k]) => !k || has.has(k)); let n = 30;
  app.innerHTML = `${names.length > 2 ? `<fieldset class="seg"><legend class="sr">Show</legend>${names.map(([k, t]) => `<label><input type="radio" name="k" value="${k}" ${k ? '' : 'checked'}><span>${t}</span></label>`).join('')}</fieldset>` : ''}<ul class="items" id="att"></ul><div class="row" id="more" style="margin-top:20px"></div>`;
  const draw = () => { const k = $('[name=k]:checked')?.value, l = all.filter(a => !k || kind(a) === k); $('#att').innerHTML = l.slice(0, n).map(a => attemptItem(c, a)).join(''); $('#more').innerHTML = l.length > n ? `<button class="btn line">Show ${Math.min(30, l.length - n)} more</button>` : ''; if (l.length > n) $('#more button').onclick = () => { n += 30; draw(); }; };
  $$('[name=k]').forEach(x => x.onchange = () => { n = 30; draw(); }); draw();
}

catalog().then(all => {
  if (view === 'skipped') return skipped(all);
  if (view === 'attempted') return tests(all);
  const c = mine(all), f = c.field;
  const s = store.state(), t = store.today(), d = s.daily[t], due = store.dueKeys().length, wrong = store.wrongKeys().length, nx = store.nextDue(), run = store.getRun(), saved = Object.keys(s.marks.q).length, left = store.skips().length, done = attempted();
  const track = f?.id || (c.sec[s.prefs.track] ? s.prefs.track : 'mix');
  const row = (tone, n, href, b, small) => href ? `<a href="${href}" data-tone="${tone}"><span class="num">${n}</span><span><b>${b}</b><small>${small}</small></span></a>` : `<div class="line" data-tone="${tone}"><span class="num">${n}</span><span><b>${b}</b><small>${small}</small></span></div>`;
  const pool = c.sections.map(x => ({ x, g: x.groups.map(g => ({ g, n: c.tests.filter(q => !q.course && inGroup(q, x.id, g.id)).reduce((a, q) => a + q.count, 0) })).filter(o => o.n) })).filter(o => o.g.length);
  const weak = Object.entries(s.stats).map(([k, v]) => ({ k: k.split('|'), ...v })).filter(v => v.q >= 5 && v.c / v.q < .6 && v.k[2] && (!f || c.sections.some(x => x.id === v.k[0]))).sort((a, b) => a.c / a.q - b.c / b.q).slice(0, 3);
  app.innerHTML = `<div class="duo" style="align-items:start"><section><div class="todo">
${run && run.kind !== 'preview' ? row('red', icon('test'), esc(run.href), 'Continue your test', esc(run.title)) : ''}
${d ? row('blue', d.right, '', 'Daily quiz done', `You got ${d.right} of ${d.total} right. A new set opens after midnight.`) : row('blue', 10, url('test.html', { mode: 'daily', track }), 'Daily quiz', f ? `10 questions for ${esc(fieldName(f))}` : `10 questions, ${track === 'mix' ? 'mixed' : esc(c.sec[track].name)}. Choose the subject on the front page.`)}
${due ? row('leaf', due, 'test.html?mode=revise', 'Revise today', `${plural(due, 'question')} due now`) : row('leaf', 0, '', 'Nothing to revise today', nx ? `Next: ${plural(nx.count, 'question')} on ${fmtDate(nx.date)}` : 'Questions you miss or save come back after 1, 3, 7, 15 and 30 days.')}
${wrong ? row('plum', wrong, 'test.html?mode=wrong', 'Retry wrong answers', 'A question leaves this list once you get it right') : row('plum', 0, '', 'No wrong answers waiting', 'Mistakes from any test are collected here')}
${left ? row('rust', left, 'practice.html?view=skipped', 'Skipped questions', 'Left out in a test. Look at them and attempt them here') : row('rust', 0, '', 'No skipped questions', 'Questions you leave out in a test are collected here')}
${saved ? row('teal', saved, 'test.html?mode=saved', 'Practise saved questions', 'The questions you bookmarked') : ''}
${f && s.prefs.noForms ? '' : row('teal', icon('fx'), 'formulas.html?cards=1', 'Formula flash cards', 'Recall the formula, then turn the card')}</div>
<section style="margin-top:30px"><h2>Attempted mock tests</h2>${done.length ? `<ul class="items">${done.slice(0, 3).map(a => attemptItem(all, a)).join('')}</ul>${done.length > 3 ? `<p style="margin:14px 0 0"><a class="btn line sm" href="practice.html?view=attempted">See all ${done.length}</a></p>` : ''}` : '<p class="mute" style="margin:8px 0 0">Every test you finish is kept here, with your answers, what you skipped and the time of each question.</p>'}</section>
${weak.length ? `<h2 style="margin:30px 0 8px">Topics to strengthen</h2><ul class="topics" style="grid-template-columns:1fr">${weak.map(w => `<li data-tone="red"><span>${esc(w.k[2])}: ${Math.round(w.c / w.q * 100)}% right so far</span>${w.k[0] === 'english' ? `<a href="${url('english.html', { topic: w.k[2] })}">Open the lesson</a>` : `<a href="${url('test.html', { mode: 'mix', from: w.k[0] + '/' + w.k[1], topic: w.k[2], n: 10 })}">Practise 10</a>`}</li>`).join('')}</ul>` : ''}</section>
<section class="panel"><h2>Make your own quiz</h2><form id="mk" style="margin-top:14px"><b class="lab">${f ? (f.groupWord === 'exam' ? 'Exams' : 'Subjects') : 'Subjects and exams'}</b><div style="max-height:300px;overflow:auto;margin-bottom:18px;border-bottom:2px solid var(--line)">
${pool.map(o => `<p style="margin:6px 0"><b>${esc(o.x.name)}</b></p>${o.g.map(g => `<label class="check"><input type="checkbox" name="g" value="${o.x.id}/${g.g.id}"><span>${esc(g.g.name)} <span class="mute">(${plural(g.n, 'question')})</span></span></label>`).join('')}`).join('') || '<p>No questions have been added yet.</p>'}</div>
<fieldset class="seg" style="margin-bottom:18px"><legend>Number of questions</legend>${[10, 20, 30, 50].map(n => `<label><input type="radio" name="n" value="${n}" ${n === 10 ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>
<label class="check"><input type="checkbox" name="neg"><span>Take off ¼ mark for each wrong answer</span></label><button class="btn" ${pool.length ? '' : 'disabled'}>Make the quiz</button><small class="hint">Leave every box empty to mix all subjects.</small></form></section></div>`;
  $('#mk').onsubmit = e => { e.preventDefault(); const o = new FormData(e.target); location.href = url('test.html', { mode: 'mix', from: o.getAll('g').join(',') || f?.id, n: o.get('n'), neg: o.get('neg') ? 1 : '' }); };
}).catch(e => { console.warn(e); failed(app); });
