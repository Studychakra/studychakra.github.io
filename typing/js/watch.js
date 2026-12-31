// The moving picture of two hands on the keyboard. It is drawn here and not a video file, so it needs no data and works offline.
import { keyboard, pointAt, baseKey, reach } from './keyboard.js';
import { hands, auto, desk } from './hands.js';

const SCENES = [
  { name: 'Find F and J', say: 'Feel for the small raised marks on F and J. Put your first fingers there without looking down.', text: 'fjfj' },
  { name: 'Rest on the home row', say: 'The other fingers rest on the keys next to them: A, S, D and F on the left, J, K, L and ; on the right. Every finger comes back here after each key.', text: 'asdfjkl;' },
  { name: 'Thumbs on the space bar', say: 'Both thumbs rest lightly on the space bar. One of them presses it.', text: 'as df jk l;' },
  { name: 'Press and come back', say: 'To reach another row, only one finger moves. It presses the key and comes straight back. The hand stays where it is.', text: 'frfjujdedkik' },
  { name: 'First fingers do the most', say: 'Each first finger looks after two columns: 4, R, F, V and 5, T, G, B on the left, 7, U, J, M and 6, Y, H, N on the right.', text: 'frfvftfgfbjujmjyjhjn' },
  { name: 'Little fingers', say: 'The left one presses Q, A and Z. The right one presses P, ; and /. Press lightly and do not twist the hand.', text: 'aqaza;p;/;' },
  { name: 'Capital letters', say: 'Hold Shift with the little finger of the other hand, press the letter, and let both go.', text: 'FaJaPuri' },
  { name: 'Numbers', say: 'Stretch up to the number row, press, and return to the home row before the next figure.', text: 'f4fj7jd3dk8k' },
  { name: 'A whole line', say: 'Now everything together. Keep your eyes on the text and not on your hands.', text: 'the file is ready for the office.' }
];
const SPEED = { slow: 850, normal: 520 }, READ = 2600, esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
let stop = null;
export function leave() { stop?.(); stop = null; }

export function watch(app, prefs, save) {
  let at = 0, on = !matchMedia('(prefers-reduced-motion: reduce)').matches, halt = null, timer = 0;
  app.innerHTML = `<div class="wrap lesson"><div class="page-head"><h1>How your fingers should move</h1><p>Watch the hands, then do the same on your own keyboard.</p></div>
<div class="show">${desk('How your fingers should move', '<p class="show-n" id="sn"></p><p class="show-s" id="ss" aria-live="polite"></p><p class="show-t" id="st" aria-hidden="true"></p>', keyboard({ label: 'Keyboard with two hands. The finger that types moves to its key.' }), `<p class="hintline" id="sh"></p><div class="row show-c"><label class="check"><input type="checkbox" id="sl" ${prefs.slow ? 'checked' : ''}><span>Slow</span></label><button class="btn line sm" id="sp" aria-label="Previous step">Back</button><button class="btn sm" id="sx"></button><button class="btn line sm" id="sf">Next</button></div>`)}</div>
<section class="sect"><h2>The steps</h2><ol class="show-l">${SCENES.map((s, i) => `<li><button class="linkish" data-s="${i}">${esc(s.name)}</button></li>`).join('')}</ol></section>
<section class="sect"><h2>Sit like this</h2><ul class="sit"><li>Back straight, both feet on the floor.</li><li>Elbows close to your body and level with the keyboard.</li><li>Wrists straight. Do not press them on the table while you type.</li><li>Fingers curved, as if you were holding a ball.</li><li>Eyes on the screen or the paper, never on the keys.</li></ul><p style="margin-top:22px"><a class="btn" href="#/lesson/1">Start lesson 1</a></p></section></div>`;
  const $ = s => app.querySelector(s), kb = $('.kb'), hand = hands(kb), text = $('#st');
  const clear = () => { halt?.(); halt = null; clearTimeout(timer); };
  const button = () => { $('#sx').textContent = on ? 'Pause' : at === SCENES.length - 1 && done ? 'Play again' : 'Play'; };
  let done = false;
  const scene = i => {
    clear(); at = i; done = false; const s = SCENES[i]; $('#sn').textContent = `Step ${i + 1} of ${SCENES.length}`; $('#ss').innerHTML = `<b>${esc(s.name)}.</b> ${esc(s.say)}`; $('#sh').textContent = '';
    text.innerHTML = [...s.text].map(c => `<i>${esc(c)}</i>`).join(''); $('#sp').disabled = i === 0; $('#sf').disabled = i === SCENES.length - 1;
    app.querySelectorAll('[data-s]').forEach((b, j) => j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    pointAt(kb, null); hand.point(null);
    // While the words are read, the hands already show the fingers this step is about
    if (i < 2) hand.fingers([...s.text].slice(0, 2).flatMap(reach)); button(); if (on) timer = setTimeout(play, READ);
  };
  const play = () => {
    const cells = [...text.children]; cells.forEach(c => { c.className = ''; });
    halt = auto(SCENES[at].text, { kb, hand, hint: $('#sh'), every: SPEED[prefs.slow ? 'slow' : 'normal'], on: (i, c, down) => { cells[i].className = down ? 'g' : 'c'; }, done() { $('#sh').textContent = ''; if (at < SCENES.length - 1) timer = setTimeout(() => scene(at + 1), 900); else { on = false; done = true; button(); } } });
  };
  $('#sx').onclick = () => { on = !on; if (!on) { clear(); button(); } else if (done) scene(0); else { button(); clear(); play(); } };
  $('#sp').onclick = () => scene(at - 1); $('#sf').onclick = () => scene(at + 1);
  $('#sl').onchange = e => { prefs.slow = e.target.checked; save(); if (on) { clear(); play(); } };
  app.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { on = true; scene(+b.dataset.s); $('.show').scrollIntoView({ block: 'start' }); }; });
  leave(); stop = clear; scene(0); kb.closest('.rig')?.scrollIntoView({ block: 'nearest' });
}

// What a lesson shows before the student types: each new key from the home row and back
export function sample(l, text) {
  if (l?.cap) return text.split(' ').filter(w => /^[A-Z]/.test(w)).slice(0, 3).join(' ');
  if (!l?.add) { const t = text.slice(0, 26); return text.length > 26 ? t.slice(0, Math.max(8, t.lastIndexOf(' '))) : t; }
  const home = { Left: { little: 'a', ring: 's', middle: 'd', first: 'f' }, Right: { little: ';', ring: 'l', middle: 'k', first: 'j' } };
  return [...l.add].filter(baseKey).map(c => { const [h, f] = reach(c)[0], k = home[h][f]; return k === c ? c + c : k + c + k; }).join(' ');
}
