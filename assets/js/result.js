// What the result page, the exam screen and the Practice page share: the sections of a paper, the bars of a result and the row of an attempted test.
import { esc, num, mins, url, fmtDate, whereName, store } from './core.js';

const uniq = a => [...new Set(a)];
// Sections of a paper: its topics, or the part before ":" when a paper has many small topics
export function sections(qs, full) {
  let s = qs.map(q => q.topic || 'General'); if (uniq(s).length > 6) s = s.map(x => x.split(': ')[0]);
  const n = uniq(s).length, runs = s.filter((x, i) => !i || s[i - 1] !== x).length;
  return n > 1 && qs.length / n >= 5 && (full || runs === n) ? s : null;
}
// The name of the part each question stands in: its section, or its topic in a paper without sections
export const partOf = run => sections(run.qs, run.full) || run.qs.map(q => q.topic || 'General');

const bar = (r, w, n) => `<div class="mix" aria-hidden="true"><i class="c" style="width:${r / n * 100}%"></i><i class="w" style="width:${w / n * 100}%"></i></div>`;
const counts = (r, w, s) => `${r} right, ${w} wrong, ${s} skipped`;
const time = s => mins(s >= 600 ? Math.round(s / 60) * 60 : Math.round(s));   // from ten minutes on, whole minutes

// Right, wrong, skipped, marks and time of every section. The topics of a section open below it
export function partBars(run) {
  const topic = run.qs.map(q => q.topic || 'General'), sec = sections(run.qs, run.full), part = sec || topic, by = {}, names = uniq(part); if (names.length < 2) return '';
  const add = (o, i) => { o.n++; o.u += run.used[i] || 0; if (run.ans[i] != null) run.ans[i] === run.qs[i].a ? o.r++ : o.w++; }, one = (o, k) => o[k] ||= { n: 0, r: 0, w: 0, u: 0, t: {} };
  run.qs.forEach((_, i) => { const o = one(by, part[i]); add(o, i); if (sec) add(one(o.t, topic[i]), i); });
  const list = o => Object.entries(o).sort((a, b) => a[1].r / a[1].n - b[1].r / b[1].n), short = (k, p) => k.startsWith(p + ': ') ? k.slice(p.length + 2) : k;
  const li = ([k, o]) => `<li><div class="lbl"><b>${esc(k)}</b><span>${num(o.r * run.marks - o.w * run.neg)} of ${num(o.n * run.marks)}</span></div>${bar(o.r, o.w, o.n)}<p>${counts(o.r, o.w, o.n - o.r - o.w)}${o.u >= 1 ? `. Time ${time(o.u)}` : ''}</p>${Object.keys(o.t).length > 1 ? `<details><summary>Topics, weakest first</summary><ul>${list(o.t).map(([t, x]) => `<li><b>${esc(short(t, k))}</b><span>${counts(x.r, x.w, x.n - x.r - x.w)}</span></li>`).join('')}</ul></details>` : ''}</li>`;
  return `<h2 style="margin-bottom:14px">${sec ? 'Section by section' : 'By topic'}</h2><ul class="bars parts">${(sec ? names.map(k => [k, by[k]]) : list(by)).map(li).join('')}</ul>`;
}

// ---------- attempted tests ----------
export const clockTime = ts => new Date(ts).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
export const reviewLink = a => store.hasTaken(a.ts) ? url('test.html', { mode: 'review', at: a.ts }) : '';
// Practice from the lists of wrong, saved or skipped questions is not a test
export const attempted = () => store.state().attempts.filter(a => !a.kind || ['test', 'mix', 'daily'].includes(a.kind)).reverse();
export function attemptItem(c, a) {
  const t = a.id && c.tests.find(x => x.id === a.id), go = reviewLink(a), n = a.right + a.wrong + a.skip, pc = a.max > 0 ? Math.max(0, Math.round(a.score / a.max * 100)) : 0;
  return `<li class="item" data-tone="${(t && c.sec[t.section]?.tone) || 'blue'}"><span class="spine q">${pc}%</span><div><h3>${go ? `<a href="${go}">${esc(a.title)}</a>` : esc(a.title)}</h3></div><div class="acts"></div>
<div class="meta"><div class="att">${bar(a.right, a.wrong, n || 1)}</div><span><b>${num(a.score)}</b> of ${num(a.max)}</span><span>${counts(a.right, a.wrong, a.skip)}</span><span>${fmtDate(a.date)}${a.ts ? `, ${clockTime(a.ts)}` : ''}</span><span>Time ${time(a.time || 0)}</span>${t ? `<span>${esc(whereName(c, t))}</span>` : ''}${go ? '' : `<span>Only the score of this attempt was kept.${t ? ` <a href="${url('test.html', { id: a.id })}">Take it again</a>` : ''}</span>`}</div></li>`;
}
