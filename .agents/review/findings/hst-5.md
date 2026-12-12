# hst-5: A CLI that rejects one of the provider's switches is reported as "not signed in"

**Severity**: LOW — the provider still fails closed, but every turn and the admin row give the wrong
cause, and the obvious remedy (signing in again) does nothing.

**Status**: Verified (verified by Codex's review over `f19013c..e6360a1`)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

At reviewed SHA `e8a8ad068351d01bc726c73c35b34ca23c88ccf3`: `parseCodexLoginStatus`
(`codex-provider.js`) maps any answer other than the three recorded lines to
`authMethod: 'unknown'`. `requireChatGptSignIn` then raises `SUBSCRIPTION_AUTH_REQUIRED`, and the
admin row says "ChatGPT sign-in required". `login status` runs with the nine `--disable` switches.

## Predicted observable failure

On a CLI version that lacks one of the feature names, every Codex turn fails, non-transient and with
no fallback, saying Codex is not signed in, and `/admin` agrees.

Reproduced on 0.174.0 with an empty scratch `CODEX_HOME`, no model involved:
`codex login status --disable no_such_feature_g2` printed "Error: Unknown feature flag:
no_such_feature_g2" on stderr and exited 1. Fed that output, the provider raised
`SUBSCRIPTION_AUTH_REQUIRED` ("Codex is not signed in through a ChatGPT subscription."), and the
status row carried `signedIn: false, authMethod: 'unknown'`.

## What

An answer the provider does not recognise is evidence that the CLI refused the run's configuration,
not that the account is signed out.

## Approach

`requireChatGptSignIn` raises `CONFIG_REJECTED` ("Codex rejected the provider's configuration.") for
`authMethod: 'unknown'`, before the sign-in check. The error is non-transient, and its message holds
no CLI output. The Codex row's text moved into `codexStatusText` in `admin/model-registry.js`, so it
can be tested; `admin.js` calls it. That text now says "Codex rejected the provider's
configuration." for that answer. The README says what the message means.

## Files changed

- `codex-provider.js` — `requireChatGptSignIn`: the `CONFIG_REJECTED` branch.
- `admin/model-registry.js` — new `codexStatusText`, with the rejected-configuration line.
- `admin/admin.js` — the Codex row uses `codexStatusText`.
- `test-codex-provider.mjs` — the recorded 0.174.0 output and two other unrecognised answers give
  `CONFIG_REJECTED`, stopping before the catalog and the check. The status row carries `unknown`.
- `test.js` — `codexStatusText` cases.
- `README.md` — one sentence on the message.

## Guard proof

- `test-codex-provider.mjs::testSignInAndFailures`, "An unrecognised sign-in answer is reported as
  a rejected configuration". With the provider's new branch removed it fails; restored, it passes.
- `test.js::testAdminModelRegistryUiState`, "An unrecognised sign-in answer reads as a rejected
  configuration, not a missing sign-in (hst-5)". With the new text branch removed it fails;
  restored, it passes.

## Known gaps

The `/admin` page itself was not exercised: the browser suite cannot run on this host.

## Reviewer comments

Reviewer: claude / claude-fable-5-2 / effort not stated / not stated — `codereview` generation
half, read-only, over `9b11bf8..e8a8ad0`, reviewed SHA `e8a8ad068351d01bc726c73c35b34ca23c88ccf3`,
2026-12-12, dispatched by the orchestrating session. Fable's finding G2. Its suggested fix was
adopted.
