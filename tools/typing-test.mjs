// Checks the marking of the typing test against the exam rules: node tools/typing-test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { split, align, mark, cutTo, place } from '../typing/js/engine.js';
import { exam } from '../typing/js/exams.js';
import { PASSAGES } from '../typing/js/passages.js';

const text = PASSAGES[0].text, W = split(text).map(x => x.w), jea = exam('ossc-jea');
const go = (typed, e = jea, more = {}) => mark({ text, typed, secs: 600, exam: e, ...more });
const types = (a, b) => align(split(a), split(b)).ops.map(o => o.t).join(' ');

test('every passage has exactly 400 plain words', () => {
  assert.ok(PASSAGES.length >= 20);
  assert.equal(new Set(PASSAGES.map(p => p.id)).size, PASSAGES.length);
  for (const p of PASSAGES) { assert.equal(split(p.text).length, 400, p.id); assert.match(p.text, /^[\x20-\x7E\n]+$/, p.id); assert.doesNotMatch(p.text, / {2}|[{}]| \n|\n /, p.id); }
});
test('each kind of mistake is recognised', () => {
  assert.equal(types('the file was sent today', 'the file was sent today'), 'ok ok ok ok ok');
  assert.equal(types('the file was sent today', 'the was sent today'), 'ok omit ok ok ok');
  assert.equal(types('the file was sent today', 'the file was was sent today').split(' ').sort().join(' '), 'add ok ok ok ok ok');
  assert.equal(types('the file was sent today', 'the file was sent toady'), 'ok ok ok ok sub');
  assert.equal(types('the file was sent today', 'the file was se'), 'ok ok ok sub');
  assert.equal(types('the file was sent today', 'the flie was sent today'), 'ok sub ok ok ok');
  assert.equal(types('the file was sent today', 'thefile was sent today'), 'join ok ok ok');
  assert.equal(types('the file was sent today', 'the fi le was sent today'), 'ok cut ok ok ok');
  assert.equal(types('the file was sent today', 'file the was sent today'), 'swap ok ok ok');
  assert.equal(types('The file, sent.', 'the file sent.'), 'half half ok');
  assert.equal(types('the file was sent today', 'the file'), 'ok ok');
});
test('one skipped line does not spoil the rest', () => {
  const r = go([...W.slice(0, 100), ...W.slice(112)].join(' '));
  assert.equal(r.omit, 12); assert.equal(r.correct, 388); assert.equal(r.sub, 0);
});
test('OSSC: 400 correct words give 50 marks', () => {
  const r = go(text); assert.deepEqual([r.marks, r.short, r.pass, r.full, r.half], [50, 0, true, 0, 0]);
});
test('OSSC: 399 words is a disqualification even with 49 marks', () => {
  const r = go(W.slice(0, 399).join(' ')); assert.deepEqual([r.marks, r.short, r.pass], [49, 1, false]);
});
test('OSSC: extra words do not make up for missing ones', () => {
  const r = go([...W.slice(0, 200), ...Array(12).fill('zzz'), ...W.slice(200, 390)].join(' ')); assert.deepEqual([r.typed, r.add, r.short, r.pass], [402, 12, 10, false]);
});
test('OSSC: 1 mark for every 8 correct words, 20 marks to qualify', () => {
  const wrong = k => W.map((w, i) => i < k ? w : 'q' + w.slice(0, -1) + 'qq').join(' ');
  assert.deepEqual([go(wrong(160)).correct, go(wrong(160)).marks, go(wrong(160)).pass], [160, 20, true]);
  assert.deepEqual([go(wrong(159)).correct, go(wrong(159)).marks, go(wrong(159)).pass], [159, 19, false]);
});
test('RRB: the worked example gives 19.5 words a minute', () => {
  // 360 words typed with 29 full and 11 half mistakes: 34.5 - 18 = 16.5 mistakes, 360 - 165 = 195 words, 19.5 a minute
  const e = exam('rrb-ntpc'), src = cutTo(text, { words: 300 }), once = split(src), long = [...once, ...once].slice(0, 360), out = long.map(x => x.w);
  for (let i = 0; i < 29; i++) out[i * 12 + 3] = 'xqzxqzxq';
  let h = 0; for (let i = 8; h < 11; i += 1) if (i % 12 !== 3 && /^[a-z]+$/.test(out[i])) { out[i] = out[i].toUpperCase(); h++; i += 6; }
  const r = mark({ text: src, typed: out.map((w, i) => (i ? long[i].para ? '\n' : ' ' : '') + w).join(''), secs: 600, exam: e });
  assert.deepEqual([r.typed, r.full, r.why.capital, r.forgiven, r.left, r.net, r.pass], [360, 29, 11, 18, 16.5, 19.5, false]);
});
test('RRB: retyping after the end counts, stopping early does not', () => {
  const e = exam('rrb-ntpc'), src = cutTo(text, { words: 300 }), n = split(src).length;
  assert.ok(n >= 300 && n < 335);
  const twice = mark({ text: src, typed: src + ' ' + src, secs: 600, exam: e }); assert.equal(twice.typed, n * 2); assert.equal(twice.full, 0); assert.equal(twice.net, n * 2 / 10); assert.ok(twice.pass);
  const part = mark({ text: src, typed: split(src).slice(0, 250).map(x => x.w).join(' '), secs: 600, exam: e }); assert.equal(part.pass, false);
});
test('SSC: words that were not reached are mistakes', () => {
  const e = exam('ssc-chsl'), src = cutTo(text, { keys: 1750 }), w = split(src).map(x => x.w);
  assert.ok(src.length >= 1750 && src.length < 1950, String(src.length));
  assert.equal(mark({ text: src, typed: src, secs: 600, exam: e, cat: 'ur' }).pct, 0);
  const r = mark({ text: src, typed: w.slice(0, Math.ceil(w.length * .91)).join(' '), secs: 600, exam: e, cat: 'ur' });
  assert.equal(r.pass, false); assert.equal(mark({ text: src, typed: w.slice(0, Math.ceil(w.length * .91)).join(' '), secs: 600, exam: e, cat: 'other' }).pass, true);
});
test('paragraphs and double spaces are half mistakes, two spaces after a full stop are not', () => {
  const e = exam('own'), s = 'One two three. Four five.\n\nSix seven eight nine ten.';
  assert.equal(mark({ text: s, typed: s, secs: 60, exam: e }).half, 0);
  assert.equal(mark({ text: s, typed: s.replace('\n\n', '\n'), secs: 60, exam: e }).half, 0);
  assert.equal(mark({ text: s, typed: s.replace('\n\n', ' '), secs: 60, exam: e }).why.paragraph, 1);
  assert.equal(mark({ text: s, typed: s.replace('three. ', 'three.  '), secs: 60, exam: e }).half, 0);
  assert.equal(mark({ text: s, typed: s.replace('One two', 'One  two'), secs: 60, exam: e }).why.spacing, 1);
});
test('curly quotes from a phone are not mistakes', () => {
  assert.equal(mark({ text: "It's the clerk's file.", typed: 'It\u2019s the clerk\u2019s file.', secs: 60, exam: exam('own') }).correct, 4);
});
test('nothing typed', () => { const r = go(''); assert.deepEqual([r.marks, r.pass, r.acc, r.typed], [0, false, 0, 0]); });
test('the marker follows the typist past a skipped line', () => {
  const M = split(text); let at = 0; const typed = [...M.slice(0, 40), ...M.slice(52, 90)];
  for (let i = 1; i <= typed.length; i++) at = place(M, typed.slice(0, i), at);
  assert.equal(at, 90);
});
test('the marker finds its place again after a big jump', () => {
  const M = split(text); assert.equal(place(M, M.slice(0, 150), 5), 150);
});
test('missed letters are remembered', () => {
  const r = mark({ text: 'please send the letter', typed: 'please send the lettar', secs: 60, exam: exam('own') });
  assert.deepEqual(r.keys.e, [6, 1]);
});
