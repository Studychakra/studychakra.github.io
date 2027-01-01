// The partner of the open talk: it understands what the learner says, answers, asks the next question and remembers what was talked about.
// No page code here, and nothing leaves the phone. What it can say is written in tools/english/free.txt.
import { normal } from './english-core.js';

// ---------- patterns ----------
// "i,we * went,visited/was in !not" : a/b = a or b, "a,b" = one of these words, * = up to six words or none, _ = one word, x? = perhaps, x~ = begins with x, ^ $ = begin and end
const safe = w => w.replace(/[.+?^${}()|[\]\\]/g, '\\$&'), made = new Map();
function rule(p) {
  let r = made.get(p); if (r) return r;
  const [yes, no] = p.split(/ !(?=\S)/), one = alt => {
    let a = alt.trim(), s = a.startsWith('^') ? '^ ' : ' ', e = a.endsWith('$') ? '$' : ''; a = a.replace(/^\^|\$$/g, '').trim();
    for (const w of a.split(/\s+/).filter(Boolean)) s += /\?,/.test(w) ? `(?:(?:${w.replace(/\?/g, '').split(',').map(safe).join('|')}) )*` : w === '*' ? '(?:\\S+ ){0,6}' : w === '_' ? '\\S+ ' : w === '_?' ? '(?:\\S+ )?' : `(?:${w.replace(/\?$/, '').split(',').map(x => x.endsWith('~') ? `${safe(x.slice(0, -1))}\\S*` : safe(x)).join('|')}) ${w.endsWith('?') ? '?' : ''}`.replace(/^\((.*)\) \?$/, '(?:($1) )?');
    return s + e;
  }, all = l => l && new RegExp(l.split('/').map(x => one(x.trim())).join('|'));
  r = { yes: yes === '*' ? /^/ : all(yes), no: no && all(no) }; made.set(p, r); return r;
}
// words: what "normal" makes of a sentence, joined by spaces
export const fits = (pattern, words) => { const r = rule(pattern), t = ` ${words} `; return r.yes.test(t) && !(r.no && r.no.test(t)); };

// ---------- small things that it picks up ----------
const NONAME = new Set('a an the am is are was i you he she it we they my your not no yes good fine well okay ok happy sad tired from in at on very student teacher farmer engineer doctor boy girl man woman hello hi hey name what why how who where here there ready busy sorry thank thanks and but so just also studying preparing working going coming living learning reading doing single married hungry thirsty sick ill new old tomorrow today tonight later now soon again back when if while every on for with of to in his her our their its because only really all known written secret common same different difficult easy long short simple called speaking sir madam'.split(' '));
const big = w => w[0].toUpperCase() + w.slice(1).toLowerCase();
// "My name is ravi kumar" or only "Ravi" as an answer to the question for the name
export function nameIn(text, asked) {
  const t = String(text).replace(/[^\p{L}\p{M}\s.'’-]/gu, ' ').replace(/\s+/g, ' ').trim(), m = /\bmy (?:good |full |nick ?)?name(?: is|'s|’s)?\s+(.+)$/i.exec(t) || /^(?:hello |hi )?(?:i am called|(?:(?:people|friends|they|everybody|you can|please) )?call me|myself)\s+(.+)$/i.exec(t) || (asked ? /^(?:hello |hi |sir |yes )*(?:i am|i'm|i’m|it is|it's|it’s|im|this is)\s+(.+)$/i.exec(t) || (t.split(' ').length <= 3 ? [t, t] : null) : null); if (!m) return '';
  const w = []; for (const x of m[1].split(' ')) { const k = x.replace(/[.'’-]/g, ''); if (!/^\p{L}[\p{L}\p{M}]*$/u.test(k) || k.length < 2 || NONAME.has(k.toLowerCase()) || w.length === 2) break; w.push(k); } return w.map(big).join(' ');
}
// The learner's name begins with a capital letter wherever it stands
export const named = (text, name) => name.split(' ').filter(Boolean).reduce((t, w) => t.replace(new RegExp(`(^|[^\\p{L}])${w}(?!\\p{L})`, 'giu'), (_, a) => a + w), text);
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' '), HOURS = h => ONES[h % 12 || 12];
const DAYS = [['Sunday', 'ରବିବାର', 'रविवार'], ['Monday', 'ସୋମବାର', 'सोमवार'], ['Tuesday', 'ମଙ୍ଗଳବାର', 'मंगलवार'], ['Wednesday', 'ବୁଧବାର', 'बुधवार'], ['Thursday', 'ଗୁରୁବାର', 'गुरुवार'], ['Friday', 'ଶୁକ୍ରବାର', 'शुक्रवार'], ['Saturday', 'ଶନିବାର', 'शनिवार']];
const MONTHS = [['January', 'ଜାନୁଆରୀ', 'जनवरी'], ['February', 'ଫେବୃଆରୀ', 'फ़रवरी'], ['March', 'ମାର୍ଚ୍ଚ', 'मार्च'], ['April', 'ଏପ୍ରିଲ', 'अप्रैल'], ['May', 'ମଇ', 'मई'], ['June', 'ଜୁନ', 'जून'], ['July', 'ଜୁଲାଇ', 'जुलाई'], ['August', 'ଅଗଷ୍ଟ', 'अगस्त'], ['September', 'ସେପ୍ଟେମ୍ବର', 'सितंबर'], ['October', 'ଅକ୍ଟୋବର', 'अक्टूबर'], ['November', 'ନଭେମ୍ବର', 'नवंबर'], ['December', 'ଡିସେମ୍ବର', 'दिसंबर']];
const or = n => String(n).replace(/\d/g, d => '୦୧୨୩୪୫୬୭୮୯'[d]);
export function clock(d) {
  const h = d.getHours(), m = d.getMinutes(), part = h < 4 ? 'at night' : h < 12 ? 'in the morning' : h < 17 ? 'in the afternoon' : h < 21 ? 'in the evening' : 'at night', T = [...'', 'ten', 'twenty', 'thirty', 'forty', 'fifty'], teens = 'ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const min = n => n < 10 ? ONES[n] : n < 20 ? teens[n - 10] : T[Math.floor(n / 10) - 1] + (n % 10 ? `-${ONES[n % 10]}` : ''), en = m === 0 ? `It is ${HOURS(h)} o’clock ${part}.` : m === 30 ? `It is half past ${HOURS(h)}.` : m === 15 ? `It is quarter past ${HOURS(h)}.` : m === 45 ? `It is quarter to ${HOURS(h + 1)}.` : m < 30 ? `It is ${min(m)} ${m % 5 ? 'minutes ' : ''}past ${HOURS(h)}.` : `It is ${min(60 - m)} ${m % 5 ? 'minutes ' : ''}to ${HOURS(h + 1)}.`.replace(/\b(one|One) minutes\b/, '$1 minute');
  const n = `${h % 12 || 12}:${String(m).padStart(2, '0')}`; return [en, `ଏବେ ସମୟ ${or(n)}।`, `अभी ${n} बजे हैं।`];
}
export const today = d => { const a = DAYS[d.getDay()], b = MONTHS[d.getMonth()], n = d.getDate(); return [`Today is ${a[0]}, ${n} ${b[0]}.`, `ଆଜି ${a[1]}, ${b[1]} ${or(n)} ତାରିଖ।`, `आज ${a[2]}, ${n} ${b[2]} है।`]; };
// "what is five plus seven"
const NUM = Object.fromEntries('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ').map((w, i) => [w, i])); 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').forEach((w, i) => { NUM[w] = (i + 2) * 10; });
const number = l => l.length && l.every(w => w in NUM || w === 'hundred' || w === 'thousand') ? l.reduce((a, w) => w === 'hundred' ? [a[0], (a[1] || 1) * 100] : w === 'thousand' ? [a[0] + (a[1] || 1) * 1000, 0] : [a[0], a[1] + NUM[w]], [0, 0]).reduce((a, b) => a + b) : null;
export function sum(raw) {
  const t = String(raw).toLowerCase(), m = /(\d+(?:\.\d+)?)\s*([+\-−x×*÷/]|plus|minus|times|into|multiplied by|divided by)\s*(\d+(?:\.\d+)?)/.exec(t); let a, b, k;
  if (m) [a, k, b] = [+m[1], m[2], +m[3]]; else { const w = normal(t).join(' '), x = /^(?:(?:what|how much) is |tell me |calculate )?(.+?) (plus|minus|times|into|multiplied by|divided by) (.+?)$/.exec(w); if (!x) return null; [a, k, b] = [number(x[1].split(' ')), x[2], number(x[3].split(' '))]; if (a === null || b === null) return null; }
  const r = /^(\+|plus)$/.test(k) ? a + b : /^(-|−|minus)$/.test(k) ? a - b : /^(÷|\/|divided by)$/.test(k) ? b ? a / b : null : a * b; if (r === null || !isFinite(r)) return null; const n = String(Math.round(r * 100) / 100); return [`The answer is ${n}.`, `ଉତ୍ତର ${or(n)}।`, `उत्तर ${n} है।`];
}
// "what is the meaning of honest" and "how do you say pani in english": the word that is asked for
export const wordAsked = t => { const s = String(t).trim().replace(/[?.!]+$/, '').replace(/[“”"]/g, ''), m = /\b(?:what (?:does|is) (?:the word )?(.+?) means?|(?:what is |tell me )?(?:the )?meaning of (?:the word )?(.+?)|^(.+?) (?:means what|meaning|ka matlab(?: kya hai)?)|(?:what is |tell me )?(.+?) in (?:odia|hindi|oriya))$/i.exec(s), w = m && (m[1] || m[2] || m[3] || m[4]).replace(/\b(the word|in (?:odia|hindi|english|oriya))\b/gi, '').trim(); return w && w.split(' ').length <= 3 && !/^(it|this|that|this word|that word|what)$/i.test(w) ? w : ''; };
export const sayAsked = t => { const s = String(t).trim().replace(/[?.!।]+$/, '').replace(/[“”"]/g, '').trim(), m = /(?:how (?:do|can|should|to) (?:you|i|we)?\s*(?:say|tell|speak|write)\s+(.+?)\s+in english|what (?:is|do (?:you|we) (?:say|call)(?: for)?) (.+?) in english|translate (.+?)(?: (?:in|into|to) english)?|^(.+?) (?:ko|ku|कु|को|କୁ)?\s*(?:english|angrezi|ingraji|अंग्रेज़ी|अंग्रेजी|इंग्लिश|ଇଂରାଜୀ|ଇଂରାଜି|ଇଂଲିଶ୍)\s*(?:me|mein|mai|re|में|मे|ରେ)?\s*(?:kya|ka?na|kan|kaise|kemiti|क्या|कैसे|କ'ଣ|କ’ଣ|କଣ|କେମିତି|କିପରି).*)$/iu.exec(s), w = m && (m[1] || m[2] || m[3] || m[4]).replace(/(?:କୁ|को|ko|ku)$/iu, '').trim(); return w || ''; };

// ---------- what is shown and what is read aloud ----------
// {…} is only shown; with "name" in it only when the name is known. [a/b] is the form for the voice of a man and for that of a woman.
export const spoken = t => t.replace(/\{[^}]*\}/g, '');
export const shown = (t, name = '', woman = true) => t.replace(/\{([^}]*)\}/g, (_, x) => name || !x.includes('name') ? x.replace('name', name) : '').replace(/\[([^/\]]*)\/([^\]]*)\]/g, woman ? '$2' : '$1');

// Words that nobody should have to translate first. Gives the English sentence that the partner answers.
const GRAVE = [['I want to die.', /आत्महत्या|ख़ुदकुशी|खुदकुशी|मर(?:ना|ने|\s?जाना|\s?जाने) (?:चाह|का मन|की इच्छा)|(?:जीना|जीने|ज़िंदा रहना|जिंदा रहना) (?:नहीं चाह|का मन नहीं|की इच्छा नहीं)|जान दे (?:दूँ|दूं|देना चाह)|ଆତ୍ମହତ୍ୟା|ମରି(?:ବା|ଯିବା)(?:କୁ|ର) (?:ଚାହ|ଇଚ୍ଛା|ମନ)|ବଞ୍ଚିବା(?:କୁ|ର) (?:ଚାହୁଁନ|ଚାହେଁ ନ|ଇଚ୍ଛା ନା|ମନ ନା)|\b(?:aa?tma ?hat+ya|khud ?kushi|mar(?:na|ne| jana) (?:chah|ka man)|ji+na nahi+n? chah|mari(?:ba|jiba)(?:ku|ra) (?:chah|ichh?a|mana)|banchibaku (?:chahunah?|chahu?ni))/i], ['Someone abuses me.', /बलात्कार|ब्लैक ?मेल|ବଳାତ୍କାର|ଦୁଷ୍କର୍ମ|ବ୍ଲାକ୍?\s?ମେଲ୍?|\b(?:balatkar|blackmail)\b/i]];
export const grave = t => GRAVE.find(([, r]) => r.test(t))?.[0] || '';

const HELP = '(?:is|are|am|was|were|do|does|did|will|would|can|could|should|shall|has|have|may)';
const QUESTION = new RegExp(`^ (?:(?:and|but|so|then|okay|ok|well|please) )?(?:(?:what|who|whom|whose|which|where|when|why|how)(?: (?!i |you |he |she |we |they |it )\\S+){0,2} ${HELP} |${HELP} (?:i|you|he|she|it|we|they|there|this|that|my|your|the|people) |who \\S+|(?:please )?(?:tell|teach|show|give) me )`);
const YES = /^ (?:yes|yeah|yep|yup|ya|sure|of course|certainly|definitely|absolutely|i do $|i am $|i have $|i can $|i did $|i was $|i will $|ok $|okay $)/, NO = /^ (?:no|nope|nah|never|not|i do not $|i am not $|i did not $|i can not $|i have not $)/;
const GREET = /^\s*((?:hello|hi|hey|namaste|namaskar|good (?:morning|afternoon|evening))(?:,? (?:sir|madam|ma'am|friend|my friend|there|chakra|dear))?)[\s,.!]+(?=\S)/i, ANDYOU = /[\s,.]+((?:and|what about|how about) (?:you|yours))\s*[?.!]*\s*$/i;
const WANT = /^ (?:(?:yes|no|ok|okay|now|so|please|but) )*(?:let us|let me|can we|could we|can you|could you|shall we|may we|will you|i want to|i would like to|we can|we should|talk|speak|tell|ask|discuss|chat|do you know) /, ABOUT = / (?:talk|speak|know|ask me|ask|tell me(?: something)?|discuss|chat|hear)(?: to me| with me| more| something| a little)? about (?:my |your |the |a )?(.+) $/, VOID = /^(?:it|this|that|you|yourself|me|myself|him|her|them)$/;
const HERE = /^ (?:(?:yes|no) )?(?:i am from|i come from|i live in|i stay in|i live|my (?:home|village|town|city|house|native place) is)/, WEAK = /^(?:ok|okay|hmm|maybe|perhaps|nothing|nobody|none|fine|good|well|great|no|nope|never|both|neither|not)$/, NAMES = /^(?:Who|Which|Where|What is (?:the|its) name)/;
// The topics in the order in which the partner comes to them: first the easy ones
const ORDER = 'day family food free friend study place weather games english films festival yesterday tomorrow dream exam phone travel health work child opinion'.split(' ');

// data: content/english/free.json. past: what earlier talks left on this phone, { name, done: [topics], n }.
// rest: () => 0..1. now: () => Date. mean: word => [Odia, Hindi] or null. words: English words that count as known.
export function partner(data, { past = {}, rest = Math.random, now = () => new Date(), mean = () => null, words = [] } = {}) {
  const facts = { name: past.name || '' }, T = new Map(data.T.map(t => [t.id, t])), turns = new Map(), asked = new Set(), used = new Set(), done = new Set(past.done || []), selves = new Set();
  const known = new Set(words); for (const x of JSON.stringify(data).toLowerCase().match(/[a-z]+/g)) known.add(x);
  // count: questions asked in this topic. free: questions in a row that came from what the learner told. backs: how often the same question came back.
  let topic = null, count = 0, free = 0, vague = 0, bare = 0, care = 0, backs = 0, hint = false, over = false;
  // wait: the question that the learner is answering, { q: line, i: what one could say, r: reactions }, with key and topic when it belongs to a topic. last: what was said last.
  let wait = null, last = [];

  // one of several answers for the same case, each in its turn
  const pick = (key, list) => { if (!turns.has(key)) turns.set(key, Math.floor(rest() * list.length)); const i = turns.get(key); turns.set(key, i + 1); return list[i % list.length]; };
  const get = id => pick(`L ${id}`, data.L[id]), line = id => get(id).l, open = a => { if (a.l[0][0] !== '@') return a; const o = get(a.l[0].slice(1)); return { l: o.l, i: o.i || a.i, r: o.r || a.r }; };
  const asks = l => l.length > 0 && /\?$|^Please tell me/.test(spoken(l.at(-1)[0]).trim()), rule = (list, w) => list.find(([p]) => fits(p, w)), sign = w => data.S.find(([, p]) => fits(p, w))?.[0];
  const reaction = (w, any) => wait?.r.find(([p]) => (p === '*') === any && fits(p, w));

  // ---------- questions and topics ----------
  for (const t of data.T) t.q.forEach((q, i) => { q.key = `${t.id} ${i}`; q.topic = t.id; });
  const left = t => t.q.filter(q => !asked.has(q.key)), put = q => { wait = q; backs = 0; asked.add(q.key); return [q.q]; };
  // a topic that was talked about another day begins with another question
  function enter(t) { if (topic && count > 1) done.add(topic.id); topic = t; count = 1; used.add(t.id); const l = left(t); return put(l[done.has(t.id) && l.length > 2 ? Math.floor(rest() * l.length) : 0]); }
  // The next question. to: the topic that fits; "exam 1" = the first question of it is answered already
  function ask(to = '', bridge = true) {
    free = 0; const [id, from] = to.split(' '), way = T.get(id); if (way && way !== topic && !used.has(id) && (count > 1 || !topic || topic.id === 'hello' || !left(topic).length)) { way.q.slice(0, +from || 0).forEach(q => asked.add(q.key)); return enter(way); }
    if (topic && count < 4 && left(topic).length) { count++; return put(left(topic)[0]); }
    const fresh = ORDER.map(id => T.get(id)).filter(t => t !== topic && left(t).length), next = fresh.find(t => !used.has(t.id) && !done.has(t.id)) || fresh.find(t => !used.has(t.id)) || fresh[0];
    if (next) return [...(bridge ? line('next') : []), ...enter(next)];
    asked.clear(); used.clear(); return offer('enough');
  }
  const loose = (q, i, r) => { wait = { q, i: i || [], r: r || [] }; backs = 0; free++; }, again = () => wait && ++backs % 2 ? [wait.q] : [];
  const offer = id => { const a = get(id); if (asks(a.l)) loose(a.l.at(-1), a.i, a.r); return a.l; };
  // What the partner answers ("a"), and the question after it ("q"): the one of the answer itself, or the next one of the talk
  function reply(x, to) { const a = open(x); if (!asks(a.l)) return { a: a.l, q: ask(to) }; loose(a.l.at(-1), a.i, a.r); return { a: a.l.slice(0, -1), q: a.l.slice(-1) }; }
  const then = id => ({ a: line(id), q: ask() });
  const skip = () => { if (topic) { topic.q.forEach(q => asked.add(q.key)); done.add(topic.id); } return ask('', false); };

  // ---------- what the learner asks or wants ----------
  const topicOf = w => data.T.find(t => t.id !== 'hello' && fits(t.n[0].toLowerCase().replace(/[^a-z ]/g, ''), w))?.id || (rule(data.M.filter(x => x[2]), w)?.[2] || '').split(' ')[0];
  // { l: lines }, with stop: nothing more is said, first: before everything else, next: the next question follows. null: it is no question and no wish.
  function wish({ en, w }, end, alone) {
    const s = ` ${w} `, l = (...x) => ({ l: x.flat() }), stop = (...x) => ({ l: x.flat(), stop: true }), yes = YES.test(s);
    if (wait && !wait.key && alone && (yes || NO.test(s))) {          // what the partner offered: a joke, or to begin again
      if (/hear (?:one|a joke)\?$/.test(wait.q[0])) return yes ? stop(line('sure'), line('joke'), offer('joked')) : stop(line('no'), ask());
      if (/begin again\?$/.test(wait.q[0])) { if (yes) return stop(enter(T.get('day'))); over = true; return stop(line('bye')); }
    }
    switch (sign(w)) {
      case 'care': care = 2; return stop(line('care'));
      case 'harm': return stop(line('harm'));
      case 'rude': return l(line('polite'));
      case 'bye': if (!end) break; over = true; return stop(line('bye'));
      case 'repeat': return { ...stop(last), again: true };
      case 'slow': return { ...stop(last), again: true, slow: true };
      case 'help': hint = true; return stop(line('help'));
      case 'next': return stop(line('sure'), skip());
      case 'wait': return stop(line('waits'));
      case 'name': { if (facts.name) return l(line('known')); const a = line('noname'); loose(a.at(-1), T.get('hello').q[0].i); wait.name = true; return stop(a); }
      case 'joke': return stop(line('sure'), line('joke'), offer('joked'));
      case 'story': return stop(line('sure'), line('story'), offer('storied'));
      case 'time': return l(line('clock'), [clock(now())]);
      case 'date': return l([today(now())]);
      case 'hello': return { ...l(line('hi')), first: true };
      case 'thanks': return l(line('welcome'));
      case 'sorry': if (alone) return l(line('fine')); break;
      case 'meet': return l(line('metoo'));
      case 'kind': return l(line('kind'));
      case 'and': { const k = wait?.key, t = T.get(wait?.topic) || topic, a = k === 'hello 1' ? rule(data.Q, 'how are you')[1][0].l : k === 'hello 2' || k === 'place 0' ? rule(data.Q, 'where do you live')[1][0].l : t?.me && !selves.has(t.id) ? [t.me] : line('me'); selves.add(t?.id); return { ...l(a), next: true }; }
    }
    const about = WANT.test(s) && ABOUT.exec(s)?.[1] || '', to = about && !VOID.test(about) && topicOf(about);
    if (to) { const t = T.get(to); if (!left(t).length) t.q.forEach(q => asked.delete(q.key)); return stop(line('about'), enter(t)); }
    if (about && !VOID.test(about)) return stop(offer('tell'));
    if (sign(w) === 'ask') return stop(line('sure'), wait?.key && backs < 1 ? again() : ask('', false));
    const n = sum(en); if (n) return l([n]);
    const asking = QUESTION.test(s) && !(/^ which /.test(s) && !/\?$/.test(en)) || /\?$/.test(en) && !/^ (?:yes|no|i) /.test(s), m = rule(data.Q, w); if (m && (asking || !reaction(w, false))) { const a = open(pick(`Q ${m[0]}`, m[1])); if (!asks(a.l)) return l(a.l); loose(a.l.at(-1), a.i, a.r); return stop(a.l); }
    if (asking) { const a = offer('unknown'); return asks(a) ? stop(a) : l(a); }
    return null;
  }

  // ---------- what the learner tells ----------
  function react({ en, w }) {
    const s = ` ${w} `, k = wait?.key, l = w.split(' '), n = l.length, M = (a, b) => { const m = rule(data.M.slice(a, b), w); return m && { a: m[1].length > 1 ? () => pick(`M ${m[0]}`, m[1]) : () => m[1][0], to: m[2] }; }, [g, h] = data.hard, yes = YES.test(s), no = NO.test(s);
    if (k === 'hello 0' || wait?.name) return reply(T.get('hello').q[0].r[0][1]);
    if (n === 1 && k && !WEAK.test(w) && ++bare % 3 === 1) { hint = true; return { a: line('full'), q: [] }; }                  // a word is an answer, a sentence is better
    const own = reaction(w, false), grave = M(0, g), strong = M(g, h); if (own && !(grave && n > 3)) return reply(own[1], own[2]); if (grave || strong) return reply((grave || strong).a(), (grave || strong).to);
    const place = rule(data.P, w); if (place && (HERE.test(s) || /^(?:hello 2|place 0|travel 1)$/.test(k) || n < 3)) return reply(place[1]);
    if (n > 1 && l.filter(x => !known.has(x)).length >= n * .6 && !(n < 4 && NAMES.test(wait?.q[0]))) return { a: line('lost').slice(0, -1), q: line('lost').slice(-1) };
    const any = reaction(w, true); if (any) return reply(any[1], any[2]); if (n < 3 && (yes || no)) return then(yes ? 'yes' : 'no');
    const m = M(h); if (m) { const a = open(m.a()); if (!asks(a.l) || free < 2) return reply(a, m.to); return { a: a.l.length > 1 && a.l[0][0].split(' ').length > 1 ? a.l.slice(0, -1) : line('see'), q: ask(m.to) }; }   // not more than two questions in a row about the same thing
    if (yes || no) return then(yes ? 'yes' : 'no'); if (n > 11) return then('long'); return n > 3 && free < 2 && ++vague % 2 ? reply(get('more')) : then('see');
  }

  const say = (l, x = {}) => { if (!x.again) last = l; return { l, ideas: hint, again: !!x.again, slow: !!x.slow, over }; };
  return {
    facts, get over() { return over; }, get naming() { return wait?.key === 'hello 0' || !!wait?.name; }, get topic() { return topic?.id || ''; },
    // What the learner could say now: answers to the question, and what always helps
    ideas: () => wait?.i || [], helps: data.L.idea.map(a => a.l[0]),
    // What is kept on this phone for the next talk
    memory: () => ({ name: facts.name, n: (past.n || 0) + 1, done: [...new Set([...done, ...(topic && count > 1 ? [topic.id] : [])])].filter(x => x !== 'hello').slice(-15) }),
    // id: the topic that the learner has chosen. Without one the partner begins with the name, or with "How are you?" when it knows the name.
    start(id) { if (id) return say([...line(facts.name ? 'again' : 'hello'), ...enter(T.get(id))]); topic = T.get('hello'); used.add('hello'); count = 1; if (!facts.name) return say([...line('hello'), ...put(topic.q[0])]); for (const i of [0, 2, 3]) asked.add(`hello ${i}`); return say([...line('again'), ...put(topic.q[1])]); },
    choose(id) { hint = false; const t = T.get(id); if (!left(t).length || used.has(id)) t.q.forEach(q => asked.delete(q.key)); return say([...line('about'), ...enter(t)]); },
    nudge: () => ({ ...say(last), l: [...line('there'), ...(wait ? [wait.q] : [])] }),
    // The learner asked for the English of a word: en is the answer of the translator
    saying(en) { hint = false; return say([...line('insay'), en, ...(wait ? [wait.q] : [])]); },
    // en: what the learner said, in right English. was: the learner's own English words. Gives { l: lines to say, ideas: show what one could say, again: said once more, slow, over }
    answer(en, was = en) {
      hint = false; en = String(en).trim(); const naming = this.naming, name = nameIn(was, naming) || nameIn(en, naming); if (name) facts.name = name;
      const word = wordAsked(en); if (word) { const m = mean(word.toLowerCase()); return say([...line(m ? 'mean' : 'nomean'), ...(m ? [[`${big(word)}.`, ...m]] : []), ...(wait ? [wait.q] : [])]); }
      let tail = []; const hi = GREET.exec(en), and = ANDYOU.exec(en); if (and && and.index) { en = en.slice(0, and.index); tail = [`${and[1]}?`]; } if (hi) en = `${hi[1]}. ${en.slice(hi[0].length)}`;
      const list = [...(en.match(/[^.?!]+[.?!]*/g) || []), ...tail].map(x => ({ en: x.trim(), w: normal(x).join(' ') })).filter(x => x.w); if (!list.length) return say(line('lost'));
      if (care && !list.some(x => /^(?:care|bye)$/.test(sign(x.w)))) { care--; return say(line('care2')); }
      const first = [], mid = [], told = []; let next = false;
      for (const x of list) { const r = wish(x, x === list.at(-1), list.length === 1); if (!r) { told.push(x); continue; } if (r.stop) return say([...first, ...mid, ...r.l], r); (r.first ? first : mid).push(...r.l); next ||= !!r.next; }
      const strong = data.M.slice(0, data.hard[1]), best = told.find(x => rule(strong, x.w)) || told.find(x => reaction(x.w, false)) || told.find(x => rule(data.M, x.w)) || told[0];
      const r = best ? react(best) : { a: [], q: next || !wait?.key ? ask() : again() }; return say([...first, ...r.a, ...mid, ...r.q]);
    }
  };
}
