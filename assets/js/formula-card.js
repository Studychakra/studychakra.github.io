// One way to show a formula everywhere: a coloured card for its subject, the formula, and the meaning and unit of every symbol.
// A formula is { id, t: name, g: subject, f: formula, n: note, s: [[symbol, meaning, unit], …] }.
import { esc, rich, markBtn } from './core.js';

// Each subject keeps its colour on every page. The colours themselves are in site.css.
const TONE = {
  'Strength of Materials': 'blue', Thermodynamics: 'red', 'Fluid Mechanics': 'teal', 'Theory of Machines': 'plum', 'Machine Design': 'violet', 'Heat Transfer': 'rust',
  'Refrigeration and Air Conditioning': 'sky', 'IC Engines': 'slate', 'Hydraulic Machines': 'olive', Manufacturing: 'leaf', 'Industrial Engineering': 'ochre',
  'Engineering Mechanics': 'rose', 'Engineering Materials': 'brown', 'Power Plant Engineering': 'red', Metrology: 'sky', 'Measurement and Drawing': 'olive', 'Mechatronics and Robotics': 'slate'
};
const MORE = ['blue', 'rust', 'leaf', 'plum', 'teal', 'violet', 'ochre', 'rose'];
export const toneOf = g => TONE[g] || MORE[[...String(g)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) % MORE.length];

const word = s => /^\\(?:text|mathrm)\{([^{}]*)\}$/.exec(s);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
// The list under a formula: σ = stress, N/mm²
export const meanings = s => s?.length ? `<table class="terms"><caption class="sr">Meaning of the symbols</caption><tbody>${s.map(([a, b, u]) => `<tr><th scope="row"${word(a)?.[1].length > 9 ? ' class="long"' : ''}>${word(a) ? esc(word(a)[1]) : rich(`$${a}$`)}</th><td>${rich(b)}</td><td>${esc(u?.length < 11 ? u.replace(/ /g, '\u00a0') : u || '')}</td></tr>`).join('')}</tbody></table>` : '';
// A long formula moves to a new line between its parts, then before "=", then before a plus or minus, never inside a fraction or a bracket
function pieces(f) {
  const parts = [[['']]], last = a => a[a.length - 1]; let d = 0;
  for (const k of f.match(/\\[A-Za-z]+ ?|\\.|[^\\]/gs) || []) {
    const c = k.trim(), side = last(last(parts)), now = last(side).trim();
    if (['\\left', '{', '(', '['].includes(c)) d++; else if (['\\right', '}', ')', ']'].includes(c)) d--;
    if (!d && c === '\\quad') { side[side.length - 1] = now.replace(/[,;\s]+$/, ''); parts.push([['']]); continue; }
    if (!d && now && ['=', '≤', '≥', '\\le', '\\ge'].includes(c)) last(parts).push(['']);
    else if (!d && /[^=≤≥\s]/.test(now) && ['+', '±', '−', '-', '\\pm'].includes(c)) side.push('');
    const s = last(last(parts)); s[s.length - 1] += k;
  }
  const box = l => l.length > 1 ? `<span class="side">${l.join('')}</span>` : l.join('');
  return parts.map(p => `<span class="part">${p.map(s => box(s.filter(x => x.trim()).map(x => rich(`$${x.trim()}$`)))).join('')}</span>`).join(' ');
}
// Some entries are rules in words. "Point: vacancy; line: dislocation" becomes a small table, the rest a plain sentence.
function main(f) {
  const t = [...f.matchAll(/\\text\{([^{}]*)\}/g)].map(m => m[1]);
  if (!t.length || f.replace(/\\text\{[^{}]*\}|\\quad|[,;\s]/g, '')) return `<div class="fbig">${pieces(f)}</div>`;
  const pairs = t.map(x => /^([^:]*[^:\s]): (.+)$/.exec(x));
  if (t.length > 1 && pairs.every(Boolean)) return `<div class="fbig words"><table class="terms"><tbody>${pairs.map(p => `<tr><th scope="row">${esc(cap(p[1]))}</th><td>${esc(p[2])}</td></tr>`).join('')}</tbody></table></div>`;
  return `<div class="fbig words"><p>${esc(t.join(f.includes(';') ? '; ' : ', '))}</p></div>`;
}
export const inside = f => `${main(f.f)}${meanings(f.s)}${f.n ? `<p class="fnote">${rich(f.n)}</p>` : ''}`;
export const formulaCard = (f, subject = '') => `<article class="fcard" data-tone="${toneOf(f.g)}"><header><h3>${esc(f.t)}${subject ? `<small>${esc(f.g)}</small>` : ''}</h3>${markBtn('f', f.id, f.t)}</header>${inside(f)}</article>`;
// Words of a formula for the search
export const formulaWords = f => `${f.t} ${f.g} ${f.n || ''} ${(f.s || []).map(r => r[1]).join(' ')}`;
// For the Owner desk: one symbol in each line, "\sigma = stress [N/mm²]"
export const termsToText = s => (s || []).map(([a, b, u]) => `${a} = ${b}${u ? ` [${u}]` : ''}`).join('\n');
export const textToTerms = t => String(t || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => { const m = /^(.+?)\s*=\s*(.*?)(?:\s*\[([^\][]*)\])?$/.exec(l); return m ? [m[1].replace(/\$/g, '').trim(), m[2].trim(), ...(m[3]?.trim() ? [m[3].trim()] : [])] : ['', l]; });
