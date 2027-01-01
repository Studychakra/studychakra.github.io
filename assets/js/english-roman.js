// Hindi in English letters, as people type it in a chat ("mujhe pani chahiye"), to Hindi letters for the translator.
// The words come from the word list of the translation model. Every word gets a key that forgives the usual ways of spelling, and the most frequent word with that key wins.

// What a chat writes its own way, or what several words share
const OWN = {
  h: 'है', hai: 'है', he: 'है', hei: 'है', hain: 'हैं', hein: 'हैं', hen: 'हैं', hoon: 'हूँ', hun: 'हूँ', hu: 'हूँ', hoo: 'हूँ', ho: 'हो', main: 'मैं', mai: 'मैं', mein: 'में', me: 'में', men: 'में', mne: 'मैंने', maine: 'मैंने', meine: 'मैंने', mene: 'मैंने',
  mujhe: 'मुझे', muje: 'मुझे', mujhko: 'मुझको', mera: 'मेरा', meri: 'मेरी', mere: 'मेरे', hum: 'हम', ham: 'हम', hame: 'हमें', hamein: 'हमें', humein: 'हमें', hume: 'हमें', humko: 'हमको', hamara: 'हमारा', humara: 'हमारा', hamari: 'हमारी', humari: 'हमारी', hamare: 'हमारे', humare: 'हमारे', humne: 'हमने', hamne: 'हमने',
  tu: 'तू', tum: 'तुम', tumhe: 'तुम्हें', tumko: 'तुमको', tumhara: 'तुम्हारा', tumhari: 'तुम्हारी', tumhare: 'तुम्हारे', tumne: 'तुमने', tera: 'तेरा', teri: 'तेरी', tere: 'तेरे', tujhe: 'तुझे', aap: 'आप', ap: 'आप', aapko: 'आपको', apko: 'आपको', aapka: 'आपका', apka: 'आपका', aapki: 'आपकी', apki: 'आपकी', aapke: 'आपके', apke: 'आपके', aapne: 'आपने', aapse: 'आपसे', apse: 'आपसे', apna: 'अपना', apni: 'अपनी', apne: 'अपने',
  wo: 'वह', woh: 'वह', vo: 'वह', voh: 'वह', vah: 'वह', ye: 'यह', yeh: 'यह', yah: 'यह', yaha: 'यहाँ', yahan: 'यहाँ', yahaan: 'यहाँ', waha: 'वहाँ', wahan: 'वहाँ', vaha: 'वहाँ', vahan: 'वहाँ', kaha: 'कहाँ', kahan: 'कहाँ', kahaan: 'कहाँ', jaha: 'जहाँ', jahan: 'जहाँ', uska: 'उसका', uski: 'उसकी', uske: 'उसके', usko: 'उसको', use: 'उसे', usse: 'उससे', usne: 'उसने', iska: 'इसका', iski: 'इसकी', isko: 'इसको', ise: 'इसे', unka: 'उनका', unki: 'उनकी', unke: 'उनके', unko: 'उनको', unhe: 'उन्हें', unhone: 'उन्होंने', inka: 'इनका',
  kya: 'क्या', kia: 'क्या', kyu: 'क्यों', kyo: 'क्यों', kyun: 'क्यों', kyon: 'क्यों', kyoon: 'क्यों', kiu: 'क्यों', kaise: 'कैसे', kese: 'कैसे', kaisa: 'कैसा', kesa: 'कैसा', kaisi: 'कैसी', kesi: 'कैसी', kab: 'कब', kon: 'कौन', kaun: 'कौन', kitna: 'कितना', kitne: 'कितने', kitni: 'कितनी', kiska: 'किसका', kisko: 'किसको', kisne: 'किसने', kuch: 'कुछ', kuchh: 'कुछ', koi: 'कोई', sab: 'सब', sabko: 'सबको',
  nahi: 'नहीं', nahin: 'नहीं', nhi: 'नहीं', nai: 'नहीं', nahee: 'नहीं', na: 'ना', mat: 'मत', haan: 'हाँ', han: 'हाँ', haa: 'हाँ', ji: 'जी', ka: 'का', ki: 'की', ke: 'के', k: 'के', ko: 'को', se: 'से', ne: 'ने', par: 'पर', pe: 'पर', per: 'पर', tak: 'तक', aur: 'और', or: 'और', ar: 'और', bhi: 'भी', bi: 'भी', hi: 'ही', to: 'तो', toh: 'तो', agar: 'अगर', lekin: 'लेकिन', magar: 'मगर', phir: 'फिर', fir: 'फिर', abhi: 'अभी', ab: 'अब', kal: 'कल', aaj: 'आज', aj: 'आज', jab: 'जब', tab: 'तब', isliye: 'इसलिए', kyuki: 'क्योंकि', kyunki: 'क्योंकि', kyonki: 'क्योंकि', liye: 'लिए', lie: 'लिए', lia: 'लिया', liya: 'लिया',
  kar: 'कर', kr: 'कर', karna: 'करना', krna: 'करना', karta: 'करता', krta: 'करता', karti: 'करती', karte: 'करते', krte: 'करते', karo: 'करो', kro: 'करो', karunga: 'करूँगा', karungi: 'करूँगी', krunga: 'करूँगा', karenge: 'करेंगे', krenge: 'करेंगे', karega: 'करेगा', karegi: 'करेगी', karoge: 'करोगे', kiya: 'किया', raha: 'रहा', rha: 'रहा', rahi: 'रही', rhi: 'रही', rahe: 'रहे', rhe: 'रहे', tha: 'था', thi: 'थी', the: 'थे', thin: 'थीं', hoga: 'होगा', hogi: 'होगी', honge: 'होंगे', hona: 'होना', hua: 'हुआ', hui: 'हुई', hue: 'हुए',
  gaya: 'गया', gya: 'गया', gayi: 'गई', gai: 'गई', gaye: 'गए', gae: 'गए', jana: 'जाना', jaana: 'जाना', jao: 'जाओ', jaunga: 'जाऊँगा', jaungi: 'जाऊँगी', jayenge: 'जाएँगे', jaenge: 'जाएँगे', jayega: 'जाएगा', jaega: 'जाएगा', jayegi: 'जाएगी', jaye: 'जाए', aana: 'आना', ana: 'आना', aao: 'आओ', ao: 'आओ', aunga: 'आऊँगा', aaunga: 'आऊँगा', aaungi: 'आऊँगी', ayega: 'आएगा', aayega: 'आएगा', aayegi: 'आएगी', ayegi: 'आएगी', aaya: 'आया', aya: 'आया', aayi: 'आई', ayi: 'आई', aaye: 'आए', aye: 'आए', dena: 'देना', do: 'दो', dedo: 'दे दो', dijiye: 'दीजिए', kijiye: 'कीजिए', lijiye: 'लीजिए', lena: 'लेना', diya: 'दिया', dia: 'दिया', dunga: 'दूँगा', dungi: 'दूँगी', lunga: 'लूँगा', lungi: 'लूँगी',
  chahiye: 'चाहिए', chaiye: 'चाहिए', chahie: 'चाहिए', chahiy: 'चाहिए', chahta: 'चाहता', chahti: 'चाहती', sakta: 'सकता', sakti: 'सकती', sakte: 'सकते', skta: 'सकता', skti: 'सकती', skte: 'सकते', achha: 'अच्छा', acha: 'अच्छा', accha: 'अच्छा', achhi: 'अच्छी', achi: 'अच्छी', acchi: 'अच्छी', achhe: 'अच्छे', ache: 'अच्छे', acche: 'अच्छे', thik: 'ठीक', theek: 'ठीक', thk: 'ठीक', bahut: 'बहुत', bhut: 'बहुत', bahot: 'बहुत', bohot: 'बहुत', bohat: 'बहुत', zyada: 'ज़्यादा', jyada: 'ज़्यादा', thoda: 'थोड़ा', thodi: 'थोड़ी', dost: 'दोस्त', din: 'दिन', raat: 'रात', rat: 'रात', subah: 'सुबह', sham: 'शाम', shaam: 'शाम', ghar: 'घर', paani: 'पानी', pani: 'पानी', khana: 'खाना', peena: 'पीना', naam: 'नाम', nam: 'नाम', kaam: 'काम', kam: 'काम', log: 'लोग', ek: 'एक', do2: 'दो', teen: 'तीन', char: 'चार', chaar: 'चार', paanch: 'पाँच', panch: 'पाँच', saal: 'साल', sal: 'साल', sath: 'साथ', saath: 'साथ', pas: 'पास', paas: 'पास', bad: 'बाद', baad: 'बाद', pehle: 'पहले', pahle: 'पहले', phele: 'पहले',
  bolna: 'बोलना', batao: 'बताओ', btao: 'बताओ', bata: 'बता', pata: 'पता', pta: 'पता', samajh: 'समझ', smjh: 'समझ', padhna: 'पढ़ना', padna: 'पढ़ना', padhai: 'पढ़ाई', likhna: 'लिखना', sikhna: 'सीखना', seekhna: 'सीखना', sunna: 'सुनना', dekhna: 'देखना', bhai: 'भाई', behen: 'बहन', bahan: 'बहन', maa: 'माँ', ma: 'माँ', papa: 'पापा', pitaji: 'पिताजी', bharat: 'भारत', plz: 'कृपया', pls: 'कृपया', kripya: 'कृपया', shukriya: 'शुक्रिया', dhanyavad: 'धन्यवाद', dhanyawad: 'धन्यवाद', namaste: 'नमस्ते', namaskar: 'नमस्कार'
};
// Words that show that a text in English letters is Hindi, and words that show that it is English. Words of both languages (main, me, to, the, do, he ...) are in neither.
const HINDI = new Set('hai hain hoon hun hu mujhe muje mera meri mere hum tum tumhara tumhe aap aapka apka aapko kya kyu kyun kyo kyon kaise kese kab kahan kaha kaun kitna kitne kuch koi nahi nahin nhi ka ki ke ko mein mai aur bhi raha rahi rahe rha rhi rhe tha thi gaya gayi gaye karna karo karta karti karte kiya chahiye chaiye sakta sakti sakte acha accha achha thik theek bahut bohot wo woh yeh ye yaha yahan waha wahan abhi aaj kal agar lekin phir fir jab tab liye kyuki kyunki mat haan maine usne tumne hamara humara apna apni apne uska uski unka iska isko usko batao jana jaana khana paani pani ghar naam kaam nam ho hoga hogi tha'.split(' '));
const ENGLISH = new Set('the is are am was were i you your my his her it its we they them their this that these those a an of in on at for with from and but not what where when why how who which will would can could should have has had does did been being be there here very good please if because about than then as by so much many more some any no yes'.split(' '));
export function isRoman(text) { const w = text.toLowerCase().match(/[a-z']+/g) || []; let h = 0, e = 0; for (const x of w) { if (HINDI.has(x)) h++; else if (ENGLISH.has(x)) e++; } return h > e; }

// ---------- keys ----------
const CON = { क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'n', च: 'c', छ: 'c', ज: 'j', झ: 'jh', ञ: 'n', ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'f', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v', श: 'sh', ष: 'sh', स: 's', ह: 'h', ळ: 'l' };
const VOW = { अ: 'a', आ: 'a', इ: 'i', ई: 'i', उ: 'u', ऊ: 'u', ऋ: 'ri', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', ऑ: 'o', ऍ: 'e', 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e' };
const tidy = s => s.replace(/(.)\1+/g, '$1').replace(/iy(?=[aeou])/g, 'i').replace(/([aeiou])y(?=e)/g, '$1');
// A Hindi word as it sounds: the silent "a" is left out
function soundOf(w) {
  const u = []; w = w.normalize('NFD').replace(/\u093c/g, '');
  for (const c of w) {
    if (CON[c]) u.push([CON[c], 'A']); else if (c === '\u094d') { if (u.length) u[u.length - 1][1] = ''; } else if (VOW[c]) { const l = u[u.length - 1]; if (c >= '\u093e' && c <= '\u094c' && l) l[1] = VOW[c]; else u.push(['', VOW[c]]); } else if (/[\u0901\u0902]/.test(c)) u.push(['n', '']); else if (c === '\u0903') u.push(['h', '']);
  }
  const last = u[u.length - 1]; if (last && last[1] === 'A' && u.length > 1) last[1] = '';
  for (let i = u.length - 2; i > 0; i--) if (u[i][1] === 'A' && u[i][0] && u[i - 1][1] && u[i + 1][0] && u[i + 1][1] && u[i][0] !== 'n' | 1 && u[i + 1][0] !== '') u[i][1] = '';
  return u.map(([c, v]) => c + (v === 'A' ? 'a' : v)).join('');
}
export const keyOf = w => tidy(soundOf(w));
export const typedKey = w => tidy(w.toLowerCase().replace(/[^a-z]/g, '').replace(/chh?/g, 'c').replace(/ph/g, 'f').replace(/w/g, 'v').replace(/z/g, 'j').replace(/q/g, 'k').replace(/x/g, 'ks').replace(/aa/g, 'a').replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/ou/g, 'au').replace(/ck/g, 'k'));
const loose = k => k.replace(/([kgtdbjs])h/g, '$1').replace(/n$/, '').replace(/ai/g, 'e').replace(/au/g, 'o').replace(/m(?=[bp])/g, 'n').replace(/v/g, 'b');

// words: the Hindi words of the model, the most frequent first
export function roman(words) {
  const exact = new Map(), wide = new Map(); words.forEach((w, i) => { const k = keyOf(w); if (!exact.has(k)) exact.set(k, [w, i]); const l = loose(k); if (!wide.has(l)) wide.set(l, [w, i]); });
  const own = new Map(Object.entries(OWN));
  // A word that is in no list: letter by letter
  const V1 = [['aa', 'ा', 'आ'], ['ai', 'ै', 'ऐ'], ['au', 'ौ', 'औ'], ['ee', 'ी', 'ई'], ['oo', 'ू', 'ऊ'], ['a', '', 'अ'], ['e', 'े', 'ए'], ['i', 'ि', 'इ'], ['o', 'ो', 'ओ'], ['u', 'ु', 'उ']], C1 = [['chh', 'छ'], ['kh', 'ख'], ['gh', 'घ'], ['ch', 'च'], ['jh', 'झ'], ['th', 'थ'], ['dh', 'ध'], ['ph', 'फ'], ['bh', 'भ'], ['sh', 'श'], ['k', 'क'], ['q', 'क'], ['g', 'ग'], ['c', 'क'], ['j', 'ज'], ['z', 'ज़'], ['t', 'त'], ['d', 'द'], ['n', 'न'], ['p', 'प'], ['f', 'फ'], ['b', 'ब'], ['m', 'म'], ['y', 'य'], ['r', 'र'], ['l', 'ल'], ['v', 'व'], ['w', 'व'], ['s', 'स'], ['h', 'ह'], ['x', 'क्स']];
  const spell = w => {
    let out = '', i = 0, con = false; while (i < w.length) {
      const c = C1.find(x => w.startsWith(x[0], i)), v = !c && V1.find(x => w.startsWith(x[0], i)); if (c) { out += (con ? '्' : '') + c[1]; con = true; i += c[0].length; }
      else if (v) { const end = i + v[0].length === w.length; out += con ? (v[0] === 'a' && end ? 'ा' : v[0] === 'i' && end ? 'ी' : v[1]) : v[2]; con = false; i += v[0].length; } else i++;
    } return out;
  };
  const one = (w, english) => {
    const l = w.toLowerCase(); if (own.has(l)) return own.get(l);
    const k = typedKey(l), a = exact.get(k) || exact.get(k.replace(/n$/, '')); if (a && (a[1] < 4000 || !english.has(l))) return a[0]; if (english.has(l) || /^[A-Z]/.test(w)) return w;
    const b = a || wide.get(loose(k)); return b && k.length > 2 ? b[0] : spell(l);
  };
  // english: words that stay as they are, such as "office" or "bus"
  return (text, english = new Set()) => text.replace(/[A-Za-z']+/g, w => one(w, english)).replace(/\.(?=\s|$)/g, '।');
}
