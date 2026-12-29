// The Konark-style wheel is also a gear: its teeth really mesh with the gears beside it.
// Its eight broad spokes light up as the visitor reaches the daily goal.

const f = n => Math.round(n * 100) / 100;
const pt = (r, a) => `${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`;
const T = Math.PI * 2;

// Outline of a gear with n teeth and module m; tooth number 0 points along +x, then turned by phase
export function gearPath(n, m, phase = 0) {
  const rp = n * m / 2, ro = rp + m * 0.9, ri = rp - m * 1.1, p = T / n;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = phase + i * p;
    d += `${i ? 'L' : 'M'}${pt(ri, a - p * .33)}L${pt(ro, a - p * .13)}A${f(ro)} ${f(ro)} 0 0 1 ${pt(ro, a + p * .13)}L${pt(ri, a + p * .33)}A${f(ri)} ${f(ri)} 0 0 1 ${pt(ri, a + p * .67)}`;
  }
  return d + 'Z';
}

const ring = (n, r, fn, off = 0) => Array.from({ length: n }, (_, i) => fn(i, off + i * T / n, r)).join('');
const deg = a => f(a * 180 / Math.PI);

// lit = 0..8 spokes shown as done
export function wheel(lit = 0, { teeth = true, cls = '' } = {}) {
  const major = ring(8, 0, (i, a) => `<g transform="rotate(${deg(a)})" class="w-sp${i < lit ? ' on' : ''}"><path d="M14 -2.6L33 -4.4Q46 -5.6 57 -4.4L73 -3.4V3.4L57 4.4Q46 5.6 33 4.4L14 2.6Z"/><circle cx="45" r="9.4"/><circle cx="45" r="5.6" class="w-eye"/><circle cx="45" r="2.1" class="w-dot"/></g>`, -Math.PI / 2);
  const minor = ring(8, 0, (i, a) => `<g transform="rotate(${deg(a)})" class="w-mi"><path d="M15 -1L73 -1.5V1.5L15 1Z"/><path d="M53 0L58 -3.4L63 0L58 3.4Z"/></g>`, -Math.PI / 2 + T / 16);
  const beads = ring(48, 81.5, (i, a, r) => `<circle cx="${f(r * Math.cos(a))}" cy="${f(r * Math.sin(a))}" r="${i % 3 ? 1.7 : 2.9}"/>`);
  const petals = ring(12, 0, (i, a) => `<path transform="rotate(${deg(a)})" d="M7 0Q11 -4.4 17.5 0Q11 4.4 7 0Z"/>`);
  return `<svg viewBox="-101 -101 202 202" class="wheel ${cls}" aria-hidden="true" focusable="false">
<path class="w-rim" d="${teeth ? gearPath(48, 4) : 'M-100 0A100 100 0 1 0 100 0A100 100 0 1 0 -100 0Z'}"/>
<circle class="w-band" r="87.5"/><g class="w-beads">${beads}</g>
<circle class="w-field" r="75.5"/><circle class="w-line" r="75.5"/>
${minor}${major}
<circle class="w-hub" r="19"/><g class="w-pet">${petals}</g><circle class="w-core" r="6.4"/></svg>`;
}

// Plain steel gear with round lightening holes
export function gear(n, { m = 4, phase = 0, holes = 5, cls = '' } = {}) {
  const rp = n * m / 2, box = rp + m * 1.1, rh = rp * .24;
  const cut = ring(holes, rp * .54, (i, a, r) => `<circle class="g-hole" cx="${f(r * Math.cos(a))}" cy="${f(r * Math.sin(a))}" r="${f(rh * .82)}"/>`);
  return `<svg viewBox="${f(-box)} ${f(-box)} ${f(box * 2)} ${f(box * 2)}" class="gear ${cls}" aria-hidden="true" focusable="false"><path class="g-body" d="${gearPath(n, m, phase)}"/>${cut}<circle class="g-hub" r="${f(rp * .22)}"/><circle class="g-hole" r="${f(rp * .1)}"/></svg>`;
}

// Works out where each gear sits and how it must be turned so that the teeth mesh
export function gearTrain() {
  const M = 4, N1 = 48, R1 = N1 * M / 2, W = 300, H = 262, cx = 176, cy = 146;
  const list = [{ n: 48, x: cx, y: cy, box: 101, spin: 1, sec: 72 }];
  for (const [n, th, cls, holes] of [[18, 216, 'g-a', 5], [12, 138, 'g-b', 4]]) {
    const a = th * Math.PI / 180, r = n * M / 2, D = R1 + r;
    list.push({ n, cls, holes, x: cx + D * Math.cos(a), y: cy + D * Math.sin(a), box: r + M * 1.1, spin: -1, sec: 72 * n / N1, phase: a + Math.PI + Math.PI / n + a * N1 / n });
  }
  return { W, H, list };
}
export function heroArt(lit = 0) {
  const { W, H, list } = gearTrain();
  return `<div class="train" style="aspect-ratio:${W}/${H}">` + list.map(g => {
    const pos = `left:${f((g.x - g.box) / W * 100)}%;top:${f((g.y - g.box) / H * 100)}%;width:${f(g.box * 2 / W * 100)}%`;
    return g.n === 48
      ? `<button type="button" class="spin-btn" id="spin" style="${pos}" aria-label="Spin the wheel for a random question"><span class="turn" style="--sec:${g.sec}s">${wheel(lit)}</span></button>`
      : `<span class="turn back ${g.cls}" style="${pos};--sec:${f(g.sec)}s">${gear(g.n, { phase: g.phase, holes: g.holes })}</span>`;
  }).join('') + '</div>';
}
