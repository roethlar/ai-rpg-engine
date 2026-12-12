# hst-6: The tool check's provider hid image generation, which the real ChatGPT provider offers

**Severity**: HIGH — it breaks H5: the check could record no tool while a real game turn offered
`image_gen`, whose calls act on the owner's subscription.

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

At reviewed SHA `e6360a1783d7f9b1829f96e50e01f1251c527951`, `toolCheckProviderArgs`
(`codex-provider.js`) defined a custom provider with no OpenAI authentication, and
`CODEX_CONFIG_SWITCHES` left `image_generation` on. The image extension offers its tool only when
the provider is OpenAI's own, sets `requires_openai_auth`, or uses OpenAI actor authorisation
(`codex-rs/ext/image-generation/src/extension.rs` at `rust-v0.174.0`; the same condition at
`rust-v0.165.0`).

## Predicted observable failure

Signed in with ChatGPT on an image-capable model, the check passes while the game turn's request
offers `image_gen`.

Reproduced on 0.174.0 without a model: the real CLI ran against the loopback stub under the
owner's sign-in (the stub records header names, never values), with the A5 configuration plus
`requires_openai_auth = true`. Its request carried `image_gen{imagegen}` for `gpt-6.2-sol` and
`gpt-6.2-astra`; without that setting it carried none. C2's earlier "no tool" result is corrected
in the plan: live turns 1–3 would have offered it.

## What

The check did not preserve the authentication semantics that decide part of the tool list, and the
configuration did not turn image generation off.

## Approach

- `--disable image_generation` joins the switches.
- The check's provider declares `requires_openai_auth = true` (the account's own sign-in, so the
  in-process endpoint receives the bearer token and discards it) and
  `supports_standalone_web_search = true`, the other provider-identity gate a custom provider can
  claim.
- History notes reach only OpenAI's own provider, which no stub can be, so they are closed
  explicitly: `--disable token_budget`, and the catalog rewrite sets `token_budget = null` and
  `node_repl_disabled = true`.
- Pointing the built-in provider at the stub (`chatgpt_base_url`) was tried and failed at ChatGPT's
  workspace-routing step, so it is not used.

## Files changed

- `codex-provider.js` — the two switches, the catalog fields, the check provider's settings.
- `test-codex-provider.mjs` — the fake CLI offers `imagegen` under OpenAI authentication unless
  the switch is present. New gate case: a CLI on which the image switch has no effect is refused.
  The check provider's settings, the new switches and the catalog fields are asserted.

## Guard proof

Each of these fails the tests, and each was restored:
- the image switch removed;
- the check provider without `requires_openai_auth`, caught by "A CLI still offering image
  generation is unavailable" even with the argv assertion also removed;
- `token_budget` left in the catalog.

On the real CLI (0.174.0, signed in, stub endpoint, no turn), the module's check passes for all 12
account models and fails, naming `image_gen`, when the switch is stripped.

## Known gaps

- A tool gated on the provider being exactly OpenAI's (as history notes are) cannot be seen by any
  stub check. Live turns cannot see it either, since the vendor request is TLS. Explicit switches
  are the only control, so a new such tool in a later CLI would go unseen.
- 0.165.0 was checked by source only: its gate is the same, and every new switch and key exists
  there. The plan's phase-2 step runs the check on the host.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — `codereview` generation half, read-only, over
`f19013c..e6360a1`, reviewed SHA `e6360a1783d7f9b1829f96e50e01f1251c527951`, 2026-12-12
18:09:08–18:16:20 UTC, dispatched by the orchestrating session. Codex's finding K1. Its suggested
fix was adopted, and the real-CLI check verifies the regression on 0.174.0. Codex asked for
verification on 0.165.0; that is the phase-2 step.
