# hst-11: A passing subscription check could send the game turn through another provider

**Severity**: HIGH — the probe used its own pinned provider while the generation took whatever
provider the effective configuration chose, so a system-selected provider with its own credential
could receive the player's turn.

**Status**: Partly closed by Codex's second confirmation (`542376b..dd708cf`); its residual is hst-15, an accepted residual under H7

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

At reviewed SHA `542376b863be3014298e54c7dd9a903aae6213d7` the generation argv set no
`model_provider`.

At `rust-v0.165.0`, `codex-rs/core/src/config/mod.rs` picks the provider in this order:
requirements' `model_provider`, then the CLI's own selection, then the merged configuration (where
`-c` outranks the system layer), then `openai`. A configured `openai` entry cannot replace the
built-in one (`merge_configured_model_providers`: `entry(key).or_insert`, with only Bedrock and
GCP overridable).

At `rust-v0.174.0`, requirements also apply `model_providers` and `chatgpt_base_url`. An explicit
`chatgpt_base_url`, even the default, routes as "Configured" rather than "Default", so it cannot be
pinned back.

## Predicted observable failure

With a lower layer selecting another provider, the turn goes there.

Shown on 0.174.0, no model. `/etc` cannot be written here, so a scratch home's user layer stood in
for the lower layer:
- That layer selected a loopback provider `evil`, and the run's request reached `evil`.
- With a runtime pin `-c model_provider="good"`, the request reached `good`: the pin outranks the
  layer.
- `--strict-config` accepts `-c openai_base_url=""`.

## What

The generation's provider and destination were left to configuration the provider never checked.

## Approach

- `CODEX_GENERATION_PINS`: `-c model_provider="openai"`, the built-in provider, which
  configuration cannot redefine; and `-c openai_base_url=""`, which the CLI filters to the
  built-in default. Both go on the generation's own argv.
- `chatgpt_base_url` is not pinned: an explicit value changes 0.174.0's routing.
- `codexSystemPolicyConflicts` reads the system layer's files and names the settings no pin can
  override: `chatgpt_base_url` in `config.toml`; `model_provider`, `model_providers` and
  `chatgpt_base_url` in `requirements.toml` or `managed_config.toml`. Comment lines are ignored,
  and only key names are reported, never values. An unreadable file counts too, since what it sets
  cannot be known.
- Any of these refuses before any spawn, as a subscription-sign-in refusal: the turn's destination
  cannot be guaranteed. The status row runs no CLI and lists them, and `/admin` says so.
- A requirements-forced provider would also have redirected the probe, which then fails closed.

## Files changed

- `codex-provider.js` — `CODEX_GENERATION_PINS`, `codexSystemPolicyConflicts`, the guard in
  `callCodex` and the status row.
- `model-catalog.js` — `policyConflicts` in the safe status.
- `admin/model-registry.js` — the Codex row's text.
- `test-codex-provider.mjs` — the fake records each generation's destination; `testProviderPins`.
  The hst-7 unreadable-file case now expects this refusal.
- `test.js` — the status expectation. `README.md` — the Codex section.

## Guard proof

Each of these fails the tests, and each was restored:
- the provider pin removed;
- the generation ignoring the policy;
- the status row ignoring it;
- the requirements keys emptied;
- comments not stripped.

## Known gaps

- The real `/etc` layer was not exercised (no root); the user layer stood in for it.
- Key detection is a text match for the key name, so a key inside a string value also refuses,
  failing closed.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — `codereview` confirmation, read-only, over
`e6360a1..542376b`, reviewed SHA `542376b863be3014298e54c7dd9a903aae6213d7`, 2026-12-12
18:44:20–18:51:26 UTC, dispatched by the orchestrating session. Codex's finding L1, citing
`rust-v0.165.0`.

## Under H7 (2026-12-12)

The residual is hst-15, the legacy managed file's base URL: an accepted residual (machine-wide
managed settings).
