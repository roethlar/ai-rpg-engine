# hst-12: An inherited login policy could make a run delete the account's stored login

**Severity**: HIGH — `codex exec` logs the account out (removes its stored credentials) when the
login does not match the effective login policy. With the account's own Codex home that is the
owner's sign-in.

**Status**: Partly closed by Codex's second confirmation (`542376b..dd708cf`); its residuals are hst-16 and hst-17, handled under H7

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

At reviewed SHA `542376b863be3014298e54c7dd9a903aae6213d7` no command pinned
`forced_login_method`. At `rust-v0.165.0`:
- `codex-rs/exec/src/lib.rs` calls `enforce_login_restrictions` before any request.
- `codex-rs/login/src/auth/manager.rs` logs out on a method or workspace mismatch
  (`logout_with_message`).
- The method comes from the merged configuration alone (`cfg.forced_login_method`).
- `login status` loads the login without enforcing anything.

Codex's scenario: a system layer requires API logins, the account's user layer selects ChatGPT,
and the store holds a ChatGPT login. Status (user layer included) passes, and the first `exec`
(user layer ignored) logs the ChatGPT login out.

## Predicted observable failure

A run starts under a policy its login does not meet and deletes the login.

Shown on 0.174.0 with a synthetic API-key login in a scratch home, and a lower (user) layer
forcing `chatgpt` standing in for the system layer:
- `exec` printed "ChatGPT login is required, but an API key is currently being used. Logging
  out." and the login was gone.
- With a runtime pin matching the login, it survived.
- `login status` under the same lower layer said "Not logged in" and deleted nothing.

## What

The provider started runs without knowing the policy they would enforce.

## Approach

- `-c forced_login_method="chatgpt"` joins the switches of every Codex command. The effective
  policy of each run is then known before it starts, and a lower layer cannot change it. A run
  starts only after `login status`, under the same pin and store, has said ChatGPT. A login the
  policy does not accept reads as "Not logged in" and is refused before any `exec` exists to log
  it out.
- Where the system layer sets a policy the pin would override, the provider refuses (a
  subscription-sign-in refusal, before any spawn) rather than overriding an administrator. The
  cases: in `config.toml`, a `forced_chatgpt_workspace_id`, or a `forced_login_method` other than
  `chatgpt`; in requirements, `forced_login_method`, `forced_chatgpt_workspace_id`,
  `allowed_login_methods`, `allowed_chatgpt_workspaces` or `cli_auth_credentials_store`.
- This supersedes hst-10's choice not to pass `forced_login_method`: the log-out it found is now
  impossible without a race.

## Files changed

- `codex-provider.js` — the pin; the policy keys and the login-method value test.
- `test-codex-provider.mjs` — the fake applies the recorded policy rules (status reports a
  mismatching login as absent; `exec` deletes it) with a hidden lower layer; `testLoginPolicy`.
  The pin is asserted on every command.
- `README.md` — the Codex section.

## Guard proof

Each of these fails the tests, and each was restored:
- the pin removed;
- the workspace key unchecked;
- the system login-method test dropped;
- the requirements login keys unchecked.

On the real CLI the owner's sign-in passes under the pin. A synthetic API-key login reads "Not
logged in" and survives.

## Known gaps

- A race remains: a login switched to an API key between `login status` and the run's start would
  be logged out by that run. It needs the account's own `codex login` at that instant. A Codex home
  of the service's own (the open owner question) removes the owner's login from reach.
- An enterprise cloud bundle's requirements could add login constraints that no file shows (hst-7
  checks such homes afresh on every call, but cannot read them).
- The real `/etc` layer was not exercised.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — as in `hst-11`. Codex's finding L2. Its
second suggestion was adopted: verify the effective exec policy before starting a process that can
remove credentials. The policy is pinned and checked first, and admin policies are refused, not
overridden.

## Under H7 (2026-12-12)

The residuals are hst-16 (the policy matcher's misses are accepted; the matcher is kept) and hst-17 (an
accepted residual).
