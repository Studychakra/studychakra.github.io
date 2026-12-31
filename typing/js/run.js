// The exam room: passage, typing box, clock. The typist sees no marking until the test is over, as in the real exam.
import { split, place } from './engine.js';

const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
export const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function passageHTML(text) {
  let i = 0;
  return text.split(/\n+/).map(p => `<p>${p.trim().split(/\s+/).map(w => `<span data-i="${i++}">${esc(w)}</span>`).join(' ')}</p>`).join('');
}
export function room(root, { exam, text, title, prefs, need, end, ask }) {
  const M = split(text), ring = exam.loop ? [...M, ...M] : M, total = exam.mins * 60, paper = prefs.layout === 'paper';
  root.innerHTML = `<div class="room" data-layout="${prefs.layout}" data-fs="${prefs.size}">
<div class="bar"><div class="wrap"><div class="t"><b>${esc(exam.name)}</b><small>${esc(title)}</small></div>
<div class="wc" aria-live="off"><b id="wc">0</b><small>of ${need} words</small></div><div class="clock long" id="clk" role="timer" aria-label="Time left">${clock(total)}</div><button class="btn sm" id="fin">Finish</button></div></div>
<div class="desk">${paper ? '' : `<section class="sheet src" id="src" aria-label="Passage" tabindex="0">${passageHTML(text)}</section>`}
<textarea class="sheet dst" id="dst" aria-label="Type the passage here" placeholder="${paper ? 'Type from your printed passage here.' : 'Type the passage here.'} The clock starts with your first key." autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-gramm="false" data-gramm_editor="false" data-lt-active="false"></textarea></div><p class="sr" role="status" id="say"></p></div>`;
  const $ = s => root.querySelector(s), box = $('#dst'), src = $('#src'), clk = $('#clk'), spans = src ? [...src.querySelectorAll('span')] : [];
  let t0 = 0, timer = 0, at = 0, seen = -1, over = false, count = 0, told = false; const pace = [];
  // Chrome loses the text cursor when the address changes, so it is put back by hand
  let caret = 0; box.onblur = () => { caret = box.selectionEnd; };
  const back = () => { const c = caret; box.blur(); box.focus({ preventScroll: true }); box.setSelectionRange(c, c); };
  const secs = () => t0 ? Math.min(total, (performance.now() - t0) / 1000) : 0;
  const see = i => {
    const s = spans[Math.min(i, spans.length - 1)]; if (!s) return;
    if (prefs.mark) { src.querySelector('.cur')?.classList.remove('cur'); s.classList.add('cur'); }
    const y = s.offsetTop - src.offsetTop - src.clientHeight * .3; if (Math.abs(src.scrollTop - y) > s.offsetHeight * .8) src.scrollTo({ top: y, behavior: 'smooth' });
  };
  const track = () => {
    const T = split(box.value), open = !/\s$/.test(box.value); count = T.length; $('#wc').textContent = count;
    if (!src) return;
    const finished = open ? T.slice(0, -1) : T;   // the word being typed is still the current one
    if (finished.length === seen) return; seen = finished.length;
    if (!finished.length) at = 0;
    else { at = place(ring, finished, at); if (at >= M.length && exam.loop) at -= M.length; }
    see(at);
  };
  const stop = () => { over = true; clearInterval(timer); box.readOnly = true; removeEventListener('beforeunload', warn); };
  const warn = e => { if (t0 && !over) { e.preventDefault(); e.returnValue = ''; } };
  const finish = () => {
    if (over) return; const used = secs(); stop();
    const last = used - pace.length * 60, before = pace.reduce((a, b) => a + b, 0); if (last >= 20) pace.push(Math.round((count - before) / last * 60));
    end({ typed: box.value, secs: Math.max(1, Math.round(used)), pace });
  };
  const tick = () => {
    const s = secs(), left = total - s; clk.textContent = clock(Math.ceil(left)); clk.style.setProperty('--p', left / total); clk.classList.toggle('low', left <= (total > 60 ? 60 : 10));
    while (pace.length < Math.floor(s / 60)) pace.push(Math.max(0, count - pace.reduce((a, b) => a + b, 0)));
    if (left <= 60 && !told && total > 60) { told = true; $('#say').textContent = 'One minute left.'; }
    if (left <= 0) finish();
  };
  box.oninput = () => { if (over) return; if (!t0 && box.value.trim()) { t0 = performance.now(); timer = setInterval(tick, 200); addEventListener('beforeunload', warn); } track(); };
  box.onkeydown = e => {
    if (e.key === 'Tab') e.preventDefault();
    if (!prefs.back && (e.key === 'Backspace' || e.key === 'Delete' || (e.ctrlKey || e.metaKey) && /^[zyxa]$/i.test(e.key))) e.preventDefault();
  };
  box.addEventListener('beforeinput', e => { if (!prefs.back && /^(delete|history)/.test(e.inputType)) e.preventDefault(); if (/FromPaste|FromDrop/.test(e.inputType)) e.preventDefault(); });
  for (const n of ['paste', 'drop']) box.addEventListener(n, e => e.preventDefault());
  $('#fin').onclick = async () => {
    if (!t0) return box.focus();
    const left = need - count;
    if (left > 0 && !await ask('Finish the test now?', `You have typed ${count} of ${need} words and ${clock(Math.ceil(total - secs()))} is left.`, 'Finish', 'Keep typing')) return back();
    finish();
  };
  box.focus({ preventScroll: true }); if (src) see(0);
  return { get busy() { return t0 > 0 && !over; }, stop, focus: back };
}
