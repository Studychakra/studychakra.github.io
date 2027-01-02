# Study Chakra: notes for Claude

Reply to the owner in simple Hindi.

## Never lose work
The usage limit or the session can end at any moment. So:
- At the start of a session, read `.claude/progress.md`. If something is unfinished there, tell the owner in one line and go on from the "Next step".
- After each finished step (not only at the end), update `.claude/progress.md`, commit, and push the work branch.
- When the owner writes "जारी रखो", go on from the "Next step" in `.claude/progress.md`. Do not start again.
- Keep the file short: what was asked, what is done, the next step.

## This repository is public
- Never write a password, token, private e-mail address or service-account file into a file or a commit message.
- Never commit the plain text of locked content. Lock it first with `tools/lock.mjs`. Unlocked work that must stay private is only noted in `progress.md` as "not saved yet".

## Going live
- Push to `main` only after the owner says yes for that change.
- When tests in `content/tests/` change, raise `version` in `content/catalog.json`.
- When a page, script or style changes (any file listed in `sw.js` or `typing/sw.js`), run `node tools/stamp.mjs` before the commit. Without it, phones keep the old version.

## Explanations of questions
The owner asked for this on 2 January 2027, for every question written from then on:
- Write the explanation in detail, point by point, so that it also serves for revision. Not one short line.
- A numerical goes line by line: what is given, the formula, the values put in, each step of the calculation, the answer with its unit.
- A theory question says why the right option is right, the rule or fact behind it, and where useful why the other options are wrong.
