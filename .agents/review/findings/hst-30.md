# hst-30: Personal-access-token and access-token sign-ins were reported as a rejected configuration (Codex's N5)

**Severity**: MEDIUM (as raised by the reviewer): every turn fails for that account setup, and the operator is sent toward the wrong cause.

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

0.165.0's `codex login status` (`cli/src/login.rs`, `run_login_status`) prints, with exit 0:
- "Logged in using personal access token";
- "Logged in using access token" (agent identity);
- "Logged in using workload identity";
- "Logged in using Amazon Bedrock API key";
- "Logged in using Amazon Bedrock AWS access keys".

0.174.0 has the same lines. `parseCodexLoginStatus` recognised none of them. It mapped them to `unknown`,
so `requireChatGptSignIn` raised `CONFIG_REJECTED` ("Codex rejected the provider's configuration").

## Predicted observable failure

With such a sign-in, every turn and the `/admin` row say the configuration was rejected. In fact
the sign-in is the wrong kind.

## Approach

Each recorded line is recognised exactly: `personal-access-token`, `access-token`, or `other` for the
workload-identity and Bedrock lines. Each is refused as `SUBSCRIPTION_AUTH_REQUIRED`, with the sign-in named
("Codex is signed in with a personal access token; game turns need a ChatGPT subscription sign-in."). An
API-key sign-in is now named the same way. `/admin` says which sign-in is refused. The subscription-only rule
stays (H1/H3), pending evidence on how these sign-ins are billed. Unrecorded lines still read as a rejected
configuration (hst-5).

## Files changed

- `codex-provider.js`: `parseCodexLoginStatus`, `requireChatGptSignIn`.
- `model-catalog.js`: the status's allowed sign-in methods.
- `admin/model-registry.js`: `codexStatusText`.
- `test-codex-provider.mjs`, `test.js`: the five lines, the refusal before any catalog or check, its
  message, and the `/admin` text.
- `README.md`.

## Guard proof

With the recognition removed, the test fails: "Logged in using personal access token". Restored, it
passes.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated: `codereview` third confirmation, read-only, over `ae367b4..c4ecc9f`, 2026-12-12 23:45:33–23:54:01 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its suggestion was adopted: recognise both statuses and keep subscription-only enforcement. hst-10's record is corrected with it.

## Corrected after Codex's fourth confirmation

The approach overstated the naming. Personal-access-token, access-token and API-key sign-ins are named in
the refusal and in `/admin`. The workload-identity and both Bedrock lines map to one generic category,
`other`. Its refusal reads "Codex is signed in with a sign-in other than ChatGPT", and `/admin` says
"this kind of sign-in is refused". Each is still recognised and refused, never read as a rejected
configuration. The code is unchanged; the record is corrected.
