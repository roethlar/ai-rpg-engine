# hst-20: Large skill inventories block the event loop (Codex's M6)

**Severity**: MEDIUM (as raised by the reviewer; not yet triaged)

**Status**: Held, not triaged: a design question is with the owner. The orchestrating session is asking whether the Codex child gets a home of its own and Codex turns are refused while the host has any system Codex configuration; if so, this finding is expected to stop applying.

**Branch**: — (no work yet)

**Commit**: —

## Evidence

`fitCodexSkills` re-encodes every retained path for each candidate, about 120 MB of serialisation per fit once near the cap with 1,000 more entries, and a turn fits twice.

## Predicted observable failure

Ordinary turns and admin status requests occupy Node's event loop on a large installation. Reviewer's reading; not reproduced here.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — `codereview` second confirmation, read-only, over `542376b..dd708cf`, reviewed SHA `dd708cf030a8b210b0f01d909ee7b9bb54091e9e`, 2026-12-12 19:29:56–19:39:16 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`.
