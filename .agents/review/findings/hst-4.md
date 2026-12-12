# hst-4: The account's Codex instructions and installed skills reach every game turn, undetected

**Severity**: MEDIUM — on the stated target the service runs as the owner's own account, so the
owner's coding-agent instructions precede the player's text in every Codex turn. They can bend the
narration, and the other test player (H6) can ask the GM to repeat them.

**Status**: Verified (verified by Codex's review over `f19013c..e6360a1`, for the instructed detection and notice; hst-9 covers the further exposure it found)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

At reviewed SHA `e8a8ad068351d01bc726c73c35b34ca23c88ccf3`: `codexExecArgs` passes
`--ignore-user-config`, which does not cover these files. The README's only control was "keep none
there". The plan's C1 record showed `$CODEX_HOME/AGENTS.md` reaching the model as a user message,
and `project_doc_max_bytes=0` did not remove it.

## Predicted observable failure

A Codex game turn carries the account's own agent instructions and its skill list ahead of the
player's text.

Shown with stub runs of the real CLI (0.174.0, the final A5 argv, a loopback stub, scratch `HOME` and
`CODEX_HOME` holding synthetic marker files, no turn spent). Each marker was counted in the request
body:
- `$CODEX_HOME/AGENTS.md`: present.
- `AGENTS.override.md`: present, and in place of `AGENTS.md` when both exist.
- An installed skill's name and description, from `$CODEX_HOME/skills/<name>/SKILL.md` and from
  `$HOME/.agents/skills/<name>/SKILL.md`: present. Its body is not sent.

The CLI's bundled skills (`$CODEX_HOME/skills/.system`, installed by the CLI itself) are listed in
every case, with the folders' paths.

## What

The account's own Codex setup reaches the model whatever the provider's switches, and the provider
said nothing about it.

## Approach

Following the orchestrating session's instruction (detect, show, recommend; never refuse):
- `inspectCodexAccountFiles(childEnv)` looks in the Codex home (`CODEX_HOME`, else `$HOME/.codex`)
  for `AGENTS.md` and `AGENTS.override.md`. It counts `SKILL.md` files under `<Codex home>/skills`
  (the bundled `.system` folder aside) and `$HOME/.agents/skills`, with a bounded walk over
  directory listings only. No file is opened.
- `describeCodexAccountFiles` gives the plain phrase. `callCodex` logs one line per Codex call
  naming what is present ("[Codex] This call also sends the model the account's AGENTS.md and 3
  installed skills."), and the call goes on.
- The status row carries `accountFiles` (two booleans and a count, whitelisted in
  `safeCodexStatus`), and the Codex row's text adds "every turn also sends the model …".
- The README replaces "keep none there" with what reaches every turn, and recommends a dedicated
  Codex home signed in with `CODEX_HOME=<folder> codex login`. It says what that keeps out (the
  account's instructions, its skills under the Codex home, and its `config.toml` read by
  `login status` and `debug models`) and what it does not (skills under `~/.agents/skills`, which
  follow `HOME`).

## Files changed

- `codex-provider.js` — `codexHomeDir`, `inspectCodexAccountFiles`, `describeCodexAccountFiles`;
  the log line in `callCodex` (a `logger` option, default `console`); `accountFiles` in
  `getCodexStatus`.
- `model-catalog.js` — `safeCodexStatus` whitelists `accountFiles`.
- `admin/model-registry.js` — `codexStatusText` adds the notice; a copy of the wording, since the
  page cannot import the Node module, held identical by a test.
- `test-codex-provider.mjs`, `test.js` — `testAccountFiles`; the status expectations gain
  `accountFiles`.
- `README.md` — the Codex section.

## Guard proof

`test-codex-provider.mjs::testAccountFiles`. Each of these mutations fails it, and each was
restored:
- `AGENTS.override.md` not detected;
- the bundled `.system` skills counted;
- `~/.agents/skills` not scanned;
- the log line removed;
- turns refused when files are present ("The account files never stop a turn");
- detection opening the files (the test makes `AGENTS.md` and a `SKILL.md` unreadable, and they
  must still be found);
- the status row dropping `accountFiles`;
- the admin text omitting the notice.

As an integration check against the real CLI (status only, no generation), the account here reports
`AGENTS.md` present and no installed skill of its own.

## Known gaps

- Not prevented, by instruction. Whether the host's service gets its own Codex home is a host
  question taken to the owner.
- Skills under the service account's `~/.agents/skills` still reach the model even with a
  dedicated Codex home.
- A system layer `/etc/codex/config.toml` is named in the binary but was not tested (absent here).
  Any tool it added would fail the H5 check.
- The walk counts `SKILL.md` files to a depth of four. Codex's own discovery rules beyond the
  recorded layouts are not established.
- The `/admin` page itself was not exercised: the browser suite cannot run on this host.

## Reviewer comments

Reviewer: claude / claude-fable-5-2 / effort not stated / not stated — `codereview` generation
half, read-only, over `9b11bf8..e8a8ad0`, reviewed SHA `e8a8ad068351d01bc726c73c35b34ca23c88ccf3`,
2026-12-12, dispatched by the orchestrating session. Fable's finding G1. Fable suggested refusing
or showing; showing was taken, by the orchestrating session's instruction.
