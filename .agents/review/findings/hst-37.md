# hst-37: The final skill scan sat between the last policy fingerprint and the generation (Codex's T1)

**Severity**: HIGH (as raised by the reviewer). Introduced by `59abf44` (hst-35). It needs a concurrent change to the machine's Codex policy; none is configured on the target.

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

Since hst-35, `callCodex` took its last fingerprint, then ran `requireSameSkills`, a rescan of three
roots with path resolution and a refit, and only then the generation. A system-layer change during that
scan, such as an MCP server or a mismatching forced workspace, went into the generation with the skill
paths unchanged. The next fingerprint came only after the run. So the cost was an H5 tool, or a deleted
login, before the reply was discarded.

## Approach

The skill comparison stays after the last probe, and the fingerprint is compared again right after it. A
change ends the call as `CONFIG_CHANGED` before the generation.

## Files changed

- `codex-provider.js`: `callCodex`.
- `test-codex-provider.mjs`: the test patches `fs.promises.readdir` (synced into the provider's import by
  `syncBuiltinESMExports`), so that an MCP server appears in the system file while the final scan
  reads the skills root. It asserts `CONFIG_CHANGED` and no generation.

## Guard proof

With the second fingerprint removed, the test fails: "before any generation". Restored, the suite passes.

## Reviewer comments

Reviewer: codex / gpt-6.3-astra / max: `codereview` fifth confirmation, read-only, over `bb74e2a..6e15952`, 2026-12-13, dispatched by the orchestrating session at the owner's request for a review on that model; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its remedy and fixture were adopted.
