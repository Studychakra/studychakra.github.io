// The rules of the English course, without any page code: levels, questions, sentence building and comparing what was said.
export const PASS = 60;                                        // per cent, for a lesson and for a level test
export const LANGS = { or: 0, hi: 1 };
const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- text in two languages ----------
export const inLang = (s, lang) => s.replace(/\{([^{}~]*)~([^{}~]*)\}/g, (_, o, h) => (lang === 'hi' ? h : o).trim());
export const cell = (c, lang) => Array.isArray(c) ? c[LANGS[lang]] : c;

// ---------- levels: the next one opens only after the one before is completed ----------
export const blank = () => ({ lang: 'or', stars: {}, tests: {}, miss: [], talk: {} });
export const has = (e, id, star) => !!e.stars[id]?.includes(star);
export const lessonDone = (e, id) => has(e, id, 'q');
export const doneIn = (level, e) => level.lessons.filter(l => lessonDone(e, l.id)).length;
export const starsIn = (level, e) => level.lessons.reduce((n, l) => n + (e.stars[l.id]?.length || 0), 0);
export const levelPassed = (e, n) => (e.tests[n] || 0) >= PASS;
export const levelOpen = (e, n, owner) => !!owner || n === 1 || levelPassed(e, n - 1);
export const testOpen = (level, e, owner) => !!owner || levelOpen(e, level.n) && doneIn(level, e) === level.lessons.length;
export function nextStep(index, e) {
  for (const level of index.levels) {
    const lesson = level.lessons.find(l => !lessonDone(e, l.id));
    if (levelPassed(e, level.n)) continue;                     // a lesson added later does not lock a level that was passed
    return lesson ? { level, lesson } : { level, test: true };
  }
  return null;
}

// ---------- questions ----------
// { id, q, o: [options], a, why, say } . "say" is English text that is played instead of being shown.
const pickBut = (list, not, n, r) => { const seen = new Set(not.map(x => x.toLowerCase())), out = []; for (const x of shuffle(list, r)) { if (out.length === n) break; if (!seen.has(x.toLowerCase())) { seen.add(x.toLowerCase()); out.push(x); } } return out; };
const options = (right, wrong, r) => { const o = shuffle([right, ...wrong], r); return { o, a: o.indexOf(right) }; };
const ASK = {
  or: { en: w => `“${w}” ଇଂରାଜୀରେ କ’ଣ?`, mean: w => `“${w}” ର ଅର୍ଥ କ’ଣ?`, hear: 'ଶୁଣନ୍ତୁ। କେଉଁ ଶବ୍ଦ କୁହାଗଲା?', hearS: 'ଶୁଣନ୍ତୁ। ଏହାର ଅର୍ଥ କ’ଣ?', right: 'କେଉଁ ବାକ୍ୟଟି ଠିକ୍?', say: w => `ଇଂରାଜୀରେ କୁହନ୍ତୁ: “${w}”` },
  hi: { en: w => `“${w}” को अंग्रेज़ी में क्या कहते हैं?`, mean: w => `“${w}” का अर्थ क्या है?`, hear: 'सुनिए। कौन सा शब्द बोला गया?', hearS: 'सुनिए। इसका अर्थ क्या है?', right: 'कौन सा वाक्य सही है?', say: w => `अंग्रेज़ी में कहिए: “${w}”` }
};
export function ownQuestions(L, lang) { return L.q.map((q, i) => ({ id: `q${i}`, q: inLang(q[0], lang), o: q[1].map(x => inLang(x, lang)), a: q[2], why: q[lang === 'hi' ? 4 : 3], fixed: !!q[5] })); }
export function wordQuestion(L, i, lang, r = Math.random, hear = false, type = Math.floor(r() * 3)) {
  const w = L.w[i], T = ASK[lang], m = x => x[1 + LANGS[lang]], near = new Set((L.near || []).filter(g => g.includes(w[0])).flat()), rest = L.w.filter((x, j) => j !== i && !near.has(x[0]));
  const made = (q, right, list, more = {}) => ({ id: `w${i}`, q, ...options(right, pickBut(list, [right], 3, r), r), why: `${w[0]} = ${m(w)}${L.k === 'syn' ? ` = ${w[3]}` : L.k === 'ant' ? ` × ${w[3]}` : ''}`, ...more });
  if (L.k === 'syn') return made(`Choose the synonym of “${w[0]}”.`, w[3], rest.map(x => x[3]));
  if (L.k === 'ant') return made(`Choose the antonym of “${w[0]}”.`, w[3], rest.filter(x => x[0] !== w[3]).map(x => x[3]));
  if (L.k === 'one') return type ? made(`One word for: “${w[3]}”`, w[0], rest.map(x => x[0])) : made(T.mean(w[0]), m(w), rest.map(m));
  if (L.k === 'idiom') return type ? made(`“${w[0]}” means`, w[3], rest.map(x => x[3])) : made(T.mean(w[0]), m(w), rest.map(m));
  if (L.k === 'spell') return { id: `w${i}`, q: `Choose the correct spelling. “${m(w)}”`, ...options(w[0], w[3].split(',').map(x => x.trim()), r), why: `${w[0]} = ${m(w)}` };
  if (L.k === 'pair') {                                       // the word that looks alike stands beside it in the list
    const mate = L.w[i % 2 ? i - 1 : i + 1], re = new RegExp(`(^|[^\\w’])${w[0]}(?![\\w’])`, 'i'), others = L.w.filter((x, j) => j !== i && x !== mate);
    return { id: `w${i}`, q: w[3].replace(re, '$1______'), ...options(w[0], [mate[0], ...pickBut(others.map(x => x[0]), [w[0], mate[0]], 2, r)], r), why: `${w[0]} = ${m(w)}, ${mate[0]} = ${m(mate)}` };
  }
  if (hear && type === 2) return made(T.hear, w[0], rest.map(x => x[0]), { say: w[0] });
  return type % 2 ? made(T.en(m(w)), w[0], rest.map(x => x[0])) : made(T.mean(w[0]), m(w), rest.map(m));
}
export function mistakeQuestion(L, i, lang, r = Math.random) { const [bad, good, o, h] = L.x[i]; return { id: `x${i}`, q: ASK[lang].right, ...options(inLang(good, lang), [inLang(bad, lang)], r), why: lang === 'hi' ? h : o }; }
export function exampleQuestion(L, i, lang, r = Math.random, hear = false) {
  const e = L.e[i], m = x => x[1 + LANGS[lang]], T = ASK[lang], rest = L.e.filter((x, j) => j !== i && m(x) !== m(e)), why = `${e[0]} = ${m(e)}`;
  return hear ? { id: `l${i}`, q: T.hearS, say: e[0], ...options(m(e), pickBut(rest.map(m), [m(e)], 3, r), r), why } : { id: `e${i}`, q: T.say(m(e)), ...options(e[0], pickBut(rest.map(x => x[0]), [e[0]], 3, r), r), why };
}
// One question again, by its id, for the list of wrong answers
export function questionById(L, id, lang, r = Math.random) {
  const k = id[0], i = +id.slice(1); if (k === 'q') { const q = ownQuestions(L, lang)[i]; return q && mixOptions(q, r); }
  return k === 'w' ? L.w[i] && wordQuestion(L, i, lang, r) : k === 'x' ? L.x[i] && mistakeQuestion(L, i, lang, r) : L.e[i] && exampleQuestion(L, i, lang, r, k === 'l');
}
const mixOptions = (q, r) => { if (q.fixed) return q; const right = q.o[q.a]; return { ...q, ...options(right, q.o.filter((_, i) => i !== q.a), r) }; };
// The questions of one round: the written ones, and new ones made from the words, mistakes and examples of the lesson
export function quizFor(L, lang, { r = Math.random, hear = false } = {}) {
  const own = ownQuestions(L, lang).map(q => mixOptions(q, r)), n = i => shuffle([...Array(i).keys()], r), more = [];
  if (L.w.length) more.push(...n(L.w.length).slice(0, 5).map(i => wordQuestion(L, i, lang, r, hear)));
  else {
    more.push(...n(L.x.length).slice(0, 1).map(i => mistakeQuestion(L, i, lang, r)));
    if (L.e.length > 4) { const k = n(L.e.length); if (hear) more.push(exampleQuestion(L, k[0], lang, r, true)); more.push(exampleQuestion(L, k[1], lang, r)); }
  }
  const all = shuffle(own, r); for (const q of shuffle(more, r)) all.splice(1 + Math.floor(r() * all.length), 0, q);
  return all;
}

// ---------- building a sentence from its words ----------
const NAMES = new Set('I I’m I’ll I’ve I’d Ravi Sita Gita Gopal Anil Rina Mina Kabita Sunita Rahul Bikash Amit Hari Raju Maya Balipada Ganjam Odisha Odia Puri Cuttack Bhubaneswar Konark Rourkela Sambalpur Kolkata Delhi Mumbai India Indian English Hindi Mahanadi Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December'.split(' '));
export const isName = w => NAMES.has(w.replace(/[.,!?]|’s$/g, ''));
const TIME = /^(yesterday|today|tomorrow|now|tonight|please|(every|last|next|this) (day|night|morning|afternoon|evening|week|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(yesterday|tomorrow) (morning|evening)|in the (morning|afternoon|evening)|at night)$/i;
const end = /[.?!]+$/;
export function words(s) { const t = s.replace(end, '').split(/\s+/); if (t[0] && (t[0] === 'May' || !NAMES.has(t[0].replace(/,$/, ''))) && !/^[A-Z]{2,}/.test(t[0])) t[0] = t[0][0].toLowerCase() + t[0].slice(1); return t; }
// Only whole single sentences with 3 words or more can be built
export const canBuild = s => { const t = s.trim(); return !/[.?!] |[“”:;…]/.test(t) && t.split(' ').length >= 3; };
export function chips(s, most = 8) {
  const t = words(s), glue = /^(a|an|the|my|your|his|her|our|their|to|of|in|on|at|for|from|by|with|very)$/i;
  while (t.length > most) { let i = t.findIndex((w, k) => k && k < t.length - 1 && glue.test(w)); if (i < 0) i = t.length - 2; t.splice(i, 2, `${t[i]} ${t[i + 1]}`); }
  return t;
}
// A time word may stand first or last: "Tomorrow I will go" and "I will go tomorrow"
export function orders(s) {
  const t = words(s), low = a => a.join(' ').replace(/,/g, '').toLowerCase(), out = new Set([low(t)]);
  for (let n = 1; n <= 3 && n < t.length - 1; n++) {
    if (TIME.test(t.slice(0, n).join(' ').replace(/,$/, ''))) out.add(low([...t.slice(n), ...t.slice(0, n)]));
    if (TIME.test(t.slice(-n).join(' '))) out.add(low([...t.slice(-n), ...t.slice(0, -n)]));
  }
  return out;
}
export const rightOrder = (s, list) => orders(s).has(list.join(' ').replace(/,/g, '').toLowerCase());
// One extra word that would be wrong here, taken from the mistakes that learners make most
const FORMS = [['is', 'are'], ['are', 'is'], ['am', 'is'], ['was', 'were'], ['were', 'was'], ['has', 'have'], ['have', 'has'], ['do', 'does'], ['does', 'do'], ['don’t', 'doesn’t'], ['doesn’t', 'don’t']];
export function extraWord(s) { if (/^(if|i wish)\b|\bteam\b/i.test(s)) return ''; const t = words(s), f = FORMS.find(([a]) => t.includes(a)); return f && !t.includes(f[1]) ? f[1] : ''; }
export const buildable = L => L.e.map((e, i) => [e, i]).filter(([e]) => canBuild(e[0])).map(([, i]) => i);
export const pairsFor = (L, lang, r = Math.random, n = 5) => {
  const out = [], m = x => L.k === 'syn' || L.k === 'ant' ? x[3] : x[1 + LANGS[lang]];
  for (const w of shuffle(L.w, r)) { if (out.length === n) break; if (!out.some(x => m(x) === m(w) || x[0] === m(w) || m(x) === w[0] || (L.near || []).some(g => g.includes(x[0]) && g.includes(w[0])))) out.push(w); }
  return out.map(w => [w[0], m(w)]);
};

// ---------- comparing what was said with what should be said ----------
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const ORD = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
export function numberWords(n) { return n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '') : n < 1000 ? `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ' ' + numberWords(n % 100) : ''}` : n % 1000 === 0 && n < 1e5 ? `${numberWords(n / 1000)} thousand` : n >= 1900 && n < 2100 ? n >= 2000 && n < 2010 ? `two thousand${n % 100 ? ' ' + ONES[n % 100] : ''}` : `${numberWords(Math.floor(n / 100))} ${n % 100 ? numberWords(n % 100) : 'hundred'}` : String(n).split('').map(d => ONES[d]).join(' '); }
const ordinal = n => { const w = numberWords(n).split(' '), l = w.pop(); return [...w, ORD[l] || l.replace(/y$/, 'ie') + 'th'].join(' '); };
const clock = (h, m) => m === 0 ? `${numberWords(h)}` : m === 15 ? `quarter past ${numberWords(h)}` : m === 30 ? `half past ${numberWords(h)}` : m === 45 ? `quarter to ${numberWords(h % 12 + 1)}` : `${numberWords(h)} ${numberWords(m)}`;
const LONG = [[/\bcan't\b|\bcannot\b/g, 'can not'], [/\bwon't\b/g, 'will not'], [/\blet's\b/g, 'let us'], [/n't\b/g, ' not'], [/\b(i)'m\b/g, '$1 am'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'], [/'ll\b/g, ' will'], [/\b(i|you|he|she|we|they)'d\b/g, '$1 would'], [/\b(he|she|it|that|what|where|who|there|here|how)'s\b/g, '$1 is']];
// Words that sound the same count as the same word
const SAME = {}; for (const g of 'to two too|for four|ate eight|write right|buy by bye|hear here|their there|son sun|weak week|no know|new knew|red read|flour flower|weather whether|see sea|our hour|one won|where wear|meet meat|piece peace|whole hole|fair fare|dear deer|principal principle|stationary stationery|passed past|color colour|favorite favourite|gray grey|program programme|center centre|labor labour|neighbor neighbour|ok okay|mr mister|organise organize|realise realize|practice practise|traveling travelling|quite quiet|advice advise|dr doctor'.split('|').map(x => x.split(' '))) for (const w of g) SAME[w] = g[0];
SAME.quiet = 'quiet'; SAME.quite = 'quite'; SAME.advise = 'advise';
export function normal(s) {
  s = ` ${String(s).toLowerCase().replace(/[’‘`]/g, "'")} `.replace(/o'clock/g, 'oclock').replace(/([ap])\.\s?m\b\.?/g, '$1m');
  for (const [a, b] of LONG) s = s.replace(a, b);
  return s.replace(/(?:₹|rs\.?)\s?(\d[\d,]*)/g, (_, n) => `${n} rupees`).replace(/(\d),(?=\d{2,3}\b)/g, '$1').replace(/\b(\d{1,2}):(\d\d)\b/g, (_, h, m) => clock(+h, +m)).replace(/\b(\d{1,2})(st|nd|rd|th)\b/g, (_, n) => ordinal(+n)).replace(/\d+/g, n => ` ${n.length > 6 ? n.split('').map(d => ONES[d]).join(' ') : numberWords(+n)} `)
    .replace(/'s\b/g, 's').replace(/[^a-z\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
}
const key = w => SAME[w] || w;
function apart(a, b) { let row = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let was = row[0]; row[0] = i; for (let j = 1; j <= b.length; j++) { const t = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, was + (a[i - 1] !== b[j - 1])); was = t; } } return row[b.length]; }
export const alike = (a, b) => key(a) === key(b) || a.length > 4 && b.length > 4 && apart(a, b) <= (Math.min(a.length, b.length) > 7 ? 2 : 1) && a.replace(/(s|ed|ing|d)$/, '') !== b.replace(/(s|ed|ing|d)$/, '');
// Which words of "want" were heard, in their order
function match(want, got, same = alike) {
  const n = want.length, m = got.length, T = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = same(want[i], got[j]) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const hit = Array(n).fill(false); for (let i = 0, j = 0; i < n && j < m;) if (same(want[i], got[j]) && T[i][j] === T[i + 1][j + 1] + 1) { hit[i++] = true; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++;
  return hit;
}
// { ok, parts: [[word, heard]], heard } for the best of the things the phone thinks it heard. Names are never counted as wrong.
export function compare(target, heard) {
  const parts = target.split(/\s+/), want = parts.map(w => normal(w)), flat = want.flat(); let best = null;
  for (const h of [].concat(heard)) {
    const hit = match(flat, normal(h)); let i = 0; const list = parts.map((w, k) => { const part = hit.slice(i, i + want[k].length); i += want[k].length; return [w, !part.length || isName(w) && w !== 'I' || part.every(Boolean)]; });
    const miss = list.filter(x => !x[1]).length; if (!best || miss < best.miss) best = { miss, parts: list, heard: h };
  }
  const n = parts.filter((w, k) => want[k].length).length; return { ...best, ok: !!best && best.miss <= Math.floor(n * .3) };
}
// In a talk several answers are right, and * stands for any words
export function accepts(variants, heard) {
  let best = null;
  for (const h of [].concat(heard)) {
    const got = normal(h);
    for (const v of variants) {
      const fixed = normal(v.replace(/\*/g, ' ')), hit = match(fixed, got).filter(Boolean).length, room = !v.includes('*') || got.length > hit, share = fixed.length ? hit / fixed.length : 0;
      // without a star nothing long may be left over, so that "no, I am not" never counts as "I am"
      const ok = fixed.length > 0 && share >= (fixed.length < 4 ? 1 : .75) && room && (v.includes('*') || got.length <= fixed.length + Math.max(2, fixed.length * .5));
      if (ok && (!best || share > best.share)) best = { ok, share, heard: h, variant: v };
    }
  }
  return best || { ok: false, heard: [].concat(heard)[0] || '' };
}

const SMALL = new Set('a an the i am is are was were be you he she it we they my your his her to of in on at for and or not do does did have has had will can yes no this that there me us them very so please'.split(' '));
export const near = (variants, heard) => { const got = normal(heard).filter(w => !SMALL.has(w)); return Math.max(0, ...variants.map(v => { const w = normal(v.replace(/\*/g, ' ')).filter(x => !SMALL.has(x)); return w.length ? match(w, got).filter(Boolean).length / w.length : 0; })); };

// The finished sentence of a question, which is read aloud after a right answer, or nothing
export function finished(q) {
  const gap = /_{3,}/g, right = q.o[q.a], parts = right.split(/,\s*/), n = (q.q.match(gap) || []).length, each = n > 1 && parts.length === n;
  const s = (n ? q.q.replace(gap, () => each ? parts.shift() : right) : right).replace(/^Gap \(\d\):\s*/, ''); return /^[\x20-\x7e‘’“”–—₹…]+$/.test(s) && s.split(' ').length > 2 ? s : '';
}

// A written text as it is read aloud. The recorded voice finds its sound by this text too.
export const aloud = t => t.replace(/_{2,}/g, ' blank ').replace(/\s*\/\s*/g, ', ').replace(/’/g, "'").replace(/[“”"()→+=×*]/g, ' ').replace(/…/g, ' ').replace(/\s+/g, ' ').trim();
