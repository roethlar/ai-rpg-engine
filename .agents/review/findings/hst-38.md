# hst-38: A cold authenticated catalog request could come before the moved policy guard (Codex's T2)

**Severity**: HIGH (as raised by the reviewer). Introduced by `bf662ff` (hst-32). It needs a concurrent administrator change, a suitable provider definition and an uncached catalog; the target has no such setup.

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

hst-32 moved the per-check policy guard from before `ensureCodexToolCheck` to after its catalog fetch.
The only earlier guard then ran at session open, before the version, sign-in and skill scan. Take a
`model_provider` requirement that appears in that interval and selects a custom provider with OpenAI
authentication. On a cold catalog, `debug models` sends its authenticated request to that provider before
the provider refuses the policy. 0.165.0 selects a required provider first, and its catalog client builds
the request from the selected provider (`core/src/config/mod.rs`, `model-provider/src/models_endpoint.rs`).

## Approach

The guard before the catalog request is restored in the session's check, and the hst-32 guard after it
stays, bracketed by the fingerprint. Both sides of the catalog request are now tested.

## Files changed

- `codex-provider.js`: the session's check runs the guard first again.
- `test-codex-provider.mjs`: the fake's `afterLogin` hook. A policy appearing after the sign-in check,
  before a cold catalog fetch, is refused with only `--version` and `login` run.

## Guard proof

- Without the guard before the request, the new case fails: "before the catalog request is sent".
- Without the guard after it, the hst-32 case fails: "Missing expected rejection: A policy appearing during
  the catalog fetch is refused".

Restored, the suite passes.

## Reviewer comments

Reviewer: codex / gpt-6.3-astra / max: `codereview` fifth confirmation, read-only, over `bb74e2a..6e15952`, 2026-12-13, dispatched by the orchestrating session at the owner's request for a review on that model; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its remedy was adopted.
