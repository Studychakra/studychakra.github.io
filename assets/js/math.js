// Small formula renderer: turns a LaTeX-like subset into HTML with real
// subscripts, superscripts, stacked fractions, roots and stretchy brackets.
// No external library, so it is fast and works offline.

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const GREEK = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', iota: 'ι', kappa: 'κ',
  lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω'
};
const GREEK_UP = { Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω' };
const OPS = {
  times: '×', div: '÷', pm: '±', mp: '∓', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', equiv: '≡', propto: '∝',
  to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', implies: '⇒', cdot: '·', sim: '∼', ll: '≪', gg: '≫', parallel: '∥', perp: '⊥'
};
const SYMS = {
  infty: '∞', partial: '∂', nabla: '∇', degree: '°', circ: '°', angle: '∠', dots: '…', ldots: '…', cdots: '⋯', prime: '′', hbar: 'ħ', ell: 'ℓ',
  therefore: '∴', because: '∵', percent: '%', rupee: '₹', triangle: '△', checkmark: '✓'
};
const BIG = { sum: '∑', prod: '∏', int: '∫', oint: '∮' };
const FUNCS = ['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'cosec', 'log', 'ln', 'exp', 'max', 'min', 'lim', 'sinh', 'cosh', 'tanh', 'arcsin', 'arccos', 'arctan', 'det', 'mod'];
const ACC = { bar: 'm-bar', overline: 'm-bar', dot: 'm-dot', ddot: 'm-ddot', vec: 'm-vec', hat: 'm-hat' };
const ACC_TXT = { bar: ' bar', overline: ' bar', dot: ' dot', ddot: ' double dot', vec: ' vector', hat: ' hat' };
const CLOSE = { '(': ')', '[': ']', '{': '}', '|': '|' };

function tokenize(s) {
  const out = [];
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (c === '\\') {
      const m = /^\\([A-Za-z]+)\s?/.exec(s.slice(i));
      if (m) { out.push({ t: 'cmd', v: m[1] }); i += m[0].length; continue; }
      out.push({ t: 'esc', v: s[i + 1] || '' }); i += 2; continue;
    }
    if (/\s/.test(c)) { out.push({ t: 'sp', v: ' ' }); i++; continue; }
    if (/[0-9]/.test(c)) { const m = /^[0-9]+(?:[.,][0-9]+)*/.exec(s.slice(i)); out.push({ t: 'num', v: m[0] }); i += m[0].length; continue; }
    const ch = String.fromCodePoint(s.codePointAt(i));
    out.push({ t: 'ch', v: ch }); i += ch.length;
  }
  return out;
}

const paren = d => {
  const p = {
    '(': 'M8.5 1C1 22 1 78 8.5 99', ')': 'M1.5 1C9 22 9 78 1.5 99', '[': 'M8 1H3V99H8', ']': 'M2 1H7V99H2', '|': 'M5 1V99',
    '{': 'M8 1C4 1 5 12 5 30S5 49 2 50C5 51 5 52 5 70S4 99 8 99', '}': 'M2 1C6 1 5 12 5 30S5 49 8 50C5 51 5 52 5 70S6 99 2 99'
  }[d];
  return p ? `<span class="m-paren"><svg viewBox="0 0 10 100" preserveAspectRatio="none"><path d="${p}" vector-effect="non-scaling-stroke"/></svg></span>` : '';
};

class Parser {
  constructor(src) { this.k = tokenize(src); this.i = 0; }
  peek() { return this.k[this.i]; }
  skipSp() { while (this.peek()?.t === 'sp') this.i++; }
  isCh(v) { const p = this.peek(); return p && p.t === 'ch' && p.v === v; }

  // Raw text between braces (for \text and \mathrm)
  rawGroup() {
    this.skipSp();
    if (!this.isCh('{')) { const p = this.k[this.i++]; return p ? p.v : ''; }
    this.i++; let depth = 1, s = '';
    while (this.i < this.k.length) {
      const p = this.k[this.i++];
      if (p.t === 'ch' && p.v === '{') depth++;
      if (p.t === 'ch' && p.v === '}' && --depth === 0) break;
      s += p.t === 'cmd' ? (GREEK[p.v] || GREEK_UP[p.v] || OPS[p.v] || SYMS[p.v] || p.v) : p.v;
    }
    return s;
  }
  // One argument: a {group} or a single item
  arg() {
    this.skipSp();
    if (this.isCh('{')) { this.i++; const r = this.seq(p => p.t === 'ch' && p.v === '}'); this.i++; return r; }
    return this.atom() || { h: '', s: '', tall: false };
  }
  seq(stop) {
    let h = '', s = '', tall = false;
    while (this.i < this.k.length) {
      const p = this.peek();
      if (stop && stop(p)) break;
      if (p.t === 'sp') { this.i++; continue; }
      const before = this.i;
      const a = this.scripted();
      if (this.i === before) this.i++;
      if (a) { h += a.h; s += a.s; tall = tall || a.tall; }
    }
    return { h, s, tall };
  }
  scripted() {
    let a = this.atom();
    if (!a && (this.isCh('^') || this.isCh('_'))) a = { h: '', s: '', tall: false };   // a power with nothing before it, as in mm$^2$
    if (!a) return a;
    // {a}/{b} is accepted as an easy way to type a stacked fraction
    if (a.group && this.isCh('/') && this.k[this.i + 1]?.v === '{') { this.i++; a = this.frac(a, this.arg()); }
    let sub, sup;
    for (;;) {
      this.skipSp();
      if (!sub && this.isCh('_')) { this.i++; sub = this.arg(); }
      else if (!sup && this.isCh('^')) { this.i++; sup = this.arg(); }
      else if (this.isCh("'")) { this.i++; a = { ...a, h: a.h + '<span class="m-ord">′</span>', s: a.s + ' prime' }; }
      else break;
    }
    if (!sub && !sup) return a;
    if (sup?.h === '<span class="m-op">×</span>') { sup = { h: '<span class="m-ord">*</span>', s: '' }; a = { ...a, s: a.s + ' star' }; }   // h^* is "h star", not a multiplication
    const supTxt = !sup?.s ? '' : sup ? (sup.s === '2' ? ' squared' : sup.s === '3' ? ' cubed' : sup.s === '°' ? ' degrees' : ` to the power ${sup.s}`) : '';
    const s = a.s + (sub ? ` ${sub.s}` : '') + supTxt;
    if (a.big) {
      return { h: `<span class="m-lim">${sup ? `<span class="m-lt">${sup.h}</span>` : ''}${a.h}${sub ? `<span class="m-lb">${sub.h}</span>` : ''}</span>`, s: s + ' ', tall: true };
    }
    if (sup && sup.s === '°' && !sub) return { h: a.h + '<span class="m-ord">°</span>', s, tall: a.tall };
    const cls = a.tall ? ' m-high' : '';
    if (sub && sup) return { h: `${a.h}<span class="m-ss${cls}"><span>${sup.h}</span><span>${sub.h}</span></span>`, s, tall: a.tall };
    if (sup) return { h: `${a.h}<sup class="m-sup${cls}">${sup.h}</sup>`, s, tall: a.tall };
    return { h: `${a.h}<sub class="m-sub${cls}">${sub.h}</sub>`, s, tall: a.tall };
  }
  frac(n, d) {
    const wrap = x => /[\s+\-−×]/.test(x.trim()) || x.trim().length > 3 ? `(${x.trim()})` : x.trim();
    return { h: `<span class="m-frac"><span class="m-num">${n.h}</span><span class="m-den">${d.h}</span></span>`, s: ` ${wrap(n.s)} / ${wrap(d.s)} `, tall: true };
  }
  fence(open, close, inner) {
    if (!inner.tall) {
      const f = c => c ? `<span class="m-ord">${esc(c)}</span>` : '';
      return { h: f(open) + inner.h + f(close), s: `${open}${inner.s}${close}`, tall: false };
    }
    return { h: `<span class="m-fence">${paren(open)}<span class="m-in">${inner.h}</span>${paren(close)}</span>`, s: `${open}${inner.s}${close}`, tall: true };
  }
  atom() {
    const p = this.k[this.i];
    if (!p) return null;
    if (p.t === 'ch') {
      const v = p.v;
      if (v === '{') { this.i++; const r = this.seq(q => q.t === 'ch' && q.v === '}'); this.i++; return { ...r, group: true }; }
      if (v === '}' || v === '^' || v === '_') return null;
      if (v === '(' || v === '[') {
        this.i++; const c = CLOSE[v];
        const r = this.seq(q => q.t === 'ch' && (q.v === c || q.v === '}'));
        if (this.isCh(c)) { this.i++; return this.fence(v, c, r); }
        return { h: `<span class="m-ord">${v}</span>` + r.h, s: v + r.s, tall: r.tall };
      }
      this.i++;
      if (/[A-Za-zα-ω]/.test(v)) return { h: `<i>${esc(v)}</i>`, s: v };
      if (v === '-' || v === '−') return { h: '<span class="m-op">−</span>', s: ' minus ' };
      if (v === '*') return { h: '<span class="m-op">×</span>', s: ' × ' };
      if ('=+<>≤≥≈≠±×÷∝→·∼≡'.includes(v)) return { h: `<span class="m-op">${esc(v)}</span>`, s: ` ${v} ` };
      if (v === ',') return { h: '<span class="m-ord">,</span> ', s: ', ' };
      return { h: `<span class="m-ord">${esc(v)}</span>`, s: v };
    }
    if (p.t === 'num') { this.i++; return { h: `<span class="m-ord">${esc(p.v)}</span>`, s: p.v }; }
    if (p.t === 'esc') {
      this.i++;
      if (',:; '.includes(p.v)) return { h: '<span class="m-sp"></span>', s: ' ' };
      if (p.v === '!') return { h: '', s: '' };
      return { h: `<span class="m-ord">${esc(p.v)}</span>`, s: p.v };
    }
    if (p.t !== 'cmd') return null;
    this.i++;
    const c = p.v;
    if (GREEK[c]) return { h: `<i>${GREEK[c]}</i>`, s: ` ${c.replace('var', '')} ` };
    if (GREEK_UP[c]) return { h: `<span class="m-ord">${GREEK_UP[c]}</span>`, s: ` ${c} ` };
    if (OPS[c]) return { h: `<span class="m-op">${OPS[c]}</span>`, s: ` ${OPS[c]} ` };
    if (SYMS[c]) return { h: `<span class="m-ord">${SYMS[c]}</span>`, s: SYMS[c] };
    if (BIG[c]) return { h: `<span class="m-big">${BIG[c]}</span>`, s: ` ${c === 'int' ? 'integral' : c} `, big: true };
    if (FUNCS.includes(c)) return { h: `<span class="m-fn">${c}</span>`, s: ` ${c} ` };
    if (c === 'frac' || c === 'dfrac' || c === 'tfrac') { const n = this.arg(); return this.frac(n, this.arg()); }
    if (c === 'sqrt') {
      let idx = null;
      this.skipSp();
      if (this.isCh('[')) { this.i++; idx = this.seq(q => q.t === 'ch' && q.v === ']'); this.i++; }
      const r = this.arg();
      return {
        h: `<span class="m-root">${idx ? `<span class="m-idx">${idx.h}</span>` : ''}<span class="m-rad"><svg viewBox="0 0 12 100" preserveAspectRatio="none"><path d="M0 62L3 56L6.5 98L12 1" vector-effect="non-scaling-stroke"/></svg></span><span class="m-in">${r.h}</span></span>`,
        s: ` ${idx ? idx.s + 'th root' : 'square root'} of (${r.s.trim()}) `, tall: true
      };
    }
    if (c === 'text' || c === 'mathrm' || c === 'operatorname' || c === 'textbf' || c === 'mathbf') {
      const r = this.rawGroup();
      return { h: `<span class="m-txt">${c.endsWith('bf') ? `<b>${esc(r)}</b>` : esc(r)}</span>`, s: r };
    }
    if (ACC[c]) { const r = this.arg(); return { h: `<span class="${ACC[c]}">${r.h}</span>`, s: r.s + ACC_TXT[c] }; }
    if (c === 'quad' || c === 'qquad') return { h: '<span class="m-quad"> </span>', s: ' ' };
    if (c === 'left') {
      this.skipSp();
      const o = this.k[this.i++]?.v ?? '';
      const r = this.seq(q => q.t === 'cmd' && q.v === 'right');
      this.i++; this.skipSp();
      const cl = this.k[this.i++]?.v ?? '';
      const f = this.fence(o === '.' ? '' : o, cl === '.' ? '' : cl, r);
      return f;
    }
    if (c === 'right') return null;
    // Unknown command: show it as typed so the owner can spot the mistake
    return { h: `<span class="m-bad">\\${esc(c)}</span>`, s: c, bad: true };
  }
}

export function math(tex, block = false) {
  const p = new Parser(String(tex));
  let h = '', s = '';
  while (p.i < p.k.length) {
    const r = p.seq();
    h += r.h; s += r.s;
    if (p.i < p.k.length) p.i++;
  }
  return `<span class="math${block ? ' math-block' : ''}" role="math" aria-label="${esc(s.replace(/\s+/g, ' ').trim())}"><span aria-hidden="true" class="m-row">${h}</span></span>`;
}

// ![width](picture) puts a small picture inside a line, for papers that print a formula as a picture
const PIC = /!\[(\d{1,3})\]\((data:image\/(?:png|webp|svg\+xml);base64,[A-Za-z0-9+/=]+|content\/img\/[\w./-]+)\)/g;
// Text with $formula$, $$centred formula$$, **bold**, [u]underlined[/u] and line breaks. Everything else is escaped.
function inline(text) {
  const parts = text.replace(/\\\$/g, '\uE000').split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);
  return parts.map((p, i) => {
    if (i % 2) return p.startsWith('$$') ? math(p.slice(2, -2), true) : math(p.slice(1, -1));
    return esc(p).replace(PIC, (_, w, src) => `<img class="inl" src="${src}" width="${w}" alt="Part of the question, shown as a picture">`).replace(/\[u\]([\s\S]+?)\[\/u\]/g, '<u>$1</u>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  }).join('').replace(/\uE000/g, '$');
}
// Two or more lines like |12|15|18| make a small table. A cell in **bold** is a heading.
// A wide table with a heading at the left is cut into pieces: they stand side by side on a computer and below each other on a phone.
const TABLE = /\n*((?:^\|[^\n]+\|(?:\n|$)){2,})\n*/gm, HEAD = /^\*\*[^*]+\*\*$/, PIECE = 5;
const cell = c => HEAD.test(c) ? `<th>${inline(c.slice(2, -2))}</th>` : `<td>${inline(c)}</td>`;
function table(t) {
  const rows = t.trim().split('\n').map(r => r.slice(1, -1).split('|')), n = rows[0].length - 1, cut = n > PIECE + 1 && rows.every(r => r.length === n + 1 && HEAD.test(r[0]));
  const pieces = cut ? Array.from({ length: Math.ceil(n / PIECE) }, (_, i) => rows.map(r => [r[0], ...r.slice(1 + i * PIECE, 1 + (i + 1) * PIECE)])) : [rows];
  return `<span class="qtab${cut ? ' cut' : ''}">${pieces.map(p => `<table>${p.map(r => `<tr>${r.map(cell).join('')}</tr>`).join('')}</table>`).join('')}</span>`;
}
export const rich = text => String(text ?? '').replace(/\r\n?/g, '\n').split(TABLE).map((p, i) => i % 2 ? table(p) : inline(p)).join('');

// Plain text version, for search, sharing and lists
export function plain(text) {
  return String(text ?? '').replace(TABLE, (_, t) => ` ${t.trim().split('\n').map(r => r.slice(1, -1).split('|').join(', ')).join('; ')} `).replace(PIC, ' (picture) ').replace(/\[\/?u\]/g, '').replace(/\\\$/g, '\uE000').replace(/\$\$?([^$]+?)\$\$?/g, (_, t) => {
    const m = /aria-label="([^"]*)"/.exec(math(t));
    return m ? m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'") : t;
  }).replace(/\*\*/g, '').replace(/\uE000/g, '$').replace(/\s+/g, ' ').trim();
}

// Problems an owner should fix before publishing (unknown commands, odd number of $ signs)
export function formulaProblems(text) {
  const t = String(text ?? '').replace(PIC, '').replace(/\\\$/g, '');
  const out = [];
  if ((t.match(/\$/g) || []).length % 2) out.push('has a $ sign without its partner');
  else for (const m of t.replace(/\$\$/g, '$').split('$').filter((_, i) => i % 2)) {
    let d = 0, low = 0; for (const c of m.replace(/\\[{}]/g, '')) { d += c === '{' ? 1 : c === '}' ? -1 : 0; low = Math.min(low, d); }
    if (d || low) { out.push('has a formula with a { or } missing'); break; }
    if ((m.match(/\\left(?![a-z])/g) || []).length !== (m.match(/\\right(?![a-z])/g) || []).length) { out.push('has a formula with \\left or \\right missing'); break; }
  }
  const bad = [...rich(t).matchAll(/class="m-bad">(\\[A-Za-z]+)/g)].map(m => m[1]);
  if (bad.length) out.push(`uses an unknown formula command: ${[...new Set(bad)].join(', ')}`);
  return out;
}
