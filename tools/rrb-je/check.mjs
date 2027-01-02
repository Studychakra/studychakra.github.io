// Reads the RRB JE CBT 1, the current affairs, the Odisha GK and the topic-wise tests of engineering subjects in the way the website reads them: formulas, tables, options and the catalog.
// node tools/rrb-je/check.mjs
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { rich, plain, formulaProblems } from '../../assets/js/math.js';
import { sections } from './sections.mjs';

const root = new URL('../../', import.meta.url), read = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const cat = read('content/catalog.json'), bad = [], say = (...a) => bad.push(a.join(' '));
const mine = cat.tests.filter(t => ['rrb-je-cbt1', 'current-affairs', 'odisha-ca', 'thermo-topics', 'fluid-topics', 'som-topics', 'heat-topics', 'tom-topics', 'md-topics'].includes(t.group)), ids = new Set();
let n = 0, tables = 0;
for (const t of cat.tests) { if (ids.has(t.id)) say(t.id, 'is in the catalog twice'); ids.add(t.id); }
// every other folder in which a test is shown must exist, and so must the topic under which it stands there
for (const t of cat.tests) {
  for (const a of t.also || []) {
    const [s, g] = a.includes('/') ? a.split('/') : [t.section, a], group = cat.sections.find(x => x.id === s)?.groups.find(x => x.id === g);
    if (!group) say(t.id, 'is shown in a folder that does not exist:', a);
    else if (t.topicIn?.[g] && !group.topics.includes(t.topicIn[g])) say(t.id, 'topic is not in the folder', a + ':', t.topicIn[g]);
  }
  for (const g of Object.keys(t.topicIn || {})) if (!t.also?.some(a => a === g || a.endsWith('/' + g))) say(t.id, 'has a topic for a folder in which it is not shown:', g);
}
for (const t of mine) {
  if (!existsSync(new URL(t.file, root))) { say(t.id, 'has no file'); continue; }
  const { questions: Q } = read(t.file); n += Q.length;
  if (Q.length !== t.count) say(t.id, 'count is', t.count, 'but there are', Q.length);
  const topics = cat.sections.find(s => s.id === t.section).groups.find(g => g.id === t.group)?.topics || [];
  if (!topics.includes(t.topic)) say(t.id, 'topic is not in the group:', t.topic);
  Q.forEach((q, i) => {
    const at = `${t.id} ${i + 1}:`;
    for (const x of [q.q, q.x, ...q.o]) {
      for (const p of formulaProblems(x)) say(at, p, '|', x.slice(0, 80));
      if (/undefined|\bNaN\b|None|null|\bTrue\b|\bFalse\b|Fraction\(/.test(x.replace(/None of /g, ''))) say(at, 'odd word |', x.slice(0, 120));
      if (/^\s|\s$| [,.;](?!\d)|\.\.(?!\.)|,,/.test(x.replace(/\.\.\./g, '…').replace(/\$[^$]*\$/g, 'm'))) say(at, 'spaces or marks |', JSON.stringify(x.slice(0, 160)));
      if (/\*\*|\[u\]|\|/.test(rich(x).replace(/<[^>]*>/g, ''))) say(at, 'marks are left over |', x.slice(0, 120));
    }
    if (q.o.length !== 4 || new Set(q.o.map(o => plain(o).toLowerCase())).size !== 4) say(at, 'options are not different', q.o);
    if (!(q.a >= 0 && q.a < 4)) say(at, 'no right option');
    if (!q.x) say(at, 'no explanation');
    if (rich(q.q).includes('class="qtab')) tables++;
  });
  const by = sections(Q.map(q => ({ topic: q.t })), t.type === 'full'), want = t.type === 'full' ? 4 : 0;
  if ((by ? new Set(by).size : 0) !== want) say(t.id, 'shows', by ? new Set(by).size : 0, 'section tabs, wanted', want);
}
for (const b of bad) console.log('BAD', b);
console.log(`${mine.length} tests, ${n} questions, ${tables} tables: ${bad.length} problems`);
const stamp = spawnSync(process.execPath, [fileURLToPath(new URL('../stamp.mjs', import.meta.url)), '--check'], { encoding: 'utf8' });
console.log(stamp.stdout.trim());
process.exitCode = bad.length || stamp.status ? 1 : 0;
