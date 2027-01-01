// Lists every English text that the course reads aloud, in packs: one for each lesson and each talk, and one for the sentences of the website itself.
//   node tools/voice/list.mjs out.json        out.json: { pack: [text, ...] }
import fs from 'fs';
import * as C from '../../assets/js/english-core.js';
import { spoken } from '../../assets/js/english-partner.js';

const at = p => new URL(`../../${p}`, import.meta.url), read = p => JSON.parse(fs.readFileSync(at(p), 'utf8')), packs = {};
const add = (k, t) => { const x = C.aloud(t); if (/[A-Za-z0-9]/.test(x) && !(packs[k] ||= []).includes(x)) packs[k].push(x); };
const tap = s => /^[A-Za-z][A-Za-z0-9 ,’'.?!-]*$/.test(s) && !/\b(V[1-4]|Level)\b/.test(s);
export const SAYS = ['Sorry, please say it again.', 'I cannot hear you. Please say it again.', 'You can say:', 'No problem. Let us go on.', 'Hello! I am your English friend. Shall we talk?',
  'I see. Thank you for telling me.', 'Oh, that is interesting!', 'All right. I understand.', 'Good question! Let us talk about it later.'];
SAYS.forEach(t => add('site', t));
for (const s of read('content/english/talk.json')) s.l.forEach((x, i) => add(`talk-${s.id}`, i % 2 ? x[0][0] : x[0]));
for (const { levels } of [read('content/english/index.json')]) for (const v of levels) for (const L of read(`content/english/level-${v.n}.json`).lessons) {
  const put = t => add(L.id, t); L.e.forEach(x => put(x[0])); L.w.forEach(w => put(w[0])); L.t.forEach(t => t.r.forEach(r => r.forEach(x => !Array.isArray(x) && tap(x) && put(x))));
  if (L.id === 'verbs') put('red');                            // the past form of "read" sounds like this word
  const full = q => { const f = C.finished(q); if (f) put(f); };
  C.ownQuestions(L, 'hi').forEach(full); L.x.forEach((_, i) => full(C.mistakeQuestion(L, i, 'hi'))); L.w.forEach((_, i) => [0, 1].forEach(t => full(C.wordQuestion(L, i, 'hi', Math.random, false, t))));
}
// The open talk: "free" has what the partner says in every talk, each topic has a pack, and the answers to all other things are parted into small packs,
// so that a phone fetches only what is said. Everything that belongs to one answer lies in one pack.
{
  const D = read('content/english/free.json'), MANY = 24, lines = a => [...a.l.map(x => x[0]), ...(a.i || []).map(x => x[0]), ...(a.r || []).flatMap(([, b]) => lines(b))].filter(t => typeof t === 'string' && t[0] !== '@');
  const OFTEN = 'hello again see good bad yes no more why full long next sure lost help there unknown me told idea hi welcome about tell back insay'.split(' '), put = (k, l) => l.forEach(t => add(k, spoken(t)));
  const parts = (k, list) => { let n = 1; for (const l of list) { if (packs[k + n]?.length && packs[k + n].length + l.length > MANY) n++; put(k + n, l); } };
  for (const k of OFTEN) put('free', D.L[k].flatMap(lines));
  for (const t of D.T) put(`free-${t.id}`, [...(t.me ? [t.me[0]] : []), ...t.q.flatMap(q => [q.q[0], ...(q.i || []).map(x => x[0]), ...(q.r || []).flatMap(([, a]) => lines(a))])]);
  parts('free-l', Object.entries(D.L).filter(([k]) => !OFTEN.includes(k)).map(([, l]) => l.flatMap(lines))); parts('free-q', D.Q.map(([, l]) => l.flatMap(lines))); parts('free-m', D.M.map(([, l]) => l.flatMap(lines))); parts('free-p', D.P.map(([, a]) => lines(a)));
}
fs.writeFileSync(process.argv[2], JSON.stringify(packs, null, 1)); const all = Object.values(packs).flat(), one = [...new Set(all)], letters = l => l.reduce((n, t) => n + t.length, 0); console.log(Object.keys(packs).length, 'packs,', all.length, 'texts,', letters(all), 'letters, without repetition', one.length, 'texts,', letters(one), 'letters');
