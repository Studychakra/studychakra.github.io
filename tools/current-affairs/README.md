# Current affairs and Odisha GK: how to add a week

Every Saturday new questions go into two folders of the website: **Current affairs** (Engineering exams) and **Current affairs and Odisha GK** (Odisha exams). The owner has asked for this until the exam (RRB JE CBT 1, 2027). They have also given a standing yes for putting these questions live, but only after every fact has been cross-checked.

## The steps

1. Look at the last file in `weekly/`. Its name is the day up to which the news was read. Search the news from that day until today.
2. Write one file `weekly/YYYY-MM-DD.txt` (today). About 30 questions: 12 on India and the world, 10 on Odisha news, 8 on Odisha GK. In a quiet week fewer questions are better than weak ones.
3. Cross-check every fact in at least two sources. Leave a fact out when the sources disagree or when only one source has it. Check the details in the explanations in the same way.
4. `python3 tools/current-affairs/build.py --check`. Read the lines with CLOSE: the same fact must not be asked twice. Search `content/tests/` for the main words of every new question too.
5. `python3 tools/current-affairs/build.py`, then `node tools/rrb-je/check.mjs` (0 problems).
6. Play the new questions in the browser at 320 px and look at the folder in light and dark.
7. Commit on the work branch, bring it up to date with `origin/main`, push to `main`, and compare the live files with curl.
8. Write the day into `.claude/progress.md`, and tell the owner in short simple Hindi what was added.

## The file

    ## Odisha news: sports

    Q. The question
    * the right option
    - a wrong option
    - a wrong option
    - a wrong option
    > The explanation with the background.

The names after `##` decide the test. They must be written exactly like the names in `INDIA`, `NEWS` and `GK` in `build.py`. One file can hold all three kinds.

- Never change the order of an older file and never take a question out of it: the saved answers of the students hang on the numbers. A wrong text can be corrected in its place.
- A test appears when it has 3 questions. After 30 questions a second part starts by itself.
- The periods stand in `SETS` in `build.py`. In July 2027 add a new line for India and one for Odisha news. Odisha GK goes on without an end.

## Good questions

- Ask what the exams ask: who, where, which edition, which country, which body, which scheme, and why it matters. Scenario questions where they fit.
- Simple English. Four options of the same kind and about the same length. Only one may be right.
- The explanation adds one or two facts that could be asked next.
- Write new questions. Never copy a question from another website, and never put a real RRB question into this repository.
- No news that is only days old and may still change (votes that are being counted, cases in court), no accusations against persons.
