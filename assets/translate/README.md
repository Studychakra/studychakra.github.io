# Translation on the phone

The English course turns Hindi into English on the phone itself. Nothing that a student writes is sent anywhere.

| File | What it is | Where it comes from |
| --- | --- | --- |
| `bergamot-translator-worker.js`, `bergamot-translator-worker.wasm.gz` | The translation engine of Firefox, version 0.4.9 of the package. The second file is the unchanged `.wasm`, packed with gzip. | npm `@browsermt/bergamot-translator`, source code: https://github.com/browsermt/bergamot-translator |
| `worker.js` | Runs the engine beside the page. Shortened from `worker/translator-worker.js` of the same package. | This repository |
| `hi-en/model.bin.gz`, `lex.bin.gz`, `vocab.spm.gz` | The small Hindi to English model for Firefox Translations, unchanged. | Mozilla, source code and training: https://github.com/mozilla/translations , models: https://github.com/mozilla/firefox-translations-models |

Everything in this folder is under the Mozilla Public License 2.0: https://mozilla.org/MPL/2.0/

Odia has no model of this size. `assets/js/english-odia.js` turns Odia into Hindi with the word list `content/english/odia.txt`, and the model does the rest.
