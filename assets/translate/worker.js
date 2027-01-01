/* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not distributed with this file, You can obtain one at https://mozilla.org/MPL/2.0/.
   Runs Mozilla's translation engine (bergamot-translator-worker.js and .wasm) beside the page, so that the page never stands still.
   Shortened for Study Chakra from the file worker/translator-worker.js of the package @browsermt/bergamot-translator. What is different: the page hands over the files, and less memory is taken. */
var Module = {};
const GEMM = { int8_prepare_a: 'int8PrepareAFallback', int8_prepare_b: 'int8PrepareBFallback', int8_prepare_b_from_transposed: 'int8PrepareBFromTransposedFallback', int8_prepare_b_from_quantized_transposed: 'int8PrepareBFromQuantizedTransposedFallback', int8_prepare_bias: 'int8PrepareBiasFallback', int8_multiply_and_add_bias: 'int8MultiplyAndAddBiasFallback', int8_select_columns_of_b: 'int8SelectColumnsOfBFallback' };
const CONFIG = Object.entries({ 'beam-size': 1, normalize: '1.0', 'word-penalty': 0, 'cpu-threads': 0, 'gemm-precision': 'int8shiftAlphaAll', 'skip-cost': true, alignment: 'soft', quiet: true, 'quiet-translation': true, 'max-length-break': 128, 'mini-batch-words': 512, workspace: 48, 'max-length-factor': '2.0' }).map(([k, v]) => `${k}: ${v}\n`).join('');
let service; const models = {};
const memory = (bytes, align) => { const m = new Module.AlignedMemory(bytes.byteLength, align); m.getByteArrayView().set(new Int8Array(bytes)); return m; };
const DO = {
  start: wasm => new Promise((ok, no) => {
    Module.instantiateWasm = (info, done) => { WebAssembly.instantiate(wasm, { ...info, wasm_gemm: Object.fromEntries(Object.entries(GEMM).map(([k, name]) => [k, (...a) => Module.asm[name](...a)])) }).then(r => done(r.instance)).catch(no); return {}; };
    Module.onRuntimeInitialized = () => { service = new Module.BlockingService({ cacheSize: 0 }); ok(); }; self.Module = Module; importScripts('bergamot-translator-worker.js');
  }),
  load(name, model, lex, vocab) { const v = new Module.AlignedMemoryList(); v.push_back(memory(vocab, 64)); models[name] = new Module.TranslationModel(CONFIG, memory(model, 256), memory(lex, 64), v, null); },
  translate(name, texts) {
    const input = new Module.VectorString(), how = new Module.VectorResponseOptions(); for (const t of texts) { input.push_back(t); how.push_back({ alignment: false, html: false, qualityScores: false }); }
    const r = service.translate(models[name], input, how), out = texts.map((_, i) => r.get(i).getTranslatedText()); input.delete(); how.delete(); r.delete(); return out;
  }
};
onmessage = async ({ data: [id, name, ...args] }) => { try { postMessage([id, await DO[name](...args)]); } catch (e) { postMessage([id, null, String(e?.message || e)]); } };
