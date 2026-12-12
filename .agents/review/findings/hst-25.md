# hst-25: The end-to-end timeout test's 1,000 ms deadline failed on a loaded machine (Fable's note)

**Severity**: LOW. A flaky verification run, not a product defect; older than the reviewed range.

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

`testTimeoutRetryEndToEnd` (`test-codex-provider.mjs`) set `CODEX_TIMEOUT_MS` to 1,000, the provider's
minimum. Its first generation hangs until that deadline. The retry is a new call with its own 1,000 ms,
and in it the fake CLI must run `--version`, `login status` and the generation, each a fresh Node
process. Fable saw it time out once in a sequential run, and in every concurrent run, at the base too.

## Predicted observable failure

Reproduced here: six focused Codex suites run at once on four cores. Three failed with an uncaught
`TIMEOUT` right after "[AI] Transient codex error (Codex request timed out.). Retrying once...", so
the retry itself had timed out.

## What

The test's deadline left too little room for the retry's own CLI runs under load.

## Approach

The test's deadline is now 5,000 ms. With the same six suites in parallel, 3,000 ms still failed one
run; 5,000 ms failed none. What the test proves is unchanged: the first generation still hangs past any
deadline and leaves a helper that ignores SIGTERM, and the retry still has to start only after that
process group is gone. The cost is about four seconds of suite time, because the first generation hangs
until the deadline.

## Files changed

- `test-codex-provider.mjs`: `testTimeoutRetryEndToEnd`'s `CODEX_TIMEOUT_MS`.

## Guard proof

No new assertion. Six concurrent runs: 1,000 ms failed three, 3,000 ms failed one, and 5,000 ms passed
all six. `node test.js` passes. Under heavier load any deadline can still run out; this one leaves wide
room.

## Reviewer comments

Noted by Fable's `codereview` over `ae367b4..e698eba` as older than the range (see `hst-23`). The fix is the
plainly safe one the orchestrating session allowed: a wider deadline that weakens nothing the test proves.
