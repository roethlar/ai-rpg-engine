# hst-26: The account's configuration reached authenticated catalog discovery (Codex's N1)

**Severity**: HIGH (as raised by the reviewer): a stable setting in the owner's own `config.toml` could send the account's credential to another destination.

**Status**: Partly fixed (not re-reviewed): the destination is pinned. The static-catalog half has no fix within H7 and is on the plan's owner list.

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

`loadCatalog` ran `codex debug models` with the shared switches but without the generation's provider
pins. 0.165.0's `run_debug_models_command` (`cli/src/main.rs`) builds the account's configuration with
`ConfigBuilder::default()`: it has no `--ignore-user-config`, and the `-c` overrides win. With a ChatGPT
sign-in it requests the catalog online if uncached, from the configured provider and ChatGPT base URL
(`model-provider/src/provider.rs`, `models_endpoint.rs`). A `model_catalog_json` in that file makes a
`StaticModelsManager` authoritative, and no `-c` value can unset that key.

## Predicted observable failure

- **Destination.** An account `config.toml` naming another `model_provider`, `openai_base_url` or
  `chatgpt_base_url` sends the account's bearer to that destination before the loopback check starts.
  Not reproduced: it needs a real ChatGPT sign-in. A synthetic API-key sign-in fetched nothing online on
  0.174.0, with or without the pins.
- **Static catalog.** Reproduced on 0.174.0 in a scratch home. A `model_catalog_json` naming a
  one-model file whose `model_messages.instructions_template` held a synthetic marker came back from
  `debug models` with the marker, under all three pins. The provider's rewrite keeps that field, so the
  text would reach game turns. (Its `base_instructions` were regenerated, and that marker did not
  survive.)

## Approach

`debug models` now gets the generation's pins (`model_provider="openai"`, `openai_base_url=""`) and
`chatgpt_base_url` at 0.165.0's default (`chatgpt_base_url.unwrap_or("https://chatgpt.com/backend-api/")`,
`core/src/config/mod.rs`). A configured `openai` entry cannot replace the built-in one
(`merge_configured_model_providers`). The account's own models (for example `gpt-reserve`) still come
from the online catalog fetched with its sign-in.

0.174.0 routes an explicit `chatgpt_base_url`, even the default, as "Configured" (hst-11). That is why the
generation does not pin it. For the catalog request the destination stays OpenAI's default, but the
0.174.0 routing difference is not verified with a real sign-in. Phase 2's `codexPreflight` on the
host's 0.165.0 exercises the pinned fetch.

The static half cannot be closed by a switch. It is on the plan's owner list.

## Files changed

- `codex-provider.js`: `CODEX_CATALOG_PINS`; `loadCatalog`.
- `test-codex-provider.mjs`: the fake's catalog destination (the account's `config.toml`, `-c`
  winning); `testCatalogDiscoveryPins`; the exact catalog argv.
- `README.md`.

## Guard proof

With the pins removed (and the exact-argv expectation with them), `testCatalogDiscoveryPins` fails:
"The catalog request ignores the account's provider and addresses". Restored, the suite passes.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated: `codereview` third confirmation, read-only, over `ae367b4..c4ecc9f`, 2026-12-12 23:45:33–23:54:01 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its remedy was adopted for the destination. For the catalog source, no switch keeps the account's static catalog out while keeping the account's own models, so it goes to the owner.
