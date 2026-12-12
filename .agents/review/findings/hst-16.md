# hst-16: Policy is matched as text, not parsed as TOML (Codex's M2)

**Severity**: HIGH (as raised by the reviewer; not yet triaged)

**Status**: Held, not triaged: a design question is with the owner. The orchestrating session is asking whether the Codex child gets a home of its own and Codex turns are refused while the host has any system Codex configuration; if so, this finding is expected to stop applying.

**Branch**: — (no work yet)

**Commit**: —

## Evidence

`codexSystemPolicyConflicts` matches key names by regex. A quoted TOML key (`"forced_chatgpt_workspace_id"`) slips past it, while an inline comment naming a key, or a compatible rule (an `allowed_login_methods` allowing only ChatGPT), refuses.

## Predicted observable failure

A quoted workspace restriction reaches `exec`'s workspace enforcement, which removes the stored login; compatible or commented configuration disables every turn. Reviewer's reading; not reproduced here.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — `codereview` second confirmation, read-only, over `542376b..dd708cf`, reviewed SHA `dd708cf030a8b210b0f01d909ee7b9bb54091e9e`, 2026-12-12 19:29:56–19:39:16 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`.
