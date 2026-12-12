# hst-19: The host check gave all models one game turn's deadline (Codex's M5)

**Severity**: MEDIUM — on a slow host, or with a shorter `CODEX_TIMEOUT_MS`, each model could pass
alone while a later one got as little as a millisecond and failed the deployment check, a false
failure.

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

At reviewed SHA `dd708cf030a8b210b0f01d909ee7b9bb54091e9e`, `codexPreflight` opened one
`openCodexSession`, whose deadline is one turn's `CODEX_TIMEOUT_MS`, and probed every requested
model in turn against what was left of it.

## Predicted observable failure

The second and later models' probes start with only what earlier ones left.

Shown with the restored shared-session loop and a test fake: `CODEX_TIMEOUT_MS=1000`, and three
probes of 600 ms each. The second probe started with under 400 ms, was killed as a timeout, and the
check failed ("Three slow probes each pass within a turn-length deadline").

## What

The host check did not give each model what a game turn gives it.

## Approach

`codexPreflight` opens a fresh session for each model, as every game turn opens its own. So each
model gets a turn's whole deadline, and its own policy check, `.env` guard, version and sign-in. A
session that cannot open, for any model, returns that refusal as the report's error. The cost is
one `--version` and one `login status` per model.

## Files changed

- `codex-provider.js` — `codexPreflight`.
- `test-codex-provider.mjs` — the fake's `probeDelayMs` (a probe killed when its remaining deadline
  is shorter); three slow probes in `testPreflight`.

## Guard proof

With the old shared-session loop restored, the three-slow-probes case fails. Restored, it passes.
The test also asserts that every probe starts with over 800 of its 1,000 ms, and that the sign-in
is read once per model.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — `codereview` second confirmation, read-only, over `542376b..dd708cf`, reviewed SHA `dd708cf030a8b210b0f01d909ee7b9bb54091e9e`, 2026-12-12 19:29:56–19:39:16 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Codex's finding M5. Its suggestion to open the session per model was adopted.
