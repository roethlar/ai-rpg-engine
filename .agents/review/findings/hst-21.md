# hst-21: Skills above the working folder reach game turns

**Severity**: HIGH (the implementing agent's reading) — any local account can write `/tmp`, under
which the provider's working folders live. A planted skill there is then selectable by a player's
`$name`, and its whole `SKILL.md` enters the turn. Neither the provider's exclusions nor the two
proposed rules cover it.

**Status**: Fixed under H7 (not re-reviewed): Claude Code is not exposed to this, so Codex was less isolated, a gap.

**Branch**: `master` (one finding per commit)

**Commit**: `f16c5f1` (the record itself was first added, held, at `ae367b4`)

## Evidence

Found while assessing the two proposed rules. At `rust-v0.165.0`, `codex-rs/ext/skills/src/host_roots.rs`
builds skill roots in two ways:
- `repo_agents_skill_roots` walks the working folder's ancestors for a project marker (`.git` by
  default) and adds every `.agents/skills` between that root and the working folder.
- `roots_from_layer_stack` iterates all layers, project layers included, and adds each project
  layer's `.codex/skills`.

Neither checks project trust. The provider's `-C` folder is a fresh `mkdtemp` under `os.tmpdir()`.

## Predicted observable failure

Shown on 0.174.0 with the stub, no model. A scratch stand-in for `/tmp` held `.git`,
`.agents/skills/k6/SKILL.md` and `.codex/skills/k7/SKILL.md`, with an empty `.codex/config.toml`.
The working folder was below it, and the prompt was "The player says: $k6 and $k7." Both skills'
full bodies (synthetic markers) reached the request, although the CLI warned "Untrusted
project-local configuration is disabled".

## Parity with Claude Code (H7; from documentation, no live call)

The Claude Code provider's working folder is also a fresh `mkdtemp` under the shared temporary
directory, so the question was whether Claude Code reads anything above it. Its documentation says
it does not, with the provider's switches:
- `--setting-sources ''` loads no `project` or `local` source. The `project` source is what reads
  CLAUDE.md and `.claude/rules` from the working folder and its parents, and skills, commands and
  subagents from every parent up to the repository root; `local` reads `CLAUDE.local.md` from the
  parents (code.claude.com/docs, "Use Claude Code features in the SDK", settingSources table, and
  "How Claude remembers your project": "Project rules are skipped if you exclude `project` from
  `--setting-sources`").
- `--disable-slash-commands`: "Disable all skills and commands" (CLI reference).
- What is read regardless of the setting sources (managed policy, `~/.claude.json`, auto memory
  under the account's own `~/.claude/projects`, claude.ai connectors, sandbox credential entries)
  is host- or account-level; none of it comes from the folder's ancestors, and the provider's
  `--strict-mcp-config` keeps the connectors out.

So Codex was less isolated than Claude Code here, and H7 says to fix it in the smallest way.

## What

The CLI's project discovery climbed out of the fresh working folder into the shared temporary
directory.

## Approach

One more switch on every Codex command except the bare `--version` (which reads no configuration), `-c project_root_markers=[]`. 0.165.0's three walks all
read that list: skill roots (`ext/skills/src/host_roots.rs`: an empty list makes the working folder
the project root), AGENTS.md (`core/src/agents_md.rs`: "An empty marker list disables parent
traversal") and the project configuration layers (`config/src/loader/mod.rs`: no marker, so the
working folder is the root). The runtime `-c` layer is merged before each reads it. The working
folder is the provider's own fresh `mkdtemp` (mode 0700), so nothing is left to discover. This uses
the CLI's own switch, as Claude Code's isolation does, rather than moving the folder (the remedy
first proposed). Moving it would add a location to choose and check and would differ from the
Claude Code provider, which also uses the shared temporary directory.

Shown on 0.174.0 with the loopback stub, no model. A scratch `.git`,
`.agents/skills/k6/SKILL.md`, `.codex/skills/k7/SKILL.md` and an `AGENTS.md` with synthetic
markers stood above the working folder, and the prompt named `$k6` and `$k7`. Without the switch
all three markers reached the request, once each. With it, none did, and the CLI no longer warned
about untrusted project configuration. `codex login status` and `codex debug models` accept the
switch.

## Files changed

- `codex-provider.js` — `CODEX_CONFIG_SWITCHES`.
- `test-codex-provider.mjs` — the fake CLI discovers ancestors' skills and AGENTS.md as recorded,
  unless the marker list is empty; `testAncestorProjectFiles`; the expected argv.

## Guard proof

With the switch removed (and the expected argv with it), `testAncestorProjectFiles` fails: "No
planted skill reaches the turn". Restored, the suite passes.

## Reviewer comments

Found by the implementing agent, 2026-12-12, during the assessment the orchestrating session asked
for. Held for the owner, then fixed under H7. Not reviewed.

Codex's third confirmation closed this for the ancestor-file failure. It corrected one point: the
bare `--version` does not get the switch. It also noted that a managed layer can still override the
switch, which is machine-wide managed configuration (hst-15).
