# Progress

Last update: 1 January 2027, 17:40 (India). The owner went to sleep and said: make everything I told you live (this is the yes for all points below). Work goes on in the cloud without the owner.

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
`main` is at `5098f81` (A and B). On the work branch and **tested, going live next**: the recorded voices (six voices in `assets/voice/`) and the translator (any language in My sentence, chat and call).

1. **Going live with voices and translator.** Bring everything except `assets/js/english-check.js` and `tools/drafts/` into a clean copy of `main`, run the tests there (`any`, `voice`, `mic`, `flow`, `flow2`, `flow3`, `links`, `all`), push, look at the live site.
2. **Open talk ("like an AI").** A partner that works without an account and without cost: `tools/english/free.txt` to `content/english/free.json`, engine `assets/js/english-partner.js`: topic questions with follow-ups, answers to the questions of the learner, reactions to nouns and verbs, every language through `english-any.js`, first entry in the list of talks, always open, as chat and as call. Speak its lines with `tools/voice/make.py` (new pack `free`, also the four `ASIDE` lines of `english-talk.js`).
   Real AI: Firebase AI Logic (Gemini) is not switched on in the project, only the owner can do that in the Firebase console. Prepare it behind a switch in `content/catalog.json` (18+ rule of Google, shared free limits).
3. **"My sentence" checker** (`assets/js/english-check.js`): the new version is in `tools/drafts/english-check.js` and `sense.js`. The file in `assets/js/` is the live version.
4. More Odia words for `content/english/odia.txt` (test: `tools/drafts/translate/`).
5. At the end: delete `tools/drafts/`, look at the live site, final report to the owner in simple Hindi: rules for Firebase to paste, translator (17 MB once), choice of the exam, "Erase my progress", reminder about the Mech Study password.

Test scripts for the browser are in `tools/drafts/tests/` (they expect to lie next to each other in a scratch folder; paths are at the top of each file).

## Live already (1 January 2027)
- English course, Heat Transfer tests (`heat-transfer-practice-1`, `heat-expected-1` to `-4`), new Mech Study password.
- 840 questions checked, `industrial-practice-1`, five open English tests, new password of the Owner desk.
- In the mock tests the topic "Expected questions" of any subject gets a folder of its own at the top (`assets/js/folders.js`): give its tests this topic and add the topic to the group in `content/catalog.json`.

# RRB JE CBT 1 (another session, branch `claude/eloquent-heisenberg-umwb6n`)

Asked on 1 January 2027: read the previous-year CBT 1 papers of all shifts (owner's Mech Study folder), find the exact pattern, and make expected questions for CBT 1 on the same pattern: Mathematics, Reasoning, General awareness and General science as separate sections, maths topics mixed. Full mocks as well. The owner said yes for going live on 1 January 2027 ("when everything is made, publish it directly"): push to `main` when it is finished and checked.

- Pattern (100 questions, 90 minutes, +1, −1/3) in every shift: Mathematics 30, Reasoning 25, General awareness 15, General science 30.
- The real questions are private. Only new questions go into this repository.
- Plan: group `rrb-je-cbt1` in the section `mechanical`; 6 full mocks and 5 sets for each section. Source and generator in `tools/rrb-je/`.

- Done: `tools/rrb-je/kit.py` (helpers), `maths1.py` (number system to interest, 70 writers), `maths2.py` (ratio to algebra, 48 writers); every writer tried with many seeds, samples read.

Next step: `maths3.py` (geometry, mensuration, trigonometry, statistics), `reasoning.py`, then science and general awareness as text, `build.py`, table support in `assets/js/math.js`, check in the browser, merge `origin/main`, go live.
