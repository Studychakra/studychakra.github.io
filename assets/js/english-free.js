// The open talk: the learner says anything, in any of three languages. It appears in right English, and the partner of english-partner.js answers, asks and remembers.
// The partner is a program with rules, no person and no outside service. What it says is written in tools/english/free.txt.
import { $, $$, url, icon, esc, store } from './core.js';
import { say, hush, canSay, canHear, chime } from './english-say.js';
import { hearOn } from './english-mic.js';
import { prepare, voice } from './english-voice.js';
import { check } from './english-check.js';
import { normal, PASS } from './english-core.js';
import { partner, spoken, shown, sayAsked, grave, nameIn, named } from './english-partner.js';
import * as A from './english-any.js';
import { dial, wait, keyboard } from './english-phone.js';
import { e, T, mean, mark, ic, star, save, speakOn, frame, go, left, progress, live, confetti, voiceBox } from './english-ui.js';

const BACK = url('english.html', { do: 'talk' }), F = T.free, FOR_STAR = 6, TEN = 10;
let app, data, words;
export async function free(a) { app = a; [data, words] = await Promise.all([a.get('free'), a.get('words')]); document.title = 'Open talk | English from zero | Study Chakra'; intro(); }
const topics = () => data.T.filter(t => t.id !== 'hello'), name = t => esc(mean(t.n[1], t.n[2]));

function intro() {
  frame({ title: F.t, sub: T.talk, back: BACK, tone: 'teal', langs: true }); document.body.classList.remove('chatting'); go('', null); left(''); $('.ctl').hidden = true; prepare('free'); const f = e.friend;
  $('#st').innerHTML = `<section class="en-talk0"><h1>${F.t}</h1><p>${F.lead}</p><div class="en-ways"><button type="button" class="en-callcard" id="call"><span class="en-ring">${ic('phone')}</span><span><b>${T.call}</b><small>${canHear ? T.callP : T.callNo}</small></span></button><button type="button" class="en-callcard quiet" id="chat"><span class="en-ring">${ic('chat')}</span><span><b>${T.chat}</b><small>${T.chatP}</small></span></button></div>
<details class="group"><summary><span><h3>${F.pick}</h3><small>${F.pickP}</small></span>${icon('chev', 'chev')}</summary><fieldset class="seg"><legend class="sr">${F.pick}</legend>${[['', F.own], ...topics().map(t => [t.id, name(t)])].map(([v, n]) => `<label><input type="radio" name="topic" value="${v}"${v ? '' : ' checked'}><span>${n}</span></label>`).join('')}</fieldset></details>${voiceBox()}
${f?.name || f?.done?.length ? `<p class="en-knows">${F.knows} ${[f.name && `<b lang="en">${esc(f.name)}</b>`, f.done?.length && F.topics(f.done.length)].filter(Boolean).join(', ')} <button type="button" class="linkish" id="forget">${F.forget}</button></p>` : ''}<p class="hint">${F.note} ${T.privacy}</p></section>`;
  const topic = () => $('[name=topic]:checked').value; $('#call').onclick = () => call(topic()); $('#chat').onclick = () => chat(topic());
  if ($('#forget')) $('#forget').onclick = ev => { delete e.friend; save(); ev.currentTarget.parentNode.remove(); };
}

// ---------- one talk ----------
function begin() {
  const friend = partner(data, { past: e.friend, mean: w => words.w[w], words: Object.keys(words.w) }); let all = 0, right = 0, near = ''; const keep = [];
  return {
    friend, keep, get all() { return all; }, get right() { return right; },
    // x: what "take" made of the learner's words, text: these words. Gives what the partner says.
    answer(x, text) {
      all++; if (x.found) { if (!x.found.length) right++; store.recordAnswer({ correct: !x.found.length }); } if (x.was) keep.push(x);
      const r = x.asked ? friend.saying([x.asked, '', '']) : friend.answer(x.grave || x.en, x.found ? text : undefined); e.friend = friend.memory(); save(); return r;
    },
    // The recordings of the topic are fetched as soon as the talk comes to it
    ready() { if (friend.topic !== near) { near = friend.topic; prepare(`free-${near}`); } }
  };
}
const nice = s => { const t = s.trim(); return t && t[0].toUpperCase() + t.slice(1); };
// What the learner wrote or said, in right English: { en, was: the own words when they differ, found: mistakes of an English sentence, asked: the English of a word that the learner asks for }.
// null: there is no English now. "at" is the place for messages. Somebody in great need gets the answer at once, in whatever language it was said.
async function take(text, at, friend) {
  const g = grave(text); if (g) return { en: text, was: '', grave: g };
  const w = sayAsked(text); if (w && A.foreign(w)) { const x = await A.english(w, at); return x && { en: `How do you say “${w}” in English?`, was: '', asked: x.en }; }
  if (A.foreign(text)) { const x = await A.english(text, at); return x && { en: x.en, was: text }; }
  const s = check(text, true).fixed || nice(text), en = named(s, nameIn(s, friend.naming) || friend.facts.name); return { en, was: normal(en).join() === normal(text).join() ? '' : text, found: check(text).found };      // small letters and missing full stops are no mistakes in a talk
}
// A line of the partner: [what is shown, its meaning, what is read aloud]
const line = (x, friend) => { const she = voice().who !== 'm', n = friend.facts.name; return [shown(x[0], n, she), shown(mean(x[1], x[2]), n, she), spoken(x[0])]; };
const reasons = l => `<ul class="en-mis">${l.map(f => `<li><p class="no">${icon('x')}<span lang="en">${esc(f.from)}</span></p><p class="yes">${ic('ok')}<span lang="en">${esc(f.to)}</span></p><small>${mark(mean(f.or, f.hi))}</small></li>`).join('')}</ul>`;
const ideas = friend => `<ul class="en-ex">${[...friend.ideas(), ...friend.helps].map(x => `<li><button type="button" data-say="${esc(x[0])}"><b lang="en">${esc(x[0])}</b><small>${esc(mean(x[1], x[2]))}</small>${canSay ? ic('say') : ''}</button></li>`).join('')}</ul>`;
const chips = now => `<div class="en-chips">${topics().map(t => `<button type="button" data-topic="${t.id}"${t.id === now ? ' aria-current="true"' : ''}>${name(t)}</button>`).join('')}</div>`;
const wish = id => `Let us talk about ${data.T.find(t => t.id === id).n[0].toLowerCase().replace(/\bi\b/g, 'I').replace('english', 'English').replace(/^what do you think\?$/, 'different opinions').replace(/^when I was a child$/, 'my childhood')}.`;

function end(t) {
  hush(); const n = t.all, pct = Math.min(100, n * TEN), ok = pct >= PASS, first = ok && !(e.talk.free >= PASS); if (!n) return intro(); e.talk.free = Math.max(e.talk.free || 0, pct); save();
  frame({ title: F.t, sub: T.talk, back: BACK, tone: 'teal' }); document.body.classList.remove('chatting'); progress(1); if (first) confetti(); chime(ok ? 'win' : 'right'); const keep = t.keep.slice(-8);
  $('#st').innerHTML = `<section class="en-end"><div class="en-big">${star(ok)}</div><h2 tabindex="-1">${T.talkEnd}</h2><p>${F.n(n, t.right)}${ok ? '' : ` ${F.few(FOR_STAR - n)}`}</p>${keep.length ? `<div class="en-keep"><h3>${F.keep}</h3><ul class="en-ex">${keep.map(x => `<li><button type="button" data-say="${esc(x.en)}"><b lang="en">${esc(x.en)}</b><small>${F.was} ${esc(x.was)}</small>${canSay ? ic('say') : ''}</button></li>`).join('')}</ul></div>` : ''}<div class="row"><a class="btn line" href="${BACK}">${T.talkAll}</a><a class="btn line" href="english.html">${T.course}</a></div></section>`;
  go(T.talkRe, intro); $('#st h2').focus({ preventScroll: true }); live($('#st .en-end p').textContent);
}

// ---------- chat ----------
function chat(topic) {
  frame({ title: F.t, sub: T.chat, back: BACK, tone: 'teal' }); document.body.classList.add('chatting'); go('', null); $('.ctl').hidden = true; const t = begin(), { friend } = t; let run = 0;
  $('#st').innerHTML = `<div class="en-chat" id="log" role="log" aria-label="${F.t}"></div><section class="en-turn en-open"><div id="more"></div><div id="note" role="status"></div><div class="en-do">${canHear ? `<button type="button" class="en-mic" id="mic">${ic('mic')}<span class="sr">${T.mic}</span></button>` : ''}<form><input placeholder="${T.type}" aria-label="${T.type}" autocomplete="off" autocapitalize="sentences" spellcheck="false" maxlength="300"><button class="icon-btn" aria-label="${T.send}">${ic('send')}</button></form></div>${A.speakBox('en')}<div class="en-acts"><button type="button" id="ideas" aria-expanded="false" aria-controls="more">${F.ideas}</button><button type="button" id="topic" aria-expanded="false" aria-controls="more">${F.topic}</button><button type="button" id="end">${F.end}</button></div></section>`;
  const here = $('.en-open'), log = $('#log'), note = $('#note'), box = $('input', here), down = () => scrollTo({ top: document.documentElement.scrollHeight });
  const add = (who, html) => { const d = document.createElement('div'); d.className = `bub ${who}`; d.innerHTML = html; log.append(d); return $('button', d); };
  const more = (id = '', html = '') => { $('#more').innerHTML = html; for (const k of ['ideas', 'topic']) $(`#${k}`).setAttribute('aria-expanded', k === id); down(); };
  // The answer of the partner: all of it is shown, then it is read line by line, until the learner says the next thing
  async function tell(r, my) {
    t.ready(); const l = r.l.map(x => { const [en, m, s] = line(x, friend); return [add('them', `<button type="button" data-say="${esc(s)}"><span lang="en">${esc(en)}</span>${m ? `<small>${esc(m)}</small>` : ''}${canSay ? ic('say') : ''}</button>`), s]; }); progress(Math.min(1, t.all / FOR_STAR));
    if (r.ideas) more('ideas', `<h3>${F.ideasT}</h3>${ideas(friend)}`); else down();
    for (const [b, s] of l) { if (my !== run || !here.isConnected) return; await speakOn(b, s, r.slow); }
    if (r.over && my === run && here.isConnected) end(t);
  }
  const mine = x => add('me', `<button type="button" data-say="${esc(x.en)}"><span lang="en">${esc(x.en)}</span>${x.was ? `<small>${x.found ? `<s>${esc(x.was)}</s>` : esc(x.was)}</small>` : ''}${canSay ? ic('say') : ''}</button>${x.found?.length ? `<details><summary>${F.fix(x.found.length)}${icon('chev', 'chev')}</summary>${reasons(x.found)}</details>` : ''}`);
  async function send(text) {
    const my = ++run; hush(); more(); const x = await take(text, note, friend); if (!x || !here.isConnected || my !== run) return;
    const b = mine(x), r = t.answer(x, text); down(); if (x.was) { chime(x.found ? 'wrong' : 'right'); await speakOn(b, x.en); if (my !== run || !here.isConnected) return; } tell(r, my);
  }
  $('form', here).onsubmit = ev => { ev.preventDefault(); const s = box.value.trim(); if (s) { box.value = ''; send(s); } };
  if (canHear) $('#mic').onclick = async () => { run++; hush(); const h = await hearOn($('#mic'), { lang: A.spokenIn(), note: x => { note.innerHTML = x; }, part: x => { box.value = x; } }); if (h) { box.value = ''; send(h[0]); } };
  const toggle = (id, html) => { $(`#${id}`).onclick = ev => ev.currentTarget.getAttribute('aria-expanded') === 'true' ? more() : more(id, html()); };
  toggle('ideas', () => `<h3>${F.ideasT}</h3>${ideas(friend)}`); toggle('topic', () => chips(friend.topic));
  $('#more').onclick = ev => { const k = ev.target.closest('[data-topic]')?.dataset.topic; if (!k) return; const my = ++run; more(); mine({ en: wish(k), was: '' }); tell(friend.choose(k), my); };
  $('#end').onclick = () => { run++; end(t); };
  keyboard(here, down);
  tell(friend.start(topic), ++run);
}

// ---------- call ----------
async function call(topic) {
  const t = begin(), { friend } = t; t.ready();
  const l = await dial({ title: F.t, more: `<div class="en-acts"><button type="button" id="ideas">${F.ideas}</button><button type="button" id="topic">${F.topic}</button></div>`, leave: () => end(t) }); if (!l.on) return;
  $('#ideas').onclick = () => l.put({ see: 'ideas' }); $('#topic').onclick = () => l.put({ see: 'topic' });
  $('#you').addEventListener('click', ev => { const k = ev.target.closest('[data-topic]')?.dataset.topic; if (k) l.put({ topic: k }); });
  // The partner speaks. The line before stays, small. A touch on the microphone cuts it off.
  const tell = async r => { t.ready(); let was = ''; for (const x of r.l) { const [en, m, s] = line(x, friend); l.caption(`${was ? `<p class="was" lang="en">${esc(was)}</p>` : ''}<p lang="en">${esc(en)}</p><small>${esc(m)}</small>`); was = en; if (!await l.speak(s, r.slow) || !l.on || l.early) return; } };
  let r = friend.start(topic), see = '';
  while (l.on) {
    if (r) { l.you(''); await tell(r); if (!l.on) return; if (r.over) break; if (r.ideas) see = 'ideas'; }
    l.you(`${see === 'topic' ? chips(friend.topic) : see === 'ideas' ? `<p>${F.ideasT}</p>${ideas(friend)}` : `<p>${F.any}</p>`}<p class="en-live" id="part" lang="en"></p>${l.trouble()}`); r = null;
    const h = await l.hear(!!see); see = ''; if (!l.on) return;
    if (h.see) { see = h.see; continue; } if (h.topic) { l.you(`<p class="en-did"><span lang="en">${esc(wish(h.topic))}</span></p>`); r = friend.choose(h.topic); continue; }
    if (!h.heard) { r = friend.nudge(); see = 'ideas'; continue; }
    l.you('<div id="wait"></div>'); const x = await take(h.heard[0], $('#wait'), friend); if (!l.on) return; if (!x) continue;
    l.you(`<p class="en-did">${x.found?.length ? '' : ic('ok')}<span lang="en">${esc(x.en)}</span></p>${x.was ? `<small>${x.found ? `<s>${esc(x.was)}</s>` : esc(x.was)}</small>` : ''}`);
    r = t.answer(x, h.heard[0]); if (x.was) { await l.speak(x.en); if (!l.on) return; } else { chime('right'); await wait(500); }
  }
  if (l.on) { await wait(300); l.over(() => end(t)); }
}
