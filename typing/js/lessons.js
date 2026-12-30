// Fifteen lessons from the home row to office sentences. Each one adds a few keys and uses all the earlier ones.
export const LESSONS = [
  { id: 1, name: 'First fingers at home', add: 'fj', tip: 'Find the raised marks on F and J without looking. All your fingers rest on this row.' },
  { id: 2, name: 'Middle fingers', add: 'dk', tip: 'Press with one finger and keep the others resting on their keys.' },
  { id: 3, name: 'The whole home row', add: 'asl;', tip: 'The little finger is weak at first. Press lightly and do not twist the hand.' },
  { id: 4, name: 'Reach for G and H', add: 'gh', tip: 'The first finger reaches to the side, then comes back home.' },
  { id: 5, name: 'Up to R, T, Y and U', add: 'rtyu', tip: 'Reach up and return. The hand itself does not move.' },
  { id: 6, name: 'E and I', add: 'ei', tip: 'E is the most used letter in English. Use the left middle finger every time.' },
  { id: 7, name: 'The rest of the top row', add: 'wqop', tip: 'O and P belong to the right hand, W and Q to the left.' },
  { id: 8, name: 'Down to V, B, N and M', add: 'vbnm', tip: 'B belongs to the left first finger.' },
  { id: 9, name: 'The rest of the bottom row', add: 'zxc,.', tip: 'After a comma or a full stop press space once.' },
  { id: 10, name: 'Capital letters', cap: true, tip: 'Hold Shift with the little finger of the other hand, and let it go before the next letter.' },
  { id: 11, name: 'Numbers', num: true, tip: 'Dates and amounts are where most marks are lost. Go slowly and return home after each figure.' },
  { id: 12, name: 'Punctuation', punct: true, tip: 'In the exam a word with a wrong comma may not be counted as correct.' },
  { id: 13, name: 'The most common words', words: 'common', tip: 'Type each word as one movement and not letter by letter.' },
  { id: 14, name: 'Office words', words: 'office', tip: 'These long words come up in official passages again and again.' },
  { id: 15, name: 'Office sentences', lines: true, tip: 'Read three or four words ahead of your fingers.' }
];
const COMMON = 'the of and to in is that it was for on are as with his they at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part'.split(' ');
const OFFICE = 'accommodation acknowledge address administration advertisement allowance annual appendix application appointment approval attendance authority benefit budget category certificate circular clearance commission committee compensation concerned confidential consideration correspondence declaration department deputation designation directed disciplinary district document eligible enclosed enquiry establishment examination expenditure financial forwarded furnish government grievance guidelines immediately implementation increment information instruction judgement leave letter maintenance memorandum necessary notification objection office official opportunity pension permission petition preliminary procedure promotion proposal provision receipt recommendation recruitment reference register regulation reimbursement representation requisition resolution retirement sanction schedule secretariat separately subordinate superintendent supervision telegram transfer undersigned vacancy verification'.split(' ');
const SHORT = 'a ad add ads ask as all fall falls fad fads flask flasks salad salads lad lads lass sad dad dads alas half hall halls had has hash gas glad glass flag flags gash dash lash shall slash gall hag jag sag saga lag shag high thigh fur fury hurt hut rut rust trust truth true jury guy duty dusty dirt first third shirt girl hurry truly try yard year yes yet tight right light sight fight guest great rate rare tree street letter dear deal ride side life field file filed list still useful result rule red rest least east late lake hire hill their these ready reply little listed quite quiet quit write wrote word work worker road road power paper people pope type typed typewriter export post poor proper support report quote world would short story above number member November move remove mind mine name even seven brave bring begin number noble bank branch between behind main many money month human common balance because office once since zone size sixth exact exam index citizen class copy clerk cash cause, zero, account. public. record, lakh. block, tax. fixed. cycle, price.'.split(' ');
const PUNCT = ["Sir, I am directed to say that the file is ready.", "Is the list complete? If not, send it again.", "The office (first floor) opens at 10.30 a.m.", "Please bring: a pen, two photographs and your card.", "The clerk's note says, \"Put up on Monday.\"", "Yes, the bill was paid; the receipt is enclosed.", "It is a well-known rule, isn't it?"];
const LINES = ['I am directed to refer to your letter on the subject noted above.', 'The undersigned is requested to furnish the report by the end of this month.', 'A copy is forwarded to all heads of offices for information and necessary action.', 'The proposal has been examined and the approval of the Government is conveyed.', 'Applications received after the last date will not be considered.', 'You are requested to attend the office on 12 January at 10.30 a.m.', 'The expenditure will be met from the budget provision of the current year.', 'This order takes effect immediately and until further notice.', 'The candidates must produce the original certificates at the time of verification.', 'Please acknowledge receipt of this letter.'];
const NAMES = 'Odisha Cuttack Puri Sambalpur Balasore Ganjam Koraput Angul Monday Tuesday Friday January March August October Government Secretary Collector District Act Rule Finance Home Department High Court India Delhi Kolkata'.split(' ');

const pick = a => a[Math.floor(Math.random() * a.length)];
const many = (n, f) => Array.from({ length: n }, f);
function noRepeat(n, f) { const out = []; while (out.length < n) { const w = f(); if (w !== out.at(-1)) out.push(w); } return out; }
export const upTo = id => LESSONS.filter(l => l.id <= id && l.add).map(l => l.add).join('');

function drill(fresh, known) {
  const F = [...fresh], one = () => { const a = pick(F), b = pick(F); return pick([a + a + a, a + b + a, a + a + b, a + b + b + a]); };
  const mix = () => many(3 + Math.floor(Math.random() * 3), () => Math.random() < .55 ? pick(F) : pick([...known])).join('');
  const words = SHORT.filter(w => w.length > 1 && [...w].every(c => known.includes(c)) && [...w].some(c => F.includes(c)));
  return [...noRepeat(9, one), ...noRepeat(words.length > 5 ? 8 : 16, mix), ...(words.length > 5 ? noRepeat(20, () => pick(words)) : [])].join(' ');
}
export function lessonText(l) {
  if (l.add) return drill(l.add, upTo(l.id));
  if (l.cap) return noRepeat(24, () => Math.random() < .6 ? pick(NAMES) : pick(COMMON)).join(' ');
  if (l.num) return noRepeat(26, () => pick([() => String(Math.floor(Math.random() * 9000) + 1000), () => String(Math.floor(Math.random() * 90) + 10), () => `${1 + Math.floor(Math.random() * 28)} ${pick(['January', 'April', 'July', 'October'])} 20${20 + Math.floor(Math.random() * 8)}`, () => `Rs. ${1 + Math.floor(Math.random() * 90)},${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`, () => pick(COMMON)])()).join(' ');
  if (l.punct) return noRepeat(5, () => pick(PUNCT)).join(' ');
  if (l.lines) return noRepeat(4, () => pick(LINES)).join(' ');
  return noRepeat(l.words === 'office' ? 20 : 42, () => pick(l.words === 'office' ? OFFICE : COMMON)).join(' ');
}
// Words full of the keys that go wrong. Figures and signs are mixed into words.
export function weakText(keys) {
  const low = [...new Set(keys.map(k => k.toLowerCase()))], letters = low.filter(k => /[a-z]/.test(k)), rest = keys.filter(k => !/[a-z]/i.test(k)), caps = keys.some(k => /[A-Z]/.test(k));
  const pool = [...COMMON, ...OFFICE, ...SHORT.map(w => w.replace(/\W/g, ''))].filter(w => letters.some(k => w.includes(k))).sort((a, b) => letters.filter(k => b.includes(k)).length - letters.filter(k => a.includes(k)).length).slice(0, 60);
  return noRepeat(28, () => {
    if (rest.length && (Math.random() < .35 || !pool.length)) { const r = pick(rest); return /\d/.test(r) ? pick([r + r, r + '0', '1' + r, r + '5' + r]) : pick(COMMON) + r; }
    const w = pick(pool); return caps && Math.random() < .5 ? w[0].toUpperCase() + w.slice(1) : w;
  }).join(' ');
}
