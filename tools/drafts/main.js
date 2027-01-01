const say = list => { const t = list.map(x => x.raw + x.end).join(' ').replace(/\bi\b(?!')/g, 'I'); return t ? t[0].toUpperCase() + t.slice(1) : ''; };

// Names that always start with a capital letter
const PROPER = set('ravi sita gita gopal anil rina mina kabita sunita rahul bikash amit hari raju odisha orissa odia puri cuttack bhubaneswar konark rourkela sambalpur berhampur balasore bhadrak jajpur keonjhar jamshedpur kolkata delhi mumbai chennai hyderabad bangalore india indian english hindi mahanadi monday tuesday wednesday thursday friday saturday sunday january february april june july august september october november december i angul balangir bolangir bargarh boudh deogarh dhenkanal gajapati ganjam jagatsinghpur jharsuguda kalahandi kandhamal kendrapara kendujhar khordha khurda koraput malkangiri mayurbhanj nabarangpur nayagarh nuapada rayagada sonepur sundargarh baripada bhawanipatna jeypore brahmapur talcher paradip gopalpur chandipur nandankanan chilika hirakud dhauli ranchi raipur patna lucknow surat ahmedabad pune jaipur agra varanasi goa kerala bihar jharkhand gujarat assam punjab haryana rajasthan telangana karnataka bengal nepal bangladesh pakistan china japan america canada australia london england europe asia africa russia german french chinese sanskrit bengali telugu tamil diwali holi dussehra christmas eid dhoni kohli sachin youtube google facebook whatsapp instagram');
// Words of capital letters only. And what follows "my name is" is a name, when it is no word that everybody knows.
const ALLCAPS = set('ssc ossc osssc opsc upsc rrb ntpc iti tv usa uk mla ias ips sbi je ae gk pdf sms atm'), AT_HOME = set('papa mummy mom dad daddy mama'), SMALLWORD = /^(very|so|too|not|now|also|and|but|or|what|my|your|his|her|our|their|in|on|at|of|for|with|here|there|known|unknown|secret|same|like|just|really|always|never|only|quite|more|most|from|after|because|that|this|it|he|she|they|we|you|no|yes)$|(ing|ed|ful|ous|able|ible|ant|ent)$/;
const everyday = w => !!NOUN[w] || !!VERB[w] || ADJ.has(w) || HELP.has(w) || C.prep.has(w) || DET.has(w) || SMALLWORD.test(w);
// How a word is written that always has a capital letter, otherwise nothing
function capital(t, i) {
  const x = t[i], w = x.w.replace(/'s$/, ''), b = k => t[i - k] && !t[i - k].end ? t[i - k].w : ''; if (/^(youtube|whatsapp)$/.test(w)) return (w[0] === 'y' ? 'YouTube' : 'WhatsApp') + x.raw.slice(w.length); if (ALLCAPS.has(w)) return w.toUpperCase() + x.raw.slice(w.length).toLowerCase(); if (PROPER.has(w) || NAMES.has(w) && !AT_HOME.has(w)) return big(x.raw);
  return w.length > 2 && /^[a-z]+$/i.test(w) && !everyday(w) && (b(1) === 'is' && (b(2) === 'name' || b(3) === 'of' && b(4) === 'name' || b(4) === 'of' && b(5) === 'name') || b(2) === 'is' && b(3) === 'name' && !everyday(b(1))) ? big(x.raw) : '';
}
const ASKS = /^(what|where|why|how|when|who|whose|which) (is|are|was|were|do|does|did|can|will|have|has|should|much|many|old|long|far) |^(do|does|did|is|are|was|were|can|could|will|would|have|has|shall|should|may) (i|you|he|she|it|we|they|my|your|his|her|our|their|the|this|that|there|these|those|any|ravi|sita) /;

// ---------- sentences without a mark between them ----------
// "my name is Rahul i am from Cuttack": where does the next sentence begin? After these words no new sentence begins.
const GOESON = set('that because if when while so then as since although though what where why how before after until till unless whether sure and but or nor glad happy sorry afraid certain than which who whom whose time day way reason place moment thing things everything something anything nothing all year week first last once whatever whenever wherever like just also only'), SUBORD = /^(if|when|while|because|as|since|although|though|before|after|until|till|unless|once|whenever)$/;
const TELLS = set('think hear find feel guess suppose wish see mean say bet pray expect notice realise realize decide agree promise dream know believe hope understand remember forget imagine doubt claim'), GIVES = set('give tell show send buy lend teach ask bring get offer'), LINKS = /^(to|in|on|at|for|with|from|of|about|by|near|into)$/, WHEN_ = /^(yesterday|today|tomorrow|now|daily|there|here|too|also|again|every|day|last|week|night|morning|evening|very|much|well|so)$/;
// Is this part complete by itself? "the book I bought" and "the place I live in" are not.
function complete(t, s, v, z) {
  const w = s[v]; let e = z; while (e > v + 1 && (WHEN_.test(s[e - 1]))) e--; const rest = s.slice(v + 1, e), n = rest[0] || ''; if (!w || e <= v + 1 && !ALONE.has(to(w, '1')) && !C.be.has(w)) return false; if (e > v + 1 && LINKS.test(s[e - 1])) return false;
  if (C.be.has(w) || w === 'not') return rest.length > 0 || z > v + 1; const thing = k => { const x = s[k] || ''; return k < e && (OBJECT(x) || !!NOUN[x] || C.topic.has(x) || PROPER.has(x) || NAMES.has(x) || ADJ.has(x) || C.many.has(x) || /^(a|an|the|to|very|lot|some|any|no|more)$/.test(x) || /^[a-z]{3,}s$/.test(x) && !VERB[x]); };
  const g = C.have.has(w) || C.mod.has(w) || C.dos.has(w) || C.did.has(w) ? (n === 'not' ? v + 2 : v + 1) : v, y = s[g] || '', V = to(y, '1'); if (g > v && !VERB[y]) return C.have.has(w) && thing(g);
  if (GIVES.has(V)) return thing(g + 1) && (!C.obj.has(s[g + 1]) && s[g + 1] !== 'you' || thing(g + 2)); return thing(g + 1) || (ALONE.has(V) || /^(live|work|study|go|come|sleep|play|walk|run|sit|stand|talk|speak|wait|listen|look|stay|read|write|sing|dance|cook|wake|get|smile|help|pray|swim|travel)$/.test(V)) && (e > g + 1 || z > g + 1);
}
// How many words greet or say yes before the sentence: "Hello Ravi, how are you"
const greeted = t => { const n = /^(hello|hi|hey|namaste|good|ok|okay|thank|thanks|yes|no)$/.test(t[0].w) ? t.slice(0, 4).findIndex(x => x.end === ',') + 1 : 0; return n < t.length ? n : 0; };
function breaks(t) {
  const s = t.map(x => x.w), out = [];
  for (let [a, z] of sentences(t)) {
    a += greeted(t.slice(a, z)); const { list, ask } = partsOf(t, s, a, z); let from = a;
    for (let i = a + 2; i < z - 1; i++) {
      const b = s[i - 1], w = s[i]; if (t[i - 1].end || i - from < 2 || GOESON.has(b) || C.prep.has(b) || LINKS.test(b) || DET.has(b) && !/^(this|that|all|both|many|some|few|one|two|three|four|five|six|seven|eight|nine|ten)$/.test(b) || HELP.has(b) || TELLS.has(to(b, '1')) && !(kind(b, 'g')) || (C.obj.has(b) || b === 'you') && /^(tell|tells|told|say|said|to|promise|promised|show|showed|remind|reminded|inform|informed|ask|asked|let|make|made|see|saw|hear|heard|watch|watched|help|helps)$/.test(s[i - 2] || '')) continue;
      const part = list.find(c => c.i === i), there = w === 'there' && C.be.has(s[i + 1]); let v = part && part.pro ? part.v : there ? i + 1 : 0, end = part ? part.z : z;
      if (!v && /^(my|our|his|her|their|what|where|why|how|when)$/.test(w) && b !== 'and') { if (/^(my|our|his|her|their)$/.test(w)) { const x = who(t, s, i, z, a); if (x && x.e < z - 1 && !t[x.e - 1].end && (FINITE(s[x.e]) || kind(s[x.e], 's') || kind(s[x.e], '1') || V2only(s[x.e])) && !VERB[b]) v = x.e; } else if (C.be.has(s[i + 1]) && !VERB[b] && C.sub.has(s[i + 2] || '')) v = i + 1; }
      if (!v || led(t, s, i)) continue;
      // what stands before it: a part with a subject and a verb, or "please wait", "come here"
      const seen = list.filter(c => c.i >= from && c.i < i), last = seen.at(-1), order = !last && (kind(s[from], '1') && !HELP.has(s[from]) && !TELLS.has(s[from]) || /^(please|don't|let's)$/.test(s[from]) && VERB[s[from + 1]]) && i - from >= 2 || ask && from === a && ask.e < i && i - ask.q >= 3;
      if (!last && !order || last && last.v >= i - 1 && !ALONE.has(to(s[last.v], '1'))) continue; if (last && seen.length === 1 && (SUBORD.test(last.b) || SUBORD.test(s[from]) || /^(every time|each time|next time|last time|the moment|the day|the more|no matter) /.test(s.slice(from, from + 2).join(' ') + ' '))) continue; if (/^(so|such|too)$/.test(s[i - 2] || '') || s.slice(from, i).some((x, k, l) => /^(so|such)$/.test(x) && k > 1 && (ADJ.has(l[k + 1]) || STATEOF.has(l[k + 1])))) continue;
      const nextCut = list.find(c => c.i > i && c.pro && c.i < end)?.i ?? end; if (!there && !complete(t, s, v, nextCut)) continue; if (w === 'you' && !C.be.has(s[v]) && !C.mod.has(s[v]) || w === 'it' && !(C.be.has(s[v]) || kind(s[v], 's') || V2only(s[v]))) continue;
      out.push(i); from = i;
    }
  }
  return out;
}
// Does a sentence ask something? "why you are crying", "who teach you English"
// "hello how are you", "okay can you come": what stands before a question does not count
const BEFORE = /^(?:(?:hello|hi|hey|namaste|good morning|good afternoon|good evening|ok|okay|sir|madam|please|thank you|thanks) )+(?=\S+ \S)|^(?:and|but|so|yes|no) (?=(?:what|where|why|how|when|who|which) )/;
function asking(t) {
  const n = BEFORE.exec(t.map(x => x.w).join(' ') + ' ')?.[0].split(' ').length - 1 || 0, g = greeted(t); if ((n || g) && Math.max(n, g) < t.length) t = t.slice(Math.max(n, g)); const s = t.map(x => x.w), line = s.join(' ') + ' '; if (ASKS.test(line) || /^(who|whose|whom) /.test(line)) return true; if (!/^(what|where|why|how|when|which)$/.test(s[0]) || t.slice(0, -1).some(x => x.end)) return false;
  const k = s.findIndex((x, i) => i && (C.sub.has(x) || DET.has(x) || NAMES.has(x))); if (k < 1 || k > 3) return false; const { list } = partsOf(t, s, 0, t.length), c = list[0]; if (list.length !== 1 || !c) return false; const rest = s.slice(c.v + 1); return !rest.some((x, i) => i > 0 && (C.be.has(x) || C.mod.has(x)) || kind(x, 's') && !NOUN[x] && !NOUNISH.has(to(x, '1')));
}
const APOS = { cant: 'can\'t', dont: 'don\'t', didnt: 'didn\'t', doesnt: 'doesn\'t', isnt: 'isn\'t', arent: 'aren\'t', wasnt: 'wasn\'t', werent: 'weren\'t', havent: 'haven\'t', hasnt: 'hasn\'t', hadnt: 'hadn\'t', couldnt: 'couldn\'t', wouldnt: 'wouldn\'t', shouldnt: 'shouldn\'t', wont: 'won\'t', im: 'I\'m', thats: 'that\'s', whats: 'what\'s', theyre: 'they\'re', youre: 'you\'re' }, APO = new RegExp(`\\b(${Object.keys(APOS).join('|')})\\b(?!')`, 'gi');
const big = x => x[0].toUpperCase() + x.slice(1);

// Commas and full stops in small talk that everybody leaves out: put in without counting them as mistakes
const SMALL = [[/^(\s*(?:hello|hi|hey|namaste|good (?:morning|afternoon|evening))(?: (?:sir|madam|friend|dear|there))?) +(?=(?:how|what|where|when|why|who|which|is|are|am|do|does|did|can|could|will|would|may|my|i|i'm|nice|please)\b)/i, '$1, '], [/^(\s*(?:hello|hi|hey) (?!there|sir)[a-z]+) +(?=(?:how|what|where|when|why|who|which) (?:is|are|was|were|do|does|did|can|will|have|has)\b)/i, '$1, '], [/^(\s*yes) +(?!(?:or|and|but|sir|madam|please)\b)(?=[a-z])/i, '$1, '], [/^(\s*(?:yes|no)) +(?=(?:i|i'm|we|he|she|it|they|you|my|sir|madam|there|this|that|thank|thanks|very|not|never|because|(?:do|does|did|can|could|will|would|are|is|have|has) (?:you|he|she|it|they|we|i|this|that|there))\b)/i, '$1, '],
  [/\b(how are you|how do you do) +(?=(?:my|i|i'm|what|where|myself)\b)/i, '$1? '],[/\b(fine|good|well|great|okay|ok) +(thank you|thanks)\b/gi, '$1, $2'], [/\b(thank you|thanks|fine|good|well|okay|great) *,? +((?:and |and what about |what about |how about )(?:you|yours))\s*[.?!]*\s*$/i, '$1. $2?']];
// { fixed, found: [{ from, to, or, hi }] }. Capital letters and marks are looked at only when the sentence was typed.
export function check(text, typed = false) {
  const found = [], writing = [], note = (rule, from, to) => writing.push({ rule, from, to, or: WHY[rule][0], hi: WHY[rule][1] }), missing = [];
  text = String(text).replace(APO, m => { const r = APOS[m.toLowerCase()]; missing.push([m, r]); return r; }); for (const [a, b] of SMALL) text = text.replace(a, b); let tokens = split(text); if (!tokens.length) return { fixed: '', found };
  if (typed && missing.length) note('apos', missing.map(x => x[0]).join(', '), missing.map(x => x[1]).join(', '));
  const starts = breaks(tokens), parted = [...starts, tokens.length]; let a = Math.max(0, tokens.findLastIndex((t, i) => i < (starts[0] ?? tokens.length) - 1 && /[.?!]/.test(t.end)) + 1);
  parted.forEach(z => { const last = tokens[z - 1], own = tokens.slice(Math.max(a, tokens.slice(0, z - 1).findLastIndex(t => /[.?!]/.test(t.end)) + 1), z), want = asking(own) ? '?' : '.'; last.was = last.end; if (z < tokens.length || typed && (!last.end || want === '?' && last.end === '.')) last.end = want; a = z; });
  if (typed) {
    if (starts.length) note('mark', starts.map(i => `${tokens[i - 1].raw} ${tokens[i].raw}`).join(', '), starts.map(i => `${tokens[i - 1].raw}${tokens[i - 1].end} ${big(tokens[i].raw)}`).join(', '));
    const caps = tokens.map((t, i) => [t.raw, capital(tokens, i) || (i === 0 || /[.?!]/.test(tokens[i - 1].end) && !starts.includes(i) ? big(t.raw) : t.raw)]).filter(([x, y]) => x !== y && /^[a-z]/.test(x)); if (caps.length) note('cap', [...new Set(caps.map(x => x[0]))].join(', '), [...new Set(caps.map(x => x[1]))].join(', '));
  }
  tokens.forEach((t, i) => { t.raw = capital(tokens, i) || t.raw; });
  for (let n = 0; n < 16; n++) {
    const h = pairs(tokens) || far(tokens) || orderHit(tokens) || whenHit(tokens) || hit(tokens) || whoHit(tokens); if (!h || found.some(f => f.rule === h.rule && f.to === h.text && f.from === tokens.slice(h.i, h.e).map(o => o.raw).join(' '))) break;
    const old = tokens.slice(h.i, h.e), put = h.text.split(' ').map((w, k) => { const same = old.find(o => o.w === w); return { raw: same ? same.raw : shape(old[k]?.raw || '', w), w: w.toLowerCase(), end: '' }; });
    if (h.i === 0 && put[0]) put[0].raw = big(put[0].raw); put.at(-1).end = h.end || old.at(-1).end; put.at(-1).was = old.at(-1).was;
    const [or, hi] = WHY[h.why] || WHY.prep; found.push({ rule: h.rule, from: old.map(o => o.raw).join(' '), to: h.text.replace(/\bi\b/g, 'I'), or, hi }); tokens = [...tokens.slice(0, h.i), ...put, ...tokens.slice(h.e)];
  }
  // the last mark, seen with the corrected sentence
  if (typed) { const last = tokens.at(-1), own = tokens.slice(tokens.findLastIndex((t, i) => i < tokens.length - 1 && /[.?!]/.test(t.end)) + 1); if (last.end === '.' && asking(own)) last.end = '?'; if ((last.was || '') !== last.end) note('mark', last.raw + (last.was || ''), last.raw + last.end); }
  tokens.forEach((t, i) => { if (i && /[.?!]/.test(tokens[i - 1].end)) t.raw = big(t.raw); });
  return { fixed: say(tokens), found: [...found, ...writing] };
}
