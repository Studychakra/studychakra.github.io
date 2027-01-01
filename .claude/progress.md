# Progress

Last update: 1 January 2027, 18:00 (India). The owner went to sleep and said: make everything I told you live (this is the yes for all points below). Work goes on in the cloud without the owner.

## Order of work now
A. Students cannot delete their scores any more: **done and live** (`2f473b7`). The owner must still paste `tools/firestore.rules` version 4 in Firebase (send the text with the owner's address only in the chat, never in this repository). It is published when `documents/rules/4` answers 404 and not 403.
B. Choose the exam after the login: **done and live** (`e0a6966`). Each section of the catalog without a `page` is one choice (`exam`, `examFor` are its texts). Code: `fields`, `field`, `mine`, `chooseField` in `core.js`. The older browser tests need `prefs.field: 'all'` in the saved state.
C. English course, points 2 to 4 below.

## Asked on 1 January 2027: English course (zero to advanced)
The owner gave the yes for going live for all work on the English course (also the Heat Transfer tests and the new Mech Study password) and said that no further question is needed for this work.

For Odia-medium students who make many tense mistakes. Explained in Odia, with a Hindi button. Everything in one system: lessons, PDF, questions, listening, speaking, a talk like a voice call, translation, vocabulary, all grammar.
- Levels: the next one opens when the level test is passed with 60%. On the owner's device everything is open. It must be fun.
- Live: 6 levels, 77 lessons, 12 talks, books, level tests, microphone repair (`4fc8223` on `main`).
- Text: `tools/english/level-1.txt` ... `talk.txt`; `node tools/english.mjs` writes `content/english/*.json`, the level tests and the catalog entries; `node tools/english.mjs pdf` prints the books (needs `FONT_CSS`).
- Page: `english.html`, `assets/css/english.css`, `assets/js/english*.js`.

Asked later the same day:
1. The microphone button did not react. Done and live.
2. An open live talk, like with an AI. Out-of-topic answers must work too.
3. A female voice, sweet and gentle, also for text that the learner types.
4. Whatever the learner types (Hindi, Odia, off-topic) comes out in English, and a choice of Indian, British and American English.

## Next step
Nothing of points 2 to 4 above is live. `main` is at `e0a6966`.

1. **Recorded voices.** Code is done: `assets/js/english-voice.js`, panel `voiceBox` in `english-ui.js`, makers in `tools/voice/` (see the top of each file). Voice model: Kokoro-82M v1.0 (Apache-2.0; weights: npm `kokoro-fp32a`, `-b`, `-c` "shards", voices: `kokoro-js`, sounds: `misaki-js`). `list.json` and `sounds.json` are in `tools/drafts/voice/`. To do:
   - All sounds are spoken and were checked with Whisper (`tools/drafts/voice/checkall.py`). Found: the British woman often adds a hiss at the end ("footballs"). `repair.py` speaks the misheard texts again in other ways (running), its result goes into `tools/voice/ways.json`; then `make.py pack`.
   - a browser test for the recorded voices. Old tests must use the phone voice (`canPlayType` answers '').
2. **Everything in English.** `assets/js/english-translate.js` (Mozilla's Hindi-English model on the phone, engine and model in `assets/translate/`, tested in Chromium, works), `english-roman.js` (Hindi in English letters to Hindi letters, works), `english-odia.js` with `content/english/odia.txt` (Odia to Hindi word by word, first version, has a bug with verbs in `sentence()`: words with a verb reading but `k: 'v'` lose `.verb` when looked up by `best`, see the first run of `od.mjs`). Test: `tools/drafts/translate/od.mjs` and `tr.cjs`. To do:
   - repair the Odia bridge and compare with the 585 sentences of `content/english/words.json`; Odia in English letters
   - own small worker that reads the engine as `.wasm.gz`; README with the MPL-2.0 notice in `assets/translate/`
   - one box "write anything" on the page My sentence; the same inside chat and call (off-topic text shows its English and the talk goes on); Indian, British and American words; spoken by the female voice; `sw.js` list; tests
3. **Open AI talk.** Firebase AI Logic (Gemini) was not switched on in the project on 1 January 2027: only the owner can do that in the Firebase console. Prepare the code behind a switch in `content/catalog.json`.
4. **"My sentence"** (`assets/js/english-check.js`): a large improvement for tense mistakes is in `tools/drafts/english-check.js` (works, not fully tested) and `tools/drafts/sense.js` (newest text of the part between the two marks). The file in `assets/js/` is the live version.
5. Then: all tests, commit, `main`, look at the live site, final report to the owner in simple Hindi. Also remind the owner: do not give the Mech Study password to students, use "Let in to Mech Study"; if students were let in before, press "Give them the key" once in the Students tab.

Test scripts for the browser are in `tools/drafts/tests/` (they expect to lie next to each other in a scratch folder; paths are at the top of each file). Delete `tools/drafts/` when all of this is live.

## Live already (1 January 2027)
- English course, Heat Transfer tests (`heat-transfer-practice-1`, `heat-expected-1` to `-4`), new Mech Study password.
- 840 questions checked, `industrial-practice-1`, five open English tests, new password of the Owner desk.
- In the mock tests the topic "Expected questions" of any subject gets a folder of its own at the top (`assets/js/folders.js`): give its tests this topic and add the topic to the group in `content/catalog.json`.
