# hst-7: A stored tool-check pass outlives a change to the configuration the CLI loads regardless

**Severity**: HIGH — after a pass, a change to the system configuration could add a tool to every
later turn while the provider (and `/admin`) kept reporting the pass, breaking H5.

**Status**: Partly closed by Codex's second confirmation; corrected after its third: the residual is Codex-specific, handled by hst-27 and the plan's owner list

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

At reviewed SHA `e6360a1783d7f9b1829f96e50e01f1251c527951`, `ensureCodexToolCheck` keyed stored
checks by executable, environment, version, catalog, argv and model. The CLI's loader at
`rust-v0.174.0` (and `rust-v0.165.0`, `codex-rs/config/src/loader/mod.rs`) always loads the system
layer `/etc/codex/config.toml` and the requirements files. `--ignore-user-config` empties only the
user layer (`load_user_config_layer`). An enterprise-managed cloud bundle also loads, cached in the
Codex home (`cloud-config-bundle-cache.json`, one-hour lifetime) and refreshed from the server, for
business, education and enterprise plans. `tools.update_plan.enabled` switches the plan tool on
(off by default).

## Predicted observable failure

An administrator turns on the plan tool, or adds an MCP server, in `/etc/codex/config.toml` while
the service runs. The next turns use the stored pass and offer the tool.

Shown without root, since `/etc` cannot be written here:
- The source above.
- On the real CLI (stub, no model), the same setting given at the runtime layer
  (`-c tools.update_plan.enabled=true`) put `update_plan` in the request.
- A provider test whose fake CLI reads a system file: after a stored pass, adding an MCP server
  there left the old pass in use.

## What

The stored result covered inputs in the argv but not the configuration files the CLI reads on its
own.

## Approach

- `-c tools.update_plan.enabled=false` pins the plan tool off. `-c` overrides are the highest layer,
  so a system setting cannot turn it back on.
- `codexConfigFingerprint` hashes the system layer's files by content on every call
  (`/etc/codex/config.toml`, `requirements.toml`, `managed_config.toml`; on Windows the
  `%ProgramData%\OpenAI\Codex` pair). The hash is part of the stored check's key, so any change at
  the same path re-runs the check.
- When an input cannot be fingerprinted — an unreadable system file, or a managed cloud bundle in
  the Codex home — every call runs a fresh check and nothing is stored.
- The status row lists only checks of the configuration in effect.

## Files changed

- `codex-provider.js` — the pin, `codexConfigFingerprint`, the key, fresh unstored checks,
  fingerprint-filtered status.
- `test-codex-provider.mjs` — `testSystemConfig`; the fake CLI applies a system layer (an MCP
  server adds a tool; the plan tool unless pinned off).

## Guard proof

Each of these fails `testSystemConfig` or the argv test, and each was restored:
- the key without the fingerprint ("A system layer that adds a tool after a stored pass is checked
  again and refused");
- a size-and-time fingerprint ("A same-size edit with the old time is still a change");
- unfingerprinted checks stored;
- the managed cloud bundle ignored;
- the plan-tool pin removed;
- the status row listing stale checks.

On the real CLI, `--strict-config` accepts the pin, and the check passes.

## Known gaps

- With a managed cloud bundle (business-like plans) every Codex call costs one extra CLI run of a
  second or two.
- The packaged-defaults layer ships with the CLI, so the version covers it. The binary's own bytes
  are not hashed.
- The real system layer was not exercised (no root).

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — as in `hst-6`. Codex's finding K2. Its
suggested approach was adopted: key reuse to the effective configuration, a pin, and a fresh check
when an input cannot be fingerprinted.

## Reopened (Codex's confirmation over `e6360a1..542376b`)

**Residual:** a change during a call — after the fingerprint lookup, before the generation starts —
let the generation load a configuration the stored pass never saw. The tests had edited only
between calls.

**Fix:**
- Just before the generation's spawn, the provider fingerprints again. If the result differs from
  the checked configuration, it checks once more, and refuses if the configuration is still
  moving.
- After the generation exits, it fingerprints once more. A reply made while the configuration
  changed is discarded with `CONFIG_CHANGED` (transient, so the turn is retried and checked
  afresh).
- The probe gets the same after-check, and nothing is stored from a probe during which the
  configuration changed.

**Test:** a change while the generation runs (its reply discarded); a change while the probe runs
(nothing stored); and a change in the gap after a stored check, at the log line just before the
spawn (checked again, then refused, with no generation on the changed configuration). Removing any
of the three checks fails the tests.

**What remains:** the instants between the last fingerprint and the CLI's own load of its layers
at start-up. Codex offers no way to pin its system layer, and its loader's `system_config_path`
override is internal. With a managed cloud bundle (no fingerprint) every call is checked afresh,
but no change during the call can be detected.

## Under H7 (2026-12-12)

Accepted residual. What remains: the last fingerprint precedes the CLI's own load of the system
files, so a root-owned file changed in that instant is not seen; and an enterprise plan's cloud
bundle cache nulls the local digest. H7 accepts both: machine-wide settings changing between check
and turn, and enterprise cloud bundles. The Claude Code provider guards neither; Claude Code reads
its managed and server-managed settings whatever its switches say. The fingerprint and its
re-checks stay, as built.

## Corrected after Codex's third confirmation

Codex disputed the parity judgment for tool delivery, and the evidence agrees. Both CLIs read managed
policy, but the Claude Code provider empties its tools on the generation command itself (`--tools ''`,
`--strict-mcp-config` with no servers), and managed MCP servers do not survive that. Codex relies on the
probe that ran before. Two consequences follow:
- The `null` fingerprint under a cloud bundle is fixed (hst-27).
- The interval between the last check and the CLI's start is a Codex-specific H5 gap on the plan's
  owner list. It is not a shared residual.
