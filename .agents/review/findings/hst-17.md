# hst-17: A changed configuration can become the new baseline without the policy guard (Codex's M3)

**Severity**: HIGH (as raised by the reviewer; not yet triaged)

**Status**: Held, not triaged: a design question is with the owner. The orchestrating session is asking whether the Codex child gets a home of its own and Codex turns are refused while the host has any system Codex configuration; if so, this finding is expected to stop applying.

**Branch**: — (no work yet)

**Commit**: —

## Evidence

`openCodexSession` checks policy once, before the version and sign-in; the fingerprint taken later accepts whatever bytes are there. With a managed-cloud cache marker the local digest is `null`, so a readable local MCP edit between probe and generation is not seen.

## Predicted observable failure

A policy edit mid-call can let the probe run under a workspace restriction that removes the login, or let a tool reach the model. Needs a concurrent edit. Reviewer's reading; not reproduced here.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — `codereview` second confirmation, read-only, over `542376b..dd708cf`, reviewed SHA `dd708cf030a8b210b0f01d909ee7b9bb54091e9e`, 2026-12-12 19:29:56–19:39:16 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`.
