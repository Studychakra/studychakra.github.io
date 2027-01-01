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
  return a + (/[ाोेआ]$/.test(r) ? r + pick(f, pl, ['या', 'ए', 'ई', 'ईं']) : r === 'छू' ? pick(f, pl, ['छुआ', 'छुए', 'छुई', 'छुईं']) : r + pick(f, pl, ['ा', 'े', 'ी', 'ीं']));
}
const habit = (stem, f, pl) => stem + (f ? 'ती' : pl ? 'ते' : 'ता'), prog = (stem, f, pl) => `${stem} ${f ? 'रही' : pl ? 'रहे' : 'रहा'}`;
// 1 = I, w = we, u = you, r = they or a person one respects, 3 = he, she, it
function may(stem, p) {
  const [a, r] = split(stem), v = /[ाोेीआ]$/.test(r) || r === 'छू', s = r === 'पी' ? 'पि' : r === 'छू' ? 'छु' : r;
  if (/^(ले|दे)$/.test(r)) { const k = r[0]; return a + { 1: `${k}ूँ`, w: `${k}ें`, u: `${k}ो`, r: `${k}ें`, 3: r }[p]; } if (r === 'हो') return a + { 1: 'होऊँ', w: 'हों', u: 'हो', r: 'हों', 3: 'हो' }[p];
  return a + s + (v ? { 1: 'ऊँ', w: 'एँ', u: 'ओ', r: 'एँ', 3: 'ए' } : { 1: 'ूँ', w: 'ें', u: 'ो', r: 'ें', 3: 'े' })[p];
}
const will = (stem, p, f) => may(stem, p) + (f ? 'गी' : p === '1' || p === '3' ? 'गा' : 'गे'), please = stem => { const [a, r] = split(stem); return a + ({ कर: 'कीजिए', ले: 'लीजिए', दे: 'दीजिए', पी: 'पीजिए' }[r] || r + (/[ाोेआ]$/.test(r) ? 'इए' : 'िए')); };
const IS = { 1: 'हूँ', w: 'हैं', u: 'हो', r: 'हैं', 3: 'है' }, was = (p, f) => p === '1' || p === '3' ? f ? 'थी' : 'था' : f ? 'थीं' : 'थे';
const PERFECT = new Set(['past', 'has', 'had', 'willhave', 'wouldhave']);
// The Hindi form for one of the Odia tenses
function verb(stem, t, p, f, pl) {
  if (stem.startsWith('चला ')) stem = (f ? 'चली' : pl || /[wur]/.test(p) ? 'चले' : 'चला') + stem.slice(3);
  switch (t) {
    case 'does': return `${habit(stem, f, pl)} ${IS[p]}`; case 'doing': return `${prog(stem, f, pl)} ${IS[p]}`; case 'has': return `${done(stem, f, pl && !f)} ${IS[p]}`; case 'past': return done(stem, f, pl);
    case 'wasdoing': return `${prog(stem, f, pl)} ${was(p, f)}`; case 'had': return `${done(stem, f, pl && !f)} ${was(p, f)}`; case 'will': return will(stem, p, f); case 'willdo': return `${prog(stem, f, pl)} ${will('हो', p, f)}`; case 'willhave': return `${done(stem, f, pl && !f)} ${will('हो', p, f)}`;
    case 'used': return `${habit(stem, f, pl)} ${was(p, f)}`; case 'would': return habit(stem, f, pl); case 'wouldhave': return `${done(stem, f, pl && !f)} ${habit('हो', f, pl)}`; case 'do': return p === 'r' ? please(stem) : may(stem, 'u'); case 'if': return may(stem, p); default: return stem;
  }
}
// What comes over somebody: the person gets "ko", and the verb agrees with the thing (मुझे नींद आ रही है)
const COMES = /^(देर हो|नींद आ|भूख लग|प्यास लग|ठंड लग|गर्मी लग|याद आ|याद है|याद रह|मज़ा आ|शर्म आ|उल्टी हो|दुख हो|खुशी हो|डर लग|पसंद आ)/, ILL = /^(बुखार|सर्दी|खाँसी|सिरदर्द|ज़ुकाम|बीमारी|चोट|भूख|प्यास|नींद|ठंड|गर्मी)$/;
// Of these verbs the last word alone takes the "not": चिंता मत करो
const NOUNS = /^(?!(वापस|चला|ले|आ|जा|सो|बैठ|उठ|भूल|खो|मर|गिर|टूट|थक|रुक|फट|खत्म) ).+ (कर|हो|दे|ले|लग|आ|बना|गा|सुन|खींच|माँग|बोल|खोल|खेल|रख|सक|पा|चुक|भर|मिल|है)$/;
// The forms of a Hindi noun or adjective
const KEEP = /(पिताजी|दादाजी|राजा|नेता|चाचा|नाना|मामा|मौसा|दादा|ओडिशा|अमेरिका|राउरकेला|कृष्णा)$/, NUMBER = /^(एक|दो|तीन|चार|पाँच|छह|सात|आठ|नौ|दस|ग्यारह|बारह|तेरह|चौदह|पंद्रह|सोलह|सत्रह|अठारह|उन्नीस|बीस|पच्चीस|तीस|चालीस|पचास|साठ|सत्तर|अस्सी|नब्बे|सौ|हज़ार|लाख|करोड़|ढाई|डेढ़)$/;
// Things that are counted, not measured: how many books, how much milk
const COUNT = /^(?!(पानी|दूध|चाय|कॉफी|चावल|खाना|चीनी|नमक|तेल|घी|समय|काम|दाम|धन|पैसा|मिट्टी|रोशनी|बिजली|पढ़ाई|देर|दूरी|उम्र|वज़न|ज्ञान|खुशी|प्यार|गर्मी|सर्दी|बारिश|मेहनत|भूख|प्यास)$)/, WOMAN = /^(ओडिया|हिंदी|अंग्रेज़ी|खुशी|ठंड|गर्मी|भूख|प्यास|नींद|तकलीफ|मुलाकात|मदद|बात|शादी|मेहनत|तारीफ|मरम्मत|चिंता|कोशिश|माफी|खेती|उम्मीद|योजना|देर|नकल|देखभाल|पढ़ाई|गलती|फोटो) /;
function noun(h, { f, pl, ob }) {
  if (h === 'आदमी' && pl) return ob ? 'लोगों' : 'लोग'; if (KEEP.test(h) || /ो$/.test(h) || / /.test(h) && !/[ािी]$/.test(h)) return h; if (f) return !pl ? h : ob ? /ी$/.test(h) ? `${h.slice(0, -1)}ियों` : /ि$/.test(h) ? `${h}यों` : /ा$/.test(h) ? `${h}ओं` : `${h}ों` : /ी$/.test(h) ? `${h.slice(0, -1)}ियाँ` : /ि$/.test(h) ? `${h}याँ` : /ा$/.test(h) ? `${h}एँ` : `${h}ें`;
  if (/ा$/.test(h)) return pl && ob ? `${h.slice(0, -1)}ों` : pl || ob ? `${h.slice(0, -1)}े` : h; return pl && ob ? /ी$/.test(h) ? `${h.slice(0, -1)}ियों` : /[ूु]$/.test(h) ? `${h.replace(/ू$/, 'ु')}ओं` : /[ेोिँ]$/.test(h) ? h : `${h}ों` : h;
}
const like = (h, { f, pl, ob } = {}) => / हुआ$/.test(h) ? like(h.slice(0, -4), { f, pl, ob }) + (f ? ' हुई' : pl || ob ? ' हुए' : ' हुआ') : /ाँ$/.test(h) ? h.slice(0, -2) + (f ? 'ईं' : pl || ob ? 'एँ' : 'ाँ') : /[^ािी]ा$|या$/.test(h) && !/^(अच्छा तरह|पसंदीदा|ओडिया)$/.test(h) ? h.replace(/या$/, f ? 'ई' : pl || ob ? 'ए' : 'या').replace(/ा$/, f ? 'ी' : pl || ob ? 'े' : 'ा') : h;

// ---------- who ----------
// who did it, whom, whose (without its ending), after him; person; plural
const WHO = { I: ['मैं', 'मैंने', 'मुझे', 'मेर', 'मुझ', '1'], we: ['हम', 'हमने', 'हमें', 'हमार', 'हम', 'w', 1], thou: ['तू', 'तूने', 'तुझे', 'तेर', 'तुझ', 'u'], you: ['तुम', 'तुमने', 'तुम्हें', 'तुम्हार', 'तुम', 'u', 1], sir: ['आप', 'आपने', 'आपको', 'आपक', 'आप', 'r', 1], he: ['वह', 'उसने', 'उसे', 'उसक', 'उस', '3'], his: ['वे', 'उन्होंने', 'उन्हें', 'उनक', 'उन', 'r', 1], they: ['वे लोग', 'उन लोगों ने', 'उन लोगों को', 'उन लोगों क', 'उन लोगों', 'r', 1],
  it: ['यह', 'इसने', 'इसे', 'इसक', 'इस', '3'], that: ['वह', 'उसने', 'उसे', 'उसक', 'उस', '3'], these: ['ये', 'इन्होंने', 'इन्हें', 'इनक', 'इन', 'r', 1], those2: ['वे', 'उन्होंने', 'उन्हें', 'उनक', 'उन', 'r', 1], who: ['कौन', 'किसने', 'किसे', 'किसक', 'किस', '3'], some: ['कोई', 'किसी ने', 'किसी को', 'किसी क', 'किसी', '3'], self: ['खुद', 'खुद', 'खुद को', 'अपन', 'अपने', ''], all: ['सब', 'सबने', 'सबको', 'सबक', 'सब', 'r', 1], which: ['जो', 'जिसने', 'जिसे', 'जिसक', 'जिस', '3'], those: ['जो लोग', 'जिन लोगों ने', 'जिन लोगों को', 'जिन लोगों क', 'जिन लोगों', 'r', 1] };
const PRO = { I: ['ମୁଁ,ମୁ', 'ମୋତେ,ମତେ,ମୋକୁ', 'ମୋର,ମୋ,ମୋହର', 'ମୋଠାରୁ,ମୋଠୁ'], we: ['ଆମେ,ଆମେମାନେ,ଆମ୍ଭେମାନେ', 'ଆମକୁ,ଆମମାନଙ୍କୁ,ଆମ୍ଭମାନଙ୍କୁ', 'ଆମର,ଆମ,ଆମମାନଙ୍କର,ଆମମାନଙ୍କ', 'ଆମଠାରୁ,ଆମଠୁ'], thou: ['ତୁ', 'ତୋତେ,ତତେ', 'ତୋର,ତୋ', 'ତୋଠାରୁ,ତୋଠୁ'], you: ['ତୁମେ,ତମେ,ତୁମେମାନେ,ତମେମାନେ', 'ତୁମକୁ,ତମକୁ,ତୁମମାନଙ୍କୁ', 'ତୁମର,ତମର,ତୁମ,ତମ,ତୁମମାନଙ୍କର', 'ତୁମଠାରୁ,ତୁମଠୁ,ତମଠୁ'], sir: ['ଆପଣ,ଆପଣମାନେ', 'ଆପଣଙ୍କୁ,ଆପଣମାନଙ୍କୁ', 'ଆପଣଙ୍କର,ଆପଣଙ୍କ,ଆପଣମାନଙ୍କର,ଆପଣମାନଙ୍କ', 'ଆପଣଙ୍କଠାରୁ,ଆପଣଙ୍କଠୁ'],
  he: ['ସେ', 'ତାକୁ,ତାହାକୁ', 'ତାର,ତା,ତାହାର', 'ତାଠାରୁ,ତାଠୁ,ତାହାଠାରୁ'], his: ['', 'ତାଙ୍କୁ', 'ତାଙ୍କର,ତାଙ୍କ', 'ତାଙ୍କଠାରୁ,ତାଙ୍କଠୁ'], they: ['ସେମାନେ', 'ସେମାନଙ୍କୁ', 'ସେମାନଙ୍କର,ସେମାନଙ୍କ', 'ସେମାନଙ୍କଠାରୁ,ସେମାନଙ୍କଠୁ'], it: ['ଏହା,ଏଇଟା,ଏଇଟି,ଏଟା,ଏଟି,ଇଏ,ୟେ', 'ଏହାକୁ,ଏଇଟାକୁ,ୟାକୁ', 'ଏହାର,ୟାର,ୟାଙ୍କର', 'ଏହାଠାରୁ,ଏଥିରୁ', 'ଏଥିରେ'], that: ['ତାହା,ସେଇଟା,ସେଇଟି,ସେଟା,ସେଟି', 'ସେଇଟାକୁ,ସେଟାକୁ', '', 'ସେଥିରୁ', 'ସେଥିରେ'], these: ['ଏମାନେ,ଏଗୁଡ଼ିକ,ଏଗୁଡ଼ା', 'ଏମାନଙ୍କୁ,ଏଗୁଡ଼ିକୁ', 'ଏମାନଙ୍କର,ଏମାନଙ୍କ,ଏଗୁଡ଼ିକର', ''], those2: ['ସେଗୁଡ଼ିକ,ସେଗୁଡ଼ା', 'ସେଗୁଡ଼ିକୁ', 'ସେଗୁଡ଼ିକର', ''],
  who: ['କିଏ,କେ', 'କାହାକୁ', 'କାହାର,କାହା', 'କାହାଠାରୁ,କାହାଠୁ'], some: ['କେହି', 'କାହାରିକୁ', 'କାହାରି', ''], self: ['ନିଜେ', 'ନିଜକୁ', 'ନିଜର,ନିଜ', ''], all: ['ସମସ୍ତେ,ସଭିଏଁ', 'ସମସ୍ତଙ୍କୁ', 'ସମସ୍ତଙ୍କର,ସମସ୍ତଙ୍କ', ''], which: ['ଯିଏ', 'ଯାହାକୁ', 'ଯାହାର,ଯାହାଙ୍କର,ଯାହାଙ୍କ', ''], those: ['ଯେଉଁମାନେ', 'ଯେଉଁମାନଙ୍କୁ', 'ଯେଉଁମାନଙ୍କର,ଯେଉଁମାନଙ୍କ', ''] };
const CASE = ['', 'ko', 'ka', 'se', 'me'];

// ---------- the words ----------
// Everything that can stand at the end of an Odia noun: [ending, plural, case, clock]
const ENDS = [['ମାନେ', 1, ''], ['ମାନଙ୍କୁ', 1, 'ko'], ['ମାନଙ୍କର', 1, 'ka'], ['ମାନଙ୍କ', 1, 'ka'], ['ମାନଙ୍କଠାରୁ', 1, 'se'], ['ମାନଙ୍କଠାରେ', 1, 'me'], ...['ଗୁଡ଼ିକ', 'ଗୁଡ଼ାକ', 'ଗୁଡ଼ା', 'ଗୁଡିକ'].flatMap(g => [['', ''], ['କୁ', 'ko'], ['ୁ', 'ko'], ['ର', 'ka'], ['ରେ', 'me'], ['ରୁ', 'se']].map(([e, c]) => [g + e, 1, c])), ...['ଟି', 'ଟା', 'ଟିଏ', 'ଗୋଟି', 'ଟୋଟି', 'ଣ'].flatMap(g => [['', ''], ['କୁ', 'ko'], ['ର', 'ka'], ['ରେ', 'me'], ['ରୁ', 'se']].map(([e, c]) => [g + e, 0, c, g === 'ଟା' && (e === 'ରେ' || !e || e === 'ରୁ')])),
  ['ଙ୍କୁ', 0, 'ko'], ['ଙ୍କର', 0, 'ka'], ['ଙ୍କ', 0, 'ka'], ['ଙ୍କଠାରୁ', 0, 'se'], ['ଙ୍କଠୁ', 0, 'se'], ['ଙ୍କରେ', 0, 'me'], ['ଠାରୁ', 0, 'se'], ['ଠୁ', 0, 'se'], ['ଠାରେ', 0, 'me'], ['କୁ', 0, 'ko'], ['ରେ', 0, 'me'], ['ରୁ', 0, 'se'], ['ର', 0, 'ka'], ['େ', 0, 'me'], ['ୁ', 0, 'se'], ['ଏ', 0, 'me']].sort((a, b) => b[0].length - a[0].length);
const FAR = new Set('ଯା ଆସ ଫେର ଚାଲ ପହଞ୍ଚ ବାହାର ପଠା ଉଠ ଓହ୍ଲା ଦୌଡ଼ ନେ ପଶ'.split(' ')), HELP = new Set('ପାର ସାର ଯା ଦେ ନେ ପକା ପଡ଼ ରଖ ଆସ ରହ ହେ ଉଠ ବସ'.split(' '));

export function build(text, known = new Set()) {
  const E = new Map(), L = new Map(), F = new Map(), G = new Map(), idiom = new Map(), many = new Map(), put = (w, x) => { const a = clean(w), b = loose(w); E.has(a) ? E.get(a).push(x) : E.set(a, [x]); L.has(b) ? L.get(b).push(x) : L.set(b, [x]); }, form = (w, x) => { const a = clean(w), b = loose(w); F.has(a) ? F.get(a).push(x) : F.set(a, [x]); G.has(b) ? G.get(b).push(x) : G.set(b, [x]); };
  const sect = {}; let at = ''; for (const l of text.split('\n')) { const m = l.match(/^\[(\w+)\]/); if (m) at = m[1]; else if (l && l[0] !== '#') (sect[at] ||= []).push(...l.split(';').map(x => x.trim()).filter(x => /=./.test(x))); }
  const entry = x => { const [, or, hi, mark = '', parts = ''] = x.match(/^([^=]+)=([^/(]+?)\s*(?:\/(\w+))?\s*(?:\((.*)\))?$/) || []; return { or: (or || '').split(',').map(w => w.trim()).filter(Boolean), hi, m: mark || '', parts: parts.split(' ').filter(Boolean) }; };

  // all forms of a verb
  const conj = (v, parts) => {
    const s = v.or, c = !/[ାେୋଁ]$/.test(s), [P, U, A, N, I, D, W, X] = parts.length ? parts : c ? [`${s}େ`, `${s}ୁ`, s, `${s}ନ୍ତି`, `${s}ି`, `${s}ିଲ`, `${s}ିବ`, `${s}ା`] : /ଁ$/.test(s) ? [s, s, s, `${s}ନ୍ତି`, s, `${s}ଲ`, `${s}ବ`, ''] : [`${s}ଏ`, `${s}ଉ`, `${s}ଅ`, `${s}ନ୍ତି`, `${s}ଇ`, `${s}ଇଲ`, `${s}ଇବ`, ''], put = (w, t, p = '') => form(w, { v, t, p });
    const five = (w, t, more) => { put(`${w}ି`, t, '1'); put(`${w}ୁ`, t, 'w'); put(w, t, more || 'u'); put(`${w}େ`, t, 'r'); if (!more) put(`${w}ା`, t, '3'); };
    put(P, 'does', '13'); put(U, 'u', 'w'); put(A, 'do', 'u'); put(N, 'does', 'r'); if (!c && !parts.length) { put(`${s}ଆନ୍ତି`, 'does', 'r'); put(`${s}ଆନ୍ତୁ`, 'do', 'r'); put(`${s}ଅନ୍ତୁ`, 'do', 'r'); } put(N.replace(/ି$/, 'ୁ'), 'do', 'r'); put(I, 'i'); for (const e of ['କି', 'କରି', 'କିନା']) put(I + e, 'i2');
    for (const [b, t] of [[U, 'doing'], [I, 'has']]) for (const k of ['ଛ', 'ଚ']) { put(`${b}${k}ି`, t, '13'); put(`${b}${k}ୁ`, t, 'w'); put(b + k, t, 'u'); put(`${b}${k}ନ୍ତି`, t, 'r'); }
    five(D, 'past'); put(`${D}ାଣି`, 'has', '3'); put(`${D}େଣି`, 'has', 'r'); put(`${D}ିଣି`, 'has', '1'); put(`${D}ଣି`, 'has', 'u'); put(`${D}ୁଣି`, 'has', 'w'); five(`${U}ଥିଲ`, 'wasdoing'); five(`${I}ଥିଲ`, 'had'); five(W, 'will', 'u3'); five(`${U}ଥିବ`, 'willdo', 'u3'); five(`${I}ଥିବ`, 'willhave', 'u3'); five(`${I}ଥାନ୍ତ`, 'wouldhave'); const n = N.replace(/ି$/, ''); put(`${n}ା`, 'would', '3'); put(`${n}େ`, 'would', 'r'); put(N, 'would', '1');
    for (const [e, t] of [['ା', 'inf'], ['ାକୁ', 'to'], ['ାର', 'of'], ['ାରେ', 'in'], ['ାରୁ', 'as'], ['ାଠାରୁ', 'from'], ['ାଯାଏଁ', 'till']]) put(W + e, t); put(`${I}ଥିବା`, 'whodid'); put(`${U}ଥିବା`, 'whodoes'); put(`${I}ଥିବାରୁ`, 'as'); put(`${U}ଥିବାରୁ`, 'as'); if (X) put(X, 'x');
  };
  const verbs = new Map(); for (const x of sect.verbs) { const e = entry(x), v = { or: e.or[0], hi: e.hi, t: e.m.includes('t'), s: e.m.includes('s') }; verbs.set(v.or, v); conj(v, e.parts); }
  for (const x of sect.phrases) { const e = entry(x), [a, b] = e.or[0].split(' '), v = { or: b || a, hi: e.hi, t: e.m.includes('t'), s: e.m.includes('s'), k: e.m.includes('k'), K: e.m.includes('K'), sure: e.m.includes('x'), idiom: true }; if (b) idiom.set(`${loose(a)} ${b}`, v); else { const k = [...verbs.values()].filter(q => a.endsWith(q.or)).sort((p, q) => q.or.length - p.or.length)[0]; if (k) idiom.set(`${loose(a.slice(0, -k.or.length))} ${k.or}`, v); } }
  // "to be" and "not"
  const be = { or: 'ଅଛ', hi: 'है', be: true }; for (const [w, t, p] of [['ଅଛି', 'does', '13'], ['ଅଛୁ', 'does', 'w'], ['ଅଛ', 'does', 'u'], ['ଅଛନ୍ତି', 'does', 'r'], ['ଅଟେ', 'does', '13'], ['ଅଟୁ', 'does', 'w'], ['ଅଟ', 'does', 'u'], ['ଅଟନ୍ତି', 'does', 'r'], ['ଥାଏ', 'does', '13'], ['ଥାଉ', 'does', 'w'], ['ଥାଅ', 'does', 'u'], ['ଥାଆନ୍ତି', 'does', 'r'], ['ଥିଲି', 'past', '1'], ['ଥିଲୁ', 'past', 'w'], ['ଥିଲ', 'past', 'u'], ['ଥିଲେ', 'past', 'r'], ['ଥିଲା', 'past', '3'], ['ଥିବି', 'will', '1'], ['ଥିବୁ', 'will', 'w'], ['ଥିବ', 'will', 'u3'], ['ଥିବେ', 'will', 'r'], ['ଥାନ୍ତି', 'would', '1'], ['ଥାନ୍ତା', 'would', '3'], ['ଥାନ୍ତେ', 'would', 'r'], ['ଥିବାରୁ', 'as', ''], ['ଥିବା', 'whodid', ''], ['ଥାଇ', 'i', '']]) { form(w, { v: be, t, p }); if (/^ଥ/.test(w)) form(`ନ${w}`, { v: be, t, p, no: true }); }
  for (const [w, p] of [['ନାହିଁ', '13u'], ['ନାଇଁ', '13u'], ['ନାହି', '13u'], ['ନି', '13u'], ['ନାହୁଁ', 'w'], ['ନାହଁ', 'u'], ['ନାହାନ୍ତି', 'r'], ['ନାହାଁନ୍ତି', 'r'], ['ନୁହେଁ', '13'], ['ନୁହଁ', 'u'], ['ନୁହୁଁ', 'w'], ['ନୁହଁନ୍ତି', 'r'], ['ନୁହନ୍ତି', 'r'], ['ନହେଁ', '13']]) form(w, { v: be, t: 'does', p, no: true, not: true });

  for (const x of sect.after) { const e = entry(x); for (const w of e.or) put(w, { k: 'post', hi: e.hi }); }
  for (const x of sect.together) { const e = entry(x), v = /n/.test(e.m) ? { k: 'n', hi: e.hi, f: /f/.test(e.m), pl: /p/.test(e.m), man: /m/.test(e.m), by: 'में' } : { k: 'i', hi: e.hi, fixed: true }; for (const w of e.or) many.set(w.split(' ').map(loose).join(' '), v); }
  for (const [k, name] of [['n', 'people'], ['n', 'names'], ['n', 'places'], ['n', 'things'], ['a', 'qualities'], ['i', 'small']]) for (const x of sect[name]) { const e = entry(x), [hi, alt] = e.hi.split('~'); for (const w of e.or) put(w, { k, hi, alt, f: /f/.test(e.m), r: /r/.test(e.m), pl: /p/.test(e.m), by: /v/.test(e.m) ? 'से' : /o/.test(e.m) ? 'पर' : /d/.test(e.m) ? 'को' : /n/.test(e.m) ? '' : 'में', day: /[dn]/.test(e.m), man: name === 'people' || name === 'names', place: name === 'places' }); }
  for (const [who, list] of Object.entries(PRO)) list.forEach((l, c) => l && l.split(',').forEach(w => put(w, { k: 'who', who: WHO[who], c: CASE[c] })));
  for (const [w, h] of [['ଏହି', 'it'], ['ଏଇ', 'it'], ['ଏ', 'it'], ['ସେହି', 'that'], ['ସେଇ', 'that'], ['ଯେଉଁ', 'which']]) put(w, { k: 'this', who: WHO[h], which: h === 'which' });

  // ---------- reading one word ----------
  const lookV = w => F.get(clean(w)) || G.get(loose(w)), exact = w => E.has(clean(w)) || F.has(clean(w));
  // Hindi letters for a word that is in no list. Of several spellings the one that the model knows is taken.
  const letters = w => {
    const h = clean(w).replace(/\u0b5f/g, 'ଯ').replace(/[\u0b71\u0b35]/g, '\u0935').replace(/[\u0b01-\u0b70]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x200)).replace(/ळ/g, 'ल').replace(/िं$/, 'िंग').normalize('NFC'), h2 = h.replace(/ङ्(?=[कखगघ])|ञ्(?=[चछजझ])|ण्(?=[टठडढ])|न्(?=[तथदध])|म्(?=[पफबभ])/g, 'ं'); let l = ['']; for (const c of h2) l = l.length > 64 ? l.map(s => s + c) : l.flatMap(s => c === 'ब' ? [s + 'ब', s + 'व'] : c === 'श' || c === 'ष' ? [s + c, s + 'स'] : c === 'अ' ? [s + 'अ', s + 'ऑ'] : [s + c]);
    return l.find(s => known.has(s)) || (known.has(h) ? h : h2);
  };
  // A word that is written together with its helpers: ଖାଇନାହିଁ, କରିପାରିବି, ହୋଇଯାଇଛି
  function parts(w) {
    const c = clean(w); if (F.has(c) || E.has(c)) return [w]; if (/^ନ./.test(c) && F.has(c.slice(1))) return ['ନ', c.slice(1)];
    for (const [e] of ENDS) { const y = clean(e); if (y && c.endsWith(y) && c.length - y.length > 2 && E.has(c.slice(0, -y.length))) return [w]; }   // ପାର୍କରେ: in the park, not ପାର + କରେ
    for (let i = c.length - 1; i > 1; i--) {
      const a = c.slice(0, i), b = c.slice(i); if (!/[\u0b05-\u0b39\u0b5c-\u0b5f\u0b71]/.test(b[0])) continue; const y = lookV(b), more = y ? [b] : b.length > 3 ? parts(b) : [b]; if (!y && more.length < 2) continue;
      if (y?.some(r => idiom.has(`${loose(a)} ${r.v.or}`))) return [a, b]; const x = F.get(a) || G.get(loose(a)); if (!x) continue;
      if (!y || y.some(r => (r.v.be || HELP.has(r.v.or)) && (r.not || x.some(q => /^(i|u|x)$/.test(q.t))))) return [a, ...more];
    }
    return [w];
  }
  // A noun with its endings. A stem that is in no list loses only the long endings.
  function named(w, next) {
    const c = clean(w), l = loose(w), cut = (x, y) => x.slice(0, -y.length).replace(/\u0b4d$/, '');
    for (const [x, fit, M] of [[c, clean, E], [l, loose, L]]) for (const [e, pl, cs, clock] of ENDS) {
      const y = fit(e); if (!x.endsWith(y) || x.length <= y.length) continue; const s = cut(x, y), h = M.get(s)?.find(q => q.k === 'n' || q.k === 'a' || q.k === 'i');
      if (!h || /^[େୁ]$/.test(e) && (/[\u0b3e-\u0b4d]$/.test(s) || h.k !== 'n') || e === 'ଏ' && !/[\u0b3e-\u0b4c\u0b01]$/.test(s)) continue; const many = h.man && /^[େଏ]$/.test(e); return { ...h, all: M.get(s), pl: pl || h.pl, c: many ? '' : cs, one: e.startsWith('ଟିଏ'), clock: clock && h.k === 'i', many };
    }
    for (const [e, pl, cs] of ENDS) { const y = clean(e); if (w.normalize('NFC').at(-e.length - 1) !== '\u0b4d' && c.endsWith(y) && c.length - y.length > 1 && (y.length > 1 || y === 'ର' && /[\u0b3e-\u0b4c]ର$/.test(c) && next)) return { k: 'n', hi: letters(cut(c, y)), pl, c: cs, by: 'में', man: /ଙ୍କ|ମାନ/.test(e), new: true }; }
    return null;
  }
  function read(w, next) {
    if (/^[0-9\u0b66-\u0b6f]/.test(w)) { const m = w.match(/^([0-9\u0b66-\u0b6f.,:]+)(.*)$/), num = m[1].replace(/[\u0b66-\u0b6f]/g, c => c.charCodeAt(0) - 0x0b66), e = ENDS.find(x => clean(x[0]) === clean(m[2])); return { k: 'i', num: true, hi: num, c: e?.[2] || '', clock: e?.[3] }; }
    if (!/[\u0b00-\u0b7f]/.test(w)) return { k: 'n', hi: w, new: true, by: 'में', man: /^[A-Z][a-z]+$/.test(w) };
    const c = clean(w), x = E.get(c) || (F.has(c) ? null : L.get(loose(w))), v = F.get(c) || (E.has(c) ? null : G.get(loose(w)));
    if (x) { const y = x.find(q => q.k === 'who') || x[0]; return { ...y, all: x, ...(v && { verb: v }) }; } if (v) return { k: 'v', verb: v };
    return named(w, next) || { k: 'n', hi: letters(w), new: true, by: 'में' };
  }

  // ---------- one sentence ----------
  let before = null, tongue = false;   // who did it in the clause before; is a language named in the sentence?
  const JOIN = /^(कि|लेकिन|क्योंकि|इसलिए|तो|जब|अगर|नहीं तो|फिर भी|हालाँकि)$/, FINITE = /^(does|doing|has|past|wasdoing|had|will|willdo|willhave|would|wouldhave|do)$/, UNIT = /(^| )(सेकंड|मिनट|घंटा|दिन|हफ्ता|महीना|साल|समय|देर)$/, LONE = { 'के पास': 'पास', पर: 'ऊपर', 'के बाद': 'बाद में', 'के ऊपर': 'ऊपर', 'के नीचे': 'नीचे', 'के अंदर': 'अंदर', 'के बाहर': 'बाहर', 'के पीछे': 'पीछे', 'के सामने': 'सामने', 'के साथ': 'साथ में' };
  const finite = x => x.verb?.some(r => FINITE.test(r.t)), no = x => x?.verb?.some(r => r.not), only = x => x.verb?.length && x.verb.every(r => r.t === 'past' && r.p === 'r' || r.t === 'had' && r.p === 'r');
  function sentence(text, ask, bang) {
    before = null; let t = [], wish = false, tag = '', or = false; for (const w of text.split(/[\s;:"“”()।॥!?-]+|\.(?!\d)/).filter(Boolean)) { const s = w.replace(/,+$/, ''); if (s) t.push(...s.split(',').filter(Boolean).map(x => ({ w: x }))); if (s !== w && t.length) t.at(-1).comma = true; }
    // words that mean something only together
    for (let i = 0; i < t.length; i++) for (let n = 3; n > 1; n--) {
      if (i + n > t.length) continue; const key = t.slice(i, i + n).map(x => loose(x.w)).join(' '), cut = e => key.slice(0, -loose(e).length).replace(/\u0b4d$/, ''), e = many.has(key) ? ['', 0, ''] : ENDS.find(([y]) => key.endsWith(loose(y)) && many.get(cut(y))?.k === 'n');
      if (e) { t.splice(i, n, { w: t.slice(i, i + n).map(x => x.w).join(' '), fix: { c: '', ...many.get(e[0] ? cut(e[0]) : key), ...(e[2] && { c: e[2] }) }, comma: t[i + n - 1].comma }); break; }
    }
    t = t.flatMap(x => x.fix ? [x] : parts(x.w).map((w, i, l) => ({ w, comma: i === l.length - 1 && x.comma, join: i > 0 }))); t = t.map((x, i) => x.fix ? { ...x.fix, w: x.w, comma: x.comma } : { ...x, ...read(x.w, t[i + 1]) });
    if (t.length > 1 && t[0].comma && no(t[0]) && /^ନା/.test(clean(t[0].w))) t[0] = { w: t[0].w, k: 'i', hi: 'नहीं', comma: true };
    // words that only count (ଜଣ, ମସିହା) hand their ending to the number; "two persons" keeps a word for the persons
    t = t.flatMap((x, i) => { if (x.hi !== '-') return [x]; const b = t[i - 1], n = t[i + 1]; if (x.c && b?.num) { b.c = x.c; b.clock = false; } return clean(x.w) === 'ଜଣ' && !(n && (n.k === 'n' || n.k === 'a')) ? [{ ...x, hi: 'आदमी', k: 'n', man: true, pl: true }] : []; });
    // the end of a question: କି, ନା, ତ, ନୁହେଁ କି; "or not" in the middle
    const at = (n, r) => r.test(clean(t.at(-n)?.w || '')); const k0 = t.findIndex((x, i) => i && clean(x.w) === 'କି' && t[i + 1] && /^ନାହି?ଁ$/.test(clean(t[i + 1].w))); if (k0 > 0) { t.splice(k0, 2); or = true; if (ask) ask = 1; }
    if (ask && t.length > 2) { const n = at(1, /^କି$/) ? 2 : 1, b = t.at(-n - 1); if (b && (at(n, /^ନୁହେଁ$/) && (b.comma || finite(b)) || at(n, /^(ନାହିଁ|ନା)$/) && b.comma && finite(b))) { t.splice(-n); tag = ', है न?'; b.comma = false; ask = 0; } }
    // "a human or a robot?"
    for (let i = 1; i < t.length - 1; i++) if (clean(t[i].w) === 'କି' && !finite(t[i - 1]) && /^[na]$/.test(t[i - 1].k) && /^[na]$/.test(t[i + 1].k) && !t[i - 1].c && !t[i + 1].c) { t[i] = { w: '', k: 'i', hi: 'या' }; if (!ask) ask = 1; }
    if (t.length > 1 && at(1, /^ତ$/) && ask) { t.pop(); tag = ' न?'; ask = 0; } else if (t.length > 1 && at(1, /^(କି|ନା)$/)) { const y = at(1, /^କି$/); t.pop(); if (bang && y) wish = true; else ask = y || ask ? 2 : 0; }
    if (ask && t.length > 3 && clean(t.at(-2).w) === 'ନା' && finite(t.at(-3)) && !t.at(-1).verb) { const [v, , y] = t.splice(-3); v.comma = false; t.push({ w: '', k: 'i', hi: 'या' }, y, v); ask = 2; }
    t.forEach((x, i) => {
      const n = t[i + 1], b = t[i - 1];
      // "the body is good": one feels well
      if (x.hi === 'शरीर' && !x.c && n && /^(अच्छा|ठीक|खराब|बीमार)$/.test(n.hi)) { x.hi = 'तबीयत'; x.f = true; n.hi = /^(अच्छा|ठीक)$/.test(n.hi) ? 'ठीक' : 'खराब'; n.all = null; }
      // for two years, since 2020
      if (n && UNIT.test(x.hi) && !x.c && (b?.num || NUMBER.test(b?.hi) || /^एक /.test(x.hi) || /^(कितना|कुछ)$/.test(b?.hi)) && (/^(ଧରି)$/.test(clean(n.w)) || n.verb?.some(r => r.v.or === 'ହେ' && r.t === 'past' && r.p === '3') && t[i + 2])) { x.c = 'se'; x.gone = true; n.drop = true; }
      // "happy" or "happiness", "cold" or "the cold"
      const a = x.all?.find(q => q.k === 'a'), s = x.all?.find(q => q.k === 'n'); if (b && /वार$/.test(b.hi) && b.day && x.hi === 'दिन' && !x.c) x.drop = true;
      if (a && s && !x.c) Object.assign(x, n?.k === 'post' || n?.verb?.some(r => /^(ଲାଗ|ମିଳ|ଦେ|ଅନୁଭବ)$/.test(r.v.or)) || b?.c === 'ka' ? s : a);
      if (clean(x.w) === 'ବିଷୟ' && x.k === 'post' && b && (b.k === 'a' || b.k === 'this' || b.num || NUMBER.test(b.hi) || /^(कौन सा|सब|कितना|कुछ)$/.test(b.hi))) Object.assign(x, { k: 'n', hi: 'विषय', by: 'में', all: null });
      if (/^(ओडिया|हिंदी|अंग्रेज़ी|संस्कृत)$/.test(x.hi) && x.k === 'n' && !x.c && !x.comma && n?.k === 'n' && !n.is && !n.man) Object.assign(x, { k: 'a', all: null });
      if (x.k === 'post' && LONE[x.hi] && b && /ମାନେ$/.test(clean(b.w))) Object.assign(x, { k: 'i', hi: LONE[x.hi], all: null });
      if (clean(x.w) === 'କଷ୍ଟ' && a && n?.verb?.some(r => r.v.or === 'ଲାଗ') && t.slice(0, i).some(y => y.k === 'n' && !y.man && !y.c && !y.day || y.verb?.some(r => r.t === 'inf'))) Object.assign(x, a);
      if (x.hi === 'दो' && !x.c && i > 2 && (!n || n.is) && t[i - 2].hi === 'और') x.hi = 'दोनों';
      // a verb or a noun: ବହି, ଖେଳ, ଭୁଲ
      if (x.verb && x.k !== 'v') { const end = !n || no(n) || n.k === 'i' && JOIN.test(n.hi) || x.comma, help = n?.verb?.some(r => HELP.has(r.v.or) && r.v.or !== 'ହେ' && r.v.or !== 'ନେ' && r.v.or !== 'ଦେ') && x.verb.some(r => r.t === 'i' || r.t === 'u'); x.is = help || end && i > 0 && finite(x) && !(b && (b.k === 'a' || b.k === 'this' || b.c === 'ka' || b.num || NUMBER.test(b.hi))); } else x.is = x.k === 'v';
      if (clean(x.w) === 'କମ' && x.k !== 'v') x.is = false;
      if (x.hi === 'सर') x.is = !!x.verb && !!b && (!!b.verb?.some(r => r.t === 'i') || b.k === 'n' && !b.c && !b.comma && !b.man);   // ସାର୍: "sir" or "finish"
      if (n?.verb?.some(r => idiom.get(`${loose(x.w)} ${r.v.or}`)?.sure)) { x.is = false; x.k = 'n'; }
      // calling somebody: "Ravi, come here"
      if (x.man && !x.is && !x.c && !x.pl && !(n && (n.man || n.hi === 'और')) && (/^(सर|मैडम)$/.test(x.hi) ? (x.comma || !n) && !(b?.man && !b.c && !b.comma) : x.comma && (!i || b.comma) || !n && b?.comma)) Object.assign(x, { k: 'i', fixed: true, man: false });
      if (x.hi === 'आदमी' && !x.pl && x.c && /ଙ୍କ/.test(x.w) && !(b && (b.k === 'this' || b.c === 'ka' || b.hi === 'एक'))) x.pl = true;
    }); t = t.filter(x => !x.drop);
    // "... ବୋଲି ...": what was said comes after the speaker
    const b = t.findIndex(x => clean(x.w) === 'ବୋଲି'); if (b > 0 && b < t.length - 1) {
      let said = t.slice(0, b), by = t.slice(b + 1); const first = t[0]; if (!by.some(x => x.k === 'who' && !x.c || x.k === 'n' && x.man && !x.c)) { by = [first, ...by]; if (first.k !== 'who') said = [{ w: 'ସେ', k: 'who', who: WHO.he, c: '' }, ...said.slice(1)]; }
      const first2 = clause(by); before = null; return `${ask === 2 ? 'क्या ' : ''}${first2} कि ${clause(said)}${or ? ' या नहीं' : ''}${ask ? '?' : '।'}`;
    }
    const m = t.findIndex((x, i) => i && /^(ଥିଲେ|ଥିଲା)$/.test(clean(x.w)) && t[i - 1].k !== 'post'); if (m > 0 && m < t.length - 1 && t.slice(m + 1).every(x => !x.is && (/^[na]$/.test(x.k) || x.num || x.c === 'ka')) && t.slice(m + 1).some(x => x.k === 'n' && !x.c)) t.push(...t.splice(m, 1));
    tongue = t.some(x => /^(ओडिया|हिंदी|अंग्रेज़ी|भाषा)$/.test(x.hi));
    // a clause ends after its verb, and before words such as "but" and "because"
    const cl = [[]]; t.forEach((x, i) => {
      const n = t[i + 1], now = cl.at(-1); if (x.k === 'i' && (JOIN.test(x.hi) || x.hi === 'जो' && t[i - 1]?.comma) && now.length && !(now.length === 1 && now[0].k === 'i')) cl.push([]); cl.at(-1).push(x); if (!n || !x.is || !finite(x) && !no(x)) return;
      if (no(n) || n.k === 'post' || n.is && x.verb.some(r => /^(i|x)$/.test(r.t)) || only(x) && !(n.k === 'i' && /^(और|लेकिन|कि|इसलिए|क्योंकि)$/.test(n.hi)) || x.verb.every(r => r.t === 'u' || r.t === 'inf' || !r.p && !r.not) || n.k === 'i' && /^(तो|ही|भी)$/.test(n.hi) && !t[i + 2]) return; cl.push([]);
    });
    const l = cl.filter(c => c.length), s = l.map((c, i) => clause(c, i > 0 && l[i - 1].some(x => x.is && x.verb.some(r => r.t === 'do')), ask) + (c.at(-1).comma && i < l.length - 1 ? ',' : '')).filter(Boolean).join(' ');
    const call = ask === 2 && /^(सर|मैडम|गुरुजी|भैया|भाई|दीदी|माँ|पिताजी|दोस्त|दोस्तो), /.exec(s)?.[0] || '';   // "Sir, may I ..."
    return call + ((ask === 2 && !/^(क्या|कौन|कब|कहाँ|क्यों|कैसे) /.test(s.slice(call.length)) ? 'क्या ' : wish ? 'काश ' : '') + s.slice(call.length).replace(/^(आओ|आइए|चलिए|चलो),? चलो /, '$1 ') + (or ? ' या नहीं' : '') + (tag || (ask ? '?' : bang ? '!' : '।'))).replace(/, चलो, चलो /g, ', चलो ');
  }

  // ---------- one clause: one verb at its end ----------
  function clause(t, rest, ask) {
    t = t.map(x => ({ ...x })); const out = [], pre = [];
    while (t.length > 1 && t[0].k === 'i' && /^(और|लेकिन|या|इसलिए|क्योंकि|कि|तो|जब|तब|अगर|हालाँकि|फिर भी|हाँ|नहीं|नहीं तो|कृपया|नमस्ते|धन्यवाद|अरे|ओह|वाह|शाबाश|ठीक है|सुप्रभात)$/.test(t[0].hi)) { const x = t.shift(); pre.push((x.hi === 'नहीं' && ask && rest !== undefined && clean(x.w) === 'ନା' && t.length < 3 ? 'या' : x.hi) + (x.comma || /^(हाँ|नहीं|नमस्ते|धन्यवाद|ठीक है|सुप्रभात)$/.test(x.hi) && !(ask && rest !== undefined && clean(x.w) === 'ନା' && t.length < 3) ? ',' : '')); }
    // idioms: a word and the verb after it
    for (let i = 0; i < t.length - 1; i++) { const n = t[i + 1]; if (!n.verb) continue; const key = loose(t[i].w), r = n.verb.find(r => idiom.has(`${key} ${r.v.or}`)); const v = r && idiom.get(`${key} ${r.v.or}`); if (!r || t[i].is && !v.sure && !/^(ଯା|ଆସ|ପଡ଼)$/.test(r.v.or)) continue; n.verb = n.verb.filter(q => q.v === r.v).map(q => ({ ...q, v })); n.is = true; n.k = 'v'; t.splice(i--, 1); }

    // the verb of the clause with its helpers, read from the end
    let V = null, i = t.length - 1; const tail = []; while (i > 0 && !t[i].is && t[i].k === 'i' && /^(तो|ही|भी)$/.test(t[i].hi) && t[i - 1].is) tail.unshift(t[i--]);
    const nom = t.find((x, n) => x.k === 'who' && !x.c && !(t[n + 1]?.k === 'post' && 0)), fit = l => l.find(r => FINITE.test(r.t) && nom && nom.who[5] && r.p.includes(nom.who[5])) || l.find(r => FINITE.test(r.t));
    if (i >= 0 && t[i].is) {
      const e = t[i].verb; let not = false, r = fit(e) || (e.some(x => x.t === 'inf') ? { ...e.find(x => x.t === 'inf'), p: 'w' } : e.some(x => x.t === 'u') ? { ...e.find(x => x.t === 'u') } : e[0]), j = i - 1;
      if (r.not && t[j]?.is) { not = true; const q = t[j].verb, a = q.find(z => z.t === 'i'), u = q.find(z => z.t === 'u'); r = a && !fit(q) ? { ...a, t: 'has', p: r.p } : u && !fit(q) ? { ...u, t: 'doing', p: r.p } : fit(q) || (f0 => f0 ? { ...f0, t: 'will', p: 'w' } : { ...q[0], t: 'does', p: r.p })(q.find(z => z.t === 'inf')); j--; }
      else if (r.no) { not = true; const q = !r.not && t[j]?.is && t[j].verb.find(z => z.t === 'i' || z.t === 'u'); if (q) { r = { ...q, t: q.t === 'i' ? 'had' : 'wasdoing', p: r.p }; j--; } }
      let { v } = r, { hi, t: trans } = v; const q = t[j];
      if (q?.is && !v.be) { // କରି ପାରିବି, କରି ସାରିଛି, କରି ଦେଲି
        const a = q.verb.find(z => z.t === 'i'), x = q.verb.find(z => z.t === 'x');
        if (x && v.or === 'ଯା') { v = { ...x.v, pass: x.v }; hi = `${x.v.hi} जा`; trans = false; j--; }
        else if (a && HELP.has(v.or) && v.or !== 'ହେ' && !v.idiom) { const h = { ପାର: /^(doing|wasdoing|willdo)$/.test(r.t) ? 'पा' : 'सक', ସାର: 'चुक', ପଡ଼: 'जा', ପକା: 'डाल', ଉଠ: 'उठ', ବସ: 'बैठ' }[v.or] || v.hi; hi = `${a.v.hi} ${h}`; trans = /^(ଦେ|ନେ|ପକା|ରଖ)$/.test(v.or) && a.v.t; v = { ...a.v, aux: v.or }; j--; }
      }
      V = { hi, v, r, trans, no: not, already: /ଣି$/.test(clean(t[i].w)) }; t = t.slice(0, j + 1); if (t.length && clean(t.at(-1).w) === 'ନ') { V.no = true; t.pop(); }
    }
    // "I have a cold", not "I am cold"
    if (V?.hi === 'ठंडा हो' && /^(has|past|had)$/.test(V.r.t) && t.some(x => (x.k === 'who' || x.man) && x.c)) { t.push({ w: '', k: 'n', hi: 'सर्दी', f: true }); V = { ...V, v: V.r.v.or === 'ହେ' && !V.r.v.idiom ? V.r.v : { or: 'ହେ', hi: 'हो' }, hi: 'हो' }; }
    // "has had fever for two days", "has got fever"
    if (V?.v?.or === 'ହେ' && !V.v.idiom && V.r.t === 'has' && t.some(x => x.gone || /^(बुखार|सर्दी|खाँसी|सिरदर्द|ज़ुकाम|बीमारी|चोट)$/.test(x.hi))) V = { v: be, hi: 'है', r: { t: 'does', p: V.r.p }, no: V.no };
    const want = x => x?.k === 'i' && x.hi === 'चाहिए'; if (want(t.at(-1))) { const w = clean(t.pop().w) === 'ଉଚିତ'; if (!V || V.v.be) V = { need: true, no: V?.no, was: V?.r.t === 'past', ought: w }; else V.hi = `की ज़रूरत ${V.hi}`; }
    // ହେଉଛି in the middle: "the capital is ..."
    if (!V) { const k = t.findIndex((x, n) => n > 0 && x.is && x.verb.some(r => r.v.or === 'ହେ' && r.t === 'doing')); if (k > 0) { const r = t[k].verb.find(q => q.t === 'doing'); t.splice(k, 1); V = { v: be, hi: 'है', r: { t: 'does', p: r.p } }; } }

    if (V?.r?.t === 'inf' && (V.no || pre.some(x => /^(तो|अगर|जब|तब)/.test(x)))) V.r = { ...V.r, t: 'will', p: 'w' };
    // "it is hot today"
    if (V?.v?.or === 'ହେ' && !V.v.idiom && /^(doing|has)$/.test(V.r.t) && /^(गरम|ठंडा)$/.test(t.at(-1)?.hi) && !t.some(x => x.k === 'who' || x.k === 'n' && !x.day && !x.c)) { t.at(-1).hi = t.at(-1).hi === 'गरम' ? 'गर्मी' : 'ठंड'; V = { v: be, hi: 'है', r: { t: 'does', p: '3' }, no: V.no }; }
    // the fruit, or the result of an exam
    for (const x of t) if (x.hi === 'फल' && (V?.v?.or === 'ବାହାର' || t.some(y => /^(परीक्षा|टेस्ट|इंटरव्यू)$/.test(y.hi)))) x.hi = 'परिणाम';
    // "I will become an engineer"
    if (V?.v?.or === 'ହେ' && !V.v.idiom && /^(will|inf|would)$/.test(V.r.t) && t.length > 1 && t.at(-1).k === 'n' && t.at(-1).man && !t.at(-1).c && t.some((x, n) => n < t.length - 1 && !x.c && (x.k === 'who' || x.man))) { V.hi = 'बन'; V.v = { ...V.v, idiom: true }; }
    // "I am preparing for the exam", not "I am getting ready"; cooking without naming the food; never has he sat in a plane; he is no more
    if (V?.hi === 'तैयार हो' && /^(doing|wasdoing)$/.test(V.r.t) && t.some((x, n) => x.k === 'n' && !x.man && t[n + 1]?.hi === 'के लिए')) V = { ...V, hi: 'तैयारी कर' };
    if (V?.v?.or === 'ରାନ୍ଧ' && !V.v.idiom && !t.some((x, n) => x.k === 'n' && !x.c && !x.man && !x.day && t[n + 1]?.k !== 'post')) V = { ...V, hi: V.hi.replace('पका', 'खाना बना') };
    if (V?.v?.or === 'ବସ' && V.no && V.r.t === 'has' && !V.v.aux && t.some(x => x.hi === 'कब' || x.hi === 'कभी')) V = { ...V, r: { ...V.r, t: 'past' } };
    if (V?.v?.be && V.no && V.r.t === 'does' && t.some(x => x.man && !x.c) && t.every(x => x.man && !x.c || x.c === 'ka' || x.k === 'a' || clean(x.w) === 'ଆଉ')) { const k = t.findIndex(x => clean(x.w) === 'ଆଉ'); if (k > 0) { t.splice(k, 1); V.gone = true; } }
    if (V?.v?.s && /मिल/.test(V.hi)) for (const x of t) if (x.k === 'post' && x.hi === 'के साथ') x.hi = 'से';
    // "uncle house": the house of the uncle. "My home Cuttack": it is there
    for (let n = 0; n < t.length - 1; n++) if (t[n].k === 'n' && t[n].man && !t[n].c && !t[n].is && t[n + 1].hi === 'घर' && !t[n + 1].is && (/^[1wu]$/.test(V?.r?.p || '') || t.some(x => x.k === 'who' && !x.c))) t[n].c = 'ka';
    if (!V || V.v?.be) { const h = t.findIndex(x => x.hi === 'घर' && !x.c), q = t.findIndex((x, n) => n > h && x.place && !x.c && t[n + 1]?.k !== 'post'); if (h >= 0 && q > 0 && !t.some(x => x.c === 'me')) t[q].c = 'me'; }
    // who does it
    const inner = x => x.is && x.verb.some(r => /^(to|inf|i|i2|whodid|whodoes|as|of|in)$/.test(r.t)), p0 = V?.r?.p || '', about = n => t[n + 1]?.k === 'post', led = ([x, n]) => !x.man && t.slice(n + 1).some(inner);
    // a person who belongs to a verb inside the clause: "before HE came", "the film WE saw"
    for (let n = 0; n < t.length; n++) {
      const x = t[n]; if (x.c || x.is || !(x.k === 'who' && x.who !== WHO.which || x.k === 'n' && x.man) || about(n)) continue; const k = t.findIndex((y, m) => m > n && y.is), q = t[k]?.verb.find(r => /^(whodid|whodoes)$/.test(r.t)), h = t.findIndex((y, m) => m > k && y.k === 'n'); if (!q || finite(t[k]) || h < 0 || t.slice(k + 1, h).some(y => y.is)) continue;
      const mid = t.slice(n + 1, k), me2 = x.k === 'who' ? x.who[5] : x.pl || x.r ? 'r' : '3', N = t[h]; if (!(t.slice(h).some(y => y.k === 'who' && !y.c) || !V || V.v?.be && p0 && !p0.includes(me2) || q.v.t && !N.man && !mid.some(y => y.k === 'n' && !y.c && !y.day))) continue;
      const w = a => ({ w: '', k: 'i', hi: a }), f = { f: N.f, pl: N.pl || N.many }, vb = q.v.be ? 'हो' : q.v.hi, by = q.t === 'whodid' && q.v.t;
      t.splice(n, h - n + 1, w(x.k === 'who' ? x.who[by ? 1 : 0] : noun(x.hi, { f: x.f, pl: x.pl, ob: by }) + (by ? ' ने' : '')), ...mid, w('जो'), ...t.slice(k + 1, h), w(noun(N.hi, f)), w(q.t === 'whodid' ? done(vb, by ? f.f : x.f, by ? f.pl : me2 !== '3' && me2 !== '1') : `${habit(vb, x.f, me2 !== '3' && me2 !== '1')} ${IS[me2]}`), { w: '', k: 'who', who: f.pl ? WHO.those2 : WHO.that, c: N.c || (t[h + 1]?.k === 'post' ? 'ka' : '') }); break;
    }
    const owned = n => { const k = t.findIndex((y, m) => m > n && y.is); return k > 0 && t[k].verb.some(r => /^(whodid|whodoes)$/.test(r.t)) && !finite(t[k]) && t.slice(k + 1).some(y => y.k === 'n') && !p0.includes(t[n].who?.[5] || '3') ? k : 0; }, led2 = n => t.slice(n + 1).some((y, m) => y.is && t[n + m + 2]?.k === 'post' && t[n + m + 2].hi !== 'के लिए');
    let sub = t.findIndex((x, n) => x.k === 'who' && !x.c && x.who !== WHO.self && !owned(n) && !led2(n) && !(x.who === WHO.which && t.slice(n + 1).some(y => y.k === 'who' && !y.c))); const ko = t.some(x => x.c === 'ko');
    if (sub < 0 && !/^[1wu]$/.test(p0)) { const l = t.map((x, n) => [x, n]).filter(([x, n]) => x.k === 'n' && !x.c && !x.day && !about(n)).filter(x => !led(x)).filter(([x, n], i, all) => !V?.trans || x.man || n < t.length - 1 || all.length === 1 && !ko), one = l.length === 1 && V?.trans && !l[0][0].man && !ko; sub = !l.length || one ? -1 : l[0][1]; if (sub < 0 && (!V || V.v?.be)) { const k = t.findIndex((x, n) => x.k === 'n' && !x.c && about(n) && /^(के (पास|पीछे|अंदर|बाहर|ऊपर|नीचे|सामने)|पर)$/.test(t[n + 1].hi) && !t[n + 2] && !x.man); if (k >= 0) { sub = k; t[k + 1] = { k: 'i', w: '', hi: { 'के पास': 'पास में', पर: 'ऊपर' }[t[k + 1].hi] || t[k + 1].hi.slice(3) }; } else if (!V) sub = t.findIndex(x => x.is && x.verb.some(r => r.t === 'inf') || x.k === 'n' && !x.c && !about(t.indexOf(x))); } }
    // buses and trains leave, people leave something
    if (V?.v?.or === 'ଛାଡ଼') { const k = t.findIndex(x => x.k === 'n' && !x.c && /^(बस|ट्रेन|गाड़ी|जहाज|हवाई जहाज|विमान|कार|ऑटो)$/.test(x.hi)), it = t[sub]?.who === WHO.it || t[sub]?.who === WHO.that; if (k >= 0 && (sub < 0 || sub === k || t[sub].k === 'n' && !t[sub].man) || it && !t.some(x => x.k === 'n' && !x.c && !x.day)) { if (!it) sub = k; V.hi = V.hi.replace('छोड़', 'निकल'); V.trans = false; } }
    const S = t[sub], who = S?.k === 'who' ? S.who : null, group = t.some((x, n) => n && x.k === 'i' && x.hi === 'और' && t[n - 1] === S && t[n + 1]?.k === 'n'), sp = !S ? '' : who ? who[5] : S.pl || S.r || S.many || group ? 'r' : '3'; let numbered = false;
    const isInf = S?.is, loose3 = /^(ଲାଗ|ମିଳ|ବାଜ|ଘଟ|ଅଛ)$/.test(V?.v?.or) || V?.v?.be, me = t.some(x => x.k === 'who' && x.c === 'ko' && /^[1w]$/.test(x.who[5])), near = !S && before && p0.length > 1 && p0.includes(before[5]) ? before[5] : '', good = !V && t.some(y => y.is && y.verb.some(r => r.t === 'inf'));
    let p = !p0 ? sp || '3' : who && p0 === 'r' && sp === '3' ? '3' : sp && p0.includes(sp) ? sp : near || (p0.length === 1 ? p0 : p0 === 'u3' ? S ? '3' : (ask || me) && !loose3 ? 'u' : '3' : p0 === '13u' ? sp || (loose3 || ko && !/^(ଜାଣ|ବୁଝ)$/.test(V.v.or) ? '3' : '1') : S || loose3 ? '3' : '1'); if (isInf || good) p = '3';
    if (!S && V?.v?.pass) p = '3'; if (!S && V?.hi === 'मिल' && V.v.sure && V.r.t === 'will') p = 'w'; if (!S && /^(अनुरोध|निवेदन|प्रार्थना)$/.test(t.at(-1)?.hi) && p0 === '13') p = '1'; if (!S && !ask && me && p0 === 'u3' && p === 'u' && !(/^(ହେ|ପଡ଼)$/.test(V.v.or) && t.at(-1)?.is)) V.please = true; if (!S && /^[u13r]+$/.test(p0) && !V?.trans && t.some(x => x.hi === 'सब' && !x.c)) p = '3';
    // a number makes the next noun plural
    t.forEach((x, n) => { if (!(x.num || NUMBER.test(x.hi) && x.hi !== 'एक' || /^(बहुत सारा|कुछ|कितना|सभी|दोनों)$/.test(x.hi)) || clean(x.w) === 'କେଡ଼େ' || x.c || x.clock) return; const h = t.slice(n + 1).find(y => !(y.k === 'a' || y.k === 'i' && !y.c)); if (h?.k === 'n' && !/^(तारीख|जनवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|अक्टूबर|नवंबर|दिसंबर)$/.test(h.hi) && !(x.hi === 'कितना' && !/ଟି/.test(x.w) && !COUNT.test(h.hi)) && !(x.hi === 'कुछ' && !COUNT.test(h.hi))) { h.pl = true; if (h === S) numbered = true; } });
    if (S && !who && !isInf && p === '3' && (S.pl || numbered || group)) p = 'r'; if (S && !who && p0 === 'r' && S.man && !S.r && !S.pl && !S.many && !/^(शिक्षक|डॉक्टर|अध्यापक|मैनेजर|सर|मैडम|प्रधानमंत्री|मुख्यमंत्री|अधिकारी|मालिक)$/.test(S.hi) && S.hi !== '' && /^(बच्चा|लड़का|लड़की|छात्र|छात्रा|आदमी|औरत|दोस्त|किसान|मज़दूर)$/.test(S.hi)) S.pl = true; if (V?.v?.be && S && !who) { /* they are my friends */ } else if (V?.v?.be || !V) { if (who?.[6] && who[5] !== 'u' && who !== WHO.sir) for (const x of t) if (x.k === 'n' && !x.c && x !== S && !t.some(y => /^(एक)$/.test(y.hi))) x.pl = true; }
    if (S?.hi === 'गाना' && !S.pl && /^(लग|है)$/.test(V?.hi) && !t.some(x => x.k === 'this' || x.hi === 'एक')) { S.pl = true; if (p === '3') p = 'r'; }
    const fem = !!S?.f && !who, more = S ? who ? !!who[6] : !!(S.pl || S.r || S.many || group || p === 'r') : p === 'w' || p === 'r' || p === 'u';
    if (/^(ହେ|ପଡ଼)$/.test(V?.v?.or) && !V.v.idiom && t.at(-1)?.is && t.at(-1).verb.some(r => r.t === 'to') || V?.v?.be && t.at(-1)?.is && t.at(-1).verb.some(r => r.t === 'to') && t.some(x => x.c === 'ko' || x.c === 'ka')) V.must = true;
    // special verbs: he is sleeping, he is sitting, I know, I used to live
    if (V?.r?.t === 'u' && V.v.aux) V.r = { ...V.r, t: sp === '3' ? 'if' : 'does' };
    if (V?.r && !V.v.aux) { const o = V.v.or, k = V.r.t; if (V.v.idiom && /^इंतज़ार /.test(V.v.hi)) V.r = { ...V.r, t: { has: 'doing', had: 'wasdoing', willhave: 'willdo' }[k] || k }; if (o === 'ଶୋ' && k === 'willhave') V.r = { ...V.r, t: 'willdo' }; if (k === 'u') V.r = { ...V.r, t: sp === '3' || sp === 'r' && !who ? 'if' : V.r.p === 'w' && !S && !V.no ? 'if' : 'does' }; if (k === 'do' && p === 'u' && (who === WHO.you || ask) && !(V.no && !ask && /^(चिंता कर|परेशान हो|डर|डर लग|रो|गुस्सा कर|दुखी हो|उदास हो|झूठ बोल|शोर कर|देर कर|भूल)$/.test(V.hi))) V.r = { ...V.r, t: 'does' }; if (/^(ଜାଣ|ଚିହ୍ନ)$/.test(o) && /^(has|wouldhave)$/.test(k)) V.r = { ...V.r, t: k === 'has' ? 'does' : 'would' }; if (o === 'ଶୋ' && /^ha[sd]$/.test(k) || o === 'ଚାଲ' && k === 'has' && !V.v.idiom) V.r = { ...V.r, t: k === 'has' ? 'doing' : 'wasdoing' }; if (o === 'ବସ' && /^ha[sd]$/.test(k)) V.still = true; if (o === 'ରହ' && k === 'doing') V.r = { ...V.r, t: 'does' }; if (k === 'wasdoing' && (o === 'ରହ' || t.some(x => x.k === 'i' && (clean(x.w) === 'ଆଗେ' || /^बचपन/.test(x.hi))))) V.r = { ...V.r, t: 'used' }; }
    if (V?.v?.or === 'ପଢ଼' && !V.v.idiom && !V.v.aux && !t.some((x, n) => n !== sub && x.k === 'n' && !x.day && (!x.c || x.c === 'me' && !/^(माध्यम|भाषा|स्कूल|कॉलेज|कक्षा|श्रेणी|विश्वविद्यालय|घर|लाइब्रेरी|पुस्तकालय|गाँव|शहर|हॉस्टल|छात्रावास|फ़ोन|कंप्यूटर|लैपटॉप|यूट्यूब|कमरा|छत|मेज़|बिस्तर|पार्क|बगीचा)$/.test(x.hi)) && !/^(माध्यम|भाषा)$/.test(t[n + 1]?.hi) && !about(n)) && !t.some(x => /^(कुछ|क्या|कितना|जो|सब|यह|वह)$/.test(x.hi)) && !t.some((x, n) => n !== sub && x.k === 'who' && !x.c)) V.hi = 'पढ़ाई कर';   // without a book: to study
    // Odia leaves "I" out more often than English can
    const lead = S || !V?.r || V.need || V.must || V.please || V.still || /^(do|inf|if)$/.test(V.r.t) ? null : { 1: WHO.I, w: WHO.we, u: WHO.you, r: ask ? WHO.sir : null }[p] || null, add = lead && lead !== before; before = S ? who : lead || before;
    const byWhom = V && !V.need && !V.must && V.trans && PERFECT.has(V.r.t), wants = V?.need, obj = t.filter((x, n) => n !== sub && x.k === 'n' && !x.c && !x.day && !UNIT.test(x.hi) && !about(n)).at(-1);
    if (V?.v?.or === 'ବାଜ' && t.some(x => x.clock || /बजे$/.test(x.hi))) { V = { v: be, hi: 'है', r: { t: /^(had|wasdoing)$/.test(V.r.t) ? 'past' : 'does', p: 'r' } }; p = 'r'; }

    // the Hindi words, one after the other
    const verbAfter = n => t.slice(n + 1).find(y => y.is)?.verb[0].v || V?.v, part = v => v?.k ? ' का' : v?.K ? ' की' : v?.s ? ' से' : ' को', comes = !!V?.v && !V.v.be && COMES.test(V.hi); let when = false;
    if (comes ? !t.some(x => x.k === 'who' || x.man) && /^(does|doing|has|past|wasdoing)$/.test(V.r.t) : add) out.push(comes ? ask ? 'तुम्हें' : 'मुझे' : lead[byWhom ? 1 : 0]);
    for (let n = 0; n < t.length; n++) {
      const x = t[n], nx = t[n + 1], head = t.slice(n + 1).find(y => !(y.k === 'a' || y.k === 'i' && !y.c || y.k === 'who' && y.c === 'ka' || y.k === 'this')), H = head?.k === 'n' ? { f: head.f, pl: head.pl || head.many || head.r && !head.f, ob: !!head.c || (head.day || UNIT.test(head.hi)) && head !== S || about(t.indexOf(head)) || head === S && (byWhom || wants) } : null, post = nx?.k === 'post' ? nx : null, say = w => out.push(w + (x.comma && n < t.length - 1 ? ',' : ''));
      if (x.is) { // a verb inside the clause
        const r = x.verb.find(q => /^(inf|to|i|i2|of|in|as|from|till|whodid|whodoes|past|had|u|x)$/.test(q.t)) || x.verb[0], s = r.v.be ? 'हो' : r.v.or === 'ପଢ଼' && !r.v.idiom && !t.slice(0, n).some(y => y.k === 'n' && !y.day && !y.man && (!y.c || y.c === 'me') || /^(कुछ|क्या|कितना|जो|सब|यह|वह)$/.test(y.hi)) ? 'पढ़ाई कर' : r.v.hi, main = V?.v?.or;
        if (r.t === 'i' && nx?.is && nx.verb.some(q => q.v.or === 'ସାର' && /^i2?$/.test(q.t))) { n++; say(`${s}ने के बाद`); continue; }
        if (post && (r.t === 'inf' || r.t === 'past')) { n++; say(/^(के समय|तक)$/.test(post.hi) && when ? `${verb(s, V?.r && /^(past|had|wasdoing|used)$/.test(V.r.t) ? 'past' : 'does', when[0], when[1], when[2])},` : post.hi === 'के समय' ? `${s}ते समय` : post.hi === 'ही' ? `${s}ते ही` : `${s}ने ${post.hi}`); continue; }
        if (r.t === 'to') { if (/^(डर|शर्म) /.test(V?.hi)) { say(`${s}ने में`); continue; } say(V?.must || wants || main === 'ଚାହ' || V?.hi === 'लग' && nx?.k !== undefined || nx && /^(पसंद|अच्छा)$/.test(nx.hi) ? `${s}ना` : FAR.has(main) || main === 'ଦେ' || main === 'ଲାଗ' ? `${s}ने` : V?.v?.k ? `${s}ने का` : nx && /^(कोशिश|इच्छा|अनुमति|सलाह)$/.test(nx.hi) || V?.v?.K || /कोशिश/.test(V?.hi) ? `${s}ने की` : clean(nx?.w || '') && nx.num || /मिनट|समय|देर/.test(nx?.hi + t[n + 2]?.hi) ? `${s}ने में` : `${s}ने के लिए`); continue; }
        if (r.t === 'inf') { say(nx?.k === 'n' && !wants && nx.hi !== 'पसंद' ? nx.man ? `${s}ने वाल${nx.f ? 'ी' : nx.pl ? 'े' : 'ा'}` : `${s}ने ${nx.f ? 'की' : nx.pl || nx.c ? 'के' : 'का'}` : `${s}ना`); continue; }
        if (r.t === 'i' || r.t === 'i2') { if (!nx && main === 'ଜାଣ') { say(`${s}ना`); continue; } say(/(^| )कर$/.test(s) ? `${s}के` : `${s}कर`); continue; }
        const end = { of: 'ने का', in: 'ने में', as: 'ने के कारण', from: 'ने से', till: 'ने तक', whodoes: 'ने वाला', u: 'ते हुए' }[r.t]; if (end) { say(s + end); continue; }
        if (r.t === 'whodid') { say(r.v.be ? 'होने वाला' : `${done(s, H?.f, H?.pl)} ${H?.f ? 'हुई' : H?.pl || H?.ob ? 'हुए' : 'हुआ'}`); continue; } if (r.t === 'x') { say(done(s, H?.f, H?.pl)); continue; }
        // ...ଲେ: if
        if (!r.v.be && r.t === 'past' && V?.r?.t === 'does' && !ask && !V.no && (!S || S.k === 'n' && !S.man) && !t.slice(0, n).some(y => y.k === 'who' && !y.c || y.man && !y.c) && /^(मिल|हो|रह|बढ़|सुधर|बन|आ|है|कम हो|ठीक हो)$/.test(V.hi)) { say(`${s}ने से`); continue; }
        const back = t.slice(0, n).reverse(), w = t.slice(0, n).find(y => y.k === 'who' && !y.c) || back.find(y => y.k === 'n' && !y.c && y.man) || back.find(y => y.k === 'n' && !y.c && !y.day); if (!pre.includes('अगर')) pre.push('अगर'); say(`${r.v.be || r.t === 'had' ? V?.r?.t === 'will' ? may(s, w?.k === 'who' ? w.who[5] || '3' : '3') : r.v.be ? habit(s, w?.f, 0) : verb(s, 'wouldhave', '3', w?.f, 0) : may(s, w?.k === 'who' ? w.who[5] || '3' : w?.pl || w?.r ? 'r' : '3')} तो`); continue;
      }
      if (x.k === 'who') {
        const [a, by, to, his, af0] = x.who, af = / /.test(af0) ? `${af0} ` : af0; if (post && x.c === 'ka') { n++; const h = post.hi, c = post.comma ? ',' : ''; out.push((/^के /.test(h) ? /^किसी/.test(af) ? `${af} ${h}` : `${his}े ${h.slice(3)}` : /^की /.test(h) ? `${his}ी ${h.slice(3)}` : `${af}${/^(से|में)/.test(h) ? '' : ' '}${h}`) + c); continue; }
        if (x.who === WHO.who && V?.no && !ask) { say(x.c === 'ko' ? `किसी${part(verbAfter(n))}` : x.c ? `किसी ${{ ka: 'का', se: 'से', me: 'में' }[x.c]}` : byWhom && n === sub ? 'किसी ने' : 'कोई'); continue; }
        if (x.c === 'ka' && (comes && !H || V?.v?.be && head && ILL.test(head.hi))) { say(to); continue; }
        if (x.c === 'ka' && (who || lead) === x.who && H && /^[1wr]$/.test(x.who[5]) && head !== S) { say(`अपन${H.f ? 'ी' : H.pl || H.ob ? 'े' : 'ा'}`); continue; }
        if (x.c === 'ka' && wants && !V.ought && n < 2 && nx?.k !== 'n' | 0 || x.c === 'ka' && wants && !V.ought && n === 0) { say(to); continue; }
        if (x.c === 'ka') { const h = H || (S && S !== x ? { f: S.f, pl: S.pl || who?.[6] } : {}); say(his + (h.f ? 'ी' : h.pl || h.ob ? 'े' : 'ा')); continue; }
        if (x.c === 'ko') { const v = verbAfter(n); say(v?.s ? `${af}से` : v?.k ? `${his}ा` : v?.K ? `${his}ी` : to); continue; } if (x.c === 'se') { say(`${af}से`); continue; } if (x.c === 'me') { say(`${af}में`); continue; }
        // "when he came", "after he came": he belongs to the inner verb
        const k = t.findIndex((y, m) => m > n && y.is && t[m + 1]?.k === 'post'); if (k > 0 && n !== sub) { if (/^(के समय|तक)$/.test(t[k + 1].hi)) { pre.push('जब'); when = [x.who[5], false, !!x.who[6]]; say(a); } else say(`${his}े`); continue; }
        say(n === sub && isInf !== true && (wants || V?.must || comes) ? to : n === sub && !V && t.some(y => y.is && y.verb.some(r => r.t === 'inf')) ? `${his}ा` : n === sub && byWhom ? by : a); continue;
      }
      if (x.k === 'this') { say(x.which ? H?.ob ? 'जिस' : 'जो' : H?.ob ? H.pl ? { यह: 'इन', वह: 'उन' }[x.who[0]] : x.who[4] : H?.pl ? { यह: 'ये', वह: 'वे' }[x.who[0]] : x.who[0]); continue; }
      if (x.k === 'post') { if (x.hi === 'के बिना' && nx?.k === 'n') { out.push('बिना'); nx.c = ''; nx.end = ' के'; continue; } const lone = x.hi === 'से पहले' ? V?.already ? 'पहले ही' : 'पहले' : LONE[x.hi]; say(lone || x.hi); continue; }
      if (x.k === 'a') { const z = x.c && !H; if (z && /ଙ୍କ|ମାନ/.test(x.w)) { if (post) n++; say(`${x.hi.replace(/ा$/, '')}ों${post ? ` ${post.hi}` : x.c === 'ko' ? part(verbAfter(n)) : { ka: ' का', se: ' से', me: ' में' }[x.c]}`); continue; } say(like(x.hi, good ? {} : H || (S && !isInf && (!V || V.v?.be || /^(लग|हो)$/.test(V.hi)) ? { f: S.f && !who, pl: who ? who[6] : S.pl } : {})) + (z ? { ko: ' को', ka: ' का', se: ' से', me: ' में' }[x.c] || '' : '')); continue; }
      if (x.k === 'i') {
        if (x.hi === 'अब' && V?.no) { say('अभी'); continue; }
        if (x.hi === 'न' && nx?.is && nx.verb.some(q => /^i2?$/.test(q.t))) { const o = out.at(-1) === 'कुछ' ? `${out.pop()} ` : ''; n++; say(`बिना ${o}${done(nx.verb.find(q => /^i2?$/.test(q.t)).v.hi, false, true)}`); continue; }
        if (x.hi === 'एक दूसरे को') { say(`एक दूसरे${part(verbAfter(n))}`); continue; }
        if (x.clock && post && (x.num || NUMBER.test(x.hi))) { n++; say(`${x.hi} बजे${post.hi === 'के समय' ? '' : ` ${post.hi}`}`); continue; }
        if (x.clock && (x.c || !nx || V?.v?.be && !H || nx.verb?.some(r => r.v.or === 'ବାଜ')) && (x.num || NUMBER.test(x.hi))) { if (nx?.verb?.some(r => r.v.or === 'ବାଜ' && r.t === 'to')) { say(`${x.hi} बजने में`); n++; } else say(`${x.hi} बजे${x.c === 'se' ? ' से' : ''}`); continue; }
        if (x.hi === 'कब' && clean(x.w) === 'କେବେ' && (V?.no || ask === 2)) { say('कभी'); continue; } if (x.hi === 'और' && clean(x.w) === 'ଆଉ' && V?.no && nx?.k !== 'n') { say('फिर'); continue; }
        say((/^(कितना|इतना|उतना|जितना|कौन सा|थोड़ा|पूरा|बहुत सारा)$/.test(x.hi) ? like(x.hi, H || { f: S?.f }) : x.hi) + (x.c ? ` ${{ ko: 'को', ka: 'का', se: 'से', me: 'में' }[x.c]}` : '')); continue;
      }
      // nouns
      const mine = t.slice(Math.max(0, n - 2), n).some(y => y.c === 'ka'), word = x.alt && (mine || x.man && out.at(-2) === 'और' || x.hi === 'रुपये' && !(t[n - 1]?.num || NUMBER.test(t[n - 1]?.hi) || /^(कितना|इतना|उतना|जितना)$/.test(t[n - 1]?.hi))) ? x.alt : x.hi, erg = n === sub && byWhom, v = verbAfter(n), far = x.c === 'ko' && !x.man && (FAR.has(v?.or) || FAR.has(v?.aux)), N = x.place ? word : noun(word, { f: x.f, pl: x.pl || x.many, ob: !!x.c || !!post || erg || !!x.end || n === sub && wants }); if (x.one) out.push('एक');
      const b = t[n - 1], days = UNIT.test(x.hi) && (b?.num || NUMBER.test(b?.hi) || /^(कुछ|कितना|बहुत सारा)$/.test(b?.hi) || /^(एक|कुछ|कितनी) /.test(x.hi));
      if (post && days && /^(के नीचे|से पहले|के बाद)$/.test(post.hi)) { n++; say(`${noun(x.hi, { f: x.f, ob: true })} ${post.hi === 'के बाद' ? 'बाद' : 'पहले'}`); continue; }
      if (post) { n++; out.push(`${N} ${post.hi}${post.comma ? ',' : ''}`); continue; }
      if (x.day && /वार$/.test(x.hi) && !x.c && (V ? !V.v?.be || S : S && S !== x)) { say(`${N} को`); continue; } if (x.end) { say(N + x.end); continue; }
      if (x.c === 'ka' && comes && !H) { say(`${N} को`); continue; }
      if (x.c === 'ka') { const h = H || (S && S !== x ? { f: S.f, pl: S.pl || who?.[6] } : {}); say(`${N} ${h.f ? 'की' : h.pl || h.ob ? 'के' : 'का'}`); continue; }
      const tree = nx?.k === 'n' && nx.hi === 'पेड़' && !x.c ? ` ${nx.pl || nx.c ? 'के' : 'का'}` : '', glad = x.c === 'me' && nx?.k === 'a' && /^(खुश|परेशान|नाराज़)$/.test(nx.hi);
      say(N + tree + (erg ? ' ने' : x.c === 'ko' ? far ? '' : v?.or === 'ଆଣ' && !x.man && obj && obj !== x ? ' में' : part(v) : x.c === 'se' ? ' से' : x.c === 'me' ? glad ? ' से' : word === 'घर' && !(V?.v?.be && S?.k === 'n' && !S.man) ? ' पर' : x.by ? ` ${x.by}` : '' : n === sub && (wants || V?.must || comes) && x.man ? ' को' : n !== sub && x === obj && !nx && (V?.v?.k || V?.v?.K) ? part(V.v) : ''));
    }

    // the verb
    const end = () => [...pre, ...out, ...tail.map(x => x.hi)].join(' ').replace(/\s+/g, ' ').replace(/ ,/g, ',').trim();
    if (!V) { const live = t.filter(x => !(x.k === 'i' && (x.fixed || /^(हाँ|नहीं|ठीक|धन्यवाद|नमस्ते)$/.test(x.hi)))); if (live.length > 1 && !rest && (S || t.some(x => x.k === 'a')) && !(t.at(-1).is && !isInf)) out.push(IS[p]); }
    else if (V.need) { if (V.no) { const q = out.pop(); out.push('नहीं', q); } out.push(V.was ? 'चाहिए था' : 'चाहिए'); }
    else {
      const { r } = V; let { hi } = V, t1 = r.t, f = fem, m = more, q = p; if (t1 === 'inf' && t.some((x, n) => n && x.k === 'n' && !x.c && t[n - 1].c === 'ka' && (/^(सपना|लक्ष्य|उद्देश्य|इच्छा|शौक|आदत|कर्तव्य|योजना|हॉबी|स्वप्न)$/.test(x.hi) || x.hi === 'काम' && n < t.length - 1))) { out.push(`${V.no ? 'नहीं ' : ''}${V.v.or === 'ହେ' && !V.v.idiom ? 'बन' : hi}ना है`); return end(); }
      if (t1 === 'inf') { if (!ask) pre.unshift('चलो'); t1 = 'if'; q = 'w'; }
      if (t1 === 'will' && /^[ur3]$/.test(q) && !S && !ask && pre.concat(out).some(x => /^(कृपया|माफ)/.test(x))) { t1 = 'do'; q = 'r'; } if (t1 === 'will' && ask && /^[1w]$/.test(q)) t1 = / सक$/.test(hi) ? 'does' : 'if';
      if (byWhom) { const o = V.v.k || V.v.K ? null : obj; f = o ? !!o.f : V.v.K || WOMAN.test(hi); m = !!o?.pl; q = m ? 'r' : '3'; } if (V.must) { f = m = false; q = '3'; if (V.v.or === 'ପଡ଼') hi = 'पड़'; } if (t1 === 'if' && S && !who) q = S.pl ? 'r' : '3'; if (comes) { f = /^(याद|पसंद)/.test(hi) ? fem : /^(देर|नींद|भूख|प्यास|ठंड|गर्मी|शर्म|उल्टी|खुशी)/.test(hi); m = false; q = '3'; } if (V.v.pass) hi = `${done(V.v.pass.or === 'କହ' && /^(ओडिया|हिंदी|अंग्रेज़ी|भाषा)$/.test(S?.hi) ? 'बोल' : V.v.pass.hi, f, m)} जा`; if (/^(ନାଁ|ନାମ)$/.test(S?.w) && hi === 'कह') hi = 'बोल';
      if (V.v.or === 'କହ' && !V.v.idiom && /^कह/.test(hi) && (obj ? /^(सच|झूठ)$/.test(obj.hi) : (tongue || t.some(x => /^(धीरे|ज़ोर से|साफ|जल्दी)/.test(x.hi))) && !t.some(x => x.c === 'ko' || /^(कुछ|क्या|यह|वह|फिर से)$/.test(x.hi)))) hi = hi.replace('कह', 'बोल');
      if (V.v.or === 'କହ' && !V.v.idiom && r.t === 'doing') { if (who === WHO.I && obj?.man && !obj.c) { out.push('हूँ'); return end(); } if (obj?.man && who || who === WHO.who) hi = 'बोल'; }
      const s = V.gone ? `अब नहीं ${f ? 'रही' : 'रहे'}` : V.v.be ? t1 === 'does' ? IS[q] : t1 === 'past' ? was(q, f) : t1 === 'will' ? will('हो', q, f) : t1 === 'would' ? habit('हो', f, m) : 'हो' : / है$/.test(hi) ? hi : V.still ? `${done(hi, f, m)} ${f ? 'हुई' : m ? 'हुए' : 'हुआ'} ${t1 === 'has' ? IS[q] : was(q, f)}` : V.please && t1 === 'will' ? `${hi}ना` : verb(hi, t1, q, f, m), not = !V.no || V.gone ? '' : t1 === 'do' || V.please ? 'मत ' : 'नहीं ', [a] = split(hi); out.push(not && a && (NOUNS.test(hi) || hi === 'याद रह') && s.startsWith(a) ? a + not + s.slice(a.length) : not + s);
    }
    return end();
  }

  // Odia text to Hindi text, sentence by sentence
  const hindi = s => (s.replace(/\u0b64|\u0965/g, '।').match(/[^।॥.!?\n]+(?:\.(?=\d)[^।॥.!?\n]+)*[।॥.!?\n]*/g) || []).map(x => x.trim()).filter(x => /[\p{L}\p{N}]/u.test(x)).map(x => sentence(x, /\?/.test(x) ? 1 : 0, /!/.test(x))).join(' ');
  return { hindi, read, parts, forms: F, words: E };
}
