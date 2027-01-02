# Progress

Last update: 2 January 2027.

## Skipped questions and attempted mock tests in Practice (2 January 2027): done
- `practice.html?view=skipped`: every question left out in a test, by subject and topic, answered right there or as a test (`test.html?mode=skip`). It leaves the list when it is answered right anywhere.
- `practice.html?view=attempted`: every finished test. It opens again with the answers, the skipped questions, right/wrong/skipped/marks/time of each section and the time of each question (`test.html?mode=review&at=<time>`).
- Shared parts in `assets/js/result.js`, storage in `assets/js/store.js` (`skips`, and `studychakra.taken` for the answers of 300 attempts, without the text of any question). Test: `tools/tests/practice.cjs`.
- Attempts from before 2 January 2027 have only the score.

## Asked on 2 January 2027: more topic-wise questions (in work, all at the same time)
Topic-wise questions like Thermodynamics, "put them on the website": (1) CAD, CAM, CIM and CNC (`cad-01.txt` to `cad-09.txt`), (2) Production: material science and manufacturing (`prod-01.txt` to `prod-19.txt`), (3) Industrial engineering (`ie-01.txt` to `ie-12.txt`). One file for each topic in `tools/topics/`, at least 36 questions, long explanations. The topics stand in `SUBJECTS` of `tools/topics/build.py`.
**Next step:** see which files are missing, write them in the style of the others, then `python3 tools/topics/build.py --check`, doubtful facts looked up, build, `node tools/rrb-je/check.mjs`, site tests, live. `build.py` runs only when every file is there.

## Asked on 2 January 2027: long explanations for the 2,295 older topic questions (owner said yes, after the new subjects are live)
Thermodynamics, Fluid Mechanics, Strength of Materials, Heat Transfer, Theory of Machines, Machine Design: make the short explanations long, point by point and line by line, one subject after the other, each one put live when it is ready. Only the `> ` lines in `tools/topics/<subject>-*.txt` change; questions, options and their order stay, so that the numbers of the questions stay the same.
Done so far: none. **Next step:** Thermodynamics.

## Asked on 2 January 2027: previous-year questions of RRB JE CBT 1 (live, finished)
"Add last year's real CBT 1 questions in a folder, chapter-wise, Mathematics, Reasoning and General Science apart, at once, and put it live." The owner said yes to keeping them behind the Mech Study lock.
- Folder `rrb-je-cbt1-pyq`, 47 chapter tests, 600 questions (also General Awareness), only in the locked pack `content/locked/mech-study/`. The plain text must never be committed.
- New command: `node tools/lock.mjs add mech-study <folder>` adds or replaces tests and keeps the key, so everyone who is let in stays in. A group with `after` stands behind that folder.
- Also asked: from now on every explanation long, point by point, numericals line by line. The rule is in `.claude/CLAUDE.md`. All 600 explanations of this folder are written in that way. `tools/topics/build.py` takes several `> ` lines for one question.
- Offered, not answered yet: to rewrite the short explanations of the 2,295 topic-wise engineering questions in the same way. Next step: only if the owner says yes.

## Asked on 2 January 2027: page stays at "Loading…" on the phone (live)
Cause: with a weak signal the page waited up to 3 seconds for each of five steps, one after the other (15 s), and after an update old and new scripts could mix, and then the page never opened. Now `sw-core.js` opens pages from the device, one complete version at a time; `assets/js/theme.js` repairs a stuck page or offers "Try again". A new list of tests that comes late is shown by the page itself (reload, or the bar "New tests have arrived"); "Thermodynamics" also leads to its topic-wise folder. After a change in a page, script or style: `node tools/stamp.mjs`.

## Asked on 2 January 2027: Thermodynamics by topic (live)
"Short questions on all important topics, at least 35 to 50 for each topic, in a folder of its own, put it live directly." Done: group `thermo-topics` "Thermodynamics: topic-wise questions" in Engineering exams, 12 tests, 485 questions, 159 calculations checked by the builder.
- Source `tools/topics/thermo-1.txt` to `-4.txt`, builder `tools/topics/build.py` (its first lines explain how to add questions or another subject). Check: `node tools/rrb-je/check.mjs`.
- Then the owner said "Yes go ahead" for other subjects in the same way, one after the other, each live when it is checked: 1. Fluid Mechanics and Hydraulic Machines (`fluid-*.txt`), 2. Strength of Materials (`som-*.txt`), 3. Heat Transfer (`heat-*.txt`).
- Live: Fluid Mechanics, group `fluid-topics`, 11 tests, 401 questions.
- Live: Strength of Materials, group `som-topics`, 11 tests, 396 questions.
- Live: Heat Transfer, group `heat-topics`, 8 tests, 291 questions. All four subjects are done.
- On 2 January 2027 the owner asked for Theory of Machines and Machine Design in the same way.
- Live: Theory of Machines, group `tom-topics`, 11 tests, 400 questions.
- Live: Machine Design, group `md-topics`, 9 tests, 322 questions. All six subjects are done; nothing is left open here.
- To add another subject: new file, entry in `SUBJECTS`, group id in `tools/rrb-je/check.mjs`. New questions for a finished subject go into a file with a name after its `first` value, so that the old order stays.

## Asked on 2 January 2027: weekly current affairs and an Odisha folder (live)
The owner said yes to: new questions in the current affairs folder **every week until the exam**, and a folder "Current affairs and Odisha GK" in the Odisha exams section, topic-wise and chapter-wise, also with new questions every week. These additions may go live without a new question, but only after every fact is cross-checked ("थोड़ा ज़्यादा चेक कीजिएगा, क्रॉस चेक करके फिर लाइव कर दीजिएगा").
One file for each week, `tools/current-affairs/weekly/YYYY-MM-DD.txt`; the topic name decides the folder; the builder only adds at the end of a test, so old numbers stay. How to do it: `tools/current-affairs/README.md`.
- Live (`f72b2ce`), scheduled task every Saturday 10:47 India time is set. First week `weekly/2027-01-02.txt` (40 Odisha news questions from November 2026 to 2 January 2027, 46 on Odisha GK), group `odisha-ca` in the section `odisha`, 47 older tests are shown there too (`SHOWN` in `build.py`; in the catalog `also` and `topicIn`, read by `inGroup`, `inSection`, `topicIn` in `core.js`).
- Next step: every Saturday the scheduled task adds a week. Next one: 9 January 2027, with the first questions on India for January to June 2027.

## Asked on 2 January 2027: formula cards (live, `b2c0937`)
"All formulas should be well written, signify every term, colour coded cards." Done: every formula has a list of its symbols with meaning and unit, and a card in the colour of its subject.
- `assets/js/formula-card.js` draws the card on the Formulas page, flash cards, Saved and the home page. Colours: `TONE` there and "more colours" in `site.css`.
- Data: field `s` in `content/formulas.json` (43 open formulas). The locked pack has the same field (437 formulas). To change only the formulas of the pack: `node tools/lock.mjs formulas mech-study <file>`.
- The Owner desk has a box for the symbols, one in each line: `P = axial load [N]`.
- Tested in six screen sizes, light and dark, with and without the pack.

## Done and live on 1 January 2027
A. Students cannot delete their scores. The owner published `tools/firestore.rules` version 4 (checked: `documents/rules/4` answers 404).
B. Choose the exam after the login. Each section of the catalog without a `page` is one choice (`exam`, `examFor` are its texts). Code: `fields`, `field`, `mine`, `chooseField` in `core.js`.
C. English course: recorded voices, translator, "My sentence" checker, open talk (`8496e02`).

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
Nothing is unfinished. Only if the owner asks:
- Real AI in the open talk: the owner must first switch on Firebase AI Logic (Gemini) in the Firebase console. Google allows it for users of 18 and older only, and the free limits are shared by all students. Nothing is built for it yet.
- A recorded-like woman's voice for freely typed text needs a small voice model from huggingface.co, which this environment cannot reach. Today the phone's own voice reads typed text.

How to change the open talk: text `tools/english/free.txt`, then `node tools/english.mjs`; engine `assets/js/english-partner.js`, screen `assets/js/english-free.js`, call `assets/js/english-phone.js`. New spoken lines need recordings: `tools/voice/list.mjs`, `sounds.mjs`, `make.py speak`, `make.py pack`.
The browser tests and test sentences were in `tools/drafts/` of the work branch, see commit `eb96963`.

## Railway calendar 2027 (own thread, branch `claude/project-thread-gji1yo`)
The owner asked for only a calendar page: `railway-calendar-2027.html`, two catalog entries (`railway-calendar-2027`, `-odisha`), sitemap. The owner said yes: **live** with PR 1. The letter was not yet seen on an official railway site; the page says so.

## Live already (1 January 2027)
- English course, Heat Transfer tests (`heat-transfer-practice-1`, `heat-expected-1` to `-4`), new Mech Study password.
- 840 questions checked, `industrial-practice-1`, five open English tests, new password of the Owner desk.
- In the mock tests the topic "Expected questions" of any subject gets a folder of its own at the top (`assets/js/folders.js`): give its tests this topic and add the topic to the group in `content/catalog.json`.

# RRB JE CBT 1 (another session, branch `claude/eloquent-heisenberg-umwb6n`)

Asked on 1 January 2027: read the previous-year CBT 1 papers of all shifts (owner's Mech Study folder), find the exact pattern, and make expected questions for CBT 1 on the same pattern: Mathematics, Reasoning, General awareness and General science as separate sections, maths topics mixed. Full mocks as well. The owner said yes for going live on 1 January 2027 ("when everything is made, publish it directly"): push to `main` when it is finished and checked.

- Pattern (100 questions, 90 minutes, +1, −1/3) in every shift: Mathematics 30, Reasoning 25, General awareness 15, General science 30.
- The real questions are private. Only new questions go into this repository.
- Plan: group `rrb-je-cbt1` in the section `mechanical`; 6 full mocks and 5 sets for each section. Source and generator in `tools/rrb-je/`.

- Written: `tools/rrb-je/kit.py` (helpers), `maths1.py` to `maths3.py` (188 writers), `reasoning.py` (36 writers), `science1.txt` to `science3.txt` (334 questions), `awareness1.txt` to `awareness3.txt` (249 questions).
- Built: `python3 tools/rrb-je/build.py` writes the 26 tests (1,175 questions), the group and entries in `content/catalog.json`, `version` and the sitemap lines (`--check` only checks, it can be run again after a merge). `node tools/rrb-je/check.mjs` reads the tests the way the site does. Both: 0 problems.
- Small tables in questions: lines `|a|b|` in the text, see `TABLE` in `assets/js/math.js` and `.qtab` in `site.css`.
- All 330 maths and all 275 reasoning questions were read and solved again, and all written questions were read.

- Checked in the browser (phone 320 and 390 px, computer): folders, start page, both test screens, tables, score, every question fits the width. All older texts of the website look the same as before.
- **Live** on `main` since 1 January 2027.

Nothing is unfinished here. To change or add questions: edit the text or the writers in `tools/rrb-je/`, run `python3 tools/rrb-je/build.py`, then `node tools/rrb-je/check.mjs`. Spare questions stand at the end of some chapters in the text files.

# RRB JE: questions at the real level, current affairs folder, analysis (2 January 2027)

Asked: questions as in the real October 2026 papers (many situation questions in science; awareness by the weight of the topics), in the Mechanical folder; a new topic-wise current affairs folder for the last 6 months (sports and Khelo India, defence, appointments, important dates, IIT inventions and others); an analysis of the 2026 papers (topics, repeated types, toughest shift, how to cover it). The owner said yes for going live after extra cross-checking of every question.

- Done: 226 new science questions in `tools/rrb-je/science1.txt` to `science3.txt` (new ones first in each chapter, the older ones after them are partly spare). Tests built, all read again.
- Done: ten current affairs tests by topic (204 questions, July to December 2026), group `current-affairs`. Text in `tools/current-affairs/*.txt`, then `python3 tools/current-affairs/build.py` and `node tools/rrb-je/check.mjs`. Facts were checked by search in at least two places; facts on which sources differ were left out.
- Done: 134 new awareness questions, first in each chapter of `awareness1.txt` to `awareness3.txt`; the ones that are also in other tests stand at the end as spare. All tests built, both checks: 0 problems.
- Done: analysis page `rrb-je-cbt1-2026-analysis.html`, written by `python3 tools/rrb-je/analysis.py` (counts and own words only). Every dot of its tables was compared again with the 600 questions.
- Checked in the browser (phone 320 and 390 px, light and dark): all 36 tests played question by question, folders, analysis page in five sizes.
- **Live** on `main` since 2 January 2027.
- Next step: nothing is unfinished. Offered to the owner: a new set of current affairs every month (the exam asks for events of the last 3 to 11 months). For a new half-year add it to `PERIODS` in `tools/current-affairs/build.py`.

# Automatic tests (separate work, branch `claude/project-thread-2xe8b7`)

Asked: keep the useful browser tests and run them on each push. Done: `tools/tests/` (`node tools/tests/run.mjs [name ...]`, needs Playwright) and `.github/workflows/tests.yml`. The owner said yes to the merge on 2 January 2027 (pull request 2). When the website changes on purpose, change its test too.
Next step: the name on the certificate (`cert` in `assets/js/english-tools.js`) is not saved when it is typed before the letters are loaded. The owner said yes to the fix; going live needs a yes.

## Asked on 2 January 2027: tests stand in folders again
The owner saw lists in place of folders. Cause: the folders of the front page led to the old list page (`section.html`), and subjects with up to 12 tests showed a plain list. Now every subject and every topic is a folder card; a topic with one test opens the test itself. Test: `tools/tests/folders.cjs`. Live.
