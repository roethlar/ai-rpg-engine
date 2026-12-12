# hst-3: The first-time database command does not say to run it as the service's account

**Severity**: LOW — the service fails loudly rather than silently, but an install done from a root
shell leaves it unable to start until the files are re-owned.

**Status**: Verified (verified by Fable's review of A5, over `9b11bf8..e8a8ad0`; the `sudo` form not run)

**Branch**: `master` (one finding per commit)

**Commit**: the `docs:` commit that adds this record

## Evidence

At reviewed SHA `9b11bf816515fb81dc2fc7435edb2bcb17a19762`, the README's "The first start and
later starts" shows `RPG_DB_PATH=… node --input-type=module -e '…initDb…'` with no account, beside
an example unit with `User=aetheria`. `db.js:12-20` creates the data folder and the database as
whoever runs it.

## Predicted observable failure

Run from a root shell, the database, its folder and its `-wal`/`-shm` files are root-owned. The
service account cannot write them and the service cannot start, retrying every ten seconds
(`Restart=on-failure`, `RestartSec=10`).

Shown without root: a database made with the README's command was given the permissions a root-made
one has for the service account (file and folder not writable). The unit's `test -s` passed. Its
`sqlite3 … "SELECT 1 FROM campaigns LIMIT 1;"` failed with "attempt to write a readonly database":
the WAL database needs its `-shm` file, which cannot be created in that folder. `initDb()` failed
with `SQLITE_READONLY`. Fable predicted the pre-checks would pass and `initDb` would fail; here the
start fails one step earlier, at the `sqlite3` pre-check, with the same outcome.

## What

The install instruction left the creating account implicit, and the database must belong to the
account that later writes it.

## Approach

The README now says to run the command from the app folder as the service's account, shows
`sudo -u aetheria env RPG_DB_PATH=… node …` (the example account of the example unit), and says
why: the database, its folder and its `-wal`/`-shm` files must belong to that account, or the
service cannot start.

## Files changed

- `README.md` — "The first start and later starts": the account, the `sudo -u` form, and the
  reason.

## Guard proof

README only: `git diff --check` passes. The failure was shown as above. The fixed command itself was
not run, because `sudo` is not available to this agent.

## Known gaps

None beyond the unrun `sudo` form.

## Reviewer comments

Reviewer: claude / claude-fable-5-2 / effort not stated / not stated — as in `hst-1`. Fable's
suggested wording and example were adopted.
