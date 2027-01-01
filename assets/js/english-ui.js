// Shared by the pages of the English course: the words of the interface in Odia and Hindi, the screen frame, the question round, stars and confetti.
import { $, $$, icon, esc, store } from './core.js';
import { say, hush, stop, canSay, chime, sound } from './english-say.js';
import { voice, setVoice, HOW } from './english-voice.js';
import * as C from './english-core.js';

export let e = store.english(); export const main = $('#main');
document.addEventListener('sc:change', () => { e = store.english(); });      // another tab may have changed the record
export const lang = e.lang === 'hi' ? 'hi' : 'or';
sound.on = !e.quiet; document.documentElement.dataset.en = lang;
// The Hindi font is large, so it is fetched only when Hindi is chosen
if (lang === 'hi') document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Devanagari:wght@400..800&display=swap">');
export const N = n => lang === 'or' ? String(n).replace(/\d/g, d => '୦୧୨୩୪୫୬୭୮୯'[d]) : String(n);
export const mean = (o, h) => lang === 'hi' ? h : o;

const ICON = {
  say: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3.500M8.500 21.500h7"/>',
  phone: '<path d="M6.500 3.500h3l1.500 4.500-2 1.500a11 11 0 0 0 5.500 5.500l1.500-2 4.500 1.500v3a2 2 0 0 1-2.200 2A16 16 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z"/>', chat: '<path d="M4 5h16v11.500H10L5.500 20v-3.500H4zM8 9.500h8M8 12.500h5"/>', ok: '<path d="M4.500 12.500l5 5 10-11"/>', again: '<path d="M4.500 12a7.500 7.500 0 1 0 2.500-5.600M4.500 3.500V8H9"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', pen: '<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500M12 20.500h8"/>', play: '<path d="M7 4.500v15L19.500 12z"/>', words: '<path d="M3.500 7h7v5h-7zM13.500 7h7v5h-7zM8 15h8v5H8z"/>', cert: '<path d="M5 3.500h14v12H5zM8.500 7.500h7M8.500 11h4"/><circle cx="15.500" cy="15.500" r="3"/><path d="M13.800 18v3.500l1.700-1 1.700 1V18"/>', send: '<path d="M4 12L20 4.500 14.500 20 11.500 13z"/>', hang: '<path d="M3 13.500c5-5 13-5 18 0l-2 3.500-4-1.500v-3a10 10 0 0 0-6 0v3L5 17z"/>'
};
export const ic = (n, c = '') => ICON[n] ? `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>` : icon(n, c);

// ---------- words of the interface ----------
const OR = {
  title: 'ଶୂନରୁ ଇଂରାଜୀ', lead: 'ଛୋଟ ଛୋଟ ପାଠ, ଖେଳ, ପ୍ରଶ୍ନ ଓ କଥାବାର୍ତ୍ତା। ଗୋଟିଏ ପାଠ ଶେଷ ହେଲେ ଗୋଟିଏ ଦୀପ ଜଳେ।', start: 'ଆରମ୍ଭ କରନ୍ତୁ', goOn: 'ଆଗକୁ ବଢ଼ନ୍ତୁ', lamps: (n, all) => n ? `${N(all)}ଟିରୁ ${N(n)}ଟି ଦୀପ ଜଳିଛି` : `${N(all)}ଟି ଦୀପ ଆପଣଙ୍କୁ ଅପେକ୍ଷା କରିଛି`, allDone: 'ସବୁ ଦୀପ ଜଳିଲା! ପୂରା କୋର୍ସ ଶେଷ।', lesson: n => `ପାଠ ${N(n)}`,
  levels: 'ଛଅଟି ସ୍ତର', levelsP: 'ଗୋଟିଏ ସ୍ତର ଶେଷ କରି ପରୀକ୍ଷାରେ ପାସ୍ ହେଲେ ପରବର୍ତ୍ତୀ ସ୍ତର ଖୋଲେ।', doneN: (a, b) => `${N(b)}ଟିରୁ ${N(a)}ଟି ପାଠ ଶେଷ`, nLessons: n => `${N(n)}ଟି ପାଠ`, test: n => `Level\u00a0${n} ପରୀକ୍ଷା`, testSub: '୨୫ଟି ପ୍ରଶ୍ନ। ୧୫ଟି ଠିକ୍ ହେଲେ ପାସ୍।', testWait: 'ସବୁ ପାଠ ଶେଷ ହେଲେ ଖୋଲିବ', testBest: p => `ସବୁଠାରୁ ଭଲ: ${N(p)}%`, passed: p => `ପାସ୍: ${N(p)}%`, book: n => `Level\u00a0${n} ବହି (PDF)`, bookSub: 'ଏହି ସ୍ତରର ସବୁ ପାଠ, ପ୍ରିଣ୍ଟ କରିବା ପାଇଁ', cert: n => `Level\u00a0${n} ପ୍ରମାଣପତ୍ର`, certSub: 'ନିଜ ନାମ ସହ ସେଭ୍ କରନ୍ତୁ', shut: n => `ପ୍ରଥମେ Level\u00a0${n} ଶେଷ କରନ୍ତୁ`, stars: n => `୩ଟିରୁ ${N(n)}ଟି ତାରା`,
  tools: 'ଅଭ୍ୟାସ', talk: 'କଥା ହୁଅନ୍ତୁ', talkP: 'ଫୋନ୍ କଲ୍ ପରି ଇଂରାଜୀରେ କଥାବାର୍ତ୍ତା', tense: 'Tense ମେସିନ୍', tenseP: 'ଗୋଟିଏ ବାକ୍ୟ, ୧୨ଟି tense', mine: 'ମୋ ବାକ୍ୟ', mineP: 'ଯାହା ଇଚ୍ଛା ଲେଖନ୍ତୁ, ଇଂରାଜୀରେ ପାଆନ୍ତୁ', rev: 'ପୁଣି ଅଭ୍ୟାସ', revP: 'ଭୁଲ ହୋଇଥିବା ପ୍ରଶ୍ନ ପୁଣି ଥରେ',
  steps: ['ଶିଖନ୍ତୁ', 'ଖେଳନ୍ତୁ', 'ପ୍ରଶ୍ନ', 'କୁହନ୍ତୁ'], examples: 'ଉଦାହରଣ', tapS: 'ଛୁଇଁଲେ ଶୁଣିବେ। ପୁଣି ଛୁଇଁଲେ ଧୀରେ ଶୁଣିବେ।', all: 'ସବୁ ଶୁଣନ୍ତୁ', halt: 'ବନ୍ଦ କରନ୍ତୁ', wrongs: 'ଏହି ଭୁଲ କରନ୍ତୁ ନାହିଁ', words: 'ନୂଆ ଶବ୍ଦ', toPlay: 'ଏବେ ଖେଳନ୍ତୁ', toAsk: 'ଏବେ ପ୍ରଶ୍ନ', toSay: 'ଏବେ କୁହନ୍ତୁ', finish: 'ଶେଷ କରନ୍ତୁ',
  build: 'ଶବ୍ଦ ସଜାଇ ଇଂରାଜୀ ବାକ୍ୟ କରନ୍ତୁ', extra: 'ଗୋଟିଏ ଶବ୍ଦ ଅଧିକ ଅଛି।', line: 'ଆପଣଙ୍କ ବାକ୍ୟ', bank: 'ଶବ୍ଦ', match: 'ଯୋଡ଼ି ମିଳାନ୍ତୁ', check: 'ଯାଞ୍ଚ କରନ୍ତୁ', next: 'ଆଗକୁ', good: ['ସାବାସ୍!', 'ବହୁତ ଭଲ!', 'ପୂରା ଠିକ୍!', 'ଚମତ୍କାର!'], retry: 'ଲାଲ ଶବ୍ଦଟି ଏଠାରେ ଆସିବ ନାହିଁ। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।', more: 'ଆଉ ଶବ୍ଦ ବାକି ଅଛି।', answer: 'ଠିକ୍ ବାକ୍ୟ:', nope: 'ଏହା ଠିକ୍ ନୁହେଁ।', back: 'ଏହି ପ୍ରଶ୍ନ ପୁଣି ଆସିବ।', again: 'ପୁଣି ଥରେ', row: n => `ଲଗାତାର ${N(n)}ଟି ଠିକ୍`,
  speak: 'ପ୍ରଥମେ ଶୁଣନ୍ତୁ, ତା’ପରେ କୁହନ୍ତୁ', listen: 'ଶୁଣନ୍ତୁ', slow: 'ଧୀରେ', mic: 'ଛୁଇଁ କୁହନ୍ତୁ', hearing: 'ଏବେ କୁହନ୍ତୁ…', heard: 'ଶୁଣାଗଲା:', said: 'ଠିକ୍ କହିଲେ!', sayRed: 'ଲାଲ ଶବ୍ଦ ପୁଣି ଶୁଣନ୍ତୁ ଓ କୁହନ୍ତୁ।', nearly: 'ପ୍ରାୟ ଠିକ୍। ଲାଲ ଶବ୍ଦ ଉପରେ ଧ୍ୟାନ ଦିଅନ୍ତୁ।', silent: 'କିଛି ଶୁଣାଗଲା ନାହିଁ। ଫୋନ୍ ପାଖରେ ସ୍ପଷ୍ଟ କୁହନ୍ତୁ।', noRec: 'ଏହି ବ୍ରାଉଜର ଆପଣଙ୍କ କଥା ଯାଞ୍ଚ କରିପାରେ ନାହିଁ, Chrome କରିପାରେ। ଏବେ ଶୁଣନ୍ତୁ, ପାଟି କରି କୁହନ୍ତୁ, ତା’ପରେ ବଟନ୍ ଦବାନ୍ତୁ।', iSaid: 'ମୁଁ କହିଲି', privacy: 'ଆପଣଙ୍କ ସ୍ୱରକୁ ଲେଖାରେ ବଦଳାଏ ବ୍ରାଉଜର (Chrome ରେ Google)। Study Chakra ସ୍ୱର ରଖେ ନାହିଁ।',
  doneT: 'ପାଠ ଶେଷ ହେଲା!', doneP: 'ଆଉ ଗୋଟିଏ ଦୀପ ଜଳିଲା।', notT: 'ଆଉ ଥରେ ଚେଷ୍ଟା କରନ୍ତୁ', notP: (a, b) => `${N(b)}ଟିରୁ ${N(a)}ଟି ଠିକ୍ ହେଲା। ଦୀପ ଜଳାଇବାକୁ ଶତକଡ଼ା ୬୦ ଦରକାର।`, skipT: 'ପ୍ରଶ୍ନ ବାକି ଅଛି', skipP: 'ଦୀପ ଜଳାଇବାକୁ ପ୍ରଶ୍ନ ଅଂଶ ଶେଷ କରନ୍ତୁ।', star: ['ଖେଳ', 'ପ୍ରଶ୍ନ', 'କଥା'], nextL: 'ପରବର୍ତ୍ତୀ ପାଠ', course: 'କୋର୍ସକୁ ଫେରନ୍ତୁ', read: 'ପାଠ ପୁଣି ପଢ଼ନ୍ତୁ', doTest: n => `Level\u00a0${n} ପରୀକ୍ଷା ଦିଅନ୍ତୁ`, ready: n => `Level\u00a0${n} ର ସବୁ ପାଠ ଶେଷ! ଏବେ ପରୀକ୍ଷା ଦେଇ ପରବର୍ତ୍ତୀ ସ୍ତର ଖୋଲନ୍ତୁ।`, score: (a, b) => `${N(b)}ଟିରୁ ${N(a)}ଟି ଠିକ୍`,
  gateT: n => `Level\u00a0${n} ଏବେ ବନ୍ଦ ଅଛି`, gateP: n => `Level\u00a0${n} ର ସବୁ ପାଠ ଶେଷ କରି ପରୀକ୍ଷାରେ ପାସ୍ ହେଲେ ଏହା ଖୋଲିବ।`, gateB: 'ଯେଉଁଠି ଥିଲେ ସେଠାକୁ ଯାଆନ୍ତୁ',
  talkLead: 'ୱେବସାଇଟ୍ ଇଂରାଜୀରେ କଥା କହେ, ଆପଣ ଇଂରାଜୀରେ ଉତ୍ତର ଦିଅନ୍ତୁ। କ’ଣ କହିବେ ତାହା ଓଡ଼ିଆରେ ଲେଖା ରହିବ। ଇଂରାଜୀ ନ ଆସିଲେ ଓଡ଼ିଆ କିମ୍ବା ହିନ୍ଦୀରେ କୁହନ୍ତୁ, ତାହା ଇଂରାଜୀ ହୋଇଯିବ।', call: 'କଲ୍ କରନ୍ତୁ', callP: 'ଫୋନ୍ କଲ୍ ପରି, କେବଳ କଥା ହୁଅନ୍ତୁ', callNo: 'ଏଠାରେ ଲେଖି ଉତ୍ତର ଦିଅନ୍ତୁ। କହିବା ପାଇଁ Chrome ଦରକାର।', chat: 'ଚାଟ୍ କରନ୍ତୁ', chatP: 'ନିଜ ସମୟରେ, କହି କିମ୍ବା ଲେଖି', turn: 'ଏବେ ଆପଣ ଇଂରାଜୀରେ କୁହନ୍ତୁ:', hint: 'ଉତ୍ତର ଦେଖନ୍ତୁ', type: 'ଏଠାରେ ଲେଖନ୍ତୁ', send: 'ପଠାନ୍ତୁ', notYet: 'ଆଉ ଥରେ ଚେଷ୍ଟା କରନ୍ତୁ। ଦରକାର ହେଲେ ଉତ୍ତର ଦେଖନ୍ତୁ।', like: 'ଏପରି କୁହନ୍ତୁ:', hang: 'କଲ୍ କାଟନ୍ତୁ', ringing: 'କଲ୍ ଲାଗୁଛି…', talkEnd: 'କଥାବାର୍ତ୍ତା ଶେଷ ହେଲା!', talkN: (a, b) => `${N(b)}ଟିରୁ ${N(a)}ଟି ଉତ୍ତର ଆପଣ ନିଜେ କହିଲେ।`, talkRe: 'ପୁଣି କଥା ହୁଅନ୍ତୁ', talkAll: 'ଅନ୍ୟ କଥାବାର୍ତ୍ତା', opens: n => `Level\u00a0${n} ରେ ଖୋଲିବ`,
  mineLead: 'ଓଡ଼ିଆ, ହିନ୍ଦୀ କିମ୍ବା ଇଂରାଜୀରେ ଯାହା ଇଚ୍ଛା ଲେଖନ୍ତୁ କିମ୍ବା କୁହନ୍ତୁ। ତାହା ଠିକ୍ ଇଂରାଜୀରେ ଆସିବ।', none: 'କୌଣସି ସାଧାରଣ ଭୁଲ ମିଳିଲା ନାହିଁ।', note: 'ଏହା ସାଧାରଣ ଭୁଲ ହିଁ ଧରେ, ସବୁ ଭୁଲ ନୁହେଁ।', bad: n => `${N(n)}ଟି ଭୁଲ ମିଳିଲା`, fixed: 'ଠିକ୍ ବାକ୍ୟ', mean: 'ଅର୍ଥ', gt: 'Google Translate ରେ ଅର୍ଥ ଦେଖନ୍ତୁ', box: 'ଆପଣଙ୍କ ବାକ୍ୟ', tryOne: 'ଚେଷ୍ଟା କରନ୍ତୁ:',
  tmLead: 'କିଏ, କାମ ଓ ସମୟ ବାଛନ୍ତୁ। ବାକ୍ୟ ନିଜେ ବଦଳିବ।', who: 'କିଏ?', act: 'କେଉଁ କାମ?', sign: 'କେମିତି ବାକ୍ୟ?', signs: ['ହଁ', 'ନା', 'ପ୍ରଶ୍ନ'], times: ['ଅତୀତ', 'ବର୍ତ୍ତମାନ', 'ଭବିଷ୍ୟତ'], kinds: ['ସାଧାରଣ', 'ଚାଲୁଛି', 'ସରିଛି', 'କିଛି ସମୟ ହେଲା'], when: 'କେତେବେଳେ?', rule: 'ନିୟମ', tmPlay: 'Tense ଖେଳ', tmPlayP: 'ଅର୍ଥ ଦେଖି ଠିକ୍ ବାକ୍ୟ ବାଛନ୍ତୁ। ୧୦ଟି ପ୍ରଶ୍ନ।', pick: w => `ଇଂରାଜୀରେ କୁହନ୍ତୁ: “${w}”`, parts: ['କର୍ତ୍ତା', 'helping verb', 'not', 'ମୁଖ୍ୟ କ୍ରିୟା', 'ବାକି ଅଂଶ'],
  revNone: 'ପ୍ରଥମେ ଗୋଟିଏ ପାଠ ଶେଷ କରନ୍ତୁ। ତା’ପରେ ଏଠାରେ ପୁଣି ଅଭ୍ୟାସ କରିପାରିବେ।', roundT: 'ଅଭ୍ୟାସ ଶେଷ!', more10: 'ଆଉ ୧୦ଟି ପ୍ରଶ୍ନ', script: 'ପ୍ରଥମେ କଥାବାର୍ତ୍ତା ପଢ଼ନ୍ତୁ', gameT: 'ଖେଳ ଶେଷ!', wordsIn: 'ଶବ୍ଦର ଅର୍ଥ', starGot: 'ଗୋଟିଏ ତାରା ମିଳିଲା!', starNo: '୬୦% ଠିକ୍ ହେଲେ ତାରା ମିଳିବ।', tapMic: 'କହିବାକୁ ମାଇକ୍ ଛୁଅନ୍ତୁ', cutIn: 'ମଝିରେ କହିବାକୁ ମାଇକ୍ ଛୁଅନ୍ତୁ', endMic: 'କହି ସାରିଲେ ମାଇକ୍ ଛୁଅନ୍ତୁ', looking: 'ମାଇକ୍ ଯାଞ୍ଚ ହେଉଛି…', typeIt: 'ଲେଖନ୍ତୁ', toChrome: 'Chrome ରେ ଖୋଲନ୍ତୁ',
  help: {
    denied: ['ମାଇକ୍ ପାଇଁ ଅନୁମତି ବନ୍ଦ ଅଛି', 'ଉପରେ ୱେବସାଇଟ୍ ଠିକଣାର ବାମ ପଟେ ଥିବା ଚିହ୍ନ ଛୁଅନ୍ତୁ।', 'Permissions ଖୋଲନ୍ତୁ ଓ Microphone କୁ Allow କରନ୍ତୁ।', 'ତଥାପି ନ ଚାଲିଲେ ଫୋନ୍ Settings ରେ Apps, Chrome, Permissions, Microphone ଖୋଲି Allow କରନ୍ତୁ।', 'ଏଠାକୁ ଫେରି ପୁଣି ମାଇକ୍ ଛୁଅନ୍ତୁ।'],
    deniedI: ['ମାଇକ୍ ପାଇଁ ଅନୁମତି ବନ୍ଦ ଅଛି', 'iPhone Settings ରେ Apps, Safari, Microphone ଖୋଲି Allow ବାଛନ୍ତୁ।', 'ଏହି ପୃଷ୍ଠା ପୁଣି ଖୋଲନ୍ତୁ ଓ ମାଇକ୍ ଛୁଅନ୍ତୁ।'],
    busy: ['ମାଇକ୍ ଏବେ ଅନ୍ୟ ଏକ ଆପ୍ ପାଖରେ ଅଛି', 'ଫୋନ୍ କଲ୍, WhatsApp କଲ୍ କିମ୍ବା ସ୍ୱର ଶୁଣୁଥିବା ଅନ୍ୟ ଆପ୍ ବନ୍ଦ କରନ୍ତୁ।', 'ତା’ପରେ ଏଠାରେ ପୁଣି ମାଇକ୍ ଛୁଅନ୍ତୁ।'],
    google: ['Google ଆପ୍ କୁ ମାଇକ୍ ଅନୁମତି ଦରକାର', 'Chrome ଆପଣଙ୍କ କଥା Google ଆପ୍ ସାହାଯ୍ୟରେ ବୁଝେ।', 'ଫୋନ୍ Settings ରେ Apps, Google, Permissions, Microphone ଖୋଲି Allow କରନ୍ତୁ।', 'ଏଠାକୁ ଫେରି ପୁଣି ମାଇକ୍ ଛୁଅନ୍ତୁ।'],
    siri: ['iPhone ରେ Siri ବନ୍ଦ ଅଛି', 'Safari ଆପଣଙ୍କ କଥା Siri ସାହାଯ୍ୟରେ ବୁଝେ। iPhone Settings ରେ Siri ଚାଲୁ କରନ୍ତୁ।', 'ଏଠାକୁ ଫେରି ପୁଣି ମାଇକ୍ ଛୁଅନ୍ତୁ।'],
    net: ['କଥା ବୁଝିବା ସେବା ମିଳିଲା ନାହିଁ', 'ଇଣ୍ଟରନେଟ୍ ଦେଖନ୍ତୁ ଓ ପୁଣି ମାଇକ୍ ଛୁଅନ୍ତୁ।', 'ତଥାପି ନ ଚାଲିଲେ ଏହି ୱେବସାଇଟ୍ Chrome ରେ ଖୋଲନ୍ତୁ।'],
    app: ['ଏହି ପୃଷ୍ଠା ଅନ୍ୟ ଏକ ଆପ୍ ଭିତରେ ଖୋଲା ଅଛି', 'ଏଠାରେ ମାଇକ୍ ଚାଲେ ନାହିଁ। ୱେବସାଇଟ୍ Chrome ରେ ଖୋଲନ୍ତୁ।'],
    other: ['ଏହି ବ୍ରାଉଜର କଥା ବୁଝେ ନାହିଁ', 'କଥା ହେବା ପାଇଁ ୱେବସାଇଟ୍ Chrome ରେ ଖୋଲନ୍ତୁ। ଏଠାରେ ଲେଖି ଉତ୍ତର ଦେଇପାରିବେ।'],
    odia: ['ଏହି ଫୋନ୍ ଓଡ଼ିଆ କଥା ବୁଝିପାରିଲା ନାହିଁ', '“हिन्दी” ବାଛି ହିନ୍ଦୀରେ କୁହନ୍ତୁ, କିମ୍ବା ଓଡ଼ିଆରେ ଲେଖନ୍ତୁ।'],
    nomic: ['ମାଇକ୍ ମିଳିଲା ନାହିଁ', 'ଏହି ଡିଭାଇସରେ ମାଇକ୍ ଲଗାନ୍ତୁ, କିମ୍ବା ଲେଖି ଉତ୍ତର ଦିଅନ୍ତୁ।'],
    quiet: ['କିଛି ଶୁଣାଗଲା ନାହିଁ', 'ମାଇକ୍ ଚାଲୁ ଅଛି। ଫୋନ୍ ପାଖକୁ ଆଣି ଟିକେ ଜୋରରେ କୁହନ୍ତୁ।', 'ପୁଣି କହିବାକୁ ମାଇକ୍ ଛୁଅନ୍ତୁ।']
  },
  any: { go: 'ଇଂରାଜୀରେ ଦେଖାନ୍ତୁ', by: 'କେଉଁ ଭାଷାରେ କହିବେ?', in: 'ଇଂରାଜୀରେ', work: 'ଅନୁବାଦ ହେଉଛି…', need: m => `ଅନୁବାଦ ପାଇଁ ଥରେ ${N(m)} MB ଡାଉନଲୋଡ୍ ଦରକାର`, needP: 'ଏହା ପରେ ଅନୁବାଦ ବିନା ଇଣ୍ଟରନେଟରେ ମଧ୍ୟ ଚାଲିବ। ଆପଣ ଯାହା ଲେଖନ୍ତି, ତାହା ଆପଣଙ୍କ ଫୋନରୁ ବାହାରକୁ ଯାଏ ନାହିଁ।', get: 'ଡାଉନଲୋଡ୍ କରନ୍ତୁ', no: 'ଏବେ ନୁହେଁ', got: p => `${N(p)}% ଆସିଲା`, cut: 'ଡାଉନଲୋଡ୍ ପୂରା ହେଲା ନାହିଁ। ଇଣ୍ଟରନେଟ୍ ଦେଖି ପୁଣି ବଟନ୍ ଛୁଅନ୍ତୁ।', bad: 'ଏବେ ଅନୁବାଦ ହୋଇପାରିଲା ନାହିଁ।', old: 'ଏହି ବ୍ରାଉଜରରେ ଅନୁବାଦ ଚାଲେ ନାହିଁ। Chrome ଅପଡେଟ୍ କରନ୍ତୁ।', google: 'Google Translate ରେ ଖୋଲନ୍ତୁ', note: 'ଏହି ଅନୁବାଦ ମେସିନ୍ କରେ, କେବେ କେବେ ଭୁଲ ମଧ୍ୟ ହୋଇପାରେ।', swap: (a, b) => `“${a}” କୁ “${b}” କରନ୍ତୁ`, now: 'ଏବେ ଏହାକୁ କହି ଦେଖନ୍ତୁ', right: 'ଠିକ୍ ବାକ୍ୟ:', back: 'ଏବେ ଏହାର ଉତ୍ତର ଦିଅନ୍ତୁ।' },
  free: {
    t: 'ଖୋଲା କଥାବାର୍ତ୍ତା', p: 'ମନରେ ଯାହା ଆସେ କୁହନ୍ତୁ। ସାଙ୍ଗ ଉତ୍ତର ଦେବ ଓ ପ୍ରଶ୍ନ ପଚାରିବ।', lead: 'ଏଠାରେ କୌଣସି ନିର୍ଦ୍ଦିଷ୍ଟ ଉତ୍ତର ନାହିଁ। ଇଂରାଜୀ, ଓଡ଼ିଆ କିମ୍ବା ହିନ୍ଦୀରେ ଯାହା ଇଚ୍ଛା କୁହନ୍ତୁ। ଠିକ୍ ଇଂରାଜୀ ଦେଖାଯିବ, ଆଉ ସାଙ୍ଗ କଥା ଆଗକୁ ବଢ଼ାଇବ।', rest: 'ଜାଗା ଅନୁସାରେ କଥାବାର୍ତ୍ତା',
    pick: 'କେଉଁ ବିଷୟରେ କଥା ହେବେ?', pickP: 'ବାଛିବା ଜରୁରୀ ନୁହେଁ', own: 'ସାଙ୍ଗ ଯାହା ପଚାରିବ', any: 'ଏବେ ଆପଣ କୁହନ୍ତୁ, ଯାହା ଇଚ୍ଛା', ideas: 'କ’ଣ କହିବି?', ideasT: 'ଏପରି କହିପାରନ୍ତି', topic: 'ବିଷୟ ବଦଳାନ୍ତୁ', end: 'ଶେଷ କରନ୍ତୁ',
    fix: n => `${N(n)}ଟି ସୁଧାର`, was: 'ଆପଣ କହିଥିଲେ:', note: 'ଏହି ସାଙ୍ଗ ଗୋଟିଏ ପ୍ରୋଗ୍ରାମ୍, ମଣିଷ ନୁହେଁ। ସେ ସହଜ ଇଂରାଜୀ ବାକ୍ୟ ବୁଝେ, କିନ୍ତୁ ସବୁ କଥା ନୁହେଁ। ଆପଣ ଯାହା ଲେଖନ୍ତି, ତାହା ଆପଣଙ୍କ ଫୋନରୁ ବାହାରକୁ ଯାଏ ନାହିଁ।', knows: 'ସାଙ୍ଗର ମନେ ଅଛି:', topics: n => `${N(n)}ଟି ବିଷୟ`, forget: 'ଏସବୁ ଭୁଲାଇ ଦିଅନ୍ତୁ',
    n: (a, b) => `ଆପଣ ${N(a)}ଟି ବାକ୍ୟ କହିଲେ। ସେଥିରୁ ${N(b)}ଟି ପୂରା ଠିକ୍ ଇଂରାଜୀ ଥିଲା।`, keep: 'ଏହି ବାକ୍ୟଗୁଡ଼ିକ ମନେ ରଖନ୍ତୁ', few: n => `ତାରା ପାଇଁ ଆଉ ${N(n)}ଟି ବାକ୍ୟ କୁହନ୍ତୁ।`
  },
  vo: { t: 'ସ୍ୱର', who: 'କିଏ କଥା ହେବେ?', whos: ['ମହିଳା', 'ପୁରୁଷ'], how: 'କେଉଁ ଇଂରାଜୀ?', hows: ['ଭାରତୀୟ', 'ବ୍ରିଟିଶ', 'ଆମେରିକୀୟ'], now: (a, b) => `${a}, ${b} ଇଂରାଜୀ`, hear: 'ନମୁନା ଶୁଣନ୍ତୁ', note: 'ପୁରୁଷଙ୍କ ସ୍ୱର କଥାବାର୍ତ୍ତାରେ ଶୁଭିବ। ପାଠ ସବୁବେଳେ ମହିଳାଙ୍କ ସ୍ୱରରେ।' },
  name: 'ଆପଣଙ୍କ ନାମ (ଇଂରାଜୀରେ)', save: 'ଛବି ସେଭ୍ କରନ୍ତୁ', share: 'ସେୟାର୍ କରନ୍ତୁ', certNote: 'ଏହା Study Chakra କୋର୍ସର ପ୍ରମାଣପତ୍ର, ସରକାରୀ ପ୍ରମାଣପତ୍ର ନୁହେଁ। ନାମ କେବଳ ଆପଣଙ୍କ ଫୋନରେ ରହେ।', certNo: n => `Level\u00a0${n} ପରୀକ୍ଷାରେ ପାସ୍ ହେଲେ ପ୍ରମାଣପତ୍ର ମିଳିବ।`,
  close: 'ବନ୍ଦ କରନ୍ତୁ', langN: 'ଭାଷା', soundN: 'ଖେଳର ଶବ୍ଦ', notHere: 'ଏହି ପାଠ ମିଳିଲା ନାହିଁ', tShut: n => `Level\u00a0${n} ପରୀକ୍ଷା ଏବେ ବନ୍ଦ ଅଛି`, tMore: 'ପରୀକ୍ଷାର ପରଦା ଓ ସମୟ ବଦଳାନ୍ତୁ', tStart: (n, all) => `୨୫ଟି ପ୍ରଶ୍ନ, ୨୫ ମିନିଟ୍। ୧୫ଟି ଠିକ୍ ହେଲେ ପାସ୍${n < all ? ` ଓ Level\u00a0${n + 1} ଖୋଲିବ` : ''}। ଭୁଲ ଉତ୍ତର ପାଇଁ ନମ୍ବର କଟିବ ନାହିଁ।`, tWin: n => `ସାବାସ୍! Level\u00a0${n} ପାସ୍ ହେଲେ।`, tWinP: (n, end) => end ? 'ପୂରା କୋର୍ସ ଶେଷ ହେଲା। ଆପଣଙ୍କ ପ୍ରମାଣପତ୍ର ନିଅନ୍ତୁ।' : `Level\u00a0${n + 1} ଏବେ ଖୋଲା ଅଛି।`, tGo: n => `Level\u00a0${n} ଆରମ୍ଭ କରନ୍ତୁ`, tLose: k => `ପାସ୍ ହେବାକୁ ଆଉ ${N(k)}ଟି ଠିକ୍ ଉତ୍ତର ଦରକାର। ଏହି ପାଠ ପୁଣି ପଢ଼ନ୍ତୁ, ତା’ପରେ ପରୀକ୍ଷା ପୁଣି ଦିଅନ୍ତୁ।`, tKeep: n => `Level\u00a0${n} ଆଗରୁ ପାସ୍ ଅଛି, ତେଣୁ ପରବର୍ତ୍ତୀ ସ୍ତର ଖୋଲା ରହିବ।`,
  owner: 'ଆପଣ owner, ତେଣୁ ସବୁ ସ୍ତର ଖୋଲା ଅଛି।', failT: 'ପାଠ ଲୋଡ୍ ହେଲା ନାହିଁ', failP: 'ଇଣ୍ଟରନେଟ୍ ଦେଖି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।', reload: 'ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ'
};
const HI = {
  title: 'शून्य से अंग्रेज़ी', lead: 'छोटे-छोटे पाठ, खेल, सवाल और बातचीत। एक पाठ पूरा होने पर एक दीया जलता है।', start: 'शुरू कीजिए', goOn: 'आगे बढ़िए', lamps: (n, all) => n ? `${all} में से ${n} दीये जल चुके हैं` : `${all} दीये आपका इंतज़ार कर रहे हैं`, allDone: 'सब दीये जल गए! पूरा कोर्स पूरा हुआ।', lesson: n => `पाठ ${n}`,
  levels: 'छह स्तर', levelsP: 'एक स्तर पूरा करके परीक्षा पास करने पर अगला स्तर खुलता है।', doneN: (a, b) => `${b} में से ${a} पाठ पूरे`, nLessons: n => `${n} पाठ`, test: n => `Level\u00a0${n} की परीक्षा`, testSub: '25 सवाल। 15 सही होने पर पास।', testWait: 'सब पाठ पूरे होने पर खुलेगी', testBest: p => `सबसे अच्छा: ${p}%`, passed: p => `पास: ${p}%`, book: n => `Level\u00a0${n} की किताब (PDF)`, bookSub: 'इस स्तर के सब पाठ, छापने के लिए', cert: n => `Level\u00a0${n} का प्रमाण-पत्र`, certSub: 'अपने नाम के साथ सहेजिए', shut: n => `पहले Level\u00a0${n} पूरा कीजिए`, stars: n => `3 में से ${n} तारे`,
  tools: 'अभ्यास', talk: 'बातचीत कीजिए', talkP: 'फ़ोन कॉल की तरह अंग्रेज़ी में बात', tense: 'Tense मशीन', tenseP: 'एक वाक्य, 12 tense', mine: 'मेरा वाक्य', mineP: 'कुछ भी लिखिए, अंग्रेज़ी में पाइए', rev: 'दोहराइए', revP: 'गलत हुए सवाल फिर से',
  steps: ['सीखिए', 'खेलिए', 'सवाल', 'बोलिए'], examples: 'उदाहरण', tapS: 'छूने पर सुनाई देगा। दोबारा छूने पर धीरे सुनाई देगा।', all: 'सब सुनिए', halt: 'रोकिए', wrongs: 'यह गलती मत कीजिए', words: 'नए शब्द', toPlay: 'अब खेलिए', toAsk: 'अब सवाल', toSay: 'अब बोलिए', finish: 'पूरा कीजिए',
  build: 'शब्द सजाकर अंग्रेज़ी वाक्य बनाइए', extra: 'एक शब्द ज़्यादा है।', line: 'आपका वाक्य', bank: 'शब्द', match: 'जोड़ी मिलाइए', check: 'जाँचिए', next: 'आगे', good: ['शाबाश!', 'बहुत अच्छे!', 'बिल्कुल सही!', 'कमाल!'], retry: 'लाल शब्द यहाँ नहीं आएगा। फिर कोशिश कीजिए।', more: 'अभी और शब्द बाकी हैं।', answer: 'सही वाक्य:', nope: 'यह सही नहीं है।', back: 'यह सवाल फिर आएगा।', again: 'फिर से', row: n => `लगातार ${n} सही`,
  speak: 'पहले सुनिए, फिर बोलिए', listen: 'सुनिए', slow: 'धीरे', mic: 'छूकर बोलिए', hearing: 'अब बोलिए…', heard: 'सुनाई दिया:', said: 'सही बोला!', sayRed: 'लाल शब्द फिर सुनिए और बोलिए।', nearly: 'लगभग सही। लाल शब्द पर ध्यान दीजिए।', silent: 'कुछ सुनाई नहीं दिया। फ़ोन के पास साफ़ बोलिए।', noRec: 'यह ब्राउज़र आपकी बोली नहीं जाँच सकता, Chrome जाँच सकता है। अभी सुनिए, ज़ोर से बोलिए, फिर बटन दबाइए।', iSaid: 'मैंने बोल दिया', privacy: 'आपकी आवाज़ को लिखावट में ब्राउज़र बदलता है (Chrome में Google)। Study Chakra आवाज़ नहीं रखता।',
  doneT: 'पाठ पूरा हुआ!', doneP: 'एक और दीया जल गया।', notT: 'एक बार और कोशिश कीजिए', notP: (a, b) => `${b} में से ${a} सही हुए। दीया जलाने के लिए 60% चाहिए।`, skipT: 'सवाल बाकी हैं', skipP: 'दीया जलाने के लिए सवाल वाला हिस्सा पूरा कीजिए।', star: ['खेल', 'सवाल', 'बोली'], nextL: 'अगला पाठ', course: 'कोर्स पर लौटिए', read: 'पाठ फिर पढ़िए', doTest: n => `Level\u00a0${n} की परीक्षा दीजिए`, ready: n => `Level\u00a0${n} के सब पाठ पूरे! अब परीक्षा देकर अगला स्तर खोलिए।`, score: (a, b) => `${b} में से ${a} सही`,
  gateT: n => `Level\u00a0${n} अभी बंद है`, gateP: n => `Level\u00a0${n} के सब पाठ पूरे करके परीक्षा पास करने पर यह खुलेगा।`, gateB: 'जहाँ थे वहाँ जाइए',
  talkLead: 'वेबसाइट अंग्रेज़ी में बात करती है, आप अंग्रेज़ी में जवाब दीजिए। क्या कहना है, वह हिंदी में लिखा रहेगा। अंग्रेज़ी न आए तो हिंदी या ओड़िया में कहिए, वह अंग्रेज़ी बन जाएगी।', call: 'कॉल कीजिए', callP: 'फ़ोन कॉल की तरह, बस बात कीजिए', callNo: 'यहाँ लिखकर जवाब दीजिए। बोलने के लिए Chrome चाहिए।', chat: 'चैट कीजिए', chatP: 'अपने समय में, बोलकर या लिखकर', turn: 'अब आप अंग्रेज़ी में कहिए:', hint: 'उत्तर देखिए', type: 'यहाँ लिखिए', send: 'भेजिए', notYet: 'एक बार और कोशिश कीजिए। ज़रूरत हो तो उत्तर देखिए।', like: 'ऐसे कहिए:', hang: 'कॉल काटिए', ringing: 'कॉल लग रहा है…', talkEnd: 'बातचीत पूरी हुई!', talkN: (a, b) => `${b} में से ${a} जवाब आपने खुद कहे।`, talkRe: 'फिर बात कीजिए', talkAll: 'दूसरी बातचीत', opens: n => `Level\u00a0${n} में खुलेगी`,
  mineLead: 'ओड़िया, हिंदी या अंग्रेज़ी में जो चाहें लिखिए या बोलिए। वह सही अंग्रेज़ी में आएगा।', none: 'कोई आम गलती नहीं मिली।', note: 'यह आम गलतियाँ ही पकड़ता है, हर गलती नहीं।', bad: n => n === 1 ? '1 गलती मिली' : `${n} गलतियाँ मिलीं`, fixed: 'सही वाक्य', mean: 'अर्थ', gt: 'Google Translate में अर्थ देखिए', box: 'आपका वाक्य', tryOne: 'आज़माइए:',
  tmLead: 'कौन, काम और समय चुनिए। वाक्य अपने आप बदलेगा।', who: 'कौन?', act: 'कौन सा काम?', sign: 'कैसा वाक्य?', signs: ['हाँ', 'नहीं', 'सवाल'], times: ['भूत', 'वर्तमान', 'भविष्य'], kinds: ['सामान्य', 'चल रहा है', 'हो चुका है', 'कुछ समय से'], when: 'कब?', rule: 'नियम', tmPlay: 'Tense खेल', tmPlayP: 'अर्थ देखकर सही वाक्य चुनिए। 10 सवाल।', pick: w => `अंग्रेज़ी में कहिए: “${w}”`, parts: ['कर्ता', 'helping verb', 'not', 'मुख्य क्रिया', 'बाकी हिस्सा'],
  revNone: 'पहले एक पाठ पूरा कीजिए। फिर यहाँ दोहरा सकेंगे।', roundT: 'अभ्यास पूरा!', more10: '10 सवाल और', script: 'पहले बातचीत पढ़िए', gameT: 'खेल पूरा!', wordsIn: 'शब्दों के अर्थ', starGot: 'एक तारा मिला!', starNo: '60% सही होने पर तारा मिलेगा।', tapMic: 'बोलने के लिए माइक छुइए', cutIn: 'बीच में बोलना हो तो माइक छुइए', endMic: 'बोल चुके हों तो माइक छुइए', looking: 'माइक जाँचा जा रहा है…', typeIt: 'लिखिए', toChrome: 'Chrome में खोलिए',
  help: {
    denied: ['माइक की अनुमति बंद है', 'ऊपर वेबसाइट के पते के बाईं ओर वाला निशान छुइए।', 'Permissions खोलिए और Microphone को Allow कीजिए।', 'फिर भी न चले तो फ़ोन की Settings में Apps, Chrome, Permissions, Microphone खोलकर Allow कीजिए।', 'यहाँ लौटकर माइक फिर छुइए।'],
    deniedI: ['माइक की अनुमति बंद है', 'iPhone की Settings में Apps, Safari, Microphone खोलकर Allow चुनिए।', 'यह पेज फिर खोलिए और माइक छुइए।'],
    busy: ['माइक अभी किसी दूसरे ऐप के पास है', 'फ़ोन कॉल, WhatsApp कॉल या आवाज़ सुनने वाला दूसरा ऐप बंद कीजिए।', 'फिर यहाँ माइक छुइए।'],
    google: ['Google ऐप को माइक की अनुमति चाहिए', 'Chrome आपकी बोली Google ऐप की मदद से समझता है।', 'फ़ोन की Settings में Apps, Google, Permissions, Microphone खोलकर Allow कीजिए।', 'यहाँ लौटकर माइक फिर छुइए।'],
    siri: ['iPhone में Siri बंद है', 'Safari आपकी बोली Siri की मदद से समझता है। iPhone की Settings में Siri चालू कीजिए।', 'यहाँ लौटकर माइक फिर छुइए।'],
    net: ['बोली समझने वाली सेवा नहीं मिली', 'इंटरनेट देखिए और माइक फिर छुइए।', 'फिर भी न चले तो यह वेबसाइट Chrome में खोलिए।'],
    app: ['यह पेज किसी दूसरे ऐप के अंदर खुला है', 'यहाँ माइक नहीं चलता। वेबसाइट Chrome में खोलिए।'],
    other: ['यह ब्राउज़र बोली नहीं समझता', 'बात करने के लिए वेबसाइट Chrome में खोलिए। यहाँ आप लिखकर जवाब दे सकते हैं।'],
    odia: ['यह फ़ोन ओड़िया बोली नहीं समझ पाया', '“हिन्दी” चुनकर हिंदी में बोलिए, या ओड़िया में लिखिए।'],
    nomic: ['माइक नहीं मिला', 'इस डिवाइस में माइक लगाइए, या लिखकर जवाब दीजिए।'],
    quiet: ['कुछ सुनाई नहीं दिया', 'माइक चालू है। फ़ोन पास लाकर थोड़ा ज़ोर से बोलिए।', 'फिर बोलने के लिए माइक छुइए।']
  },
  any: { go: 'अंग्रेज़ी में दिखाइए', by: 'किस भाषा में बोलेंगे?', in: 'अंग्रेज़ी में', work: 'अनुवाद हो रहा है…', need: m => `अनुवाद के लिए एक बार ${m} MB का डाउनलोड चाहिए`, needP: 'इसके बाद अनुवाद बिना इंटरनेट के भी चलेगा। आप जो लिखते हैं, वह आपके फ़ोन से बाहर नहीं जाता।', get: 'डाउनलोड कीजिए', no: 'अभी नहीं', got: p => `${p}% आ गया`, cut: 'डाउनलोड पूरा नहीं हुआ। इंटरनेट देखकर बटन फिर छुइए।', bad: 'अभी अनुवाद नहीं हो पाया।', old: 'इस ब्राउज़र में अनुवाद नहीं चलता। Chrome को अपडेट कीजिए।', google: 'Google Translate में खोलिए', note: 'यह अनुवाद मशीन करती है, कभी-कभी गलत भी हो सकता है।', swap: (a, b) => `“${a}” को “${b}” कीजिए`, now: 'अब इसे बोलकर देखिए', right: 'सही वाक्य:', back: 'अब इसका जवाब दीजिए।' },
  free: {
    t: 'खुली बातचीत', p: 'जो मन में आए, कहिए। साथी जवाब देगा और सवाल पूछेगा।', lead: 'यहाँ कोई तय जवाब नहीं है। अंग्रेज़ी, हिंदी या ओड़िया में जो चाहें कहिए। सही अंग्रेज़ी दिखेगी, और साथी बात आगे बढ़ाएगा।', rest: 'जगह के हिसाब से बातचीत',
    pick: 'किस विषय पर बात करेंगे?', pickP: 'चुनना ज़रूरी नहीं है', own: 'साथी जो पूछे', any: 'अब आप कहिए, जो चाहें', ideas: 'क्या कहूँ?', ideasT: 'ऐसे कह सकते हैं', topic: 'विषय बदलिए', end: 'ख़त्म कीजिए',
    fix: n => `${n} सुधार`, was: 'आपने कहा था:', note: 'यह साथी एक प्रोग्राम है, इंसान नहीं। वह आसान अंग्रेज़ी वाक्य समझता है, पर हर बात नहीं। आप जो लिखते हैं, वह आपके फ़ोन से बाहर नहीं जाता।', knows: 'साथी को याद है:', topics: n => `${n} विषय`, forget: 'यह सब भुला दीजिए',
    n: (a, b) => `आपने ${a} वाक्य कहे। उनमें से ${b} पूरी तरह सही अंग्रेज़ी में थे।`, keep: 'ये वाक्य याद रखिए', few: n => `स्टार के लिए ${n} वाक्य और कहिए।`
  },
  vo: { t: 'आवाज़', who: 'कौन बात करे?', whos: ['महिला', 'पुरुष'], how: 'कौन सी अंग्रेज़ी?', hows: ['भारतीय', 'ब्रिटिश', 'अमेरिकन'], now: (a, b) => `${a}, ${b} अंग्रेज़ी`, hear: 'नमूना सुनिए', note: 'पुरुष की आवाज़ बातचीत में सुनाई देगी। पाठ हमेशा महिला की आवाज़ में।' },
  name: 'आपका नाम (अंग्रेज़ी में)', save: 'चित्र सहेजिए', share: 'शेयर कीजिए', certNote: 'यह Study Chakra कोर्स का प्रमाण-पत्र है, सरकारी प्रमाण-पत्र नहीं। नाम केवल आपके फ़ोन में रहता है।', certNo: n => `Level\u00a0${n} की परीक्षा पास करने पर प्रमाण-पत्र मिलेगा।`,
  close: 'बंद कीजिए', langN: 'भाषा', soundN: 'खेल की आवाज़', notHere: 'यह पाठ नहीं मिला', tShut: n => `Level\u00a0${n} की परीक्षा अभी बंद है`, tMore: 'परीक्षा की स्क्रीन और समय बदलिए', tStart: (n, all) => `25 सवाल, 25 मिनट। 15 सही होने पर पास${n < all ? ` और Level\u00a0${n + 1} खुलेगा` : ''}। गलत जवाब पर नंबर नहीं कटेंगे।`, tWin: n => `शाबाश! आपने Level\u00a0${n} पास कर लिया।`, tWinP: (n, end) => end ? 'पूरा कोर्स पूरा हुआ। अपना प्रमाण-पत्र लीजिए।' : `Level\u00a0${n + 1} अब खुला है।`, tGo: n => `Level\u00a0${n} शुरू कीजिए`, tLose: k => `पास होने के लिए ${k} सही जवाब और चाहिए। ये पाठ फिर पढ़िए, फिर परीक्षा दोबारा दीजिए।`, tKeep: n => `Level\u00a0${n} पहले से पास है, इसलिए अगला स्तर खुला रहेगा।`,
  owner: 'आप owner हैं, इसलिए सब स्तर खुले हैं।', failT: 'पाठ लोड नहीं हुआ', failP: 'इंटरनेट देखकर फिर कोशिश कीजिए।', reload: 'फिर कोशिश कीजिए'
};
export const WORDS = { or: OR, hi: HI }, T = WORDS[lang];

// ---------- small pieces ----------
// English words inside an Odia or Hindi text stand out. They are found by their letters.
const LOCAL = /[\u0900-\u097F\u0B00-\u0B7F]/;
export const mark = s => !LOCAL.test(s) ? `<span lang="en">${esc(s)}</span>` : String(s).split(/([A-Za-z](?:[A-Za-z0-9 ’'.,?!/+=:-]*[A-Za-z0-9’?!.])?)/).map((x, i) => i % 2 ? `<b lang="en">${esc(x)}</b>` : esc(x)).join('');
export const lamp = (cls = '') => `<svg class="lamp ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path class="fl" d="M12 1.500C15.500 5.500 16.500 8 15.300 10.800A3.700 3.700 0 0 1 8.700 10.800C7.500 8 9.500 5.500 12 1.500z"/><path class="in" d="M12 6.500c1.500 2 1.700 3.300 1 4.600a1.300 1.300 0 0 1-2 0c-.7-1.300-.4-2.600 1-4.600z"/><path class="bowl" d="M2 14.500h20c-.5 5-4.500 8-10 8s-9.500-3-10-8z"/></svg>`;
export const star = on => `<svg class="star${on ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.800l2.800 5.800 6.400.9-4.600 4.500 1.100 6.400L12 17.400l-5.700 3 1.100-6.400L2.800 9.500l6.400-.9z"/></svg>`;
export const STARS = ['g', 'q', 's'];
export const stars = id => { const n = e.stars[id]?.length || 0; return `<span class="stars" role="img" aria-label="${T.stars(n)}">${STARS.map(k => star(C.has(e, id, k))).join('')}</span>`; };
export const save = () => store.save();
export function addStar(id, k) { if (C.has(e, id, k)) return false; e.stars[id] = (e.stars[id] || '') + k; save(); return true; }
export const pickOne = a => a[Math.floor(Math.random() * a.length)];
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const langSwitch = () => `<fieldset class="seg en-lang"><legend class="sr">${T.langN}</legend>${[['or', 'ଓଡ଼ିଆ'], ['hi', 'हिन्दी']].map(([v, n]) => `<label><input type="radio" name="lang" value="${v}" ${v === lang ? 'checked' : ''}><span lang="${v}">${n}</span></label>`).join('')}</fieldset>`;
const turnTo = v => { e.lang = v; save(); hush(); stop(); location.reload(); };
export function wireLang() { $$('[name=lang]').forEach(r => r.onchange = () => turnTo(r.value)); $('#lang')?.addEventListener('click', () => turnTo(lang === 'hi' ? 'or' : 'hi')); }

// Tap English text to hear it. The second tap on the same text is slow.
let lastSaid = null;
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-say]'); if (!b) return;
  const slow = b.dataset.slow === '1' || lastSaid === b && !b.dataset.slow; lastSaid = slow ? null : b; speakOn(b, b.dataset.say, slow);
});
export async function speakOn(el, text, slow) { $$('.speaking').forEach(x => x.classList.remove('speaking')); el.classList.add('speaking'); const ok = await say(text, slow); el.classList.remove('speaking'); return ok; }

// The roof of Konark in steps, in a box of 360 x 364: one tier for a level, one lamp for a lesson. Drawn on the course page and on the certificate.
export const tier = (i, n) => {
  const w = 340 - i * 33, x = (360 - w) / 2, b = 334 - i * 46, top = Math.ceil(n / 2), gap = (w - 66) / top;
  return { x, b, d: `M${x + 5} ${b}V${b - 33}L${x + 12} ${b - 40}H${x + w - 12}L${x + w - 5} ${b - 33}V${b}Z`, eave: `M${x - 2} ${b + 1}h${w + 4}v4h-${w + 4}z`, lamps: Array.from({ length: n }, (_, k) => { const r = k < top ? 0 : 1, j = r ? k - top : k; return [+(x + 36 + gap * (j + (r ? .5 : 0)) + gap / 2).toFixed(1), b - 36 + r * 17]; }) };
};
export const ROOF = { flag: 'M181 5h25l-7 6.500 7 6.500h-25z', pole: 'M180 4v20', crown: 'M175 24h10c6 3 6 9 1 12h-12c-5-3-5-9 1-12zM160 42c2-6 38-6 40 0zM146 42h68c9 4 9 11 0 15h-68c-9-4-9-11 0-15zM156 57h48v7h-48z', ribs: 'M154 42c-3 5-3 10 0 15M167 42c-2 5-2 10 0 15M180 42v15M193 42c2 5 2 10 0 15M206 42c3 5 3 10 0 15', plinth: 'M2 343h356v20H2z', wheels: [24, 102, 180, 258, 336].map(x => `M${x - 9.5} 352a9.500 9.500 0 1 0 19 0a9.500 9.500 0 1 0-19 0zM${x} 342.500v19M${x - 9.5} 352h19M${x - 6.7} 345.300l13.400 13.400M${x + 6.7} 345.300l-13.400 13.400`).join(''), bowl: 'M2 14.500h20c-.5 5-4.500 8-10 8s-9.500-3-10-8z', flame: 'M12 0C16 5 17.200 8 15.800 11A4.200 4.200 0 0 1 8.200 11C6.800 8 8 5 12 0z', core: 'M12 6c1.600 2.200 1.800 3.500 1.100 4.900a1.300 1.300 0 0 1-2.200 0c-.7-1.400-.5-2.700 1.100-4.900z' };

// ---------- whose voice reads ----------
// Shown wherever something is read aloud. Every change is heard at once.
const HELLO = 'Hello! I am your English friend. Shall we talk?';
const nowVoice = () => { const v = voice(); return T.vo.now(T.vo.whos[v.who === 'm' ? 1 : 0], T.vo.hows[HOW.indexOf(v.how)]); };
export const voiceBox = (open = false) => {
  if (!canSay) return ''; const v = voice(), seg = (name, title, keys, labels) => `<fieldset class="seg"><legend>${title}</legend>${keys.map((k, i) => `<label><input type="radio" name="vo-${name}" value="${k}"${v[name] === k ? ' checked' : ''}><span>${labels[i]}</span></label>`).join('')}</fieldset>`;
  return `<details class="group en-vo"${open ? ' open' : ''}><summary><span><h3>${T.vo.t}</h3><small>${nowVoice()}</small></span>${icon('chev', 'chev')}</summary><div class="en-set">${seg('who', T.vo.who, ['f', 'm'], T.vo.whos)}${seg('how', T.vo.how, HOW, T.vo.hows)}<p><button type="button" class="en-hear" data-say="${HELLO}">${ic('say')}<span>${T.vo.hear}</span></button></p><p class="hint">${T.vo.note}</p></div></details>`;
};
document.addEventListener('change', ev => {
  const i = ev.target.closest('.en-vo input, .en-how input'); if (!i) return; const k = i.name.split('-')[1], card = i.closest('.en-card'); setVoice({ [k]: i.value }); $$('.en-vo summary small').forEach(x => { x.textContent = nowVoice(); });
  $$('.en-vo input, .en-how input').forEach(x => { if (x.name.endsWith(`-${k}`)) x.checked = x.value === i.value; }); $$('.en-card').forEach(x => x.dispatchEvent(new Event('sc:voice'))); say(card ? $('.en-fixed', card).dataset.say : HELLO);
});

// ---------- the screen of a lesson, talk or round ----------
export function frame({ title, sub = '', back = 'english.html', steps = '', tone = 'blue', langs }) {
  hush(); stop(); document.body.classList.add('play'); document.body.classList.remove('calling'); main.dataset.tone = tone; main.className = ''; document.documentElement.scrollTop = 0;
  main.innerHTML = `<div class="bar en-bar"><div class="wrap"><a class="icon-btn" href="${back}" aria-label="${T.close}">${icon('x')}</a><div class="t"><b>${title}</b><small>${sub}</small></div>${langs ? `<button class="btn line sm" id="lang" lang="${lang === 'hi' ? 'or' : 'hi'}">${lang === 'hi' ? 'ଓଡ଼ିଆ' : 'हिन्दी'}</button>` : ''}<button class="icon-btn" id="snd" aria-pressed="${sound.on}" aria-label="${T.soundN}">${ic(sound.on ? 'say' : 'mute')}</button></div>${steps}<div class="strip"><i id="prog" style="width:0"></i></div></div>
<div class="wrap en-st" id="st"></div><div class="ctl"><div class="wrap"><span id="left"></span><span class="grow"></span><button class="btn" id="go"></button></div></div><div class="sr" id="live" role="status"></div>`;
  wireLang(); $('#snd').onclick = ev => { sound.on = !sound.on; e.quiet = !sound.on; save(); const b = ev.currentTarget; b.setAttribute('aria-pressed', sound.on); b.innerHTML = ic(sound.on ? 'say' : 'mute'); if (sound.on) chime('tap'); };
}
// A page of the course outside a lesson: the header and footer of the website stay
export function page({ title, lead = '', tone = 'blue', langs = true }) {
  hush(); stop(); document.body.classList.remove('play', 'calling'); main.dataset.tone = tone; main.className = 'wrap en-page';
  main.innerHTML = `<div class="crumbs"><a href="english.html">${T.title}</a></div><header class="page-head en-head"><div><h1 tabindex="-1">${title}</h1>${lead ? `<p>${lead}</p>` : ''}</div>${langs ? langSwitch() : ''}</header><div id="st"></div><div class="sr" id="live" role="status"></div>`; wireLang();
}
export const go = (text, fn, off) => { const b = $('#go'); b.hidden = !text; b.textContent = text || ''; b.disabled = !!off; b.onclick = fn; };
export const left = html => { $('#left').innerHTML = html || ''; };
export const progress = p => { $('#prog').style.width = `${Math.min(100, p * 100)}%`; };
export const live = t => { $('#live').textContent = t; };
addEventListener('keydown', ev => {
  if (!document.body.classList.contains('play') || $('dialog[open]') || /INPUT|TEXTAREA/.test(ev.target.tagName) && ev.target.type !== 'radio') return;
  const b = $('#go'); if (ev.key === 'Enter' && ev.target.tagName !== 'BUTTON' && ev.target.tagName !== 'A' && b && !b.hidden && !b.disabled) { ev.preventDefault(); b.click(); }
  if (/^[1-4]$/.test(ev.key) && !ev.ctrlKey && !ev.metaKey && !ev.altKey) $$('#st .opts .opt:not(:disabled)')[ev.key - 1]?.click();
});

// ---------- a round of questions: a wrong one comes back at the end ----------
// "list" has questions with { id, q, o, a, why, say, where, redo() }; done(right, total) gets only the first tries
export function round(list, done) {
  const total = list.length, queue = [...list]; let right = 0, row = 0, at = 0;
  const show = () => {
    if (!queue.length) return done(right, total);
    const q = queue.shift(), second = q.second; if (!second) at++; progress((at - 1) / total);
    const talk = q.say && canSay;
    $('#st').innerHTML = `<section class="en-q"><p class="qno">${second ? `<span class="badge">${T.again}</span>` : `<span>${N(at)} / ${N(total)}</span>`}${row > 2 ? `<span class="en-row">${lamp('lit')}${T.row(row)}</span>` : ''}</p>
<h2 class="qtext" id="qt" tabindex="-1">${mark2(q.q)}</h2>${talk ? `<button type="button" class="en-hear" data-say="${esc(q.say)}">${ic('say')}<span>${T.listen}</span></button>` : ''}
<div class="opts" role="group" aria-labelledby="qt">${q.o.map((o, i) => `<button type="button" class="opt" data-i="${i}"><span class="k">${'ABCD'[i]}</span><span>${mark2(o)}</span><em></em></button>`).join('')}</div><div id="after"></div></section>`;
    left(''); go(T.next, show, true); $('#qt').focus({ preventScroll: true }); scrollTo(0, 0);
    if (talk) setTimeout(() => $('.en-hear') && speakOn($('.en-hear'), q.say), 250);
    $('#st .opts').onclick = ev => {
      const b = ev.target.closest('.opt'); if (!b || b.disabled) return; const i = +b.dataset.i, ok = i === q.a;
      $$('#st .opt').forEach((x, j) => { x.disabled = true; if (j === q.a) { x.classList.add('right'); $('em', x).innerHTML = ic('ok'); } else if (j === i) { x.classList.add('wrong'); $('em', x).innerHTML = icon('x'); } });
      store.recordAnswer({ correct: ok, where: q.where });
      if (!second) { if (ok) right++; }
      if (ok) { row++; e.miss = e.miss.filter(x => x !== q.key); } else { row = 0; if (q.key && !e.miss.includes(q.key)) e.miss.push(q.key); if (e.miss.length > 200) e.miss.shift(); const r = q.redo?.(); if (r) queue.push({ ...q, ...r, second: true }); }
      save(); chime(ok ? 'right' : 'wrong'); if (navigator.vibrate && !ok) navigator.vibrate(60);
      $('#after').innerHTML = `<div class="why ${ok ? '' : 'miss'}"><b>${ok ? pickOne(T.good) : T.nope}</b>${mark(q.why)}${!ok && !second && queue.at(-1)?.second ? `<br><small>${T.back}</small>` : ''}</div>`; live($('#after').textContent);
      // the finished sentence is read aloud, so the ear learns it too
      const full = ok && !talk && C.finished(q); if (full) say(full);
      progress(at / total); go(queue.length ? T.next : T.finish, show); $('#go').focus({ preventScroll: true }); $('#after').scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
    };
  };
  show();
}
// A question may hold a gap. It is drawn as a line, not as many low dashes.
const mark2 = s => mark(s).replace(/_{3,}/g, '<u class="en-gap"><span class="sr">blank</span></u>');

// ---------- a little joy ----------
export function confetti() {
  if (calm()) return; const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  const col = ['#ffc629', '#cf2e1e', '#2338c4', '#0b7650', '#ffffff', '#8c1d68'];
  box.innerHTML = Array.from({ length: 64 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${col[i % 6]};--d:${(Math.random() * .7).toFixed(2)}s;--t:${(1.8 + Math.random() * 1.6).toFixed(2)}s;--x:${Math.round(Math.random() * 160 - 80)}px;--r:${Math.round(Math.random() * 900 - 450)}deg;${i % 3 ? '' : 'border-radius:50%;'}"></i>`).join('');
  document.body.append(box); setTimeout(() => box.remove(), 4200);
}
