// node od.mjs : the Odia sentences of the course to Hindi; od.out = Hindi, od.ref = English of the course
import fs from 'fs'; import { build } from '/home/user/studychakra.github.io/assets/js/english-odia.js';
const R = '/home/user/studychakra.github.io/', d = JSON.parse(fs.readFileSync('pieces.json')), B = build(fs.readFileSync(R + 'content/english/odia.txt', 'utf8'), new Set(d.hi));
const file = process.argv[2]; let L = file ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(x => x.split(' | ')) : Object.entries(JSON.parse(fs.readFileSync(R + 'content/english/words.json')).s).map(([en, v]) => [v[0], en]);
const a = performance.now(), H = L.map(x => { try { return B.hindi(x[0]); } catch (e) { return 'ERR ' + e.stack.split('\n').slice(0, 3).join(' '); } }); console.error(L.length, 'sentences', Math.round(performance.now() - a), 'ms;', B.forms.size, 'verb forms;', B.words.size, 'words; errors', H.filter(x => /^ERR/.test(x)).length); const e = H.find(x => /^ERR/.test(x)); if (e) console.error(e);
fs.writeFileSync('od.in', H.map(x => x || '।').join('\n')); fs.writeFileSync('od.src', L.map(x => x.join(' | ')).join('\n'));
