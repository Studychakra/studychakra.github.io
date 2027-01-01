# Progress

Last update: 1 January 2027

## Asked
Heat Transfer tests for AE and JE exams, at the level of previous-year questions and below GATE level, and a separate folder of hard "expected" questions that cover the whole topic.

## Done
- `heat-transfer-practice-1`: 50 questions.
- `heat-expected-1` to `heat-expected-4`: 25 hard questions each (conduction and insulation; fins, transient, convection and boiling; heat exchangers; radiation).
- In the mock tests, the topic "Expected questions" of any subject gets a folder of its own at the top (`assets/js/folders.js`). To make one for another subject, give its tests the topic "Expected questions" and add that topic to the group in `content/catalog.json`.
- Every numerical answer was worked out again by a script, and the questions were compared with the old tests.
- New password of the Mech Study pack (asked on 1 January 2027). The whole pack was locked again, and all 99 files were compared with the old ones.

## Asked on 1 January 2027: English course (zero to advanced)
The owner gave the yes for going live on 1 January 2027, for the whole course, the Heat Transfer tests and the new Mech Study password, and said that no further question is needed for this work.

For Odia-medium students who make many tense mistakes. Explained in Odia, with a Hindi button. Everything in one system on the website: lessons, PDF, questions, listening, speaking (pronunciation), a talk like a voice call, translation, vocabulary, all grammar (verbs, noun, clause, sentence arrangement, idioms ...).
- The owner wants levels: the next level opens only when the one before is completed, and it must be fun (stars, small games).
- The level test of a level opens when all its lessons are done; the next level opens when that test is passed with 60%. On the owner's device everything is open.
- Talk = role play on fixed topics, as a call or as a chat.

Done and saved on the work branch:
- Text: `tools/english/level-1.txt` ... `level-6.txt` (77 lessons) and `talk.txt` (12 talks), spelling checked against word lists. `node tools/english.mjs` checks the text and writes `content/english/*.json`, `content/tests/english-level-N.json` and the catalog entries; `node tools/english.mjs pdf` prints `content/pdf/english-level-N.pdf` (needs `FONT_CSS`, see the top of the file).
- Page: `english.html`, `assets/css/english.css`, `assets/js/english*.js` (core = levels and questions, tense = tense machine, check = finds mistakes, say = voice and microphone, ui = frame and texts, talk, tools). One lesson was gone through in the browser from start to end.

- Level tests (`assets/js/english-test.js`, `test.js`), front page card, menu, footers, search, practice, progress, folders, offline list, site map and privacy line are connected.
- Books: `content/pdf/english-level-1.pdf` ... `-6.pdf` (A5, 214 pages). The level test is not in the book on purpose, so nobody can copy its answers from there. The answer key was compared with the course by a script.

## Asked later on 1 January 2027 (all for the English course, the yes above covers them)
1. The microphone button does not react to a touch.
2. An open live talk, like with an AI. Out-of-topic answers must work too.
3. A female voice beside the male one: sweet and gentle. Also for text that the learner types.
4. Whatever the learner types (Hindi, Odia) comes out in English, and a choice of Indian, British and American English.

## Next step
1. Done: microphone (`assets/js/english-mic.js`, `english-say.js`, `english-talk.js`): always answers, finds the cause, typing inside the call.
2. Voices (code saved, sound files being made): `assets/js/english-voice.js` plays the recorded voice (woman, man; Indian, British, American), the phone reads the rest. The choice is the panel `voiceBox` in `english-ui.js`. The sounds are made by `tools/voice/` (`list.mjs`, `sounds.mjs`, `make.py`, see the top of each file) with the open voice model Kokoro-82M v1.0 (Apache-2.0; weights: npm packages `kokoro-fp32a`, `-b`, `-c` "shards", voices: `kokoro-js`, sounds: `misaki-js`). Do not go live before `assets/voice/` is filled and checked.
3. Translator Hindi to English on the phone itself: Mozilla's free model hi-en (17 MB) is at storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data (list: db/models.json). There is no Odia model; Odia needs the AI service or the link to Google Translate.
4. Open AI talk: Firebase AI Logic (Gemini). On 1 January 2027 it was not switched on in the project: the owner must do that in the Firebase console. Prepare the code behind a switch in `content/catalog.json`.
5. "My sentence" (`assets/js/english-check.js`): a large improvement for tense mistakes is being tested and is not saved yet.

After the new Mech Study password: if students were let in to Mech Study with Google, the owner opens Mech Study once and presses "Give them the key" in the Students tab.

## Live already (1 January 2027)
- English course, Heat Transfer tests, new Mech Study password (looked at on the live website).
- 840 questions checked, `industrial-practice-1`, five open English tests, new password of the Owner desk.
