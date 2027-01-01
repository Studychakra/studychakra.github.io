// Odia to Hindi, word by word, for the translator. There is no free Odia model that is small enough for a phone, but Odia and Hindi put their words in the same order:
// each word is taken apart (stem and endings), the stem is looked up in content/english/odia.txt, and the Hindi form is built again. The Hindi model then makes English of it.
// The Hindi need not be beautiful. It must carry the meaning: who, what, when, not, question.

const clean = w => w.normalize('NFC').replace(/[\u200c\u200d'’‘`]/g, '').replace(/\u0b4d$/, '');
// Spellings that learners mix up become the same
const loose = w => clean(w).normalize('NFD').replace(/[\u0b3c\u0b01]/g, '').normalize('NFC').replace(/[\u0b71\u0b35]/g, 'ବ').replace(/ଳ/g, 'ଲ').replace(/ଣ/g, 'ନ').replace(/[ଶଷ]/g, 'ସ').replace(/ଈ/g, 'ଇ').replace(/ଊ/g, 'ଉ').replace(/ୀ/g, 'ି').replace(/ୂ/g, 'ୁ').replace(/ଯ/g, 'ଜ').replace(/ଙ୍ଗ/g, 'ଂଗ').replace(/ୟ୍ୟ|୍ୟ/g, '୍ୟ').replace(/\u0b4d$/, '');

// ---------- Hindi ----------
const DONE = { कर: 'कि', जा: 'ग', ले: 'लि', दे: 'दि', हो: 'हु', पी: 'पि', छू: 'छु' };
// The verb is the last word of a phrase such as "इंतज़ार कर"
const split = s => { const i = s.lastIndexOf(' ') + 1; return [s.slice(0, i), s.slice(i)]; };
const pick = (f, pl, [a, b, c, d]) => f ? pl ? d : c : pl ? b : a;
function done(stem, f, pl) {
  const [a, r] = split(stem); if (r === 'कर') return a + pick(f, pl, ['किया', 'किए', 'की', 'कीं']); if (r === 'जा') return a + pick(f, pl, ['गया', 'गए', 'गई', 'गईं']); if (r === 'हो') return a + pick(f, pl, ['हुआ', 'हुए', 'हुई', 'हुईं']);
  if (/^(ले|दे|पी)$/.test(r)) { const k = DONE[r]; return a + pick(f, pl, [`${k}या`, `${k}ए`, `${k.slice(0, -1)}ी`, `${k.slice(0, -1)}ीं`]); }
  return a + (/[ाोे]$/.test(r) ? r + pick(f, pl, ['या', 'ए', 'ई', 'ईं']) : r === 'छू' ? pick(f, pl, ['छुआ', 'छुए', 'छुई', 'छुईं']) : r + pick(f, pl, ['ा', 'े', 'ी', 'ीं']));
}
const habit = (stem, f, pl) => stem + (f ? 'ती' : pl ? 'ते' : 'ता'), prog = (stem, f, pl) => `${stem} ${f ? 'रही' : pl ? 'रहे' : 'रहा'}`;
// 1 = I, w = we, u = you, r = they or a person one respects, 3 = he, she, it
function may(stem, p) {
  const [a, r] = split(stem), v = /[ाोेी]$/.test(r) || r === 'छू', s = r === 'पी' ? 'पि' : r === 'छू' ? 'छु' : r;
  if (/^(ले|दे)$/.test(r)) { const k = r[0]; return a + { 1: `${k}ूँ`, w: `${k}ें`, u: `${k}ो`, r: `${k}ें`, 3: r }[p]; } if (r === 'हो') return a + { 1: 'होऊँ', w: 'हों', u: 'हो', r: 'हों', 3: 'हो' }[p];
  return a + s + (v ? { 1: 'ऊँ', w: 'एँ', u: 'ओ', r: 'एँ', 3: 'ए' } : { 1: 'ूँ', w: 'ें', u: 'ो', r: 'ें', 3: 'े' })[p];
}
const will = (stem, p, f) => may(stem, p) + (f ? 'गी' : p === '1' || p === '3' ? 'गा' : 'गे'), please = stem => { const [a, r] = split(stem); return a + ({ कर: 'कीजिए', ले: 'लीजिए', दे: 'दीजिए', पी: 'पीजिए' }[r] || r + (/[ाोे]$/.test(r) ? 'इए' : 'िए')); };
const IS = { 1: 'हूँ', w: 'हैं', u: 'हो', r: 'हैं', 3: 'है' }, was = (p, f) => p === '1' || p === '3' ? f ? 'थी' : 'था' : f ? 'थीं' : 'थे';
const PERFECT = new Set(['past', 'has', 'had', 'willhave', 'wouldhave']);
// The Hindi form for one of the Odia tenses
function verb(stem, t, p, f, pl) {
  switch (t) {
    case 'does': return `${habit(stem, f, pl)} ${IS[p]}`; case 'doing': return `${prog(stem, f, pl)} ${IS[p]}`; case 'has': return `${done(stem, f, pl && !f)} ${IS[p]}`; case 'past': return done(stem, f, pl);
    case 'wasdoing': return `${prog(stem, f, pl)} ${was(p, f)}`; case 'had': return `${done(stem, f, pl && !f)} ${was(p, f)}`; case 'will': return will(stem, p, f); case 'willdo': return `${prog(stem, f, pl)} ${will('हो', p, f)}`; case 'willhave': return `${done(stem, f, pl && !f)} ${will('हो', p, f)}`;
    case 'would': return habit(stem, f, pl); case 'wouldhave': return `${done(stem, f, pl && !f)} ${habit('हो', f, pl)}`; case 'do': return p === 'r' ? please(stem) : may(stem, 'u'); case 'if': return may(stem, p); default: return stem;
  }
}
// The forms of a Hindi noun or adjective
const KEEP = /(पिताजी|दादाजी|राजा|नेता|चाचा|नाना|मामा|मौसा|दादा|मतलब|पुलिस)$/;
function noun(h, { f, pl, ob }) {
  if (KEEP.test(h) || / /.test(h) && !/[ािी]$/.test(h)) return h; if (f) return !pl ? h : ob ? /ी$/.test(h) ? `${h.slice(0, -1)}ियों` : /ि$/.test(h) ? `${h}यों` : /ा$/.test(h) ? `${h}ओं` : `${h}ों` : /ी$/.test(h) ? `${h.slice(0, -1)}ियाँ` : /ि$/.test(h) ? `${h}याँ` : /ा$/.test(h) ? `${h}एँ` : `${h}ें`;
  if (/ा$/.test(h)) return pl && ob ? `${h.slice(0, -1)}ों` : pl || ob ? `${h.slice(0, -1)}े` : h; return pl && ob ? /ी$/.test(h) ? `${h.slice(0, -1)}ियों` : /[ूु]$/.test(h) ? `${h.replace(/ू$/, 'ु')}ओं` : /[ेोिँ]$/.test(h) ? h : `${h}ों` : h;
}
const like = (h, { f, pl, ob } = {}) => / हुआ$/.test(h) ? like(h.slice(0, -4), { f, pl, ob }) + (f ? ' हुई' : pl || ob ? ' हुए' : ' हुआ') : /ाँ$/.test(h) ? h.slice(0, -2) + (f ? 'ईं' : pl || ob ? 'एँ' : 'ाँ') : /[^ािी]ा$|या$/.test(h) && !/^(अच्छा तरह)$/.test(h) ? h.replace(/या$/, f ? 'ई' : pl || ob ? 'ए' : 'या').replace(/ा$/, f ? 'ी' : pl || ob ? 'े' : 'ा') : h;

// ---------- who ----------
// who did it, whom, whose (without its ending), after him; person; plural
const WHO = { I: ['मैं', 'मैंने', 'मुझे', 'मेर', 'मुझ', '1'], we: ['हम', 'हमने', 'हमें', 'हमार', 'हम', 'w', 1], thou: ['तू', 'तूने', 'तुझे', 'तेर', 'तुझ', 'u'], you: ['तुम', 'तुमने', 'तुम्हें', 'तुम्हार', 'तुम', 'u', 1], sir: ['आप', 'आपने', 'आपको', 'आपक', 'आप', 'r', 1], he: ['वह', 'उसने', 'उसे', 'उसक', 'उस', '3'], his: ['वे', 'उन्होंने', 'उन्हें', 'उनक', 'उन', 'r', 1], they: ['वे', 'उन्होंने', 'उन्हें', 'उनक', 'उन', 'r', 1],
  it: ['यह', 'इसने', 'इसे', 'इसक', 'इस', '3'], that: ['वह', 'उसने', 'उसे', 'उसक', 'उस', '3'], these: ['ये', 'इन्होंने', 'इन्हें', 'इनक', 'इन', 'r', 1], who: ['कौन', 'किसने', 'किसे', 'किसक', 'किस', '3'], some: ['कोई', 'किसी ने', 'किसी को', 'किसी क', 'किसी', '3'], self: ['खुद', 'खुद', 'खुद को', 'अपन', 'अपने', ''], all: ['सब', 'सबने', 'सबको', 'सबक', 'सब', 'r', 1], which: ['जो', 'जिसने', 'जिसे', 'जिसक', 'जिस', '3'], those: ['जो लोग', 'जिन लोगों ने', 'जिन लोगों को', 'जिन लोगों क', 'जिन लोगों', 'r', 1] };
const PRO = { I: ['ମୁଁ,ମୁ', 'ମୋତେ,ମତେ,ମୋକୁ', 'ମୋର,ମୋ,ମୋହର', 'ମୋଠାରୁ,ମୋଠୁ'], we: ['ଆମେ,ଆମେମାନେ,ଆମ୍ଭେମାନେ', 'ଆମକୁ,ଆମମାନଙ୍କୁ,ଆମ୍ଭମାନଙ୍କୁ', 'ଆମର,ଆମ,ଆମମାନଙ୍କର,ଆମମାନଙ୍କ', 'ଆମଠାରୁ,ଆମଠୁ'], thou: ['ତୁ', 'ତୋତେ,ତତେ', 'ତୋର,ତୋ', 'ତୋଠାରୁ,ତୋଠୁ'], you: ['ତୁମେ,ତମେ,ତୁମେମାନେ,ତମେମାନେ', 'ତୁମକୁ,ତମକୁ,ତୁମମାନଙ୍କୁ', 'ତୁମର,ତମର,ତୁମ,ତମ,ତୁମମାନଙ୍କର', 'ତୁମଠାରୁ,ତୁମଠୁ,ତମଠୁ'], sir: ['ଆପଣ,ଆପଣମାନେ', 'ଆପଣଙ୍କୁ,ଆପଣମାନଙ୍କୁ', 'ଆପଣଙ୍କର,ଆପଣଙ୍କ,ଆପଣମାନଙ୍କର,ଆପଣମାନଙ୍କ', 'ଆପଣଙ୍କଠାରୁ,ଆପଣଙ୍କଠୁ'],
  he: ['ସେ', 'ତାକୁ,ତାହାକୁ', 'ତାର,ତା,ତାହାର', 'ତାଠାରୁ,ତାଠୁ,ତାହାଠାରୁ'], his: ['', 'ତାଙ୍କୁ', 'ତାଙ୍କର,ତାଙ୍କ', 'ତାଙ୍କଠାରୁ,ତାଙ୍କଠୁ'], they: ['ସେମାନେ', 'ସେମାନଙ୍କୁ', 'ସେମାନଙ୍କର,ସେମାନଙ୍କ', 'ସେମାନଙ୍କଠାରୁ,ସେମାନଙ୍କଠୁ'], it: ['ଏହା,ଏଇଟା,ଏଇଟି,ଏଟା,ଏଟି,ଇଏ,ୟେ', 'ଏହାକୁ,ଏଇଟାକୁ,ୟାକୁ', 'ଏହାର,ୟାର,ୟାଙ୍କର', 'ଏହାଠାରୁ,ଏଥିରୁ', 'ଏଥିରେ'], that: ['ତାହା,ସେଇଟା,ସେଇଟି,ସେଟା,ସେଟି', 'ସେଇଟାକୁ,ସେଟାକୁ', '', 'ସେଥିରୁ', 'ସେଥିରେ'], these: ['ଏମାନେ,ଏଗୁଡ଼ିକ,ଏଗୁଡ଼ା', 'ଏମାନଙ୍କୁ,ଏଗୁଡ଼ିକୁ', 'ଏମାନଙ୍କର,ଏମାନଙ୍କ,ଏଗୁଡ଼ିକର', ''], those2: ['', '', '', ''],
  who: ['କିଏ,କେ', 'କାହାକୁ', 'କାହାର,କାର', 'କାହାଠାରୁ,କାହାଠୁ'], some: ['କେହି', 'କାହାରିକୁ', 'କାହାରି', ''], self: ['ନିଜେ', 'ନିଜକୁ', 'ନିଜର,ନିଜ', ''], all: ['ସମସ୍ତେ,ସଭିଏଁ', 'ସମସ୍ତଙ୍କୁ', 'ସମସ୍ତଙ୍କର,ସମସ୍ତଙ୍କ', ''], which: ['ଯିଏ', 'ଯାହାକୁ', 'ଯାହାର,ଯାହାଙ୍କର,ଯାହାଙ୍କ', ''], those: ['ଯେଉଁମାନେ', 'ଯେଉଁମାନଙ୍କୁ', 'ଯେଉଁମାନଙ୍କର,ଯେଉଁମାନଙ୍କ', ''] };
const CASE = ['', 'ko', 'ka', 'se', 'me'];

// ---------- the words ----------
// Everything that can stand at the end of an Odia noun: [ending, plural, case, clock]
const ENDS = [['ମାନେ', 1, ''], ['ମାନଙ୍କୁ', 1, 'ko'], ['ମାନଙ୍କର', 1, 'ka'], ['ମାନଙ୍କ', 1, 'ka'], ['ମାନଙ୍କଠାରୁ', 1, 'se'], ['ମାନଙ୍କଠାରେ', 1, 'me'], ...['ଗୁଡ଼ିକ', 'ଗୁଡ଼ାକ', 'ଗୁଡ଼ା', 'ଗୁଡିକ'].flatMap(g => [['', ''], ['କୁ', 'ko'], ['ୁ', 'ko'], ['ର', 'ka'], ['ରେ', 'me'], ['ରୁ', 'se']].map(([e, c]) => [g + e, 1, c])), ...['ଟି', 'ଟା', 'ଟିଏ', 'ଗୋଟି', 'ଟୋଟି', 'ଣ'].flatMap(g => [['', ''], ['କୁ', 'ko'], ['ର', 'ka'], ['ରେ', 'me'], ['ରୁ', 'se']].map(([e, c]) => [g + e, 0, c, g === 'ଟା' && (e === 'ରେ' || !e || e === 'ରୁ')])),
  ['ଙ୍କୁ', 0, 'ko'], ['ଙ୍କର', 0, 'ka'], ['ଙ୍କ', 0, 'ka'], ['ଙ୍କଠାରୁ', 0, 'se'], ['ଙ୍କଠୁ', 0, 'se'], ['ଙ୍କରେ', 0, 'me'], ['ଠାରୁ', 0, 'se'], ['ଠୁ', 0, 'se'], ['ଠାରେ', 0, 'me'], ['କୁ', 0, 'ko'], ['ରେ', 0, 'me'], ['ରୁ', 0, 'se'], ['ର', 0, 'ka'], ['େ', 0, 'me'], ['ୁ', 0, 'se'], ['ଏ', 0, 'me']].sort((a, b) => b[0].length - a[0].length);
const FAR = new Set('ଯା ଆସ ଫେର ଚାଲ ପହଞ୍ଚ ବାହାର ପଠା ଉଠ ଓହ୍ଲା ଦୌଡ଼ ନେ ପଶ'.split(' ')), HELP = new Set('ପାର ସାର ଯା ଦେ ନେ ପକା ପଡ଼ ରଖ ଆସ ରହ ହେ ଉଠ ବସ'.split(' '));

export function build(text, known = new Set()) {
  const E = new Map(), L = new Map(), F = new Map(), G = new Map(), idiom = new Map(), put = (w, x) => { const a = clean(w), b = loose(w); E.has(a) ? E.get(a).push(x) : E.set(a, [x]); L.has(b) ? L.get(b).push(x) : L.set(b, [x]); }, form = (w, x) => { const a = clean(w), b = loose(w); F.has(a) ? F.get(a).push(x) : F.set(a, [x]); G.has(b) ? G.get(b).push(x) : G.set(b, [x]); };
  const sect = {}; let at = ''; for (const l of text.split('\n')) { const m = l.match(/^\[(\w+)\]/); if (m) at = m[1]; else if (l && l[0] !== '#') (sect[at] ||= []).push(...l.split(';').map(x => x.trim()).filter(x => /=./.test(x))); }
  const entry = x => { const [, or, hi, mark = '', parts = ''] = x.match(/^([^=]+)=([^/(]+?)\s*(?:\/(\w+))?\s*(?:\((.*)\))?$/) || []; return { or: (or || '').split(',').map(w => w.trim()).filter(Boolean), hi, m: mark, parts: parts.split(' ').filter(Boolean) }; };

  // all forms of a verb
  const conj = (v, parts) => {
    const s = v.or, c = !/[ାେୋଁ]$/.test(s), [P, U, A, N, I, D, W, X] = parts.length ? parts : c ? [`${s}େ`, `${s}ୁ`, s, `${s}ନ୍ତି`, `${s}ି`, `${s}ିଲ`, `${s}ିବ`, `${s}ା`] : /ଁ$/.test(s) ? [s, s, s, `${s}ନ୍ତି`, s, `${s}ଲ`, `${s}ବ`, ''] : [`${s}ଏ`, `${s}ଉ`, `${s}ଅ`, `${s}ନ୍ତି`, `${s}ଇ`, `${s}ଇଲ`, `${s}ଇବ`, ''], put = (w, t, p = '') => form(w, { v, t, p });
    const five = (w, t, more) => { put(`${w}ି`, t, '1'); put(`${w}ୁ`, t, 'w'); put(w, t, more || 'u'); put(`${w}େ`, t, 'r'); if (!more) put(`${w}ା`, t, '3'); };
    put(P, 'does', '13'); put(U, 'u', 'w'); put(A, 'do', 'u'); put(N, 'does', 'r'); if (!c && !parts.length) { put(`${s}ଆନ୍ତି`, 'does', 'r'); put(`${s}ଆନ୍ତୁ`, 'do', 'r'); put(`${s}ଅନ୍ତୁ`, 'do', 'r'); } put(N.replace(/ି$/, 'ୁ'), 'do', 'r'); put(I, 'i'); for (const e of ['କି', 'କରି', 'କିନା']) put(I + e, 'i2');
    for (const [b, t] of [[U, 'doing'], [I, 'has']]) for (const k of ['ଛ', 'ଚ']) { put(`${b}${k}ି`, t, '13'); put(`${b}${k}ୁ`, t, 'w'); put(b + k, t, 'u'); put(`${b}${k}ନ୍ତି`, t, 'r'); }
    five(D, 'past'); put(`${D}ାଣି`, 'has', '3'); put(`${D}େଣି`, 'has', 'r'); put(`${D}ିଣି`, 'has', '1'); five(`${U}ଥିଲ`, 'wasdoing'); five(`${I}ଥିଲ`, 'had'); five(W, 'will', 'u3'); five(`${U}ଥିବ`, 'willdo', 'u3'); five(`${I}ଥିବ`, 'willhave', 'u3'); five(`${I}ଥାନ୍ତ`, 'wouldhave'); const n = N.replace(/ି$/, ''); put(`${n}ା`, 'would', '3'); put(`${n}େ`, 'would', 'r');
    for (const [e, t] of [['ା', 'inf'], ['ାକୁ', 'to'], ['ାର', 'of'], ['ାରେ', 'in'], ['ାରୁ', 'as'], ['ାଠାରୁ', 'from'], ['ାଯାଏଁ', 'till']]) put(W + e, t); put(`${I}ଥିବା`, 'whodid'); put(`${U}ଥିବା`, 'whodoes'); put(`${I}ଥିବାରୁ`, 'as'); put(`${U}ଥିବାରୁ`, 'as'); if (X) put(X, 'x');
  };
  const verbs = new Map(); for (const x of sect.verbs) { const e = entry(x), v = { or: e.or[0], hi: e.hi, t: e.m.includes('t'), s: /^(ପଚାର|କହ)$/.test(e.or[0]) }; verbs.set(v.or, v); conj(v, e.parts); }
  for (const x of sect.phrases) { const e = entry(x), [a, b] = e.or[0].split(' '), v = { or: b || a, hi: e.hi, t: e.m.includes('t'), s: e.m.includes('s'), idiom: true }; if (b) idiom.set(`${loose(a)} ${b}`, v); else { const k = [...verbs.values()].filter(q => a.endsWith(q.or)).sort((p, q) => q.or.length - p.or.length)[0]; if (k) idiom.set(`${loose(a.slice(0, -k.or.length))} ${k.or}`, v); } }
  // "to be" and "not"
  const be = { or: 'ଅଛ', hi: 'है', be: true }; for (const [w, t, p] of [['ଅଛି', 'does', '13'], ['ଅଛୁ', 'does', 'w'], ['ଅଛ', 'does', 'u'], ['ଅଛନ୍ତି', 'does', 'r'], ['ଅଟେ', 'does', '13'], ['ଅଟୁ', 'does', 'w'], ['ଅଟ', 'does', 'u'], ['ଅଟନ୍ତି', 'does', 'r'], ['ଥାଏ', 'does', '13'], ['ଥାଉ', 'does', 'w'], ['ଥାଅ', 'does', 'u'], ['ଥାଆନ୍ତି', 'does', 'r'], ['ଥିଲି', 'past', '1'], ['ଥିଲୁ', 'past', 'w'], ['ଥିଲ', 'past', 'u'], ['ଥିଲେ', 'past', 'r'], ['ଥିଲା', 'past', '3'], ['ଥିବି', 'will', '1'], ['ଥିବୁ', 'will', 'w'], ['ଥିବ', 'will', 'u3'], ['ଥିବେ', 'will', 'r'], ['ଥାନ୍ତି', 'would', '1'], ['ଥାନ୍ତା', 'would', '3'], ['ଥାନ୍ତେ', 'would', 'r'], ['ଥିବାରୁ', 'as', ''], ['ଥିବା', 'whodid', ''], ['ଥାଇ', 'i', '']]) { form(w, { v: be, t, p }); if (/^ଥ/.test(w)) form(`ନ${w}`, { v: be, t, p, no: true }); }
  for (const [w, p] of [['ନାହିଁ', '13u'], ['ନାଇଁ', '13u'], ['ନାହି', '13u'], ['ନି', '13u'], ['ନାହୁଁ', 'w'], ['ନାହଁ', 'u'], ['ନାହାନ୍ତି', 'r'], ['ନାହାଁନ୍ତି', 'r'], ['ନୁହେଁ', '13'], ['ନୁହଁ', 'u'], ['ନୁହୁଁ', 'w'], ['ନୁହଁନ୍ତି', 'r'], ['ନୁହନ୍ତି', 'r'], ['ନହେଁ', '13']]) form(w, { v: be, t: 'does', p, no: true, not: true });

  for (const x of sect.after) { const e = entry(x); for (const w of e.or) put(w, { k: 'post', hi: e.hi }); }
  for (const [k, name] of [['n', 'people'], ['n', 'things'], ['a', 'qualities'], ['i', 'small']]) for (const x of sect[name]) { const e = entry(x), [hi, alt] = e.hi.split('~'); for (const w of e.or) put(w, { k, hi, alt, f: /f/.test(e.m), r: /r/.test(e.m), pl: /p/.test(e.m), by: /v/.test(e.m) ? 'से' : /o/.test(e.m) ? 'पर' : /d/.test(e.m) ? 'को' : /n/.test(e.m) ? '' : 'में', day: /[dn]/.test(e.m), man: name === 'people' }); }
  for (const [who, list] of Object.entries(PRO)) list.forEach((l, c) => l && l.split(',').forEach(w => put(w, { k: 'who', who: WHO[who], c: CASE[c] })));
  for (const [w, h] of [['ଏହି', 'it'], ['ଏଇ', 'it'], ['ଏ', 'it'], ['ସେହି', 'that'], ['ସେଇ', 'that']]) put(w, { k: 'this', who: WHO[h] });

  // ---------- reading one word ----------
  const lookV = w => F.get(clean(w)) || G.get(loose(w)), lookW = w => E.get(clean(w)) || L.get(loose(w));
  // Hindi letters for a word that is in no list. Of several spellings the one that the model knows is taken.
  const letters = w => {
    const h = clean(w).replace(/\u0b5f/g, 'ଯ').replace(/[\u0b71\u0b35]/g, '\u0935').replace(/[\u0b01-\u0b70]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x200)).replace(/ळ/g, 'ल').normalize('NFC'); let l = ['']; for (const c of h) l = l.length > 64 ? l.map(s => s + c) : l.flatMap(s => c === 'ब' ? [s + 'ब', s + 'व'] : c === 'श' || c === 'ष' ? [s + c, s + 'स'] : c === 'अ' ? [s + 'अ', s + 'ऑ'] : [s + c]);
    return l.find(s => known.has(s)) || h;
  };
  // A word that is written together with its helpers: ଖାଇନାହିଁ, କରିପାରିବି, ହୋଇଯାଇଛି
  function parts(w) {
    const c = clean(w); if (F.has(c) || E.has(c)) return [w]; if (/^ନ./.test(c) && F.has(c.slice(1)) && !E.has(c)) return ['ନ', c.slice(1)];
    for (let i = c.length - 1; i > 1; i--) { const a = c.slice(0, i), b = c.slice(i), x = F.get(a) || G.get(loose(a)); if (!x || !/[\u0b05-\u0b39\u0b5c-\u0b5f\u0b71]/.test(b[0])) continue; const y = lookV(b) || (b.length > 3 && parts(b).length > 1 ? 1 : 0); if (!y) continue; const ok = y === 1 || y.some(r => r.v.be || HELP.has(r.v.or)) && (x.some(r => /^(i|u|x)$/.test(r.t)) || y.some(r => r.not)); if (ok) return [a, ...parts(b)]; }
    return [w];
  }
  // A noun with its endings: the stem must be in the list, otherwise only the long endings are taken off
  function named(w) {
    const c = clean(w), l = loose(w); for (const [e, pl, cs, clock] of ENDS) {
      for (const [x, y, M] of [[c, clean(e), E], [l, loose(e), L]]) { if (!x.endsWith(y) || x.length - y.length < 2 && x.length - y.length < 1) continue; const s = x.slice(0, -y.length), hit = M.get(s) || M.get(`${s}୍`); const h = hit?.find(q => q.k === 'n' || q.k === 'a' || q.k === 'i'); if (!h || /^[େୁ]$/.test(e) && (/[\u0b3e-\u0b4d]$/.test(s) || h.k !== 'n') || e === 'ଣ' && h.k !== 'i' || e === 'ଏ' && !/[\u0b3e-\u0b4c]$/.test(s)) continue; return { ...h, pl: pl || h.pl, c: h.man && e === 'େ' ? '' : cs, one: e.startsWith('ଟିଏ'), clock: clock && h.k === 'i', many: h.man && e === 'େ' }; }
    }
    for (const [e, pl, cs] of ENDS) if (clean(e).length > 1 && c.endsWith(clean(e)) && c.length - clean(e).length > 1) return { k: 'n', hi: letters(c.slice(0, -clean(e).length)), pl, c: cs, by: 'में', man: /ଙ୍କ|ମାନ/.test(e), new: true };
    return null;
  }
  function read(w) {
    if (/^[0-9\u0b66-\u0b6f]+/.test(w)) { const m = w.match(/^([0-9\u0b66-\u0b6f.,:]+)(.*)$/), num = m[1].replace(/[\u0b66-\u0b6f]/g, c => c.charCodeAt(0) - 0x0b66), e = ENDS.find(x => clean(x[0]) === clean(m[2])); return { k: 'i', num: true, hi: num, c: e?.[2] || '', clock: e?.[3], by: 'में' }; }
    if (!/[\u0b00-\u0b7f]/.test(w)) return { k: 'n', hi: w, new: true, by: 'में' };
    const v = lookV(w), x = lookW(w), exact = E.has(clean(w)); if (x && (exact || !v)) { const y = x.find(q => q.k === 'who') || x[0]; return { ...y, ...(v && { verb: v }), ...(x.length > 1 && { all: x }) }; } if (v) return { k: 'v', verb: v };
    return named(w) || { k: 'n', hi: letters(w), new: true, by: 'में' };
  }

  // ---------- one sentence ----------
  function sentence(text, ask) {
    let t = text.split(/[\s,;:"“”()।!-]+/).filter(Boolean).flatMap(parts).map(w => ({ w, ...read(w) }));
    // a question: କି at the end
    const last = t.at(-1); if (last && /^(କି|ନା)$/.test(clean(last.w)) && t.length > 1) { t.pop(); ask = clean(last.w) === 'କି' ? 2 : ask; }
    // "... ବୋଲି ...": what was said comes after the speaker
    const b = t.findIndex(x => clean(x.w) === 'ବୋଲି'); if (b > 0 && b < t.length - 1) {
      let said = t.slice(0, b), by = t.slice(b + 1); const first = t[0]; if (!by.some(x => x.k === 'who' && !x.c || x.k === 'n' && x.man && !x.c)) { by = [first, ...by]; if (first.k !== 'who') said = [{ w: 'ସେ', k: 'who', who: WHO.he, c: '' }, ...said.slice(1)]; }
      return `${clause(by)} कि ${clause(said)}`;
    }
    const out = []; let from = 0; const isV = i => t[i]?.verb, tail = i => { const n = t[i + 1]; return !n || n.k === 'i' && /^(और|लेकिन|या|इसलिए|क्योंकि|कि|तो|जब|अगर|नहीं तो|फिर भी)$/.test(n.hi) || n.verb?.some(r => r.not); };
    // cut after every finite verb
    for (let i = 0; i < t.length; i++) { const fin = isV(i) && t[i].verb.some(r => r.p && r.t !== 'u' && !(r.t === 'past' && r.p === 'r' && !tail(i) && i < t.length - 1)), joined = isV(i + 1) && (t[i + 1].verb.some(r => r.not) || t[i].verb.some(r => /^(i|x|u)$/.test(r.t))); if (fin && !joined && (t[i].k === 'v' || tail(i)) && i < t.length - 1 && t.slice(i + 1).some(x => x.verb)) { out.push(clause(t.slice(from, i + 1))); from = i + 1; } }
    if (from < t.length) out.push(clause(t.slice(from), out.length > 0)); const s = out.filter(Boolean).join(' '); return (ask === 2 && !/^(क्या|कौन|कब|कहाँ|क्यों|कैसे) /.test(s) ? 'क्या ' : '') + s + (ask ? '?' : '।');
  }

  // ---------- one clause: one verb at its end ----------
  function clause(t, later) {
    t = t.map(x => ({ ...x })); const out = []; let pre = [];
    while (t.length > 1 && t[0].k === 'i' && /^(और|लेकिन|या|इसलिए|क्योंकि|कि|तो|जब|तब|अगर|हालाँकि|फिर भी|हाँ|नहीं|नहीं तो|कृपया|नमस्ते|धन्यवाद|अरे|ओह|वाह|शाबाश)$/.test(t[0].hi)) pre.push(t.shift().hi);
    // which words are verbs here
    const end = t.length; t.forEach((x, i) => { if (!x.verb) return; const n = t[i + 1], r = x.verb; x.is = x.k === 'v' || (i === end - 1 || n?.verb?.some(q => q.not) || n?.k === 'v' && r.some(q => q.t === 'i' || q.t === 'x')) && !r.every(q => q.t === 'x') && i > 0; });
    // idioms: a word and the verb after it
    for (let i = 0; i < t.length - 1; i++) { const n = t[i + 1]; if (!n.verb) continue; const r = n.verb.find(r => idiom.has(`${loose(t[i].w)} ${r.v.or}`)); if (!r) continue; const v = idiom.get(`${loose(t[i].w)} ${r.v.or}`); n.verb = n.verb.filter(q => q.v === r.v).map(q => ({ ...q, v: { ...v, hi: v.hi } })); n.is = true; n.k = 'v'; t.splice(i, 1); i--; }

    // the verb of the clause with its helpers, read from the end
    let no = false, V = null, hasIf = false, i = t.length - 1, tail = []; const say = (r) => r;
    while (i >= 0 && !t[i].is && !t[i].verb && t[i].k === 'i' && /^(तो|ही|भी)$/.test(t[i].hi)) tail.unshift(t[i--]);
    const best = (x, want) => x.verb.find(r => want.test(r.t)) || x.verb[0];
    if (i >= 0 && t[i].is) {
      let r = best(t[i], /^(does|doing|has|past|wasdoing|had|will|willdo|willhave|would|wouldhave|do)$/), j = i - 1; const prev = t[j];
      if (r.not && prev?.is) { no = true; const q = prev.verb; const d = q.find(z => z.t === 'i') && !q.some(z => z.p && z.t !== 'u') ? { ...q.find(z => z.t === 'i'), t: 'has', p: r.p } : q.find(z => z.t === 'u') ? { ...q.find(z => z.t === 'u'), t: 'doing', p: r.p } : q.find(z => z.t === 'do') || q.find(z => z.p) || { ...q[0], odd: true }; r = d; j--; }
      else if (r.no && !r.v.be) no = true; else if (r.no) { no = true; if (prev?.is && !r.not) { const q = prev.verb.find(z => z.t === 'i' || z.t === 'u'); if (q) { r = { ...q, t: q.t === 'i' ? 'had' : 'wasdoing', p: r.p }; j--; } } }
      let hi = r.v.hi, v = r.v, trans = v.t, inf = null;
      // helpers: କରି ପାରିବି, କରି ସାରିଛି, କରି ଦେଲି
      const q = t[j]; if (q?.is && !v.be) {
        const a = q.verb.find(z => z.t === 'i'), x = q.verb.find(z => z.t === 'x'), key = a && idiom.get(`${loose(q.w)} ${v.or}`);
        if (key) { hi = key.hi; trans = key.t; j--; }
        else if (x && v.or === 'ଯା') { hi = `${done(x.v.hi)} जा`; trans = false; v = { ...v, pass: x.v }; j--; }
        else if (a && HELP.has(v.or) && v.or !== 'ହେ') { const s = a.v.hi, h = { ପାର: 'सक', ସାର: 'चुक', ପଡ଼: 'जा', ପକା: 'डाल', ଉଠ: 'उठ', ବସ: 'बैठ' }[v.or] || v.hi; hi = `${s} ${h}`; trans = /^(ଦେ|ନେ|ପକା|ରଖ)$/.test(v.or) && a.v.t; v = { ...a.v, aux: v.or }; j--; }
      }
      V = { hi, v, r, trans, no }; t = t.slice(0, j + 1); if (tail.length) t.push(...tail);
      // a "before" word such as ନ
      if (t.at(-1) && clean(t.at(-1).w) === 'ନ') { V.no = no = true; t.pop(); }
    } else if (i >= 0 && t[i].k === 'i' && t[i].hi === 'चाहिए') { t.splice(i, 1); V = { need: true }; } else if (i > 0 && t[i].verb?.some(r => r.not)) { no = true; t.splice(i, 1); if (t.at(-1)?.hi === 'चाहिए') { t.pop(); V = { need: true, no }; } else V = { v: be, hi: 'है', r: { t: 'does', p: t[i]?.p || '13' }, no }; }
    if (V?.v?.be && t.at(-1)?.hi === 'चाहिए' && t.at(-1).k === 'i') { t.pop(); V = { need: true, no: V.no, was: V.r.t === 'past' }; }
    // ହେଉଛି in the middle: "the capital is ..."
    if (!V || V.v?.be) { const k = t.findIndex((x, n) => n > 0 && n < t.length - (V ? 0 : 1) && x.is && x.verb.some(r => r.v.or === 'ହେ' && r.t === 'doing')); if (k > 0 && !V) { const r = t[k].verb.find(q => q.t === 'doing'); t.splice(k, 1); V = { v: be, hi: 'है', r: { t: 'does', p: r.p } }; } }

    // who does it
    const bare = x => (x.k === 'n' || x.k === 'who' || x.k === 'v' && x.verb.some(r => r.t === 'inf')) && !x.c && !x.is, free = t.findIndex((x, n) => x.k === 'who' && !x.c && t[n + 1]?.k !== 'post'), p0 = V?.r?.p || '';
    let sub = free >= 0 ? free : /^(1|w|u)$/.test(p0) ? -1 : t.findIndex((x, n) => x.k === 'n' && !x.c && !x.day && t[n + 1]?.k !== 'post' && !(t[n + 1]?.k === 'n' && !t[n + 1].c && !t[n + 1].man && x.man && 0)); if (sub < 0 && !p0) sub = t.findIndex(bare);
    const S = t[sub], sp = S ? S.k === 'who' ? S.who[5] : S.pl || S.r || S.many ? 'r' : '3' : '', asked = t.some(x => /^(क्या|कहाँ|कब|क्यों|कैसे|कितना)$/.test(x.hi)), p = !p0 ? sp || '3' : sp && p0.includes(sp) ? sp : p0.length === 1 ? p0 : p0 === 'u3' ? S ? '3' : 'u' : S ? '3' : V?.v?.be ? '3' : '1';
    const fem = !!S?.f, many = S ? S.k === 'who' ? !!S.who[6] : !!(S.pl || S.r || S.many || p === 'r') : p === 'w' || p === 'r' || p === 'u';
    if (V?.v?.or === 'ହେ' || V?.v?.or === 'ପଡ଼') { const q = t.at(-1); if (q?.is && q.verb.some(r => r.t === 'to')) V.must = true; }
    const byWhom = V && !V.need && !V.must && V.trans && PERFECT.has(V.r.t) && !V.no | 0 || V && !V.need && !V.must && V.trans && PERFECT.has(V.r.t);
    const wants = V?.need, obj = t.findLast?.((x, n) => n !== sub && x.k === 'n' && !x.c && !x.day && t[n + 1]?.k !== 'post');

    // the Hindi words, one after the other
    for (let n = 0; n < t.length; n++) {
      const x = t[n], nx = t[n + 1], head = t.slice(n + 1).find(y => !(y.k === 'a' || y.k === 'i' && !y.c || y.c === 'ka' && y.k !== 'who' || y.k === 'this')), H = head && head.k === 'n' ? { f: head.f, pl: head.pl || head.many, ob: !!head.c || t[t.indexOf(head) + 1]?.k === 'post' || head === S && byWhom } : null, post = nx?.k === 'post' ? nx : null;
      if (x.is) { // a verb inside the clause
        const r = x.verb.find(q => /^(inf|to|i|i2|of|in|as|from|till|whodid|whodoes|past|had|u|x)$/.test(q.t)) || x.verb[0], s = r.v.be ? 'हो' : r.v.hi, main = V?.v?.or;
        if (r.t === 'to') { out.push(V?.must || V?.need || /^(ଚାହ)$/.test(main) || V?.hi === 'लग' && t[n + 1]?.k === 'a' ? `${s}ना` : FAR.has(main) || main === 'ଦେ' || main === 'ଲାଗ' ? `${s}ने` : nx && /^(कोशिश|इच्छा|अनुमति|सलाह)$/.test(nx.hi) || /कोशिश/.test(V?.hi) ? `${s}ने की` : `${s}ने के लिए`); continue; }
        if (r.t === 'inf') { if (post) { n++; out.push(/^के समय$/.test(post.hi) ? `${s}ते समय` : post.hi === 'ही' ? `${s}ते ही` : `${s}ने ${post.hi}`); } else out.push(nx?.k === 'n' && !wants ? `${s}ने वाला` : `${s}ना`); continue; }
        if (r.t === 'i' || r.t === 'i2') { out.push(r.v.hi === 'कर' || / कर$/.test(r.v.hi) ? `${s}के` : `${s}कर`); continue; } if (r.t === 'of') { out.push(`${s}ने का`); continue; } if (r.t === 'in') { out.push(`${s}ने में`); continue; } if (r.t === 'as') { out.push(`${s}ने के कारण`); continue; } if (r.t === 'from') { out.push(`${s}ने से`); continue; } if (r.t === 'till') { out.push(`${s}ने तक`); continue; }
        if (r.t === 'whodid') { out.push(r.v.be ? 'होने वाला' : `${done(s, H?.f, H?.pl)} हुआ`); continue; } if (r.t === 'whodoes') { out.push(`${s}ने वाला`); continue; } if (r.t === 'u') { out.push(`${s}ते हुए`); continue; } if (r.t === 'x') { out.push(done(s, H?.f, H?.pl)); continue; }
        // ...ଲେ: if
        const w = [...t.slice(0, n)].reverse().find(y => y.k === 'who' && !y.c || y.k === 'n' && !y.c); if (!hasIf && !pre.includes('अगर')) { pre.push('अगर'); hasIf = true; } out.push(`${r.t === 'had' ? habit(s, w?.f, 0) : may(s, w?.k === 'who' ? w.who[5] || '3' : w?.pl ? 'r' : '3')} तो`); continue;
      }
      if (x.k === 'who') {
        const [a, by, to, his, af] = x.who; if (post && (!x.c || x.c === 'ka')) { n++; const h = post.hi; out.push(/^के |^का /.test(h) ? /^(आप|सब|किसी)$/.test(af) ? `${af} ${h}` : `${his}े ${h.slice(3)}` : /^की /.test(h) ? `${his}ी ${h.slice(3)}` : `${af}${/^से/.test(h) ? '' : ' '}${h}`); continue; }
        if (x.c === 'ka' && wants && n < 2 && !x.done) { out.push(to); continue; } if (x.c === 'ka') { const h = H || (S && S !== x ? { f: S.f, pl: S.pl } : {}); out.push(his + (h.f ? 'ी' : h.pl || h.ob ? 'े' : 'ा')); continue; }
        if (x.c === 'ko') { out.push(V?.v?.s ? `${af}से` : to); continue; } if (x.c === 'se') { out.push(`${af}से`); continue; } if (x.c === 'me') { out.push(`${af}में`); continue; } out.push(n === sub && wants ? to : n === sub && V?.must ? to : n === sub && byWhom ? by : a); continue;
      }
      if (x.k === 'this') { out.push(H?.ob ? x.who[4] : H?.pl ? x.who[0] === 'यह' ? 'ये' : 'वे' : x.who[0]); continue; }
      if (x.k === 'post') { const lone = { 'के पास': 'पास', 'से पहले': 'पहले', 'के बाद': 'बाद में', 'के ऊपर': 'ऊपर', 'के नीचे': 'नीचे', 'के अंदर': 'अंदर', 'के बाहर': 'बाहर', 'के पीछे': 'पीछे', 'के सामने': 'सामने' }[x.hi]; out.push(n === 0 ? lone || x.hi : x.hi); continue; }
      if (x.k === 'a') { const z = x.c && !H; out.push(like(x.hi, H || (V?.hi === 'लग' ? { f: S?.f } : S && !nx ? { f: S.f, pl: S.k === 'who' ? S.who[6] : S.pl } : {})) + (z ? { ko: ' को', ka: ' का', se: ' से', me: ' में' }[x.c] || '' : '')); continue; }
      if (x.k === 'i') {
        if (x.clock && (x.c || !nx || nx.verb?.some(r => r.v.or === 'ବାଜ')) && /^[\d:]+$|^(एक|दो|तीन|चार|पाँच|छह|सात|आठ|नौ|दस|ग्यारह|बारह)$/.test(x.hi)) { out.push(`${x.hi} बजे${x.c === 'se' ? ' से' : ''}`); continue; }
        // since: ଦୁଇ ବର୍ଷ ହେଲା
        out.push((/^(कितना|इतना|उतना|जितना|कौन सा|थोड़ा|पूरा)$/.test(x.hi) ? like(x.hi, H || { f: S?.f }) : x.hi) + (x.c ? ` ${{ ko: 'को', ka: 'का', se: 'से', me: x.num ? 'में' : 'में' }[x.c]}` : '')); continue;
      }
      // nouns
      const mine = t.slice(Math.max(0, n - 2), n).some(y => y.c === 'ka'), word = x.alt && mine ? x.alt : x.hi, ergs = n === sub && byWhom, far = x.c === 'ko' && !x.man && FAR.has(V?.v?.or), ob = !!x.c && !(x.c === 'ko' && far && 0) || !!post || ergs, N = noun(word, { f: x.f, pl: x.pl || x.many, ob }); if (x.one) out.push('एक');
      if (post) { n++; out.push(`${N} ${post.hi}`); continue; }
      const since = nx?.is && nx.verb.some(r => r.v.or === 'ହେ' && r.t === 'past') && t[n - 1]?.k === 'i'; if (since) { out.push(`${N} से`); n++; continue; }
      if (x.c === 'ka') { const h = H || {}; out.push(`${N} ${h.f ? 'की' : h.pl || h.ob ? 'के' : 'का'}`); continue; }
      out.push(N + (ergs ? ' ने' : x.c === 'ko' ? far ? '' : V?.v?.s ? ' से' : ' को' : x.c === 'se' ? ' से' : x.c === 'me' ? /^घर$/.test(word) ? ' पर' : x.by ? ` ${x.by}` : '' : n === sub && (wants || V?.must) && x.man ? ' को' : ''));
    }

    // the verb
    if (!V) { const live = t.filter(x => !(x.k === 'i' && /^(हाँ|नहीं|ठीक)$/.test(x.hi))); if (live.length > 1 && (S || t.some(x => x.k === 'a')) && !t.at(-1)?.is) out.push(IS[p]); }
    else if (V.need) { const q = out.at(-1); if (V.no && q) out.splice(-1, 1, 'नहीं', q); out.push(V.was ? 'चाहिए था' : 'चाहिए'); }
    else {
      const { r, hi } = V; let s, t1 = r.t, f = fem, m = many, pp = p; if (t1 === 'u') t1 = 'does';
      if (t1 === 'inf') { pre.unshift('चलो'); t1 = 'if'; pp = 'w'; } if (byWhom) { f = !!obj?.f; m = !!obj?.pl; pp = '3'; } if (V.must) { f = false; m = false; pp = '3'; if (V.v.or === 'ପଡ଼') V.hi = 'पड़'; }
      if (V.v.be) s = t1 === 'does' ? IS[pp] : t1 === 'past' ? was(pp, f) : t1 === 'will' ? will('हो', pp, f) : t1 === 'would' ? habit('हो', f, m) : 'हो'; else if (V.hi === 'याद है') s = 'याद है'; else s = verb(V.hi, t1, pp, f, m);
      const mat = V.no ? t1 === 'do' ? 'मत ' : 'नहीं ' : ''; out.push(mat + s);
    }
    return [...pre, ...out].join(' ').replace(/\s+/g, ' ').trim();
  }

  // Odia text to Hindi text, sentence by sentence
  const hindi = s => (s.replace(/\u0b64|\u0965/g, '।').match(/[^।॥.!?\n]+[।॥.!?\n]*/g) || []).map(x => x.trim()).filter(x => /[^\s।॥.!?]/.test(x)).map(x => sentence(x, /\?/.test(x) ? 1 : 0)).join(' ');
  return { hindi, read, parts, forms: F, words: E };
}
