# hst-41: The cloud cache's first creation failed a host check that would otherwise pass (Codex's T5)

**Severity**: MEDIUM (as raised by the reviewer). It needs an account with cloud policy and no cached bundle; whether the target's account has cloud policy is unknown (the owner list's open question).

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

The fingerprint tells an absent cache from a present one. On an account with cloud policy and no cached
bundle, the first probe's CLI fetches the bundle and writes the cache, even an empty one, before it
reduces an empty bundle to no policy (0.165.0 `cloud-config/src/service.rs`,
`config/src/cloud_config_bundle.rs`). The post-probe comparison then threw `CONFIG_CHANGED`. So the
deployment check failed, and a game call spent its one retry.

## Approach

`codexPreflight` notes whether a cache existed before the check. If the check fails with
`CONFIG_CHANGED`, no cache existed before and one exists now, it runs one fresh check under the
published bundle. That check repeats the policy guards before and after the catalog, the fingerprint
bracket and the tool probe. Any other change still fails, as does a change while a cache already
existed or a second change. Game calls are unchanged: AIClient's one retry covers them.

## Files changed

- `codex-provider.js`: `codexPreflight`.
- `test-codex-provider.mjs`: `cloudCache`, a cache shaped as 0.165.0 writes it. Three cases in
  `testPreflight`: the first creation during the probe (one fresh check, passes); a renewal (no second
  check, passes, per hst-34); and a policy change in an existing cache (fails, no second check).

## Guard proof

- Without the fresh check, the first-creation case fails: "The cache's first creation during the probe is
  followed by one fresh check, which passes".
- With the fresh check not limited to a first creation, the policy-change case fails: "A policy change in
  an existing cache during the probe still fails, with no second check".

Restored, the suite passes.

## Reviewer comments

Reviewer: codex / gpt-6.3-astra / max: `codereview` fifth confirmation, read-only, over `bb74e2a..6e15952`, 2026-12-13, dispatched by the orchestrating session at the owner's request for a review on that model; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its remedy was adopted, with first creation tested separately from renewal.
