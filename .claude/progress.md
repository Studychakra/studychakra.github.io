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
- No open AI chat (needs a paid service and a server; the owner was told). Talk = role play on fixed topics, as a call or as a chat.

Done and saved on the work branch:
- Text: `tools/english/level-1.txt` ... `level-6.txt` (77 lessons) and `talk.txt` (12 talks), spelling checked against word lists. `node tools/english.mjs` checks the text and writes `content/english/*.json`, `content/tests/english-level-N.json` and the catalog entries; `node tools/english.mjs pdf` prints `content/pdf/english-level-N.pdf` (needs `FONT_CSS`, see the top of the file).
- Page: `english.html`, `assets/css/english.css`, `assets/js/english*.js` (core = levels and questions, tense = tense machine, check = finds mistakes, say = voice and microphone, ui = frame and texts, talk, tools). One lesson was gone through in the browser from start to end.

- Level tests (`assets/js/english-test.js`, `test.js`), front page card, menu, footers, search, practice, progress, folders, offline list, site map and privacy line are connected.
- Books: `content/pdf/english-level-1.pdf` ... `-6.pdf` (A5, 214 pages). The level test is not in the book on purpose, so nobody can copy its answers from there. The answer key was compared with the course by a script.

## Next step
1. Look at the live website after the push (course, Heat Transfer tests, password).
2. "My sentence" (`assets/js/english-check.js`) misses many tense mistakes when the subject is a noun or a name ("My father go to Cuttack yesterday", "The boys is playing") and after he / she with a past time word. Add a step that finds subject, verb and time word of each part of a sentence. Then go live with it.

Waiting for the owner's yes to go live (`main`): the Heat Transfer tests and the new Mech Study password.
After going live: if students were let in to Mech Study with Google, the owner opens Mech Study once and presses "Give them the key" in the Students tab.

## Live already (1 January 2027)
- 840 questions checked, `industrial-practice-1`, five open English tests, new password of the Owner desk.
