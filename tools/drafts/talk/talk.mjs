// a talk in the terminal: node talk.mjs "sentence" "sentence" ...   or node talk.mjs @file
import fs from 'node:fs'; const R = '/home/user/studychakra.github.io/', P = await import(`${R}assets/js/english-partner.js?${Date.now()}`), K = await import(`${R}assets/js/english-check.js`), C = await import(`${R}assets/js/english-core.js`);
const data = JSON.parse(fs.readFileSync(`${R}content/english/free.json`)), W = JSON.parse(fs.readFileSync(`${R}content/english/words.json`)); let a = process.argv.slice(2), past = {}; if (a[0]?.startsWith('name=')) past = { name: a.shift().slice(5), done: ['day', 'family'], n: 1 }; if (a[0]?.[0] === '@') a = fs.readFileSync(a[0].slice(1), 'utf8').split('\n').filter(Boolean);
let seed = 7; const rest = () => (seed = seed * 16807 % 2147483647) / 2147483647, p = P.partner(data, { past, rest, mean: w => W.w[w] || null, words: Object.keys(W.w), now: () => new Date(2027, 0, 1, 17, 20) });
const out = l => l.forEach(x => console.log('   C:', P.shown(x[0], p.facts.name))); out(p.start().l);
for (const t of a) { const en = K.check(t, true).fixed || t; console.log('L:', t, en !== t ? `  [${en}]` : ''); const r = p.answer(en, t); out(r.l); if (r.slow) console.log('      (slowly)'); if (r.ideas) p.ideas().forEach(x => console.log('      idea:', x[0])); if (r.over) { console.log('   (end)'); break; } }
console.log(JSON.stringify(p.memory()));
