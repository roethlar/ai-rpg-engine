# hst-23: A large tree that is not hidden can still stop the skill scan, silently, before a skill the CLI loads (Fable's finding 1)

**Severity**: MEDIUM (as raised by the reviewer). This is hst-18's failure without the hidden folder, and a place
where Codex stayed less isolated than Claude Code under H7. It needs an unusual skills folder, such as a skill
that bundles a `node_modules`, a virtualenv or a dataset.

**Status**: Fixed under H7 (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

At `e698eba`, `collectSkillFiles` (`codex-provider.js`) walked depth-first in name order, to depth 8,
with 50,000 entries. When the allowance ran out it stopped with a bare `return`. The CLI reads only
to depth 6. Fable reproduced it with `skills/a/b/c/d/e/f/g/big/` holding 50,001 files beside
`skills/lore/SKILL.md`. `listCodexSkillFiles` found nothing, and `/admin` reported no skill, yet the
CLI loads `lore`.

## Predicted observable failure

A player's `$lore` brings that skill's `SKILL.md` into the turn, while `/admin` and the server log
report nothing.

## What

The provider's scan read folders the CLI never reads, in a different order from the CLI's, and a
scan that stopped early went unreported.

## Approach

The CLI's walk (`exec-server/src/local_file_system.rs`, `sync_walk`, the same at 0.165.0 and 0.174.0):
- breadth-first (a queue);
- each folder's names sorted;
- folders read to depth 6 (`MAX_SCAN_DEPTH`);
- 20,000 entries and 2,000 folders per root;
- hidden folders not entered.

The provider's scan now walks the same way: breadth-first, names sorted, to depth 6, with its
larger allowance of 50,000 entries. Hidden entries do not count toward it, though the CLI counts
them. So the provider reaches every entry the CLI reads, before its allowance ends. If the allowance
does run out, the root counts as one more skill that could not be kept out, through the existing
count: `/admin` shows it, and the server log names it on every call. The log line's reason now reads
"(too many to list)", as `/admin` does. Nothing is refused.

## Files changed

- `codex-provider.js`: `SKILL_SCAN_DEPTH` (8 to 6); `collectSkillFiles` (breadth-first, returns
  `truncated`); `listCodexSkillFiles` and `fitCodexSkills` (a stopped root counts as one not kept
  out); the log line's reason.
- `test-codex-provider.mjs`: `testLargeSkillTrees`, with Fable's reproduction (a tree of 50,001
  entries below depth 6) and a tree of 50,001 entries within depth 6 sorted before the skill; the
  hst-14 log text.

## Guard proof

Each part fails the new test when undone:
- With depth 8 restored (still breadth-first): "A tree of 50,001 entries below depth 6 neither
  hides a skill nor counts as one".
- With the depth-first walk restored (depth 6 kept): "A skill beside a tree of 50,001 entries is
  found, and the stopped scan counts as one not kept out".
- With the stopped scan not counted: the same assertion.

Restored, the suite passes.

## Known gaps

- The CLI follows a symlinked folder only once (by canonical path), and the provider does not
  track this. A symlink loop or duplicate makes the provider count more entries than the CLI. Its
  scan may then stop early, which is now reported, never silent.
- The match holds for 0.165.0 and 0.174.0. A CLI that reads deeper, or in another order, needs this
  revisited; phase 2 checks the host's 0.165.0.

## Reviewer comments

Reviewer: claude / claude-fable-5-2 / effort not stated: `codereview` over `ae367b4..e698eba`, read-only,
2026-12-12 22:51–23:10 UTC, dispatched by the orchestrating session. It ran the suite and guard proofs in
exports, but neither `codex` nor any live call. Its two suggestions were adopted: walk breadth-first and only
to the CLI's depth, and report a stopped scan through the existing count.
