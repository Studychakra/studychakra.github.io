# Progress

Last update: 1 January 2027

## Asked
Heat Transfer tests for AE and JE exams, at the level of previous-year questions and below GATE level, and a separate folder of hard "expected" questions that cover the whole topic.

## Done on the work branch, not live yet
- `heat-transfer-practice-1`: 50 questions.
- `heat-expected-1` to `heat-expected-4`: 25 hard questions each (conduction and insulation; fins, transient, convection and boiling; heat exchangers; radiation).
- In the mock tests, the topic "Expected questions" of any subject gets a folder of its own at the top (`assets/js/folders.js`). To make one for another subject, give its tests the topic "Expected questions" and add that topic to the group in `content/catalog.json`.
- Every numerical answer was worked out again by a script, and the questions were compared with the old tests.
- New password of the Mech Study pack (asked on 1 January 2027). The whole pack was locked again, and all 99 files were compared with the old ones.

## Asked on 1 January 2027, in progress: English course (zero to advanced)
For Odia-medium students who make many tense mistakes. Explained in Odia, with a Hindi button. Everything in one system on the website: lessons, PDF, questions, listening, speaking (pronunciation), a talk like a voice call, translation, vocabulary, all grammar (verbs, noun, clause, sentence arrangement, idioms ...).
- The owner wants levels: the next level opens only when the one before is completed, and it must be fun (stars, small games).
- Plan: page `english.html` + `assets/js/english.js`. The lesson text is in `tools/english/level-1.txt` ... `level-6.txt`; `tools/english.mjs` makes from it `content/english/*.json`, a level test for each level in `content/tests/` and a PDF for each level in `content/pdf/`.
- No open AI chat (needs a paid service and a server; the owner was told). Talk = role play on fixed topics.

Done: the text of all 6 levels (71 lessons, 420 words) is written; the spelling and the facts are not checked yet.

## Next step
1. Spell check and re-read the six text files, add level-test questions (`t` lines) and the talk scenes.
2. Write `tools/english.mjs`, the page, the PDFs and the tests; add the section to `content/catalog.json`, home page, search, `sw.js`, `sitemap.xml`.
3. Test in the browser, then ask the owner for the yes to go live.

Waiting for the owner's yes to go live (`main`): the Heat Transfer tests and the new Mech Study password.
After going live: if students were let in to Mech Study with Google, the owner opens Mech Study once and presses "Give them the key" in the Students tab.

## Live already (1 January 2027)
- 840 questions checked, `industrial-practice-1`, five open English tests, new password of the Owner desk.
