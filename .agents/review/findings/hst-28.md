# hst-28: The policy disposition understated the cost to the owner's stored login (Codex's N3)

**Severity**: HIGH (as raised by the reviewer). It needs a specific machine-wide Codex configuration; the target has no `/etc/codex`.

**Status**: Partly fixed (not re-reviewed): the policy is checked again before every tool check. The text matcher is kept, because a sound TOML parse is not small. Its false refusals, and the remaining race, are on the plan's owner list.

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

- **No re-check.** `openCodexSession` checked the system policy once, at the start. When the
  configuration changed before the generation, `callCodex` probed again under whatever was there
  (hst-17), with no policy check in between.
- **Login removal.** 0.165.0's `login status` filters the stored credential against its effective
  workspace policy (`login/src/auth/manager.rs`). `exec` loads the stored credential and calls its
  logout path on a mismatch. A mismatching policy that both see stops at status (refused). Deletion
  needs `exec` to see a policy that status did not: one that changed after status, or appeared in the
  instant before `exec`'s start. A stable divergence is not possible here. `exec` reads the system
  layers and `-c` only, and status reads those plus the account's `config.toml`, so status is the
  stricter of the two. The cost is the owner's own stored ChatGPT sign-in, which the owner's own Codex
  use shares.
- **The matcher.** It is regex over text. An inline comment naming a key, or a requirement that agrees
  with the pins (`allowed_login_methods = ["chatgpt"]`), refuses every turn. The Claude Code provider
  has no such matcher, and its documented organisation mismatch exits at start.

## Approach

- **Re-check.** The session's check now runs the policy guard before every tool check, so it also runs
  before the second check after a configuration change. A policy that appears after the first check
  is refused before any probe or generation runs under it. Cost: reading three small files once more
  per check.
- **Parse.** Not small. A sound reading of these keys needs a TOML tokenizer: basic and literal
  strings, both multi-line, escapes, quoted and dotted keys, table headers, inline tables, arrays
  spanning lines. That is new machinery of more than a hundred lines, and Node has no built-in parser.
  The matcher stays, and its false refusals go on the owner list.
- **Race.** What remains: a policy that changes after the last check, or that a cloud bundle brings
  in when the CLI starts. Either can still meet `exec`'s logout path. No switch closes it, because
  0.165.0 has no `exec` option that refuses rather than logs out. Only refusing all Codex turns while
  any system configuration exists would (the two-rules proposal H7 did not adopt). It is on the owner
  list, with its cost.

## Files changed

- `codex-provider.js`: the session's check runs `requireNoSystemPolicyConflict` first.
- `test-codex-provider.mjs`: a login policy appearing after the check is refused before the second
  probe.

## Guard proof

With the re-check removed, the test fails: "Missing expected rejection: A policy change after the check
is refused before anything runs under it". Restored, the suite passes.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated: `codereview` third confirmation, read-only, over `ae367b4..c4ecc9f`, 2026-12-12 23:45:33–23:54:01 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its re-check was adopted. Its parse was declined as not small. The race and the matcher's false refusals are recorded for the owner, with their costs, as it suggested.

## Corrected after Codex's fourth confirmation (hst-32)

The claim above, that a stable divergence is not possible because status is the stricter of the two, is
wrong. `exec` enforces a cloud bundle that status never builds. A system workspace setting the matcher
misses can be overridden for status by the account's `config.toml`, and then enforced by `exec`. Both
delete the login with no concurrent change. A credential switch by the owner after status deletes the
new login too (hst-33). The guard now also reads the same bytes as the check it precedes (hst-32). The
owner list's item 6 is restated with all of these cases.
