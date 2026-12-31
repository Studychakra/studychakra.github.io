// Owner desk, "Analysis" tab: how one student, or everyone together, is doing day by day and month by month, and where the mistakes are.
import { $, $$, esc, icon, rich, plural, num, catalog, questionsByKeys, store } from './core.js';
import { withRecords, privacy, stamp, cell, table, pct, avg, face, toneOf, chip, tiles, band, bandTone, BANDS, took } from './records.js';

let who = '', unit = 'day', month = '', count = 'all';
// Opens this tab for one student
export function analyse(uid) { who = uid; month = ''; location.hash = 'analysis'; }

const signed = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${num(Math.abs(Math.round(n * 100) / 100))}`;
const change = (d, text = signed(d)) => `<span class="${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${text}</span>`;
export const rw = (n, good) => n ? `<b class="${good ? 'up' : 'dn'}">${n}</b>` : '0';   // right answers in green, wrong ones in red
const box = (tone, i, title, inner, id = '') => `<section class="box" data-tone="${tone}"${id}><h3><span class="ic">${icon(i)}</span>${title}</h3>${inner}</section>`;
const moved = d => d > 0 ? `up ${plural(d, 'point')}` : d < 0 ? `down ${plural(-d, 'point')}` : 'no change', cap = s => s[0].toUpperCase() + s.slice(1);
// One test of one student: every attempt in order, and how the marks moved
export function story(g, i, all) {
  const ps = g.map(x => `${pct(x)}%`), d = pct(g.at(-1)) - pct(g[0]), long = all?.length > 5;   // a long list shows one line for each test, which opens
  return `${long ? `<details class="tst"><summary><b>${esc(g.at(-1).title)}</b> <span>${g.length > 1 ? `${chip(pct(g[0]))} now ${chip(pct(g.at(-1)))}` : chip(pct(g[0]))}</span></summary>` : `<div style="margin-top:18px"><b>${esc(g.at(-1).title)}</b>`}${g.length > 1 ? `<small>${plural(g.length, 'attempt')}: ${ps.length > 6 ? `${ps[0]} at first, ${ps.at(-1)} now` : ps.join(', then ')}. ${d ? `${cap(moved(d))} since the first attempt.` : 'Same as the first attempt.'}</small>` : ''}${table(['Attempt', 'Score', 'Change', 'Right', 'Wrong', 'Time taken', 'Finished on'], g.map((x, i) => [x.nth, `<span style="white-space:nowrap">${num(x.score)} of ${num(x.max)}</span> ${chip(pct(x))}`, i ? change(Math.round((x.score - g[i - 1].score) * 100) / 100) : '', rw(x.right, 1), rw(x.wrong), took(x.time), cell(x.at)]))}${long ? '</details>' : '</div>'}`;
}

// ---------- days and months ----------
const keyOf = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const monthName = (k, long) => store.fromKey(k + '-01').toLocaleDateString('en-IN', { month: long ? 'long' : 'short', year: 'numeric' });
const nextMonth = k => { const [y, m] = k.split('-').map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`; };
const shortDay = k => store.fromKey(k).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
// The columns of the charts: every day of one month, or every month since the first test (at most two years)
function buckets(l) {
  const months = [], now = keyOf(Date.now()).slice(0, 7), out = []; for (let k = l.length ? keyOf(l[0].at).slice(0, 7) : now; k <= now && months.length < 600; k = nextMonth(k)) months.push(k);
  if (!months.length) months.push(now);
  const by = {}; for (const x of l) { const k = keyOf(x.at); (by[unit === 'day' ? k : k.slice(0, 7)] ||= []).push(x); }
  if (unit === 'day') {
    if (!months.includes(month)) month = l.length ? keyOf(l.at(-1).at).slice(0, 7) : now; if (!months.includes(month)) month = months.at(-1);
    for (let k = `${month}-01`; k.startsWith(month); k = store.addDays(k, 1)) out.push({ short: String(+k.slice(8)), name: shortDay(k), l: by[k] || [] });
  } else months.slice(-24).forEach(k => out.push({ short: monthName(k), name: monthName(k, true), l: by[k] || [] }));
  return { months, out };
}
// Columns in one colour. The highest one carries its number; touching a column tells the rest, and the table has everything.
function columns(b, val, top, mark, label, H, fill) {
  const n = b.length, W = Math.max(290, Math.min(860, innerWidth - 32)), l = 42, foot = 24, tp = 20, w = (W - l) / n, bar = Math.min(24, Math.max(3, w - 2)), base = H - foot, y = v => tp + (1 - v / top) * (base - tp), vs = b.map(val), max = Math.max(...vs.map(v => v ?? -1)), peak = vs.lastIndexOf(max);
  const col = (v, i) => { if (v == null) return ''; const x = l + i * w + (w - bar) / 2, h = Math.max(2, base - y(v)), r = Math.min(4, bar / 2, h); return `<path d="M${x.toFixed(1)} ${base}V${(base - h + r).toFixed(1)}q0 ${-r} ${r} ${-r}h${(bar - 2 * r).toFixed(1)}q${r} 0 ${r} ${r}V${base}z" fill="${fill(v)}"/>`; };
  const every = Math.max(1, Math.ceil(n * (unit === 'day' ? 24 : 66) / (W - l)));
  return `<svg class="trend cols" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)} The table below has every number.">${[0, top / 2, top].filter(Number.isInteger).map(v => `<line x1="${l}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${v}${mark}</text>`).join('')}${vs.map(col).join('')}
${max >= 0 ? `<text x="${Math.min(W - 16, Math.max(l + 16, l + (peak + .5) * w)).toFixed(1)}" y="${Math.min(y(max), base - 2) - 6}" text-anchor="middle" style="font-weight:700;fill:var(--ink)">${max}${mark}</text>` : ''}${b.map((x, i) => i % every ? '' : `<text x="${(l + (i + .5) * w).toFixed(1)}" y="${H - 5}" text-anchor="middle">${x.short}</text>`).join('')}
${b.map((x, i) => `<rect data-i="${i}" x="${(l + i * w).toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${H}" fill="transparent"/>`).join('')}</svg>`;
}
const says = x => `${x.name}: ${x.l.length ? `${plural(x.l.length, 'test')}, average score ${avg(x.l)}%` : 'no test'}`;
function progress(l, first) {
  const { months, out: b } = buckets(l), used = b.filter(x => x.l.length), most = Math.max(...b.map(x => x.l.length)), top = most < 4 ? 4 : most + most % 2, d = used.length > 1 ? avg(used.at(-1).l) - avg(used[0].l) : 0, span = unit === 'day' ? monthName(month, true) : 'every month';
  return `<div class="row" style="align-items:flex-end;gap:14px 26px;margin:14px 0 18px"><fieldset class="seg"><legend class="lab">Show</legend>${[['day', 'Day by day'], ['month', 'Month by month']].map(([v, t]) => `<label><input type="radio" name="unit" value="${v}" ${v === unit ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
<fieldset class="seg"><legend class="lab">Count</legend>${[['all', 'Every attempt'], ['first', 'First attempts only']].map(([v, t]) => `<label><input type="radio" name="count" value="${v}" ${v === count ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
${unit === 'day' ? `<label class="field" style="margin:0"><span>Month</span><select id="mon">${[...months].reverse().map(k => `<option value="${k}" ${k === month ? 'selected' : ''}>${monthName(k, true)}</option>`).join('')}</select></label>` : ''}</div>
${used.length ? `<p id="trend" class="${d > 0 ? 'up' : d < 0 ? 'dn' : ''}"><b>${used.length > 1 ? `${used[0].name}: ${avg(used[0].l)}%. ${used.at(-1).name}: ${avg(used.at(-1).l)}%. ${cap(moved(d))}.` : `${used[0].name}: ${avg(used[0].l)}%. The change shows once there are tests ${unit === 'day' ? 'on another day of this month' : 'in another month'}.`}</b></p>
<h4 class="ch">Average score, ${span}</h4>${columns(b, x => x.l.length ? avg(x.l) : null, 100, '%', `Average score in ${span}. ${used.map(x => `${x.name} ${avg(x.l)}%`).slice(0, 31).join(', ')}.`, 210, v => `var(--b-${band(v)})`)}<ul class="bandkey">${BANDS.map(([k, t]) => `<li><i data-b="${k}"></i>${t}</li>`).join('')}</ul>
<h4 class="ch">Tests finished, ${span}</h4>${columns(b, x => x.l.length || null, top, '', `Tests finished in ${span}. ${used.map(x => `${x.name} ${x.l.length}`).slice(0, 31).join(', ')}.`, 130, () => 'var(--plum)')}
<p id="tip" class="mute small" role="status" style="min-height:1.6em;margin:4px 0 0">Touch a column to see its numbers.</p>
<details class="small"><summary class="linkish">Show the numbers as a table</summary>${table([unit === 'day' ? 'Day' : 'Month', 'Tests finished', 'Average score', 'Best score'], [...used].reverse().map(x => [x.name, x.l.length, `${avg(x.l)}%`, `${Math.max(...x.l.map(pct))}%`]))}</details>` : `<p class="mute">No ${first ? 'first attempt' : 'test'} in ${span}. Choose another month.</p>`}`;
}
const GROUPS = [[0, 19], [20, 39], [40, 59], [60, 79], [80, 100]];
function spread(l) {
  const g = GROUPS.map(([a, b]) => [`${a} to ${b}%`, l.filter(x => pct(x) >= a && pct(x) <= b).length]), m = Math.max(1, ...g.map(x => x[1]));
  return `<ul class="bars tight">${g.map(([t, n]) => `<li><span>${t}</span><div class="trk"><i style="width:${n / m * 100}%;background:var(--b-${band(parseInt(t, 10))})"></i></div><b>${n}</b></li>`).join('')}</ul>`;
}

// ---------- where the mistakes are ----------
const FEW = 5;   // fewer answers than this say little about a topic
export function topicsOf(l) {
  const t = new Map(); for (const x of l) for (const y of x.topics || []) { const o = t.get(y.t) || { t: y.t, r: 0, w: 0, s: 0 }; o.r += y.r; o.w += y.w; o.s += y.s; t.set(y.t, o); }
  const share = o => o.r + o.w ? Math.round(o.w / (o.r + o.w) * 100) : 0; return [...t.values()].map(o => ({ ...o, n: o.r + o.w, pc: share(o) })).sort((a, b) => (b.n >= FEW) - (a.n >= FEW) || b.pc - a.pc || b.w - a.w || a.t.localeCompare(b.t));
}
function topics(l) {
  const all = topicsOf(l), bad = all.filter(o => o.w && o.n >= FEW), old = l.filter(x => !x.topics).length, row = o => `<li><div class="lbl"><span>${esc(o.t)}</span><span>${o.pc}% wrong</span></div><div class="trk"><i style="width:${o.pc}%;background:var(--b-low)"></i></div><small class="mute"><b class="dn">${o.w} wrong</b> and <b class="up">${o.r} right</b>${o.s ? `, ${o.s} left out` : ''}</small></li>`;
  return `${old ? `<p class="mute small">${l.length === old ? (old === 1 ? 'This test was' : 'These tests were') : old === 1 ? 'One older test was' : `${old} older tests were`} finished before the website began to keep topics and wrong questions, so ${old === 1 ? 'it is' : 'they are'} not counted here.</p>` : ''}${bad.length ? `<ul class="bars weak">${bad.slice(0, 8).map(row).join('')}</ul>` : all.length ? `<p class="mute">No topic with at least ${FEW} answers has a mistake yet.</p>` : ''}
${all.length ? `<details class="small"><summary class="linkish">Show all ${plural(all.length, 'topic')} as a table</summary>${table(['Topic', 'Wrong', 'Right', 'Left out', 'Share wrong'], all.map(o => [esc(o.t), rw(o.w), rw(o.r, 1), o.s, o.n ? `${o.pc}%` : '']))}</details>` : ''}`;
}
// Wrong questions with how often they went wrong, and by how many students. "still" means wrong again in the latest attempt.
export function missedOf(l) {
  const latest = new Map(), q = new Map(); for (const x of l) latest.set(`${x.uid}|${x.test}`, x);
  for (const x of l) for (const id of new Set(x.missed)) { const k = `${x.test}:${id}`, o = q.get(k) || { k, n: 0, by: new Set(), still: 0, at: 0 }; o.n++; o.by.add(x.uid); if (latest.get(`${x.uid}|${x.test}`) === x) o.still++; o.at = Math.max(o.at, x.at); q.set(k, o); }
  return [...q.values()].sort((a, b) => b.by.size - a.by.size || b.n - a.n || b.still - a.still || b.at - a.at);
}

const LOTS = 20;
export const analysisPane = (p, o) => withRecords(p, 'Analysis', o, async (d, f) => {
  const c = await catalog(); if (!p.isConnected) return; if (who && !d.who.has(who)) who = '';
  const people = [...d.people].sort((a, b) => a.name.localeCompare(b.name));
  p.innerHTML = `<div class="row between"><h2>Analysis</h2><button class="btn line sm" id="again">Refresh</button></div><p>Type a student’s name to see how they improve and where they make mistakes.</p>
<div class="who"><label class="field" style="margin:0"><span>Student</span><input type="search" id="who" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Type a name or an email"></label><ul id="hits" hidden></ul></div><div id="one"></div>${privacy(f.user)}`;
  $('#again').onclick = f.again; $('#gout').onclick = f.out;
  const field = $('#who'), hits = $('#hits');
  const seek = () => {
    const v = field.value.toLowerCase().trim(), w = v.split(/\s+/), l = v ? people.filter(s => w.every(y => `${s.name} ${s.email}`.toLowerCase().includes(y))) : [];
    hits.hidden = !v; hits.innerHTML = l.slice(0, 8).map(s => `<li><button data-pick="${esc(s.id)}">${face(s)}<span><b>${esc(s.name)}</b><small>${esc(s.email)}, ${plural(d.of(s.id).length, 'test')}</small></span></button></li>`).join('') + (l.length > 8 ? `<li class="mute small">${l.length - 8} more. Type more of the name.</li>` : l.length ? '' : '<li class="mute small">Nobody with this name has logged in.</li>');
    $$('[data-pick]', hits).forEach(x => x.onclick = () => pick(x.dataset.pick));
  };
  const pick = uid => { who = uid; month = ''; field.value = ''; hits.hidden = true; draw(); };
  field.oninput = seek; field.onkeydown = e => { if (e.key === 'Enter') { const x = $('[data-pick]', hits); if (x && !hits.hidden) { e.preventDefault(); pick(x.dataset.pick); } } else if (e.key === 'Escape') { field.value = ''; seek(); } };

  const charts = l => {
    const el = $('#prog'), some = count === 'first' ? l.filter(x => x.nth === 1) : l; el.innerHTML = progress(some, count === 'first');
    $$('[name=unit]', el).forEach(x => x.onchange = () => { unit = x.value; charts(l); $(`[name=unit][value=${unit}]`).focus(); }); $$('[name=count]', el).forEach(x => x.onchange = () => { count = x.value; charts(l); $(`[name=count][value=${count}]`).focus(); });
    if ($('#mon')) $('#mon').onchange = e => { month = e.target.value; charts(l); $('#mon').focus(); };
    const { out: b } = buckets(some), tip = e => { const i = e.target.dataset?.i; if (i) $('#tip').textContent = says(b[i]); }; $$('.cols', el).forEach(s => { s.onpointermove = tip; s.onclick = tip; });
  };
  const questions = (l, one) => {
    const all = missedOf(l), el = $('#miss'); if (!all.length) { el.innerHTML = `<p class="mute">${l.some(x => x.topics) ? 'No wrong answer yet.' : 'Wrong questions appear here from the next test on.'}</p>`; return; }
    el.innerHTML = `<p class="mute small">${one ? 'The ones that went wrong most often come first.' : 'The ones that most students got wrong come first.'}</p><button class="btn line sm" id="mq">Show the questions (${all.length})</button>`;
    let n = 0; const more = async () => {
      const b = $('#mq'); b.disabled = true; b.textContent = 'Loading…'; const part = all.slice(n, n + LOTS), { list } = await questionsByKeys(c, part.map(x => x.k)), got = new Map(list.map(q => [q.key, q])); if (!el.isConnected) return; n += part.length; b.remove();
      const shutN = part.filter(x => !got.has(x.k)).length, times = x => one ? `Wrong ${x.n === 1 ? 'once' : `${x.n} times`}${x.still ? '' : ', right or left out in the latest attempt'}` : `${plural(x.by.size, 'student')} got it wrong`;
      el.insertAdjacentHTML('beforeend', part.map(x => { const q = got.get(x.k); return q ? `<article class="miss"><small><b class="dn">${times(x)}.</b> ${esc([q.topic, q.from].filter(Boolean).join(', '))}</small><div>${rich(q.q)}</div>${q.img ? `<img class="qimg" loading="lazy" src="${esc(q.img)}" alt="Figure for this question">` : ''}<p class="ans"><b>Correct answer:</b> ${rich(q.o[q.a])}</p>${q.x ? `<details><summary class="linkish">Explanation</summary>${rich(q.x)}</details>` : ''}</article>` : ''; }).join('') + (shutN ? `<p class="mute small">${plural(shutN, 'question')} cannot be shown here. The test was removed, or it is locked: open ${esc(c.locks?.[0]?.name || 'the locked content')} on this device first.</p>` : '') + (n < all.length ? `<button class="btn line sm" id="mq">Show ${Math.min(LOTS, all.length - n)} more</button>` : ''));
      if ($('#mq')) $('#mq').onclick = more;
    };
    $('#mq').onclick = more;
  };
  const draw = () => {
    const s = d.who.get(who), l = s ? d.of(s.id) : d.scores, one = $('#one'), sets = s ? d.tests(s.id) : null;
    const rows = s ? [] : d.people.map(x => { const t = d.tests(x.id), m = d.of(x.id); return m.length && { s: x, m, t, a: avg(t.map(g => g[0])), b: avg(t.map(g => g.at(-1))) }; }).filter(Boolean).sort((x, y) => y.b - x.b || y.m.length - x.m.length);
    const right = l.reduce((a, x) => a + x.right, 0), wrong = l.reduce((a, x) => a + x.wrong, 0), time = l.reduce((a, x) => a + x.time, 0), again = sets?.filter(g => g.length > 1) || [], share = right + wrong ? Math.round(right / (right + wrong) * 100) : 0;
    const g = sets || rows.flatMap(r => r.t), firsts = avg(g.map(x => x[0])), lasts = avg(g.map(x => x.at(-1)));
    one.innerHTML = `<div class="who-top" data-tone="${s ? toneOf(s.id) : 'blue'}">${s ? face(s) : `<span class="face">${icon('me')}</span>`}<div><h3>${s ? esc(s.name) : 'All students'}</h3><small>${s ? `${esc(s.email)}. Logged in on ${stamp(s.asked)}` : `${plural(rows.length, 'student')} with a finished test`}</small></div>${l.length ? `<p class="big"><b>${lasts}%</b> in latest attempts</p>` : ''}${s ? '<button class="btn sm" id="every">All students</button>' : ''}</div>
${l.length ? `${tiles([s ? ['Different tests', sets.length, 'blue'] : ['Students with a test', rows.length, 'blue'], ['Tests finished', l.length, 'plum'], ['First attempts', `${firsts}%`, bandTone(firsts)], ['Latest attempts', `${lasts}%`, bandTone(lasts)], ['Answers that were right', right + wrong ? `${share}%` : 'None yet', bandTone(share)], ['Time spent on tests', time < 3600 ? plural(Math.round(time / 60), 'minute') : `${num(Math.round(time / 360) / 10)} hours`, 'teal']])}
${again.length ? `<p style="margin:14px 0 0">${plural(again.length, 'test')} tried again: ${chip(avg(again.map(x => x[0])))} on average at first, ${chip(avg(again.map(x => x.at(-1))))} in the latest attempt.</p>` : ''}
${box('blue', 'me', 'Progress', '<div id="prog"></div>')}
${box('teal', 'grid', 'How the scores spread', `<p class="mute small">Number of tests in each score range, every attempt counted.</p>${spread(l)}`)}
${box('red', 'flag', 'Topics with the most mistakes', topics(l))}
${box('plum', 'book', 'Questions that went wrong', '<div id="miss"></div>')}
${s ? box('leaf', 'test', 'Every test', [...sets].sort((x, y) => y.at(-1).at - x.at(-1).at).map(story).join('')) : box('leaf', 'test', 'Every student', `<p class="mute small">The best latest scores come first. Choose a name to see that student.</p>${table(['Student', 'Tests', 'First attempts', 'Latest attempts', 'Change', 'Last test'], rows.map(r => [`<span class="fc">${face(r.s)}<button class="linkish" data-pick="${esc(r.s.id)}">${esc(r.s.name)}</button></span>`, r.m.length, chip(r.a), chip(r.b), change(r.b - r.a), cell(r.m.at(-1).at)]))}`)}` : `<p class="mute" style="margin-top:14px">${s ? 'No mock test finished after logging in yet.' : 'Nobody has finished a mock test after logging in yet.'}</p>`}`;
    $('#every')?.addEventListener('click', () => pick('')); $$('[data-pick]', one).forEach(x => x.onclick = () => { pick(x.dataset.pick); p.scrollIntoView(); });
    if (l.length) { charts(l); questions(l, !!s); }
  };
  draw();
});
