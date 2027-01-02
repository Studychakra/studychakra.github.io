// Content behind a password. Every file on this website is public, so hiding a page would protect nothing.
// The locked files are stored encrypted (AES-GCM). The password opens the key, and it is never stored or sent anywhere.
// "locks" in content/catalog.json says which packs exist; tools/lock.mjs makes them.

const STORE = 'sc.locks';
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const to64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
const saved = () => { try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch { return {}; } };
const keep = o => { try { localStorage.setItem(STORE, JSON.stringify(o)); return true; } catch { return false; } };
const aes = (raw, use = ['decrypt']) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, use);
// Spaces, hyphens and capital letters do not matter, so a password is easy to type on a phone
export const tidyPassword = p => p.normalize('NFKC').toLowerCase().replace(/[\s\-–—_]+/g, '');

const files = {};
async function read(key, file) {
  const r = await (files[file] ||= fetch(file).then(x => { if (!x.ok) throw new Error(x.status); return x.arrayBuffer(); }).catch(e => { delete files[file]; throw e; }));
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: r.slice(0, 12) }, key, r.slice(12));
}
export const readBytes = async x => new Uint8Array(await read(x.lockKey, x.file));
export const readJSON = async x => JSON.parse(new TextDecoder().decode(await readBytes(x)));

// Adds the packs that are open on this device to the content list. The rest stay out of every list.
export async function addLocked(c) {
  c.locks ||= []; c.formulas = [];
  if (!c.locks.length || !globalThis.crypto?.subtle) return c;
  const mine = saved();
  await Promise.all(c.locks.filter(l => mine[l.id]).map(async l => {
    try {
      const lockKey = await aes(b64(mine[l.id])), d = await readJSON({ file: l.index, lockKey }), mark = x => ({ ...x, lockKey, lock: l.name });
      for (const [s, groups] of Object.entries(d.groups || {})) for (const g of groups) if (c.sec[s] && !c.sec[s].groups.some(x => x.id === g.id)) { const l = c.sec[s].groups, i = l.findIndex(x => x.id === g.after); l.splice(i < 0 ? l.length : i + 1, 0, g); }   // "after": the folder it stands behind
      c.tests.push(...d.tests.map(mark)); c.materials.push(...d.materials.map(mark)); c.formulas.push(...(d.formulas || []));
      l.open = true;
    } catch (e) { if (e.name === 'OperationError') { const o = saved(); delete o[l.id]; keep(o); } else l.offline = true; }   // the owner changed the password, or no internet
  }));
  return c;
}
export async function openLock(l, password) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(tidyPassword(password)), 'PBKDF2', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: b64(l.salt), iterations: l.rounds }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  let raw; try { raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(l.iv) }, k, b64(l.key)); } catch { return false; }
  if (!keep({ ...saved(), [l.id]: to64(raw) })) throw new Error('This browser is not letting the website save anything, so the content cannot stay open. Leave private browsing and try again.');
  return true;
}
// The Owner desk has a password of its own ("owner" in the catalog). A key kept from an older password no longer fits, so it is dropped.
export const hasKey = l => !!saved()[l.id];
export async function ownerIn(l) {
  if (!hasKey(l)) return false;
  try { const t = b64(l.test); await crypto.subtle.decrypt({ name: 'AES-GCM', iv: t.slice(0, 12) }, await aes(b64(saved()[l.id])), t.slice(12)); return true; } catch { closeLock(l); return false; }
}
// For the Google login: the key comes from the owner's project instead of a password, and is kept only if it opens the content
export const rawKey = l => saved()[l.id] || '';
export async function putKey(l, key) {
  try { await read(await aes(b64(key)), l.index); } catch { return false; }
  return keep({ ...saved(), [l.id]: key });
}
export function closeLock(l) { const o = saved(); delete o[l.id]; keep(o); }
export const shut = c => (c.locks || []).filter(l => !l.open);
