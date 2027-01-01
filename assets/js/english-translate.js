// Turns Hindi and Odia, also in English letters, into English on the phone itself, with the small model that Mozilla made for Firefox. Nothing that is written here leaves the phone.
// Engine and model: assets/translate (see the README there). They are fetched once, after a touch, and then stay on the phone. Odia becomes Hindi first (english-odia.js), because nobody has an Odia model this small.
import { which, sentences, prepare, polish } from './english-bridge.js';
import { isRoman, isOdia, roman, romanOdia, rightName, typedName } from './english-roman.js';
const DIR = 'assets/translate/', STORE = 'models-1', FILES = ['bergamot-translator-worker.wasm.gz', 'hi-en/model.bin.gz', 'hi-en/lex.bin.gz', 'hi-en/vocab.spm.gz'].map(f => DIR + f);
export const SIZE = 17324093, MB = Math.round(SIZE / 1e6);
// The engine needs WebAssembly with its fast instructions: Chrome and Edge since 2021, Safari since 16.4
const fast = () => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch { return false; } };
export const able = typeof WebAssembly === 'object' && typeof DecompressionStream === 'function' && typeof Worker === 'function' && 'caches' in window && fast();

// What was written: 'or' Odia, 'hi' Hindi, 'ro' Hindi in English letters, 'oo' Odia in English letters, 'en' English, '' nothing
export const kind = text => { const k = which(text); return k !== 'en' ? k : isOdia(text) ? 'oo' : isRoman(text) ? 'ro' : k; };

const kept = async f => (await caches.open(STORE)).match(f);
// Is everything on the phone already?
export async function ready() { try { return able && (await Promise.all(FILES.map(kept))).every(Boolean); } catch { return false; } }
// Fetches what is missing. "part" gets a number from 0 to 1.
let loading; const parts = new Set();
export const fetchModel = (part = () => { }) => { parts.add(part); return loading ||= load(p => parts.forEach(f => f(p))).finally(() => { loading = null; parts.clear(); }); };
async function load(part) {
  const c = await caches.open(STORE); let done = 0; const more = n => { done += n; part(Math.min(1, done / SIZE)); };
  for (const f of FILES) {
    const old = await c.match(f); if (old) { more((await old.blob()).size); continue; }
    const r = await fetch(f); if (!r.ok) throw new Error(r.status); const list = [], body = r.body.getReader(); for (;;) { const { done: end, value } = await body.read(); if (end) break; list.push(value); more(value.length); }
    await c.put(f, new Response(new Blob(list)));
  }
  part(1); navigator.storage?.persist?.().catch(() => { });
}

// ---------- the engine ----------
let work, n = 0; const wait = new Map();
function ask(name, args, give = []) {
  if (!work) { work = new Worker(`${DIR}worker.js`); work.onmessage = ({ data: [id, r, bad] }) => { const p = wait.get(id); wait.delete(id); bad ? p[1](new Error(bad)) : p[0](r); }; work.onerror = () => { wait.forEach(p => p[1](new Error('engine'))); wait.clear(); work.terminate(); work = begun = null; }; }
  return new Promise((ok, no) => { wait.set(++n, [ok, no]); work.postMessage([n, name, ...args], give); });
}
const open = async f => new Response((await kept(f)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
// The words of the model, the most frequent first: { hi, en }
function words(buffer) {
  const b = new Uint8Array(buffer), td = new TextDecoder(), hi = [], en = []; let i = 0; const num = () => { let v = 0, s = 0, c; do { c = b[i++]; v += (c & 127) * 2 ** s; s += 7; } while (c > 127); return v; };
  while (i < b.length) {
    const t = num(), w = t & 7; if (w === 0) { num(); continue; } if (w === 5) { i += 4; continue; } if (w === 1) { i += 8; continue; } const end = num() + i;
    if (t >> 3 === 1) while (i < end) { const u = num(), x = u & 7; if (x === 2) { const k = num(), s = td.decode(b.subarray(i, i + k)); i += k; if (/^▁[\u0900-\u097f]+$/.test(s)) hi.push(s.slice(1)); else if (/^▁[a-z]+$/.test(s)) en.push(s.slice(1)); } else if (x === 5) i += 4; else num(); }
    i = end;
  }
  return { hi, en };
}
let begun, list; const engine = () => begun ||= (async () => {
  const [wasm, model, lex, vocab] = await Promise.all(FILES.map(open)); list = words(vocab); await ask('start', [wasm], [wasm]); await ask('load', ['hi', model, lex, vocab], [model, lex, vocab]);
})().catch(x => { begun = null; throw x; });
// Starts the engine before it is needed
export const warm = () => ready().then(ok => ok && engine()).catch(() => { });
let odia; const bridge = () => odia ||= Promise.all([import('./english-odia.js'), fetch('content/english/odia.txt').then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })]).then(([m, t]) => m.build(t, new Set(list.hi))).catch(x => { odia = null; throw x; });
let latin, latinOdia;

// { from: the kind of the text, en: the English }
export async function translate(text) {
  const from = kind(text); if (!from || from === 'en') return { from, en: text.trim() }; const named = /o$/.test(from) && typedName(text); if (named) return { from, en: named }; await engine();
  const asked = sentences(text).map(s => /\?/.test(s)), odia = /^o/.test(from) && await bridge(), hindi = odia ? odia.hindi(from === 'oo' ? (latinOdia ||= romanOdia(odia))(text) : text) : from === 'ro' ? (latin ||= roman(list.hi))(text, new Set(list.en.slice(0, 6000))) : text, all = sentences(hindi).map(s => ({ q: /\?/.test(s), ...prepare(s, !!odia) })), todo = all.filter(x => !x.en);
  const out = todo.length ? await ask('translate', ['hi', todo.map(x => x.text)]) : []; todo.forEach((x, i) => { x.en = polish(out[i], x.back, x.q || x.asked || asked.length === all.length && asked[all.indexOf(x)]); if (x.name) x.en = rightName(x.en, x.name); });
  return { from, hindi, en: all.map(x => x.en).filter(Boolean).join(' ') };
}
