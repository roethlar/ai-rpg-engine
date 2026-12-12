# hst-2: The README's example unit can start the game in open mode and report it healthy

**Severity**: LOW — an operator's settings-file mistake, not a code defect, but it opens the game
and the admin API to the network while deploy checks see a healthy release, contrary to H1.

**Status**: Verified (verified by Fable's review of A5, over `9b11bf8..e8a8ad0`; not run under systemd)

**Branch**: `master` (one finding per commit)

**Commit**: the `docs:` commit that adds this record

## Evidence

At reviewed SHA `9b11bf816515fb81dc2fc7435edb2bcb17a19762`, the README's example unit (its
"An example systemd unit") sets `EnvironmentFile=` and `Environment=RPG_DB_PATH=…` and checks only
`RPG_DB_PATH`. `NODE_ENV=production` appears only in the prose above it. `server.js:1355` requires
`ACCESS_SECRET` only in production; `server.js:470-476` leaves the admin API open without
`ADMIN_SECRET` outside production.

## Predicted observable failure

A unit copied with a settings file that lacks or misspells `NODE_ENV` starts on every address with
no access check, an open `/api/admin`, and stored endpoints honoured, while `/healthz` answers 200.

Shown on loopback: the app's own server with no `NODE_ENV` and no secrets answered 200 to
`/healthz`, `/api/campaigns` and `/api/admin/settings`.

## What

The example pinned one environment value and not the one that turns production protections on.

## Approach

The unit now sets `Environment=NODE_ENV=production`. Because `EnvironmentFile=` overrides
`Environment=`, a start check reads the values the service really gets:
`ExecStartPre=/bin/sh -c 'test "$$NODE_ENV" = production && test -n "$$ACCESS_SECRET" && test -n "$$ADMIN_SECRET"'`,
in the same style as the existing `RPG_DB_PATH` check. The prose names the settings file as the
secrets' place. Nothing host-specific was added.

## Files changed

- `README.md` — the example unit: `NODE_ENV`, the production-and-secrets start check, its comment,
  and the settings-file note.

## Guard proof

README only: `git diff --check` passes. The check's command, run through `/bin/sh` as systemd runs
it, exits 0 only with `NODE_ENV=production` and both secrets non-empty. It exits 1 with `NODE_ENV`
unset, misspelt (`Production`) or `development`, with either secret missing, and with an empty
`ACCESS_SECRET`. `systemd-analyze verify` on the README's unit, extracted to a scratch file, exits 0
with no warning.

## Known gaps

Not run under systemd itself (no unit was installed or started on this host).

## Reviewer comments

Reviewer: claude / claude-fable-5-2 / effort not stated / not stated — as in `hst-1`. Fable's
suggested check was adopted as written.
