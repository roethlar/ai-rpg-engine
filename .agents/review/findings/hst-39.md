# hst-39: A managed credential-store requirement was missing from the shared-login decision (Codex's T3)

**Severity**: HIGH (as raised by the reviewer). It needs an account with cloud policy that delivers a store requirement, and a different credential in an accessible keyring. Neither is established on the target.

**Status**: Recorded; no fix within H7. On the plan's owner list (item 6e).

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

Confirmed in the 0.165.0 source. A required `cli_auth_credentials_store` replaces the configured value,
the provider's `-c` file pin included (`core/src/config/mod.rs`: `Some(required) => required.value`).
Cloud bundle requirements are composed into those requirements (`config/src/loader/managed_requirements.rs`).
`login status` builds no cloud bundle, so it reads the pinned file store. `exec` fetches the bundle and,
under a `keyring` or `auto` requirement, reads the keyring. If the keyring holds an API or Bedrock key, the
run's forced ChatGPT policy logs out. Keyring deletion also removes the fallback auth file on successful
cleanup (`login/src/auth/storage.rs`). Otherwise the run uses a different credential from the one status
checked.

## Disposition

No fix within H7. The provider cannot see the cloud requirement before `exec` builds it, so nothing
local can refuse in advance. Only a credential store of the service's own would protect the owner's.
Managed allowlists (`allowed_login_methods`, `allowed_chatgpt_workspaces`) filter rather than delete, and
deletion needs a forced mismatch. Item 6 on the owner list now says so, and lists this case as 6e with
its cost. Target: unknown. It depends on whether the account has cloud policy, the open question put to
the owner, and on what the keyring holds, which was not read.

## Reviewer comments

Reviewer: codex / gpt-6.3-astra / max: `codereview` fifth confirmation, read-only, over `bb74e2a..6e15952`, 2026-12-13, dispatched by the orchestrating session at the owner's request for a review on that model; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its suggested record changes were adopted: effective-store changes in item 6, forced mismatches kept separate from managed allowlists, and the target assessment corrected.
