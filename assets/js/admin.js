// Owner desk. It opens with the owner's password. The code of this page is public like the rest of the website, so the password
// only closes the door: what really protects the website is the GitHub key, and what protects the visitor numbers is the GoatCounter key.
import { $, $$, esc, rich, plain, icon, plural, fmtDate, fmtSize, num, ask, dialog, toast, store, prep, groupName } from './core.js';
import { GitHub, lock, unlock, kv } from './github.js';
import { formulaProblems } from './math.js';
import { meanings, termsToText, textToTerms } from './formula-card.js';
import { visitorsPane } from './visitors.js';
import { studentsPane } from './students.js';
import { analysisPane } from './analysis.js';
import { forget } from './records.js';
import { ownerIn, openLock, closeLock } from './lock.js';
import { L, hash, parseFile, parsePasted, checkQuestion, makeXlsx, toRows, HEAD, EXAMPLES, HELP } from './import.js';

if (top !== self) { document.body.textContent = ''; throw new Error('framed'); }
const main = $('#main'), MAX = 25 * 1048576, LIMIT = 1024 * 1048576;
const TABS = [['visitors', 'Visitors'], ['students', 'Students'], ['analysis', 'Analysis'], ['tests', 'Mock tests'], ['pdfs', 'Study PDFs'], ['sections', 'Subjects and exams'], ['formulas', 'Formulas'], ['site', 'Website details'], ['publish', 'Key and publishing']];
const KINDS = ['Notes', 'Formula sheet', 'Practice paper', 'Previous-year paper', 'Syllabus', 'Book', 'Current affairs'];
const ORIGINS = [['original', 'Original, made by me or for this website'], ['memory', 'Memory based, from what candidates remembered'], ['official', 'Real questions from an official paper'], ['mixed', 'Practice mock made from questions of other tests']];
let base, forms, ops = {}, gh = null, saved = null, live = '', used = 0, cat, F, tab = location.hash.slice(1) || 'tests';

const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
const clone = x => structuredClone(x), today = () => store.today();
const uid = (title, list) => { const b = slug(title) || 'item'; let id = b, n = 2; while (list.some(x => x.id === id)) id = `${b}-${n++}`; return id; };

// Waiting changes are laid over the published lists. Nothing reaches the website before “Publish”.
function applyOps(c, o) {
  c = clone(c); delete c.sec;
  if (o.sections) c.sections = clone(o.sections.value); if (o.site) c.site = clone(o.site.value);
  for (const [k, v] of Object.entries(o)) {
    const list = k.startsWith('m:') ? 'materials' : k.startsWith('t:') ? 'tests' : ''; if (!list) continue;
    const id = k.slice(2), i = c[list].findIndex(x => x.id === id);
    if (!v.item) { if (i >= 0) c[list].splice(i, 1); } else if (i >= 0) c[list][i] = clone(v.item); else c[list].push(clone(v.item));
  }
  for (const r of o.sections?.renames || []) for (const x of [...c.materials, ...c.tests]) if (x.section === r.s && x.group === r.g && x.topic === r.from) x.topic = r.to;
  return c;
}
const refresh = () => { cat = prep(applyOps(base, ops)); F = ops.formulas ? ops.formulas.value : forms; };
async function put(key, val, label) { ops[key] = { ...val, label, at: Date.now() }; await keepOps(); refresh(); }
async function keepOps() { try { await kv.set('ops', ops); } catch { toast('This browser cannot keep waiting changes if you close the page. Publish before you leave.'); } }

// ---------- frame ----------
function draw() {
  const n = Object.keys(ops).length;
  main.innerHTML = `<div class="page-head"><div class="row between"><h1>Owner desk</h1>${base.owner ? '<button class="btn line sm" id="out">Log out</button>' : ''}</div><p>${gh ? `Connected to <b>${esc(gh.owner)}/${esc(gh.repo)}</b>. Changes wait here until you press Publish.` : 'You can try everything here. Nothing changes on the website until you connect your GitHub key and publish.'}</p></div>
${gh || ['visitors', 'students', 'analysis'].includes(tab) ? '' : `<div class="own-lock">${icon('lock')}<div><b>${saved ? 'GitHub key locked' : 'GitHub key not connected'}</b><p>${saved ? 'Type your desk password to unlock the key saved on this device.' : 'You need it only to add or change content from this page.'}</p></div><a class="btn sm" href="#publish">${saved ? 'Unlock' : 'Connect'}</a></div>`}
<nav class="own-tabs" aria-label="Owner desk">${TABS.map(([k, t]) => `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ''}>${t}${k === 'publish' && n ? `<span class="dot">${n}</span>` : ''}</a>`).join('')}</nav><section id="pane"></section>
${n ? `<div class="own-bar"><div class="wrap"><b>${plural(n, 'change')} waiting</b><span class="grow"></span><a class="btn gold sm" href="#publish">Review and publish</a></div></div>` : ''}`;
  $('#out')?.addEventListener('click', async () => { if (await ask('Log out on this device?', 'You will need the owner password to open this page again. Waiting changes and saved keys stay on this device.', 'Log out')) { leaving = null; closeLock(base.owner); await forget(); location.reload(); } });
  $('.own-tabs').scrollLeft = $('.own-tabs [aria-current]')?.offsetLeft - innerWidth / 3;
  ({ visitors: el => visitorsPane(el, { cat, live: base.site?.counter || '', put, draw, say }), students: el => studentsPane(el, { cat, say }), analysis: el => analysisPane(el, { cat, say }), tests: testsPane, pdfs: pdfsPane, sections: sectionsPane, formulas: formulasPane, site: sitePane, publish: publishPane }[tab] || testsPane)($('#pane'));
}
function login(o) {
  main.innerHTML = `<div class="page-head"><h1>Owner login</h1><p>Only the owner of this website can open this page.</p></div><form class="panel own-form"><label class="field"><span>Owner password</span><input type="password" name="p" required autocomplete="current-password" autocapitalize="none" spellcheck="false"></label><label class="check"><input type="checkbox" name="show"><span>Show the password</span></label><div id="lerr" style="margin-top:12px"></div><button class="btn">Log in</button><small class="hint">You stay logged in on this device until you log out.</small></form>`;
  const f = $('form', main), b = $('.btn', f), p = f.elements.p; f.elements.show.onchange = e => { p.type = e.target.checked ? 'text' : 'password'; };
  f.onsubmit = async e => {
    e.preventDefault(); b.disabled = true; b.textContent = 'Checking…'; $('#lerr').innerHTML = ''; let m = 'That password is not right. Check it and try again.';
    try { if (await openLock(o, p.value)) return location.reload(); } catch (z) { m = z.name === 'Error' ? z.message : 'This browser cannot check the password. Update it, or use another browser.'; }
    say($('#lerr'), m); b.disabled = false; b.textContent = 'Log in'; p.focus(); p.select();
  };
}
let inside = false;   // true once the owner is logged in
let leaving = null;   // set while an editor has unsaved typing
addEventListener('hashchange', async () => { if (!inside) return; if (leaving && !await ask('Leave without keeping your changes?', 'What you typed in this form will be lost.', 'Leave', { no: 'Stay', danger: true })) { history.replaceState(null, '', '#' + tab); return; } leaving = null; tab = location.hash.slice(1) || 'tests'; draw(); scrollTo(0, 0); });
addEventListener('beforeunload', e => { if (leaving) e.preventDefault(); });

// ---------- shared form pieces ----------
const opts = (list, cur) => list.map(([v, t]) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(t)}</option>`).join('');
const NEW = '__new';
const placeFields = x => `<div class="grid3"><label class="field"><span>Section</span><select name="section">${opts(cat.sections.map(s => [s.id, s.name]), x.section)}</select></label><label class="field"><span data-gw>Subject</span><select name="group"></select></label><label class="field"><span data-tw>Topic</span><select name="topic"></select></label></div><label class="field" data-newtopic hidden><span>Name of the new topic</span><input name="newtopic" maxlength="60"></label>`;
function wirePlace(f, x) {
  const S = f.elements.section, G = f.elements.group, T = f.elements.topic, topics = () => { const s = cat.sec[S.value], g = s?.groups.find(g => g.id === G.value), l = g ? [...g.topics] : []; if (x.topic && x.group === G.value && !l.includes(x.topic)) l.push(x.topic); T.innerHTML = opts([...l.map(t => [t, t]), [NEW, 'Add a new one…']], x.topic); T.onchange(); };
  const groups = () => { const s = cat.sec[S.value]; $('[data-gw]', f).textContent = s?.groupWord === 'exam' ? 'Exam' : 'Subject'; $('[data-tw]', f).textContent = s?.topicWord || 'Topic'; G.innerHTML = opts((s?.groups || []).map(g => [g.id, g.name]), x.group); topics(); };
  T.onchange = () => { $('[data-newtopic]', f).hidden = T.value !== NEW; }; S.onchange = groups; G.onchange = topics; groups();
}
async function readPlace(f) {
  const e = f.elements; let topic = e.topic.value;
  if (topic === NEW) { topic = e.newtopic.value.trim(); if (!topic) throw new Error('Type the name of the new topic.'); const s = clone(cat.sections), g = s.find(s => s.id === e.section.value).groups.find(g => g.id === e.group.value); if (!g.topics.includes(topic)) { g.topics.push(topic); await put('sections', { value: s, renames: ops.sections?.renames || [] }, 'Subjects and exams'); } }
  return { section: e.section.value, group: e.group.value, topic };
}
const originFields = x => `<fieldset class="field" style="border:0;padding:0;margin:0 0 6px"><b>Where does this come from?</b>${ORIGINS.map(([v, t]) => `<label class="check" style="margin-top:9px"><input type="radio" name="origin" value="${v}" ${(x.origin || '') === v ? 'checked' : ''} required><span>${t}</span></label>`).join('')}</fieldset><label class="field" data-note><span>Name of the paper</span><input name="originNote" maxlength="160" value="${esc(x.originNote || '')}" placeholder="Exam, post, date and shift"><small>Visitors see this. Never mark a question as official unless you have the real paper in front of you.</small></label>`;
const rightsBox = `<label class="check own-rights"><input type="checkbox" name="rights" required><span><b>I made this myself, or I have permission to share it publicly.</b><br>Scanned books, coaching notes and paid PDFs usually belong to someone else, even when they are easy to find.</span></label>`;
function wireOrigin(f) { const u = () => { const v = f.elements.origin.value; $('[data-note]', f).hidden = !v || v === 'original'; f.elements.originNote.required = v === 'official'; }; $$('[name=origin]', f).forEach(r => r.onchange = u); u(); }
const say = (box, m, ok) => { box.innerHTML = m ? `<p class="own-msg ${ok ? 'ok' : ''}" role="alert">${esc(m)}</p>` : ''; if (m && !ok) box.scrollIntoView({ block: 'nearest' }); };
const rowHtml = (x, meta, isNew) => `<li class="own-row"><div><b>${esc(x.title)}</b>${isNew ? '<span class="badge new" style="margin-left:8px">Waiting</span>' : ''}${x.sample ? '<span class="badge sample" style="margin-left:8px">Sample</span>' : ''}<small>${meta}</small></div><div class="row" data-id="${esc(x.id)}">`;
const finder = (list, ph) => list.length > 6 ? `<div class="search" style="margin-bottom:8px">${icon('search')}<input type="search" data-find placeholder="${ph}" aria-label="${ph}"></div>` : '';
const wireFind = box => { const i = $('[data-find]', box); if (i) i.oninput = () => $$('.own-row', box).forEach(r => r.hidden = !r.textContent.toLowerCase().includes(i.value.toLowerCase())); };
const byNew = (a, b) => (b.added || '').localeCompare(a.added || '') || (b.seq || 0) - (a.seq || 0);

// ---------- study PDFs ----------
function pdfsPane(p) {
  const list = [...cat.materials].sort(byNew);
  p.innerHTML = `<div class="row between"><h2>Study PDFs</h2><button class="btn" id="add">${icon('plus')}Add PDFs</button></div>${finder(list, 'Find a PDF')}<ul class="own-list">${list.map(m => rowHtml(m, `${esc(m.kind || 'Notes')}, ${esc(groupName(cat, m.section, m.group))}, ${esc(m.topic || '')}${m.size ? ', ' + fmtSize(m.size) : ''}`, ops['m:' + m.id]) + `<button class="btn line sm" data-do="edit">Edit</button><button class="btn red line sm" data-do="del">Delete</button></div></li>`).join('') || '<li class="empty"><b>No PDFs yet</b>Press “Add PDFs” to choose files from this device.</li>'}</ul>`;
  $('#add').onclick = () => pdfForm(p, null); wireFind(p);
  $('.own-list', p).onclick = async e => { const b = e.target.closest('[data-do]'); if (!b) return; const m = cat.materials.find(x => x.id === b.parentNode.dataset.id); if (b.dataset.do === 'edit') return pdfForm(p, m); if (await ask(`Delete “${m.title}”?`, 'It leaves the website when you publish. You can undo this under Key and publishing until then.', 'Delete', { danger: true })) { await remove('m', m); draw(); } };
}
async function remove(kind, x) { const k = `${kind}:${x.id}`; if (!base[kind === 'm' ? 'materials' : 'tests'].some(y => y.id === x.id)) { delete ops[k]; await keepOps(); refresh(); } else await put(k, { item: null }, `Delete “${x.title}”`); }
const pdfPages = u => { const s = new TextDecoder('latin1').decode(u); return (s.match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []).length || Math.max(0, ...[...s.matchAll(/\/Count\s+(\d+)/g)].map(m => +m[1])) || 0; };
function pdfForm(p, m) {
  const x = m || { section: cat.sections[0]?.id, kind: 'Notes', lang: 'English' }; let files = []; leaving = null;
  p.innerHTML = `<button class="linkish" id="back">Back to the list</button><h2>${m ? 'Edit PDF details' : 'Add study PDFs'}</h2><form class="own-form"><div class="own-drop" id="drop">${icon('up')}<b>${m ? 'Replace the file (optional)' : 'Choose one or more PDFs'}</b><small>Up to 25 MB each. Under 10 MB opens much faster on a phone.</small><input type="file" id="files" accept="application/pdf,.pdf" ${m ? '' : 'multiple'} aria-label="Choose PDF files"></div><div id="picked"></div>
${m ? `<label class="field"><span>Title</span><input name="title" required maxlength="120" value="${esc(m.title)}"></label>` : ''}${placeFields(x)}
<div class="grid3"><label class="field"><span>Type</span><select name="kind">${opts([...new Set([...KINDS, x.kind])].map(k => [k, k]), x.kind)}</select></label><label class="field"><span>Language</span><select name="lang">${opts(['English', 'Odia', 'Hindi', 'English and Odia', 'English and Hindi'].map(k => [k, k]), x.lang)}</select></label><label class="field"><span>Search words (optional)</span><input name="tags" maxlength="200" value="${esc(x.tags || '')}"></label></div>
${m ? '' : `<details class="own-more"><summary>Or add a link to a PDF kept somewhere else, such as Google Drive</summary><div class="grid3"><label class="field"><span>Link</span><input name="url" type="url" pattern="https://.*" placeholder="https://"></label><label class="field"><span>Title</span><input name="utitle" maxlength="120"></label></div></details>`}
${originFields(x)}<label class="check"><input type="checkbox" name="sample" ${x.sample ? 'checked' : ''}><span>Mark as a sample</span></label>${rightsBox}<div id="err"></div><div class="row"><button class="btn">${m ? 'Keep changes' : 'Add to waiting changes'}</button></div></form>`;
  const f = $('form', p), err = $('#err'); wirePlace(f, x); wireOrigin(f); $('#back').onclick = () => { leaving = null; draw(); }; f.oninput = () => leaving = true;
  const take = async list => {
    say(err, ''); for (const file of list) {
      if (!/\.pdf$/i.test(file.name)) { say(err, `“${file.name}” is not a PDF.`); continue; } if (file.size > MAX) { say(err, `“${file.name}” is ${fmtSize(file.size)}. The limit is 25 MB. Compress it, split it, or add it as a link.`); continue; }
      const u = new Uint8Array(await file.arrayBuffer()); if (new TextDecoder('latin1').decode(u.subarray(0, 1024)).indexOf('%PDF') < 0) { say(err, `“${file.name}” is damaged or is not really a PDF.`); continue; }
      const o = { file, title: file.name.replace(/\.pdf$/i, '').replace(/[_]+/g, ' ').trim(), pages: pdfPages(u) }; if (m) files = [o]; else files.push(o);
    }
    leaving = true; show();
  };
  const show = () => { $('#picked').innerHTML = files.map((o, i) => `<div class="own-pick"><label class="field"><span>${m ? 'New file' : 'Title shown on the website'}</span><input data-t="${i}" value="${esc(m ? o.file.name : o.title)}" maxlength="120" ${m ? 'readonly' : 'required'}><small>${fmtSize(o.file.size)}${o.pages ? `, ${plural(o.pages, 'page')}` : ''}${o.file.size > 10 * 1048576 ? '. This is large for phone users.' : ''}</small></label><button type="button" class="icon-btn" data-x="${i}" aria-label="Remove this file">${icon('x')}</button></div>`).join(''); };
  $('#picked').oninput = e => { if (e.target.dataset.t && !m) files[e.target.dataset.t].title = e.target.value; }; $('#picked').onclick = e => { const b = e.target.closest('[data-x]'); if (b) { files.splice(+b.dataset.x, 1); show(); } };
  $('#files').onchange = e => { take([...e.target.files]); e.target.value = ''; }; drop($('#drop'), take);
  f.onsubmit = async e => {
    e.preventDefault(); const v = f.elements;
    try {
      const url = v.url?.value.trim(); if (!m && !files.length && !url) throw new Error('Choose at least one PDF, or add a link.'); if (url && !v.utitle.value.trim()) throw new Error('Type a title for the link.');
      const place = await readPlace(f), common = { ...place, kind: v.kind.value, lang: v.lang.value, tags: v.tags.value.trim(), origin: v.origin.value, originNote: v.originNote.value.trim(), sample: v.sample.checked };
      const fileBits = (id, o) => ({ file: `content/pdf/${id}-${Date.now().toString(36)}.pdf`, size: o.file.size, pages: o.pages });
      if (m) { const o = files[0], item = { ...m, ...common, title: v.title.value.trim(), ...(o ? { ...fileBits(m.id, o), url: '' } : {}) }; await put('m:' + m.id, { item, file: o?.file || ops['m:' + m.id]?.file }, `Edit “${item.title}”`); }
      else { let n = 0; for (const o of files) { const id = uid(o.title, cat.materials); await put('m:' + id, { item: { id, title: o.title.trim(), ...common, ...fileBits(id, o), added: today(), seq: Date.now() + n++ }, file: o.file }, `Add “${o.title.trim()}”`); } if (url) { const t = v.utitle.value.trim(), id = uid(t, cat.materials); await put('m:' + id, { item: { id, title: t, ...common, url, added: today(), seq: Date.now() } }, `Add link “${t}”`); } }
      leaving = null; toast('Added to waiting changes. Press Publish when you are ready.'); draw();
    } catch (x) { say(err, x.message); }
  };
}
function drop(el, take) { for (const t of ['dragover', 'dragenter']) el.addEventListener(t, e => { e.preventDefault(); el.classList.add('over'); }); for (const t of ['dragleave', 'drop']) el.addEventListener(t, () => el.classList.remove('over')); el.addEventListener('drop', e => { e.preventDefault(); take([...e.dataTransfer.files]); }); }

// ---------- mock tests ----------
function testsPane(p) {
  const list = [...cat.tests].sort(byNew);
  p.innerHTML = `<div class="row between"><h2>Mock tests</h2><button class="btn" id="add">${icon('plus')}Add a mock test</button></div>${finder(list, 'Find a test')}<ul class="own-list">${list.map(t => rowHtml(t, `${plural(t.count, 'question')}, ${t.type === 'full' ? 'full mock' : 'chapter test'}, ${esc(groupName(cat, t.section, t.group))}, negative ${t.neg ? esc(t.negText || num(t.neg)) : 'none'}`, ops['t:' + t.id]) + `<button class="btn line sm" data-do="edit">Edit</button><button class="btn line sm" data-do="xlsx">Excel</button><button class="btn red line sm" data-do="del">Delete</button></div></li>`).join('') || '<li class="empty"><b>No mock tests yet</b>Press “Add a mock test” to upload an Excel file or paste questions.</li>'}</ul>`;
  $('#add').onclick = () => testForm(p, null); wireFind(p);
  $('.own-list', p).onclick = async e => {
    const b = e.target.closest('[data-do]'); if (!b) return; const t = cat.tests.find(x => x.id === b.parentNode.dataset.id);
    if (b.dataset.do === 'del') { if (await ask(`Delete “${t.title}”?`, 'It leaves the website when you publish. You can undo this until then.', 'Delete', { danger: true })) { await remove('t', t); draw(); } return; }
    b.disabled = true; try { const q = await getQuestions(t); if (b.dataset.do === 'edit') testForm(p, t, q); else save(makeXlsx(toRows(q)), slug(t.title) + '.xlsx'); } catch (x) { toast(x.message); } b.disabled = false;
  };
}
async function getQuestions(t) {
  const o = ops['t:' + t.id]; if (o?.questions) return clone(o.questions);
  if (gh) return (await gh.json(t.file)).questions; const r = await fetch(t.file, { cache: 'no-cache' }); if (!r.ok) throw new Error('The questions of this test could not be loaded.'); return (await r.json()).questions;
}
const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); };
const parseNeg = s => { s = s.trim().replace(/^[-−]/, ''); if (!s) return { neg: 0 }; const m = /^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/.exec(s), n = m ? m[1] / m[2] : +s; if (!isFinite(n) || n < 0) throw new Error('Write the negative marks as a number or fraction, such as 0.25 or 1/3. Use 0 for none.'); return { neg: n, ...(m ? { negText: s.replace(/\s/g, '') } : {}) }; };

function testForm(p, t, old = []) {
  const x = t || { section: cat.sections[0]?.id, type: 'chapter', marks: 1, neg: .25, secs: 45, daily: true, lang: 'English' }, key = t ? 't:' + t.id : '';
  let qs = old.map(q => ({ x: '', t: '', img: '', ...q })), pics = { ...(ops[key]?.images || {}) }, open = -1; leaving = null;
  const pic = s => !s ? '' : pics[s] ? URL.createObjectURL(pics[s]) : s;
  p.innerHTML = `<button class="linkish" id="back">Back to the list</button><h2>${t ? 'Edit mock test' : 'Add a mock test'}</h2><form class="own-form" novalidate><h3>Test details</h3><label class="field"><span>Title</span><input name="title" required maxlength="120" value="${esc(x.title || '')}" placeholder="For example, Torsion: practice set 1"></label>${placeFields(x)}
<div class="grid3"><label class="field"><span>Kind of test</span><select name="type">${opts([['chapter', 'Chapter test'], ['full', 'Full mock']], x.type)}</select></label><label class="field"><span>Marks for a right answer</span><input name="marks" inputmode="decimal" value="${x.marks}"></label><label class="field"><span>Marks lost for a wrong answer</span><input name="neg" value="${esc(x.negText || String(+(+x.neg).toFixed(4)))}"><small>0, 0.25, 1/3 and so on</small></label><label class="field"><span>Suggested seconds for each question</span><select name="secs">${opts([20, 30, 45, 60].map(s => [String(s), String(s)]), String(x.secs))}</select><small>Visitors can still choose another</small></label><label class="field"><span>Language</span><select name="lang">${opts(['English', 'Odia', 'Hindi', 'English and Odia', 'English and Hindi'].map(k => [k, k]), x.lang)}</select></label></div>
<label class="field"><span>Short note for candidates (optional)</span><input name="desc" maxlength="240" value="${esc(x.desc || '')}"></label>
<h3>Questions</h3><div class="own-drop" id="drop">${icon('up')}<b>Upload an Excel, Word or CSV file</b><small>Choose its pictures at the same time, if it uses any.</small><input type="file" id="qf" multiple accept=".xlsx,.docx,.csv,.txt,.json,.pdf,image/*" aria-label="Choose a question file"></div><div class="row" style="margin:12px 0"><button type="button" class="btn line sm" id="tpl">${icon('down')}Excel template</button><button type="button" class="btn line sm" id="paste">Paste text</button><button type="button" class="btn line sm" id="one">${icon('plus')}Type a question</button><button type="button" class="linkish" id="how">Which format works?</button></div><div id="qmsg"></div><div id="qs"></div>
<h3>Source and rights</h3>${originFields(x)}<label class="check"><input type="checkbox" name="sample" ${x.sample ? 'checked' : ''}><span>Mark as a sample</span></label><label class="check"><input type="checkbox" name="daily" ${x.daily !== false ? 'checked' : ''}><span>Use these questions in the daily quiz</span></label>${rightsBox}<div id="err"></div><div class="row"><button class="btn">${t ? 'Keep changes' : 'Add to waiting changes'}</button><button type="button" class="btn line" id="pv">Preview as a candidate</button></div></form>`;
  const f = $('form', p), err = $('#err'), box = $('#qs'), qm = $('#qmsg'); wirePlace(f, x); wireOrigin(f); $('#back').onclick = () => { leaving = null; draw(); }; f.addEventListener('input', () => leaving = true);
  const tally = () => { const c = qs.map(q => checkQuestion(q, qs)); return { bad: c.filter(k => k.bad.length).length, warn: c.filter(k => !k.bad.length && k.warn.length).length, c }; };

  const list = () => {
    const y = tally();
    box.innerHTML = qs.length ? `<div class="own-sum ${y.bad ? 'bad' : ''}" role="status"><b>${plural(qs.length, 'question')}</b>${y.bad ? `${plural(y.bad, 'question')} to fix before you can publish` : 'No errors found'}${y.warn ? `, ${plural(y.warn, 'question')} with a small warning` : ''}${y.bad ? '<button type="button" class="linkish" data-next>Go to the first one</button>' : ''}</div><ol class="own-q">${qs.map((q, i) => i === open ? editor(q, i, y.c[i]) : line(q, i, y.c[i])).join('')}</ol>` : '<p class="mute">No questions yet.</p>';
    if (open >= 0) wireEditor(qs[open], open);
  };
  const line = (q, i, c) => `<li class="${c.bad.length ? 'bad' : ''}"><button type="button" class="own-ql" data-open="${i}"><span class="n">${i + 1}</span><span><span class="qt">${rich(q.q.slice(0, 260)) || '<em>Empty question</em>'}</span><small>${q.a >= 0 && q.o[q.a] != null ? `Answer ${L[q.a]}: ${rich(q.o[q.a])}` : 'No right answer marked'}</small>${c.bad.length ? `<small class="err">Fix: ${esc(c.bad.join('. '))}.</small>` : c.warn.length ? `<small class="wn">Check: ${esc(c.warn.join('. '))}.</small>` : ''}</span>${icon('edit')}</button></li>`;
  const editor = (q, i, c) => `<li class="open" id="ed"><div class="row between"><b>Question ${i + 1}</b><span class="row" style="gap:2px"><button type="button" class="icon-btn" data-mv="-1" aria-label="Move up" ${i ? '' : 'disabled'}><span style="transform:rotate(180deg);display:grid">${icon('chev')}</span></button><button type="button" class="icon-btn" data-mv="1" aria-label="Move down" ${i < qs.length - 1 ? '' : 'disabled'}>${icon('chev')}</button><button type="button" class="icon-btn" data-rm aria-label="Delete this question">${icon('bin')}</button></span></div>
<div class="own-tools" role="toolbar" aria-label="Insert formula">${[['\\frac{a}{b}', '$\\frac{a}{b}$', 'Fraction'], ['x^{2}', '$x^2$', 'Power'], ['x_{1}', '$x_1$', 'Subscript'], ['\\sqrt{x}', '$\\sqrt{x}$', 'Root'], ...['\\sigma', '\\tau', '\\mu', '\\pi', '\\eta', '\\gamma', '\\theta', '\\omega', '\\Delta', '\\times', '\\le', '\\ge', '\\int', '\\sum'].map(s => [s + ' ', `$${s}$`, s.slice(1)]), ['°', '°', 'Degree', 1], ['₹', '₹', 'Rupee', 1]].map(([v, s, n, pl]) => `<button type="button" data-ins="${esc(v)}" ${pl ? 'data-plain' : ''} title="${n}" aria-label="${n}">${pl ? s : rich(s)}</button>`).join('')}</div>
<label class="field"><span>Question</span><textarea data-k="q" rows="3">${esc(q.q)}</textarea></label>${q.img ? `<img class="qimg" src="${esc(pic(q.img))}" alt="Picture for this question" style="max-height:200px">` : ''}<div class="row" style="margin:-4px 0 14px"><label class="btn line sm">${q.img ? 'Change picture' : 'Add picture'}<input type="file" accept="image/*" class="sr" data-pic></label>${q.img ? '<button type="button" class="linkish" data-nopic>Remove picture</button>' : ''}</div>
<b class="lab">Options. Select the circle beside the right answer.</b>${q.o.map((o, j) => `<div class="own-opt"><input type="radio" name="right" value="${j}" ${q.a === j ? 'checked' : ''} aria-label="Option ${L[j]} is right"><b>${L[j]}</b><input data-o="${j}" value="${esc(o)}" aria-label="Option ${L[j]}"><button type="button" class="icon-btn" data-ro="${j}" aria-label="Remove option ${L[j]}">${icon('x')}</button></div>`).join('')}${q.o.length < 6 ? '<button type="button" class="linkish" data-ao>Add an option</button>' : ''}
<label class="field" style="margin-top:10px"><span>Explanation</span><textarea data-k="x" rows="2">${esc(q.x || '')}</textarea></label><label class="field"><span>Topic (for the topic-wise score)</span><input data-k="t" value="${esc(q.t || '')}" maxlength="60"></label><div class="own-view" aria-label="How it will look"></div><div class="ck"></div><div class="row"><button type="button" class="btn sm" data-done>Done</button><button type="button" class="btn line sm" data-nx>Next question</button></div></li>`;
  const wireEditor = (q, i) => {
    const e = $('#ed'); let last = $('[data-k=q]', e);
    const view = () => { const c = checkQuestion(q, qs); $('.own-view', e).innerHTML = `<div class="qtext" style="font-size:1.05em">${rich(q.q)}</div>${q.o.map((o, j) => `<div class="${j === q.a ? 'ok' : ''}"><b>${L[j]}</b> ${rich(o)}</div>`).join('')}${q.x ? `<p style="margin:10px 0 0"><b>Explanation.</b> ${rich(q.x)}</p>` : ''}`; $('.ck', e).innerHTML = [...c.bad.map(b => `<small class="err">Fix: ${esc(b)}.</small>`), ...c.warn.map(b => `<small class="wn">Check: ${esc(b)}.</small>`)].join(''); };
    e.oninput = v => { const d = v.target.dataset; if (d.k) q[d.k] = v.target.value; else if (d.o) q.o[d.o] = v.target.value; else if (v.target.name === 'right') { q.a = +v.target.value; q.issues = (q.issues || []).filter(s => !s.startsWith('answer')); } else return; if (d.o || d.k === 'q') q.issues = (q.issues || []).filter(s => !s.startsWith('cell')); leaving = true; view(); };
    e.onfocusin = v => { if (v.target.dataset.k || v.target.dataset.o) last = v.target; };
    e.onchange = async v => { if (v.target.dataset.pic !== undefined && v.target.files[0]) { try { q.img = await addPic(v.target.files[0]); leaving = true; list(); } catch (z) { toast(z.message); } } };
    e.onclick = async v => {
      const b = v.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.ins) { const s = last.selectionStart ?? last.value.length, before = last.value.slice(0, s), inside = (before.replace(/\\\$/g, '').match(/\$/g) || []).length % 2, txt = 'plain' in d || inside ? d.ins : `$${d.ins.trim()}$`; last.setRangeText(txt, s, last.selectionEnd ?? s, 'end'); last.dispatchEvent(new Event('input', { bubbles: true })); last.focus(); }
      else if (d.mv) { const j = i + +d.mv;[qs[i], qs[j]] = [qs[j], qs[i]]; open = j; leaving = true; list(); } else if ('rm' in d) { if (await ask(`Delete question ${i + 1}?`, esc(plain(q.q).slice(0, 120)), 'Delete', { danger: true })) { qs.splice(i, 1); open = -1; leaving = true; list(); } }
      else if (d.ro) { q.o.splice(+d.ro, 1); q.a = q.a === +d.ro ? -1 : q.a > +d.ro ? q.a - 1 : q.a; leaving = true; list(); } else if ('ao' in d) { q.o.push(''); list(); } else if ('nopic' in d) { q.img = ''; leaving = true; list(); }
      else if ('done' in d) { open = -1; list(); } else if ('nx' in d) { if (i === qs.length - 1) qs.push(fresh()); open = i + 1; list(); $('#ed').scrollIntoView({ block: 'start' }); }
    };
    view();
  };
  const fresh = () => ({ q: '', o: ['', '', '', ''], a: -1, x: '', t: '', img: '', issues: [] });
  box.onclick = e => { const b = e.target.closest('[data-open]'); if (b) { open = +b.dataset.open; list(); $('#ed').scrollIntoView({ block: 'start' }); } if (e.target.closest('[data-next]')) { open = tally().c.findIndex(k => k.bad.length); list(); $('#ed').scrollIntoView({ block: 'start' }); } };
  const addPic = async (file, name) => { const b = await shrink(file), ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' }[b.type]; if (!ext) throw new Error('Use a PNG, JPG, WebP or GIF picture.'); const h = hash([...new Uint8Array(await b.arrayBuffer())].filter((_, i, a) => i % Math.ceil(a.length / 4000) === 0).join() + b.size), path = `new/${h}.${ext}`; pics[path] = b; return path; };
  const merge = async got => {
    if (qs.length) { const how = await new Promise(ok => { const d = dialog(`<h2>This test already has ${plural(qs.length, 'question')}</h2><p>What should happen with the ${plural(got.length, 'new question')}?</p><div class="row"><button class="btn" data-v="add">Add at the end</button><button class="btn line" data-v="rep">Replace all</button></div>`, { onclose: ok }); d.addEventListener('click', e => { const v = e.target.dataset?.v; if (v) d.close(v); }); }); if (!how) return; if (how === 'rep') { const ids = Object.fromEntries(qs.map(q => [q.q.trim(), q.id])); got.forEach(q => q.id = ids[q.q.trim()] || q.id); qs = got; } else qs = [...qs, ...got.map(q => ({ ...q, id: undefined }))]; } else qs = got;
    open = -1; leaving = true; list(); toast(`${plural(got.length, 'question')} read. Check them below.`);
  };
  const take = async files => {
    say(qm, ''); const pf = files.filter(a => a.type.startsWith('image/')), src = files.filter(a => !a.type.startsWith('image/'));
    try {
      if (!src.length) throw new Error('Choose the question file together with its pictures. To add one picture, open the question and use “Add picture”.');
      const { list: got, notes } = await parseFile(src[0]);
      const had = Object.fromEntries(qs.filter(q => q.img).map(q => [q.img.split('/').pop().toLowerCase(), q.img]));   // pictures this test already has
      for (const q of got) if (q.img && !/^((content|new)\/|data:image\/)/.test(q.img)) { const n = q.img.toLowerCase(), g = pf.find(a => a.name.toLowerCase() === n); if (g) q.img = await addPic(g); else if (had[n]) q.img = had[n]; else { q.issues.push(`picture “${q.img}” was not chosen. Add it with “Add picture”`); q.img = ''; } }
      if (notes.length) say(qm, notes.join(' ')); await merge(got);
    } catch (z) { say(qm, z.message); }
  };
  $('#qf').onchange = e => { take([...e.target.files]); e.target.value = ''; }; drop($('#drop'), take);
  $('#tpl').onclick = () => save(makeXlsx([HEAD, ...EXAMPLES], HELP), 'mock-test-template.xlsx');
  $('#one').onclick = () => { qs.push(fresh()); open = qs.length - 1; leaving = true; list(); $('#ed').scrollIntoView({ block: 'start' }); $('[data-k=q]').focus(); };
  $('#paste').onclick = () => { const d = dialog(`<h2>Paste questions</h2><p>Copy from Word, a PDF you made, or an Excel sheet. Keep this pattern:</p><pre class="fmt">${esc(PASTE)}</pre><label class="field"><span>Your questions</span><textarea rows="9"></textarea></label><div class="pe"></div><button class="btn">Read questions</button>`, { cls: 'wide' }); $('.btn', d).onclick = async () => { try { const g = parsePasted($('textarea', d).value); d.close(); await merge(g); } catch (z) { say($('.pe', d), z.message); } }; };
  $('#how').onclick = formatHelp;
  const collect = async () => {
    const v = f.elements, y = tally(); if (!v.title.value.trim()) throw new Error('Type a title for the test.'); if (!qs.length) throw new Error('Add at least one question.'); if (y.bad) throw new Error(`${plural(y.bad, 'question')} still ${y.bad === 1 ? 'needs' : 'need'} fixing. They are marked in red.`);
    const marks = +v.marks.value; if (!(marks > 0)) throw new Error('Marks for a right answer must be more than 0.'); if (!cat.sec[v.section.value]?.groups.length) throw new Error('This section has no subject or exam yet. Add one under Subjects and exams.');
    const ids = new Set(qs.map(q => q.id).filter(Boolean)), clean = qs.map(q => { let id = q.id; if (!id) { const b = hash(q.q + q.o.join('|')); id = b; let n = 2; while (ids.has(id)) id = b + n++; ids.add(id); } return { id, q: q.q.trim(), o: q.o.map(s => s.trim()), a: q.a, ...(q.x?.trim() ? { x: q.x.trim() } : {}), ...(q.t?.trim() ? { t: q.t.trim() } : {}), ...(q.img ? { img: q.img } : {}) }; });
    const { neg, negText } = parseNeg(v.neg.value); return { meta: { title: v.title.value.trim(), type: v.type.value, marks, neg, negText, secs: +v.secs.value, lang: v.lang.value, desc: v.desc.value.trim(), origin: v.origin.value || 'original', originNote: v.originNote.value.trim(), sample: v.sample.checked, daily: v.daily.checked, count: clean.length }, clean };
  };
  $('#pv').onclick = async () => { try { say(err, ''); const { meta, clean } = await collect(); localStorage.setItem('sc.preview', JSON.stringify({ id: 'preview', ...meta, section: f.elements.section.value, group: f.elements.group.value, topic: f.elements.topic.value, questions: clean.map(q => ({ ...q, img: pic(q.img) })) })); open_('test.html?mode=preview'); } catch (z) { say(err, z.message); } };
  f.onsubmit = async e => {
    e.preventDefault(); const v = f.elements;
    try {
      const { meta, clean } = await collect(); if (!v.origin.value) throw new Error('Choose where the questions come from.'); if (v.origin.value === 'official' && !v.originNote.value.trim()) throw new Error('Name the official paper, or choose another source.'); if (!v.rights.checked) throw new Error('Tick the box to confirm that you may share these questions.');
      const place = await readPlace(f), id = t?.id || uid(meta.title, cat.tests), images = {};
      for (const q of clean) if (q.img?.startsWith('new/')) { const to = `content/img/${id}--${q.img.slice(4)}`; images[to] = pics[q.img]; q.img = to; } else if (q.img && pics[q.img]) images[q.img] = pics[q.img];
      await put('t:' + id, { item: { ...(t || {}), id, ...meta, ...place, file: `content/tests/${id}.json`, rev: Date.now().toString(36), added: t?.added || today(), seq: t?.seq || Date.now() }, questions: clean, images }, `${t ? 'Edit' : 'Add'} “${meta.title}” (${plural(clean.length, 'question')})`);
      leaving = null; toast('Added to waiting changes. Press Publish when you are ready.'); draw(); scrollTo(0, 0);
    } catch (z) { say(err, z.message); }
  };
  list();
}
const open_ = u => window.open(u, '_blank');
async function shrink(file) {
  if (file.type === 'image/gif' || file.size < 350000) return file; const im = await createImageBitmap(file).catch(() => { throw new Error('This picture could not be read. Save it as PNG or JPG and try again.'); });
  const k = Math.min(1, 1400 / im.width), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
  const b = await new Promise(r => c.toBlob(r, 'image/webp', .86)); return b && b.size < file.size ? b : file;
}
const PASTE = `1. The SI unit of stress is
A) newton
B) pascal
C) joule
D) watt
Answer: B
Explanation: $\\sigma = \\frac{P}{A}$, so the unit is N/m$^2$.
Topic: Simple stress and strain

2. Next question…`;
function formatHelp() {
  dialog(`<h2>Which format works?</h2><div class="prose"><p><b>Best: Excel.</b> Press “Excel template”, fill one question in each row, and upload the .xlsx file. It keeps formulas, Odia text and answers in the right place.</p><p><b>Also good: Word (.docx) or pasted text</b> in this pattern:</p><pre class="fmt">${esc(PASTE)}</pre><p>Options may also be on one line, and an answer key at the end (“Answer key: 1-B, 2-C”) is read too. Word equations, superscripts and automatic numbering are read. Pictures in Word are not.</p><p><b>PDF does not work as a mock.</b> Columns, fractions and answer keys get mixed up, and wrong answers would reach candidates. Upload it under Study PDFs, or copy its text here and check every question.</p><h3>Formulas</h3><p>Write them between two $ signs:</p><ul>${['\\frac{P}{A}', 'd^2', '10^{-6}', '\\sigma_{max}', '\\sqrt{2gh}', '\\frac{\\pi}{16} \\tau d^3'].map(s => `<li><code>$${esc(s)}$</code> shows as ${rich(`$${s}$`)}</li>`).join('')}</ul></div>`, { cls: 'wide' });
}

// ---------- subjects and exams ----------
function sectionsPane(p) {
  const s = clone(cat.sections), before = clone(cat.sections), TONES = [['blue', 'Blue'], ['red', 'Red'], ['leaf', 'Green'], ['plum', 'Plum'], ['teal', 'Teal']], uses = (a, g) => [...cat.materials, ...cat.tests].filter(x => x.section === a && (!g || x.group === g)).length;
  const paint = () => {
    p.innerHTML = `<div class="row between"><h2>Subjects and exams</h2><button class="btn line" id="as">${icon('plus')}Add a section</button></div><p class="mute">A section is a whole category, such as Mechanical Engineering. Add more, for example Civil Engineering or Banking, whenever you like.</p>
<div style="height:6px"></div>${s.map((x, i) => `<div class="panel own-sec" data-i="${i}" data-tone="${x.tone}"><div class="grid3"><label class="field"><span>Section name</span><input data-f="name" value="${esc(x.name)}" maxlength="60"></label><label class="field"><span>Short name for buttons</span><input data-f="short" value="${esc(x.short || '')}" maxlength="18"></label><label class="field"><span>Colour</span><select data-f="tone">${opts(TONES, x.tone)}</select></label><label class="field"><span>Arranged by</span><select data-f="groupWord">${opts([['subject', 'Subject, then topic'], ['exam', 'Exam, then subject']], x.groupWord)}</select></label></div><label class="field"><span>One line about it</span><input data-f="blurb" value="${esc(x.blurb || '')}" maxlength="160"></label>
<details class="own-more"><summary>${plural(x.groups.length, x.groupWord === 'exam' ? 'exam' : 'subject')}</summary>${x.groups.map((g, j) => `<div class="own-grp" data-j="${j}"><div class="row" style="flex-wrap:nowrap;align-items:end"><label class="field" style="flex:1"><span>${x.groupWord === 'exam' ? 'Exam' : 'Subject'}</span><input data-g="name" value="${esc(g.name)}" maxlength="60"></label><span class="row" style="gap:0;margin-bottom:16px;flex-wrap:nowrap"><button class="icon-btn" data-up aria-label="Move up" ${j ? '' : 'disabled'}><span style="transform:rotate(180deg);display:grid">${icon('chev')}</span></button><button class="icon-btn" data-dg aria-label="Delete ${esc(g.name)}">${icon('bin')}</button></span></div><label class="field"><span>${x.groupWord === 'exam' ? 'Subjects' : 'Topics'}, one on each line</span><textarea data-g="topics" rows="4">${esc(g.topics.join('\n'))}</textarea></label></div>`).join('')}<button class="btn line sm" data-ag>${icon('plus')}Add ${x.groupWord === 'exam' ? 'an exam' : 'a subject'}</button></details><div class="row" style="margin-top:14px"><button class="linkish" data-ds>Delete this section</button></div></div>`).join('')}<div id="err"></div><button class="btn" id="ok">Keep changes</button>`;
    $$('.own-sec', p).forEach(el => { const x = s[el.dataset.i]; el.oninput = e => { const d = e.target.dataset, g = e.target.closest('.own-grp'); leaving = true; if (d.f) x[d.f] = e.target.value; if (d.g === 'name') x.groups[g.dataset.j].name = e.target.value; if (d.g === 'topics') x.groups[g.dataset.j].topics = e.target.value.split('\n').map(t => t.trim()).filter(Boolean); };
      el.onclick = e => { const b = e.target.closest('button'), g = e.target.closest('.own-grp'), k = +g?.dataset.j; if (!b) return; const stay = () => { const o = [...$$('details', p)].map(d => d.open); paint(); $$('details', p).forEach((d, i) => d.open = o[i]); leaving = true; };
        if ('ag' in b.dataset) { x.groups.push({ id: '', name: '', topics: [] }); stay(); } if ('up' in b.dataset) { [x.groups[k - 1], x.groups[k]] = [x.groups[k], x.groups[k - 1]]; stay(); }
        if ('dg' in b.dataset) { const n = x.groups[k].id && uses(x.id, x.groups[k].id); if (n) return say($('#err'), `“${x.groups[k].name}” still has ${plural(n, 'item')}. Move or delete them first.`); x.groups.splice(k, 1); stay(); }
        if ('ds' in b.dataset) { const n = x.id && uses(x.id); if (n) return say($('#err'), `“${x.name}” still has ${plural(n, 'item')}. Move or delete them first.`); s.splice(+el.dataset.i, 1); stay(); } }; });
    $('#as').onclick = () => { s.push({ id: '', name: '', short: '', tone: TONES[s.length % 5][0], groupWord: 'subject', blurb: '', groups: [{ id: '', name: '', topics: [] }] }); paint(); leaving = true; $$('details', p).at(-1).open = true; $$('.own-sec', p).at(-1).scrollIntoView(); };
    $('#ok').onclick = async () => {
      try {
        const renames = [...(ops.sections?.renames || [])];
        for (const x of s) {
          if (!x.name.trim()) throw new Error('Every section needs a name.'); x.short ||= x.name; x.topicWord = x.groupWord === 'exam' ? 'Subject' : 'Topic'; x.id ||= uid(x.name, s);
          for (const g of x.groups) { if (!g.name.trim()) throw new Error(`Type a name for every ${x.groupWord} in “${x.name}”.`); g.id ||= uid(g.name, x.groups); const o = before.find(b => b.id === x.id)?.groups.find(b => b.id === g.id)?.topics; if (o && o.length === g.topics.length) o.forEach((from, i) => { if (from !== g.topics[i] && !g.topics.includes(from)) renames.push({ s: x.id, g: g.id, from, to: g.topics[i] }); }); }
        }
        await put('sections', { value: s, renames }, 'Subjects and exams'); leaving = null; toast('Added to waiting changes.'); draw(); scrollTo(0, 0);
      } catch (z) { say($('#err'), z.message); }
    };
  };
  paint();
}

// ---------- formulas ----------
function formulasPane(p) {
  p.innerHTML = `<div class="row between"><h2>Formulas</h2><button class="btn" id="add">${icon('plus')}Add a formula</button></div>${finder(F.items, 'Find a formula')}<ul class="own-list">${F.items.map(x => `<li class="own-row"><div><b>${esc(x.t)}</b><small>${esc(x.g)}</small><div style="margin-top:6px;overflow-x:auto">${rich(`$${x.f}$`)}</div></div><div class="row" data-id="${x.id}"><button class="btn line sm" data-do="edit">Edit</button><button class="btn red line sm" data-do="del">Delete</button></div></li>`).join('')}</ul>`;
  wireFind(p); const keep = items => put('formulas', { value: { items } }, 'Formula list');
  const form = x => { const d = dialog(`<h2>${x ? 'Edit' : 'Add a'} formula</h2><form><label class="field"><span>Name</span><input name="t" required maxlength="80" value="${esc(x?.t || '')}"></label><label class="field"><span>Subject</span><input name="g" required maxlength="60" list="gl" value="${esc(x?.g || '')}"><datalist id="gl">${[...new Set([...F.items.map(i => i.g), ...cat.sections.flatMap(s => s.groupWord === 'subject' ? s.groups.map(g => g.name) : [])])].map(g => `<option value="${esc(g)}">`).join('')}</datalist></label><label class="field"><span>Formula, without $ signs</span><input name="f" required value="${esc(x?.f || '')}" placeholder="\\frac{P}{A}"></label><label class="field"><span>Meaning of the symbols, one in each line</span><textarea name="s" rows="5" placeholder="P = axial load [N]&#10;A = area of cross-section [mm²]">${esc(termsToText(x?.s))}</textarea></label><label class="field"><span>Note</span><textarea name="n" rows="2">${esc(x?.n || '')}</textarea></label><div class="own-view"></div><div class="fe"></div><button class="btn">Keep</button></form>`, { cls: 'wide' }), f = $('form', d), v = () => $('.own-view', d).innerHTML = `${rich(`$$${f.elements.f.value || ' '}$$`)}${meanings(textToTerms(f.elements.s.value))}<p style="margin:0">${rich(f.elements.n.value)}</p>`; f.oninput = v; v();
    f.onsubmit = async e => { e.preventDefault(); const o = Object.fromEntries(new FormData(f)); o.s = textToTerms(o.s); if (o.s.some(r => !r[0] || !r[1] || formulaProblems(`$${r[0]}$`).length)) return say($('.fe', d), 'Write each symbol in its own line like this: P = axial load [N]'); if (o.f.includes('$') || formulaProblems(`$${o.f}$`).length) return say($('.fe', d), 'The formula has a part that cannot be shown. Remove $ signs and check the red word in the preview.'); const items = clone(F.items); if (x) Object.assign(items.find(i => i.id === x.id), o); else items.push({ id: hash(o.t + o.g + Date.now()), ...o }); d.close(); await keep(items); draw(); }; };
  $('#add').onclick = () => form(null); $('.own-list', p).onclick = async e => { const b = e.target.closest('[data-do]'); if (!b) return; const x = F.items.find(i => i.id === b.parentNode.dataset.id); if (b.dataset.do === 'edit') form(x); else if (await ask(`Delete “${x.t}”?`, 'It leaves the website when you publish.', 'Delete', { danger: true })) { await keep(F.items.filter(i => i.id !== x.id)); draw(); } };
}

// ---------- website details ----------
function sitePane(p) {
  const x = cat.site, ns = [...cat.materials, ...cat.tests].filter(i => i.sample).length;
  p.innerHTML = `<h2>Website details</h2><form class="own-form"><label class="field"><span>Website name</span><input name="name" required maxlength="40" value="${esc(x.name || '')}"></label><label class="field"><span>Notice at the top of every page</span><input name="notice" maxlength="140" value="${esc(x.notice || '')}"><small>Leave empty to hide it.</small></label><label class="field"><span>Link for the notice (optional)</span><input name="noticeUrl" type="url" pattern="https://.*" value="${esc(x.noticeUrl || '')}" placeholder="https://"></label><label class="field"><span>Where people can report a mistake (optional)</span><input name="contact" value="${esc(x.contact || '')}" placeholder="https:// link to a form or Telegram, or an email address"><small>This is public. A Google Form keeps your own number and email private.</small></label><label class="field"><span>About you or this website (optional)</span><textarea name="about" rows="4">${esc(x.about || '')}</textarea></label><div id="err"></div><button class="btn">Keep changes</button></form>
${ns ? `<div class="panel sect" style="margin-top:36px;padding-top:20px"><h3>Remove the samples</h3><p class="mute" style="margin:6px 0 14px">${plural(ns, 'item')} came with the website as samples. Remove them once you have your own content.</p><button class="btn red line" id="rs">Remove every sample</button></div>` : ''}`;
  const f = $('form', p); f.oninput = () => leaving = true;
  f.onsubmit = async e => { e.preventDefault(); const o = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()])); if (o.contact && !/^https:\/\//.test(o.contact) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.contact)) return say($('#err'), 'Use a link that starts with https:// or an email address.'); await put('site', { value: { ...x, ...o } }, 'Website details'); leaving = null; toast('Added to waiting changes.'); draw(); };
  $('#rs')?.addEventListener('click', async () => { if (!await ask('Remove every sample?', `${plural(ns, 'sample item')} will leave the website when you publish.`, 'Remove', { danger: true })) return; for (const i of cat.materials.filter(i => i.sample)) await remove('m', i); for (const i of cat.tests.filter(i => i.sample)) await remove('t', i); draw(); });
}

// ---------- key and publishing ----------
function guess() { const h = location.hostname, m = /^([^.]+)\.github\.io$/.exec(h), seg = location.pathname.split('/')[1]; return m ? { owner: m[1], repo: seg && !/\.html$/.test(seg) ? seg : h } : { owner: '', repo: '' }; }
function publishPane(p) {
  const list = Object.entries(ops).sort((a, b) => a[1].at - b[1].at), g = saved?.where || guess(), extra = Object.values(ops).reduce((a, o) => a + (o.file?.size || 0), 0), full = (used + extra) / LIMIT;
  p.innerHTML = `<h2>Waiting changes</h2>${list.length ? `<ul class="own-list">${list.map(([k, o]) => `<li class="own-row"><div><b>${esc(o.label)}</b>${o.file ? `<small>${fmtSize(o.file.size)}</small>` : ''}</div><div class="row"><button class="btn line sm" data-undo="${esc(k)}">Undo</button></div></li>`).join('')}</ul><div id="pmsg"></div><div class="row" style="margin-top:18px"><button class="btn gold" id="pub" ${gh ? '' : 'disabled'}>Publish ${plural(list.length, 'change')}</button>${gh ? '' : '<span class="mute">Connect your key below first.</span>'}</div>` : `<p class="mute">Nothing is waiting. Add or edit something, then come back here.</p><div id="pmsg">${live}</div>`}
${gh ? `<div class="panel" style="margin-top:34px"><h3>Connected</h3><p style="margin:6px 0 12px">${esc(gh.owner)}/${esc(gh.repo)}. Website files use <b>${fmtSize(used)}</b> of about 1 GB.</p><div class="bars"><div class="trk" style="height:12px;background:var(--sunk);border-radius:6px;overflow:hidden"><i style="display:block;height:100%;width:${Math.max(.6, full * 100)}%;background:${full > .8 ? 'var(--bad)' : 'var(--leaf)'}"></i></div></div>${full > .8 ? '<p class="own-msg" style="margin-top:12px">Space is running low. Compress large PDFs or add them as links.</p>' : ''}<div class="row" style="margin-top:16px"><button class="btn line sm" id="lk">Lock the desk</button>${saved ? '<button class="linkish" id="fg">Forget this key on this device</button>' : ''}</div></div>`
    : saved ? `<form class="panel own-form" id="un" style="margin-top:34px"><h3>Unlock the desk</h3><p class="mute">Key for ${esc(saved.where.owner)}/${esc(saved.where.repo)} is saved on this device.</p><label class="field"><span>Desk password</span><input type="password" name="pass" required autocomplete="current-password"></label><div id="cerr"></div><div class="row"><button class="btn">Unlock</button><button type="button" class="linkish" id="fg">Forget this key</button></div></form>`
      : `<form class="panel own-form" id="con" style="margin-top:34px"><h3>Connect your key</h3><p>You do this once on each device. The key comes from your own GitHub account and lets this page save files to one repository only.</p><div class="grid3"><label class="field"><span>GitHub username</span><input name="owner" required autocapitalize="none" spellcheck="false" value="${esc(g.owner)}"></label><label class="field"><span>Repository name</span><input name="repo" required autocapitalize="none" spellcheck="false" value="${esc(g.repo)}"></label></div>
<p><a class="btn line sm" id="mk" target="_blank" rel="noopener" href="https://github.com/settings/personal-access-tokens/new">Make a key on GitHub</a></p><p class="mute small">On that page choose <b>Only select repositories</b> and pick this one. Under Permissions, <b>Contents</b> must say <b>Read and write</b>. Then press Generate token and copy it.</p><label class="field"><span>Key</span><input type="password" name="token" required autocomplete="off" placeholder="github_pat_…"></label><label class="field"><span>Choose a desk password for this device</span><input type="password" name="pass" minlength="8" autocomplete="new-password"><small>At least 8 characters. The key is stored scrambled with it. Leave empty on a shared computer, and the key is forgotten when you close the page.</small></label><div id="cerr"></div><button class="btn">Connect</button></form>`}
<div class="prose" style="margin-top:34px"><h3>How this stays private</h3><p>The owner password keeps visitors out of this page. Your website is a set of files on GitHub, and GitHub refuses every change unless the key is right. So even someone who gets past the password cannot change your website.</p><ul><li>Never share the owner password. It is not the password for locked content.</li><li>Never send the key to anyone or paste it into another website.</li><li>If a phone is lost or the key leaks, delete it on GitHub under Settings, Developer settings, Fine-grained tokens. It stops working at once.</li><li>Turn on two-step sign-in for your GitHub account, because that account controls the website.</li></ul></div>`;
  $$('[data-undo]', p).forEach(b => b.onclick = async () => { delete ops[b.dataset.undo]; await keepOps(); refresh(); draw(); });
  $('#pub')?.addEventListener('click', () => publish($('#pmsg'), $('#pub')));
  $('#lk')?.addEventListener('click', () => { gh = null; draw(); });
  $('#fg')?.addEventListener('click', async () => { if (await ask('Forget the key on this device?', 'You will need the key, or a new one, to connect again. Waiting changes stay.', 'Forget')) { await kv.del('auth'); saved = null; gh = null; draw(); } });
  const mk = $('#mk'), con = $('#con'); if (con) { const up = () => { const o = con.elements.owner.value.trim(); mk.href = 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({ name: 'Study website uploads', description: 'Lets my Owner desk save files to my study website', ...(o ? { target_name: o } : {}), expires_in: '366', contents: 'write' }); }; con.elements.owner.oninput = up; up(); }
  con?.addEventListener('submit', async e => {
    e.preventDefault(); const v = con.elements, d = { owner: v.owner.value.trim(), repo: v.repo.value.trim(), token: v.token.value.trim() }, b = $('.btn:not(.line)', con); b.disabled = true; b.textContent = 'Checking…';
    try { if (v.pass.value && v.pass.value.length < 8) throw new Error('The desk password needs at least 8 characters.'); await enter(d); if (v.pass.value) { saved = { where: { owner: d.owner, repo: d.repo }, box: await lock(d, v.pass.value) }; await kv.set('auth', saved); } toast('Connected.'); draw(); } catch (z) { say($('#cerr'), z.message); b.disabled = false; b.textContent = 'Connect'; }
  });
  $('#un')?.addEventListener('submit', async e => { e.preventDefault(); const b = $('.btn', e.target); b.disabled = true; try { await enter(await unlock(saved.box, e.target.elements.pass.value)); draw(); } catch (z) { say($('#cerr'), z.message); b.disabled = false; } });
}
async function enter(d) { const g = await new GitHub(d).connect(); let c, f; try { c = await g.json('content/catalog.json'); f = await g.json('content/formulas.json'); } catch (z) { throw z.status === 404 ? new Error('This repository does not have the website files at its top level. Upload the contents of the “website” folder, not the folder itself.') : z; } base = c; forms = f; gh = g; used = (await g.list((await g.head()).tree)).reduce((a, x) => a + (x.size || 0), 0); refresh(); }

async function publish(msg, btn) {
  const step = t => msg.innerHTML = `<p class="own-msg ok" role="status">${esc(t)}</p>`, todo = { ...ops }; btn.disabled = true; $$('[data-undo]').forEach(b => b.disabled = true);
  try {
    const shas = new Map(); let done;
    for (let round = 0; !done; round++) {
      step('Reading the latest version of your website…');
      const head = await gh.head(), files = await gh.list(head.tree), have = new Set(files.map(f => f.path)), cur = await gh.json('content/catalog.json'), c = applyOps(cur, todo), write = new Map(), kill = new Set();
      for (const [k, o] of Object.entries(todo)) {
        const id = k.slice(2);
        if (k.startsWith('m:')) { const was = cur.materials.find(x => x.id === id); if (o.item?.file && o.file && !have.has(o.item.file)) write.set(o.item.file, o.file); if (was?.file && was.file !== o.item?.file) kill.add(was.file); }
        if (k.startsWith('t:')) { const now = new Set((o.questions || []).map(q => q.img).filter(Boolean)); if (o.item) { write.set(o.item.file, new Blob([JSON.stringify({ id, questions: o.questions }, null, 1)])); for (const [path, b] of Object.entries(o.images || {})) if (!have.has(path)) write.set(path, b); } else { const was = cur.tests.find(x => x.id === id); if (was) kill.add(was.file); } for (const f of have) if (f.startsWith(`content/img/${id}--`) && !now.has(f)) kill.add(f); }
      }
      c.version = Date.now().toString(36); c.updated = today();
      const home = guess().owner ? location.origin + location.pathname.replace(/[^/]*$/, '') : `https://${gh.owner.toLowerCase()}.github.io/${/\.github\.io$/i.test(gh.repo) ? '' : gh.repo + '/'}`, X = s => esc(s);
      // Search engines and link previews read the pages as they are stored, so the name and address are written into them.
      const stamp = `${home}|${c.site.name}`;
      if (c.site.built !== stamp) {
        const was = c.site.built?.split('|').slice(1).join('|') || 'Study Chakra', name = c.site.name || was; step('Writing the website name into its pages…');
        for (const f of have) if (/^[^/]+\.(html|webmanifest)$/.test(f)) { const t = await gh.file(f), q = f.endsWith('.html') ? esc : s => JSON.stringify(s).slice(1, -1), n = t.replace(/(property="og:image" content=")[^"]*/, `$1${home}assets/icons/share.png`).split(q(was)).join(q(name)); if (n !== t) write.set(f, new Blob([n])); }
        c.site.built = stamp;
      }
      write.set('content/catalog.json', new Blob([JSON.stringify(c, null, 1)])); if (todo.formulas) write.set('content/formulas.json', new Blob([JSON.stringify(todo.formulas.value, null, 1)]));
      write.set('sitemap.xml', new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'section.html', 'library.html', 'tests.html', 'formulas.html', 'about.html', 'typing/', ...c.sections.map(s => s.page || `section.html?s=${s.id}`), ...c.tests.filter(t => !t.course).map(t => `test.html?id=${t.id}`), ...c.materials.filter(m => m.file).map(m => `read.html?id=${m.id}`)].map(u => `<url><loc>${X(home + u)}</loc></url>`).join('\n')}\n</urlset>\n`]));
      let i = 0; const entries = []; for (const [path, blob] of write) { step(`Uploading ${++i} of ${write.size}: ${path.split('/').pop()} (${fmtSize(blob.size)})`); const key = path + blob.size; if (!shas.has(key) || /\.(json|xml|html|webmanifest)$/.test(path)) shas.set(key, await gh.blob(blob)); entries.push({ path, sha: shas.get(key) }); }
      for (const path of kill) if (have.has(path) && !write.has(path)) entries.push({ path, sha: null });
      step('Saving…');
      try { await gh.commit(head, `Owner desk: ${Object.values(todo).map(o => o.label).join('; ').slice(0, 200)}`, entries); done = c; } catch (z) { if (z.status === 422 && /fast.?forward/i.test(z.message) && round < 2) continue; throw z; }
      used = files.filter(f => !kill.has(f.path)).reduce((a, f) => a + (f.size || 0), 0) + [...write].filter(([p]) => !have.has(p)).reduce((a, [, b]) => a + b.size, 0);
    }
    for (const k of Object.keys(todo)) if (ops[k]?.at === todo[k].at) delete ops[k]; await keepOps(); delete done.sec; base = done; if (todo.formulas) forms = todo.formulas.value; refresh();
    live = '<p class="own-msg ok" role="status">Published. GitHub is updating the website, which usually takes 1 to 3 minutes.</p>'; draw(); watch(done.version);
  } catch (z) { msg.innerHTML = `<p class="own-msg" role="alert">${esc(z.message)} Your changes are still waiting here and the website was not changed.</p>`; btn.disabled = false; $$('[data-undo]').forEach(b => b.disabled = false); }
}
// The top bar was drawn with the old name and notice, so it is redrawn here once the change is live.
function reframe({ name, notice, noticeUrl }) {
  if (name) { $$('.brand span,[data-site]').forEach(b => b.textContent = name); document.title = `Owner desk | ${name}`; }
  $('.notice')?.remove(); if (notice) $('.top')?.insertAdjacentHTML('afterend', `<div class="notice"><div class="wrap">${/^https:/.test(noticeUrl || '') ? `<a href="${esc(noticeUrl)}">${esc(notice)}</a>` : esc(notice)}</div></div>`);
}
async function watch(v) { for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, i < 3 ? 3000 : 10000)); try { const c = await (await fetch('content/catalog.json?t=' + Date.now(), { cache: 'no-store' })).json(); if (c.version === v) { reframe(c.site); live = '<p class="own-msg ok" role="status">Your changes are live. Visitors may need to reload the page once.</p>'; toast('Your changes are live.'); if (tab === 'publish' && !Object.keys(ops).length) draw(); return; } } catch { /* try again */ } } }

(async () => {
  try { [base, forms] = await Promise.all(['content/catalog.json', 'content/formulas.json'].map(u => fetch(u, { cache: 'no-cache' }).then(r => r.json()))); } catch { main.innerHTML = '<div class="empty"><b>The website’s content list could not be loaded</b>Check your internet connection and reload the page.</div>'; return; }
  try { ops = await kv.get('ops') || {}; saved = await kv.get('auth') || null; } catch { /* private mode: works without saving */ }
  if (base.owner && !await ownerIn(base.owner)) return login(base.owner);
  inside = true; refresh(); draw();
})();
