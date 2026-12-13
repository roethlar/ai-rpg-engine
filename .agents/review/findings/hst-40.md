# hst-40: A stopped skill scan could still miss a selectable skill: broken links were counted, and names sorted differently (Codex's T4)

**Severity**: MEDIUM (as raised by the reviewer). It needs an unusually large or pathological skills folder; the target's has 72 entries.

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

0.165.0's `walk_read_directory` (`exec-server/src/local_file_system.rs`) leaves out broken or
inaccessible links before the entries are sorted and counted. The provider counted each entry before
resolving it, so 50,001 dangling links in a folder `aaa` used up its allowance before a sibling
`lore/SKILL.md`, which the CLI reads. The CLI also sorts names as Rust strings (UTF-8 bytes), while the
provider compared JavaScript strings (UTF-16 code units). These orders differ for some names: U+1F600
comes before U+FF5E in UTF-16 and after it in UTF-8. So a large folder could be read first by the
provider and last by the CLI. hst-36's coverage claim was therefore false.

## Approach

A link is resolved before it is counted, and a broken one is left out uncounted. Names are sorted by
their UTF-8 bytes. The coverage claim is corrected in the walk's comment, the README, hst-23, hst-36
and the plan. It now holds as far as the source shows, apart from two untested edges: names that are
not valid UTF-8, and file systems that report no entry types.

## Files changed

- `codex-provider.js`: `collectSkillFiles` (count after resolving; UTF-8 order; comment).
- `test-codex-provider.mjs`: two counterexamples, 50,001 dangling links before `lore`, and a folder of
  50,001 entries named with U+1F600 next to a skill named with U+FF5E.
- `README.md`.

## Guard proof

- Counting before resolving fails: "A folder of 50,001 broken links counts nothing, and the skill after
  it is found".
- UTF-16 ordering fails: "Names sorted as UTF-8 bytes, as the CLI sorts them: the skill the CLI reads
  first is found before the scan stops".

Restored, the suite passes.

## Reviewer comments

Reviewer: codex / gpt-6.3-astra / max: `codereview` fifth confirmation, read-only, over `bb74e2a..6e15952`, 2026-12-13, dispatched by the orchestrating session at the owner's request for a review on that model; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its remedy was adopted, with both counterexamples as fixtures.
