// Makes and opens the password-protected content packs. Runs on a computer with Node 20 or newer, not on the website.
//   node tools/lock.mjs pack <folder> <id> "<name>"    encrypts <folder> into content/locked and lists it in content/catalog.json
//   node tools/lock.mjs owner                          sets or changes the password of the Owner desk
//   node tools/lock.mjs formulas <id> <file>           puts a new formula list ({ "formulas": [...] }) into a pack and leaves its tests and PDFs as they are
//   node tools/lock.mjs add <id> <folder>             adds the tests and groups of <folder> to a pack, or replaces tests with the same id. Devices and accounts that are already let in stay let in
//   node tools/lock.mjs unpack <id> <folder>           decrypts a pack into <folder>, for example to edit it or change its password
// The password is read from the LOCK_PASSWORD variable. Keep <folder> outside the website folder: everything inside it becomes public.
// <folder> holds index.json { groups, tests, materials, formulas, section?, about? } and the files that its tests and materials name in "file".
import fs from 'node:fs'; import path from 'node:path'; import { webcrypto as c, randomBytes as rnd } from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { tidyPassword } from '../assets/js/lock.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = f => path.join(root, f), [cmd, a, b, name] = process.argv.slice(2);
const pw = process.env.LOCK_PASSWORD || ''; if (!pw || !(cmd === 'owner' || ['pack', 'unpack', 'formulas', 'add'].includes(cmd) && b)) { console.error('Set LOCK_PASSWORD, then: pack <folder> <id> "<name>"  or  unpack <id> <folder>  or  formulas <id> <file>  or  owner'); process.exit(1); }
const catalog = JSON.parse(fs.readFileSync(at('content/catalog.json'))), id = cmd === 'pack' ? b : a, old = (catalog.locks || []).find(l => l.id === id), ROUNDS = 600000;
const wrapKey = async (salt, rounds) => c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, await c.subtle.importKey('raw', new TextEncoder().encode(tidyPassword(pw)), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);

const save = () => { catalog.version = Date.now().toString(36); fs.writeFileSync(at('content/catalog.json'), JSON.stringify(catalog)); };

if (cmd === 'owner') {
  const raw = rnd(32), salt = rnd(16), iv = rnd(12), v = rnd(12), s = x => Buffer.from(x).toString('base64');
  const test = Buffer.concat([v, Buffer.from(await c.subtle.encrypt({ name: 'AES-GCM', iv: v }, await c.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']), new TextEncoder().encode('owner')))]);
  catalog.owner = { id: 'owner-desk', salt: s(salt), rounds: ROUNDS, iv: s(iv), key: s(await c.subtle.encrypt({ name: 'AES-GCM', iv }, await wrapKey(salt, ROUNDS), raw)), test: s(test) };
  save(); console.log('The Owner desk now opens with this password. Publish content/catalog.json.');
} else if (['unpack', 'formulas', 'add'].includes(cmd)) {
  const u = s => Buffer.from(s, 'base64'), raw = await c.subtle.decrypt({ name: 'AES-GCM', iv: u(old.iv) }, await wrapKey(u(old.salt), old.rounds), u(old.key)).catch(() => { console.error('Wrong password'); process.exit(1); });
  const k = await c.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt', 'encrypt']), open = async f => { const x = fs.readFileSync(at(f)); return Buffer.from(await c.subtle.decrypt({ name: 'AES-GCM', iv: x.subarray(0, 12) }, k, x.subarray(12))); };
  const index = JSON.parse(await open(old.index));
  if (cmd === 'add') {
    const more = JSON.parse(fs.readFileSync(path.join(b, 'index.json'))), gone = [old.index]; index.groups ||= {};
    const seal = async data => { const v = rnd(12), f = `content/locked/${id}/${rnd(8).toString('hex')}.enc`; fs.writeFileSync(at(f), Buffer.concat([v, Buffer.from(await c.subtle.encrypt({ name: 'AES-GCM', iv: v }, k, data))])); return f; };
    for (const [s, groups] of Object.entries(more.groups || {})) for (const g of groups) { const l = index.groups[s] ||= [], i = l.findIndex(x => x.id === g.id); i < 0 ? l.push(g) : l[i] = g; }
    for (const t of more.tests) { const i = index.tests.findIndex(x => x.id === t.id), x = { ...t, file: await seal(fs.readFileSync(path.join(b, t.file))) }; if (i < 0) index.tests.push(x); else { gone.push(index.tests[i].file); index.tests[i] = x; } }
    if (more.about) old.about = more.about;
    old.index = await seal(Buffer.from(JSON.stringify(index))); save(); for (const f of gone) fs.rmSync(at(f));
    console.log(`${more.tests.length} tests added or replaced, the pack now has ${index.tests.length}. Publish content/catalog.json and content/locked/${id}.`); process.exit();
  }
  if (cmd === 'formulas') {
    index.formulas = JSON.parse(fs.readFileSync(b)).formulas; const v = rnd(12), f = `content/locked/${id}/${rnd(8).toString('hex')}.enc`, gone = old.index;
    fs.writeFileSync(at(f), Buffer.concat([v, Buffer.from(await c.subtle.encrypt({ name: 'AES-GCM', iv: v }, k, Buffer.from(JSON.stringify(index))))])); old.index = f; save(); fs.rmSync(at(gone));
    console.log(`The pack now has ${index.formulas.length} formulas. Publish content/catalog.json and content/locked/${id}.`); process.exit();
  }
  for (const [list, dir, ext] of [[index.tests, 'tests', 'json'], [index.materials, 'pdf', 'pdf']]) for (const x of list) { const f = `${dir}/${x.id}.${ext}`; fs.mkdirSync(path.join(b, dir), { recursive: true }); fs.writeFileSync(path.join(b, f), await open(x.file)); x.file = f; }
  fs.writeFileSync(path.join(b, 'index.json'), JSON.stringify(index, null, 1)); console.log(`Opened ${index.tests.length} tests and ${index.materials.length} PDFs in ${b}`);
} else {
  const dir = `content/locked/${id}`, raw = rnd(32), key = await c.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']), salt = rnd(16), iv = rnd(12); let size = 0;
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error('The id may hold only small letters, digits and hyphens');
  fs.mkdirSync(at(dir), { recursive: true }); const before = fs.readdirSync(at(dir)).filter(f => /^[0-9a-f]{16}(\.pdf)?\.enc$/.test(f));
  // File names are random, so they say nothing about what is inside
  const seal = async (data, ext = '') => { const v = rnd(12), out = Buffer.concat([v, Buffer.from(await c.subtle.encrypt({ name: 'AES-GCM', iv: v }, key, data))]), f = `${dir}/${rnd(8).toString('hex')}${ext}.enc`; fs.writeFileSync(at(f), out); size += out.length; return f; };
  const index = JSON.parse(fs.readFileSync(path.join(a, 'index.json')));
  // These two stay readable for everyone: the section the pack belongs to and one line about it
  const pub = {}; for (const k of ['section', 'about']) { const v = index[k] || old?.[k]; if (v) pub[k] = v; delete index[k]; }
  for (const [list, ext] of [[index.tests, ''], [index.materials, '.pdf']]) for (const x of list) x.file = await seal(fs.readFileSync(path.join(a, x.file)), ext);
  const lock = { id, name: name || old?.name || id, ...pub, index: await seal(Buffer.from(JSON.stringify(index))), salt: salt.toString('base64'), rounds: ROUNDS, iv: iv.toString('base64'), key: Buffer.from(await c.subtle.encrypt({ name: 'AES-GCM', iv }, await wrapKey(salt, ROUNDS), raw)).toString('base64') };
  catalog.locks = [...(catalog.locks || []).filter(l => l.id !== id), lock]; catalog.updated = new Date().toISOString().slice(0, 10); save();
  for (const f of before) fs.unlinkSync(at(`${dir}/${f}`));   // the encrypted files of the version this one replaces
  console.log(`Locked ${index.tests.length} tests, ${index.materials.length} PDFs and ${(index.formulas || []).length} formulas: ${(size / 1048576).toFixed(1)} MB`);
}
