// Runs all tests of the website, two at a time. node tools/tests/run.mjs [root] [name ...]
// A test counts as passed only if it ends well and its last result line says "0 not ok".
import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), root = path.resolve(args[0] && fs.existsSync(args[0]) ? args.shift() : path.join(here, '../..'));
const ALL = ['all.cjs', 'flow.cjs', 'flow2.cjs', 'flow3.cjs', 'practice.cjs', 'links.cjs', 'mic.cjs', 'any.cjs', 'voice.cjs', 'field.cjs', 'folders.cjs', 'menu.cjs', 'open.cjs', 'core.mjs', 'sentences.mjs'];
const NEEDS = { 'open.cjs': 'assets/js/english-free.js' };   // a test of a part that is not in this version yet is left out, and that is said
const list = path.join(os.tmpdir(), 'sc-voice-list.json'); execFileSync(process.execPath, [path.join(root, 'tools/voice/list.mjs'), list]);
const todo = ALL.filter(f => !args.length || args.includes(f.split('.')[0])), failed = [];
const one = f => new Promise(done => {
  if (NEEDS[f] && !fs.existsSync(path.join(root, NEEDS[f]))) { console.log(`LEFT OUT ${f}: ${NEEDS[f]} is not there`); return done(); }
  const t = Date.now(), pre = f.endsWith('.cjs') && f !== 'field.cjs' ? ['-r', path.join(here, 'choose-all.cjs')] : [], c = spawn(process.execPath, [...pre, path.join(here, f), root], { env: { ...process.env, VOICE_LIST: list } }); let out = '';
  const stop = setTimeout(() => { out += '\nTOO SLOW, stopped'; c.kill('SIGKILL'); }, 300000); c.stdout.on('data', x => out += x); c.stderr.on('data', x => out += x);
  c.on('close', code => { clearTimeout(stop); const m = [...out.matchAll(/(\d+) not ok|not ok: (\d+)|bad in all (\d+)/g)].at(-1), bad = m ? +(m[1] ?? m[2] ?? m[3]) : -1, ok = code === 0 && bad === 0; if (!ok) failed.push(f); console.log(`${ok ? 'PASSED' : 'FAILED'} ${f} (${Math.round((Date.now() - t) / 1000)} s)`); if (!ok) console.log(out.split('\n').map(l => '    ' + l.slice(0, 400)).slice(-60).join('\n')); done(); });
});
await Promise.all([0, 1].map(async () => { while (todo.length) await one(todo.shift()); }));
console.log(failed.length ? `FAILED: ${failed.join(', ')}` : 'All tests passed'); process.exit(failed.length ? 1 : 0);
