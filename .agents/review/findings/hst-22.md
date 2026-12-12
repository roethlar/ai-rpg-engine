# hst-22: Under H7 the account's own AGENTS.md reaches every Codex turn, and no switch keeps it out

**Severity**: MEDIUM (the implementing agent's reading). The owner's coding-agent instructions go into
every game turn, where they can steer the narration and be repeated to the table. The Claude Code
provider keeps the account's CLAUDE.md out.

**Status**: Open: no fix within H7; with the owner, together with the over-budget skills.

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
2. Refuse Codex turns while the file exists. That would limit what the feature can do, and the
   owner's standing rule (relayed by the orchestrating session) is that no such limit is built in
   unless the owner asked for it or ruled on it. So it is the owner's decision. It would also take
   Codex away from an owner who keeps that file.
3. Accept it as a residual, with the notice. It is the owner's own file, sent to the owner's own
   subscription, as in the owner's coding use. The cost is a difference from Claude Code that H7's
   parity does not allow without a ruling.

Recommendation: option 3. Option 1 contradicts H7, and option 2 is a limit only the owner can
choose.

## On the target host today

On the target host, read by the orchestrating session on 2026-12-12 without reading any
credential (relayed; not checked by the implementing agent): Codex 0.165.0; no `/etc/codex`; no
`AGENTS.md`, `AGENTS.override.md` or `.env` in the account's Codex home; the account's
`~/.codex/skills` holds 5 `SKILL.md` files in 72 entries; no `~/.agents/skills`.

So this does not arise there today: the home holds neither file. The orchestrating session has asked
the owner whether to accept it, together with the over-budget skills (see the plan's Review, "Fable's
review of H7's application").

## Over-budget skills: the same kind of gap

Under H7, the skills that do not fit hst-14's 120,000-byte exclusion argument stay selectable by
`$name`. A root whose scan stops early (hst-23) counts the same way. That is another way Codex is less
isolated than Claude Code, whose `--disable-slash-commands` turns every skill off. As here, the owner's
own Codex files can reach a turn, the provider shows the count, and no switch closes it. On the target
host today, 5 skills fit easily.

## Reviewer comments

Found by the implementing agent, 2026-12-12, while applying H7. Fable's review of H7's application
(`ae367b4..e698eba`) found it accurate against 0.165.0's source. It noted that option 2's reason cited an
unrecorded instruction, now corrected, and that the over-budget skills are the same kind of gap.
