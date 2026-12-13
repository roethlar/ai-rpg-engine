# hst-33: The owner switching the shared sign-in during a turn deletes the new sign-in (Codex's P2)

**Severity**: HIGH (as raised by the reviewer). It is reachable on the target with no `/etc/codex` and no business plan: an ordinary concurrent sign-in change by the owner on the service's account.

**Status**: Open: no small fix keeps subscription-only. On the plan's owner list (item 6). The race test now records the deletion.

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

0.165.0's `enforce_login_restrictions` (`login/src/auth/manager.rs`) logs out when
`forced_login_method` is `chatgpt` and the stored sign-in is an API key or a Bedrock key: "ChatGPT login is
required, but an API key is currently being used. Logging out." Logging out deletes the stored
credential. Every provider run pins `forced_login_method="chatgpt"` (hst-12). Suppose the owner switches
the account's shared sign-in to an API key (`codex login --with-api-key`) after a turn's `login status`
passed and before its `exec` starts. That `exec` then deletes the key just stored. The race test modelled
the switch but had no auth file, so it checked only the error mapping.

## Approach

The race test now gives the fake CLI an auth file. It writes the owner's new sign-in at the switch and
asserts that the run deletes it. This is a characterisation of a known cost, not a fix: with the fake's
logout removed, the assertion fails.

No small fix keeps subscription-only:
- Without the pin, that run would go out on the API key. It would be billed to the API, against H1/H3.
- Checking the sign-in again just before the run only narrows the window.
- 0.165.0 has no `exec` option that refuses instead of logging out.

Only a credential store of the service's own would protect the owner's (H7 ruled out a separate home).
It is on the owner list, item 6, stated plainly. The billing question for personal-access-token and
agent-identity sign-ins stays separate (hst-30).

## Files changed

- `test-codex-provider.mjs`: the race test's auth-file fixture and its assertion.

## Guard proof

There is no fix to revert. With the fake CLI's logout removed, the new assertion fails: "The owner's
sign-in stored between the check and the run is deleted by that run (owner list, item 6)". So the
fixture observes the deletion the CLI performs.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated: `codereview` fourth confirmation, read-only, over `c4ecc9f..bb74e2a`, 2026-12-13 00:39:28–00:50:09 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its request was adopted: the storage consequence is in the fixture and on the owner list.
