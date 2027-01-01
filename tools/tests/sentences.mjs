// "My sentence": the wrong sentences must be corrected as wanted, the right ones must be left alone. node sentences.mjs [root]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(process.argv[2] || path.join(here, '../..'));
const load = f => import(pathToFileURL(path.join(root, 'assets/js', f))), K = await load('english-check.js'), C = await load('english-core.js');
const norm = x => C.normal(x).join(' '), lines = f => fs.readFileSync(path.join(here, 'lists', f), 'utf8').split('\n').filter(Boolean);
const KNOWN = 3;   // wrong sentences that the checker did not correct as wanted on 1 January 2027; lower this number when it learns them
let n = 0, missed = 0, alarms = 0;
for (const f of ['wrong.txt', 'wrong2.txt', 'wrong3.txt', 'fresh.txt', 'fresh2.txt', 'fresh3.txt']) for (const l of lines(f)) { const [wrong, want] = l.split('|'), got = K.check(wrong).fixed; n++; if (!want.split(' / ').some(y => norm(y) === norm(got))) { missed++; console.log('missed:', wrong, '| got:', got, '| want:', want); } }
for (const f of ['right.txt', 'right2.txt']) for (const l of lines(f)) { n++; if (K.check(l).found.length) { alarms++; console.log('false alarm:', l); } }
console.log(`${n} checks, ${alarms + Math.max(0, missed - KNOWN)} not ok (${missed} missed, ${KNOWN} of them known)`);
