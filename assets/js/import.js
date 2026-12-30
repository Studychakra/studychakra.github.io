// Turns an owner's file into questions: Excel (.xlsx), Word (.docx), CSV, pasted text or this site's own .json.
// Everything happens in the browser. Nothing is guessed silently: anything unclear is reported.
import { formulaProblems } from './math.js';

export const L = 'ABCDEF';
export const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const dec = new TextDecoder();

// ---------- ZIP (xlsx and docx files are zip folders) ----------
async function unzip(buf) {
  const v = new DataView(buf), u = new Uint8Array(buf); let e = buf.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('This file is damaged or is not a real Excel or Word file. Open it, choose “Save As”, and pick .xlsx or .docx.');
  const files = {}; let p = v.getUint32(e + 16, true);
  for (let i = v.getUint16(e + 10, true); i--;) {
    const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), at = v.getUint32(p + 42, true);
    files[dec.decode(u.subarray(p + 46, p + 46 + nl))] = { method, size, at }; p += 46 + nl + xl + cl;
  }
  return {
    names: Object.keys(files),
    async xml(name) {
      const f = files[name]; if (!f) return null;
      const s = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), raw = u.subarray(s, s + f.size);
      const txt = f.method === 0 ? dec.decode(raw) : await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      return new DOMParser().parseFromString(txt, 'application/xml');
    }
  };
}
const kids = (n, name) => [...(n?.children || [])].filter(x => x.localName === name);
const all = (n, name) => [...(n?.getElementsByTagNameNS('*', name) || [])];
const attr = (n, name) => n?.getAttribute(name) ?? n?.getAttributeNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main', name.replace('w:', '')) ?? null;
const script = (t, how) => !t.trim() ? t : how === 'superscript' ? `$^{${t.trim()}}$` : how === 'subscript' ? `$_{${t.trim()}}$` : t;

// ---------- Excel ----------
async function xlsxRows(buf) {
  const z = await unzip(buf), wb = await z.xml('xl/workbook.xml'); if (!wb) throw new Error('This is not an Excel file.');
  const rel = await z.xml('xl/_rels/workbook.xml.rels'), sheet = all(wb, 'sheet')[0], rid = [...sheet.attributes].find(a => a.localName === 'id' && a.name !== 'id')?.value;
  const target = all(rel, 'Relationship').find(r => r.getAttribute('Id') === rid)?.getAttribute('Target') || 'worksheets/sheet1.xml';
  const doc = await z.xml(target.startsWith('/') ? target.slice(1) : 'xl/' + target);
  const rich = si => { const runs = kids(si, 'r'); return runs.length ? runs.map(r => script(kids(r, 't').map(t => t.textContent).join(''), all(r, 'vertAlign')[0]?.getAttribute('val'))).join('') : kids(si, 't').map(t => t.textContent).join(''); };
  const ss = all(await z.xml('xl/sharedStrings.xml'), 'si').map(rich);
  const st = await z.xml('xl/styles.xml'), custom = Object.fromEntries(all(st, 'numFmt').map(f => [f.getAttribute('numFmtId'), f.getAttribute('formatCode')]));
  const fmts = kids(all(st, 'cellXfs')[0], 'xf').map(x => x.getAttribute('numFmtId') || '0');
  const isPct = f => f === '9' || f === '10' || /%/.test(custom[f] || ''), isDate = f => (+f >= 14 && +f <= 22) || (+f >= 45 && +f <= 47) || (custom[f] && /[dmy]/i.test(custom[f].replace(/"[^"]*"|\[[^\]]*\]|\\./g, '')));
  const rows = [], dates = [];
  for (const r of all(doc, 'row')) {
    const row = []; let next = 0;
    for (const c of kids(r, 'c')) {
      const ref = /^[A-Z]+/.exec(c.getAttribute('r') || '')?.[0]; const col = ref ? [...ref].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1 : next; next = col + 1;
      const t = c.getAttribute('t'), v = kids(c, 'v')[0]?.textContent ?? '', f = fmts[+(c.getAttribute('s') || 0)] || '0';
      let val = t === 's' ? ss[+v] ?? '' : t === 'inlineStr' ? rich(kids(c, 'is')[0]) : t === 'b' ? (v === '1' ? 'TRUE' : 'FALSE') : t === 'str' ? v : v === '' ? '' : String(+(+v).toPrecision(12));
      if (!t || t === 'n') { if (v !== '' && isPct(f)) val = String(+(+v * 100).toPrecision(12)) + '%'; else if (v !== '' && isDate(f)) dates.push(c.getAttribute('r')); }
      row[col] = val;
    }
    rows[(+r.getAttribute('r') || rows.length + 1) - 1] = row;
  }
  return { rows: [...rows].map(r => [...(r || [])].map(x => x ?? '')), dates };
}

// ---------- CSV or cells copied from a sheet ----------
export function csvRows(text) {
  text = text.replace(/^\uFEFF/, '');
  const head = text.slice(0, text.indexOf('\n') + 1 || undefined), sep = ['\t', ',', ';'].map(s => [head.split(s).length, s]).sort((a, b) => b[0] - a[0])[0][1];
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"' && cell === '') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
  return rows;
}

const COLS = [['q', /^(q|ques|question|questions|question text|statement)$/], ['a', /^(a|option ?a|opt ?a|option ?1|opt ?1|choice ?a)$/], ['b', /^(b|option ?b|opt ?b|option ?2|opt ?2|choice ?b)$/], ['c', /^(c|option ?c|opt ?c|option ?3|opt ?3|choice ?c)$/], ['d', /^(d|option ?d|opt ?d|option ?4|opt ?4|choice ?d)$/], ['e', /^(e|option ?e|opt ?e|option ?5|opt ?5)$/], ['f', /^(f|option ?f|opt ?f|option ?6|opt ?6)$/], ['ans', /^(ans|answer|correct|correct answer|correct option|right answer|key|answer key)$/], ['x', /^(exp|explanation|solution|reason|why)$/], ['t', /^(topic|subject|section|chapter)$/], ['img', /^(image|picture|figure|diagram)$/]];
function rowsToQuestions(rows, dates = []) {
  const norm = s => String(s).trim().toLowerCase().replace(/[_\-.*:]+/g, ' ').replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
  const h = rows.findIndex(r => { const n = r.map(norm); return n.some(x => COLS[0][1].test(x)) && n.some(x => COLS[7][1].test(x)); });
  if (h < 0) throw new Error('The first row must have column names. It needs at least: Question, Option A, Option B, Answer. Download the Excel template to see the right layout.');
  const map = {}; rows[h].forEach((c, i) => { const k = COLS.find(([, re]) => re.test(norm(c)))?.[0]; if (k && !(k in map)) map[k] = i; });
  if (!('a' in map) || !('b' in map)) throw new Error('The columns “Option A” and “Option B” were not found in the first row.');
  const out = [];
  rows.slice(h + 1).forEach((r, i) => {
    const g = k => k in map ? String(r[map[k]] ?? '').trim() : ''; if (!r.some(x => String(x ?? '').trim())) return;
    const line = h + i + 2, opts = [...'abcdef'].map(g), last = opts.findLastIndex(x => x), q = { q: g('q'), o: opts.slice(0, last + 1), x: g('x'), t: g('t'), img: g('img'), at: `Row ${line}`, issues: [] };
    const bad = dates.filter(d => +/\d+/.exec(d)[0] === line); if (bad.length) q.issues.push(`cell ${bad.join(', ')} was turned into a date by Excel. Type the value again with an apostrophe in front, like '1/2`);
    setAnswer(q, g('ans')); out.push(q);
  });
  return out;
}

// Works out which option is right. A bare number that could mean two things is reported, not guessed.
export function setAnswer(q, raw) {
  const s = String(raw ?? '').trim(), low = s.toLowerCase(); q.a = -1; if (!s) return;
  const same = q.o.findIndex(o => o.toLowerCase() === low), m = /^(?:option\s*)?[([]?\s*([a-f]|[1-6])\s*[)\].]?$/i.exec(s);
  if (m && /[a-f]/i.test(m[1])) {
    const i = L.indexOf(m[1].toUpperCase());
    if (same >= 0 && same !== i) q.issues.push(`answer “${s}” could mean option ${L[i]} or the option that reads “${s}”. Pick the right one below`); else if (i < q.o.length) q.a = i; else q.issues.push(`answer is ${L[i]}, but there is no option ${L[i]}`);
  } else if (m) {
    const i = m[1] - 1;
    if (same >= 0 && same !== i) q.issues.push(`answer “${s}” could mean option ${L[i]} or the option that reads “${s}”. Use a letter`); else if (i < q.o.length) q.a = i; else q.issues.push(`answer is ${s}, but there are only ${q.o.length} options`);
  } else if (same >= 0) q.a = same;
  else { const k = /^[([]?([a-f])[)\].:]\s*(.+)$/i.exec(s), i = k ? L.indexOf(k[1].toUpperCase()) : -1; if (k && i < q.o.length) q.a = i; else q.issues.push(`answer “${s.slice(0, 40)}” does not match any option`); }
}

// ---------- pasted text ----------
export function pasteQuestions(text) {
  const out = []; let cur = null, field = '', prev = 0, blank = true, key = null; const keyed = {};
  const strip = s => s.replace(/\u00A0/g, ' ').replace(/[\u200B\uFEFF]/g, '').trimEnd();
  const put = v => { if (!cur) return; if (field === 'o') cur.o[cur.o.length - 1] += '\n' + v; else if (field === 'ans') { cur.x += (cur.x ? '\n' : '') + v; field = 'x'; } else cur[field] += (cur[field] ? '\n' : '') + v; };
  const lines = text.replace(/\r\n?/g, '\n').split('\n').map(strip);
  for (let n = 0; n < lines.length; n++) {
    const s = lines[n].trim(); if (!s) { blank = true; continue; }
    if (/^(answer\s*key|answers)\s*[:.\-]?\s*/i.test(s) && (/^answer\s*key/i.test(s) || /\d+\s*[-.:)]\s*\(?[a-f]\b/i.test(s))) key = true;
    if (key) { const pairs = [...s.matchAll(/(\d{1,4})\s*[-.:)=]*\s*[([]?([A-Fa-f])[)\]]?(?![A-Za-z])/g)]; if (pairs.length || /^answer/i.test(s)) { pairs.forEach(p => keyed[+p[1]] = p[2]); blank = false; continue; } key = null; }
    let m = /^(Q(?:uestion|ues|\.)?\s*(?:no\.?)?\s*)?(\d{1,4})\s*[.):]\s*(.*)$/i.exec(s) || /^(Q(?:uestion)?\s*)(\d{1,4})\s*[-–]?\s+(.*)$/i.exec(s);
    const none = !m && /^Q(?:uestion)?\s*[.:)]\s*(.*)$/i.exec(s), num = m ? +m[2] : prev + 1, ready = !cur || cur.o.length >= 2;
    if ((m && ready && (m[1] || !cur || num === prev + 1 || blank)) || (none && ready)) {
      cur = { q: (m ? m[3] : none[1]).trim(), o: [], x: '', t: '', img: '', raw: '', n: num, at: `Question ${num}`, issues: [] }; out.push(cur); field = 'q'; prev = num; blank = false; continue;
    }
    blank = false; if (!cur) continue;
    if ((m = /^(?:Ans(?:wer)?|Correct(?:\s+(?:answer|option))?|Right answer|Key)\b\s*[:.\-–=)]*\s*(.*)$/i.exec(s)) && cur.o.length) { cur.raw = m[1].trim(); field = 'ans'; continue; }
    if ((m = /^(?:Exp(?:lanation|l)?|Sol(?:ution|n)?|Reason|Hint)\s*[:.\-–]+\s*(.*)$/i.exec(s))) { cur.x = m[1].trim(); field = 'x'; continue; }
    if ((m = /^(?:Topic|Subject|Section)\s*[:\-–]\s*(.*)$/i.exec(s))) { cur.t = m[1].trim(); field = 't'; continue; }
    if ((m = /^(?:Image|Picture|Figure)\s*[:\-–]\s*(\S+\.(?:png|jpe?g|webp|gif|svg))$/i.exec(s))) { cur.img = m[1].trim(); continue; }
    if (field === 'q' || field === 'o') {
      // one option on a line, or several: (a) x (b) y (c) z (d) w
      let rest = s, any = false;
      while (cur.o.length < 6) {
        const c = L[cur.o.length], r = new RegExp(`^[*✓]?\\s*[(\\[]?(${c}|${c.toLowerCase()})\\s*[).:\\]]\\s*`).exec(rest); if (!r) break; any = true;
        const star = /^[*✓]/.test(rest), nx = L[cur.o.length + 1], body = rest.slice(r[0].length), cut = nx ? body.search(new RegExp(`\\s+[(\\[]?(?:${nx}|${nx.toLowerCase()})\\s*[).\\]]\\s*\\S`)) : -1;
        cur.o.push((cut >= 0 ? body.slice(0, cut) : body).trim()); if (star) cur.raw ||= c; field = 'o'; if (cut < 0) break; rest = body.slice(cut).trim();
      }
      if (any) continue;
    }
    put(s);
  }
  for (const q of out) { setAnswer(q, q.raw || keyed[q.n] || ''); delete q.raw; delete q.n; }
  return out;
}

// ---------- Word: text, superscripts, subscripts, equations and automatic numbering ----------
const mathText = s => s.normalize('NFKC').replace(/\u2061|\u2062/g, '').replace(/([{}$#%&_^\\])/g, (c) => '%{}'.includes(c) ? '\\' + c : c);
function omml(n) {
  const k = (name) => kids(n, name)[0], inner = x => [...(x?.children || [])].map(omml).join(''), prop = (p, c) => all(k(p), c)[0], val = e => e ? [...e.attributes].find(a => a.localName === 'val')?.value : null;
  switch (n.localName) {
    case 'r': return all(n, 't').map(t => mathText(t.textContent)).join('');
    case 'f': return `\\frac{${inner(k('num'))}}{${inner(k('den'))}}`;
    case 'sSup': return `{${inner(k('e'))}}^{${inner(k('sup'))}}`;
    case 'sSub': return `{${inner(k('e'))}}_{${inner(k('sub'))}}`;
    case 'sSubSup': return `{${inner(k('e'))}}_{${inner(k('sub'))}}^{${inner(k('sup'))}}`;
    case 'rad': { const d = inner(k('deg')); return `\\sqrt${d ? `[${d}]` : ''}{${inner(k('e'))}}`; }
    case 'd': { const b = val(prop('dPr', 'begChr')) ?? '(', e = val(prop('dPr', 'endChr')) ?? ')', q = c => c === '' ? '.' : '{}'.includes(c) ? '\\' + c : c; return `\\left${q(b)} ${kids(n, 'e').map(inner).join(', ')} \\right${q(e)}`; }
    case 'nary': { const c = val(prop('naryPr', 'chr')) ?? '∫', name = { '∑': '\\sum', '∏': '\\prod', '∫': '\\int', '∮': '\\oint' }[c] || c, s = inner(k('sub')), p = inner(k('sup')); return `${name} ${s ? `_{${s}}` : ''}${p ? `^{${p}}` : ''} ${inner(k('e'))}`; }
    case 'bar': return `\\bar{${inner(k('e'))}}`;
    case 'acc': { const c = val(prop('accPr', 'chr')) ?? '̂'; return `\\${{ '̇': 'dot', '̈': 'ddot', '⃗': 'vec', '̅': 'bar', '¯': 'bar' }[c] || 'hat'}{${inner(k('e'))}}`; }
    case 'func': { const f = inner(k('fName')).trim(); return `${/^[a-z]+$/i.test(f) ? '\\' + f : f} ${inner(k('e'))}`; }
    case 'rPr': case 'ctrlPr': case 'fPr': case 'radPr': case 'dPr': case 'naryPr': case 'sSupPr': case 'sSubPr': case 'sSubSupPr': case 'barPr': case 'accPr': case 'funcPr': return '';
    default: return inner(n);
  }
}
async function docxText(buf) {
  const z = await unzip(buf), doc = await z.xml('word/document.xml'); if (!doc) throw new Error('This is not a Word .docx file.');
  const num = await z.xml('word/numbering.xml'), W = (n, a) => [...(n?.attributes || [])].find(x => x.localName === a)?.value;
  const abs = Object.fromEntries(all(num, 'abstractNum').map(a => [W(a, 'abstractNumId'), Object.fromEntries(kids(a, 'lvl').map(l => [W(l, 'ilvl'), W(kids(l, 'numFmt')[0], 'val')]))]));
  const nums = Object.fromEntries(all(num, 'num').map(n => [W(n, 'numId'), abs[W(kids(n, 'abstractNumId')[0], 'val')]])), count = {};
  const run = r => { const va = W(all(kids(r, 'rPr')[0], 'vertAlign')[0], 'val'); return script([...r.children].map(c => c.localName === 't' ? c.textContent : c.localName === 'tab' ? '\t' : c.localName === 'br' || c.localName === 'cr' ? '\n' : '').join(''), va); };
  const walk = n => [...n.children].map(c => c.localName === 'r' ? run(c) : c.localName === 'oMath' ? `$${omml(c)}$` : ['oMathPara', 'hyperlink', 'ins', 'smartTag', 'sdt', 'sdtContent'].includes(c.localName) ? walk(c) : '').join('');
  const lines = all(doc, 'p').filter(p => p.namespaceURI.includes('wordprocessingml')).map(p => {
    let t = walk(p); const np = all(kids(p, 'pPr')[0], 'numPr')[0];
    if (np && t.trim()) {
      const id = W(kids(np, 'numId')[0], 'val'), lv = W(kids(np, 'ilvl')[0], 'val') || '0', f = nums[id]?.[lv], c = count[id] ||= {};
      c[lv] = (c[lv] || 0) + 1; for (const k in c) if (+k > +lv) delete c[k];
      if (f === 'decimal') t = `${c[lv]}. ${t}`; else if (f === 'lowerLetter' || f === 'upperLetter') t = `${L[c[lv] - 1] || '?'}) ${t}`;
    }
    return t;
  });
  return { text: lines.join('\n'), pictures: all(doc, 'drawing').length + all(doc, 'pict').length };
}

// ---------- one entry point ----------
export async function parseFile(file) {
  const ext = file.name.split('.').pop().toLowerCase(), notes = [];
  if (ext === 'pdf') throw new Error('A PDF cannot be turned into a clickable test safely: columns, formulas and answer keys get mixed up. Use the Excel template, a Word file, or copy the text and paste it here, then check it. You can still upload the PDF itself under Study PDFs.');
  if (ext === 'xls') throw new Error('This is the old Excel format. Open it in Excel, choose “Save As”, and pick “Excel Workbook (.xlsx)”.');
  if (ext === 'doc') throw new Error('This is the old Word format. Open it in Word, choose “Save As”, and pick “Word Document (.docx)”.');
  let list;
  if (ext === 'xlsx' || ext === 'xlsm') { const { rows, dates } = await xlsxRows(await file.arrayBuffer()); list = rowsToQuestions(rows, dates); }
  else if (ext === 'docx') { const d = await docxText(await file.arrayBuffer()); if (d.pictures) notes.push(`This Word file has ${d.pictures} picture${d.pictures > 1 ? 's' : ''}. Pictures are not copied. Add them with “Add picture” on the question.`); list = pasteQuestions(d.text); }
  else if (ext === 'json') { const j = JSON.parse(await file.text()); list = (j.questions || j).map((q, i) => ({ ...q, x: q.x || '', t: q.t || '', img: q.img || '', at: `Question ${i + 1}`, issues: [] })); }
  else if (['csv', 'tsv', 'txt'].includes(ext)) {
    const b = await file.arrayBuffer(), u = new Uint8Array(b); let t;
    if (u[0] === 0xFF && u[1] === 0xFE) t = new TextDecoder('utf-16le').decode(b); else try { t = new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { t = new TextDecoder('windows-1252').decode(b); notes.push('This file was not saved as UTF-8, so symbols or Odia letters may be wrong. In Excel choose “CSV UTF-8”, or upload the .xlsx file.'); }
    list = ext === 'txt' ? pasteQuestions(t) : rowsToQuestions(csvRows(t));
  } else throw new Error('Use an Excel (.xlsx), Word (.docx), CSV or text file.');
  if (!list.length) throw new Error('No questions were found in this file. Compare it with the template.');
  return { list, notes };
}
export function parsePasted(text) {
  const first = text.trim().split('\n')[0]; if (first.split('\t').length >= 4) return rowsToQuestions(csvRows(text.trim()));
  const l = pasteQuestions(text); if (!l.length) throw new Error('No questions were found. Start each one with a number, like “1. ”, and put each option on its own line.'); return l;
}

// ---------- checks before anything can be published ----------
export function checkQuestion(q, list = []) {
  const bad = [...(q.issues || [])], warn = [], o = q.o.map(x => x.trim());
  if (!q.q.trim()) bad.push('the question is empty'); if (o.length < 2) bad.push('there are fewer than 2 options'); if (o.some(x => !x)) bad.push(`option ${o.map((x, i) => x ? '' : L[i]).filter(Boolean).join(', ')} is empty`);
  if (new Set(o.filter(Boolean)).size < o.filter(Boolean).length) bad.push('two options are the same');
  if (!(q.a >= 0 && q.a < o.length) && !(q.issues || []).some(x => x.startsWith('answer'))) bad.push('no right answer is marked');
  for (const [n, t] of [['question', q.q], ['explanation', q.x || ''], ...o.map((x, i) => ['option ' + L[i], x])]) formulaProblems(t).forEach(p => bad.push(`${n} ${p}`));
  if (list.some(p => p !== q && p.q.trim() && p.q.trim().toLowerCase() === q.q.trim().toLowerCase() && (p.img || '') === (q.img || ''))) warn.push('the same question appears twice');
  o.forEach((x, i) => { if (/^\d{1,2}[- ](jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)([- ]\d{2,4})?$/i.test(x)) warn.push(`option ${L[i]} reads “${x}”. Excel may have changed a fraction like 1/2 into a date`); });
  if (!(q.x || '').trim()) warn.push('there is no explanation'); if (/\uFFFD|â€|Ã./.test(q.q + o.join(''))) warn.push('some letters look damaged');
  return { bad, warn };
}

// ---------- writes a real Excel file (used for the template and for downloads) ----------
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 8; k--;) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
function zip(files) {
  const enc = new TextEncoder(), parts = [], dir = []; let at = 0;
  for (const [name, text] of files) {
    const n = enc.encode(name), d = enc.encode(text); let c = ~0; for (const b of d) c = crcT[(c ^ b) & 255] ^ c >>> 8; c = ~c >>> 0;
    const h = (sig, extra) => { const a = new DataView(new ArrayBuffer(sig === 0x04034b50 ? 30 : 46)); let o = 0; const w2 = v => { a.setUint16(o, v, true); o += 2; }, w4 = v => { a.setUint32(o, v, true); o += 4; }; w4(sig); if (extra) w2(20); w2(20); w2(0x800); w2(0); w2(0); w2(0x5A21); w4(c); w4(d.length); w4(d.length); w2(n.length); w2(0); if (extra) { w2(0); w2(0); w2(0); w4(0); w4(at); } return new Uint8Array(a.buffer); };
    dir.push(h(0x02014b50, true), n); const l = h(0x04034b50); parts.push(l, n, d); at += l.length + n.length + d.length;
  }
  const size = dir.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  return [...parts, ...dir, new Uint8Array(e.buffer)];
}
export const HEAD = ['Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Answer', 'Explanation', 'Topic', 'Image'];
export const EXAMPLES = [
  ['EXAMPLE, delete this row. A steel rod carries an axial load $P$ on area $A$. The stress is', '$\\frac{P}{A}$', '$\\frac{A}{P}$', '$PA$', '$\\frac{P}{A^2}$', 'A', 'Stress is force divided by area: $\\sigma = \\frac{P}{A}$', 'Simple stress and strain', ''],
  ['EXAMPLE, delete this row. The capital of Odisha is', 'Cuttack', 'Puri', 'Bhubaneswar', 'Sambalpur', 'C', 'Bhubaneswar is the capital of Odisha.', 'Odisha GK', '']
];
export function toRows(qs) {
  const n = Math.max(4, ...qs.map(q => q.o.length)), cols = [...L.slice(0, n)];
  return [[HEAD[0], ...cols.map(c => 'Option ' + c), ...HEAD.slice(5)], ...qs.map(q => [q.q, ...cols.map((_, i) => q.o[i] || ''), L[q.a] || '', q.x || '', q.t || '', /^data:/.test(q.img) ? q.img : (q.img || '').split('/').pop()])];
}
export function makeXlsx(rows, help = []) {
  const X = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), col = i => String.fromCharCode(65 + i);
  const wide = rows[0].map(h => ({ Question: 60, Explanation: 60, Answer: 10 }[h] || 24)), ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const sheet = (r, w, extra = '') => `${H}<worksheet ${ns}><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${w.map((x, i) => `<col min="${i + 1}" max="${i + 1}" width="${x}" style="1" customWidth="1"/>`).join('')}</cols><sheetData>${r.map((c, y) => `<row r="${y + 1}">${c.map((v, x) => `<c r="${col(x)}${y + 1}" s="${y ? 1 : 2}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData>${extra}</worksheet>`;
  const two = help.length;
  return new Blob(zip([
    ['[Content_Types].xml', `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>${two ? '<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' : ''}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ['_rels/.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${H}<workbook ${ns} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Questions" sheetId="1" r:id="rId1"/>${two ? '<sheet name="How to fill" sheetId="2" r:id="rId3"/>' : ''}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${two ? '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>' : ''}</Relationships>`],
    ['xl/styles.xml', `${H}<styleSheet ${ns}><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2338C4"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="49" fontId="1" fillId="2" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1"/></cellXfs></styleSheet>`],
    ['xl/worksheets/sheet1.xml', sheet(rows, wide)], ...(two ? [['xl/worksheets/sheet2.xml', sheet(help, [30, 100])]] : [])
  ]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
export const HELP = [['Column', 'What to write'], ['Question', 'The question text. Press Alt + Enter for a new line inside a cell.'], ['Option A to Option D', 'Two to four options. Add columns “Option E” and “Option F” if you need them.'], ['Answer', 'One letter: A, B, C or D.'], ['Explanation', 'Shown after the test. You can leave it empty, but candidates learn more with it.'], ['Topic', 'Used for the topic-wise score, for example Torsion.'], ['Image', 'File name of a picture, for example fig1.png. Choose the pictures together with this file when you upload.'], ['Formulas', 'Put a formula between two $ signs. Fraction: $\\frac{P}{A}$   Power: $d^2$ or $10^{-6}$   Subscript: $T_1$ or $\\sigma_{max}$   Root: $\\sqrt{2gh}$'], ['Symbols', '$\\sigma \\tau \\mu \\pi \\eta \\gamma \\theta \\omega \\Delta \\times \\le \\ge \\int \\sum$'], ['Excel’s own superscript', 'Superscript and subscript made with Excel’s Format Cells are kept too.'], ['Cells are set as Text', 'This stops Excel from changing 1/2 into a date or 25% into 0.25. Keep it that way.']];
