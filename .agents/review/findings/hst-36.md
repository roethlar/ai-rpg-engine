# hst-36: A folder reached through symlinks was scanned repeatedly and could end the scan early (Codex's note on owner-list item 2)

**Severity**: LOW (the implementing agent's reading). It needs symlinked folders inside a skills root.

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

0.165.0's walk (`exec-server/src/local_file_system.rs`, `sync_walk`) follows folder symlinks for
host roots. It reads each folder once by its canonical path (`visited_directories`), and it queues at
most 2,000 folders. The provider's scan read a folder again every time a symlink reached it. Each repeat
counted against its 50,000-entry allowance, so duplicates could end the scan before a skill the CLI does
read. In the fixture, three symlinks reach one folder of 19,000 entries: the CLI reads it once (under its
20,000-entry limit) and then `lore`, while the old scan stopped before `lore`.

## Approach

The scan now resolves each folder (`realpath`) and reads it once, the root included, as the CLI does.
With the CLI's order (hst-23) and this deduplication, the scan counts no more entries than the CLI over
the same stretch of the walk. Its allowance is larger than the CLI's, so if it stops first, the CLI has
stopped earlier still, and no skill the CLI loads goes unlisted. (Corrected by hst-40: that claim was
false until the scan also left out broken links before counting and sorted names by UTF-8 bytes, as the
CLI does. It now holds as far as the 0.165.0 and 0.174.0 source shows, apart from untested edges: names
that are not valid UTF-8, and file systems that report no entry types.) A
stopped scan is still reported, conservatively. The 2,000-folder cap is not mirrored: the CLI's walk
reads the folders past it after all of its own, so they cannot hide one of the CLI's.

## Files changed

- `codex-provider.js`: `collectSkillFiles` (folder identities; the comment now states the coverage
  precisely).
- `test-codex-provider.mjs`: three symlinks to one folder of 19,000 entries, before a skill.
- `README.md`.

## Guard proof

With the deduplication removed, the test fails: "A folder reached through three symlinks is read once, and
the skill after it is found". Restored, the suite passes.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated: `codereview` fourth confirmation, read-only, over `c4ecc9f..bb74e2a`, 2026-12-13 00:39:28–00:50:09 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Codex's note on owner-list item 2 suggested mirroring the CLI's folder deduplication and limits. The deduplication was adopted. The folder cap was not needed, for the reason above.
