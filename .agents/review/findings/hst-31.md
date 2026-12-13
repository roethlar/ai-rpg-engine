# hst-31: The hidden-folder test no longer caught the skip's removal (Codex's N6)

**Severity**: LOW (as raised by the reviewer): regression coverage only.

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

Since hst-23's breadth-first walk, the hidden-folder fixture's visible `lore/SKILL.md` is found
before `.git/objects` is read. With the hidden skip removed, the 50,001 objects then end the scan, but the
listed paths are still exactly `[lore]`, which was all `testHiddenSkillFolders` asserted.

## Predicted observable failure

Removing the skip would pass that test while every call reported a scan that stopped early (a false
"could not be kept out").

## Approach

The test also asserts that the scan is complete (`truncated` 0) and that nothing counts as not kept out
(omitted 0).

## Files changed

- `test-codex-provider.mjs`: `testHiddenSkillFolders`.

## Guard proof

With the hidden skip removed, the test fails: "The skill after a hidden folder of 50,001 entries is
found, nothing inside that folder is, and the scan is complete". Restored, it passes.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated: `codereview` third confirmation, read-only, over `ae367b4..c4ecc9f`, 2026-12-12 23:45:33–23:54:01 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its suggested assertions were adopted.
