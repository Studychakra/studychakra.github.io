// Two small charts: words in each minute of a test, and speed from test to test
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const top = (vals, goal) => { const m = Math.max(goal * 1.25, ...vals) * 1.05; return Math.ceil(m / 10) * 10; };
const frame = (W, H, L, B, T, max, y, R) => { const step = max > 100 ? 40 : 20; let s = ''; for (let v = 0; v <= max; v += step) s += `<line class="${v ? 'grid' : 'base'}" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`; return s; };
const goalLine = (W, L, y, goal, R) => `<line class="goal-line" x1="${L}" x2="${W - R}" y1="${y(goal)}" y2="${y(goal)}"/><text class="goal-text" x="${W - R + 8}" y="${y(goal) + 5}">${goal} needed</text>`;

export function paceChart(pace, goal, secs) {
  const W = 640, H = 220, L = 34, B = 26, T = 14, R = 84, max = top(pace, goal), y = v => H - B - v / max * (H - B - T), slot = (W - L - R) / Math.max(pace.length, 5), w = Math.min(24, slot - 6), part = secs % 60 >= 20 && secs % 60 < 59.5;
  const bars = pace.map((v, i) => { const x = L + slot * i + (slot - w) / 2, h = Math.max(1, H - B - y(v)), r = Math.min(4, h), name = part && i === pace.length - 1 && pace.length > Math.floor(secs / 60) ? 'Last part, as a full minute' : `Minute ${i + 1}`;
    return `<g class="mk" tabindex="0" data-tip="${esc(`${name}: ${v} words`)}"><rect class="hot" x="${L + slot * i}" y="${T}" width="${slot}" height="${H - B - T}"/><path class="bar-m" d="M${x} ${H - B}V${y(v) + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${H - B}z"/><text x="${x + w / 2}" y="${H - 8}" text-anchor="middle">${i + 1}</text></g>`; }).join('');
  return `<figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`Words typed in each minute: ${pace.join(', ')}. Needed: ${goal}.`)}">${frame(W, H, L, B, T, max, y, R)}${bars}${goalLine(W, L, y, goal, R)}</svg><div class="tip" hidden></div></figure>`;
}
export function speedChart(list, goal) {
  const W = 640, H = 240, L = 34, B = 14, T = 16, R = 84, vals = list.map(t => t.wpm), max = top(vals, goal), y = v => H - B - v / max * (H - B - T), x = i => list.length < 2 ? (L + W - R) / 2 : L + 10 + (W - L - R - 24) * i / (list.length - 1);
  const pts = vals.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`), slot = list.length < 2 ? W - L : (W - L - R - 24) / (list.length - 1), last = vals.length - 1;
  return `<figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`Speed in the last ${list.length} tests, from ${vals[0]} to ${vals[last]} words a minute. The same numbers are in the table below.`)}">${frame(W, H, L, B, T, max, y, R)}${goalLine(W, L, y, goal, R)}
<path class="line-m" d="M${pts.join('L')}"/>${list.map((t, i) => `<g class="mk" tabindex="0" data-tip="${esc(`${t.when}: ${t.wpm} words a minute, ${t.acc}% correct`)}"><rect class="hot" x="${x(i) - slot / 2}" y="${T}" width="${slot}" height="${H - B - T}"/><circle class="dot-m${i === last || list.length <= 12 ? ' show' : ''}" cx="${x(i)}" cy="${y(vals[i])}" r="4.5"/></g>`).join('')}<text class="end-text" text-anchor="middle" x="${x(last)}" y="${y(vals[last]) - 12}">${vals[last]}</text></svg><div class="tip" hidden></div></figure>`;
}
export function tips(root) {
  root.querySelectorAll('.chart').forEach(f => {
    const tip = f.querySelector('.tip'), show = g => { tip.textContent = g.dataset.tip; tip.hidden = false; const a = f.getBoundingClientRect(), b = g.querySelector('.bar-m,.dot-m').getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(a.width - w, b.left - a.left + b.width / 2 - w / 2)) + 'px'; tip.style.top = Math.max(0, b.top - a.top - tip.offsetHeight - 8) + 'px'; };
    f.addEventListener('pointerover', e => { const g = e.target.closest('.mk'); if (g) show(g); }); f.addEventListener('pointerleave', () => { tip.hidden = true; });
    f.addEventListener('focusin', e => { const g = e.target.closest('.mk'); if (g) show(g); }); f.addEventListener('focusout', () => { tip.hidden = true; });
  });
}
