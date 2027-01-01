// What the learner writes or says in any language appears in English: used by "My sentence", the chat and the call.
// The translation itself is made on the phone by english-translate.js. Here are the parts that one sees: the download, the messages, the card with the English.
import { $, url, esc, icon } from './core.js';
import * as X from './english-translate.js';
import { other, gendered, spoken } from './english-bridge.js';
import { voice, HOW } from './english-voice.js';
import { say, canSay, canHear, chime } from './english-say.js';
import { hearOn } from './english-mic.js';
import { compare } from './english-core.js';
import { T, ic, calm } from './english-ui.js';

export const foreign = t => /^(or|hi|ro|oo)$/.test(X.kind(t)), warm = X.warm;
const google = (text, label) => `<a href="${esc(url('https://translate.google.com/', { sl: 'auto', tl: 'en', text, op: 'translate' }))}" target="_blank" rel="noopener">${label}</a>`;

const show = el => el.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
let turn = 0;
// "at" is the place for messages: the download before the first translation, and what went wrong. Resolves to { from, en } or to null.
export async function english(text, at) {
  const from = X.kind(text), my = ++turn, late = () => my !== turn || !at.isConnected; if (!from || from === 'en') return { from, en: text.trim() };
  const tell = t => { at.innerHTML = `<div class="en-help"><b>${t}</b><p>${google(text, T.any.google)}</p></div>`; show(at.firstElementChild); };
  if (!X.able) { tell(T.any.old); return null; }
  if (!await X.ready() && !late() && !await load(at, text)) { if (!late()) at.innerHTML = ''; return null; }
  if (late()) return null;
  at.innerHTML = `<p class="en-note">${T.any.work}</p>`; let r = null; try { r = await X.translate(text); } catch { /* told below */ }
  if (late()) return null;
  if (!r?.en) { tell(T.any.bad); return null; }
  at.innerHTML = ''; return r;
}
// The download, once for each phone. Resolves to true when everything is there, to false when the learner does not want it now.
const load = (at, text) => new Promise(ok => {
  at.innerHTML = `<section class="en-fetch"><b>${T.any.need(X.MB)}</b><p>${T.any.needP}</p><div class="row"><button type="button" class="btn">${icon('down')}${T.any.get}</button><button type="button" class="btn line">${T.any.no}</button></div><div class="strip" hidden><i style="width:0"></i></div><p class="en-got" role="status"></p><p>${google(text, T.any.google)}</p></section>`;
  const box = at.firstElementChild, b = $('.btn', box), bar = $('.strip', box), tell = $('.en-got', box); let was; show(box);
  $('.btn.line', box).onclick = () => ok(false);
  b.onclick = async () => {
    b.disabled = true; bar.hidden = false; tell.textContent = T.any.got(0);
    try { await X.fetchModel(p => { $('i', bar).style.width = `${p * 100}%`; const n = Math.floor(p * 20) * 5; if (n !== was) { was = n; tell.textContent = T.any.got(n); } }); ok(true); } catch { b.disabled = false; tell.textContent = T.any.cut; }
  };
});

// In which language will the learner speak? The microphone has to know it.
const SPEAK = { or: 'or-IN', hi: 'hi-IN', en: 'en-IN' }; let by = '';
document.addEventListener('change', ev => { if (ev.target.name === 'by') by = ev.target.value; });
export const speakBox = now => canHear ? `<fieldset class="seg en-by"><legend>${T.any.by}</legend>${[['or', 'ଓଡ଼ିଆ'], ['hi', 'हिन्दी'], ['en', 'English']].map(([v, n]) => `<label><input type="radio" name="by" value="${v}"${v === (by || now) ? ' checked' : ''}><span lang="${v}">${n}</span></label>`).join('')}</fieldset>` : '';
export const spokenIn = () => SPEAK[$('.en-by input:checked')?.value] || SPEAK.en;

// The English sentence, large: a touch reads it aloud. Under it the three kinds of English, and he or she. The learner can say it, too.
// own: the learner wrote this English, so its words stay as they are. The answer is a function that reads the sentence aloud.
export function card(at, { en, own }) {
  const now = () => own ? en : spoken(en, voice().how), man = () => /^(he|him|his|himself)$/i.test(en.match(/\b(he|she|him|her|his|hers|himself|herself)\b/i)?.[0] || '');
  at.classList.add('en-card');
  at.innerHTML = `<button type="button" class="en-fixed" data-say="."><span lang="en"></span>${canSay ? ic('say') : ''}</button><div class="en-how">${canSay ? `<fieldset class="seg"><legend class="sr">${T.vo.how}</legend>${HOW.map((k, i) => `<label><input type="radio" name="any-how" value="${k}"${voice().how === k ? ' checked' : ''}><span>${T.vo.hows[i]}</span></label>`).join('')}</fieldset>` : ''}${!own && gendered(en) ? '<button type="button" class="linkish en-swap"></button>' : ''}</div>${canHear ? `<div class="en-now"><button type="button" class="btn line">${ic('mic')}<span>${T.any.now}</span></button><div class="en-tried" role="status"></div></div>` : ''}`;
  const big = $('.en-fixed', at), swap = $('.en-swap', at), mic = $('.en-now .btn', at), tried = $('.en-tried', at);
  const draw = () => { big.dataset.say = now(); $('span', big).textContent = now(); if (swap) swap.textContent = man() ? T.any.swap('He', 'She') : T.any.swap('She', 'He'); if (tried) tried.innerHTML = ''; };
  draw(); at.addEventListener('sc:voice', draw); if (swap) swap.onclick = () => { en = other(en); draw(); say(now()); };
  if (mic) mic.onclick = async () => {
    const heard = await hearOn(mic, { label: $('span', mic), rest: T.any.now, note: h => { tried.innerHTML = h; } }); if (!heard) return;
    const r = compare(now(), heard); chime(r.ok ? 'right' : 'wrong');
    tried.innerHTML = `<p class="en-line2" lang="en">${r.parts.map(([w, ok]) => `<span class="${ok ? 'ok' : 'bad'}">${esc(w)}</span>`).join(' ')}</p><p class="en-note${r.ok ? '' : ' bad'}">${r.ok ? r.miss ? T.nearly : T.said : T.sayRed}</p>`;
  };
  return () => say(now());
}
