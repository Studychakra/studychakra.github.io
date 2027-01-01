// Around the small translation model: what goes in (Hindi) is put in words that the model knows well, and what comes out (English) is tidied up.
// No page and no network here, so that it can be tested with Node.

// The writing tells the language: 'or', 'hi', 'en' or '' when there is nothing to read
export function which(text) {
  const n = re => (text.match(re) || []).length, hi = n(/[\u0900-\u0963\u0966-\u097f]/g), or = n(/[\u0b00-\u0b7f]/g), en = n(/[a-z]/gi);
  return !hi && !or && !en ? '' : or >= hi && or * 2 >= en && or ? 'or' : hi * 2 >= en && hi ? 'hi' : 'en';
}
// "I am fine how are you" without a stop between the two is two sentences
export const sentences = t => t.replace(/\u0b64|\u0965/g, '।').replace(/\s+/g, ' ').replace(/ (हूँ|हूं|है|हैं),? (?:और )?(आप|तुम|तू) (कैसे|कैसी|कैसा|क्या|कहाँ|कब|क्यों)(?= )/g, ' $1। $2 $3').match(/[^।.!?]+(?:\.(?=\d)[^।.!?]+)*[।.!?]*/g)?.map(s => s.trim()).filter(s => /[\p{L}\p{N}]/u.test(s)) || [];

// ---------- Hindi ----------
const L = '\u0900-\u0963\u0966-\u097f', word = (s, f = 'g') => new RegExp(`(?<![${L}])(?:${s})(?![${L}])`, f);
const ONES = 'शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चौवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे'.split(' ');
const VALUE = { पांच: 5, छः: 6, छ: 6, छे: 6, पन्द्रह: 15, डेढ़: 1.5, ढाई: 2.5 }; ONES.forEach((w, i) => { VALUE[w] = i; });
// "छह सौ रुपये" becomes "600 रुपये": the model copies digits, but it loses long numbers in words
function digits(t) {
  const out = []; let run = [], big = false; const flush = () => {
    if (big) { let all = 0, now = 0, half = 0; for (const w of run) { if (w === 'साढ़े') half = .5; else if (w === 'सौ') { now = (now || 1) * 100; } else if (/^हज़?ार$/.test(w)) { all += (now || 1) * 1000; now = 0; } else { now += VALUE[w] + half; half = 0; } } out.push(String(Math.round(all + now))); } else out.push(...run);
    run = []; big = false;
  };
  for (const w of t.split(' ')) { const hundred = /^(सौ|हज़?ार)$/.test(w); if (w in VALUE || w === 'साढ़े' || hundred) { run.push(w); big ||= hundred; } else { flush(); out.push(w); } } flush(); return out.join(' ');
}
// Words that the model takes for something else, and words that it knows. The English of the second kind is changed back afterwards: [word, [stand-in, its English] ..., right English]
const MEN = ['डॉक्टर:doctor', 'किसान:farmer', 'वकील:lawyer'], RIDE = ['ट्रेन:train', 'टैक्सी:taxi'];
const STAND = [['भतीजा|भतीजे|भांजा|भांजे|भानजा|भानजे', MEN, 'nephew'], ['भतीजी|भांजी|भानजी', ['नर्स:nurse', 'रानी:queen'], 'niece'], ['दामाद', MEN, 'son-in-law'], ['पुरी', ['मुंबई:Mumbai', 'दिल्ली:Delhi'], 'Puri'],
  ['आम(?! (?:लोग|आदमी|जनता|बात|तौर|नागरिक|चुनाव|सहमति|सभा|राय|इंसान|जीवन|भाषा|बजट))', ['सेब:apple', 'अमरूद:guava'], 'mango'],
  ['बस(?= (?:से|में|पर|का|की|के|को|नहीं|छूट|आ|आई|आएगी|आती|चल|चली|चलती|निकल|निकलती|निकली|निकलेगी|रुक|रुकी|रुकती|कब|कहाँ|कितने|लेट|भरी|खाली|पकड़|पकड़नी|पकड़ने|ड्राइवर|वाला|वाले|सुबह|शाम|रात|है|हैं|थी|चला|चलाता|चलाते|जा|जाएगी|जाती|पहुँच|पहुँची|पहुँचेगी|और|\\S+ बजे))', RIDE, 'bus'], ['(यह|वह|मेरी|हमारी|तुम्हारी|आपकी|पहली|आखिरी|दूसरी|अगली|स्कूल|कॉलेज|सरकारी|सी|इस|उस|एक) बस(?! (?:स्टैंड|स्टॉप|अड्ड))', RIDE, 'bus', '$1 ']];
// From the Odia bridge these two are always the mango and the bus
const SURE = [['आम', STAND[4][1], 'mango'], ['बस(?! (?:स्टैंड|स्टॉप|अड्ड))', RIDE, 'bus']];
const SAME = [['मामा|मौसा|फूफा', 'चाचा'], ['मामी|बुआ', 'चाची'], ['नानी', 'दादी'], ['नाना', 'दादाजी'], ['दीदी', 'बहन'], ['(मेरा|मेरे) मन (?:बहुत )?(?:उदास|दुखी) है', 'मैं उदास हूँ'], ['(मेरी|हमारी) ([' + L + ']+) छूट गई(?: है)?', (_, w, x) => `${w === 'मेरी' ? 'मैं' : 'हम'} ${x} नहीं पकड़ ${w === 'मेरी' ? 'पाया' : 'पाए'}`], ['शादी है', 'शादी हो रही है'], ['(परीक्षा में |)पास (हो|कर)', 'परीक्षा में उत्तीर्ण $2'], ['नींद आ रही', 'नींद लग रही']];
const FIXED = Object.entries({ "It's all right.": 'कोई बात नहीं|कोई बात नहीं है', 'How are you?': 'क्या हाल है|क्या हाल चाल है|कैसे हो|कैसे हैं|कैसी हो|आप कैसे हैं|तुम कैसे हो', 'Thank you.': 'धन्यवाद|शुक्रिया', 'Thank you very much.': 'बहुत धन्यवाद|बहुत बहुत धन्यवाद|बहुत शुक्रिया', 'You are welcome.': 'स्वागत है|आपका स्वागत है|स्वागत', 'Please forgive me.': 'मुझे माफ कर दो|मुझे माफ कर दीजिए|मुझे माफ कीजिए|कृपया मुझे माफ कीजिए|मुझे माफ करो', 'I am sorry.': 'माफ कीजिए|माफ करना|माफ करो', 'Good night.': 'शुभ रात्रि', 'Good morning.': 'सुप्रभात', 'Good evening.': 'शुभ संध्या', 'Goodbye.': 'अलविदा', 'See you again.': 'फिर मिलेंगे|हम फिर मिलेंगे', 'See you tomorrow.': 'कल मिलेंगे|हम कल मिलेंगे|कल मिलते हैं', 'Yes.': 'हाँ|जी हाँ|जी', 'No.': 'नहीं|जी नहीं', 'All right.': 'ठीक है|ठीक', 'OK.': 'अच्छा', 'Very good.': 'बहुत अच्छा|बहुत अच्छा है|बहुत बढ़िया', 'Hello.': 'नमस्ते|नमस्कार|प्रणाम', 'Happy birthday!': 'जन्मदिन मुबारक|जन्मदिन मुबारक हो|जन्मदिन की शुभकामनाएँ', "I don't know.": 'पता नहीं|मुझे नहीं पता|मुझे पता नहीं|मुझे नहीं मालूम|मालूम नहीं', "Let's go.": 'चलो|चलिए|चलो चलते हैं|चलो चलें', 'Excuse me.': 'सुनिए|सुनो', 'What happened?': 'क्या हुआ|क्या हो गया', "That's enough.": 'बस करो|बस कीजिए|बस', 'Nothing.': 'कुछ नहीं', 'What is the time?': 'कितने बजे हैं|समय क्या है|समय क्या हुआ है|कितना समय हुआ है|कितने बज रहे हैं' }).reduce((m, [en, l]) => { l.split('|').forEach(h => m.set(h, en)); return m; }, new Map());

// One Hindi sentence: { text: what the model gets, back: what must be changed back } or { en: the whole answer }
export function prepare(s, odia) {
  let t = s.normalize('NFC').replace(/[“”"]/g, '').replace(/पांच/g, 'पाँच').replace(/फ़(?=िल|ोन)/g, 'फ').replace(/\s+/g, ' ').trim(); const bare = t.replace(/[।.!?,]+$/, '').trim(), back = []; if (FIXED.has(bare)) return { en: FIXED.get(bare) };
  t = digits(t.replace(/([।.!?]+)$/, ' $1')).replace(/ ([।.!?]+)$/, '$1');
  for (const [a, b] of SAME) t = t.replace(word(a), b);
  for (const [a, list, en, keep = ''] of odia ? [...STAND.slice(0, 4), ...SURE] : STAND) { if (!word(a).test(t)) continue; const [hi, e] = (list.find(x => !t.includes(x.split(':')[0])) || list[0]).split(':'); t = t.replace(word(a), keep + hi); if (!back.some(x => x[0] === e)) back.push([e, en]); }
  if (/(की|तुम्हारी|आपकी|मेरी|उसकी) (बहुत )?याद (आ|सता)/.test(t)) back.push(['remember', 'miss']);
  // Many leave out the question mark. "I do not know where he is" is no question.
  const ask = /^क्या /.test(t) || word('कब|कहाँ|कौन|कैसे|कैसा|कैसी|क्यों|कितना|कितने|कितनी|किसने|किसका|किसकी|किसके|किसे|किसको|क्या', '').test(t) && !word('पता|मालूम|मालूम|जानता|जानती|जानते|जानना|समझ|बताओ|बताइए|बताना|बता|पूछा|पूछो|पूछ|सोच|याद|कि|जो|जब|चाहे', '').test(t);
  return { text: /[।.!?]$/.test(t) ? ask ? t.replace(/[।.]$/, '?') : t : t + (ask ? '?' : '।'), back, asked: ask };
}

// ---------- English ----------
const many = w => w === 'son-in-law' ? 'sons-in-law' : w === 'mango' ? 'mangoes' : /s$/.test(w) ? `${w}es` : /[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ies` : `${w}s`, big = s => s[0].toUpperCase() + s.slice(1);
export function polish(en, back = [], asked = false) {
  let t = ` ${en.trim()} `.replace(/’/g, "'");
  t = t.replace(/\b(do|does|did|ca|wo|is|are|was|were|have|has|had|could|should|would|must|need)nt\b/gi, "$1n't").replace(/\b(I)(m|ve|ll)\b/g, "$1'$2").replace(/\b(he|she|there|that|what|who|where|how|let)s (?=[a-z])/gi, "$1's ").replace(/\b(they|you|we)(re|ve|ll) (?=[a-z])/gi, (m, a, b) => /^(were|well)$/i.test(a + b) ? m : `${a}'${b} `)
    .replace(/\bits (?=(?:very|a|an|the|not|so|too|my|your|been|going|raining|time|hot|cold|okay|ok|good|bad|nice|great|better|hard|easy|all|just|now|only|really|quite|difficult|important|possible|impossible|true|late|early|here|there|mine|yours|our|their|his|her|[a-z]+ing)\b)/gi, m => m[0] === 'I' ? "It's " : "it's ");
  t = t.replace(/\bRs\.? ?(\d[\d,]*(?:\.\d+)?)( lakh| crore)?\b/g, '$1$2 rupees').replace(/\bit is priced at\b/gi, m => m[0] === 'I' ? 'It costs' : 'it costs').replace(/\blong (boys?|girls?|m[ae]n|wom[ae]n|persons?|people|child|children)\b/gi, 'tall $1').replace(/\b(boy|girl|man|woman|brother|sister|father|mother|he|she) is (very |so |too )?long\b/gi, '$1 is $2tall').replace(/\bI('ve| have) lost\.(?=\s*$)/, 'I am lost.')
    .replace(/\b(eat|eats|ate|eaten|eating|have eaten) ((?:the|your|my|his|her|our|their|some|any|a|this|these|one|two) )?((?:\w+ )?(?:medicines?|medication|pills?|tablets?|drugs?))\b/gi, (m, v, d = '', w) => { const x = { eat: 'take', eats: 'takes', ate: 'took', eaten: 'taken', eating: 'taking' }[v.toLowerCase()] || v; return `${v[0] === v[0].toUpperCase() ? big(x) : x} ${d}${w}`; }).replace(/\b(go|goes|going|went|gone) (?:to|for) (?:a |the )?picnic\b/gi, '$1 on a picnic');
  for (const [a, b] of back) {
    const A = a[0].toUpperCase() + a.slice(1), B = big(b); if (/^[aeiou]/i.test(a) !== /^[aeiou]/i.test(b)) t = t.replace(new RegExp(`\\b(a|an) (${a})\\b`, 'gi'), (_, x, y) => `${x[0]}${/^[aeiou]/i.test(b) ? 'n' : ''} ${y}`);
    t = t.replace(new RegExp(`\\b${many(a)}\\b`, 'g'), many(b)).replace(new RegExp(`\\b${many(A)}\\b`, 'g'), big(many(b))).replace(new RegExp(`\\b${a}(ed)?\\b`, 'g'), (_, e) => b + (e || '')).replace(new RegExp(`\\b${A}\\b`, 'g'), B);
  }
  t = t.replace(/\bi\b(?!\.)/g, 'I').replace(/\s+/g, ' ').trim(); if (!t) return t; t = big(t); if (!/[.!?…]["']?$/.test(t)) t += asked ? '?' : '.'; else if (asked && /\.$/.test(t) && /^(who|what|when|where|why|how|which|do|does|did|is|are|am|was|were|will|can|could|should|would|have|has|may)\b/i.test(t)) t = t.replace(/\.$/, '?'); return t;
}
// Odia has one word for he and she, and Hindi often has too: the other one
const TO = { he: 'she', she: 'he', him: 'her', his: 'her', hers: 'his', himself: 'herself', herself: 'himself', "he's": "she's", "she's": "he's" };
export const gendered = t => /\b(he|she|him|her|his|hers|himself|herself)\b/i.test(t);
export const other = t => t.replace(/\b(he|she|him|his|hers|himself|herself|her)\b('s)?/gi, (m, w, s = '', at, all) => {
  const l = w.toLowerCase(), next = all.slice(at + m.length), r = l === 'her' ? /^ (?!(?:to|and|or|but|in|on|at|for|with|from|by|about|very|so|now|today|tomorrow|yesterday|again|because|if|when|that|as|too|a|an|the|not|is|was|will|well|there|here|some|what|how|why|where|who|he|she|it|they|we|you|I)\b)[a-z]/i.test(next) ? 'his' : 'him' : TO[l]; return (w[0] === w[0].toUpperCase() ? big(r) : r) + s;
});

// ---------- Indian, British, American ----------
// [British and Indian, American] and, where India has its own word, a third one
export const WORDS = [['colour', 'color'], ['colours', 'colors'], ['favourite', 'favorite'], ['neighbour', 'neighbor'], ['neighbours', 'neighbors'], ['honour', 'honor'], ['labour', 'labor'], ['behaviour', 'behavior'], ['centre', 'center'], ['theatre', 'theater'], ['metre', 'meter'], ['metres', 'meters'], ['kilometre', 'kilometer'], ['kilometres', 'kilometers'], ['litre', 'liter'], ['litres', 'liters'], ['travelling', 'traveling'], ['travelled', 'traveled'], ['cancelled', 'canceled'], ['grey', 'gray'], ['tyre', 'tire'], ['cheque', 'check'], ['programme', 'program'], ['practise', 'practice'], ['organise', 'organize'], ['realise', 'realize'], ['apologise', 'apologize'], ['recognise', 'recognize'], ['film', 'movie', 'movie'], ['films', 'movies', 'movies'], ['shop', 'store'], ['shops', 'stores'], ['holiday', 'vacation'], ['holidays', 'vacation'], ['flat', 'apartment'], ['lift', 'elevator'], ['autumn', 'fall'], ['biscuit', 'cookie'], ['biscuits', 'cookies'], ['trousers', 'pants', 'pants'], ['mobile', 'cell phone'], ['petrol', 'gas'], ['rubbish', 'garbage', 'garbage'], ['pavement', 'sidewalk', 'footpath'], ['football', 'soccer'], ['maths', 'math'], ['lorry', 'truck', 'truck'], ['queue', 'line'], ['mum', 'mom', 'mummy'], ['aeroplane', 'airplane'], ['timetable', 'schedule'], ['jewellery', 'jewelry']];
const only = new Set(['check', 'line', 'fall', 'gas', 'pants', 'practice', 'program', 'schedule', 'vacation', 'flat', 'meter', 'holiday', 'holidays', 'mobile', 'football', 'centre ', 'shop', 'shops', 'films', 'film', 'lift']);   // words with another meaning are only changed in one direction
// The same sentence as one says it in India, Britain or America ('in', 'gb', 'us')
export const spoken = (t, how) => t.replace(/[A-Za-z]+/g, w => {
  const l = w.toLowerCase(), x = WORDS.find(r => r.includes(l)); if (!x || l === 'lift' || l === 'flat' || l === 'mobile' || l === 'football' || l === 'practise' || how !== 'us' && only.has(l) && l !== 'film' && l !== 'films') return w; const r = how === 'us' ? x[1] : how === 'in' && x[2] ? x[2] : x[0]; return w[0] === w[0].toUpperCase() ? big(r) : r;
});
