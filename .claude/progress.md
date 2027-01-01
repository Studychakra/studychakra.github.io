# Progress

Last update: 1 January 2027, 21:25 (India). The owner said: make everything I told you live (this is the yes for all points below).

## Order of work now
A. Students cannot delete their scores any more: **done and live** (`2f473b7`). The owner published `tools/firestore.rules` version 4 in Firebase (checked: `documents/rules/4` answers 404).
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
Live on `main` (`096f043`): voices, translator and the new "My sentence" checker.

1. **Open talk ("like an AI")**: written and tested on the work branch, not live yet. Text `tools/english/free.txt` (`node tools/english.mjs` makes `content/english/free.json`), engine `assets/js/english-partner.js`, screen `assets/js/english-free.js`, call and keyboard `assets/js/english-phone.js`. Tests: `tools/drafts/tests/open.cjs`, tools in `tools/drafts/talk/`.
   Left: the recordings of its lines. `node tools/voice/list.mjs`, `node tools/voice/sounds.mjs`, `tools/voice/make.py speak`, then `make.py pack` (46 new packs `free...`, pack `site` changes, all others must stay the same). Then all browser tests, then live (never `tools/drafts/`).
2. Translator: 700 more Odia words, habits, exams, food, names: **done on the work branch**, goes live together with the open talk.
3. Real AI: Firebase AI Logic (Gemini) is not switched on in the project, only the owner can do that in the Firebase console. Not built: it cannot be tested before that. Only explain it in the report (18+ rule of Google, shared free limits).
4. At the end: delete `tools/drafts/`, look at the live site, final report to the owner in simple Hindi: rules for Firebase to paste, translator (17 MB once), choice of the exam, "Erase my progress", reminder about the Mech Study password.

Test scripts for the browser are in `tools/drafts/tests/` (they expect to lie next to each other in a scratch folder; paths are at the top of each file). Sentences for the checker: `own.mjs`, `alarms.mjs`, `marks.mjs`, `check.mjs` there.

## Railway calendar 2027 (own thread, branch `claude/project-thread-gji1yo`)
The owner asked for only a calendar page: `railway-calendar-2027.html`, two catalog entries (`railway-calendar-2027`, `-odisha`), sitemap. Built and tested, **not live: wait for the owner's yes**. The letter was not yet seen on an official railway site; the page says so.

## Live already (1 January 2027)
- English course, Heat Transfer tests (`heat-transfer-practice-1`, `heat-expected-1` to `-4`), new Mech Study password.
- 840 questions checked, `industrial-practice-1`, five open English tests, new password of the Owner desk.
- In the mock tests the topic "Expected questions" of any subject gets a folder of its own at the top (`assets/js/folders.js`): give its tests this topic and add the topic to the group in `content/catalog.json`.
