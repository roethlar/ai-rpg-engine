# hst-44: The planted-folder test moves the temporary directory with a variable Windows ignores

**Severity**: MEDIUM. `node test.js`, the repository's verification entry point, fails on every Windows
machine, though the provider is sound. On Windows the test also never exercised hst-21's guard.

**Status**: Fixed (not reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

`testAncestorProjectFiles` (hst-21) plants skills and an `AGENTS.md` in a folder and sets
`process.env.TMPDIR` to it, so that the provider's working folder is created beneath the planted
files. `os.tmpdir()` reads `TMPDIR` only on POSIX. On Windows it reads `TEMP`, then `TMP`, so the
provider's working folder stayed in the real temporary directory.

## Observed failure

On Windows (Node 26.12.1), once hst-43 let the suite reach it, the test failed at its own
precondition: "The working folder lies under the planted folder".

## Approach

The test now moves the temporary directory with the variables the platform reads: `TEMP` and `TMP` on
Windows, `TMPDIR` elsewhere. It restores each afterwards. What the test proves is unchanged.

## Files changed

- `test-codex-provider.mjs`: `testAncestorProjectFiles`.

## Guard proof

- Without the change the suite fails on Windows at the precondition, as above.
- With the change the precondition holds on Windows, so the test now runs against a working folder
  under the planted files there.
- With `project_root_markers=[]` removed from the provider, the test run alone on Windows fails: "No
  planted skill reaches the turn". (In the whole suite that removal fails earlier, at "Sign-in is read
  with the generation configuration", so the test was run alone to see its own failure.) Restored
  afterwards; `codex-provider.js` is unchanged.
- With hst-43 and this change, `node test.js` passes on Windows, hst-1's junction test included.

## Known gaps

Not run on Linux or macOS in this session (none available here). There the test sets and restores
`TMPDIR` alone, as before.

## Reviewer comments

No reviewer. Found on 2026-12-20 by running `node test.js` on Windows before master was published to
the public mirror.
