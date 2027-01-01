// The tense machine: one subject, one verb and one of the 12 tenses make a sentence in English, Odia and Hindi.
// Parts of an English sentence: s subject, h helping verb, n not, v main verb, o the rest. Each part has its own colour on the page.
export const SUBJECTS = [['I', 'ମୁଁ', 'मैं'], ['We', 'ଆମେ', 'हम'], ['You', 'ତୁମେ', 'तुम'], ['He', 'ସେ (ପୁଅ)', 'वह (लड़का)'], ['She', 'ସେ (ଝିଅ)', 'वह (लड़की)'], ['They', 'ସେମାନେ', 'वे']];
const S_OR = ['ମୁଁ', 'ଆମେ', 'ତୁମେ', 'ସେ', 'ସେ', 'ସେମାନେ'], S_HI = ['मैं', 'हम', 'तुम', 'वह', 'वह', 'वे'], S_NE = ['मैंने', 'हमने', 'तुमने', 'उसने', 'उसने', 'उन्होंने'];
// Odia: habit for I, we, you, he or she, they; stem of "-ing"; stem of "done"; past; future. Hindi: stem; done form that agrees with the object (empty for "go"); is the object feminine; future
export const VERBS = [
  { v: ['go', 'goes', 'went', 'gone', 'going'], obj: ['to school', 'ସ୍କୁଲକୁ', 'स्कूल'], or: ['ଯାଏ ଯାଉ ଯାଅ ଯାଏ ଯାଆନ୍ତି', 'ଯାଉ', 'ଯାଇ', 'ଗଲ', 'ଯିବ'], hi: ['जा', '', 0, 'जाऊँगा जाएँगे जाओगे जाएगा जाएगी जाएँगे'], time: ['two years', 'ଦୁଇ ବର୍ଷ', 'दो साल'] },
  { v: ['eat', 'eats', 'ate', 'eaten', 'eating'], obj: ['rice', 'ଭାତ', 'चावल'], or: ['ଖାଏ ଖାଉ ଖାଅ ଖାଏ ଖାଆନ୍ତି', 'ଖାଉ', 'ଖାଇ', 'ଖାଇଲ', 'ଖାଇବ'], hi: ['खा', 'खाया', 0, 'खाऊँगा खाएँगे खाओगे खाएगा खाएगी खाएँगे'], time: ['ten minutes', 'ଦଶ ମିନିଟ୍', 'दस मिनट'] },
  { v: ['read', 'reads', 'read', 'read', 'reading'], obj: ['a book', 'ବହି', 'किताब'], or: ['ପଢ଼େ ପଢ଼ୁ ପଢ଼ ପଢ଼େ ପଢ଼ନ୍ତି', 'ପଢ଼ୁ', 'ପଢ଼ି', 'ପଢ଼ିଲ', 'ପଢ଼ିବ'], hi: ['पढ़', 'पढ़ी', 1, 'पढ़ूँगा पढ़ेंगे पढ़ोगे पढ़ेगा पढ़ेगी पढ़ेंगे'] },
  { v: ['write', 'writes', 'wrote', 'written', 'writing'], obj: ['a letter', 'ଚିଠି', 'चिट्ठी'], or: ['ଲେଖେ ଲେଖୁ ଲେଖ ଲେଖେ ଲେଖନ୍ତି', 'ଲେଖୁ', 'ଲେଖି', 'ଲେଖିଲ', 'ଲେଖିବ'], hi: ['लिख', 'लिखी', 1, 'लिखूँगा लिखेंगे लिखोगे लिखेगा लिखेगी लिखेंगे'] },
  { v: ['play', 'plays', 'played', 'played', 'playing'], obj: ['cricket', 'କ୍ରିକେଟ୍', 'क्रिकेट'], or: ['ଖେଳେ ଖେଳୁ ଖେଳ ଖେଳେ ଖେଳନ୍ତି', 'ଖେଳୁ', 'ଖେଳି', 'ଖେଳିଲ', 'ଖେଳିବ'], hi: ['खेल', 'खेला', 0, 'खेलूँगा खेलेंगे खेलोगे खेलेगा खेलेगी खेलेंगे'] },
  { v: ['drink', 'drinks', 'drank', 'drunk', 'drinking'], obj: ['tea', 'ଚା', 'चाय'], or: ['ପିଏ ପିଉ ପିଅ ପିଏ ପିଅନ୍ତି', 'ପିଉ', 'ପିଇ', 'ପିଇଲ', 'ପିଇବ'], hi: ['पी', 'पी', 1, 'पिऊँगा पिएँगे पियोगे पिएगा पिएगी पिएँगे'], time: ['ten minutes', 'ଦଶ ମିନିଟ୍', 'दस मिनट'] },
  { v: ['watch', 'watches', 'watched', 'watched', 'watching'], obj: ['TV', 'ଟିଭି', 'टीवी'], or: ['ଦେଖେ ଦେଖୁ ଦେଖ ଦେଖେ ଦେଖନ୍ତି', 'ଦେଖୁ', 'ଦେଖି', 'ଦେଖିଲ', 'ଦେଖିବ'], hi: ['देख', 'देखा', 0, 'देखूँगा देखेंगे देखोगे देखेगा देखेगी देखेंगे'] },
  { v: ['work', 'works', 'worked', 'worked', 'working'], obj: ['', 'କାମ', 'काम'], or: ['କରେ କରୁ କର କରେ କରନ୍ତି', 'କରୁ', 'କରି', 'କଲ', 'କରିବ'], hi: ['कर', 'किया', 0, 'करूँगा करेंगे करोगे करेगा करेगी करेंगे'] }
];
export const TIMES = ['past', 'present', 'future'], ASPECTS = ['simple', 'continuous', 'perfect', 'perfect continuous'];
export const WHEN = {
  past: [['yesterday', 'ଗତକାଲି', 'कल'], ['at that time', 'ସେତେବେଳେ', 'उस समय'], ['before that', 'ତା’ ପୂର୍ବରୁ', 'उससे पहले']],
  present: [['every day', 'ପ୍ରତିଦିନ', 'रोज़'], ['now', 'ଏବେ', 'अभी'], ['', '', '']],
  future: [['tomorrow', 'ଆସନ୍ତାକାଲି', 'कल'], ['at this time tomorrow', 'କାଲି ଏହି ସମୟରେ', 'कल इस समय'], ['by tomorrow', 'କାଲି ସୁଦ୍ଧା', 'कल तक']]
};
// Endings for I, we, you, he, she, they
const AM = ['ଛି', 'ଛୁ', 'ଛ', 'ଛି', 'ଛି', 'ଛନ୍ତି'], NOT = ['ନାହିଁ', 'ନାହୁଁ', 'ନାହଁ', 'ନାହିଁ', 'ନାହିଁ', 'ନାହାନ୍ତି'], WAS = ['ଥିଲି', 'ଥିଲୁ', 'ଥିଲ', 'ଥିଲା', 'ଥିଲା', 'ଥିଲେ'], WILL = ['ଥିବି', 'ଥିବୁ', 'ଥିବ', 'ଥିବ', 'ଥିବ', 'ଥିବେ'], PAST = ['ି', 'ୁ', '', 'ା', 'ା', 'େ'], FUT = ['ି', 'ୁ', '', '', '', 'େ'];
const HOON = ['हूँ', 'हैं', 'हो', 'है', 'है', 'हैं'], THA = ['था', 'थे', 'थे', 'था', 'थी', 'थे'], HOGA = ['हूँगा', 'होंगे', 'होगे', 'होगा', 'होगी', 'होंगे'], RAHA = ['रहा', 'रहे', 'रहे', 'रहा', 'रही', 'रहे'], TA = ['ता', 'ते', 'ते', 'ता', 'ती', 'ते'], GAYA = ['गया', 'गए', 'गए', 'गया', 'गई', 'गए'], CHUKA = ['चुका', 'चुके', 'चुके', 'चुका', 'चुकी', 'चुके'];
const join = (...x) => x.filter(Boolean).join(' ');

// i subject 0-5, v verb, t past, present or future, a 0-3 for simple, continuous, perfect, perfect continuous, k '+', '-' or '?'. "bare" leaves out the word of time.
export function make(i, v, t, a, k, bare) {
  const V = VERBS[v], [v1, vs, v2, v3, ing] = V.v, one = i === 3 || i === 4, he = one, no = k === '-';
  const dur = V.time || ['two hours', 'ଦୁଇ ଘଣ୍ଟା', 'दो घंटे'], when = a === 3 ? [`for ${dur[0]}`, t === 'present' ? `${dur[1]} ହେଲା` : `${dur[1]} ଧରି`, `${dur[2]} से`] : bare ? ['', '', ''] : WHEN[t][a];
  // English
  const be = t === 'past' ? (i === 0 || he ? 'was' : 'were') : i === 0 ? 'am' : he ? 'is' : 'are', hv = t === 'past' ? 'had' : he ? 'has' : 'have';
  let help, main;
  if (t === 'future') { help = ['will', ...[[], ['be'], ['have'], ['have been']][a]]; main = [v1, ing, v3, ing][a]; }
  else if (a === 0) { const plain = k === '+'; help = plain ? [] : [t === 'past' ? 'did' : he ? 'does' : 'do']; main = plain ? (t === 'past' ? v2 : he ? vs : v1) : v1; }
  else if (a === 1) { help = [be]; main = ing; } else { help = a === 3 ? [hv, 'been'] : [hv]; main = a === 3 ? ing : v3; }
  const sub = SUBJECTS[i][0], low = sub === 'I' ? 'I' : sub.toLowerCase(), cap = w => w[0].toUpperCase() + w.slice(1), rest = join(V.obj[0], when[0]), parts = [];
  if (k === '?') parts.push(['h', cap(help[0])], ['s', low], ...help.slice(1).map(w => ['h', w])); else { parts.push(['s', sub]); if (help.length) parts.push(['h', help[0]]); if (no) parts.push(['n', 'not']); parts.push(...help.slice(1).map(w => ['h', w])); }
  parts.push(['v', main]); if (rest) parts.push(['o', rest]);
  const en = parts.map(p => p[1]).join(' ') + (k === '?' ? '?' : '.');
  // Odia
  const [habit, going, done, past, fut] = V.or, H = habit.split(' '), hab = [H[0], H[1], H[2], H[3], H[3], H[4]][i], stem = a % 2 ? going : done; let or;
  if (a === 0) { or = t === 'past' ? past + PAST[i] : t === 'future' ? fut + FUT[i] : hab; if (no) or += i === 1 && t === 'present' ? ' ନାହୁଁ' : ' ନାହିଁ'; }
  else if (t === 'present') or = stem + (no ? NOT[i] : AM[i]); else or = stem + (no ? 'ନ' : '') + (t === 'past' ? WAS[i] : WILL[i]);
  const odia = join(S_OR[i], when[1], V.obj[1], or) + (k === '?' ? ' କି?' : '।');
  // Hindi
  const [root, kiya, fem, will] = V.hi, neg = no ? 'नहीं' : '', go = !kiya, ne = !go && (a === 0 && t === 'past' || a === 2 && (t !== 'future' || no)); let hi;
  const didIt = go ? GAYA[i] : kiya, tail = go ? { past: THA, present: HOON, future: HOGA }[t][i] : { past: fem ? 'थी' : 'था', present: 'है', future: fem ? 'होगी' : 'होगा' }[t];
  if (a === 0) hi = t === 'past' ? join(neg, didIt) : t === 'future' ? join(neg, will.split(' ')[i]) : join(neg, root + TA[i], HOON[i]);
  else if (a === 2) hi = t === 'future' && !no ? join(root, CHUKA[i], HOGA[i]) : join(neg, didIt, tail);
  else hi = join(neg, root, RAHA[i], { past: THA, present: HOON, future: HOGA }[t][i]);
  const hindi = (k === '?' ? 'क्या ' : '') + join((ne ? S_NE : S_HI)[i], when[2], V.obj[2], hi) + (k === '?' ? '?' : '।');
  return { parts, en, or: odia, hi: hindi };
}
// The pattern of a tense, for the line under the sentence
export function rule(t, a, k) {
  const W = ['V1', 'V-ing', 'V3', 'V-ing'][a], q = k === '?', n = k === '-' ? ' + not' : '';
  const h = t === 'future' ? ['will', ...[[], ['be'], ['have'], ['have been']][a]] : a === 0 ? (k === '+' ? [] : [t === 'past' ? 'did' : 'do / does']) : a === 1 ? [t === 'past' ? 'was / were' : 'am / is / are'] : [t === 'past' ? 'had' : 'have / has', ...(a === 3 ? ['been'] : [])];
  if (!h.length) return t === 'past' ? 'Subject + V2' : 'Subject + V1  (he, she, it: V1 + s / es)';
  return q ? [h[0], 'subject', ...h.slice(1), W].join(' + ') + ' ?' : ['Subject', h[0] + n, ...h.slice(1), W].join(' + ');
}
export const nameOf = (t, a) => a ? `${t[0].toUpperCase() + t.slice(1)} ${ASPECTS[a]}` : `Simple ${t}`;
