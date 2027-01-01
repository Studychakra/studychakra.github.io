import fs from 'fs';
const K = await import('/home/user/studychakra.github.io/assets/js/english-core.js');
const cells = new Map();
for (let n = 1; n <= 6; n++) for (const L of JSON.parse(fs.readFileSync(`/home/user/studychakra.github.io/content/english/level-${n}.json`)).lessons) {
  const b = K.buildable(L).length;
  console.log(n, L.id.padEnd(18), 'p', L.p.length, 't', L.t.length, 'rows', L.t.map(t => t.r.length + 'x' + t.h.length).join(','), 'e', L.e.length, 'build', b, 'x', L.x.length, 'w', L.w.length, L.k || '', 'q', L.q.length, 'pairs', L.w.length ? K.pairsFor(L, 'or').length : 0);
  for (const t of L.t) { for (const r of t.r) for (const c of r) if (typeof c === 'string') cells.set(c, L.id); }
}
const all = [...cells.keys()]; console.log(all.length); console.log(all.filter(c => /[^A-Za-z ,’.?!'-]/.test(c)).join(' | '));
