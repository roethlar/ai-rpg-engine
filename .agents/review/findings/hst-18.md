# hst-18: A selectable skill can escape both the exclusions and the omission count (Codex's M4)

**Severity**: HIGH (as raised by the reviewer). Triaged under H7: the hidden-folder half is a gap
against Claude Code, which turns every skill off with one switch; the other half is an accepted
residual.

**Status**: Hidden-folder half fixed. The install-during-probe half is partly fixed by hst-29, after Codex's third confirmation; its remaining instant is on the plan's owner list. Not re-reviewed
during a cold probe is an accepted residual: the owner's own Codex files changing between the check
and the turn.

**Branch**: `master` (one finding per commit)

**Commit**: `1d08706` for the hidden-folder half (the record was first added, held, at `ae367b4`); the scan's order and depth followed as hst-23 (`b60a076`)

## Evidence

The session captures `skills.paths` once, so a skill installed during a cold probe is missing from generation's exclusions and both fingerprints. The provider's walk can also spend its 50,000-entry allowance in an early hidden directory that 0.165.0's discovery prunes (`ext/skills/src/loader/host.rs`), and stop before a visible skill.

## Predicted observable failure

A player's `$name` brings that skill's body into the turn while the omission count reads zero. Reviewer's reading; not reproduced here.

## Disposition under H7

Claude Code keeps every skill out with `--disable-slash-commands`. Codex has no such switch: 0.174.0's
`skip_host_skill_discovery` feature, tried with the stub, still let `$name` load a skill from the
Codex home, from `~/.agents/skills` and from the folders above the working folder. So the per-path
exclusions stay Codex's equivalent, and they must cover every skill the CLI can load.

- **The scan's allowance spent in a hidden folder: a gap, fixed.** The CLI never looks inside a
  hidden folder under a skills root: 0.165.0 and 0.174.0 walk every host root with
  `HiddenDirectoryPolicy::Skip` (`ext/skills/src/loader/host.rs`, `discovery.rs`), pruning the walk
  and dropping any entry with a hidden ancestor below the root. The provider's scan went in, in name
  order, so a `.git` (sorted first) of more than 50,000 entries stopped it before a visible skill,
  which then stayed selectable. This is likely on a real install: a skills folder kept under git.
  The scan now skips hidden entries, as the CLI does. Nothing the CLI loads is lost, and the bundled
  `.system` set stays out as before (it is a hidden folder too).
- **A skill installed during a cold probe: accepted residual.** The session lists the skills once.
  A skill the owner installs in the seconds between that and the generation is neither excluded nor
  counted for that one turn. H7 names the owner's own Codex files changing between the check and the
  turn as an accepted residual; the Claude Code provider does not guard that window either. The next
  turn lists it.

## What

The provider's skill scan could stop inside a hidden folder the CLI skips, leaving later skills
selectable.

## Files changed

- `codex-provider.js` — `collectSkillFiles` skips hidden entries.
- `test-codex-provider.mjs` — the fake's discovery skips hidden folders as the CLI does;
  `testHiddenSkillFolders` (a `.git` of 50,001 entries before a visible skill).

## Guard proof

With the skip removed, `testHiddenSkillFolders` fails: "The skill after a hidden folder of 50,001
entries is found, and nothing inside that folder is". Restored, the suite passes.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — `codereview` second confirmation, read-only, over `542376b..dd708cf`, reviewed SHA `dd708cf030a8b210b0f01d909ee7b9bb54091e9e`, 2026-12-12 19:29:56–19:39:16 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`.

## Corrected after Codex's third confirmation

Codex disputed the install-during-probe half, and the evidence agrees. The Claude Code provider turns all
skills off on the generation command, so a skill installed after its check cannot be selected. For
Codex this is now fixed for the probe (hst-29: a changed listing ends the call and the retry turns the
skill off). What remains is a skill installed in the instant after that comparison, and it is on the
plan's owner list. Codex also found that the hidden-folder test no longer caught removal (hst-31,
fixed).
