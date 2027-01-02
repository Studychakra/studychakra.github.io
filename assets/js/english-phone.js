// The screen of a call: the website speaks, listens and shows what was said. Used by the talks of the course and by the open talk.
// No person is on the other end. What the learner says is turned into text by the browser.
import { $, icon, esc } from './core.js';
import { say, hush, stop, listen, finish, chime } from './english-say.js';
import { ready, cause, help } from './english-mic.js';
import { speakBox, spokenIn } from './english-any.js';
import { main, T, ic } from './english-ui.js';

// The open keyboard of a phone leaves little room: then "el" has the class "typing" and hides what is not needed. Chrome moves the page above the keyboard.
export function keyboard(el, then = () => { }) {
  const vv = window.visualViewport, meta = document.querySelector('meta[name=viewport]'); if (meta && !/widget/.test(meta.content)) meta.content += ', interactive-widget=resizes-content'; if (!vv) return; let tall = 0, wide = 0;
  const room = () => { if (!el.isConnected) return vv.removeEventListener('resize', room); if (vv.width !== wide) { wide = vv.width; tall = 0; } tall = Math.max(tall, vv.height); const typing = vv.height < tall - 140; if (typing !== el.classList.contains('typing')) { el.classList.toggle('typing', typing); if (typing) then(); } };
  room(); vv.addEventListener('resize', room);
}
export const wait = ms => new Promise(r => setTimeout(r, ms));
// Call it in the touch itself, so that the browser may ask for the microphone now. more: the buttons of a talk above the microphone. leave: what follows when the learner hangs up.
export async function dial({ title, more = '', leave }) {
  const asked = ready(); hush(); stop(); document.body.classList.add('play', 'calling'); const since = Date.now();
  // act: what a touch on the microphone does now. take: takes the answer that is waited for. early: an answer that came while the website was still speaking.
  let on = true, act = null, take = null, early = null, shut = false, silent = 0, trouble = '';
  main.innerHTML = `<section class="en-call" aria-label="${T.call}"><header><div class="en-face" aria-hidden="true">${ic('phone')}<i></i><i></i></div><h1>${title}</h1><p id="time" role="timer">${T.ringing}</p></header><div class="en-cap" id="them" aria-live="polite"></div><div class="en-you" id="you" aria-live="polite"></div>
<div class="en-pad"><form class="en-type" id="type" hidden><input placeholder="${T.type}" aria-label="${T.type}" autocomplete="off" autocapitalize="sentences" spellcheck="false" maxlength="300"><button class="icon-btn" aria-label="${T.send}">${ic('send')}</button></form><p class="en-mt" id="mt" role="status"></p>${speakBox('en')}${more}
<footer><button type="button" class="en-side" id="pen" aria-expanded="false" aria-controls="type">${ic('pen')}<span>${T.typeIt}</span></button><button type="button" class="en-mic" id="mic">${ic('mic')}<span class="sr">${T.mic}</span></button><button type="button" class="en-side hang" id="hang">${ic('hang')}<span>${T.hang}</span></button></footer></div></section>`;
  // A last message of the microphone or of the voice can come after the learner has hung up: then the screen of the call is gone
  const call = $('.en-call'), mic = $('#mic'), box = $('#type'), you = h => { if (call.isConnected) $('#you').innerHTML = h; }, set = (k, t = '') => { if (!call.isConnected) return; call.dataset.now = k; mic.classList.toggle('on', k === 'you'); $('#mt').textContent = t; };
  keyboard($('.en-pad')); const clock = setInterval(() => { if (!on || !mic.isConnected) return clearInterval(clock); const t = Math.floor((Date.now() - since) / 1000); if (t > 1) $('#time').textContent = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; }, 500);
  const over = fn => { if (!on) return; on = false; clearInterval(clock); hush(); stop(); document.body.classList.remove('calling'); fn(); };
  const pen = open => { box.hidden = !open; $('#pen').setAttribute('aria-expanded', open); };
  const put = r => { if (take) take(r); else { early = r; act?.(); } };
  $('#hang').onclick = () => over(leave); mic.onclick = () => act?.();
  $('#pen').onclick = () => { pen(box.hidden); if (!box.hidden) { stop(); $('input', box).focus(); } };
  box.onsubmit = ev => { ev.preventDefault(); const i = $('input', box), t = i.value.trim(); if (!t) return; i.value = ''; put({ heard: [t], typed: true }); };
  // The website speaks. A touch on the microphone stops it, and the learner speaks at once. Resolves to false when it was cut off.
  const speak = (t, slow) => new Promise(ok => { let done = false; const end = full => { if (!done) { done = true; act = null; ok(full); } }; set('them', T.cutIn); act = () => { end(false); hush(); }; say(t, slow).then(() => end(true)); });
  // still: the learner is reading something, the microphone waits for a touch.
  // The learner speaks or types. One silence is no matter. After the second one, or any other trouble, the cause is shown and the call waits for a touch.
  const hear = async still => {
    await wait(180);
    for (let now = !still && !shut && box.hidden && !document.hidden; on; now = false) {
      const r = early || await new Promise(ok => {
        take = x => { ok(x); stop(); };
        const go = () => { $('#you .en-help')?.remove(); pen(false); set('you', T.endMic); act = finish; listen({ lang: spokenIn(), part: t => { const p = $('#part'); if (p) p.textContent = t; } }).then(ok); };
        if (now) go(); else { set('', T.tapMic); act = go; }
      });
      act = take = early = null; set(''); if (!on) return {};
      if (!r.error) { if (!r.typed) { shut = false; silent = 0; } return r; }
      if (r.error === 'stopped') continue;
      if (r.error === 'no-speech' && !silent++) return {};
      set('', T.looking); const k = await cause(r); if (!on) return {}; shut = k !== 'quiet'; $('#you .en-help')?.remove(); $('#you').insertAdjacentHTML('beforeend', help(k));
    }
    return {};
  };
  set('ring'); chime('ring'); [trouble] = await Promise.all([asked, new Promise(r => { act = r; setTimeout(r, 1900); })]); act = null;
  if (on) { if (trouble === 'ok') trouble = ''; else { shut = true; pen(true); } }
  return {
    get on() { return on; }, get early() { return !!early; }, you, over, put, speak, hear,
    caption: h => { if (call.isConnected) $('#them').innerHTML = h; },
    // Why the microphone did not open at the start of the call, told once
    trouble: () => { const h = trouble ? help(trouble) : ''; trouble = ''; return h; }
  };
}
