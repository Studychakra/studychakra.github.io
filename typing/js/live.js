// A line that marks each letter as it is typed. Used by the front page, the lessons and the drills. The exam test does not do this.
import { clean } from './engine.js';
import { pointAt, press, finger, baseKey } from './keyboard.js';

const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
export function live(box, text, { kb, hand, hint, done, start } = {}) {
  const id = 'lt' + Math.random().toString(36).slice(2, 7);
  box.innerHTML = `<div class="lt"><p class="lt-text" aria-hidden="true">${text.split(/( )/).filter(Boolean).map(w => w === ' ' ? '<i> </i>' : `<span>${[...w].map(c => `<i>${esc(c)}</i>`).join('')}</span>`).join('')}</p><p class="sr" id="${id}">${esc(text)}</p>
<textarea class="lt-in" aria-label="Type the text here" aria-describedby="${id}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-gramm="false"></textarea></div>`;
  const root = box.firstElementChild, inp = root.querySelector('textarea'), cells = [...root.querySelectorAll('.lt-text i')], keys = {};
  let v = '', t0 = 0, strokes = 0, wrong = 0, over = false, far = 0;
  const point = () => { const c = over ? null : text[v.length]; if (kb) pointAt(kb, c); hand?.point(c); if (hint) hint.textContent = c == null ? '' : finger(c); };
  const paint = () => { cells.forEach((c, i) => { c.className = i < v.length ? (v[i] === text[i] ? 'g' : 'b') : i === v.length ? 'c' : ''; }); point(); };
  const take = now => {
    if (over) return;
    now = clean(now).replace(/\n/g, ' ').slice(0, text.length);
    let same = 0; while (same < v.length && same < now.length && v[same] === now[same]) same++;
    if (now.length > same && !t0) { t0 = performance.now(); start?.(); }
    for (let i = same; i < now.length; i++) {
      const good = now[i] === text[i]; strokes++; if (!good) wrong++;
      if (i >= far) { const k = keys[text[i]] ||= [0, 0]; k[0]++; if (!good) k[1]++; far = i + 1; }   // a letter is judged once, the first time it is reached
      if (kb) press(kb, now[i], good); hand?.tap(now[i]);
    }
    v = now; paint();
    if (v.length >= text.length) {
      over = true; inp.readOnly = true; point();
      const secs = Math.max(.5, (performance.now() - t0) / 1000);
      done?.({ secs, wpm: Math.round(text.length / 5 / (secs / 60)), acc: Math.round((1 - wrong / Math.max(1, strokes)) * 1000) / 10, keys });
    }
  };
  inp.oninput = () => { take(inp.value); if (inp.value !== v) inp.value = v; };
  inp.onkeydown = e => { if (e.key.startsWith('Arrow') || e.key === 'Home') e.preventDefault(); };
  for (const n of ['paste', 'drop']) inp.addEventListener(n, e => e.preventDefault());
  inp.onfocus = () => root.classList.add('on'); inp.onblur = () => root.classList.remove('on');
  paint();
  return { input: inp, point, feed(c) { inp.value = v + c; inp.oninput(); }, next: () => text[v.length], get started() { return t0 > 0; }, baseKey };
}
