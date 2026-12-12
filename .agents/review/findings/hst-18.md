# hst-18: A selectable skill can escape both the exclusions and the omission count (Codex's M4)

**Severity**: HIGH (as raised by the reviewer; not yet triaged)

**Status**: Held, not triaged: a design question is with the owner. The orchestrating session is asking whether the Codex child gets a home of its own and Codex turns are refused while the host has any system Codex configuration; if so, this finding is expected to stop applying.

**Branch**: — (no work yet)

**Commit**: —

## Evidence

The session captures `skills.paths` once, so a skill installed during a cold probe is missing from generation's exclusions and both fingerprints. The provider's walk can also spend its 50,000-entry allowance in an early hidden directory that 0.165.0's discovery prunes (`ext/skills/src/loader/host.rs`), and stop before a visible skill.

## Predicted observable failure

A player's `$name` brings that skill's body into the turn while the omission count reads zero. Reviewer's reading; not reproduced here.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — `codereview` second confirmation, read-only, over `542376b..dd708cf`, reviewed SHA `dd708cf030a8b210b0f01d909ee7b9bb54091e9e`, 2026-12-12 19:29:56–19:39:16 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`.
