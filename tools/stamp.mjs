// Writes the fingerprints of the program files into sw.js and typing/sw.js. Phones fetch a new version only when they change.
//   node tools/stamp.mjs           writes them
//   node tools/stamp.mjs --check   only says whether they are right (tools/rrb-je/check.mjs runs this too)
// It also finds scripts that a page needs but that are not in the list, and imports that do not exist.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), read = p => readFileSync(join(ROOT, p));
const js = (dir, names) => names.split(' ').map(n => `${dir}/${n}.js`);
const LISTS = {
  'sw.js': ['index.html', 'english.html', 'section.html', 'library.html', 'tests.html', 'test.html', 'read.html', 'practice.html', 'progress.html', 'saved.html', 'formulas.html', 'about.html', '404.html', 'manifest.webmanifest',
    'assets/css/site.css', 'assets/css/exam.css', 'assets/css/english.css', 'assets/icons/icon.svg', 'assets/translate/worker.js', 'assets/translate/bergamot-translator-worker.js',
    ...js('assets/js', 'core store lock count account math wheel theme home section library folders test read exam result practice progress saved formulas formula-card about english english-ui english-core english-say english-voice english-mic english-talk english-free english-partner english-phone english-tools english-tense english-check english-any english-translate english-bridge english-roman english-odia english-test')],
  'typing/sw.js': ['typing/index.html', 'typing/typing.css', 'typing/manifest.webmanifest', 'typing/fonts/anek-odia-latin.woff2', 'typing/icons/icon.svg', 'typing/icons/icon-192.png', 'assets/css/site.css', 'assets/js/count.js',
    ...js('typing/js', 'app theme engine exams passages lessons keyboard hands scene hand-mesh watch live run charts store')]
};
const check = process.argv.includes('--check'), bad = [];
const exported = p => { const s = String(read(p)), out = new Set(); for (const m of s.matchAll(/export\s+(?:async\s+)?(?:const|let|var|function\*?|class)\s+([\w$]+)/g)) out.add(m[1]); for (const m of s.matchAll(/export\s*\{([^}]*)\}/g)) m[1].split(',').forEach(x => x.trim() && out.add(x.trim().split(/\s+as\s+/).pop())); for (const m of s.matchAll(/export\s+(?:const|let)\s+([^;]*?);/g)) for (const n of m[1].matchAll(/(?:^|,\s*)([\w$]+)\s*=/g)) out.add(n[1]); if (/export\s+default/.test(s)) out.add('default'); return out; };
let wrote = 0;
for (const [sw, list] of Object.entries(LISTS)) {
  for (const p of list) if (!existsSync(join(ROOT, p))) bad.push(`${sw}: ${p} does not exist`);
  if (bad.length) break;
  for (const p of list.filter(p => p.endsWith('.js'))) for (const m of String(read(p)).matchAll(/(?:^|[;\n])\s*(?:import|export)\s+(?:([\w$*\s{},]+?)\s+from\s*)?['"](\.[^'"]+\.js)['"]|import\(\s*['"](\.[^'"]+\.js)['"]/g)) {
    const to = normalize(join(dirname(p), m[2] || m[3]));
    if (!existsSync(join(ROOT, to))) { bad.push(`${p} imports ${to}, which does not exist`); continue; }
    if (!list.includes(to) && !to.includes('/vendor/')) bad.push(`${sw}: ${to} is missing in the list (needed by ${p})`);
    const names = m[1]?.match(/\{([^}]*)\}/)?.[1].split(',').map(x => x.trim().split(/\s+as\s+/)[0]).filter(Boolean) || [], has = exported(to);
    for (const n of names) if (!has.has(n)) bad.push(`${p} imports ${n}, but ${to} does not export it`);
  }
  for (const p of list.filter(p => p.endsWith('.html'))) for (const m of String(read(p)).matchAll(/<(?:script|link)[^>]*(?:src|href)="((?!https?:)[^"?]+\.(?:js|css))/g)) { const to = normalize(join(dirname(p), m[1])); if (!list.includes(to)) bad.push(`${sw}: ${to} is missing in the list (needed by ${p})`); }
  const old = String(read(sw)), files = `files: {\n${list.map(p => `    '${p}': '${createHash('sha256').update(read(p)).digest('hex').slice(0, 12)}'`).join(',\n')}\n  }`, now = old.replace(/files: \{[^}]*\}/, () => files);
  if (now === old) continue;
  if (check) bad.push(`${sw}: the fingerprints are old. Run: node tools/stamp.mjs`); else { writeFileSync(join(ROOT, sw), now); wrote++; }
}
bad.forEach(b => console.log('BAD', b));
console.log(bad.length ? `stamp: ${bad.length} problems` : check ? 'stamp: fingerprints are right' : `stamp: ${wrote} of ${Object.keys(LISTS).length} lists written`);
process.exitCode = bad.length ? 1 : 0;
