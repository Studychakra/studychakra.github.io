// Talking in English: a chat at one's own speed, or a call where the website speaks and listens by itself.
// The website's side is written in tools/english/talk.txt. No person and no outside service is on the other end.
import { $, url, icon, esc, store } from './core.js';
import { say, hush, stop, listen, finish, canSay, canHear, chime } from './english-say.js';
import { hearOn, ready, cause, help } from './english-mic.js';
import { prepare } from './english-voice.js';
import * as C from './english-core.js';
import * as A from './english-any.js';
import { e, main, T, mean, ic, star, save, frame, page, go, left, progress, live, confetti, voiceBox } from './english-ui.js';

const link = id => url('english.html', { do: 'talk', id }), m = x => mean(x[1], x[2]), nice = s => { const t = s.trim(); return t && t[0].toUpperCase() + t.slice(1); }, wait = ms => new Promise(r => setTimeout(r, ms));
let app, scenes;

export async function talk(a, id) { app = a; scenes = await a.get('talk'); const s = scenes.find(x => x.id === id); document.title = `${s ? s.en : 'Talk in English'} | English from zero | Study Chakra`; s ? intro(s) : list(); }

function list() {
  page({ title: T.talk, lead: T.talkLead });
  $('#st').innerHTML = `<ul class="en-less en-scenes">${scenes.map(s => {
    const open = C.levelOpen(e, s.n, app.owner), best = e.talk[s.id], body = `<span class="en-no">${open ? ic('phone') : icon('lock')}</span><span class="en-n"><b>${esc(mean(s.or, s.hi))}</b><small>${open ? `<span lang="en">${esc(s.en)}</span>` : T.opens(s.n)}</small></span>${open ? `<span class="stars">${star(best >= C.PASS)}</span>` : ''}`;
    return `<li data-tone="${app.index.levels[s.n - 1].tone}">${open ? `<a href="${link(s.id)}">${body}</a>` : `<span class="shut">${body}</span>`}</li>`;
  }).join('')}</ul>${voiceBox(true)}<p class="hint">${T.privacy}</p>`; prepare('site');
}

const tone = s => app.index.levels[s.n - 1].tone, BACK = url('english.html', { do: 'talk' });
function intro(s) {
  const v = app.index.levels[s.n - 1]; if (!C.levelOpen(e, s.n, app.owner)) return app.shutPage(v);
  frame({ title: esc(mean(s.or, s.hi)), sub: T.talk, back: BACK, tone: tone(s), langs: true }); go('', null); left(''); $('.ctl').hidden = true; prepare(`talk-${s.id}`);
  $('#st').innerHTML = `<section class="en-talk0"><h1>${esc(mean(s.or, s.hi))}</h1><p lang="en">${esc(s.en)}</p><div class="en-ways"><button type="button" class="en-callcard" id="call"><span class="en-ring">${ic('phone')}</span><span><b>${T.call}</b><small>${canHear ? T.callP : T.callNo}</small></span></button><button type="button" class="en-callcard quiet" id="chat"><span class="en-ring">${ic('chat')}</span><span><b>${T.chat}</b><small>${T.chatP}</small></span></button></div>
<details class="group"><summary><span><h3>${T.script}</h3></span>${icon('chev', 'chev')}</summary><ul class="en-ex en-script">${s.l.map((x, i) => { const en = i % 2 ? x[0][0] : x[0]; return `<li class="${i % 2 ? 'me' : ''}"><button type="button" data-say="${esc(en)}"><b lang="en">${esc(en)}</b><small>${esc(m(x))}</small>${canSay ? ic('say') : ''}</button></li>`; }).join('')}</ul></details>${voiceBox()}<p class="hint">${T.privacy}</p></section>`;
  $('#call').onclick = () => call(s); $('#chat').onclick = () => chat(s);
}

function end(s, good, of) {
  const pct = Math.round(good / of * 100), ok = pct >= C.PASS, first = !(e.talk[s.id] >= C.PASS); e.talk[s.id] = Math.max(e.talk[s.id] || 0, pct); save();
  frame({ title: esc(mean(s.or, s.hi)), sub: T.talk, back: BACK, tone: tone(s) }); progress(1); if (ok && first) confetti(); chime(ok ? 'win' : 'right');
  $('#st').innerHTML = `<section class="en-end"><div class="en-big">${star(ok)}</div><h2 tabindex="-1">${T.talkEnd}</h2><p>${T.talkN(good, of)}</p><div class="row"><a class="btn line" href="${BACK}">${T.talkAll}</a><a class="btn line" href="english.html">${T.course}</a></div></section>`;
  go(T.talkRe, () => intro(s)); $('#st h2').focus({ preventScroll: true }); live($('#st .en-end').textContent);
}
const count = ok => { store.recordAnswer({ correct: ok }); save(); };

// ---------- something else than the expected answer ----------
// Hindi and Odia come out in English, a small slip is put right, and one may also say something quite different: the website answers and comes back to its question.
// { en, was, kind } kind: 'fits' means what was expected, 'try' is an attempt at it, 'else' another matter. null: there is no English now.
const checker = () => import('./english-check.js');
// What was said, with its small slips put right: [English, the learner's own words when they differ]
async function tidy(text) { const en = await checker().then(k => k.check(text, false).fixed, () => ''); return en && C.normal(en).join() !== C.normal(text).join() ? [en, text] : [nice(text), '']; }
async function other(text, want, at) {
  if (A.foreign(text)) { const x = await A.english(text, at); return x && { en: x.en, was: text, kind: C.accepts(want, [x.en]).ok ? 'fits' : 'else' }; }
  const en = (await checker()).check(text, true).fixed || text;
  return { en, was: text, kind: C.accepts(want, [en]).ok ? 'fits' : C.normal(text).length < 3 || /^(yes|no)\b/i.test(text) || C.near(want, en) > .33 ? 'try' : 'else' };
}
const ASIDE = [[['I see. Thank you for telling me.', 'ବୁଝିଲି। କହିଥିବାରୁ ଧନ୍ୟବାଦ।', 'अच्छा। बताने के लिए धन्यवाद।'], ['Oh, that is interesting!', 'ଆରେ, ଏହା ତ ବଢ଼ିଆ କଥା!', 'अरे, यह तो दिलचस्प बात है!'], ['All right. I understand.', 'ଠିକ୍ ଅଛି। ମୁଁ ବୁଝିଲି।', 'ठीक है। बात समझ में आई।']],
  [['Good question! Let us talk about it later.', 'ଭଲ ପ୍ରଶ୍ନ! ଏହା ବିଷୟରେ ପରେ କଥା ହେବା।', 'अच्छा सवाल! इस पर बाद में बात करेंगे।']]];
let said = 0; const reply = en => { const l = ASIDE[+/\?\s*$/.test(en)]; return l[said++ % l.length]; };

// ---------- chat ----------
function chat(s) {
  frame({ title: esc(mean(s.or, s.hi)), sub: T.chat, back: BACK, tone: tone(s) }); document.body.classList.add('chatting'); go('', null);
  const of = s.l.length / 2; let i = 0, good = 0;
  $('#st').innerHTML = `<div class="en-chat" id="log" role="log" aria-label="${T.talk}"></div><div id="turn"></div>`; $('.ctl').hidden = true;
  const bubble = (who, en, text) => { const d = document.createElement('div'); d.className = `bub ${who}`; d.innerHTML = `<button type="button" data-say="${esc(en)}"><span lang="en">${esc(en)}</span>${text ? `<small>${esc(text)}</small>` : ''}${canSay ? ic('say') : ''}</button>`; $('#log').append(d); };
  const turn = () => {
    if (i >= s.l.length) return end(s, good, of);
    const b = s.l[i], u = s.l[i + 1]; let tries = 0, seen = false; progress(i / s.l.length); bubble('them', b[0], m(b)); say(b[0]);
    $('#turn').innerHTML = `<section class="en-turn"><p>${T.turn}</p><p class="en-mean">${esc(m(u))}</p><p class="en-model" id="model" hidden></p><div id="note" role="status"></div><div class="en-do">${canHear ? `<button type="button" class="en-mic" id="mic">${ic('mic')}<span class="sr">${T.mic}</span></button>` : ''}<form><input placeholder="${T.type}" aria-label="${T.type}" autocomplete="off" autocapitalize="sentences" spellcheck="false"><button class="icon-btn" aria-label="${T.send}">${ic('send')}</button></form></div>${A.speakBox('en')}<div class="row"><button type="button" class="linkish" id="hint">${T.hint}</button><button type="button" class="linkish" id="skip" hidden>${T.next}</button></div></section>`;
    const show = () => { seen = true; $('#model').hidden = false; $('#model').innerHTML = `${T.like} <button type="button" class="tap" lang="en" data-say="${esc(u[0][0])}">${esc(u[0][0])}</button>`; $('#hint').hidden = true; $('#skip').hidden = false; };
    const on = () => { i += 2; turn(); }, here = $('#turn').firstElementChild;
    const answer = async heard => {
      const r = C.accepts(u[0], heard);
      if (r.ok) { if (!seen) good++; count(!seen); chime('right'); const t = await tidy(r.heard); if (!here.isConnected) return; bubble('me', ...t); $('#turn').innerHTML = ''; return setTimeout(on, 500); }
      const x = await other(heard[0], u[0], $('#note')); if (!x || !here.isConnected) return; const was = x.was !== x.en ? x.was : '';
      if (x.kind === 'fits') { count(false); chime('right'); bubble('me', x.en, was); $('#turn').innerHTML = ''; await say(x.en); return setTimeout(on, 300); }
      if (x.kind === 'else') { const a = reply(x.en); bubble('me', x.en, was); bubble('them', a[0], m(a)); $('#note').innerHTML = `<p class="en-note">${T.any.back}</p>`; here.scrollIntoView({ block: 'end' }); await say(x.en); if (here.isConnected) await say(a[0]); return; }
      tries++; chime('wrong'); $('#note').innerHTML = `<p class="en-note bad">${T.heard} “<span lang="en">${esc(r.heard)}</span>”. ${T.notYet}</p>${C.normal(x.en).join() !== C.normal(x.was).join() ? `<p class="en-note">${T.any.right} <button type="button" class="tap" lang="en" data-say="${esc(x.en)}">${esc(x.en)}</button></p>` : ''}`; if (tries > 1 && !seen) { show(); say(u[0][0]); } $('#turn').scrollIntoView({ block: 'end' });
    };
    $('#hint').onclick = () => { show(); say(u[0][0]); }; $('#skip').onclick = () => { count(false); bubble('me', u[0][0]); $('#turn').innerHTML = ''; on(); };
    $('#turn form').onsubmit = ev => { ev.preventDefault(); const b = $('#turn form input'), t = b.value.trim(); if (t) { b.value = ''; answer([t]); } };
    if (canHear) $('#mic').onclick = async () => {
      const box = $('#turn form input'), heard = await hearOn($('#mic'), { lang: A.spokenIn(), note: h => { $('#note').innerHTML = h; }, part: t => { box.value = t; } }); if (heard) { box.value = ''; answer(heard); }
    };
    $('#turn').scrollIntoView({ block: 'end' });
  };
  turn();
}

// ---------- call ----------
async function call(s) {
  const asked = ready(); hush(); stop();                       // asked in the touch itself, so that the browser may ask for the microphone now
  document.body.classList.add('play', 'calling'); let on = true, good = 0, act = null, type = null, early = '', shut = false, silent = 0; const of = s.l.length / 2, since = Date.now();
  main.innerHTML = `<section class="en-call" aria-label="${T.call}"><header><div class="en-face" aria-hidden="true">${ic('phone')}<i></i><i></i></div><h1>${esc(mean(s.or, s.hi))}</h1><p id="time" role="timer">${T.ringing}</p></header><div class="en-cap" id="them" aria-live="polite"></div><div class="en-you" id="you" aria-live="polite"></div>
<div class="en-pad"><form class="en-type" id="type" hidden><input placeholder="${T.type}" aria-label="${T.type}" autocomplete="off" autocapitalize="sentences" spellcheck="false"><button class="icon-btn" aria-label="${T.send}">${ic('send')}</button></form><p class="en-mt" id="mt" role="status"></p>${A.speakBox('en')}
<footer><button type="button" class="en-side" id="pen" aria-expanded="false" aria-controls="type">${ic('pen')}<span>${T.typeIt}</span></button><button type="button" class="en-mic" id="mic">${ic('mic')}<span class="sr">${T.mic}</span></button><button type="button" class="en-side hang" id="hang">${ic('hang')}<span>${T.hang}</span></button></footer></div></section>`;
  const mic = $('#mic'), box = $('#type'), you = h => { $('#you').innerHTML = h; }, set = (k, t = '') => { $('.en-call').dataset.now = k; mic.classList.toggle('on', k === 'you'); $('#mt').textContent = t; };
  const clock = setInterval(() => { if (!on || !mic.isConnected) return clearInterval(clock); const t = Math.floor((Date.now() - since) / 1000); if (t > 1) $('#time').textContent = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; }, 500);
  const over = fn => { if (!on) return; on = false; clearInterval(clock); hush(); stop(); document.body.classList.remove('calling'); fn(); };
  const caption = x => { $('#them').innerHTML = `<p lang="en">${esc(x[0])}</p><small>${esc(m(x))}</small>`; };
  const pen = open => { box.hidden = !open; $('#pen').setAttribute('aria-expanded', open); };
  $('#hang').onclick = () => over(() => intro(s)); mic.onclick = () => act?.();
  $('#pen').onclick = () => { pen(box.hidden); if (!box.hidden) { stop(); $('input', box).focus(); } };
  box.onsubmit = ev => { ev.preventDefault(); const i = $('input', box), t = i.value.trim(); if (!t) return; i.value = ''; if (type) type(t); else { early = t; act?.(); } };
  // The website speaks. A touch on the microphone stops it, and the learner speaks at once.
  const speak = (t, slow) => new Promise(ok => { let done = false; const end = () => { if (!done) { done = true; act = null; ok(); } }; set('them', T.cutIn); act = () => { end(); hush(); }; say(t, slow).then(end); });
  // The learner speaks or types. One silence is no matter. After the second one, or any other trouble, the cause is shown and the call waits for a touch.
  const hear = async () => {
    await wait(180);
    for (let now = !shut && box.hidden && !document.hidden; on; now = false) {
      const r = early ? { heard: [early], typed: true } : await new Promise(ok => {
        type = t => { ok({ heard: [t], typed: true }); stop(); };
        const go = () => { $('#you .en-help')?.remove(); pen(false); set('you', T.endMic); act = finish; listen({ lang: A.spokenIn(), part: t => { const p = $('#part'); if (p) p.textContent = t; } }).then(ok); };
        if (now) go(); else { set('', T.tapMic); act = go; }
      });
      act = type = null; early = ''; set(''); if (!on) return {};
      if (r.heard) { if (!r.typed) { shut = false; silent = 0; } return r; }
      if (r.error === 'stopped') continue;
      if (r.error === 'no-speech' && !silent++) return {};
      set('', T.looking); const k = await cause(r); if (!on) return {}; shut = k !== 'quiet'; $('#you .en-help')?.remove(); $('#you').insertAdjacentHTML('beforeend', help(k));
    }
    return {};
  };
  set('ring'); chime('ring'); let [trouble] = await Promise.all([asked, new Promise(r => { act = r; setTimeout(r, 1900); })]); act = null; if (!on) return; if (trouble === 'ok') trouble = ''; else { shut = true; pen(true); }
  for (let i = 0; i < s.l.length && on; i += 2) {
    const b = s.l[i], u = s.l[i + 1]; you(''); caption(b); await speak(b[0]); if (!on) return;
    let ok = false, seen = false;
    for (let t = 0; t < 3 && on && !ok; t++) {
      you(`<p>${T.turn}</p><p class="en-mean">${esc(m(u))}</p>${seen ? `<p class="en-model"><span lang="en">${esc(u[0][0])}</span></p>` : ''}<p class="en-live" id="part" lang="en"></p>${trouble ? help(trouble) : ''}`); trouble = '';
      const r = await hear(); if (!on) return;
      const a = r.heard ? C.accepts(u[0], r.heard) : { ok: false };
      if (a.ok) { ok = true; if (!seen) good++; chime('right'); const [en, was] = await tidy(a.heard); if (!on) return; you(`<p class="en-did">${ic('ok')}<span lang="en">${esc(en)}</span></p>${was ? `<small lang="en">${esc(was)}</small>` : ''}`); await wait(was ? 1600 : 650); break; }
      const x = r.heard && await (you('<div id="wait"></div>'), other(r.heard[0], u[0], $('#wait'))); if (!on) return;
      if (x && x.kind !== 'try') {
        const fits = x.kind === 'fits', c = fits ? null : reply(x.en); you(`<p class="en-did">${fits ? ic('ok') : ''}<span lang="en">${esc(x.en)}</span></p>${x.was !== x.en ? `<small>${esc(x.was)}</small>` : ''}`); await speak(x.en); if (!on) return;
        if (fits) { ok = seen = true; break; }
        caption(c); await speak(c[0]); if (!on) return; caption(b); await speak(b[0]); if (!on) return; t--; continue;
      }
      if (t === 0) { you(`<p class="en-note">${r.heard ? `${T.heard} “<span lang="en">${esc(nice(r.heard[0]))}</span>”` : T.silent}</p>`); await speak(r.heard ? 'Sorry, please say it again.' : 'I cannot hear you. Please say it again.'); }
      else if (t === 1) { seen = true; you(`<p>${T.like}</p><p class="en-model"><span lang="en">${esc(u[0][0])}</span></p>`); await speak('You can say:'); if (on) await speak(u[0][0], true); }
      else await speak('No problem. Let us go on.');
    }
    if (on) count(ok && !seen);
  }
  over(() => end(s, good, of));
}
