// Talks to GitHub for the owner. The key is sent only to api.github.com, never stored in the website files.
// The address can be changed only on localhost, where the test server imitates GitHub.
const local = location.hostname === 'localhost' && new URLSearchParams(location.search).get('api');
const API = local || 'https://api.github.com';

export const b64 = async blob => { const u = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };

export class GitHub {
  constructor({ owner, repo, token }) { Object.assign(this, { owner, repo, token, branch: 'main' }); }
  async call(path, { method = 'GET', body, raw } = {}) {
    let r;
    try {
      r = await fetch(`${API}/repos/${encodeURIComponent(this.owner)}/${encodeURIComponent(this.repo)}${path}`, { method, cache: 'no-store', headers: { Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', Authorization: `Bearer ${this.token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
    } catch { throw new Error('GitHub could not be reached. Check your internet connection and try again.'); }
    if (r.ok) return raw ? r.text() : r.json();
    const msg = (await r.json().catch(() => ({}))).message || '', e = new Error(
      r.status === 401 ? 'GitHub did not accept this key. It may have expired, been deleted, or been copied with a letter missing.' :
        r.status === 403 && /rate limit/i.test(msg) ? 'GitHub is asking you to wait. Try again in a few minutes.' :
          r.status === 403 ? 'This key is not allowed to save. Make a new key with “Contents: Read and write” for this repository.' :
            r.status === 404 ? (method === 'GET' ? 'GitHub cannot find this. Check the username and repository name, and that the key was made for this repository.' : 'This key cannot save to this repository. Make a new key with “Contents: Read and write”.') :
              r.status === 413 || /too large/i.test(msg) ? 'This file is too large for GitHub.' : `GitHub said: ${msg || r.status}`);
    e.status = r.status; throw e;
  }
  async connect() {
    const info = await this.call(''); this.branch = info.default_branch; this.isPrivate = info.private;
    await this.call('/git/blobs', { method: 'POST', body: { content: 'key check', encoding: 'utf-8' } });   // proves the key can write, changes nothing on the site
    return this;
  }
  file(path) { return this.call(`/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(this.branch)}`, { raw: true }); }
  json(path) { return this.file(path).then(JSON.parse); }
  async head() { const ref = await this.call(`/git/ref/heads/${this.branch}`), c = await this.call(`/git/commits/${ref.object.sha}`); return { commit: c.sha, tree: c.tree.sha }; }
  async list(tree) { const t = await this.call(`/git/trees/${tree}?recursive=1`); if (t.truncated) throw new Error('The website has too many files to check safely.'); return t.tree.filter(x => x.type === 'blob'); }
  async blob(blob) { return (await this.call('/git/blobs', { method: 'POST', body: { content: await b64(blob), encoding: 'base64' } })).sha; }
  // Saves every change together. If anything fails, nothing on the website changes.
  async commit(head, message, entries) {
    const tree = await this.call('/git/trees', { method: 'POST', body: { base_tree: head.tree, tree: entries.map(e => ({ path: e.path, mode: '100644', type: 'blob', sha: e.sha })) } });
    const c = await this.call('/git/commits', { method: 'POST', body: { message, tree: tree.sha, parents: [head.commit] } });
    await this.call(`/git/refs/heads/${this.branch}`, { method: 'PATCH', body: { sha: c.sha } });
    return c.sha;
  }
}

// ---------- key storage: encrypted on this device with the owner's own password ----------
const enc = new TextEncoder();
const derive = async (pass, salt) => crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 400000, hash: 'SHA-256' }, await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
export async function lock(data, pass) { const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)); return { salt, iv, box: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await derive(pass, salt), enc.encode(JSON.stringify(data))) }; }
export async function unlock(o, pass) { try { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: o.iv }, await derive(pass, o.salt), o.box))); } catch { throw new Error('That password is not right. If you forgot it, choose “Forget this key” and connect again with a new key.'); } }

// ---------- small browser database, keeps waiting changes (with their PDFs) if the page is closed ----------
const db = () => new Promise((ok, no) => { const r = indexedDB.open('sc-owner', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (mode, fn) => { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction('kv', mode), r = fn(t.objectStore('kv')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
export const kv = { get: k => tx('readonly', s => s.get(k)), set: (k, v) => tx('readwrite', s => s.put(v, k)), del: k => tx('readwrite', s => s.delete(k)) };
