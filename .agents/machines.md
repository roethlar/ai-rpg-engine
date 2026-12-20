# Machine-Specific State

Tracked facts that are useful only on one development machine. Re-verify them during `catchup` and
delete entries as soon as they stop being true. Portable project state belongs in `.agents/state.md`.


## netwatch-01 — verified 2026-07-26 at `e1f8e7c`

- Playwright's Chromium executable is not installed, so `npm run test:browser` cannot run on this
  machine. Run the documented one-time setup, `npx playwright install chromium`, then delete this
  entry after the browser suite succeeds.
- 2026-12-20, at `6e0982d`: a Playwright Chromium build is now present in the account's Playwright
  folder, so the entry above may be out of date. `npm run test:browser` was not run to confirm it.
  `node test.js` passes here on Node 26.12.1.
