// Turns Hindi into English on the phone itself, with the small models that Mozilla made for Firefox. Nothing that is written here leaves the phone.
// Engine and models: assets/translate (see the README there). A model is fetched once, after a touch, and then stays on the phone.
const DIR = 'assets/translate/', STORE = 'models-1', PARTS = ['model.bin.gz', 'lex.bin.gz', 'vocab.spm.gz'];
export const MODELS = { hi: { dir: 'hi-en', size: 15501784 } };
export const able = typeof WebAssembly === 'object' && typeof DecompressionStream === 'function' && typeof Worker === 'function' && 'caches' in window;

// The writing tells the language: Hindi, Odia, English, or Hindi in English letters
export function which(text) {
  const n = re => (text.match(re) || []).length, hi = n(/[\u0900-\u097f]/g), or = n(/[\u0b00-\u0b7f]/g), en = n(/[a-z]/gi);
  return !hi && !or && !en ? '' : or >= hi && or * 2 >= en && or ? 'or' : hi * 2 >= en && hi ? 'hi' : 'en';
}

const files = l => PARTS.map(p => `${DIR}${MODELS[l].dir}/${p}`), kept = async f => (await caches.open(STORE)).match(f);
// Is the model of this language on the phone already?
export async function ready(l) { try { return able && !!MODELS[l] && (await Promise.all(files(l).map(kept))).every(Boolean); } catch { return false; } }
// Fetches what is missing. "part" gets a number from 0 to 1.
export async function fetchModel(l, part = () => { }) {
  const c = await caches.open(STORE); let done = 0;
  for (const f of files(l)) {
    const old = await c.match(f); if (old) { done += (await old.clone().blob()).size; continue; }
    const r = await fetch(f); if (!r.ok) throw new Error(r.status); const list = [], body = r.body.getReader();
    for (;;) { const { done: end, value } = await body.read(); if (end) break; list.push(value); done += value.length; part(Math.min(1, done / MODELS[l].size)); }
    await c.put(f, new Response(new Blob(list)));
  }
  part(1); navigator.storage?.persist?.().catch(() => { });
}

// ---------- the engine ----------
let work, n = 0; const wait = new Map(), loaded = {};
function ask(name, ...args) {
  if (!work) {
    work = new Worker(`${DIR}translator-worker.js`);
    work.onmessage = ({ data: { id, result, error } }) => { const p = wait.get(id); wait.delete(id); error ? p[1](new Error(error.message)) : p[0](result); };
    work.onerror = () => { wait.forEach(p => p[1](new Error('engine'))); wait.clear(); work.terminate(); work = null; for (const k in loaded) delete loaded[k]; };
  }
  return new Promise((ok, no) => { wait.set(++n, [ok, no]); work.postMessage({ id: n, name, args }); });
}
const open = async f => new Response((await kept(f)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
let begun; const engine = () => begun ||= ask('initialize', {}).catch(x => { begun = null; throw x; });
const model = l => loaded[l] ||= (async () => { const [m, lex, voc] = await Promise.all(files(l).map(open)); await engine(); await ask('loadTranslationModel', { from: l, to: 'en' }, { model: m, shortlist: lex, vocabs: [voc] }); })().catch(x => { delete loaded[l]; throw x; });
// Starts the engine before it is needed
export const warm = l => ready(l).then(ok => ok && model(l)).catch(() => { });

const sentences = t => t.replace(/\s+/g, ' ').match(/[^।॥.!?]+[।॥.!?]*/g)?.map(s => s.trim()).filter(s => /[^\s।॥.!?]/.test(s)) || [];
export async function translate(text, l) {
  const list = sentences(text).map(s => /[।॥.!?]$/.test(s) ? s : `${s}।`); await model(l);
  const r = await ask('translate', { models: [{ from: l, to: 'en' }], texts: list.map(t => ({ text: t, html: false })) }); return r.map(x => x.target.text.trim()).filter(Boolean).join(' ');
}
