# hst-15: The legacy managed layer can redirect authenticated generation (Codex's M1)

**Severity**: HIGH (as raised by the reviewer); accepted under H7: machine-wide managed settings

**Status**: Accepted residual under H7 (not fixed)

**Branch**: — (no work yet)

**Commit**: —

## Evidence

`SYSTEM_POLICY_KEYS` (`codex-provider.js`) does not check `openai_base_url` in `/etc/codex/managed_config.toml`. On Linux, 0.165.0 merges that legacy file after the session flags (`codex-rs/config/src/loader/mod.rs`), so its `openai_base_url` beats the generation's `-c openai_base_url=""` pin. The probe, on its own provider, still passes.

## Predicted observable failure

Generation sends the game prompt and the OpenAI credential to the managed file's base URL. Reviewer's reading of the source; not reproduced here (needs `/etc`).

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — `codereview` second confirmation, read-only, over `542376b..dd708cf`, reviewed SHA `dd708cf030a8b210b0f01d909ee7b9bb54091e9e`, 2026-12-12 19:29:56–19:39:16 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`.

## Under H7 (2026-12-12)

`/etc/codex/managed_config.toml` is a machine-wide managed file that only root writes. H7 names
machine-wide and managed settings as accepted residuals. The Claude Code provider has the same
exposure: Claude Code's managed settings outrank its command line and are read whatever the setting
sources (Agent SDK documentation, "What settingSources does not control"), and they can set its
environment, its endpoint included. Not fixed. The provider's existing refusals for that file (its
provider and login-policy keys) stay. Extending them to `openai_base_url` would be further guarding
beyond Claude Code's, which H7 does not ask for.
