// The microphone button of the English course. It always answers to a touch, and when nothing is heard it finds out why and says what to do.
import { esc } from './core.js';
import { inApp } from './account.js';
import { listen, finish, probe, allowed, canHear } from './english-say.js';
import { T } from './english-ui.js';

const UA = navigator.userAgent, phone = /iPhone|iPad|iPod/.test(UA) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 ? 'ios' : /Android/.test(UA) ? 'android' : '';
// On Android a link can open this page in Chrome, also from inside another app
const chrome = () => phone === 'android' ? `intent://${location.host}${location.pathname}${location.search}#Intent;scheme=https;package=com.android.chrome;end` : '';

// What is the matter? Answers with a name from T.help.
export async function cause(r) {
  if (r.error === 'none') return inApp() ? 'app' : 'other';
  if (inApp() && r.error !== 'no-speech') return 'app';
  if (r.error === 'network' || r.error === 'language-not-supported') return 'net';
  if (await allowed() === 'denied') return 'denied';
  const p = await probe(); if (p !== 'ok') return p;
  return /^(not-allowed|service-not-allowed)$/.test(r.error) ? { ios: 'siri', android: 'google' }[phone] || 'net' : 'quiet';
}
export const help = k => { const [t, ...steps] = T.help[k === 'denied' && phone === 'ios' ? 'deniedI' : k], link = /^(app|other|net)$/.test(k) && chrome(); return `<div class="en-help"><b>${esc(t)}</b><ol>${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${link ? `<a class="btn line sm" href="${esc(link)}">${T.toChrome}</a>` : ''}</div>`; };

// At the start of a call, in the touch itself: the browser asks for the microphone now and not in the middle of the talk
export async function ready() {
  if (!canHear) return inApp() ? 'app' : 'other'; const a = await allowed();
  return a === 'denied' ? 'denied' : a === 'prompt' ? probe(0) : 'ok';
}

// One touch: listen. A second touch: finished. "note" shows a text under the button. Resolves to what was heard or to nothing.
export async function hearOn(b, { note, part, label, rest = T.mic, ...opt } = {}) {
  if (b.classList.contains('on')) { finish(); return null; }
  const say = (t, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (label) label.textContent = t; }; say(T.hearing, true); note(label ? '' : `<p class="en-note">${T.hearing}</p>`);
  const r = await listen({ ...opt, part }); if (!b.isConnected) return null; say(rest, false); note('');
  if (r.heard) return r.heard; if (r.error === 'stopped') return null;
  note(`<p class="en-note">${T.looking}</p>`); const k = opt.lang === 'or-IN' && !/^(none|no-speech|not-allowed|service-not-allowed)$/.test(r.error) ? 'odia' : await cause(r); if (b.isConnected) note(help(k)); return null;
}
