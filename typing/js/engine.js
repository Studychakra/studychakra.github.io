// Compares what was typed with the passage and marks it the way each exam does.
// Nothing here touches the page, so tools/typing-test.mjs can check every rule.

// Phones and Word change straight quotes and hyphens by themselves. That is not the typist's mistake.
export const clean = s => s.replace(/[\u2018\u2019\u201B]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').replace(/\u00A0/g, ' ').replace(/\r\n?/g, '\n');

const strip = w => w.replace(/[^\p{L}\p{N}]/gu, '');
export function split(text) {
  const out = []; let at = 0;
  for (const m of clean(text).matchAll(/\S+/g)) {
    const gap = clean(text).slice(at, m.index), prev = out.at(-1), core = strip(m[0]);
    out.push({
      w: m[0], core, low: core.toLowerCase(), at: m.index,
      para: !!prev && gap.includes('\n'),
      // Two spaces after a full stop is a normal typing habit. Anywhere else it is a spacing mistake.
      wide: !!prev && !gap.includes('\n') && gap.length > 1 && !/[.?!]["')]*$/.test(prev.w)
    });
    at = m.index + m[0].length;
  }
  return out;
}

// An extra word costs more than a wrong one, so that a wrong last word is not taken for an extra word.
const OK = 0, HALF = 4, NEAR = 7, SUB = 9, OMIT = 8, ADD = 11, JOIN = 6;
function pair(a, b) {
  if (a.w === b.w) return OK;
  if (a.low === b.low && a.low) return HALF;
  const x = a.low, y = b.low, n = Math.max(x.length, y.length);
  if (Math.abs(x.length - y.length) > 2) return SUB;
  let p = 0, s = 0; const k = Math.min(x.length, y.length);
  while (p < k && x[p] === y[p]) p++;
  while (s < k - p && x[x.length - 1 - s] === y[y.length - 1 - s]) s++;
  return (p + s) * 2 >= n ? NEAR : SUB;
}
const halfWhy = (a, b) => a.core !== b.core ? 'capital' : 'punctuation';

// Finds the cheapest way to turn the passage into the typed text. The untyped end of the passage is free ("rest").
export function align(M, T, { freeStart = false } = {}) {
  const m = M.length, n = T.length, W = n + 1, cost = new Int32Array((m + 1) * W), mv = new Uint8Array((m + 1) * W);
  for (let j = 1; j <= n; j++) { cost[j] = j * ADD; mv[j] = 3; }
  for (let i = 1; i <= m; i++) {
    cost[i * W] = freeStart ? 0 : i * OMIT; mv[i * W] = 2;
    const a = M[i - 1], a0 = M[i - 2];
    for (let j = 1; j <= n; j++) {
      const b = T[j - 1], b0 = T[j - 2], c = i * W + j;
      let best = cost[c - W - 1] + pair(a, b), k = 1, v;
      if ((v = cost[c - W] + OMIT) < best) { best = v; k = 2; }
      if ((v = cost[c - 1] + ADD) < best) { best = v; k = 3; }
      if (a0 && b.low.length === a0.low.length + a.low.length && a0.low + a.low === b.low && (v = cost[c - 2 * W - 1] + JOIN) < best) { best = v; k = 4; }
      if (b0 && a.low.length === b0.low.length + b.low.length && b0.low + b.low === a.low && (v = cost[c - W - 2] + JOIN) < best) { best = v; k = 5; }
      if (a0 && b0 && a.low === b0.low && a0.low === b.low && a.low !== a0.low && (v = cost[c - 2 * W - 2] + JOIN) < best) { best = v; k = 6; }
      cost[c] = best; mv[c] = k;
    }
  }
  let end = 0; for (let i = 1; i <= m; i++) if (cost[i * W + n] < cost[end * W + n]) end = i;
  const ops = []; let i = end, j = n;
  while (j > 0 || (i > 0 && !freeStart)) {
    const k = i === 0 ? 3 : j === 0 ? 2 : mv[i * W + j];
    if (k === 1) { const c = pair(M[i - 1], T[j - 1]); ops.push(c === OK ? { t: 'ok', m: i - 1, y: j - 1 } : c === HALF ? { t: 'half', m: i - 1, y: j - 1, why: halfWhy(M[i - 1], T[j - 1]) } : { t: 'sub', m: i - 1, y: j - 1, near: c === NEAR }); i--; j--; }
    else if (k === 2) { ops.push({ t: 'omit', m: i - 1 }); i--; }
    else if (k === 3) { ops.push({ t: 'add', y: j - 1 }); j--; }
    else if (k === 4) { ops.push({ t: 'join', m: i - 2, y: j - 1 }); i -= 2; j--; }
    else if (k === 5) { ops.push({ t: 'cut', m: i - 1, y: j - 2 }); i--; j -= 2; }
    else { ops.push({ t: 'swap', m: i - 2, y: j - 2 }); i -= 2; j -= 2; }
  }
  return { ops: ops.reverse(), end };
}

// Where the typist is now, for the marker in the passage. Looks only near the last known place, so it is quick on a phone.
export function place(M, T, last) {
  if (!T.length) return 0;
  const from = Math.max(0, last - 14), part = M.slice(from, last + 30), tail = T.slice(-8);
  const near = align(part, tail, { freeStart: from > 0 || T.length > 8 });
  if (tail.length < 8 || near.ops.filter(o => o.t === 'ok').length > 2) return from + near.end;
  return align(M, T).end;   // lost the thread, so look through the whole passage
}

// Which letters were missed inside wrong words, for the drills
function letters(a, b, keys) {
  const m = a.length, n = b.length, D = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) D[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  for (let i = m, j = n; i > 0;) {
    const k = keys[a[i - 1]] ||= [0, 0]; k[0]++;
    if (j > 0 && D[i][j] === D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { if (a[i - 1] !== b[j - 1]) k[1]++; i--; j--; }
    else if (j > 0 && D[i][j] === D[i][j - 1] + 1) { k[0]--; j--; }
    else { k[1]++; i--; }
  }
}

const r1 = n => Math.round(n * 10) / 10, r2 = n => Math.round(n * 100) / 100;

// text: the passage. typed: what was typed. secs: time used. exam: one entry of exams.js. cat: chosen category, if the exam has them.
export function mark({ text, typed, secs, exam, cat }) {
  const P = split(text), T = split(typed), L = P.length;
  let M = P; if (exam.loop) { M = [...P]; while (M.length < T.length + L) M.push(...P.map((w, i) => i ? w : { ...w, para: true })); }
  const { ops, end } = align(M, T), n = { ok: 0, half: 0, sub: 0, omit: 0, add: 0, join: 0, cut: 0, swap: 0 }, why = { capital: 0, punctuation: 0, spacing: 0, order: 0, paragraph: 0 }, keys = {};
  for (const o of ops) {
    n[o.t]++;
    if (o.t === 'half') why[o.why]++;
    if (o.t === 'join' || o.t === 'cut') why.spacing++;
    if (o.t === 'swap') why.order++;
    if (o.m != null && o.y != null && o.m > 0 && o.y > 0 && M[o.m].para !== T[o.y].para) { o.para = true; if (!(exam.loop && o.m % L === 0)) why.paragraph++; }
    if (o.t === 'ok' || o.t === 'half') for (const c of M[o.m].w) (keys[c] ||= [0, 0])[0]++;
    if (o.t === 'half' && o.why === 'capital') { const a = M[o.m].core, b = T[o.y].core; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) keys[a[i]][1]++; }
    if (o.near) letters(   // a completely different word says nothing about single keys
      M[o.m].w, T[o.y].w, keys);
  }
  for (const w of T) if (w.wide) why.spacing++;
  const typedChars = clean(typed).trim().length, mins = Math.max(secs, 1) / 60;
  const full = n.sub + n.omit + n.add, half = why.capital + why.punctuation + why.spacing + why.order + why.paragraph;
  const r = {
    len: L, typed: T.length, chars: typedChars, secs, correct: n.ok, full, half, mistakes: full + half / 2,
    sub: n.sub, omit: n.omit, add: n.add, why, keys, ops, end, rest: Math.max(0, L - end),
    // Words that belong to the passage. Extra words do not count, and two words typed as one count once.
    from: T.length - n.add - n.cut, finished: end >= L,
    wpm: r1((exam.keys ? typedChars / 5 : T.length) / mins), acc: T.length ? r1(n.ok / T.length * 100) : 0
  };
  return Object.assign(r, RULES[exam.rule](r, exam, cat));
}

export const RULES = {
  // OSSC advertisement 4718, clause 5(B): 400 words or out, 1 mark for every 8 correct words, 20 marks to qualify
  ossc(r, e) {
    const marks = Math.min(e.max, Math.floor(r.correct / e.per)), short = Math.max(0, e.words - r.from);
    return { marks, short, pass: !short && marks >= e.min };
  },
  // The whole passage in the given time. The rules of this post do not say how mistakes are counted.
  finish(r) { return { short: Math.max(0, r.len - r.from), pass: r.from >= r.len }; },
  // RRB: 5% of the words typed is forgiven, every other mistake takes away 10 words
  rrb(r, e) {
    const forgiven = r.typed * .05, left = Math.max(0, r.mistakes - forgiven), net = r2(Math.max(0, r.typed - 10 * left) / e.mins);
    return { forgiven: r2(forgiven), left: r2(left), net, pass: r.finished && r.typed >= e.words && net >= e.wpm };
  },
  // SSC: mistakes as a percentage of the passage. Words that were never typed are left-out words, so they are mistakes too.
  ssc(r, e, cat) {
    const limit = (e.cats.find(c => c.id === cat) || e.cats[0]).limit, total = r.mistakes + r.rest, pct = r2(total / r.len * 100);
    return { total, pct, limit, pass: pct <= limit };
  },
  // Your own test: each mistake takes away one word. Stopping before the end of both the time and the passage proves nothing.
  net(r, e) { const net = r1(Math.max(0, r.typed - r.mistakes) / (Math.max(r.secs, 1) / 60)); const early = !r.finished && r.secs < e.mins * 60 - 1; return { net, early, pass: !early && net >= e.wpm }; }
};

// A shorter piece of a passage that ends at the end of a sentence. "No.", "Rs." and "Dr." do not end one.
export function cutTo(text, { words = 0, keys = 0 }) {
  const T = split(text);
  for (let i = 0; i < T.length - 1; i++) {
    const end = T[i].at + T[i].w.length;
    if (i + 1 >= words && end >= keys && /[.?!]["')]*$/.test(T[i].w) && T[i].core.length > 2 && /^["'(]?[A-Z]/.test(T[i + 1].w)) return text.slice(0, end);
  }
  return text;
}
