// What the English course adds to its level tests in the test player: the lock before a test, a line on the start page, and the way on after the result.
import { url, esc, store } from './core.js';
import { hasKey } from './lock.js';
import * as C from './english-core.js';
import { T, lang, mean, lamp, confetti } from './english-ui.js';

document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="assets/css/english.css?v=1">');
let levels; const e = () => store.english(), lesson = id => url('english.html', { l: id }), say = (tag, text) => `<${tag} lang="${lang}">${text}</${tag}>`;

// The reason why a test is shut, as the parts of an empty page, or nothing when it is open
export async function gate(c, t) {
  levels ||= (await fetch('content/english/index.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })).levels;
  const v = levels[t.course - 1]; if (C.testOpen(v, e(), !!c.owner && hasKey(c.owner))) return null;
  const next = C.nextStep({ levels }, e());
  return [say('span', T.tShut(t.course)), say('span', `${T.testWait}। ${T.doneN(C.doneIn(v, e()), v.lessons.length)}।`), next?.lesson ? lesson(next.lesson.id) : 'english.html', say('span', T.gateB)];
}
export const start = t => `<p class="en-note" lang="${lang}" style="margin:0">${T.tStart(t.course, levels.length)}</p>`;

export const more = ways => `<details class="en-more"><summary lang="${lang}">${T.tMore}</summary><div class="setup">${ways}</div></details>`;

// "topics" holds the counts of the result page: { lesson title: { n, r } }
export function outcome(t, r, topics) {
  const n = t.course, v = levels[n - 1], need = Math.ceil(t.count * C.PASS / 100), again = `<a class="btn line" href="english.html">${T.course}</a>`;
  if (r.right >= need) {
    const to = levels[n], first = to?.lessons.find(l => !C.lessonDone(e(), l.id)) || to?.lessons[0], wins = store.state().attempts.filter(a => a.id === t.id && a.max && a.score / a.max >= C.PASS / 100).length;
    if (wins === 1) confetti();
    return `<section class="panel en-won" data-tone="${to?.tone || v.tone}" lang="${lang}"><div class="en-big">${lamp('lit')}</div><div><h2>${T.tWin(n)}</h2><p>${T.tWinP(n, !to)}</p><div class="row">${to ? `<a class="btn" href="${lesson(first.id)}">${T.tGo(to.n)}</a>` : again}<a class="btn line" href="${url('english.html', { do: 'cert', n })}">${T.cert(n)}</a></div></div></section>`;
  }
  const weak = Object.entries(topics).filter(([, x]) => x.r < x.n).sort((a, b) => a[1].r / a[1].n - b[1].r / b[1].n || b[1].n - a[1].n).map(([k]) => v.lessons.find(l => l.en === k)).filter(Boolean).slice(0, 6);
  return `<section class="panel" data-tone="${v.tone}" lang="${lang}"><h2>${T.notT}</h2><p>${C.levelPassed(e(), n) ? T.tKeep(n) : T.tLose(need - r.right)}</p>${weak.length ? `<ul class="en-less">${weak.map(l => `<li><a href="${lesson(l.id)}"><span class="en-no">${lamp()}</span><span class="en-n"><b>${esc(mean(l.or, l.hi))}</b><small lang="en">${esc(l.en)}</small></span></a></li>`).join('')}</ul>` : ''}<div class="row">${again}</div></section>`;
}
