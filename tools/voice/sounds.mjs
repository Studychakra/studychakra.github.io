// Turns English texts into the sound signs of the voice model Kokoro, in three kinds of English.
//   node tools/voice/sounds.mjs list.json sounds.json path/to/misaki-js      (npm package misaki-js, Apache-2.0)
// list.json: { pack: [text, ...] }     sounds.json: { text: [Indian, British, American] }
import fs from 'fs';
import { pathToFileURL } from 'url';

const [, , from, to, lib] = process.argv, M = await import(pathToFileURL(`${lib}/src/node.js`)), make = M.fromDir(`${lib}/data/`), us = await make('us'), gb = await make('gb');

// Words that the dictionary does not know well, mostly names from India: [Indian, British, American]
const OWN = {
  Cuttack: ['kˈəʈək', 'kˈʌtək', 'kˈʌTək'], Ravi: ['ɾˈəʋiː', 'ɹˈʌvi', 'ɹˈʌvi'], Sita: ['sˈiːtaː', 'sˈiːtɑː', 'sˈitɑ'], Puri: ['pˈʊɾiː', 'pˈʊɹi', 'pˈʊɹi'], Odisha: ['oːɽˈɪʃaː', 'Qdˈɪʃə', 'Odˈɪʃə'], Odia: ['oːɽˈɪjaː', 'Qdˈiːə', 'Odˈiə'],
  Bhubaneswar: ['bʰˌʊbəneːʃʋˈəɾ', 'bˌuːbənˈAʃwə', 'bˌubənˈAʃwəɹ'], Aadhaar: ['ˈaːdʰaːɾ', 'ˈɑːdhɑː', 'ˈɑdhɑɹ'], Sambalpur: ['sˈəmbəlpˌʊɾ', 'sˈʌmbəlpˌʊə', 'sˈʌmbəlpˌʊɹ'], Mahanadi: ['məhaːnˈədiː', 'məhˈɑːnədi', 'məhˈɑnədi'], Delhi: ['dˈɛːliː', 'dˈɛli', 'dˈɛli'],
  Himalayas: ['hɪmˈaːləjəz', 'hˌɪməlˈAəz', 'hˌɪməlˈAəz'], Ramayana: ['ɾaːmˈaːjəɳ', 'ɹɑːmˈIənə', 'ɹɑmˈIənə'], Gopal: ['ɡoːpˈaːl', 'ɡQpˈɑːl', 'ɡOpˈɑl'], Mohan: ['mˈoːhən', 'mˈQhən', 'mˈOhən'], Gandhiji: ['ɡˈaːndʰiːʤiː', 'ɡˈɑːndiʤi', 'ɡˈɑndiʤi'],
  Rourkela: ['ɾaʊɾkˈeːlaː', 'ɹWkˈAlə', 'ɹWɹkˈAlə'], Balipada: ['bˌaːliːpˈədaː', 'bˌɑːlipˈʌdɑː', 'bˌɑlipˈʌdɑ'], Khordha: ['kʰˈoːɾdʰaː', 'kˈɔːdə', 'kˈɔɹdə'], Sahu: ['sˈaːhuː', 'sˈɑːhuː', 'sˈɑhu'], Ganjam: ['ɡˈənʤaːm', 'ɡˈʌnʤəm', 'ɡˈʌnʤəm'], brinjal: ['bɾˈɪnʤəl', 'bɹˈɪnʤəl', 'bɹˈɪnʤəl'],
  enquiry: ['ɪŋkʋˈaːɪɾiː', 'ɪŋkwˈIəɹi', 'ɪnkwˈIɹi'],
  Chakra: ['ʧˈəkɾə', 'ʧˈʌkɹə', 'ʧˈʌkɹə'], Chilika: ['ʧˈɪlɪkaː', 'ʧˈɪlɪkə', 'ʧˈɪlɪkə'], Hirakud: ['hˈiːɾaːkˌʊd', 'hˈɪɹəkˌʊd', 'hˈɪɹəkˌʊd'], Konark: ['koːɳˈaːɾk', 'kQnˈɑːk', 'kOnˈɑɹk'], Pakhala: ['pˈɔkʰaːlˌɔ', 'pəkˈɑːlə', 'pəkˈɑlə'], pitha: ['pˈɪʈʰaː', 'pˈɪtɑː', 'pˈɪtɑ'],
  Raja: ['ɾˈɔːʤɔ', 'ɹˈɒʤə', 'ɹˈɔʤə'], Rath: ['ɾˈətʰ', 'ɹˈʌt', 'ɹˈʌt'], Yatra: ['jˈaːtɾaː', 'jˈɑːtɹə', 'jˈɑtɹə'], Durga: ['dˈʊɾɡaː', 'dˈʊəɡə', 'dˈʊɹɡə'], Puja: ['pˈuːʤaː', 'pˈuːʤə', 'pˈuʤə'], Diwali: ['dɪʋˈaːliː', 'dɪwˈɑːli', 'dɪwˈɑli'],
  Virat: ['ʋɪɾˈaːʈ', 'vɪɹˈɑːt', 'vɪɹˈɑt'], Kohli: ['kˈoːhliː', 'kˈQli', 'kˈOli'], Dangal: ['dˈəŋɡəl', 'dˈʌŋɡəl', 'dˈʌŋɡəl'], Amit: ['əmˈɪt', 'əmˈɪt', 'əmˈɪt'], biryani: ['bɪɾjˈaːniː', 'bˌɪɹiˈɑːni', 'bˌɪɹiˈɑni'], Moti: ['mˈoːtiː', 'mˈQti', 'mˈOti'], Das: ['dˈaːs', 'dˈɑːs', 'dˈɑs']
};
// Words with two pronunciations, where the dictionary chose the other one: { text: { word: sounds } }
const READ = ['ɾˈiːɖ', 'ɹˈiːd', 'ɹˈid'], PERFECT = ['pˈəɾfɛkʈ', 'pˈɜːfɪkt', 'pˈɜɹfɪkt'], USED = ['jˈuːsʈ', 'jˈuːst', 'jˈust'];
const HERE = {
  'I read a newspaper every day.': { read: READ }, 'The more you read, the more you learn.': { read: READ }, Perfect: { Perfect: PERFECT }, 'Perfect Continuous': { Perfect: PERFECT },
  close: { close: ['klˈoːz', 'klˈQz', 'klˈOz'] }, increase: { increase: ['ɪŋkɾˈiːs', 'ɪnkɹˈiːs', 'ɪnkɹˈis'] }, 'used to': { used: USED }, 'No, I am used to it.': { used: USED }, 'Very good! Stay calm, and read every question twice.': { read: READ }
};
// A letter that stands alone is read by its name
const NAMES = { a: 'ˈA', b: 'bˈi', c: 'sˈi', d: 'dˈi', e: 'ˈi', f: 'ˈɛf', g: 'ʤˈi', h: 'ˈAʧ', i: 'ˈI', j: 'ʤˈA', k: 'kˈA', l: 'ˈɛl', m: 'ˈɛm', n: 'ˈɛn', o: 'ˈO', p: 'pˈi', q: 'kjˈu', r: 'ˈɑɹ', s: 'ˈɛs', t: 'tˈi', u: 'jˈu', v: 'vˈi', w: 'dˈʌbəlju', x: 'ˈɛks', y: 'wˈI', z: 'zˈi' };
const spell = t => t.split(/,\s*/).map(x => [...x].map((c, i, a) => (i < a.length - 1 ? NAMES[c].replace('ˈ', 'ˌ') : NAMES[c])).join('')).join(', '), isLetters = t => /^([a-z]|ch|sh|th|ph)(, ([a-z]|ch|sh|th|ph))*$/.test(t);
const british = p => p.replace(/[iu]/g, '$&ː').replace(/ɑɹ/g, 'ɑː').replace(/O/g, 'Q');

// The sounds of an Indian speaker: the consonants of the American text (every r is heard), the vowels o and a as in Britain, t and d with the tongue bent back,
// the same sound for v and w, long plain e and o
const NUCLEUS = /(?:ɪə|ʊə|[AIOQWYiuɑaæɔɒəɛɜɪʊʌᵊᵻɐ])ː?/g;
export function indian(a, b) {
  const wa = a.split(' '), wb = b.split(' ');
  return wa.map((w, k) => {
    const v = wa.length === wb.length ? wb[k].match(NUCLEUS) || [] : [], n = (w.match(NUCLEUS) || []).length; let i = 0;
    let t = n === v.length ? w.replace(NUCLEUS, x => { const y = v[i++]; return /^[ɑɔ]$/.test(x) && y === 'ɒ' ? 'ɔː' : x === 'æ' && y === 'ɑː' ? 'aː' : x; }) : w;
    t = t.replace(/ɜɹ|ɚ/g, 'əɹ').replace(/ɪɹ/g, 'ɪjəɹ').replace(/ʊɹ/g, 'ʊəɹ').replace(/ɛɹ(?![AIOWYiuɑæɔəɛɪʊʌ])/g, 'eːɹ');
    t = t.replace(/θ/g, 'tʰ').replace(/T/g, 't').replace(/t(?!ʰ)/g, 'ʈ').replace(/d/g, 'ɖ').replace(/ð/g, 'd').replace(/[vw]/g, 'ʋ').replace(/ɹ/g, 'ɾ');
    return t.replace(/A/g, 'eː').replace(/[OQ]/g, 'oː').replace(/ɑː?/g, 'aː').replace(/ʌ/g, 'ə').replace(/ɔ(?!ː)/g, 'ɔː').replace(/([iu])(?!ː)/g, '$1ː').replace(/æ/g, 'ɛː').replace(/ᵊ/g, 'ə').replace(/ᵻ/g, 'ɪ').replace(/n(?=[ʈɖ])/g, 'ɳ');
  }).join(' ');
}

// A name is put in by hand: the sentence is read with a stand-in word, so that "the", "a" and the melody fit, and the sounds of that word are exchanged afterwards
const words = t => new RegExp(`\\b(${[...Object.keys(OWN), ...Object.keys(HERE[t] || {})].join('|')})\\b`, 'g'), known = (t, w) => HERE[t]?.[w] || OWN[w], stand = w => (/^[AEIOU]/.test(w) ? 'Ivory' : 'Zebra'), sound = { us: {}, gb: {} }, out = {};
for (const w of ['Zebra', 'Ivory']) { sound.us[w] = us(w); sound.gb[w] = gb(w); }
const bare = p => p.replace(/[ˈˌ]/g, '');
function speak(read, kind, t, k) {
  const own = t.match(words(t)) || []; let p = read(t.replace(words(t), stand)); if (!own.length) return p;
  let i = 0; p = p.replace(/[^\s.,!?;:"“”()—…]+/g, x => { const w = ['Zebra', 'Ivory'].find(z => bare(x).startsWith(bare(sound[kind][z]))); return w ? known(t, own[i++])[k] + bare(x).slice(bare(sound[kind][w]).length) : x; });
  if (i !== own.length) throw new Error(`name not found in: ${t} (${p})`); return p;
}
// Indian sounds are made from the American and the British text, so the names are put in after that step
function speakIndian(t) {
  const own = t.match(words(t)) || [], plain = t.replace(words(t), stand); let p = indian(us(plain), gb(plain)), i = 0; if (!own.length) return p;
  const z = { Zebra: bare(indian(sound.us.Zebra, sound.gb.Zebra)), Ivory: bare(indian(sound.us.Ivory, sound.gb.Ivory)) };
  p = p.replace(/[^\s.,!?;:"“”()—…]+/g, x => { const w = ['Zebra', 'Ivory'].find(y => bare(x).startsWith(z[y])); return w ? known(t, own[i++])[0] + bare(x).slice(z[w].length) : x; });
  if (i !== own.length) throw new Error(`name not found in: ${t} (${p})`); return p;
}
for (const t of Object.values(JSON.parse(fs.readFileSync(from, 'utf8'))).flat()) {
  if (isLetters(t)) { const a = spell(t); out[t] = [indian(a.replace(/zˈi$/, 'zˈɛd'), a), british(a.replace(/zˈi$/, 'zˈɛd')), a]; continue; }
  out[t] = [speakIndian(t), speak(gb, 'gb', t, 1), speak(us, 'us', t, 2)];
}
fs.writeFileSync(to, JSON.stringify(out, null, 1)); console.log(Object.keys(out).length, 'texts');
