# hst-8: The native CLI loads the Codex home's `.env` past the provider's environment filter

**Severity**: HIGH — a credential or endpoint variable there (`OPENAI_API_KEY`, `OPENAI_BASE_URL`,
`OPENAI_PROJECT` …) reaches the CLI although the provider passes it only four variables, which
undoes the plan's explicit-environment, subscription-only rule.

**Status**: Partly closed by Codex's second confirmation (`542376b..dd708cf`). Under H7: the unset-home residual is fixed and the late-`.env` residual is an accepted residual (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: `e35148a` (the refusal while the Codex home holds a `.env`), `3a19ec6` (the check before and after every spawn, after Codex's confirmation reopened it), `e4c781a` (the account-home fallback for an unset `HOME`, under H7)

## Evidence

At reviewed SHA `e6360a1783d7f9b1829f96e50e01f1251c527951`, `codexChildEnv` filters the spawn
environment, but the native CLI's start-up `load_dotenv` (`codex-rs/arg0/src/lib.rs`, at
`rust-v0.174.0` and `rust-v0.165.0`) reads `<Codex home>/.env` and `set_var`s every name that does
not start with `CODEX_`. Nothing skips it, and `set_var` overrides what the parent set. The
README said provider variables never reach the CLI.

## Predicted observable failure

A `.env` in the Codex home supplies variables the provider never passed.

Reproduced on 0.174.0, no model: a scratch Codex home's `.env` defined only
`K3_SYNTHETIC_KEY=k3-synthetic-marker-value`, and a loopback custom provider read its key from that
variable (`env_key`). The spawn environment held only `HOME`, `PATH`, `LANG` and `CODEX_HOME`, yet
the stub received exactly the synthetic marker as the bearer value. Without the `.env` the CLI
reported "Missing environment variable: `K3_SYNTHETIC_KEY`." The owner's own `~/.codex/.env` does
not exist; only existence was checked.

## What

A second path into the CLI's environment that the provider's filter cannot reach.

## Approach

Following Codex's suggestion, the provider fails closed on the file's presence and never opens it.
`codexHomeHasDotenv` checks `<Codex home>/.env` (`CODEX_HOME`, else `$HOME/.codex`) for a file.
`callCodex` raises `CODEX_HOME_DOTENV` (non-transient) before the first CLI run. The status row runs
no CLI either and carries `dotenv: true`, and the Codex row says "Codex is unavailable: its home
holds a .env file, which the CLI would load into its environment." The README now says so instead
of promising four variables.

This refuses the provider in one configuration, as the sign-in rule does. It enforces the
explicit-environment, subscription-only rule the plan already holds. It applies under both answers
to the open Codex-home question: with a dedicated home the operator keeps none there; on the
owner's own home, Codex turns would stop while one exists (none does today).

## Files changed

- `codex-provider.js` — `codexHomeHasDotenv`, the refusal in `callCodex`, the status short-circuit.
- `model-catalog.js` — `dotenv` in the safe status.
- `admin/model-registry.js` — the Codex row's text.
- `test-codex-provider.mjs` — `testDotenv`; `test.js` — the status expectation.
- `README.md` — the Codex section.

## Guard proof

Each of these fails `testDotenv`, and each was restored:
- generation ignoring the `.env`;
- the status row running the CLI despite it;
- the admin text ignoring it;
- detection opening the file (the test makes the `.env` unreadable, and it must still refuse).

## Known gaps

- The `.env`'s contents are unknown by design. A harmless one refuses the provider too; move it out
  of the Codex home.
- `/etc/environment`-style or service-manager variables are the operator's. The provider passes
  none of them through.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — as in `hst-6`. Codex's finding K3. Its
suggested fail-closed check, without reading the file, was adopted.

## Reopened (Codex's confirmation over `e6360a1..542376b`)

**Residual:** a `.env` created after the call's single initial check reached a later child, since
every native process loads it at its own start. (The host-check recipe that bypassed the guard is
hst-13.)

**Fix:** the guard moved into the runner every spawn goes through. It checks before each spawn, so
no child starts while one is present, and after each spawn exits, discarding the output of a child
that may have loaded one. The call-start check became redundant and was removed: the first spawn's
pre-check covers it.

**Test:** a `.env` planted between spawns stops the next one from starting. One planted while the
generation runs discards that generation's reply. Removing either check fails the tests: the
pre-check through "before any CLI run", the post-check through the generation case.

## Under H7 (2026-12-12)

Codex's second confirmation left two residuals:

- **`HOME` and `CODEX_HOME` both unset: a gap, fixed.** The CLI then falls back to the account's
  home from the password database (0.165.0 `utils/home-dir`: `CODEX_HOME`, else
  `dirs::home_dir()`). The provider's checks saw no home, so they looked for no `.env` and turned
  off no skill, while the CLI loaded both from the account's real home. Claude Code's isolation
  does not depend on `HOME` (its switches turn user settings and skills off wherever they are), so
  Codex was less isolated. The smallest fix: the child's `HOME`, when the server has none, is the
  account's home as Node reads it from the same database (`os.userInfo().homedir`). The CLI then
  uses the home it would have used anyway, and the checks look there too. Nothing is refused for
  it. Test: `codexChildEnv` without `HOME` names that home; it fails with the fallback removed.
- **A `.env` created after the last check, before the CLI reads it: accepted residual.** The
  provider checks before and after every spawn; a file created in the instant between the check
  and the CLI's own start is the owner's own Codex files changing between check and turn, which H7
  accepts. The Claude Code provider does not guard that window either.

Kept, not removed: the `.env` refusal itself. Under H7 the provider uses the owner's own Codex home,
so a `.env` there makes Codex unavailable until it moves. The refusal is not wrong by H7's own
terms: H7 removes API-key and endpoint variables, and the CLI would load them from that file past
the provider's filter. Without reading the file, refusing is the only way to keep that promise.

## Corrected after Codex's third confirmation

Codex closed the unset-home fix but noted that its assertion removed only `HOME`, leaving
`CODEX_HOME` set, so it did not exercise the both-unset case end to end. A second assertion now
removes both. The child then gets the account's home and no `CODEX_HOME`, and the provider's checks
resolve the account's own `~/.codex`, as the CLI does. With the fallback limited to the case where
`CODEX_HOME` is set, the new assertion fails: "With HOME and CODEX_HOME both unset, the checks look in
the account's own ~/.codex, as the CLI does (hst-8)".

The late-`.env` residual was disputed. Codex is right that the Claude Code provider has no equivalent:
Claude Code reads no account-home `.env`. It is a Codex-specific interval, now on the plan's owner
list (hst-29).
