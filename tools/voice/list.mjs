// Lists every English text that the course reads aloud, in packs: one for each lesson and each talk, and one for the sentences of the website itself.
//   node tools/voice/list.mjs out.json        out.json: { pack: [text, ...] }
import fs from 'fs';
import * as C from '../../assets/js/english-core.js';

const at = p => new URL(`../../${p}`, import.meta.url), read = p => JSON.parse(fs.readFileSync(at(p), 'utf8')), packs = {};
const add = (k, t) => { const x = C.aloud(t); if (/[A-Za-z0-9]/.test(x) && !(packs[k] ||= []).includes(x)) packs[k].push(x); };
const tap = s => /^[A-Za-z][A-Za-z0-9 ,’'.?!-]*$/.test(s) && !/\b(V[1-4]|Level)\b/.test(s);
export const SAYS = ['Sorry, please say it again.', 'I cannot hear you. Please say it again.', 'You can say:', 'No problem. Let us go on.', 'Hello! I am your English friend. Shall we talk?'];
SAYS.forEach(t => add('site', t));
for (const s of read('content/english/talk.json')) s.l.forEach((x, i) => add(`talk-${s.id}`, i % 2 ? x[0][0] : x[0]));
for (const { levels } of [read('content/english/index.json')]) for (const v of levels) for (const L of read(`content/english/level-${v.n}.json`).lessons) {
  const put = t => add(L.id, t); L.e.forEach(x => put(x[0])); L.w.forEach(w => put(w[0])); L.t.forEach(t => t.r.forEach(r => r.forEach(x => !Array.isArray(x) && tap(x) && put(x))));
  if (L.id === 'verbs') put('red');                            // the past form of "read" sounds like this word
  const full = q => { const f = C.finished(q); if (f) put(f); };
  C.ownQuestions(L, 'hi').forEach(full); L.x.forEach((_, i) => full(C.mistakeQuestion(L, i, 'hi'))); L.w.forEach((_, i) => [0, 1].forEach(t => full(C.wordQuestion(L, i, 'hi', Math.random, false, t))));
}
fs.writeFileSync(process.argv[2], JSON.stringify(packs, null, 1)); const all = Object.values(packs).flat(), one = [...new Set(all)], letters = l => l.reduce((n, t) => n + t.length, 0); console.log(Object.keys(packs).length, 'packs,', all.length, 'texts,', letters(all), 'letters, without repetition', one.length, 'texts,', letters(one), 'letters');
