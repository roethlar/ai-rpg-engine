# hst-14: A large skill installation could refuse every turn on Linux

**Severity**: MEDIUM — it needs a large skill tree, but then every Codex call fails to spawn, and
the error misnames the cause as oversized instructions.

**Status**: Closed by Codex's second confirmation (`542376b..dd708cf`), for the Linux per-argument failure

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

At reviewed SHA `542376b863be3014298e54c7dd9a903aae6213d7`, `codexSkillArgs` serialised every
host skill's exclusion into one `-c skills.config=[…]` argument. Linux caps a single argument at
32 pages (`execve(2)`); `E2BIG` then maps to "Codex instructions exceed the command-line size
limit".

## Predicted observable failure

With enough installed skills, every check and generation fails to spawn.

Shown on this host (4 KiB pages): a child given one argument of 131,071 bytes starts, while one of
131,072 bytes fails with `E2BIG`. In the new test, an inventory of 1,600 skills with long names
makes the unbounded argument larger than 131,072 bytes.

## What

The CLI offers no single switch for all host skills. Path selectors match one canonical `SKILL.md`
each (`config/src/skills_config.rs`, at both tags), and there is no root or directory selector.
So the list grows with the installation, and it had no bound.

## Approach

- `fitCodexSkills` keeps whole skills (each listed path together with its resolved path), in
  sorted order, while the argument stays within `SKILL_ARGUMENT_BUDGET` (120,000 bytes, below the
  kernel's 131,072).
- What does not fit is counted, never dropped silently. The call logs one line ("N installed
  skills could not be turned off for this call … a player naming one would bring its text into the
  turn"), the status row carries `skillsNotKeptOut`, and `/admin` shows both counts.
- Turns run; they are not refused (skills are neither a tool nor the sign-in). The README advises
  keeping the inventory modest.

## Files changed

- `codex-provider.js` — `SKILL_ARGUMENT_BUDGET`, `fitCodexSkills`, entries in
  `listCodexSkillFiles`, the fitted list for check, generation and fingerprint, the log line and
  `skillsNotKeptOut`.
- `model-catalog.js`, `admin/model-registry.js` — the count and its text.
- `test-codex-provider.mjs` — `testSkillArgumentBudget`, and the expectations of the new field.
- `test.js` — the route expectation. `README.md` — the Codex section.

## Guard proof

Each of these fails `testSkillArgumentBudget`, and each was restored:
- no budget (the argument then exceeds 131,072 bytes);
- the log line removed;
- the status row not counting the skills left out.

## Known gaps

- Skills beyond the budget remain selectable by a player's `$name`, by necessity: neither CLI
  version offers a bounded way to turn them all off. This is now visible to the operator rather
  than fatal.
- The budget is fixed at 120,000 bytes; hosts with larger pages allow more.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — as in `hst-11`. Codex's finding L4. Its
request to remove the dependency on one growing argument cannot be met with these CLIs. The
argument is bounded instead, and what is left out is reported. An inventory above the limit is
covered.

## Under H7 (2026-12-12)

The skills that do not fit the budget stay selectable by a player's `$name`. Under H7 that is a way
Codex is less isolated than Claude Code: `--disable-slash-commands` turns all of Claude Code's skills
off, and Codex has no switch for all skills. No fix fits within H7, so it goes to the owner with hst-22.
In both, the owner's own Codex files can reach a turn. On the target host today, the account has 5
skills, far below the budget. Fable's review of H7's application noted this.
