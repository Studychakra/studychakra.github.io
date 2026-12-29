// Owner desk, "Visitors" tab. Reads the counts that count.js sends to the owner's own GoatCounter account.
// The key stays in this browser and is sent only to that account. It is accepted only if it can do nothing but read.
import { $, $$, esc, plural, fmtDate, ask, toast, store } from './core.js';
import { kv } from './github.js';
import { okCode, isOff, setOff } from './count.js';

const RANGES = [['1', 'Today'], ['7', '7 days'], ['30', '30 days'], ['90', '90 days']], READ = 64;
let days = '7', cache = {}, last = 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// GoatCounter allows 4 requests a second, and a browser spends two on each call
async function call(code, key, path, q = {}) {
  for (let i = 0; ; i++) {
    last = Math.max(Date.now(), last + 600); await sleep(last - Date.now());   // each call takes its own turn
    let r; try { r = await fetch(`https://${code}.goatcounter.com/api/v0/${path}?${new URLSearchParams(q)}`, { headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, cache: 'no-store' }); } catch { r = null; }
    if (r?.ok) return r.json();
    if (r?.status === 401 || r?.status === 403) throw Object.assign(new Error('GoatCounter did not accept this key. Make a new one with “Read statistics” ticked and paste it again.'), { key: true });
    if (i >= 3) throw new Error('GoatCounter did not answer. Check your internet connection and the account name, and turn off any ad blocker for this page. Then try again.');
    await sleep(1200);
  }
}
async function load(code, key, n) {
  // GoatCounter leaves out the first or last day it is asked for unless the account is on UTC time, so one more day is asked for on
  // each side and only the wanted days are added up. India is half an hour off its clock, so 11:30 pm to midnight can land on "tomorrow".
  const today = store.today(), first = store.addDays(today, 1 - n), at = k => new Date(Math.floor(store.fromKey(k) / 36e5) * 36e5).toISOString().slice(0, 19) + 'Z', q = { start: at(store.addDays(first, -1)), end: at(store.addDays(today, 2)), daily: 'true' };
  const hits = []; let more = true;
  for (let i = 0; more && i < 20; i++) { const r = await call(code, key, 'stats/hits', { ...q, limit: 100, ...(hits.length ? { exclude_paths: hits.map(h => h.path_id).join(',') } : {}) }); hits.push(...r.hits); more = r.more && r.hits.length > 0; }
  for (const h of hits) { h.day = {}; h.n = 0; for (const s of h.stats) if (s.daily && s.day >= first) { const k = s.day > today ? today : s.day; h.day[k] = (h.day[k] || 0) + s.daily; h.n += s.daily; } }
  return { hits, more, n };
}

export function tally(hits, cat) {
  const t = {}, p = {}, quiz = {}, pages = [], day = {}, out = { back: 0, fresh: 0, unlock: 0, done: 0, sum: 0, read: 0 };
  const name = (list, id, h) => list.find(x => x.id === id)?.title || h.title || id, T = (id, h) => t[id] ||= { title: name(cat.tests, id, h), open: 0, done: 0, sum: 0, band: {} }, P = (id, h) => p[id] ||= { title: name(cat.materials, id, h), read: 0, save: 0 };
  const add = (o, pc, n) => { o.done += n; o.sum += pc * n; o.band[pc] = (o.band[pc] || 0) + n; };
  for (const h of hits) {
    const [a, b, c] = h.path.replace(/^\//, '').split('/'), n = h.n, pc = Math.min(100, Math.max(0, parseInt(c, 10) || 0)); if (!n) continue;
    if (h.event) {
      if (a === 'visitor') { b === 'new' ? out.fresh += n : out.back += n; for (const [k, v] of Object.entries(h.day)) day[k] = (day[k] || 0) + v; }
      else if (a === 'done') { add(T(b, h), pc, n); out.done += n; out.sum += pc * n; }
      else if (a === 'quiz') { add(quiz[b] ||= { title: h.title || b, open: 0, done: 0, sum: 0, band: {} }, pc, n); }
      else if (a === 'save') P(b, h).save += n;
      else if (a === 'unlock') out.unlock += n;
    } else if (a === 'read' && b) { P(b, h).read += n; out.read += n; }
    else if (a === 'test' && b) T(b, h).open += n;
    else pages.push({ title: h.title || h.path, n });
  }
  const by = f => (x, y) => f(y) - f(x) || x.title.localeCompare(y.title);
  return { ...out, day, tests: Object.values(t).sort(by(x => x.done * 1000 + x.open)), pdfs: Object.values(p).sort(by(x => x.read + x.save)), quiz: Object.values(quiz).sort(by(x => x.done)), pages: pages.sort(by(x => x.n)) };
}

// One column for each day, one colour. The number is on the highest day; touching a column gives the others.
function chart(day, n) {
  const list = []; for (let i = n - 1, t = store.today(); i >= 0; i--) { const k = store.addDays(t, -i); list.push([k, day[k] || 0]); }
  if (n < 2) return '';
  const max = Math.max(...list.map(x => x[1])), top = max < 4 ? 4 : max, W = Math.max(290, Math.min(860, innerWidth - 32)), H = 190, l = 34, b = 26, tp = 22, w = (W - l) / n, bar = Math.min(24, Math.max(2, w - 2)), y = v => tp + (1 - v / top) * (H - tp - b), peak = list.findLastIndex(x => x[1] === max), base = H - b;
  const col = ([, v], i) => { if (!v) return ''; const x = l + i * w + (w - bar) / 2, r = Math.min(4, bar / 2, base - y(v)); return `<path d="M${x.toFixed(1)} ${base}V${(y(v) + r).toFixed(1)}q0 ${-r} ${r} ${-r}h${(bar - 2 * r).toFixed(1)}q${r} 0 ${r} ${r}V${base}z" fill="var(--blue)"/>`; };
  return `<svg class="trend days" viewBox="0 0 ${W} ${H}" role="img" aria-label="Visits on each of the last ${n} days. The highest is ${max} on ${fmtDate(list[peak][0])}. The table below has every day.">${[0, top / 2, top].filter(Number.isInteger).map(v => `<line x1="${l}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}${list.map(col).join('')}
${max ? `<text x="${Math.min(W - 8, Math.max(l + 8, l + (peak + .5) * w)).toFixed(1)}" y="${y(max) - 7}" text-anchor="middle" style="font-weight:700;fill:var(--ink)">${max}</text>` : ''}<text x="${l}" y="${H - 5}">${fmtDate(list[0][0])}</text><text x="${W}" y="${H - 5}" text-anchor="end">Today</text>
${list.map(([k, v], i) => `<rect data-tip="${fmtDate(k)}: ${plural(v, 'visit')}" x="${(l + i * w).toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${H}" fill="transparent"/>`).join('')}</svg><p id="tip" class="mute small" role="status" style="min-height:1.6em;margin:4px 0 0">Touch a column to see that day.</p>
<details class="small"><summary class="linkish">Show every day as a table</summary>${table(['Day', 'Visits'], [...list].reverse().map(([k, v]) => [fmtDate(k), v]))}</details>`;
}
const table = (head, rows) => `<div style="overflow-x:auto"><table class="nums"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const avg = o => o.done ? `${Math.round(o.sum / o.done)}%` : '';
const GROUPS = [[0, 19], [20, 39], [40, 59], [60, 79], [80, 100]];
function spread(o) {
  const g = GROUPS.map(([a, b]) => [`${a} to ${b}%`, Object.entries(o.band).reduce((s, [k, n]) => s + (+k >= a && +k <= b ? n : 0), 0)]), m = Math.max(...g.map(x => x[1]));
  return `<ul class="bars tight">${g.map(([l, n]) => `<li><span>${l}</span><div class="trk"><i style="width:${n / m * 100}%"></i></div><b>${n}</b></li>`).join('')}</ul>`;
}
const testRow = o => `<li class="own-row"><div><b>${esc(o.title)}</b><small>${[o.open && `Opened ${o.open}`, `Finished ${o.done}`, o.done && `Average ${avg(o)}`].filter(Boolean).join(', ')}</small>${o.done ? `<details><summary class="linkish">See the scores</summary>${spread(o)}</details>` : ''}</div></li>`;
const list = (rows, draw, none) => !rows.length ? `<p class="mute">${none}</p>` : `<ul class="own-list">${rows.slice(0, 15).map(draw).join('')}</ul>${rows.length > 15 ? `<details><summary class="linkish">Show the other ${rows.length - 15}</summary><ul class="own-list">${rows.slice(15).map(draw).join('')}</ul></details>` : ''}`;

function numbers(r, cat) {
  const s = tally(r.hits, cat), visits = s.fresh + s.back;
  return `<dl class="facts"><div><dt>Visits</dt><dd>${visits}</dd></div><div><dt>New visitors</dt><dd>${s.fresh}</dd></div><div><dt>Tests finished</dt><dd>${s.done}</dd></div><div><dt>Average score</dt><dd>${avg(s) || 'None yet'}</dd></div><div><dt>PDFs opened</dt><dd>${s.read}</dd></div>${cat.locks?.length ? `<div><dt>${esc(cat.locks[0].name)} opened with the password</dt><dd>${s.unlock}</dd></div>` : ''}</dl>
<p class="mute small" style="margin-top:10px">A visit is one device on one day. A new visitor is a device seen for the first time. Opening a page counts once a day on each device, and every finished test counts. New numbers can take a minute to arrive.${r.more ? ' There is more than this page can load, so choose fewer days for exact numbers.' : ''}</p>
${r.n > 1 ? `<section class="sect"><h3 style="margin-bottom:12px">Visits each day</h3>${chart(s.day, r.n)}</section>` : ''}
<section class="sect"><h3>Mock tests and scores</h3>${list(s.tests, testRow, 'No test was opened in this time.')}</section>
<section class="sect"><h3>Study PDFs</h3>${list(s.pdfs, o => `<li class="own-row"><div><b>${esc(o.title)}</b><small>Opened ${o.read}${o.save ? `, downloaded ${o.save}` : ''}</small></div></li>`, 'No PDF was opened in this time.')}</section>
${s.quiz.length ? `<section class="sect"><h3>Daily quiz and practice</h3>${list(s.quiz, testRow, '')}</section>` : ''}
<section class="sect"><h3>Other pages</h3>${list(s.pages, o => `<li class="own-row"><div><b>${esc(o.title)}</b></div><span>${plural(o.n, 'time')}</span></li>`, 'No other page was opened in this time.')}</section>`;
}

export async function visitorsPane(p, { cat, live, put, draw, say }) {
  const code = cat.site.counter || '', set = v => put('site', { value: { ...cat.site, counter: v } }, v ? 'Visitor counting' : 'Stop visitor counting');
  if (!code) {
    p.innerHTML = `<h2>Visitors and scores</h2><p>See how many people visit, which PDFs and tests they open, how many tests they finish and what they score. You see numbers only, never who a person is.</p>
<ol class="steps"><li><b>Make a free GoatCounter account.</b> It keeps the counts for you. Choose a short account name, such as <i>${esc((cat.site.name || 'my-website').toLowerCase().replace(/[^a-z0-9]+/g, ''))}</i>, and then open the link that comes to your email.<br><a class="btn line sm" target="_blank" rel="noopener" href="https://www.goatcounter.com/signup">Open GoatCounter</a></li>
<li><b>Type that account name here.</b><form class="own-form"><label class="field"><span>GoatCounter account name</span><input name="code" required autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="studychakra"></label><div id="verr"></div><button class="btn">Keep changes</button></form></li>
<li><b>Publish.</b> Counting starts once the change is live. Visits before that are not known.</li></ol>`;
    $('form', p).onsubmit = async e => { e.preventDefault(); const v = e.target.elements.code.value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\.goatcounter\.com.*$/, ''); if (!okCode(v)) return say($('#verr'), 'An account name has only small letters, digits and hyphens.'); await set(v); toast('Added to waiting changes.'); draw(); };
    return;
  }
  const site = `https://${code}.goatcounter.com`; let key; try { key = (await kv.get('stats'))?.[code]; } catch { /* private mode */ }
  if (!p.isConnected) return;
  const foot = `<section class="panel own-form sect"><h3>Settings</h3><label class="check"><input type="checkbox" id="me" ${isOff() ? 'checked' : ''}><span>Do not count my own visits on this device</span></label><p class="mute small" style="margin:12px 0">Account: <a href="${site}" target="_blank" rel="noopener">${esc(code)}.goatcounter.com</a>. It also shows countries, browsers and the websites people came from.</p><div class="row">${key ? '<button class="linkish" id="fk">Forget the key on this device</button>' : ''}<button class="linkish" id="stop">Stop counting visitors</button></div></section>`;
  const wire = () => {
    $('#me').onchange = e => { setOff(e.target.checked); toast(e.target.checked ? 'This device is not counted.' : 'This device is counted.'); };
    $('#fk')?.addEventListener('click', async () => { const k = await kv.get('stats') || {}; delete k[code]; await kv.set('stats', k); cache = {}; draw(); });
    $('#stop').onclick = async () => { if (await ask('Stop counting visitors?', 'Counting stops when you publish. The numbers so far stay in your GoatCounter account.', 'Stop')) { await set(''); draw(); } };
  };
  const wait = live === code ? '' : '<p class="own-msg ok">Publish the waiting change to start counting.</p>';
  if (!key) {
    p.innerHTML = `<h2>Visitors and scores</h2>${wait}<ol class="steps"><li><b>Count everyone on a shared Wi-Fi.</b> In GoatCounter, open Settings, go to Data collection, untick <b>Sessions</b> and save. If it stays ticked, students on the same Wi-Fi can be counted as one person.<br><a class="btn line sm" target="_blank" rel="noopener" href="${site}/settings/main#section-collect">Open Data collection</a></li>
<li><b>Make a key that can only read.</b> In GoatCounter, open the API page, tick only <b>Read statistics</b>, and add the key. Then press “show” beside it and copy it.<br><a class="btn line sm" target="_blank" rel="noopener" href="${site}/user/api">Open the API page</a></li>
<li><b>Paste the key here.</b><form class="own-form"><label class="field"><span>Key</span><input name="key" type="password" required autocomplete="off"><small>It stays on this device. Do not paste it anywhere else.</small></label><div id="verr"></div><button class="btn">Show my numbers</button></form></li></ol>${foot}`; wire();
    $('form', p).onsubmit = async e => {
      e.preventDefault(); const b = $('.btn', e.target), k = e.target.elements.key.value.trim(); b.disabled = true; b.textContent = 'Checking…'; $('#verr').innerHTML = '';
      try {
        const n = (await call(code, k, 'me')).token.permissions;
        if (!(n & READ)) throw new Error('This key cannot read the numbers. Make a new one with “Read statistics” ticked.');
        if (n & ~(READ | 1)) throw new Error('This key can do more than read. Make a new one with only “Read statistics” ticked, and delete this one.');
        await kv.set('stats', { ...(await kv.get('stats') || {}), [code]: k }); setOff(true); toast('Connected. Your own visits on this device are not counted.'); draw();
      } catch (z) { say($('#verr'), z.message); b.disabled = false; b.textContent = 'Show my numbers'; }
    };
    return;
  }
  p.innerHTML = `<h2>Visitors and scores</h2>${wait}<div class="row between" style="margin:14px 0 18px"><fieldset class="seg"><legend class="sr">Time</legend>${RANGES.map(([v, t]) => `<label><input type="radio" name="days" value="${v}" ${v === days ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><button class="btn line sm" id="again">Refresh</button></div><div id="nums"></div>${foot}`; wire();
  const show = async fresh => {
    const box = $('#nums'), want = days, id = `${code}:${want}`; if (fresh) delete cache[id];
    if (!cache[id]) box.innerHTML = '<p class="load" role="status">Loading the numbers…</p>';
    let r; try { r = await (cache[id] ||= load(code, key, +want)); } catch (z) { delete cache[id]; if (!box.isConnected || want !== days) return; box.innerHTML = `<p class="own-msg" role="alert">${esc(z.message)}</p>`; return; }
    if (!box.isConnected || want !== days) return;   // another time was chosen while this one was loading
    box.innerHTML = numbers(r, cat);
    const s = $('.days', box), tip = e => { const v = e.target.dataset?.tip; if (v) $('#tip').textContent = v; }; if (s) { s.onpointermove = tip; s.onclick = tip; }
  };
  $$('[name=days]', p).forEach(x => x.onchange = () => { days = x.value; show(); }); $('#again').onclick = () => show(true); show();
}
