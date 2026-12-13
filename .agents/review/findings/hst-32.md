# hst-32: A stable workspace-policy difference can delete the owner's ChatGPT login (Codex's P1)

**Severity**: HIGH (as raised by the reviewer). Neither case needs a mid-call edit. The cloud case needs a cloud-eligible account with a workspace restriction. The local case needs a machine-wide Codex file in a form the matcher misses, overridden by the account's `config.toml`. The target has neither today.

**Status**: Partly fixed (not re-reviewed): the policy guard now reads the bytes its check is keyed to. Both stable cases have no fix within H7 and are on the plan's owner list (item 6). hst-28's claim is corrected.

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

hst-28 claimed that `login status` is always the stricter of the two commands. Confirmed wrong in the
0.165.0 source, in two ways:
- **Cloud.** `exec` installs a cloud bundle loader and enforces the policy it yields (`exec/src/lib.rs`,
  `cloud_config_bundle_loader_for_storage`). `login status` builds its configuration with the default
  loader, which yields no bundle (`config/src/cloud_config_bundle.rs`). So for an eligible account
  whose cloud policy restricts the workspace, status passes, and the first probe's `exec` calls the
  logout path (`login/src/auth/manager.rs`).
- **Local.** Take a system workspace setting the text matcher misses, such as a quoted key. If the
  account's `config.toml` overrides it, status (which reads that file) passes, and `exec` (which ignores
  it) enforces the system value.

There was also an ordering gap. The session's guard ran before `ensureCodexToolCheck`, whose cold catalog
fetch (`debug models`, a spawn) came before the fingerprint the probe is keyed to. A policy appearing
during that fetch was fingerprinted but never checked.

## Approach

The guard now runs inside `ensureCodexToolCheck`, after the catalog and the fingerprint. The
fingerprint is taken again after it, and if it moved the call ends as `CONFIG_CHANGED`. So the policy
checked is the policy the probe is keyed to.

Neither stable case has a fix within H7:
- The cloud case would need status to see the bundle, which 0.165.0 offers no switch for, or a refusal
  while the account has cloud policy.
- The local case needs a sound TOML parse (declined as not small in hst-28) or a refusal.

Both are on the owner list. The cost is stated there: the owner's stored ChatGPT sign-in is deleted with
no concurrent change at all.

## Files changed

- `codex-provider.js`: `ensureCodexToolCheck` (the bracketed guard); the session check no longer runs
  the guard before the catalog.
- `test-codex-provider.mjs`: the fake's `duringCatalog` hook; a policy appearing during a cold catalog
  fetch is refused before any probe or generation.

## Guard proof

With the guard back before the catalog fetch (and gone from `ensureCodexToolCheck`), the test fails:
"Missing expected rejection: A policy appearing during the catalog fetch is refused". Restored, the suite
passes.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated: `codereview` fourth confirmation, read-only, over `c4ecc9f..bb74e2a`, 2026-12-13 00:39:28–00:50:09 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its ordering remedy was adopted. Its semantic parse was declined as not small, as in hst-28. Both stable cases go to the owner list, separated from the local repair, as it asked.
