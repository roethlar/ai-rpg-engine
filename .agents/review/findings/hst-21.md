# hst-21: Skills above the working folder reach game turns

**Severity**: HIGH (the implementing agent's reading) — any local account can write `/tmp`, under
which the provider's working folders live. A planted skill there is then selectable by a player's
`$name`, and its whole `SKILL.md` enters the turn. Neither the provider's exclusions nor the two
proposed rules cover it.

**Status**: Held, not triaged: a design question is with the owner. The orchestrating session is asking whether the Codex child gets a home of its own and Codex turns are refused while the host has any system Codex configuration; if so, this finding is expected to stop applying. This finding needs the rules to include a working folder under a service-owned path.

**Branch**: — (no work yet)

**Commit**: —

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

## Possible remedy (not built)

Put the working folders under a service-owned directory whose ancestors no other account can write,
such as a private `TMPDIR`, systemd `PrivateTmp=yes`, or a folder under the service's own home.

## Reviewer comments

Found by the implementing agent, 2026-12-12, during the assessment the orchestrating session asked
for. Not reviewed.
