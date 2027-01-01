// ---------- who does it, and when ----------
// The rules above look at words that stand side by side. This part finds the subject, the verb and the time words in each part of a sentence,
// so that it also works for "my father", "the boys", "Ravi and Gopal" and for every place of "yesterday".
const NOUN = {}, LIVE = new Set();                              // noun → s (one), p (many) or ? (both); people and animals
const nouns = (list, live) => list.split(' ').forEach(x => { const [a, b = s_(a)] = x.split('/'); NOUN[b] = 'p'; NOUN[a] = 's'; if (live) { LIVE.add(a); LIVE.add(b); } });
nouns('man/men woman/women child/children person/people boy girl student teacher friend brother sister father mother son daughter uncle aunt cousin neighbour doctor farmer driver player worker nurse singer leader king queen baby lady policeman/policemen postman/postmen soldier engineer clerk shopkeeper guest passenger officer manager headmaster principal boss maid grandfather grandmother wife/wives husband parent kid thief/thieves fisherman/fishermen carpenter tailor customer villager patient classmate servant beggar dog cat cow bird goat horse elephant tiger lion monkey snake crow parrot hen ant bee rabbit peacock buffalo', true);
nouns('bus train car bike cycle ship plane sun moon star river tree flower shop school bank office college exam class lesson film match clock bell phone computer fan light door window book pen bag shirt room house village town city country road picture letter word question machine engine motor pump hand leg eye hair/hair tooth/teeth foot/feet shoe mango apple banana egg chair table bottle glass key box market temple hospital station marriage festival price colour quality taste size bunch field shirt watch garden bridge fruit story song name hobby dream subject address birthday salary village answer idea reason problem interview meeting newspaper language hostel kitchen roof wall floor bed cup plate knife/knives key battery charger laptop mobile website goal aim job habit');
'water milk rice money sugar food rain news homework work furniture information weather tea bread music'.split(' ').forEach(x => { NOUN[x] = 's'; });
'family team group staff'.split(' ').forEach(x => { NOUN[x] = '?'; LIVE.add(x); }); NOUN.police = 'p'; LIVE.add('police');
const NAMES = set('ravi sita gita gopal anil rina mina kabita sunita rahul bikash amit hari raju maya sanjay manoj suresh ramesh mahesh dinesh rajesh rakesh mukesh ganesh deepak ashok vijay ajay sunil anita sujata puja pooja priya mamata sasmita sarita swati laxmi lakshmi radha krishna ram rama shyam mohan sohan karan arjun rohit mohit sumit amita kavita geeta seeta meena reena leena tina tapan pintu rinku soumya subham pradeep prakash santosh biswajit debasis sudhir subrat pramod binod arun varun kiran asha usha papa mummy mom dad daddy mama india odisha');
const ME = { i: 'i', you: 'p', we: 'p', they: 'p', he: 's', she: 's', it: 's' };
const DET = set('my your his her our their the a an this that these those every each all both many several few some no two three four five six seven eight nine ten'), ONE = set('a an this that every each'), ALL = set('these those all both many several few two three four five six seven eight nine ten');
const ADJ = set('old young little small big good bad poor rich new tall short beautiful kind brave clever honest lazy elder younger eldest youngest best first second third other same whole naughty wise strong weak sick black white red blue green happy sad great famous favourite');
const STATEOF = set('happy sad ready late tired sick ill hungry thirsty angry poor rich tall sorry absent busy afraid weak strong clever honest lazy kind beautiful good bad');   // "My father ill" has no am, is, are
const MILD = set('always never often usually sometimes also still only really just already ever generally rarely seldom now daily yesterday today tomorrow suddenly');
// a new subject may follow these words
const FRONT = set('that because if when while so then as since although though what where why how before after until till unless whether think thinks know knows say says said hope hopes believe sure and but or today tomorrow yesterday now daily sometimes usually often always glad happy sorry afraid certain');
const STOPS = set('because when while if although though who which what where why how whether unless whom whose'), JOIN = set('and but or');
const DAYS = '(?:mon|tues|wednes|thurs|fri|satur|sun)day', SPAN = '(?:minute|hour|day|week|month|year)s?';
const LEADS = new RegExp(`^(?:(?:and|but|so|then|well|oh|yes|ok|look|listen|today|tomorrow|yesterday|now|daily|sometimes|usually|often|generally|once|suddenly|at present|at this moment|right now|one day|this (?:morning|evening|week|month|year)|every (?:day|morning|evening|night|week|month|year|${DAYS})|(?:last|next) (?:night|evening|week|month|year|time|summer|winter|${DAYS})|the day (?:before yesterday|after tomorrow)|(?:\\w+) ${SPAN} ago|long ago|in the (?:morning|evening|afternoon)|in \\d{4}|at night|on ${DAYS}s?|yesterday (?:morning|evening|night)|morning|evening|night) )+`);
const LASTS = new RegExp(`^(night|evening|week|month|year|time|summer|winter|${DAYS}|january|february|march|april|june|july|august|september|october|november|december)$`), NEXTS = new RegExp(`^(week|month|year|${DAYS})$`);
const AWAY = set('since until till by for from of about like as after over during than in on the'), THIS_YEAR = new Date().getFullYear();
// these verbs tell of something that is true for a long time, so "now" and "for years" treat them in another way
const STATE = set('know want like need love hate prefer believe belong own understand have think agree live work teach');
const ACTION = set('go come eat read write play sleep cook watch run walk sing dance rain talk wash clean cry wait swim drink do'), EVENT = set('go come buy sell meet see eat drink give take reach return arrive bring get send call tell say ask play dance watch visit enjoy feel stay cook start finish stop walk run sleep sit make write read');
const ALONE = set('go come arrive return sleep fall rise laugh cry start finish stop leave rain ring wake'), MOVE = set('go come eat drink sit stand sleep reach return arrive open close start'), MIND = set('know remember think ask tell say wonder forget believe hope miss hate understand');
const HAVE3 = set('pass finish complete do lose forget buy see eat write take read break cook clean wash open close sell find win learn visit watch drink'), PASSIVE = set('write make build catch break steal take give teach cook kill open close clean paint sell buy invite discover punish help ask tell send find complete finish use wash draw throw print repair collect bring');
const ADJVERB = set('open close clean cut put hurt free complete');       // "is open" is right, "is open the door" is not
const FINITE = w => C.be.has(w) || C.have.has(w) || C.mod.has(w) || C.dos.has(w) || C.did.has(w), plain = w => kind(w, '1') && !kind(w, '2'), V2only = w => kind(w, '2') && !kind(w, '1'), V3only = w => kind(w, '3') && !kind(w, '2') && !kind(w, '1') && w !== 'been';
const OBJECT = w => DET.has(w) || C.obj.has(w) || C.food.has(w) || C.game.has(w) || C.drinks.has(w) || C.topic.has(w) || NUMBER(w) || w === 'homework' || w === 'you' || w === 'it';
// Is the word at g used as a verb? "is go", "is open the door"
const doing = (s, g) => kind(s[g] || '', '1') && (!ADJVERB.has(s[g]) || OBJECT(s[g + 1] || ''));
const isName = (t, i, a) => { const x = t[i], w = x.w; return NAMES.has(w) || i > a && /^[A-Z][a-z]+$/.test(x.raw) && !NOUN[w] && !PROPER.has(w) && !DET.has(w) && !VERB[w] && !HELP.has(w) && !ADJ.has(w) && !(t[i - 1] && !t[i - 1].end && i - 1 > a && /^[A-Z][a-z]/.test(t[i - 1].raw)) && !(!x.end && /^[A-Z][a-z]/.test(t[i + 1]?.raw || '')); };

// The words that say who does it: { e: where they end, n: s p i ?, live, pro: the pronoun }
function oneWho(t, s, i, z, a) {
  if (i >= z) return null; const w = s[i], own = /^(.+)'s$/.exec(w)?.[1]; let j = i, num = '';
  if (ME[w]) return { e: i + 1, n: ME[w], live: w !== 'it', pro: w };
  if (C.all1.has(w)) return { e: i + 1, n: 's', live: true }; if (w === 'no' && s[i + 1] === 'one') return { e: i + 2, n: 's', live: true };
  if (/^(one|each|neither|either)$/.test(w) && s[i + 1] === 'of') { const x = oneWho(t, s, i + 2, z, a); return x && !x.pro && x.n === 'p' ? { ...x, n: 's' } : null; }
  if (isName(t, i, a)) return { e: i + 1, n: !NAMES.has(w) && /s$/.test(w) ? '?' : 's', live: true, name: true };
  if (own && (NAMES.has(own) || i > a && /^[A-Z]/.test(t[i].raw))) j = i + 1;
  else if (DET.has(w)) { num = ONE.has(w) ? 's' : ALL.has(w) ? 'p' : ''; j = i + 1; if (/^(all|both)$/.test(w) && DET.has(s[j])) j++; }
  else if (!NOUN[w] || i !== a && (NOUN[w] !== 'p' && s[i - 1] !== 'and' || VERB[w])) return null;
  while (j > i && j < z && !t[j - 1].end && (ADJ.has(s[j]) && !NOUN[s[j]] || C.num.has(s[j]) || /'s$/.test(s[j]) && NOUN[s[j].slice(0, -2)])) { if (C.num.has(s[j])) num = 'p'; j++; }
  const n = NOUN[s[j]]; if (j >= z || !n || j > i && t[j - 1].end || num && n !== '?' && num !== n) return null;
  let e = j + 1; if (LIVE.has(s[j]) && !t[j].end && NAMES.has(s[e])) e++;                                   // my friend Ravi
  return { e, n, live: LIVE.has(s[j]), noun: s[j] };
}
function who(t, s, i, z, a) {
  let x = oneWho(t, s, i, z, a); if (!x) return null;
  while (s[x.e] === 'and' && !t[x.e - 1].end && x.live) { const y = oneWho(t, s, x.e + 1, z, a); if (!y || !y.live) break; x = /^(every|each|no)$/.test(s[i]) ? { ...x, e: y.e } : { e: y.e, n: 'p', live: true, two: true }; }
  // the students of our school, the man in the room, Ravi with his friends
  if (!x.pro && !x.two && !t[x.e - 1].end && /^(of|in|on|with|near|behind|under)$/.test(s[x.e] || '') && (DET.has(s[x.e + 1]) || s[x.e] === 'of' && (NOUN[s[x.e + 1]] === 'p' || /^[a-z]{3,}[^su]s$/.test(s[x.e + 1] || '') && !VERB[s[x.e + 1]]))) { const y = DET.has(s[x.e + 1]) ? oneWho(t, s, x.e + 1, z, a) : { e: x.e + 2 }, v = y && s[y.e]; if (y && !t[y.e - 1].end && (FINITE(v) || VERB[v])) x = { ...x, e: y.e, far: true }; }
  return x;
}
// A question: (What, Where, How many books) + helping verb + the one who does it + verb
function askOf(t, s, a, z) {
  let q = a; if (C.wh.has(s[a]) || s[a] === 'whose') { q++; if (/^(what|which|whose|how)$/.test(s[a])) while (q < a + 4 && q < z && !HELP.has(s[q]) && !ME[s[q]]) q++; }
  const h = s[q]; if (q >= z - 1 || !HELP.has(h) || /^(not|to|be|been)$/.test(h) || t.slice(a, q).some(x => x.end)) return null;
  const x = who(t, s, q + 1, z, a); if (!x) return null; let v = x.e; while (v < z - 1 && (MILD.has(s[v]) || s[v] === 'not') && !t[v].end) v++;
  return { ...x, q, h, i: q + 1, v: t[x.e - 1].end ? z : v };
}
// The parts of one sentence, from word a to word z: each has a subject (i to e), a verb (v) and an end (z)
function partsOf(t, s, a, z) {
  const out = [], m = LEADS.exec(s.slice(a, z).join(' ') + ' '), first = a + (m ? m[0].trim().split(' ').length : 0), ask = askOf(t, s, a, z);
  const asks = /^(what|which|how|whose)$/.test(s[a]) && !ask, opens = /^(in|on|at|after|before|during|when|while|if|from|with|for|as|under|by|since|because|until|although|though|unless|once)$/.test(s[first]);
  for (let i = ask ? Math.min(ask.v + 1, z) : a; i < z; i++) {
    const b = i > a ? s[i - 1] : '', cut = i > a && !!t[i - 1].end, me = ME[s[i]], start = i === a || i === first, seen = out.length > 0 || !!ask;
    const may = start || cut && (me || seen || opens) && !(i - 1 > a && /^[A-Z]/.test(t[i - 1].raw) || NAMES.has(b)) || !cut && FRONT.has(b) && (!JOIN.has(b) || me || seen && !(i - 2 > a && /^[A-Z]/.test(t[i - 2].raw) && !PROPER.has(s[i - 2]))) || me && !cut && !HELP.has(b) && !C.prep.has(b) && !/^(in|on|at|for|let|than)$/.test(b) || opens && out.length === 1 && !cut && (DET.has(s[i]) || NAMES.has(s[i])) && !C.prep.has(b) && !DET.has(b) && !/^(in|on|at|for|to)$/.test(b) && (!VERB[b] || ALONE.has(to(b, '1'))) || asks && i > a + 1 && i < a + 4 && !cut && b !== 'of' && (me || DET.has(s[i]) || NAMES.has(s[i])) && !HELP.has(b);
    if (!may || b === 'how' && C.prep.has(s[i - 2] || '')) continue; const x = who(t, s, i, z, a); if (!x || t[x.e - 1].end) continue;
    let v = x.e, very = false; while (v < z - 1 && MILD.has(s[v]) && !t[v].end) v++;
    const at = v; while (v < z - 1 && /^(very|so|too)$/.test(s[v]) && !t[v].end) { v++; very = true; }
    const w = s[v], bare = !x.pro && (STATEOF.has(w) || COMPARE[w] && s[v + 1] === 'than') && !kind(w, '1') && (v === z - 1 || t[v].end || /^(today|now|yesterday|and|but|because|so|than|in|at|with|from|of|to)$/.test(s[v + 1]));
    if (v >= z || very && !bare || !(VERB[w] || FINITE(w) || w === 'not' || w === 'born' || w === 'no' && kind(s[v + 1] || '', '1') && !t[v].end || bare) || v > a && /^[A-Z]/.test(t[v].raw) && w !== 'i' && !FINITE(w)) continue;
    if (me && !cut && !start && /^(you|it)$/.test(s[i]) && !FRONT.has(b) && !(asks && i < a + 4) && (VERB[b] || !(FINITE(w) || V2only(w)))) continue;   // "I saw you go", "who helped you is"
    out.push({ ...x, i, v: bare ? at : v, b: cut ? '' : b, first: start, bare, asked: /^(how|which|what|whose)$/.test(b) && !cut && !x.pro && !/^(my|your|his|her|our|their|the|this|that|these|those|a|an)$/.test(s[i]) }); i = v;
  }
  out.forEach((c, k) => { let e = out[k + 1]?.i ?? z; for (let j = c.v + 1; j < e; j++) if (STOPS.has(s[j]) || s[j] === 'that' && !NOUN[s[j + 1]] && !ADJ.has(s[j + 1])) { e = j; break; } c.z = e; c.a = c.first ? a : c.i; });
  return { ask, list: out };
}
function timeOf(s, a, z) {
  const r = {}; for (let i = a; i < z; i++) {
    const w = s[i], b = i > a ? s[i - 1] : '', n = s[i + 1] || '';
    if (w === 'yesterday' && !C.be.has(n) && (!AWAY.has(b) && b !== 'before' || b === 'before' && s[i - 2] === 'day') || w === 'ago' || w === 'last' && LASTS.test(n) && !AWAY.has(b) && !C.be.has(s[i + 2])) r.past = true;
    if (/^(19|20)\d\d$/.test(w) && b === 'in' && +w < THIS_YEAR) r.year = true;
    if (w === 'tomorrow' && !C.be.has(n) && !/^(for|until|till|by|before|from|than|like|about)$/.test(b) && (b !== 'after' || s[i - 2] === 'day') || w === 'next' && NEXTS.test(n) && !AWAY.has(b)) r.next = true;
    if (w === 'now' && !/^(by|until|till|from|just|even|up)$/.test(b) && !/^(and|that|days)$/.test(n) || w === 'moment' && /^(this|the)$/.test(b) && s[i - 2] === 'at' || w === 'present' && b === 'at') r.now = true;
    if (w === 'daily' || w === 'every' && (C.unit.has(n) || C.week.has(n) || /^(morning|evening|night|time)$/.test(n))) r.daily = true; if (r.daily || /^(always|usually|often|never|sometimes|generally|still|nowadays|these|this|today)$/.test(w)) r.often = true;
  }
  return r;
}
const isGoing = (s, g) => s[g] === 'going' && !(s[g + 1] === 'to' && kind(s[g + 2] || '', '1') && !/^(work|play)$/.test(s[g + 2]));
// The verb of a part in the past: [how many words are replaced, the new words]
function before(s, c) {
  const v = c.v, w = s[v], no = s[v + 1] === 'not' ? 1 : 0, g = v + 1 + no, was = c.n === 'p' || c.n === '?' ? 'were' : 'was', x = s[g] || '', back = y => no ? `did not ${to(y, '1')}` : to(y, '2');
  if (c.bare) return [0, was];
  if (C.be.has(w)) return C.bep.has(w) && isGoing(s, g) || doing(s, g) && s[g + 1] !== 'by' ? [g - v + 1, back(isGoing(s, g) ? 'go' : x)] : C.bep.has(w) ? [1, was] : null;
  if (C.hv.has(w)) { let h = g; while (/^(already|just|also)$/.test(s[h])) h++; const y = s[h] || ''; if (y === 'been') return kind(s[h + 1] || '', 'g') ? null : s[h + 1] === 'to' ? [h - v + 1, no ? 'did not go' : 'went'] : [h - v + 1, was + (no ? ' not' : '')]; if (kind(y, '3') && !(NOUNISH.has(y) && kind(y, '1'))) return [h - v + 1, back(y)]; return no ? [2, 'did not have'] : [1, 'had']; }
  if (w === 'do' || w === 'does') return [1, 'did']; if (w === 'don\'t' || w === 'doesn\'t') return [1, 'didn\'t'];
  if (w === 'can') return [1, 'could']; if (w === 'cannot') return [1, 'could not']; if (w === 'can\'t') return [1, 'couldn\'t'];
  if (w === 'will' && kind(x, '1')) return [g - v + 1, back(x)];
  if (w === 'born') return [1, `${was} born`]; if ((w === 'not' || w === 'no') && VERB[s[v + 1]]) return [2, `did not ${to(s[v + 1], '1')}`];
  if (kind(w, 'g')) return isGoing(s, v) ? [1, 'went'] : [1, `${was} ${w}`];
  return (kind(w, '1') || kind(w, 's')) && !kind(w, '2') || V3only(w) || kind(w, 's') ? [1, to(w, '2')] : null;
}
const sentences = t => { const r = []; let a = 0; t.forEach((x, i) => { if (/[.?!]/.test(x.end) || i === t.length - 1) { r.push([a, i + 1]); a = i + 1; } }); return r; };
const put = (s, c, k, text, why, rule) => ({ i: c.i, e: c.v + k, text: [...s.slice(c.i, c.v), text].join(' '), why, rule });
const tenseOf = (s, c) => { const w = s[c.v]; return c.bare ? '' : C.bew.has(w) || w === 'had' || C.did.has(w) || V2only(w) ? 'past' : w === 'will' ? 'next' : C.bep.has(w) || C.hv.has(w) || C.dos.has(w) || /^(can|cannot|can't|not)$/.test(w) || kind(w, '1') && !kind(w, '2') || kind(w, 's') ? 'now' : ''; };
const be = n => n === 'i' ? 'am' : n === 's' ? 'is' : 'are';

// The time word decides the tense
function whenHit(t) {
  const s = t.map(x => x.w), all = sentences(t);
  for (const [a, z] of all) {
    const quest = /\?/.test(t[z - 1].end), { ask, list } = partsOf(t, s, a, z), prev = all.find(x => x[1] === a), looking = !!prev && prev[1] - prev[0] === 1 && /^(look|listen|see)$/.test(s[a - 1]), total = timeOf(s, a, z);
    for (const c of list) {
      const w = s[c.v], n = t[c.v].end ? '' : s[c.v + 1] || '', T = timeOf(s, c.a, c.z), rest = s.slice(c.v + 1, c.z), range = s.slice(c.a, c.z), other = rest.some((x, k) => V2only(x) && !(k === 0 && C.have.has(w)) && !/^(and|then|but|or)$/.test(rest[k - 1] || '')), V = to(w, '1'), has = c.n === 's' ? 'has' : 'have', past = () => { const r = before(s, c); return r && put(s, c, r[0], r[1], w === 'not' ? 'no' : 'past', 'when past'); };
      if (c.b === 'if' || c.b === 'unless') continue;
      // yesterday, last week, two days ago
      if (w === 'had' && T.past && list.length === 1) { if (kind(n, '3') && n !== 'had' && !range.some(x => /^(before|already|by|when|until|after|never|just|ever|since|for)$/.test(x))) return put(s, c, 2, to(n, '2'), 'had', 'when had'); if (doing(s, c.v + 1) && (!NOUNISH.has(n) || OBJECT(s[c.v + 2] || '') || /^(in|at|to)$/.test(s[c.v + 2] || ''))) return put(s, c, 2, to(n, '2'), 'had', 'when had'); }
      if ((T.past || T.year && !range.includes('since') && C.hv.has(w) && kind(n, '3') && n !== 'been' && !(NOUNISH.has(n) && kind(n, '1')) || T.year && (kind(w, '1') || kind(w, 's')) && !C.hv.has(w) && !C.dos.has(w) && !STATE.has(V)) && !other && !(/^(remember|remembers|miss|misses|forget|hate)$/.test(w) && /^(yesterday|last)$/.test(n)) && !(NOUNISH.has(V) && !c.live && FINITE(n))) { const r = past(); if (r) return r; }
      // a second part that goes on with the same story: I was ill yesterday, so I did not go
      const head = list[0], led = c !== head && !T.past && !T.now && !T.next && !T.often && /^(and|but|so|then|when|while|because|)$/.test(c.b) && !quest, story = led && head.first && timeOf(s, a, head.i).past | timeOf(s, head.a, head.z).past;
      if (story && (EVENT.has(V) && (kind(w, '1') || kind(w, 's')) && !kind(w, '2') || C.dos.has(w) || /^(cannot|can't|not)$/.test(w) || C.bep.has(w) && (STATEOF.has(n) || STATEOF.has(s[c.v + 2] || '') && /^(very|so|too|not)$/.test(n))) && !MIND.has(s[c.v + 2] || '')) { const r = past(); if (r) return r; }
      if (led && head.first && /^(and|then|so)$/.test(c.b) && V2only(s[head.v]) && MOVE.has(to(s[head.v], '1')) && MOVE.has(V) && (plain(w) || kind(w, 's'))) { const r = past(); if (r) return { ...r, why: 'and' }; }
      if (led && /^(so|then)$/.test(c.b) && tenseOf(s, head) === 'past' && (C.dos.has(w) || EVENT.has(V) && (plain(w) || kind(w, 's')))) { const r = past(); if (r) return { ...r, why: 'past2' }; }
      if ((plain(w) || kind(w, 's')) && !FINITE(w) && !T.often && !T.now && !quest && rest.some((x, k) => V2only(x) && !FINITE(x) && /^(and|then)$/.test(rest[k - 1] || '') && (!/ed$/.test(x) || !rest[k + 1] || OBJECT(rest[k + 1]) || C.prep.has(rest[k + 1]) || /^(in|on|at|for|home|back|up|down|out|there|here)$/.test(rest[k + 1])))) { const r = past(); if (r) return { ...r, why: 'past2' }; }
      // One day a lion was sleeping
      if (/^(one day|once|once upon a time|long ago|in those days|in my childhood) /.test(s.slice(a, c.i).join(' ') + ' ') && !other && tenseOf(s, c) === 'now' && !MIND.has(V) && !T.often && !quest && !(s[a] === 'once' && s[a + 1] !== 'upon' && (list.length > 1 || t.slice(a, z - 1).some(x => x.end) || s.slice(a, z).filter(x => C.sub.has(x)).length > 1))) { const r = past(); if (r) return { ...r, why: 'story' }; }
      // He said that he was ill
      const said = s.slice(Math.max(a, c.i - 4), c.i).join(' '), told = /(?:^| )(said|(?:said|told) (?:to )?(?:me|him|her|us|them|you)|said that|told (?:me|him|her|us|them|you|ravi|sita) that|said to (?:me|him|her|us|them) that)$/.test(said) && !t.slice(Math.max(a, c.i - 4), c.i).some(x => x.end) && (c.b === 'that' || /^(he|she|they)$/.test(c.pro || ''));
      if (told && c.live && !c.two && !quest && !T.often && !T.now && !T.next && !other) { const h = { will: 'would', can: 'could', am: 'was', is: 'was', are: 'were', cannot: 'could not', 'can\'t': 'couldn\'t', 'won\'t': 'wouldn\'t', shall: 'would', do: 'did', does: 'did', 'don\'t': 'didn\'t', 'doesn\'t': 'didn\'t' }[w] || (C.hv.has(w) && (kind(n, '3') || n === 'not' || OBJECT(n)) ? 'had' : ''); if (h && !(w === 'do' && OBJECT(n))) return put(s, c, 1, h, 'said', 'when said'); }
      // tomorrow, next week
      if (T.next && !T.past && !other) {
        if (w === 'did' || w === 'didn\'t') { if (kind(n, '1') && n !== 'not') return put(s, c, 1, w === 'did' ? 'will' : 'will not', 'fut', 'when next'); if (n === 'not') return put(s, c, 1, 'will', 'fut', 'when next'); return put(s, c, 1, 'will do', 'fut', 'when next'); }
        if (V2only(w) && !FINITE(w) && !/^(said|told|asked|thought|knew|promised|decided|wanted|planned|hoped|agreed|bought|got)$/.test(w) || w === 'bought' && !rest.includes('for')) return put(s, c, 1, `will ${V}`, 'fut', 'when next');
        if (C.bew.has(w) && !kind(n, 'g') && n !== 'not') return put(s, c, 1, 'will be', 'fut', 'when next');
        if (c.n === 's' && (plain(w) || w === 'read') && !FINITE(w) && (c.live || !NOUNISH.has(w)) || c.n === 's' && w === 'do') return put(s, c, 1, `will ${w}`, 'fut', 'when next'); if (w === 'not' && kind(n, '1')) return put(s, c, 2, `will not ${n}`, 'fut', 'when next');
      }
      // now, Look!
      if ((T.now || looking) && !T.past && !T.next && !quest && (kind(w, '1') || kind(w, 's')) && (!kind(w, '2') || w === 'read') && ACTION.has(V) && (V !== 'do' || OBJECT(n) && !kind(n, '1')) && !range.some(x => /^(well|only|for|every|daily|always|usually|often|never|sometimes|better|college|office|more|less)$/.test(x))) return put(s, c, 1, `${be(c.n)} ${to(w, 'g')}`, 'now', 'when now');
      // every day, always
      if (T.daily && !T.past && !T.next && !T.now) { if (C.bep.has(w) && !c.pro && !quest && !range.some(x => /^(these|nowadays|this|getting)$/.test(x)) && (kind(n, 'g') && (n !== 'going' || isGoing(s, c.v + 1)) || ADJVERB.has(n) && doing(s, c.v + 1))) return put(s, c, 2, to(n, c.n === 's' ? 's' : '1'), 'habit', 'when daily'); if (C.bep.has(w) && c.pro && !quest && doing(s, c.v + 1) && s[c.v + 2] !== 'by') return put(s, c, 2, to(n, c.n === 's' ? 's' : '1'), 'habit', 'when daily'); }
      // since 2010, since morning; for five years; from morning
      const from = s.indexOf('from', c.v); if (from > 0 && (from === c.z - 2 && /^(morning|childhood|yesterday|(19|20)\d\d)$/.test(s[from + 1]) || from === c.z - 3 && s[from + 1] === 'last' && LASTS.test(s[from + 2])) && (C.bep.has(w) && (kind(n, 'g') || STATEOF.has(n)) || C.hv.has(w) && n === 'been' || /^(live|work|study|teach|know|learn|stay|run|wait|use)$/.test(V) && (kind(w, '1') || kind(w, 's')))) return { i: from, e: from + 1, text: 'since', why: 'for', rule: 'when from' };
      const far = sinceTime(range) || C.bep.has(w) && STATEOF.has(n) && rest.some((x, k) => x === 'for' && NUMBER(rest[k + 1] || '') && C.unit.has(rest[k + 2]) && k + 3 === rest.length), long = rest.some((x, k) => x === 'for' && NUMBER(rest[k + 1] || '') && /^(years|months)$/.test(rest[k + 2] || '') && k + 3 === rest.length);
      if (far || long && (V === 'know' || /^(live|work|study|teach|learn)$/.test(V) && /^(here|there|in|at|english|hindi|odia|maths|science)$/.test(n))) {
        if ((kind(w, '1') || kind(w, 's')) && !kind(w, '2') && !FINITE(w) && !(NOUNISH.has(w) && !c.live && w !== 'rains' && w !== 'rain')) return put(s, c, 1, STATE.has(V) && !/^(work|teach|live)$/.test(V) ? `${has} ${to(w, '3')}` : `${has} been ${to(w, 'g')}`, 'since', 'when since');
        if (C.bew.has(w) && STATEOF.has(n) && far && list.length === 1 && !T.past) return put(s, c, 1, `${has} been`, 'since', 'when since');
        if (C.bep.has(w) && c.live && doing(s, c.v + 1)) return put(s, c, 2, STATE.has(n) && !/^(work|teach|live)$/.test(n) ? `${has} ${to(n, '3')}` : `${has} been ${to(n, 'g')}`, 'since', 'when since');
        if (C.bep.has(w) && n === 'having') return put(s, c, 2, `${has} had`, 'since', 'when since');
        if (C.bep.has(w) && (far || kind(n, 'g') && /^(live|work|study|teach|learn)$/.test(to(n, '1')))) return put(s, c, 1, n === 'not' ? has : `${has} been`, 'since', 'when since');
        if (far && w === 'have' && c.n !== 's' && OBJECT(n) || far && w === 'has' && OBJECT(n)) return put(s, c, 1, `${has} had`, 'since', 'when since');
      }
    }
    const tale = /^(once|once upon a time|long ago|in those days|one day) there (is|are)\b/.test(s.slice(a, z).join(' ')); if ((total.past || tale) && !quest && !s.slice(a, z).some(x => V2only(x) || C.wh.has(x) || x === 'will')) for (let i = a; i < z - 1; i++) if (s[i] === 'there' && /^(is|are)$/.test(s[i + 1])) return { i, e: i + 2, text: `there ${s[i + 1] === 'is' ? 'was' : 'were'}`, why: tale ? 'story' : 'past', rule: 'when there' };
    // When I reached home, my mother was cooking: both parts in the past
    if (!total.often && !total.now && !total.next && !quest && !s.slice(a, z).includes('since')) for (let k = 0; k < list.length; k++) {
      const c = list[k], at = c.i - 1, soon = s[at] === 'as' && s[at - 1] === 'soon', link = at >= a && !t[at].end ? soon ? 'when' : s[at] : ''; if (!/^(when|while|after|before|until|till)$/.test(link) || /^(time|day|days|year|years|moment|month|tell|ask|know)$/.test(s[at - 1] || '')) continue;
      const p = at - (soon ? 2 : 0) <= a || list[k - 1] === undefined ? list[k + 1] : list[k - 1]; if (!p) continue; const x = tenseOf(s, c), y = tenseOf(s, p), bad = x === 'past' && y === 'now' ? p : x === 'now' && y === 'past' ? c : null; if (!bad || s.slice(p.v, p.z).some(m => MIND.has(to(m, '1')))) continue;
      const w = s[bad.v], n = s[bad.v + 1] || ''; if (link === 'after' && bad === p && !EVENT.has(to(w, '1'))) continue; if (C.hv.has(w) && kind(n, '3') && !kind(n, '1')) return put(s, bad, 1, 'had', 'past2', 'when two'); const r = before(s, bad); if (r) return put(s, bad, r[0], r[1], 'past2', 'when two');
    }
    // questions: Do you go yesterday?
    if (!ask || ask.v >= z) continue; const T = timeOf(s, ask.e, z), { q, h, v } = ask, sub = s.slice(q + 1, v).join(' '), y = s[v] || '', hit = (e, text, why) => ({ i: q, e, text, why, rule: 'when ask' }), only = list.length === 0 && !s.slice(ask.e, z).some((m, k) => STOPS.has(m) || V2only(m) && k > 0), helper = ask.n === 'p' ? 'were' : 'was';
    if (T.past && !T.daily && only) { if (h === 'do' || h === 'does') return VERB[y] ? hit(v + 1, `did ${sub} ${to(y, '1')}`, 'past') : hit(v, `did ${sub}`, 'past'); if (C.hv.has(h) && kind(y, '3')) return hit(v + 1, y === 'been' ? `${helper} ${sub}` : `did ${sub} ${to(y, '1')}`, 'past'); if (C.bep.has(h)) return doing(s, v) && !(NOUNISH.has(y) && !ask.live) ? hit(v + 1, `did ${sub} ${y}`, 'past') : isGoing(s, v) ? hit(v + 1, `did ${sub} go`, 'past') : hit(v, `${helper} ${sub}`, 'past'); if (h === 'can') return hit(v, `could ${sub}`, 'past'); }
    if (T.next && !T.past && h === 'did' && kind(y, '1')) return hit(v, `will ${sub}`, 'fut');
    if (T.daily && !T.past && !T.next && C.bep.has(h) && (doing(s, v) || kind(y, 'g') && (y !== 'going' || isGoing(s, v)))) return hit(v + 1, `${ask.n === 's' ? 'does' : 'do'} ${sub} ${to(y, '1')}`, doing(s, v) ? 'askdo' : 'habit');
  }
  return null;
}
// One or many: my father goes, the boys go
function whoHit(t) {
  const s = t.map(x => x.w);
  // a verb further on: then the word before it may be a noun or only describe the subject ("The boys playing there are my friends")
  const verbish = (i, z) => { for (let j = i; j < z; j++) { const x = s[j], b = s[j - 1] || ''; if (FINITE(x) || V2only(x) || kind(x, 's') && !NOUNISH.has(to(x, '1')) && !NOUN[x] || !VERB[x] && !NOUN[x] && /[a-z]{3}ed$/.test(x) && !DET.has(b) || !VERB[x] && !NOUN[x] && /[a-z]{2}[^s]s$/.test(x) && !DET.has(b) && !ADJ.has(b) && !C.prep.has(b) && !C.num.has(b) && !C.unit.has(x) && !/^(in|on|at|for|to|from|and|or|by|sometimes|always|every|these|those|some|many|us|this|news|maths|as)$/.test(b + ' ' + x) && !/^(sometimes|always|this|us|news|maths|as|its|his|lots|towards|besides|perhaps|does)$/.test(x) && (/^[A-Z]/.test(t[j - 1]?.raw || '') || NOUN[b]) || !VERB[x] && !NOUN[x] && b === 'a' && t[j - 1].raw === 'A' && /[a-z]{3}s$/.test(x)) return true; } return false; };
  for (const [a, z] of sentences(t)) {
    const quest = /\?/.test(t[z - 1].end), { ask, list } = partsOf(t, s, a, z), dream = s.slice(a, z).some(w => /^(if|wish|though|suppose)$/.test(w));
    for (const c of list) {
      if (c.n === '?') continue; const w = s[c.v], n = t[c.v].end ? '' : s[c.v + 1] || '', many = c.n === 'p', one = c.n === 's', T = timeOf(s, c.a, c.z), hard = (o, why, k = 1) => put(s, c, k, o, c.two && many ? 'two' : why, 'who'), noun = NOUNISH.has(w) || NOUNISH.has(to(w, '1')), later = verbish(c.v + 1, c.z), sure = !noun || !later && n !== 'of' && (c.live ? true : DET.has(n) || C.prep.has(n) || /^(in|on|at|to|into|from|every|always|daily|again|up|down|out|there|here|early|late|well|slowly|fast|after|for)$/.test(n));
      if (c.bare) return put(s, c, 0, be(c.n), 'need', 'who');
      if (w === 'not' && VERB[n] && !kind(n, 'g') && c.b !== 'that') return kind(n, '1') || !kind(n, '3') ? hard(`${one ? 'does' : 'do'} not ${to(n, '1')}`, 'no', 2) : hard(`${one ? 'has' : 'have'} not ${n}`, 'v3', 2);
      if (many && (w === 'is' || w === 'am')) return hard('are', 'num'); if (many && w === 'was') return hard('were', 'num'); if (one && w === 'am') return hard('is', 'num'); if (one && (w === 'are' || w === 'were' && !dream && c.b !== 'as')) return hard(w === 'are' ? 'is' : 'was', 'num');
      if (many && w === 'has') return hard('have', 'num'); if (one && w === 'have' && !quest) return hard('has', 'num'); if (many && /^does(n't)?$/.test(w)) return hard(w.replace('does', 'do'), 'num'); if (one && /^do(n't)?$/.test(w)) return hard(w.replace('do', 'does'), 'num');
      if (C.have.has(w)) { const g = c.v + (n === 'not' ? 2 : 1), y = s[g] || '', f = s[g + 1] || ''; if (kind(y, '1') && !kind(y, '3') && doing(s, g) && !FINITE(y) && y !== 'do' && (!NOUNISH.has(y) || OBJECT(f) || y === 'sleep' && f)) return put(s, c, g - c.v + 1, `${s.slice(c.v, g).join(' ')} ${to(y, '3')}`, 'v3', 'who'); continue; }
      if (w === 'will' && n === 'be' && doing(s, c.v + 2) && s[c.v + 3] !== 'by' && (!NOUNISH.has(s[c.v + 2]) || OBJECT(s[c.v + 3] || '') || /^(in|at|to|on|with|for)$/.test(s[c.v + 3] || ''))) return put(s, c, 3, `will ${s[c.v + 2]}`, 'willbe', 'who');
      if (w === 'will' && /^(if|unless|until|before|after)$/.test(c.b) && s.slice(a, z).filter(x => x === 'will').length > 1) { const g = c.v + (n === 'not' ? 2 : 1); if (kind(s[g] || '', '1')) return put(s, c, g - c.v + 1, n === 'not' ? `${one ? 'does' : 'do'} not ${s[g]}` : to(s[g], one ? 's' : '1'), 'ifw', 'who'); }
      if (w === 'born') return hard(`${one || c.n === 'i' ? 'was' : 'were'} born`, 'born'); if (w === 'no') return hard(`${one ? 'does' : 'do'} not ${n}`, 'no', 2);
      if (FINITE(w) && !C.be.has(w)) continue;
      // I have finished my work; the letter was written by Ravi
      if (C.bep.has(w) && c.live && HAVE3.has(to(n, '1')) && (kind(n, '3') || kind(n, '2')) && !kind(n, '1') && (DET.has(s[c.v + 2]) || C.food.has(s[c.v + 2]))) return put(s, c, 2, `${one ? 'has' : 'have'} ${to(n, '3')}`, 'have3', 'who');
      if (!c.pro && kind(w, '3') && !kind(w, '1') && PASSIVE.has(to(w, '1')) && (n === 'by' && (DET.has(s[c.v + 2]) || C.obj.has(s[c.v + 2]) || NAMES.has(s[c.v + 2]) || /^[A-Z]/.test(t[c.v + 2]?.raw || '')) || !c.live && /^(build|make|write|print)$/.test(to(w, '1')) && n === 'in' && /^\d{4}$/.test(s[c.v + 2] || '')) && !verbish(c.v + 1, z)) return hard(`${many ? 'were' : 'was'} ${w}`, 'pas');
      if (V3only(w) && n !== 'by' && !/^(a|an|the)$/.test(s[c.i]) && !verbish(c.v + 1, z)) return hard(`${one ? 'has' : 'have'} ${w}`, 'v3');
      if (c.b === 'that' && /(^| )(suggest|recommend|demand|insist|request|propos|order|advis|importan|necessary|essential|better|wish)/.test(s.slice(a, c.i).join(' '))) continue;
      if (one && plain(w) && sure && !T.past && !(w === 'need' && n === 'not')) return hard(to(w, 's'), 's1'); if ((many || c.n === 'i') && kind(w, 's') && !FINITE(w) && (!noun || c.live) && !(c.b === 'that' && !c.pro && !DET.has(s[c.i]))) return hard(to(w, '1'), 'nop');
      if (kind(w, 'g') && !/^(and|while|when)$/.test(c.b) && (!c.pro || c.pro === 'it' && c.first) && !c.far && !verbish(c.v + 1, z)) return hard(`${be(c.n)} ${w}`, 'need');
      if (C.be.has(w)) { const k = c.v + (n === 'not' ? 2 : 1), y = s[k] || '', f = t[k]?.end ? '' : s[k + 1] || '';
        if (/^(want|know|need|have|understand|believe|belong)$/.test(y) || y === 'like' && (C.food.has(f) || C.drinks.has(f) || C.game.has(f))) { if (C.bep.has(w)) return put(s, c, k - c.v + 1, n === 'not' ? `${one ? 'does' : 'do'} not ${y}` : one ? to(y, 's') : y, 'be0', 'who'); }
        else if (doing(s, k) && !/^(like|love|thank|want|need|become|come)$/.test(y) && f !== 'by' && (c.live || y === 'rain' || n === 'not' && /^(work|come|start|run|ring|reach|arrive|move|stop)$/.test(y) && (!f || /^(now|today|here|there|properly|well|yet|since|from|on|in|at|because|and|but|so)$/.test(f))) && !(NOUNISH.has(y) && /^(and|or)$/.test(f))) return put(s, c, k - c.v + 1, `${w} ${n === 'not' ? 'not ' : ''}${to(y, 'g')}`, 'ing', 'who'); }
    }
    // the second verb after "and": He came and ate, he goes and plays
    for (const c of list) {
      const w = s[c.v], T = timeOf(s, c.a, c.z); if (FINITE(w) || w === 'not' || c.bare || /^(wanted|decided|tried|planned|hoped|needed|helped|let|made|wants|needs|tries|plans|hopes|helps|lets|makes)$/.test(w)) continue;
      for (let m = c.v + 1; m < c.z - 1; m++) {
        if (s[m] !== 'and') continue; let k = m + 1; if (s[k] === 'then') k++; const x = s[k], f = t[k].end ? '' : s[k + 1] || '', mid = s.slice(c.v + 1, m).some((u, j, l) => kind(u, '1') && !(DET.has(l[j - 1] || '') || ADJ.has(l[j - 1] || '')) || l[j - 1] === 'to' && !DET.has(u) && !NOUN[u] && !C.place.has(u) && !C.obj.has(u) && !/^[A-Z]/.test(t[c.v + 1 + j].raw));
        if (!VERB[x] || FINITE(x) && x !== 'do' || mid || NOUNISH.has(to(x, '1')) && !(OBJECT(f) || NOUN[f] === 'p' || !f && /^(home|here|there|back|early|late|up|down)$/.test(s[m - 1]))) break;
        const fix = (V2only(w) || T.past && kind(w, '2')) && !kind(x, '2') && (kind(x, '1') || kind(x, 's')) ? to(x, '2') : kind(w, 's') && (plain(x) || x === 'read') ? to(x, 's') : plain(w) && c.n !== 's' && !T.past && kind(x, 's') ? to(x, '1') : ''; if (fix) return { i: m, e: k + 1, text: `${s.slice(m, k).join(' ')} ${fix}`, why: 'and', rule: 'who and' }; break;
      }
    }
    // questions: Is your friends coming? Where your father lives?
    if (ask) { const { q, h, v } = ask, sub = s.slice(q + 1, v).join(' '), y = ask.v < z ? s[v] || '' : '', one = ask.n === 's', hit = (e, text, why) => ({ i: q, e, text, why, rule: 'who ask' });
      if (!ask.pro && ask.n !== '?') { const o = one ? { are: 'is', were: 'was', have: 'has', do: 'does' }[h] : { is: 'are', was: 'were', has: 'have', does: 'do' }[h]; if (o && !(h === 'were' && dream)) return hit(ask.e, `${o} ${s.slice(q + 1, ask.e).join(' ')}`, ask.two ? 'two' : 'num'); }
      if (/^(do|does|did)(n't)?$/.test(h) && VERB[y] && !FINITE(y)) { if (kind(y, 'g')) return h === 'did' ? hit(v + 1, `did ${sub} ${to(y, '1')}`, 'did') : hit(v, `${be(ask.pro === 'you' ? 'p' : ask.n)} ${sub}`, 'be0x'); if (!kind(y, '1')) return hit(v + 1, `${h} ${sub} ${to(y, '1')}`, h[2] === 'd' ? 'did' : 'do'); }
      if (C.have.has(h) && kind(y, '1') && !kind(y, '3') && !(NOUNISH.has(y) && !OBJECT(s[v + 1] || ''))) return hit(v + 1, `${h} ${sub} ${to(y, '3')}`, 'v3'); if (C.hv.has(h) && V2only(y) && !kind(y, '3')) return hit(v + 1, `${h} ${sub} ${to(y, '3')}`, 'v3');
      if (C.be.has(h) && !ask.pro && ask.live && doing(s, v) && s[v + 1] !== 'by' && !/^(like|love|become|come)$/.test(y)) return STATE.has(y) && !/^(live|work|teach)$/.test(y) || y === 'do' && s[a] === 'what' && C.bep.has(h) && t[v].end ? hit(v + 1, `${h === 'was' || h === 'were' ? 'did' : one ? 'does' : 'do'} ${sub} ${y}`, 'askdo') : hit(v + 1, `${h} ${sub} ${to(y, 'g')}`, 'ing');
      if (C.mod.has(h) && VERB[y] && !kind(y, '1') && !FINITE(y)) return hit(v + 1, `${h} ${sub} ${to(y, '1')}`, 'modal'); continue; }
    // Who want tea?
    if (s[a] === 'who' && !t[a].end && plain(s[a + 1] || '') && !FINITE(s[a + 1]) && (quest || z - a < 5)) return { i: a, e: a + 2, text: `who ${to(s[a + 1], timeOf(s, a, z).past ? '2' : 's')}`, why: timeOf(s, a, z).past ? 'past' : 'who1', rule: 'who who' };
    if (!quest) continue; const end = s.slice(z - 2, z).join(' ');
    const c = list[0]; if (!c || list.length > 1 || c.n === '?' || c.asked || c.b === 'if' || c.bare || s.slice(c.v, z).some(x => C.wh.has(x)) || /^(?:do|does|did|is|are|was|were|has|have|can|will)(?: not|n't)? (?:i|you|he|she|it|we|they)$|^not (?:i|you|he|she|it|we|they)$|^(?:right|ok)$/.test(end) || t.slice(a, z - 1).some(y => /[,;:]/.test(y.end))) continue;
    const w = s[c.v], sub = s.slice(c.i, c.v).join(' '), lead = s.slice(a, c.i).join(' '), wh = /^(what|where|why|how|when|which \w+|what \w+|how (many|much) \w+|whose \w+)$/.test(lead); if (lead && !wh) continue;
    const turn = C.be.has(w) || C.mod.has(w) && !/n't$/.test(w) || C.hv.has(w) && kind(s[c.v + 1] || '', '3') ? `${w} ${sub}` : VERB[w] && !kind(w, 'g') && !(kind(w, '3') && !kind(w, '2')) ? `${V2only(w) ? 'did' : c.n === 's' ? 'does' : 'do'} ${sub} ${to(w, '1')}` : kind(w, 'g') ? `${be(c.n)} ${sub} ${w}` : ''; if (turn && !(C.have.has(w) && turn === `${w} ${sub}` && !kind(s[c.v + 1] || '', '3'))) return { i: c.i, e: c.v + 1, text: turn, why: C.be.has(w) || C.mod.has(w) || kind(w, 'g') ? 'ask' : 'askdo', rule: 'who ask' };
  }
  return null;
}
// Words in the order of Odia: You where are going? I yesterday went. My father market goes.
const WHERE = set('school college office market hospital temple home village bank station shop puri cuttack bhubaneswar konark rourkela sambalpur berhampur balasore bhadrak jajpur keonjhar jamshedpur kolkata delhi mumbai chennai hyderabad bangalore');
function orderHit(t) {
  const s = t.map(x => x.w), WH = /^(what|where|when|why|how|who)$/;
  for (const [a, z] of sentences(t)) {
    const quest = /\?/.test(t[z - 1].end), m = LEADS.exec(s.slice(a, z).join(' ') + ' '), first = a + (m ? m[0].trim().split(' ').length : 0), x = who(t, s, first, z, a); if (!x || x.e >= z || t[x.e - 1].end) continue;
    const sub = s.slice(first, x.e).join(' '), w = s[x.e], n = t[x.e].end ? '' : s[x.e + 1] || '', verb = y => FINITE(y) || !!VERB[y];
    if (quest && first === a) {
      // where + is he going, where + does he live
      const turn = (wh, v) => { const y = s[v]; return C.be.has(y) || C.mod.has(y) || C.dos.has(y) || C.did.has(y) || C.hv.has(y) && kind(s[v + 1] || '', '3') ? `${wh} ${y} ${sub}` : kind(y, 'g') ? `${wh} ${be(x.pro === 'i' ? 'i' : x.n)} ${sub} ${y}` : VERB[y] && !V3only(y) ? `${wh} ${V2only(y) ? 'did' : x.n === 's' ? 'does' : 'do'} ${sub} ${to(y, '1')}` : ''; }, last = s[z - 1];
      if (WH.test(w) && n && verb(n)) { const r = turn(w, x.e + 1); if (r) return { i: a, e: x.e + 2, text: r, why: 'whfirst', rule: 'order ask' }; }
      if (WH.test(last) && z - 1 > x.e && verb(w) && !C.prep.has(s[z - 2]) && !s.slice(a, z - 1).some(y => WH.test(y)) && !t.slice(a, z - 1).some(y => y.end)) { const r = turn(last, x.e); if (r) return { i: a, e: z, text: [r, ...s.slice(x.e + 1, z - 1)].join(' '), why: 'whfirst', rule: 'order ask' }; }
      continue;
    }
    if (/^(yesterday|tomorrow|today)$/.test(w) && n && (verb(n) || n === 'not') && !STOPS.has(s[a])) return { i: first, e: x.e + 1, text: `${w} ${sub}`, why: 'timep', rule: 'order time' };
    // to school goes, market go
    let k = x.e; if (s[k] === 'to') k++; if (s[k] === 'the') k++; const p = s[k], g = k + 1 < z && !t[k].end ? k + (C.be.has(s[k + 1]) ? 2 : 1) : 0;
    if (x.live && WHERE.has(p) && g && /^(go|goes|went|going|come|comes|came|coming)$/.test(s[g] || '') && (g === z - 1 || t[g].end || /^(every|daily|yesterday|today|tomorrow|now|by|with|at|in|on)$/.test(s[g + 1]))) return { i: first, e: g + 1, text: `${sub} ${s.slice(k + 1, g + 1).join(' ')} ${p === 'home' ? '' : /^(market|hospital|temple|village|bank|station|shop)$/.test(p) ? 'to the ' : 'to '}${p}`, why: 'order', rule: 'order place' };
    if (x.live && !x.pro && (C.food.has(w) || C.game.has(w) || C.drinks.has(w)) && VERB[n] && !FINITE(n) && !kind(n, 'g') && (x.e + 1 === z - 1 || t[x.e + 1].end || /^(every|daily|yesterday|today|well|in|at|with)$/.test(s[x.e + 2]))) return { i: first, e: x.e + 2, text: `${sub} ${n} ${w}`, why: 'order', rule: 'order food' };
  }
  return null;
}
