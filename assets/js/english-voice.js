// Whose voice reads in the English course: a recorded woman or man in Indian, British or American English (assets/voice, made by tools/voice).
// What was never recorded, such as a sentence of the learner, is read by the phone itself, with the one of its voices that comes closest.
import { store } from './core.js';
import { aloud } from './english-core.js';

export const HOW = ['in', 'gb', 'us'];
export const voice = () => { const e = store.english(), [how, who] = String(e.voice || '').split('-'); return { how: HOW.includes(how) ? how : 'in', who: who === 'm' ? 'm' : 'f', own: e.own || '' }; };
export function setVoice(change) { const e = store.english(), v = { ...voice(), ...change }; e.voice = `${v.how}-${v.who}`; e.own = v.own; store.save(); if (near) prepare(near); }

// ---------- recorded voices ----------
// A pack holds what one lesson or one talk reads aloud: a line of JSON [[text, bytes], ...] and then the sounds. index.json tells the packs of a text.
const BASE = 'assets/voice/', ear = typeof Audio === 'function' ? new Audio() : null, packs = new Map(); let index, near = '', link = '';
export const plays = !!ear && !!ear.canPlayType('audio/ogg; codecs=opus');
const late = (p, ms) => Promise.race([p, new Promise(ok => setTimeout(ok, ms))]);
// The same five letters for a text as in tools/voice/make.py
export function mark(text) { let h = 2166136261; for (const c of new TextEncoder().encode(text)) h = Math.imul(h ^ c, 16777619) >>> 0; return (h % 36 ** 5).toString(36).padStart(5, '0'); }
const table = () => index ||= fetch(`${BASE}index.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
  const at = new Map(); for (const [p, s] of Object.entries(d.packs)) for (let i = 0; i < s.length; i += 5) { const k = s.slice(i, i + 5); at.has(k) ? at.get(k).push(p) : at.set(k, [p]); } return { at, man: new Set(d.man) };
}).catch(() => { index = null; });
function pack(v, p) {
  const k = `${v}/${p}`; if (!packs.has(k)) packs.set(k, fetch(`${BASE}${k}.bin`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => {
    const n = new Uint8Array(b).indexOf(10), m = new Map(); let at = n + 1; for (const [t, size] of JSON.parse(new TextDecoder().decode(new Uint8Array(b, 0, n)))) { m.set(t, [at, at + size]); at += size; } return { b, m };
  }).catch(() => { packs.delete(k); }));
  return packs.get(k);
}
// The man speaks in the talks only. In a lesson the teacher is always the woman.
const whose = (t, p) => { const v = voice(); return `${v.how}-${v.who === 'm' && t.man.has(p) ? 'm' : 'f'}`; };
// The sound of a text, or nothing
async function clip(text) {
  const t = await late(table(), 4000), at = t?.at.get(mark(text)); if (!at) return null;
  const p = at.includes(near) ? near : at.find(x => packs.has(`${whose(t, x)}/${x}`)) || at[0], k = await late(pack(whose(t, p), p), 6000), x = k?.m.get(text); return x ? new Blob([k.b.slice(...x)], { type: 'audio/ogg' }) : null;
}
// Fetches what a lesson or a talk is going to read, so that it speaks at once
export async function prepare(name) { near = name; if (!plays) return; const t = await table(); if (t) for (const p of [name, 'site']) pack(whose(t, p), p); }

let end = null;
export function quiet() { if (ear && end) { ear.pause(); end(false); } }
// Resolves to true after the last sound, to false when it was stopped, to null when the browser does not play it
function play(blob, slow) {
  quiet(); if (link) URL.revokeObjectURL(link);
  return new Promise(done => {
    let timer; const over = ok => { clearTimeout(timer); if (end === over) end = null; ear.onended = ear.onerror = null; done(ok); }; end = over;
    ear.onended = () => over(true); ear.onerror = () => over(null); ear.src = link = URL.createObjectURL(blob); ear.preservesPitch = ear.webkitPreservesPitch = true; ear.defaultPlaybackRate = ear.playbackRate = slow ? .62 : 1;
    ear.play().then(() => { timer = setTimeout(() => over(true), ((ear.duration || 12) / ear.playbackRate + 2) * 1000); }, x => { if (end === over) over(x?.name === 'AbortError' ? false : null); });
  });
}
// Reads a text with the recorded voice. null: this text has no recording, or the browser cannot play it.
export async function recorded(text, slow, still) { if (!plays) return null; const b = await clip(aloud(text)); return !still() ? false : b ? play(b, slow) : null; }

// On an iPhone a page may only make a sound after a touch has started one: the first touch plays a moment of silence
if (plays && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && !/Chrome|Firefox/.test(navigator.userAgent)) addEventListener('click', () => {
  if (end) return; const w = new DataView(new ArrayBuffer(844)), put = (at, s) => [...s].forEach((c, i) => w.setUint8(at + i, c.charCodeAt(0)));
  put(0, 'RIFF'); w.setUint32(4, 836, true); put(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, 8000, true); w.setUint32(28, 16000, true); w.setUint16(32, 2, true); w.setUint16(34, 16, true); put(36, 'data'); w.setUint32(40, 800, true);
  ear.src = link = URL.createObjectURL(new Blob([w], { type: 'audio/wav' })); ear.play().catch(() => { });
}, { capture: true, once: true });

// ---------- the voices of the phone ----------
// No browser tells whether a voice is a woman or a man. These are the names of the voices of Windows, Android, Apple, Edge and Chrome.
const WOMAN = /\b(female|woman|heera|neerja|veena|isha|aditi|raveena|kajal|ananya|aashi|kavya|sonia|libby|hazel|susan|maisie|kate|serena|martha|stephanie|samantha|aria|jenny|zira|ava|allison|joanna|salli|michelle|emma|ana|karen|moira|tessa|fiona|victoria|nicky|catherine|natasha|clara|google us english|sfg|iob|iog|tpc|tpf|fis|gba|gbc|gbg|ahp|cxx|ena|enc)\b/i;
const MAN = /\b(male|man|ravi|prabhat|rishi|aarav|kunal|rehaan|ryan|thomas|george|daniel|oliver|arthur|guy|david|mark|christopher|eric|roger|steffan|brian|andrew|aaron|gordon|fred|alex|william|liam|iol|iom|tpd|gbb|gbd|rjs|end|ene)\b/i;
const sex = v => { const n = `${v.name} ${v.voiceURI}`.replace(/[-_#]/g, ' '); return WOMAN.test(n) ? 'f' : MAN.test(n) ? 'm' : ''; }, place = v => (v.lang || '').toLowerCase().replace('_', '-');
const NEXT = { in: ['en-in', 'en-gb', 'en-us'], gb: ['en-gb', 'en-in', 'en-us'], us: ['en-us', 'en-gb', 'en-in'] };
export const phoneVoices = () => (window.speechSynthesis?.getVoices() || []).filter(v => place(v).startsWith('en'));
// { voice, lang, pitch } for a text that the phone reads itself
export function phoneVoice() {
  const w = voice(), all = phoneVoices(), own = all.find(v => v.voiceURI === w.own), rank = v => { const s = sex(v), i = NEXT[w.how].findIndex(x => place(v).startsWith(x)); return (s === w.who ? 4 : s ? 0 : 2) + (i < 0 ? 0 : 3 - i) + (/natural|premium|enhanced/i.test(v.name) ? .5 : 0); };
  const v = own || all.reduce((a, b) => !a || rank(b) > rank(a) ? b : a, null), s = v && sex(v);
  return { voice: v, lang: v ? v.lang.replace('_', '-') : { in: 'en-IN', gb: 'en-GB', us: 'en-US' }[w.how], pitch: own || s === w.who ? 1 : w.who === 'f' ? 1.18 : .88 };   // a higher or lower tone when the phone has no fitting voice
}
