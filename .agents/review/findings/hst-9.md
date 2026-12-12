# hst-9: A player's text can pull an installed skill's whole SKILL.md into the turn

**Severity**: HIGH — a seat player naming a skill as `$name` brings its full contents (possibly
private operating instructions) into the model's context, where narration can repeat them, even
with no tool offered.

**Status**: Partly closed by Codex's second confirmation (`542376b..dd708cf`); its residual is hst-18, handled under H7

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

At reviewed SHA `e6360a1783d7f9b1829f96e50e01f1251c527951`, `callCodex` forwards the game prompt
unchanged. At `rust-v0.174.0` and `rust-v0.165.0`, `codex-rs/skills/src/selection.rs` scans ordinary
user text for `$name` mentions (`mentions.rs`, sigil `$`) and loads the matched skill into the
request. The host roots (`ext/skills/src/host_roots.rs`) are:
- `<Codex home>/skills` (with the bundled `.system` set);
- `~/.agents/skills`;
- the system layer's admin `skills`;
- project roots under the working folder.

hst-4 had recorded only names and descriptions reaching the model.

## Predicted observable failure

A turn whose player text names an installed skill carries that skill's `SKILL.md`.

Reproduced on 0.174.0 with the stub, scratch homes and synthetic skills, no model involved. The
prompt "The player says: I cast $k4-skill, then $k4-user, then $imagegen …" produced three `<skill>`
user messages holding the full bodies: of the Codex-home skill, of the `~/.agents/skills` one and
of the bundled `imagegen`. The same layout without mentions sent only the listing.

## What

Player text could activate host skills, and nothing kept them out of game turns.

## Approach

- Tried first: `--enable skip_host_skill_discovery`, the one feature switch of the existing family,
  which empties host skills unless an extension requires them. It had no effect in `codex exec`
  (bodies still loaded).
- `-c skills.include_instructions=false` and `-c skills.bundled.enabled=false` now join the
  switches. These two alone still let host skills load by mention.
- `listCodexSkillFiles` lists every host `SKILL.md` from directory listings: the Codex home's
  skills (`.system` aside), `~/.agents/skills` and the admin root (`/etc/codex/skills`, or the
  `%ProgramData%` one), each with its resolved path. No file is opened. `codexSkillArgs` turns each
  off by path (`-c skills.config=[{path="…",enabled=false},…]`) in both the check and the
  generation.
- The skill set joins the configuration fingerprint, so a newly installed skill re-runs the check.
- Turns are never refused for skills.
- The hst-4 notice is corrected: only the `AGENTS` files reach the model; the admin row says how
  many installed skills are kept out. README updated.

## Files changed

- `codex-provider.js` — the two switches, `codexSkillArgs`, `listCodexSkillFiles`, the argv of
  check and generation, the fingerprint, and the notice.
- `admin/model-registry.js` — the corrected notice and the skills line.
- `test-codex-provider.mjs` — the fake CLI applies the recorded mention rule;
  `testSkillMentions`; the hst-4 expectations corrected.
- `README.md` — the Codex section.

## Guard proof

Each of these fails the tests, and each was restored:
- no per-path disables;
- the check run without them;
- the skills listing kept;
- the bundled skills kept;
- `~/.agents/skills` not scanned;
- the skill set left out of the fingerprint. This was caught only after the skill-change test was
  added.

The listing and bundled-skill mutations are caught by the argv assertion: the fake does not model
those two. On the real CLI, the module's own argv for the scratch layout let no body, bundled
skill or listing into the request, while the same argv without the per-path list let both host
skill bodies in. `--strict-config` accepts the new keys, and the check passes for the account's
models.

## Known gaps

- Project roots: the CLI also looks for `.agents/skills` (and `.codex` folders) up the working
  folder's tree. The working folder is a fresh temp folder, but a skills folder planted higher in
  the temp tree by another local account was not tested.
- The admin root could not be exercised (no root).
- Skills the CLI finds by rules beyond these roots and four levels of depth are not covered.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — as in `hst-6`. Codex's finding K4. Its
approach was adopted: keep game input from activating host skills while accepting turns, verified
with synthetic body markers, and correct the operator notice.

## Reopened (Codex's confirmation over `e6360a1..542376b`)

**Residual:** the provider's scan stopped at depth 4 and 2,000 entries. The CLI discovers to depth
6, with 2,000 directories and 20,000 entries per root (`ext/skills/src/loader` at `rust-v0.165.0`,
and the same at 0.174.0), so a skill beyond the provider's limit stayed selectable by mention. The
fake looked only one level deep.

**Fix:** the scan now goes to depth 8 and 50,000 entries per root, a superset of the CLI's limits
(turning off a path the CLI never found is harmless), in sorted order so its reach is
deterministic. The fake discovers recursively to depth 6, as the CLI does, and leaves out the
bundled `.system` set while `skills.bundled.enabled=false`.

**Test:** a skill five levels down, and one placed after 2,500 entries, are both turned off, and
mentioning them brings in no body. Restoring either old limit fails it. (The fake now also makes
the bundled-skills switch visible in behaviour, not only in the argv.)

## Under H7 (2026-12-12)

The residual is hst-18: its hidden-folder half is fixed, and a skill installed during a cold probe is
an accepted residual.
