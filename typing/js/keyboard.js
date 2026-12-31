// The keyboard drawn on the page. Each finger has its own colour, and the hint names the finger in words as well.
export const ROWS = [
  [['`', '~'], ['1', '!'], ['2', '@'], ['3', '#'], ['4', '$'], ['5', '%'], ['6', '^'], ['7', '&'], ['8', '*'], ['9', '('], ['0', ')'], ['-', '_'], ['=', '+'], ['Backspace', '', 2]],
  [['Tab', '', 1.5], ...'qwertyuiop'.split('').map(c => [c, c.toUpperCase()]), ['[', '{'], [']', '}'], ['\\', '|', 1.5]],
  [['Caps', '', 1.8], ...'asdfghjkl'.split('').map(c => [c, c.toUpperCase()]), [';', ':'], ["'", '"'], ['Enter', '', 2.2]],
  [['ShiftL', '', 2.3], ...'zxcvbnm'.split('').map(c => [c, c.toUpperCase()]), [',', '<'], ['.', '>'], ['/', '?'], ['ShiftR', '', 2.7]],
  [[' ', '', 6.5]]
];
const HOME = 'asdfjkl;', FINGER = {};
const put = (hand, finger, keys) => { for (const k of keys) FINGER[k] = [hand, finger]; };
put('Left', 'little', '`1qaz'); put('Left', 'ring', '2wsx'); put('Left', 'middle', '3edc'); put('Left', 'first', '45rtfgvb');
put('Right', 'first', '67yuhjnm'); put('Right', 'middle', '8ik,'); put('Right', 'ring', '9ol.'); put('Right', 'little', "0-=p[]\\;'/");
const KEY = {}; for (const r of ROWS) for (const [a, b] of r) { KEY[a] = a; if (b) KEY[b] = a; } KEY['\n'] = 'Enter';
export const NAME = { ShiftL: 'Shift', ShiftR: 'Shift', Backspace: 'Back', ' ': '' };
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

export const shifted = c => KEY[c] != null && KEY[c] !== c && c !== '\n';
export function finger(c) {
  if (c === ' ') return 'Space: use a thumb';
  if (c === '\n') return 'Enter: right hand, little finger';
  const f = FINGER[KEY[c]]; if (!f) return '';
  return `${f[0]} hand, ${f[1]} finger${shifted(c) ? `, and hold Shift with the ${f[0] === 'Left' ? 'right' : 'left'} little finger` : ''}`;
}
export function keyboard({ colours = true, heat = null, label = 'Keyboard' } = {}) {
  return `<div class="kb${colours ? ' fing' : ''}" role="img" aria-label="${esc(label)}">${ROWS.map(r => `<div class="kr">${r.map(([a, b, w = 1]) => {
    const f = FINGER[a], h = heat?.(a), two = b && b.toLowerCase() !== a;
    return `<span class="kk${w > 1 ? ' wide' : ''}${HOME.includes(a) ? ' home' : ''}${a === 'f' || a === 'j' ? ' bump' : ''}" data-k="${esc(a)}"${f ? ` data-f="${f[1]}"` : ''}${h ? ` data-h="${h.level}" title="${esc(h.title)}"` : ''} style="flex:${w}">${two ? `<small>${esc(b)}</small>` : ''}${esc(NAME[a] ?? (a.length === 1 ? a.toUpperCase() : a))}</span>`;
  }).join('')}</div>`).join('')}</div>`;
}
// Which fingers type a character: [hand, finger, key], first the finger on the key and then the one on Shift
export function reach(c) {
  if (c === ' ') return [['Right', 'thumb', ' ']];
  if (c === '\n') return [['Right', 'little', 'Enter']];
  const f = FINGER[KEY[c]]; if (!f) return [];
  return [[...f, KEY[c]], ...(shifted(c) ? [f[0] === 'Left' ? ['Right', 'little', 'ShiftR'] : ['Left', 'little', 'ShiftL']] : [])];
}
const find = (kb, k) => [...kb.querySelectorAll('.kk')].find(x => x.dataset.k === k);
export function pointAt(kb, c) {
  kb.querySelectorAll('.next').forEach(x => x.classList.remove('next'));
  if (c == null) return;
  find(kb, KEY[c])?.classList.add('next');
  if (shifted(c)) find(kb, FINGER[KEY[c]]?.[0] === 'Left' ? 'ShiftR' : 'ShiftL')?.classList.add('next');
}
export function press(kb, c, good = true) {
  const k = find(kb, KEY[c]); if (!k) return;
  k.classList.remove('hit', 'miss'); void k.offsetWidth; k.classList.add(good ? 'hit' : 'miss'); setTimeout(() => k.classList.remove('hit', 'miss'), 160);
}
export const baseKey = c => KEY[c];
