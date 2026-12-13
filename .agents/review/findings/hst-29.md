# hst-29: Two account-file races were recorded as exposures the Claude Code provider shares (Codex's N4)

**Severity**: MEDIUM (as raised by the reviewer). Both need the owner's own Codex files to change during a call; neither was observed on the target.

**Status**: Skill half fixed (not re-reviewed). The remaining intervals, for a skill and for a `.env`, are on the plan's owner list.

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

- **Skill.** `openCodexSession` lists the host skills once. `callCodex` then rescanned them after the
  tool check (inside `inspectCodexAccountFiles`) but used that scan only for the instructions notice.
  So a skill installed during a cold probe was neither turned off nor counted for that turn.
- **`.env`.** The runner checks for a Codex-home `.env` before and after every spawn. A file appearing
  between the pre-spawn check and the native process's own start is loaded by that process (0.165.0
  `arg0/src/lib.rs`). The post-check can discard the reply, but the child has already used the
  environment.

The Claude Code provider has neither window. Its generation turns every skill off on its own command
line, and it reads no account-home `.env`. So these are Codex-specific, not shared, residuals, and the
earlier H7 disposition is corrected.

## Approach

The listing taken after the check is now compared with the session's: the same fitted paths and the
same omission count. A difference ends the call with the existing transient `CONFIG_CHANGED`. AIClient
retries that once, and the retry's new session turns the new skill off. The same listing feeds the
instructions notice, so there is no extra scan.

What remains is a skill installed after that comparison, before the generation's native start, and the
`.env` interval. Each is the instant between the provider's last look and the CLI's start. No switch
closes either: Codex has no switch that turns every skill off, and none that skips the `.env`. Only a
separate home or a refusal would. Both are on the plan's owner list.

## Files changed

- `codex-provider.js`: `callCodex` (the comparison); `inspectCodexAccountFiles` takes the listing.
- `test-codex-provider.mjs`: the fake's `duringCheck` hook; `testSkillInstalledDuringCheck`.

## Guard proof

With the comparison removed, the test fails: "Missing expected rejection: A skill installed during the
check ends the call as a configuration change". Restored, the suite passes.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated: `codereview` third confirmation, read-only, over `ae367b4..c4ecc9f`, 2026-12-12 23:45:33–23:54:01 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its skill remedy, reusing the fresh scan and acting on a change, was adopted, through the existing configuration-change retry. The `.env` interval and the skill interval that remains are recorded for the owner, as it suggested.
