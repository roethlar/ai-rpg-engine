# hst-16: Policy is matched as text, not parsed as TOML (Codex's M2)

**Severity**: HIGH (as raised by the reviewer); its misses accepted under H7: machine-wide settings

**Status**: Corrected after Codex's third confirmation: the misses stay accepted (machine-wide); the false refusals and the login-removal race are on the plan's owner list (hst-28)

**Branch**: — (no work yet)

**Commit**: —

## Evidence

`codexSystemPolicyConflicts` matches key names by regex. A quoted TOML key (`"forced_chatgpt_workspace_id"`) slips past it, while an inline comment naming a key, or a compatible rule (an `allowed_login_methods` allowing only ChatGPT), refuses.

## Predicted observable failure

A quoted workspace restriction reaches `exec`'s workspace enforcement, which removes the stored login; compatible or commented configuration disables every turn. Reviewer's reading; not reproduced here.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated — `codereview` second confirmation, read-only, over `542376b..dd708cf`, reviewed SHA `dd708cf030a8b210b0f01d909ee7b9bb54091e9e`, 2026-12-12 19:29:56–19:39:16 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`.

## Under H7 (2026-12-12)

- **Misses: accepted residual.** A quoted or otherwise respelled key in `/etc/codex/` slips past
  the text match. Such a file is machine-wide, and H7 accepts machine-wide settings; the Claude Code
  provider checks none.
- **False refusals: the check is kept.** By the code, an inline comment that names a key, or a
  requirement that agrees with the pins (for example `allowed_login_methods = ["chatgpt"]`), refuses
  every Codex turn. H7 allows removing a check that refuses wrongly; it does not require it. The
  check is kept for two reasons. First, these refusals need a machine-wide Codex file that names
  these keys, which an operator writes deliberately, and the refusal names the file and key (never
  the value). Second, under H7 the stored login it protects (hst-12: a mismatched policy makes
  `exec` delete it) is the owner's own. A judgment call, flagged: removing the matcher would also be
  consistent with H7.

## Corrected after Codex's third confirmation

Codex disputed this, and the evidence agrees. The Claude Code provider has no text matcher that refuses
a comment or a compatible rule, so the false refusals are Codex-specific. Codex's organisation-policy
path can also remove the stored login, where Claude Code's documented mismatch exits at start. That is
hst-28: the policy is now re-checked before every tool check. A sound TOML parse is not small, so the
matcher stays. Its false refusals, and the remaining login-removal race, are on the plan's owner list.
Respelled keys that slip past the matcher stay an accepted residual: they are machine-wide policy, the
same exposure as hst-15, which Codex upheld.
