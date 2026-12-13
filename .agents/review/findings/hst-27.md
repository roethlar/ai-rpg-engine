# hst-27: A cached managed-cloud bundle hid local configuration changes during a call (Codex's N2)

**Severity**: HIGH (as raised by the reviewer). It needs a managed cloud bundle and a concurrent change to the system layer; neither is reported on the target, which has no `/etc/codex`.

**Status**: Partly fixed (not re-reviewed): local change detection now works with a cloud bundle. The check-to-launch interval is an H5 parity gap on the plan's owner list.

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

`codexConfigFingerprint` returned `null` whenever the Codex home held a managed cloud bundle cache
(hst-7). In `callCodex` the fingerprint before and after the generation was then `null` both times, so a
system-layer edit during the call (an MCP server added, say) went unseen. A reply discarded afterwards
cannot undo a tool call.

The Claude Code provider passes `--tools ''` and `--strict-mcp-config --mcp-config '{"mcpServers":{}}'`
on the generation command itself. Anthropic documents that servers passed that way exclude managed
ones, and that an exclusive managed MCP file makes Claude exit (code.claude.com/docs, "managed-mcp"). So
its empty tool set holds whatever the configuration does at launch. Codex's absence of tools for MCP and
system-layer additions rests on the probe that ran before. The earlier H7 disposition of hst-7 and
hst-17, "shared with Claude Code", was wrong for tool delivery.

## Approach

The fingerprint no longer goes `null` for a cloud bundle. It hashes the bundle cache files by name
and content, alongside the system files. Whether a check may be stored is now a separate test
(`hasManagedCloudBundle`). So with a bundle, every call still checks afresh and stores nothing, and the
before/after comparison around the generation works again.

What remains is the interval between the last look and the CLI's start. Two things can change in it: a
machine-wide policy, or the cloud bundle the CLI refreshes from the server at start. Codex has no switch
that empties its MCP servers on the generation command, so no small fix closes this. It is on the plan's
owner list as an H5 parity gap.

## Files changed

- `codex-provider.js`: `codexConfigFingerprint`, `managedCloudBundleFiles`, `hasManagedCloudBundle`,
  `ensureCodexToolCheck`.
- `test-codex-provider.mjs`: a system-layer change during the generation with a cloud bundle present.

## Guard proof

- With the old `null` restored for a cloud bundle, the new case fails: "Missing expected rejection: A cloud
  bundle no longer hides a local change made during the call".
- With storing allowed under a bundle, the existing case fails: "A managed cloud bundle is refreshed
  from the server when the CLI starts, so every call checks afresh".

Restored, the suite passes.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated: `codereview` third confirmation, read-only, over `ae367b4..c4ecc9f`, 2026-12-12 23:45:33–23:54:01 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its first remedy was adopted: keep local change detection independent of the cloud cache. The remaining interval is recorded for the owner, as it suggested.
