# hst-20: Large skill inventories block the event loop (Codex's M6)

**Severity**: MEDIUM (as raised by the reviewer); accepted under H7: a cost of the built exclusions, not an isolation gap

**Status**: Accepted implementation cost (not fixed); corrected after Codex's third confirmation: Codex-specific, not shared

**Branch**: — (no work yet)

**Commit**: —

## Evidence

`fitCodexSkills` re-encodes every retained path for each candidate, about 120 MB of serialisation per fit once near the cap with 1,000 more entries, and a turn fits twice.

## Predicted observable failure

Ordinary turns and admin status requests occupy Node's event loop on a large installation. Reviewer's reading; not reproduced here.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — `codereview` second confirmation, read-only, over `542376b..dd708cf`, reviewed SHA `dd708cf030a8b210b0f01d909ee7b9bb54091e9e`, 2026-12-12 19:29:56–19:39:16 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`.

## Under H7 (2026-12-12)

A cost of the exclusions that stand in for Claude Code's single skills switch, not a gap in
isolation. Fitting is quadratic in the number of skills: each fit re-encodes the kept list once per
skill, and a turn fits twice. That is negligible at the inventory sizes the README asks for, and
heavy only near the argument budget (about a thousand skills). Since hst-18, hidden folders such as
a `.git` no longer count. H7 keeps built safeguards and adds no machinery, so it stays as built.

## Corrected after Codex's third confirmation

Codex disputed "shared": the Claude Code provider passes one fixed switch and has no such cost. That
is right, and the plan's summary is qualified. The disposition stands as an accepted implementation
cost of the per-path exclusions, not a parity residual. On the target host (5 skills) it is
negligible.
