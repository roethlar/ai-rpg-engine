# hst-23: A large tree that is not hidden can still stop the skill scan, silently, before a skill the CLI loads (Fable's finding 1)

**Severity**: MEDIUM (as raised by the reviewer). This is hst-18's failure without the hidden folder, and a place
where Codex stayed less isolated than Claude Code under H7. It needs an unusual skills folder, such as a skill
that bundles a `node_modules`, a virtualenv or a dataset.

**Status**: Fixed under H7 (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: `b60a076`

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
them. If the allowance does run out, the root counts as one more skill that could not be kept out,
through the existing count, and `/admin` and the server log show it. Nothing is refused.

**Corrected after Codex's third confirmation.** Codex found the coverage claim too strong:
"reaches every entry the CLI reads". The CLI also visits each folder identity once (symlinks
resolved) and reads at most 2,000 folders per root; the provider does neither. So for ordinary
trees, the provider sees what the CLI sees and more. A symlink loop or duplicate can make it spend
its allowance sooner, and that is reported, never silent. An exhausted root is an unknown remainder,
not one skill known to escape. Since the correction commit, the server log and `/admin` name it so:
"1 skills folder was too large to scan in full; a skill there may not be kept out". The
over-budget case keeps its own line, "(too many for one command-line argument)". The count stays
in the existing not-kept-out total. `fitCodexSkills` reports the folders as `incomplete`, and the
status as `skillsScanIncomplete`.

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

Codex's third confirmation (`ae367b4..c4ecc9f`) closed this for both reported trees and corrected the
coverage claim and the wording, as recorded above.

## Corrected after Codex's fourth confirmation

The log said a skill in the unscanned part "could not be turned off". It now says "may not be turned
off", as `/admin` says: the wide fixture's only skill was in fact excluded. The walk's comment no longer
promises complete CLI coverage. It states what holds since hst-36 (each folder read once): the scan
counts no more entries than the CLI over the same stretch, and its allowance is larger, so a scan that
stops early means the CLI stopped earlier. (Corrected by Codex's fifth confirmation and hst-40: that
was not yet true. The scan counted broken links that the CLI leaves out, and it sorted names by UTF-16
code units, not UTF-8 bytes. Since hst-40 it holds as far as the source shows, apart from the untested
edges named there.)
