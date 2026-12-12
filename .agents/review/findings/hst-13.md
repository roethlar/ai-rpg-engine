# hst-13: The documented host check bypassed the guards and could certify an unusable deployment

**Severity**: HIGH — following the plan's phase-2 recipe was enough to print `passed` on a host
where every game turn refuses (a `.env` in the Codex home), while provider variables in that file
reached the recipe's own children.

**Status**: Closed by Codex's second confirmation (`542376b..dd708cf`), for the reported recipe bypass

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

At reviewed SHA `542376b863be3014298e54c7dd9a903aae6213d7`, the plan's "Phase 2 step: the Codex
check on the host's CLI" recipe:
- spawned `--version` directly, outside the `.env` guard;
- printed `login status` without requiring success;
- called `ensureCodexToolCheck` without the discovered skill paths.

Every native process loads the Codex home's `.env` at start-up (`arg0`, `rust-v0.165.0`).

## Predicted observable failure

On a signed-in host whose Codex home holds a `.env`, the recipe reports passes, and every turn
refuses.

Shown here: the old recipe had no `.env` check of its own; the game's guard sat in `callCodex`
alone. Run on a scratch Codex home holding a `.env`, the new recipe exits 1 with
`CODEX_HOME_DOTENV` before any spawn. The home afterwards holds only the `.env`, so the CLI never
started there.

## What

The host check and the game were two implementations of one preflight, and only the game's had
the guards.

## Approach

- `openCodexSession` is now the one preflight: the system-policy guard, a runner that checks for a
  `.env` before and after every spawn (hst-8), the version, a required ChatGPT sign-in, the fitted
  skill configuration (hst-9, hst-14), and a tool check bound to that same configuration.
- `callCodex` opens it before every generation.
- The new `codexPreflight({ models })` opens it and runs the tool check for each model, never a
  generation. It returns `ok: true` only when every guard passed and every check passed; a refusal
  comes back as the code a turn would get.
- The plan's phase-2 recipe is now a call to `codexPreflight` that exits non-zero unless `ok`.

## Files changed

- `codex-provider.js` — `openCodexSession`, `callCodex` on top of it, `codexPreflight`.
- `test-codex-provider.mjs` — `testPreflight`.
- `.agents/review/production-hosting-plan.md` — the phase-2 recipe and how to read its results.

## Guard proof

Each of these fails `testPreflight` or the shared tests, and each was restored:
- `ok` ignoring failed checks;
- a session error reported as success;
- the session without its sign-in step;
- the check without the skill configuration.

On the real CLI the recipe reports `ok: true` signed in, and `ok: false` (`CODEX_HOME_DOTENV`) with
a `.env`.

## Known gaps

Not run on the host (0.165.0); that is the phase-2 step itself.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — as in `hst-11`. Codex's finding L3. Its
suggested shared preflight entry point was adopted.
