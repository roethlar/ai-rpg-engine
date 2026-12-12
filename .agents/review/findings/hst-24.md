# hst-24: Since the hst-8 fix, one test inspected the real Codex home of whoever runs the suite (Fable's finding 2)

**Severity**: LOW (as raised by the reviewer). The repository's verification entry point depended on the
developer's or host's own Codex home: a `.env` there failed the suite.

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

`testTimeoutRetryEndToEnd` (`test-codex-provider.mjs`) gave the provider a `codexEnv` with neither
`HOME` nor `CODEX_HOME`. Since `e4c781a` (hst-8), a child without `HOME` gets the account's home, so the
test checked the runner's real `~/.codex` for `.env` and `AGENTS.md` and listed its real skills.

## Predicted observable failure

Reproduced here without touching any real home. A preload pointed `os.userInfo().homedir` at a scratch
home holding `.codex/.env`, and the focused Codex suite failed in this test with `CODEX_HOME_DOTENV`.

## What

One test was not hermetic.

## Approach

The test's `codexEnv` now has a scratch `HOME` and `CODEX_HOME` inside its own temporary folder, as every
other test has.

## Files changed

- `test-codex-provider.mjs`: `testTimeoutRetryEndToEnd`.

## Guard proof

Under the same preload (a scratch home holding `.codex/.env`), the old test fails with `CODEX_HOME_DOTENV`.
With the fix, the focused suite and the whole `node test.js` pass under that preload, so no other test
reads the account's home either. They pass without it too.

## Reviewer comments

Reviewer: claude / claude-fable-5-2 / effort not stated: `codereview` over `ae367b4..e698eba`, as in `hst-23`.
Its suggested fix, a scratch `HOME` and `CODEX_HOME`, was adopted.
