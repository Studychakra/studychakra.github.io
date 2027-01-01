// node tr.cjs hien file-with-sentences : translates with Mozilla's model
const { Worker } = require('worker_threads'), fs = require('fs'), D = __dirname, P = process.argv[2], from = P.slice(0, 2), ab = f => { const b = fs.readFileSync(f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const w = new Worker(D + '/w/translator-worker.js'); let n = 0; const wait = {}; w.on('message', m => { const p = wait[m.id]; delete wait[m.id]; m.error ? p[1](new Error(JSON.stringify(m.error))) : p[0](m.result); }); w.on('error', e => { console.log('worker', e); process.exit(1); });
const ask = (name, ...args) => new Promise((a, b) => { wait[++n] = [a, b]; w.postMessage({ id: n, name, args }); });
(async () => {
  const t0 = Date.now(); await ask('initialize', {}); const t1 = Date.now(); await ask('loadTranslationModel', { from, to: 'en' }, { model: ab(`${D}/model.${P}.intgemm.alphas.bin`), shortlist: ab(`${D}/lex.50.50.${P}.s2t.bin`), vocabs: [ab(`${D}/vocab.${P}.spm`)] }); const t2 = Date.now();
  const L = fs.readFileSync(process.argv[3], 'utf8').split('\n').filter(Boolean), r = await ask('translate', { models: [{ from, to: 'en' }], texts: L.map(text => ({ text, html: false })) }); const t3 = Date.now();
  L.forEach((s, i) => console.log(s, '=>', r[i].target.text)); console.log(`start ${t1 - t0} ms, model ${t2 - t1} ms, ${L.length} sentences ${t3 - t2} ms`); process.exit(0);
})().catch(e => { console.log('failed', e); process.exit(1); });
