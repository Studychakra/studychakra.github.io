// The hands on the keyboard. hands() gives the desk in 3D. A device that cannot draw it gets flat hands over the flat keyboard.
// Flat hands: The finger that types the next letter moves to its key, the others rest on the home row.
// All sizes are in hundredths of the keyboard's width, so the hands fit any screen.
import { reach, pointAt, press, finger } from './keyboard.js';
import { scene } from './scene.js';

const HOME = { Left: { little: 'a', ring: 's', middle: 'd', first: 'f' }, Right: { little: ';', ring: 'l', middle: 'k', first: 'j' } };
const LONG = { little: 15, ring: 14.2, middle: 13.8, first: 14.2 }, WIDE = { little: 4.3, ring: 4.9, middle: 5, first: 5, thumb: 5.6 }, FINGERS = ['little', 'ring', 'middle', 'first', 'thumb'];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches, n = v => v.toFixed(2);

export function hands(kb) {
  const rig = kb.closest('.rig'), at = { shown: true, tau: 45, want: null }; let H = null;
  const plain = () => { if (!kb.isConnected) return; H?.quit?.(); H?.canvas?.remove(); rig?.classList.remove('real'); H = flat(kb); H.pace(at.tau); H.show(at.shown); at.want?.(); };
  if (rig) { H = scene(kb, { top: .175, onSlow: plain }); if (H) { rig.classList.add('real'); kb.after(H.canvas); H.frame(); } }
  if (!H) H = flat(kb);
  return { get real() { return !!H.canvas; }, get now() { return H; }, point(c) { at.want = () => H.point(c); at.want(); }, fingers(l) { at.want = () => H.fingers(l); at.want(); }, tap: c => H.tap(c), pace(ms) { at.tau = ms; H.pace(ms); }, show(v) { at.shown = v; H.show(v); } };
}
// The computer on the desk: a screen with a window, and the keyboard in front of it
export const desk = (title, inside, keys, foot = '') => `<div class="rig"><div class="mon"><div class="win"><div class="win-t"><i></i><b>${title}</b><span aria-hidden="true"><i></i><i></i><i></i></span></div><div class="win-b">${inside}</div><div class="win-s">${foot}</div></div></div>${keys}</div>`;

function flat(kb) {
  const box = document.createElement('div'); box.className = 'kbh'; kb.replaceWith(box); box.append(kb);
  const id = 'hf' + Math.random().toString(36).slice(2, 7), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'hands'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".78" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="-20" y="0" width="140" height="80"><rect x="-20" y="0" width="140" height="80" fill="url(#${id})"/></mask></defs><g mask="url(#${id}m)">${['Left', 'Right'].map(h => `<g data-hand="${h}"><g class="h-body">${['edge', 'skin'].map(k => `<g class="h-${k}"><path data-p="palm"/>${FINGERS.map(f => `<path data-p="${f}"/>`).join('')}</g>`).join('')}<path class="h-line"/></g>${FINGERS.map(f => `<ellipse class="h-nail" data-f="${f}"/>`).join('')}</g>`).join('')}</g>`;
  box.append(svg);
  const parts = {}; for (const h of ['Left', 'Right']) { const g = svg.querySelector(`[data-hand=${h}]`); parts[h] = { paths: Object.fromEntries(['palm', ...FINGERS].map(k => [k, [...g.querySelectorAll(`[data-p=${k}]`)]])), nails: Object.fromEntries(FINGERS.map(f => [f, g.querySelector(`.h-nail[data-f=${f}]`)])), line: g.querySelector('.h-line') }; }
  let at = {}, home = {}, goal = {}, cur = {}, tap = {}, tau = 45, frame = 0, last = 0, tall = 60, want = [];

  // Where every key is, measured on the page
  const measure = () => {
    const r = kb.getBoundingClientRect(); if (!r.width) return; const u = 100 / r.width; at = {};
    for (const k of kb.querySelectorAll('.kk')) { const q = k.getBoundingClientRect(); at[k.dataset.k] = [(q.left + q.width / 2 - r.left) * u, (q.top + q.height * .95 - r.top) * u]; }
    tall = box.getBoundingClientRect().height * u; svg.setAttribute('viewBox', `0 0 100 ${n(tall)}`); svg.querySelectorAll('mask, mask rect').forEach(x => x.setAttribute('height', tall));
    for (const h of ['Left', 'Right']) { home[h] = {}; for (const f in HOME[h]) home[h][f] = at[HOME[h][f]]; home[h].thumb = [home[h].first[0] + (h === 'Left' ? 6.6 : -6.6), at[' '][1] - 1.6]; }
    aim(); cur = structuredClone(goal); draw();
  };
  // The hand follows a finger that has far to go, and then the other fingers have to leave the home row a little
  const aim = () => {
    for (const h of ['Left', 'Right']) {
      const g = { move: [0, 0] }; for (const f of FINGERS) g[f] = [...home[h][f]];
      const w = want.find(x => x[0] === h && at[x[2]]);
      if (w && w[1] !== 'thumb') {
        const t = at[w[2]], d = [t[0] - home[h][w[1]][0], t[1] - home[h][w[1]][1]], len = Math.hypot(...d), s = len ? (len * .18 + Math.max(0, len - 8) * .55) / len : 0; g.move = d.map(v => v * s);
        const m = Math.hypot(...g.move), o = m ? Math.max(0, m - 1.8) * .85 / m : 0; for (const f of FINGERS) g[f] = g[f].map((v, i) => v + g.move[i] * o); g[w[1]] = [...t];
      }
      goal[h] = g;
    }
  };
  const draw = () => {
    for (const h of ['Left', 'Right']) {
      const c = cur[h], s = h === 'Left' ? 1 : -1, P = parts[h], set = (k, d, w) => P.paths[k].forEach((p, i) => { p.setAttribute('d', d); p.style.strokeWidth = i ? w : w + 1; });
      const mid = (home[h].ring[0] + home[h].middle[0]) / 2 + s * 1.2 + c.move[0], y0 = home[h].middle[1] + c.move[1], K = {}; ['little', 'ring', 'middle', 'first'].forEach((f, i) => { K[f] = [mid + s * (i - 1.5) * 5.3, y0 + LONG[f]]; });
      let folds = '';
      for (const f of ['little', 'ring', 'middle', 'first']) {
        const a = K[f], b = c[f], d = [b[0] - a[0], b[1] - a[1]], len = Math.hypot(...d) || 1, slack = Math.sqrt(Math.max(0, (LONG[f] * 1.08) ** 2 - len * len)) * .16, side = s * (f === 'first' ? 1 : f === 'middle' ? .2 : -.8), m = [a[0] + d[0] * .52 - d[1] / len * slack * side, a[1] + d[1] * .52 + d[0] / len * slack * side];
        const dip = tap[h + f] ? .5 : 0, w = WIDE[f] - dip; set(f, `M${n(a[0])} ${n(a[1])}Q${n(m[0])} ${n(m[1])} ${n(b[0])} ${n(b[1])}`, w); nail(P.nails[f], m, b, w);
        folds += `M${n(m[0] - w * .24)} ${n(m[1])}q${n(w * .24)} ${n(-.7)} ${n(w * .48)} 0`;
      }
      const base = [K.first[0] + s * 1.2, K.first[1] + 10.5], t = c.thumb, j = [(base[0] + t[0]) / 2 + s * 1.9, (base[1] + t[1]) / 2 + .6], w = WIDE.thumb - (tap[h + 'thumb'] ? .6 : 0);
      set('thumb', `M${n(base[0] - s * 3)} ${n(base[1] + 3)}Q${n(j[0])} ${n(j[1])} ${n(t[0])} ${n(t[1] + .5)}`, w); nail(P.nails.thumb, j, [t[0], t[1] + .5], w);
      const wr = [mid - s * 2.2, y0 + LONG.middle + 17], o = s * 7.6, low = tall + 6;
      set('palm', `M${n(K.little[0])} ${n(K.little[1] + .6)}L${n(K.ring[0])} ${n(K.ring[1] + .4)}L${n(K.middle[0])} ${n(K.middle[1])}L${n(K.first[0])} ${n(K.first[1] + .6)}L${n(K.first[0] + s * 1.6)} ${n(K.first[1] + 5)}L${n(base[0] + s * .4)} ${n(base[1])}Q${n(base[0] - s * 1.5)} ${n(base[1] + 5)} ${n(wr[0] + o * .72)} ${n(wr[1])}L${n(wr[0] + o * .55 - s * 3)} ${n(low)}H${n(wr[0] - o * .95 - s * 3)}L${n(wr[0] - o * .72)} ${n(wr[1])}Q${n(K.little[0] - s * .6)} ${n(K.little[1] + 9)} ${n(K.little[0])} ${n(K.little[1] + .6)}Z`, 4.4);
      P.line.setAttribute('d', folds);
    }
  };
  const nail = (el, m, b, w) => { const a = Math.atan2(b[1] - m[1], b[0] - m[0]), x = b[0] + Math.cos(a) * w * .12, y = b[1] + Math.sin(a) * w * .12; el.setAttribute('rx', n(w * .33)); el.setAttribute('ry', n(w * .27)); el.setAttribute('transform', `translate(${n(x)} ${n(y)}) rotate(${n(a * 180 / Math.PI)})`); };
  const step = now => {
    frame = 0; if (!box.isConnected) return; const k = 1 - Math.exp(-Math.min(60, now - last) / tau); last = now; let far = 0;
    for (const h of ['Left', 'Right']) for (const f in cur[h]) for (const i of [0, 1]) { const d = goal[h][f][i] - cur[h][f][i]; cur[h][f][i] += d * k; far = Math.max(far, Math.abs(d)); }
    let busy = false; for (const f in tap) { if (now > tap[f]) delete tap[f]; else busy = true; }
    if (far < .03) cur = structuredClone(goal); draw(); if (far >= .03 || busy) go();
  };
  const go = () => { if (!frame && box.isConnected) { if (!last || performance.now() - last > 100) last = performance.now() - 16; frame = requestAnimationFrame(step); } };
  const move = () => { if (!at.a) return; aim(); for (const h of ['Left', 'Right']) for (const f of FINGERS) parts[h].nails[f].classList.toggle('on', want.some(w => w[0] === h && w[1] === f)); if (still()) { cur = structuredClone(goal); draw(); } else go(); };
  const eye = new ResizeObserver(() => { if (box.isConnected) measure(); else eye.disconnect(); }); eye.observe(kb); measure();
  return {
    box, point(c) { want = c == null ? [] : reach(c); move(); },
    fingers(list) { want = list; move(); },                                       // [[hand, finger, key], …] at most one for each hand
    tap(c) { for (const w of reach(c)) tap[w[0] + w[1]] = performance.now() + 110; if (!still()) go(); },
    pace(ms) { tau = ms; }, show(v) { box.classList.toggle('off', !v); if (v) measure(); }
  };
}

// Types a text by itself, slowly enough to follow. Gives a function that stops it.
export function auto(text, { kb, hand, hint, every = 620, on, done }) {
  let i = 0, timer = 0, over = false; hand.pace(Math.min(95, every / 6));
  const next = () => {
    if (over || !kb.isConnected) return; if (i >= text.length) { over = true; pointAt(kb, null); hand.point(null); done?.(); return; }
    const c = text[i]; pointAt(kb, c); hand.point(c); if (hint) hint.textContent = finger(c); on?.(i, c, false);
    timer = setTimeout(() => { if (over) return; press(kb, c); hand.tap(c); on?.(i, c, true); i++; timer = setTimeout(next, every * .38); }, every * .62);
  };
  next(); return () => { over = true; clearTimeout(timer); hand.pace(45); };
}
