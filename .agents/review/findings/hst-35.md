# hst-35: The last tool probe could run after the last skill comparison (Codex's P4)

**Severity**: MEDIUM (as raised by the reviewer). It needs a configuration change that triggers a second probe, plus a concurrent skill installation.

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

hst-29 compared the skill listing after the call's first tool check. A changed system fingerprint then
triggers a second `session.check(model)`, after that comparison. A skill installed during the second
probe was neither turned off nor counted for the turn. `codexPreflight` rescanned after its probe but
never compared, so it could report success where a game call would retry.

## Approach

The comparison is now a session step, `requireSameSkills`, that runs after the last probe. In
`callCodex` it runs after the second-check block, just before the generation. `codexPreflight` runs it
after each model's probe, so a change there becomes that model's `CONFIG_CHANGED`. The instructions
notice no longer scans skills. It names instruction files only, so there is no extra scan.

## Files changed

- `codex-provider.js`: `openCodexSession` (`requireSameSkills`), `callCodex`, `codexPreflight`.
- `test-codex-provider.mjs`: `testSkillInstalledDuringCheck` adds two cases. In the first, a call whose
  stored check is invalidated mid-call runs a second probe, and a skill is installed during that probe.
  The second is the host check.

## Guard proof

- With the comparison moved back before the second probe, the test fails: "Missing expected rejection: A
  skill installed during the second probe ends the call too".
- With the preflight's comparison removed, it fails: "A skill installed during the host check fails it,
  as it would end a game call".

Restored, the suite passes.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated: `codereview` fourth confirmation, read-only, over `c4ecc9f..bb74e2a`, 2026-12-13 00:39:28–00:50:09 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its remedy was adopted: compare after the final probe, share it with the preflight, and exercise the second-probe ordering.
