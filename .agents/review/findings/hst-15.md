# hst-15: The legacy managed layer can redirect authenticated generation (Codex's M1)

**Severity**: HIGH (as raised by the reviewer; not yet triaged)

**Status**: Held, not triaged: a design question is with the owner. The orchestrating session is asking whether the Codex child gets a home of its own and Codex turns are refused while the host has any system Codex configuration; if so, this finding is expected to stop applying.

**Branch**: — (no work yet)

**Commit**: —

## Evidence

`SYSTEM_POLICY_KEYS` (`codex-provider.js`) does not check `openai_base_url` in `/etc/codex/managed_config.toml`. On Linux, 0.165.0 merges that legacy file after the session flags (`codex-rs/config/src/loader/mod.rs`), so its `openai_base_url` beats the generation's `-c openai_base_url=""` pin. The probe, on its own provider, still passes.

## Predicted observable failure

Generation sends the game prompt and the OpenAI credential to the managed file's base URL. Reviewer's reading of the source; not reproduced here (needs `/etc`).

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — `codereview` second confirmation, read-only, over `542376b..dd708cf`, reviewed SHA `dd708cf030a8b210b0f01d909ee7b9bb54091e9e`, 2026-12-12 19:29:56–19:39:16 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`.
