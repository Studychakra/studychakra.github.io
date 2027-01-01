// Builds the English course from the text files in tools/english. Runs on a computer with Node 20 or newer, not on the website.
//   node tools/english.mjs        checks the text, then writes content/english, the six level tests and their place in content/catalog.json
//   node tools/english.mjs pdf    also prints the book of every level to content/pdf (needs Playwright with Chromium; FONT_CSS may name a style sheet with the fonts.
//                                 With one file for each weight, 400, 600 and 800, a book is four times smaller than with the variable fonts)
//
// A level file has one line for each thing, and its parts are divided by " | ". Text in both languages is written Odia ~ Hindi.
//   L English | Odia | Hindi | about, Odia | about, Hindi        the level
//   @ id | English | Odia | Hindi                                 a lesson begins
//   k syn, ant, pair, one, idiom or spell                         what the last part of its word lines is
//   o Odia paragraph, and below it: h the same in Hindi
//   T heading | heading …, and below it: r cell | cell …          a table
//   e English | Odia | Hindi                                      an example
//   x wrong sentence | right sentence | why, Odia | why, Hindi
//   w word | Odia | Hindi | synonym, opposite, example, definition, meaning or wrong spellings
//   q question | right | wrong | wrong | wrong | why, Odia | why, Hindi        ___ is a gap, {Odia ~ Hindi} is shown in the chosen language,
//                                                                             and "= Odia ~ Hindi" asks for the English of a sentence
//   t lesson id | the same parts as q                             a question of the level test
// talk.txt has scenes: S id | level | English | Odia | Hindi, then lines b (the website speaks) and u (the learner answers), each English | Odia | Hindi.
// In a u line " / " divides the answers that are accepted, and * stands for any words.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = f => path.join(root, f), LEVELS = 6, TONES = ['blue', 'leaf', 'red', 'plum', 'teal', 'gold'];

// Words that mean nearly the same. A question made from a word list never offers one of them as a wrong answer for the other.
const NEAR = {
  synonyms: [['small', 'brief'], ['honest', 'correct'], ['clever', 'eager'], ['fast', 'brief']],
  antonyms: [['increase', 'expand'], ['success', 'profit', 'win'], ['strong', 'bold'], ['good', 'polite'], ['high', 'maximum'], ['full', 'scarcity'], ['advance', 'arrival']],
  'advanced-words': [['amicable', 'benevolent'], ['condemn', 'rebuke'], ['hazardous', 'lethal'], ['indispensable', 'inevitable'], ['meticulous', 'prudent', 'vigilant', 'frugal'], ['obstacle', 'adversity'], ['candid', 'lucid', 'impartial']],
  'phrasal-verbs': [['give up', 'give in', 'break down'], ['find out', 'come across', 'look for'], ['look after', 'bring up']],
  'first-words': [['food', 'rice'], ['tomorrow', 'yesterday']], 'office-words': [['permission', 'approval'], ['tax', 'revenue'], ['notice', 'scheme']]
};

// A danda right after an English word looks like the letter l ("are।"), so a space that does not break keeps them apart. An ending such as -ing stays on one line.
const nfc = s => s.normalize('NFC').trim().replace(/([A-Za-z0-9])।/g, '$1\u00a0।').replace(/(^|[\s(“"+])-(?=[A-Za-z])/g, '$1-\u2060'), two = c => { const p = c.split('~').map(nfc); return p.length === 2 ? p : nfc(c); };
const HI = /[\u0900-\u0963\u0966-\u097F]/, OR = /[\u0B00-\u0B7F]/;
// A question for both languages: a plain string, or the same string with {Odia ~ Hindi} in it
const ask = q => { q = nfc(q); if (q[0] === '=') { const [o, h] = q.slice(1).split('~').map(nfc); q = `{ଇଂରାଜୀରେ କୁହନ୍ତୁ: “${o}” ~ अंग्रेज़ी में कहिए: “${h}”}`; } return q.replaceAll('___', '______'); };
const inOne = (s, i) => s.replace(/\{([^{}~]*)~([^{}~]*)\}/g, (_, o, h) => (i ? h : o).trim()), both = s => s.replace(/\{([^{}~]*)~([^{}~]*)\}/g, (_, o, h) => `${o.trim()} / ${h.trim()}`);

const bad = []; let where = '';
const check = (ok, what) => { if (!ok) bad.push(`${where}: ${what}`); };
function question(p) {
  check(p.length === 7, `a question needs 7 parts and has ${p.length}`); if (p.length !== 7) return null;
  let o = p.slice(1, 5).map(nfc), a = 0, q = ask(p[0]);
  for (const i of [0, 1]) check(new Set(o.map(x => inOne(x, i).toLowerCase())).size === 4 || new Set(o.map(x => inOne(x, i))).size === 4 && /^(Which|Choose)/.test(q), `options repeat in “${p[0]}”`);
  const fixed = [...o].sort().join('') === 'ABCD'; if (fixed) { a = 'ABCD'.indexOf(o[0]); const m = /^(.+?): \(A\) (.+?) \(B\) (.+?) \(C\) (.+?) \(D\) (.+)$/.exec(q); check(m, `the parts (A) to (D) are missing in “${p[0]}”`); if (!m) return null; o = m.slice(2).map(x => x.replace(/\.$/, '')); q = `${m[1]}: ${m.slice(2).filter(x => x !== 'No error').join(' / ')}`; }
  check(p[5] && !HI.test(p[5]), `Hindi letters in the Odia reason: ${p[5]}`); check(p[6] && !OR.test(p[6]), `Odia letters in the Hindi reason: ${p[6]}`);
  return { q, o, a, or: nfc(p[5]), hi: nfc(p[6]), fixed };
}
function level(n) {
  const file = `tools/english/level-${n}.txt`, out = { n, lessons: [], test: [] }; let L = null, T = null;
  fs.readFileSync(at(file), 'utf8').split('\n').forEach((line, i) => {
    if (!line.trim()) return; where = `${file}:${i + 1}`;
    const k = line[0], r = line.slice(2), p = r.split('|').map(nfc); check(line[1] === ' ', 'a line starts with its letter and a space');
    if (k === 'L') Object.assign(out, { en: p[0], or: p[1], hi: p[2], ao: p[3], ah: p[4] });
    else if (k === '@') { check(p.length === 4, 'a lesson needs 4 parts'); L = { id: p[0], en: p[1], or: p[2], hi: p[3], p: [], t: [], e: [], x: [], w: [], q: [] }; out.lessons.push(L); }
    else if (k === 'k') L.k = p[0];
    else if (k === 'o') { check(!HI.test(r), 'Hindi letters in an Odia paragraph'); L.p.push([nfc(r)]); }
    else if (k === 'h') { check(!OR.test(r) && L.p.at(-1).length === 1, 'a Hindi paragraph stands below its Odia one'); L.p.at(-1).push(nfc(r)); }
    else if (k === 'T') { T = { h: r.split('|').map(two), r: [] }; L.t.push(T); }
    else if (k === 'r') { const c = r.split('|').map(two); check(c.length === T.h.length, 'the row has another number of cells than the heading'); T.r.push(c); }
    else if (k === 'e') { check(p.length === 3 && !OR.test(p[0]) && OR.test(p[1]) && HI.test(p[2]), 'an example is English | Odia | Hindi'); L.e.push(p); }
    else if (k === 'x') { check(p.length === 4, 'a mistake needs 4 parts'); L.x.push(p); }
    else if (k === 'w') { check(p.length === (L.k ? 4 : 3) && OR.test(p[1]) && HI.test(p[2]), 'the word line has another number of parts'); L.w.push(p); }
    else if (k === 'q') { const q = question(p); if (q) L.q.push(q); }
    else if (k === 't') { const q = question(p.slice(1)), l = out.lessons.find(x => x.id === p[0]); check(l, `no lesson ${p[0]}`); if (q && l) out.test.push({ ...q, t: l.en }); }
    else check(false, `unknown line ${k}`);
  });
  for (const l of out.lessons) {
    where = `${file} ${l.id}`; check(l.p.length && l.p.every(x => x.length === 2), 'every paragraph needs both languages'); check(l.e.length >= 6 || l.w.length >= 12, 'too few examples'); check(l.q.length >= 4, 'too few questions');
    const words = new Set(l.w.map(w => w[0])); check(words.size === l.w.length, 'a word is there twice');
    l.near = NEAR[l.id] || []; for (const w of l.near.flat()) check(words.has(w), `NEAR names “${w}”, which is not in the list`);
  }
  where = file; check(out.test.length === 25, `${out.test.length} test questions`); return out;
}
function talk() {
  const S = []; let s = null;
  fs.readFileSync(at('tools/english/talk.txt'), 'utf8').split('\n').forEach((line, i) => {
    if (!line.trim()) return; where = `tools/english/talk.txt:${i + 1}`; const k = line[0], p = line.slice(2).split('|').map(nfc);
    if (k === 'S') { s = { id: p[0], n: +p[1], en: p[2], or: p[3], hi: p[4], l: [] }; S.push(s); return; }
    check((k === 'b' || k === 'u') && p.length === 3 && OR.test(p[1]) && HI.test(p[2]) && !OR.test(p[2]), 'a line is b or u, then English | Odia | Hindi');
    check((s.l.length % 2 ? 'u' : 'b') === k, 'the website and the learner speak by turns');
    s.l.push(k === 'b' ? p : [p[0].split(' / ').map(nfc), p[1], p[2]]);
  });
  return S;
}

// The open talk, free.txt: what every line means is told at the top of that file.
// { L: lines by name, S: [sign, words], Q and M: [words, [answer, ...], topic], P: [words, answer], T: topics, hard: [how many of M are grave, how many are events and feelings] }. An answer is { l: [line, ...], i: [what the learner could say] }.
function free() {
  const F = { L: {}, S: [], Q: [], M: [], P: [], T: [], hard: [] }, file = 'tools/english/free.txt', made = new Set(), named = []; let list = null, last = null, topic = null, q = null;
  const line = p => { check(p.length === 3 && !OR.test(p[0]) && !HI.test(p[0]) && OR.test(p[1]) && !HI.test(p[1]) && HI.test(p[2]) && !OR.test(p[2]), `a line is English | Odia | Hindi: ${p.join(' | ').slice(0, 60)}`); for (const x of p) check(/[.?!।:]\}?$/.test(x), `no mark at the end: ${x}`); return p; };
  // A question at the end stands alone, so that it can be left out. "Please tell me more." is a question, too.
  const parts = p => { const cut = p.map(x => /^(.*[.!?।:]\}?)\s+([^.!?।]+[?.।!])$/.exec(x)); if (!cut[0] || !/\?$|^Please tell me/.test(cut[0][2])) return [line(p)]; check(cut.every(Boolean), `the question at the end is not in all languages: ${p[0]}`); return cut.every(Boolean) ? [line(cut.map(x => x[1])), line(cut.map(x => x[2]))] : []; };
  const answer = p => ({ l: p[0][0] === '@' ? (named.push([where, p[0].slice(1)]), [p[0]]) : parts(p) }), words = w => { check(w && !/[A-Z.?;:]|\d/.test(w.replace(/[a-z_]\?(?=[\s/,$]|$)/g, '')), `words: ${w}`); return w; };
  fs.readFileSync(at(file), 'utf8').split('\n').forEach((text, i) => {
    if (!text.trim() || text[0] === '#') return; where = `${file}:${i + 1}`; const k = text[0], p = text.slice(2).split('|').map(nfc); if (p[0] === '') p.shift(); check(k === '!' || text[1] === ' ', 'a line starts with its sign and a space');
    if (k === 'L') { list = F.L[p[0]] ||= []; list.push(last = answer(p.slice(1))); }
    else if (k === 'Q' || k === 'M') { check(!made.has(k + p[0]), `twice: ${p[0]}`); made.add(k + p[0]); list = [last = answer(p[1][0] === '@' ? p.slice(1) : p.slice(1, 4))]; F[k].push([words(p[0]), list, ...(p[4] ? [p[4]] : [])]); }
    else if (k === '&') list.push(last = answer(p));
    else if (k === '>') last.l.push(line(p));
    else if (k === '!') F.hard.push(F.M.length);
    else if (k === 'S') F.S.push([p[0], words(p[1])]);
    else if (k === 'P') { last = answer(p.slice(1)); list = [last]; F.P.push([words(p[0]), last]); }
    else if (k === 'T') { check(p.length === 4, 'a topic has an id and a name'); topic = { id: p[0], n: p.slice(1), q: [] }; F.T.push(topic); }
    else if (k === '+') topic.me = line(p);
    else if (k === '?') { q = { q: line(p), i: [], r: [] }; check(/\?$/.test(p[0]), 'a question ends with ?'); topic.q.push(q); last = q; }
    else if (k === '=') { last = answer(p[1][0] === '@' ? p.slice(1) : p.slice(1, 4)); list = [last]; q.r.push([words(p[0]), last, ...(p[4] ? [p[4]] : [])]); }
    else if (k === '-') (last.i ||= []).push(line(p));
    else if (k === '~') { check(last !== q && /\?$|^Please tell me/.test(last.l?.at(-1)[0] || ''), 'a reaction stands behind a question'); (last.r ||= []).push([words(p[0]), answer(p[1][0] === '@' ? p.slice(1) : p.slice(1, 4))]); }
    else check(false, `unknown sign ${k}`);
  });
  for (const [w, id] of named) { where = w; check(F.L[id], `no line @${id}`); } where = file; check(F.hard.length === 2, 'there are two lines with !'); const ids = new Set(F.T.map(t => t.id)); for (const r of [...F.Q, ...F.M, ...F.T.flatMap(t => t.q.flatMap(x => x.r))]) check(!r[2] || ids.has(r[2].split(' ')[0]), `no topic ${r[2]}`);
  for (const t of F.T) check(t.me && t.q.length >= 3 && t.q.every(x => x.i.length), `the topic ${t.id} is not complete`); return F;
}

const levels = Array.from({ length: LEVELS }, (_, i) => level(i + 1)), scenes = talk(), open = free();
where = 'course'; const ids = levels.flatMap(l => l.lessons.map(x => x.id)); check(new Set(ids).size === ids.length, 'a lesson id is there twice');
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }

const write = (f, o) => { fs.mkdirSync(path.dirname(at(f)), { recursive: true }); fs.writeFileSync(at(f), typeof o === 'string' ? o : JSON.stringify(o)); return f; };
const short = l => ({ id: l.id, en: l.en, or: l.or, hi: l.hi, ...(l.w.length ? { w: l.w.length } : {}) });
write('content/english/index.json', { levels: levels.map(l => ({ n: l.n, en: l.en, or: l.or, hi: l.hi, ao: l.ao, ah: l.ah, tone: TONES[l.n - 1], lessons: l.lessons.map(short) })), talk: scenes.map(({ l, ...s }) => ({ ...s, turns: l.length / 2 })) });
write('content/english/talk.json', scenes);
write('content/english/free.json', open);
const slim = q => [q.q, q.o, q.a, q.or, q.hi, ...(q.fixed ? [1] : [])];
for (const l of levels) write(`content/english/level-${l.n}.json`, { n: l.n, lessons: l.lessons.map(({ near, k, ...x }) => ({ ...x, ...(k ? { k } : {}), ...(near.length ? { near } : {}), q: x.q.map(slim) })) });

// A small dictionary for the page "My sentence": every sentence and word of the course with its meaning. TABLES names the tables that hold words: lesson, columns with English, column with the meaning.
const TABLES = { people: [[0], 1], 'my-your': [[1], 2], 'there-is': [[0], 1], verbs: [[0, 2, 3, 4], 1], 'me-him': [[1], 2], 'can-must': [[0], 1], questions: [[0], 1], prepositions: [[0], 1], joining: [[0], 1] };
const dict = { s: {}, w: {} }, learn = (o, k, v) => { k = k.toLowerCase().replace(/’/g, "'").replace(/[.?!,]/g, '').trim(); if (k && !o[k]) o[k] = v; };
for (const l of levels) for (const x of l.lessons) {
  for (const e of x.e) learn(dict.s, e[0], [e[1], e[2]]);
  for (const w of x.w) learn(dict.w, w[0], [w[1], w[2]]);
  if (TABLES[x.id]) for (const r of x.t[0].r) for (const c of TABLES[x.id][0]) if (typeof r[c] === 'string' && Array.isArray(r[TABLES[x.id][1]])) for (const w of r[c].split(',')) learn(dict.w, w, r[TABLES[x.id][1]]);
}
for (const s of scenes) s.l.forEach((t, i) => learn(dict.s, i % 2 ? t[0][0] : t[0], [t[1], t[2]]));
write('content/english/words.json', dict);

// The level tests are ordinary tests of the website, so their scores reach the Owner desk. Every place A to D is right equally often.
function rng(seed) { let h = 2166136261; for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mix = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const testId = n => `english-level-${n}`;
for (const l of levels) {
  const r = rng(testId(l.n)), free = l.test.filter(q => !q.fixed).length, places = mix(Array.from({ length: free }, (_, i) => i % 4), r);
  write(`content/tests/${testId(l.n)}.json`, { questions: l.test.map((q, i) => {
    let o = q.o.map(both), a = q.a; if (!q.fixed) { a = places.pop(); const w = mix(o.slice(1), r); o = [...w.slice(0, a), o[0], ...w.slice(a)]; }
    return { id: `q${i + 1}`, q: both(q.q).replace(/^ଇଂରାଜୀରେ କୁହନ୍ତୁ: (“.+?”) \/ अंग्रेज़ी में कहिए: (“.+?”)$/, 'Choose the correct English.\n$1\n$2'), o, a, x: `${q.or}\n${q.hi}`, t: q.t };
  }) });
}

// ---------- the book of every level ----------
// The pages are A5, so the letters are large enough on a phone. On paper, two pages fit on one A4 sheet.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pages = {};
if (process.argv[2] === 'pdf') {
  const { createRequire } = await import('node:module'), { chromium } = createRequire(import.meta.url)('playwright'), browser = await chromium.launch();
  const css = process.env.FONT_CSS ? fs.readFileSync(process.env.FONT_CSS, 'utf8') : '', HEX = { blue: '#2338c4', leaf: '#0b7650', red: '#c42a1b', plum: '#8c1d68', teal: '#0a6f83', gold: '#8a5a00' }, KIND = { syn: 'Same meaning', ant: 'Opposite', pair: 'Example', one: 'Meaning in English', idiom: 'Meaning in English', spell: 'Wrong spellings' };
  const cell = c => Array.isArray(c) ? `<span class="o">${esc(c[0])}</span><span class="h">${esc(c[1])}</span>` : esc(c), say = s => inOneHtml(s);
  function inOneHtml(s) { return esc(both(s)).replaceAll('______', '<u>&emsp;&emsp;&emsp;</u>'); }
  for (const l of levels) {
    let turn = 0; const key = [], ex = (qs, r, tag) => { const places = mix(qs.filter(q => !q.fixed).map(() => turn++ % 4), r); return `<ol class="q">${qs.map((q, i) => { let o = q.o, a = q.a; if (!q.fixed) { a = places.pop(); const w = mix(o.slice(1), r); o = [...w.slice(0, a), o[0], ...w.slice(a)]; } key.push([tag, i + 1, 'ABCD'[a]]); return `<li><p>${say(q.q)}</p><div class="op">${o.map((x, j) => `<span><b>${'ABCD'[j]}</b> ${say(x)}</span>`).join('')}</div></li>`; }).join('')}</ol>`; };
    const lesson = (x, i) => `<section class="ls"><h2><i>${i + 1}</i>${esc(x.en)}<small>${esc(x.or)}<br>${esc(x.hi)}</small></h2>
${x.p.map(p => `<p class="o">${esc(p[0])}</p><p class="h">${esc(p[1])}</p>`).join('')}
${x.t.map(t => `<table${t.r.length < 9 ? ' class="k"' : ''}><thead><tr>${t.h.map(c => `<th>${cell(c)}</th>`).join('')}</tr></thead><tbody>${t.r.map(r => `<tr>${r.map(c => `<td>${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`).join('')}
${x.w.length ? `<table class="w"><thead><tr><th>English</th><th>ଓଡ଼ିଆ</th><th>हिन्दी</th>${x.k ? `<th>${KIND[x.k]}</th>` : ''}</tr></thead><tbody>${x.w.map(w => `<tr><td><b>${esc(w[0])}</b></td><td>${esc(w[1])}</td><td>${esc(w[2])}</td>${x.k ? `<td>${esc(w[3])}</td>` : ''}</tr>`).join('')}</tbody></table>` : ''}
${x.e.length ? `<h3>Examples <span>ଉଦାହରଣ / उदाहरण</span></h3><table class="e"><tbody>${x.e.map(e => `<tr><td><b>${esc(e[0])}</b></td><td>${esc(e[1])}</td><td>${esc(e[2])}</td></tr>`).join('')}</tbody></table>` : ''}
${x.x.length ? `<h3>Common mistakes <span>ସାଧାରଣ ଭୁଲ / आम ग़लतियाँ</span></h3><div class="xs">${x.x.map(m => `<div><p class="no">${say(m[0])}</p><p class="yes">${say(m[1])}</p><p class="why">${esc(m[2])} <span class="h">${esc(m[3])}</span></p></div>`).join('')}</div>` : ''}
<h3>Practice <span>ଅଭ୍ୟାସ / अभ्यास</span></h3>${ex(x.q, rng('book' + x.id), i + 1)}</section>`;
    const body = l.lessons.map(lesson).join(''), test = `<section class="ls end"><h2>Level ${l.n} test</h2><p class="o">ସ୍ତର ପରୀକ୍ଷା ୱେବସାଇଟ୍‌ରେ ଅଛି। ସବୁ ପାଠ ଶେଷ କରି ୨୫ଟି ପ୍ରଶ୍ନରୁ ୧୫ଟି ଠିକ୍ କଲେ ${l.n < LEVELS ? `Level ${l.n + 1} ଖୋଲିବ` : 'କୋର୍ସ ଶେଷ ହେବ'}।</p><p class="h">लेवल की परीक्षा वेबसाइट पर है। सारे पाठ पूरे करके 25 में से 15 सवाल सही करने पर ${l.n < LEVELS ? `Level ${l.n + 1} खुलेगा` : 'कोर्स पूरा होगा'}।</p><p>studychakra.github.io/english.html</p></section>`;
    const groups = [...new Set(key.map(k => k[0]))], answers = `<section class="ls"><h2>Answers<small>ଉତ୍ତର / उत्तर</small></h2><div class="key">${groups.map(g => `<p><b>Lesson ${g}</b> ${key.filter(k => k[0] === g).map(k => `${k[1]} ${k[2]}`).join(', ')}</p>`).join('')}</div></section>`;
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>English from zero, level ${l.n}: ${esc(l.en)}</title>${css ? '' : '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Odia:wght@400..800&family=Anek+Devanagari:wght@400..800&display=block">'}<style>${css}
@page { size: A5; margin: 10mm 10mm 12mm } * { box-sizing: border-box } :root { --c: ${HEX[TONES[l.n - 1]]} } body { margin: 0; font: 400 11pt/1.5 "Anek Odia", "Anek Devanagari", sans-serif; color: #1a1744; -webkit-print-color-adjust: exact }
p { margin: 0 0 3.5pt; padding-top: 1.5pt; break-inside: avoid } .cover { break-after: page; height: 186mm; display: flex; flex-direction: column } .cover .top { background: #1a1744; color: #fff; padding: 9mm 8mm 7mm; border-radius: 4mm } .cover h1 { font-size: 31pt; line-height: 1; margin: 0 0 3mm; font-weight: 800 } .cover .lv { font-size: 14pt; color: #ffc629; font-weight: 700; margin: 0 0 2mm } .cover .tt { font-size: 13pt; margin: 0 } .cover ol { columns: 2; column-gap: 6mm; padding-left: 6mm; margin: 5mm 0 0; font-size: 10pt } .cover li { break-inside: avoid; margin-bottom: 1.4mm; padding-left: .5mm } .cover li b { display: block; line-height: 1.25 } .cover li span { color: #4b4975; font-size: 9pt } .cover .foot { margin-top: auto; color: #4b4975; font-size: 9pt; border-top: 1.5pt solid #1a1744; padding-top: 3mm }
.ls { margin-bottom: 7mm } .end { break-inside: avoid } .ls + .ls { border-top: 1.5pt solid #1a1744; padding-top: 6mm } h2 { break-inside: avoid; text-wrap: balance; font-size: 17pt; line-height: 1.15; margin: 0 0 4mm; display: grid; grid-template-columns: auto 1fr; column-gap: 4mm; align-items: center; break-after: avoid } h2 i { font-style: normal; background: var(--c); color: #fff; border-radius: 50%; width: 11mm; height: 11mm; display: grid; place-items: center; font-size: 14pt; padding-top: 1mm } h2 small { grid-column: 1 / -1; font-size: 11.5pt; font-weight: 500; color: #4b4975; line-height: 1.4; margin-top: 1.5mm }
h3 { font-size: 12.5pt; margin: 5mm 0 1.5mm; color: var(--c); break-after: avoid } h3 span { font-weight: 500; font-size: 10pt; color: #4b4975; margin-left: 2mm } .h { color: #4b4975 } td .o, td .h, th .o, th .h { display: block } td .h, th .h { font-size: 9.6pt }
table { border-collapse: collapse; width: 100%; margin: 3mm 0; font-size: 10.2pt; line-height: 1.38 } th, td { text-align: left; vertical-align: top; padding: 1.5mm 2mm; border-bottom: .6pt solid #c9cae4 } th { background: #eef0fb; font-weight: 650 } tr, .k { break-inside: avoid } .e td { width: 33.3% } .w td { width: 25% }
.xs { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm 5mm } .xs div { break-inside: avoid; border-left: 2.2pt solid var(--c); padding-left: 3mm } .xs p { margin: 0 } .no { color: #c22717; text-decoration: line-through } .yes { color: #0b7650; font-weight: 650 } .why { font-size: 9.6pt }
.q { margin: 2mm 0 0; padding-left: 6mm } .q li { break-inside: avoid; margin-bottom: 2.6mm } .q p { margin: 0 0 .6mm } .op { display: grid; grid-template-columns: 1fr 1fr; gap: 0 4mm; font-size: 10.2pt } .op b { color: var(--c) } .key { columns: 2; column-gap: 6mm } .key p { break-inside: avoid; margin-bottom: 2mm } u { text-decoration-color: #4b4975 }</style></head><body>
<section class="cover"><div class="top"><p class="lv">Level ${l.n} of ${LEVELS}: ${esc(l.en)}</p><h1>English from zero</h1><p class="tt">${esc(l.or)}<br>${esc(l.hi)}</p></div><p style="margin:5mm 0 0">${esc(l.ao)}</p><p class="h">${esc(l.ah)}</p><ol>${l.lessons.map(x => `<li><b>${esc(x.en)}</b><span>${esc(x.or)}</span></li>`).join('')}</ol><p class="foot">studychakra.github.io/english.html<br>ପାଠ ଶୁଣିବା, ଖେଳିବା ଓ କହିବା ପାଇଁ ୱେବସାଇଟ୍ ଖୋଲନ୍ତୁ। सुनने, खेलने और बोलने के लिए वेबसाइट खोलिए।</p></section>${body}${answers}${test}</body></html>`;
    const page = await browser.newPage(); await page.setContent(html, { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready);
    const fonts = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family)); if (!fonts.some(f => /Odia/.test(f)) || !fonts.some(f => /Devanagari/.test(f))) throw new Error('The fonts did not load');
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: `<div style="width:100%;font-size:7.5px;padding:0 10mm;display:flex;justify-content:space-between;color:#4b4975;font-family:'Liberation Sans',Arial,sans-serif"><span>Study Chakra, English from zero, level ${l.n}</span><span class="pageNumber"></span></div>` });
    fs.writeFileSync(at(`content/pdf/${testId(l.n)}.pdf`), pdf); if (process.env.KEEP_HTML) fs.writeFileSync(path.join(process.env.KEEP_HTML, `level-${l.n}.html`), html);
    pages[l.n] = (pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) || []).length; await page.close();
  }
  await browser.close();
}

// ---------- the place in the content list ----------
const file = at('content/catalog.json'), c = JSON.parse(fs.readFileSync(file)), day = new Date().toISOString().slice(0, 10), before = JSON.stringify([c.sections, c.tests, c.materials]);
const put = (list, x) => { const i = list.findIndex(y => y.id === x.id); if (i < 0) list.push({ ...x, added: day }); else list[i] = { ...x, added: list[i].added }; };
const section = { id: 'english', name: 'English from zero', short: 'English', tone: 'plum', groupWord: 'level', topicWord: 'Topic', blurb: 'Learn English in Odia or Hindi, from the first sentence to a job interview. Read, play, answer and speak, one level at a time.', page: 'english.html', holds: `${levels.reduce((n, l) => n + l.lessons.length, 0)} lessons, ${scenes.length} talks and ${levels.length} level tests`, groups: levels.map(l => ({ id: `level-${l.n}`, name: `Level ${l.n}: ${l.en}`, topics: ['Level test', 'Books'] })) };
const si = c.sections.findIndex(s => s.id === 'english'); if (si < 0) c.sections.push(section); else c.sections[si] = section;
const top = Math.max(0, ...[...c.tests, ...c.materials].filter(x => x.section !== 'english').map(x => x.seq || 0)), seqOf = (list, id, n) => list.find(x => x.id === id)?.seq || top + n;
for (const l of levels) {
  const id = testId(l.n), base = { origin: 'original', sample: false, section: 'english', group: `level-${l.n}` };
  put(c.tests, { ...base, lang: 'English, Odia and Hindi', marks: 1, secs: 45, mins: 25, daily: false, course: l.n, originNote: 'written for the English course of this website', type: 'chapter', neg: 0, topic: 'Level test', id, title: `English level ${l.n} test: ${l.en}`, desc: `25 questions from the ${l.lessons.length} lessons of level ${l.n}. ${l.n < LEVELS ? `Get 15 right to open level ${l.n + 1}.` : 'Get 15 right to complete the course.'}`, seq: seqOf(c.tests, id, LEVELS - l.n + 1), count: l.test.length, file: `content/tests/${id}.json` });
  const pdf = `content/pdf/${id}.pdf`; if (!fs.existsSync(at(pdf))) continue;
  const old = c.materials.find(m => m.id === id);
  put(c.materials, { ...base, id, title: `English from zero, level ${l.n}: ${l.en}`, file: pdf, size: fs.statSync(at(pdf)).size, pages: pages[l.n] || old?.pages, lang: 'Odia, Hindi and English', topic: 'Books', kind: 'Notes', desc: `${l.lessons.length} lessons explained in Odia and Hindi, with examples, practice and answers.`, seq: seqOf(c.materials, id, 2 * LEVELS - l.n + 1) });
}
if (JSON.stringify([c.sections, c.tests, c.materials]) !== before) { c.updated = day; c.version = Date.now().toString(36); fs.writeFileSync(file, JSON.stringify(c)); }

const sum = f => levels.reduce((s, l) => s + l.lessons.reduce((a, x) => a + f(x), 0), 0);
console.log(`${ids.length} lessons, ${sum(x => x.e.length)} examples, ${sum(x => x.w.length)} words, ${sum(x => x.x.length)} mistakes explained, ${sum(x => x.q.length)} practice and ${LEVELS * 25} test questions, ${scenes.length} talks${Object.keys(pages).length ? `, books with ${Object.values(pages).join(', ')} pages` : ''}`);
