# hst-10: The sign-in check and the generation could read different credential stores

**Severity**: HIGH — the subscription-only rule could be checked against one store and a turn run on
another: refused despite a valid sign-in, or run on an API-key login after the ChatGPT check passed.

**Status**: Partly closed by Codex's second confirmation (`542376b..dd708cf`); its residual is an accepted residual under H7 (not fixed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

At reviewed SHA `e6360a1783d7f9b1829f96e50e01f1251c527951`, `requireChatGptSignIn` ran
`codex login status`. That command reads the account's `config.toml`, having no
`--ignore-user-config`. The generation's `codex exec --ignore-user-config` does not read it. Neither
pinned `cli_auth_credentials_store`. Both tags offer `file` (the default), `keyring`, `auto` and
`ephemeral` (`config.schema.json`), and `login status` loads auth through its configuration
(`cli/src/login.rs`).

## Predicted observable failure

With the account's configuration selecting another store, `login status` and `exec` see different
logins.

Reproduced on 0.174.0, no model, scratch Codex home, no keyring touched:
- `config.toml` selected the `ephemeral` store, and the file store held a synthetic API key.
- `codex login status` said "Not logged in".
- `codex exec --ignore-user-config` authenticated a loopback OpenAI-authenticated provider with
  exactly that synthetic key.

Also observed: `-c forced_login_method="chatgpt"` refused the key, then logged out, deleting the
stored login. On the owner's own Codex home that could sign the owner out, so it is not used.

## What

The provider's sign-in check did not read the credentials the generation uses, and nothing in the
generation's own context enforced a ChatGPT sign-in.

## Approach

- `-c cli_auth_credentials_store="file"` joins the switches, so `login status`, `debug models`, the
  check and the generation all read the same store.
- Subscription authentication is now also enforced inside the CLI's run. The check's endpoint
  records header names (never values). The check refuses with `SUBSCRIPTION_AUTH_REQUIRED`, and
  stores nothing, unless every request carried both `authorization` and `chatgpt-account-id`.
  Recorded on 0.174.0: a ChatGPT sign-in sends both, while an API key sends the token alone.
- The README says the sign-in must be in the file store, and that `forced_login_method` is never
  passed.

## Files changed

- `codex-provider.js` — the pinned store; header names in the check endpoint; the sign-in
  requirement in `runToolCheck`.
- `test-codex-provider.mjs` — the fake CLI authenticates the check per `execAuth`. A status of
  ChatGPT with a run on an API key, or on no sign-in, is refused and not stored. The pinned store
  is asserted on every CLI call, and `forced_login_method` is asserted absent. The end-to-end fake
  sends a ChatGPT sign-in's headers.
- `README.md` — the Codex section.

## Guard proof

Each of these fails the tests, and each was restored:
- the store not pinned;
- no sign-in check in the run;
- a bearer token alone accepted.

On the real CLI, the owner's sign-in passes with the pinned store. The module's check, run directly
on the scratch home holding a synthetic API key, refused with `SUBSCRIPTION_AUTH_REQUIRED`.

## Known gaps

- A sign-in kept only in the system keyring is not seen: the provider reads only the file store.
- The in-run check happens when the tool check runs (stored for a passing configuration). Later
  calls rely on the pinned-store `login status`, which now reads the same store as `exec`.
- The keyring path itself was not exercised, by instruction.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — as in `hst-6`. Codex's finding K5. Its
approach was adopted (one store explicitly, and subscription authentication enforced in the
generation context) without `forced_login_method`, whose log-out was found here.

## Reopened (Codex's confirmation over `e6360a1..542376b`)

**Residual:** the header check ran only on the probe. A cache hit skipped it, and the probe was a
different process with a different provider from the generation's.

**Fix:** the check is now bound to the generation's own run.
- hst-11 pins the generation's provider to OpenAI's built-in one.
- hst-12 pins `forced_login_method="chatgpt"` on every command, so the run itself refuses any
  login that is not ChatGPT, on a cache hit too.
- That refusal (stderr "ChatGPT login is required …", no events) is now reported as
  `SUBSCRIPTION_AUTH_REQUIRED`, not as a generic failure.

**Test:** a stored pass, then a login switched to an API key right after status said ChatGPT. The
generation's own run is refused with no probe in that call, and its argv carries both pins.
Overriding the pin in the generation's argv, or dropping the mapping, fails it. The keyring-only
consequence stands.

## Under H7 (2026-12-12)

Accepted residual. The `chatgpt` login policy also admits the ChatGPT account's personal-access-token
and agent-identity logins. They are the account's own ChatGPT sign-ins, not API keys. So they meet
H7's "signed in with a subscription" as Claude Code's check does: that check accepts any `claude.ai`
login. Assumption, not verified: such logins draw on the ChatGPT plan, not API billing.

## Corrected after Codex's third confirmation (hst-30)

The H7 note above overstated the admission. In steady state, the per-call `codex login status` gate
refuses personal-access-token and access-token sign-ins: they were read as a rejected configuration, and
since hst-30 as a refused sign-in. Only `exec`'s inner `chatgpt` policy would admit them. So the residual is
narrower: credentials replaced with one of those sign-ins between the status check and `exec`'s start. That
is the owner's own sign-in changing between check and turn. The Claude Code provider is exposed the same
way: its generation uses whatever sign-in is present after its `claude auth status` check. It remains an
accepted residual. Whether those sign-ins draw on the ChatGPT plan is still not verified.

## Corrected after Codex's fourth confirmation

Both providers see a sign-in that changes after the status check. Codex has a consequence the Claude
Code provider lacks: the run's pinned ChatGPT policy logs out, deleting the replacement sign-in
(hst-33). That consequence is Codex-specific and on the plan's owner list (item 6).
