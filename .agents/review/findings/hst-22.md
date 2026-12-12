# hst-22: Under H7 the account's own AGENTS.md reaches every Codex turn, and no switch keeps it out

**Severity**: MEDIUM (the implementing agent's reading). The owner's coding-agent instructions go into
every game turn, where they can steer the narration and be repeated to the table. The Claude Code
provider keeps the account's CLAUDE.md out.

**Status**: Open: no fix within H7; asked of the orchestrating session.

**Branch**: — (no work)

**Commit**: —

## Evidence

- 0.165.0 builds the Codex home's instruction provider unconditionally (`cli/src/main.rs`,
  `CodexHomeUserInstructionsProvider::new(config.codex_home)`). It reads `AGENTS.override.md`, else
  `AGENTS.md`, from the Codex home (`codex-home/src/instructions/mod.rs`). `--ignore-user-config`
  does not stop it (C1's record).
- On 0.174.0 with the loopback stub and no model, a synthetic marker in a scratch Codex home's
  `AGENTS.md` reached the request under the provider's switches. It still did with
  `-c project_doc_max_bytes=0` added, which bounds only project files.
- Claude Code: `--setting-sources ''` drops the `user` source, which is what loads
  `~/.claude/CLAUDE.md` (Agent SDK documentation, "CLAUDE.md load locations").

Before H7, the README recommended a Codex home of the service's own (hst-4), which kept the file out.
H7 rules that out: Codex runs on the owner's own Codex install and sign-in.

## What is built

hst-4's notice stays. The Codex row in `/admin` and one server-log line per call name the file,
never its contents.

## Options (none built)

1. A Codex home of the service's own. H7 rules this out.
2. Refuse Codex turns while the file exists. This would be a refusal beyond H5 and the
   subscription sign-in, which the orchestrating session's earlier instruction forbids. It would
   also take Codex away from an owner who keeps that file.
3. Accept it as a residual, with the notice. It is the owner's own file, sent to the owner's own
   subscription, as in the owner's coding use. The cost is a difference from Claude Code that H7's
   parity does not allow without a ruling.

Recommendation: option 3. The other two contradict H7 or an earlier instruction.

## Reviewer comments

Found by the implementing agent, 2026-12-12, while applying H7. Not reviewed.
