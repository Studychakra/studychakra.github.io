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
