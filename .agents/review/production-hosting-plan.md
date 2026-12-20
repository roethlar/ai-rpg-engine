# Production hosting readiness (app side)

**Status (2026-12-12).** Drafted on the owner's request to run this app as a
supervised, always-on service on one of the owner's own servers and list it in
the owner's home portal. The owner ruled H1–H6 on 2026-12-12 (below, with
their wording) and then said "go" the same day (relayed by the orchestrating
session) to this scope: slices A0, A1, A2 and A5 built here and pushed to the
owner's private Gitea copy that the deployment installs from (never to the
public mirror); the host's scripts written with tests in the host repository
and reviewed as code; and the install, by an agent without root. The up-to-ten live Codex turns of A5's
evidence gates C1 and C2 were at first not approved (the 2026-09-08
decision requires the owner's approval of any agent-run live model call).
Asked later on 2026-12-12 "may an agent run up to ten live Codex turns?",
the owner answered "yes" (relayed by the orchestrating session), so A5 is
unblocked: its gates are recorded before its code. In the same answer the
owner named this work's reviewers (the 2026-07-26 opt-in decision): asked
"should Fable and Codex review the app's changes?", "yes": Fable first,
then Codex (gpt-6.2-astra, xhigh), by `codereview`, over A0, A1, A2 and A5. Work runs in
two phases: phase 1 builds A0, A1, A2 and A5 (committed here, not pushed),
then the orchestrating session dispatches code review; phase 2 pushes to the Gitea
copy and deploys. Reviewed in eleven Codex passes without consensus (the last
revision unreviewed); the record and its provenance are at the end.
Later on 2026-12-12 the owner ruled H7: Codex is isolated as Claude Code is
(below); the two-rules proposal of the Review section is not adopted.
On 2026-12-13, asked "yes or no: install the game as it stands, on the
host's Codex 0.177.4?", with the owner list (Phase 2 step, below) and the
version gap it records, the owner answered "yes". Phase 2 then pushed
`b2c9a79` to the Gitea copy and the host side installed it; the provider's
preflight passed on the host in the service's own environment (`ok: true`,
0.177.4, signed in, no tools for `default` and `gpt-6.3-astra`). The
install's record is in the host repository.
On 2026-12-20 the owner was told that the public mirror was 76 commits
behind, that one of those commits named two of the owner's machines in its
message and diff, and that the suite failed on Windows. The owner said go:
"yes rewrite on master, force-update master on gitea, and fix the test. then
push to both remotes." The three newest commits were rewritten into two with
the same file contents and neutral wording, and the Gitea copy's master was
force-updated. hst-43 and hst-44 fixed the suite on Windows. Master then goes
to both remotes, so the public mirror receives the hosting work. For master
as rewritten, this go replaces "never to the public mirror" above. The rule
below on host details stands, and this go applies it to commit messages as
well as tracked files. A clone that still holds the old tip (`abfb147`, with
`d0f5ee5` and `10d8889` beneath it) must be reset to the remote's master,
never merged or pushed: those commits carry the names.

**Where the host side lives.** Choosing the server, its account, service unit,
data location, backups, upgrade scripts, root steps and the portal entry is
host work, planned in the owner's private host-configuration repository
(`system_setup`, `.agents/plans/aetheria-hosting.md`). This repository is
mirrored publicly: host names, addresses, account names, server paths and
anything else about the owner's network never go into its tracked files,
including this plan and its review record.

## Scope

In scope: the app-side changes a supervised production deployment needs and
the documentation an operator follows.

- A0: the entry-point guard compares real paths, so the server also starts
  when launched through a symlinked path. Independent: the host's unit runs
  `node server.js` from the real app folder, so hosting does not wait for it.
- A1: an unauthenticated health endpoint the deploy tooling and the portal
  can poll.
- A2: README hosting guidance, and a correction of the stale Ollama section.
- A3: withdrawn from this plan (see "Docker, recorded for a separate
  plan" below).
- A4: withdrawn by the owner's H1 ruling (no open-access mode).
- A5: a Codex subscription provider, beside the Claude Code one (H3 ruled:
  phase 1).

Non-goals: gameplay, rules, UI or provider behaviour; the pending gameplay
verification run and the open playtests (they gate game quality, not hosting:
see H2); the auth system with key rights the owner named as the next step
(H1 ruling; a separate plan); remote-player connectivity, which the
2026-07-09 decision keeps with the owner; the Docker packaging defects
recorded below. This plan assumes the recommended native install (the host
plan's Docker-or-native decision); if the owner chooses Docker there, the
Docker work below and a Claude Code install inside the image come back
into scope before any deployment. Hosting does not change the maturity
statements in `.agents/repo-guidance.md` and `.agents/state.md`:
there is still no shipped or player-validated game.

## Owner decisions

Ruled by the owner on 2026-12-12 (relayed by the orchestrating session; the
owner's words in quotes):

- **H1 — Access in production: ruled (a), secrets on the server.** Asked
  whether to keep the host token and admin password or open the game on the
  LAN, the owner answered: "no, those will need to live on the server. next
  step is to implement an auth system with key rights. everyone should have
  the option to use their own key, if we can do that in a safe and secure
  way." Recorded reading: `ACCESS_SECRET` and `ADMIN_SECRET` stay, set on
  the server (no open-access mode; A4 withdrawn). The auth system with key
  rights is the next workstream after hosting, in its own plan. Open
  question for that plan, not assumed here: whether "their own key" means
  each person's own access key (the 2026-09-05 player-key direction) or
  their own AI-provider key (which would revise the 2026-06-11 decision
  that players never supply provider keys).
- **H3 — Codex as a provider: ruled "yes codex backend is phase 1".** Slice
  A5; its tool-access question is H5 below.
- **H4 — A live check by an agent after deployment: ruled "I don't care".**
  The plan keeps none: the 2026-09-08 decision requires the owner's approval
  of a live test's models, scope and spending, and nothing here needs one;
  the owner's first real session is the live check.
- **H2 — Open items before hosting: ruled "no".** Asked whether the
  open items block hosting (the non-production `baseUrl`/`ollamaUrl`
  hardening, optional and unapproved, which production mode does not use:
  `resolveAiEndpointPolicy` ignores request and stored endpoints and counts
  only the environment's `OLLAMA_URL`/`CUSTOM_ENDPOINT_URL`; and the
  gameplay-only run awaiting approval, a game-quality check), the owner
  answered "no". Neither blocks hosting; the host runs with
  `NODE_ENV=production`.
- **H5 — What Codex may do inside a game turn: ruled (b), "plain replies.
  read-only sandbox if plausible."** Context as asked: `codex exec` runs an
  agent with shell and file tools; in its `read-only` sandbox it can still
  read every file the service account can read, and game prompts carry
  players' text, so a crafted input could steer it to read a file and the
  narration would show it to the table. Recorded reading: A5 overrides
  Codex's model catalog so no tool reaches the model (evidence gate C2)
  and also keeps `--sandbox read-only`; if C2 shows the two cannot be
  combined, A5 records why and ships plain replies alone.
- **H6 — Whose turns may run on the owner's subscriptions: ruled (a),
  "there will only be one other test player. allow it."** A seat player's
  turns reach the same server AI configuration as the host's (`server.js`
  turn route), so with Claude Code or Codex assigned to a Council role, or
  as a role's fallback, the one other test player's turns run on the
  owner's personal subscriptions. No code change. Whether the vendors'
  terms allow that was not established; the owner allowed it knowing so.
- **H7 — How Codex game turns are isolated: ruled "codex should get the same
  process".** Context as asked: Codex's second confirmation left findings
  hst-15 to hst-21 and the residuals of hst-7 to hst-12 open, and the
  orchestrating session asked whether to replace most of A5's defensive
  machinery with two rules (the Codex child in a home of its own, with its own
  login; Codex turns refused while the host holds any system Codex
  configuration). The owner answered: **"what did we decide for Claude? codex
  should get the same process."** The two rules are not adopted. Recorded
  reading (the orchestrating session's):
  - Codex runs as the service's account, which is the owner's own, on the
    owner's own Codex install and sign-in (the account's `~/.codex`), with no
    separate home and no separate login. This also answers hst-4's open
    question: the service gets no Codex home of its own.
  - It is isolated by the same means as the Claude Code provider
    (`claude-code-provider.js`): the CLI's own switches (plain replies with no
    tools, no user configuration, no MCP, no skills); API-key and endpoint
    variables removed; a fresh temporary working folder; one turn, with no
    session saved; and a check that it is signed in with a subscription.
  - Parity with Claude Code is the bar, in both directions. Where a finding
    asks for guarding beyond the Claude Code provider's (machine-wide or
    managed Codex settings, enterprise cloud bundles, the owner's own Codex
    files changing between the check and the turn), it is an accepted
    residual, recorded in this plan and the README and not fixed. Where Codex
    is less isolated than Claude Code, it is fixed in the smallest way.
  - What is built and tested stays, and no new machinery is added. A check is
    removed only if it is broken or makes the game refuse wrongly, and each
    removal is listed with its reason.

## Facts (from the code at `24f32fb`)

- Runtime: `npm start` = `node server.js`; `engines.node >=22.23.4`;
  dependencies `express` 4.22.3, `sqlite3` 6.0.1 (native, built on
  `node-addon-api` 8, so its binary is Node-API and survives Node major
  upgrades), `dotenv`, `unicode-case-folding`; `playwright` is dev-only.
  `package.json` `allowScripts` permits only the `sqlite3` (and macOS
  `fsevents`) install scripts. The suite passed on Node 26.12.1 (state, 2026-10-23).
- Listening: `app.listen(PORT)` on every address (dual-stack), default 3000.
  Plain HTTP; TLS is the operator's (README "Hosting beyond your LAN").
- Entry point: `server.js` calls `startServer()` only when
  `path.resolve(process.argv[1])` equals `fileURLToPath(import.meta.url)`.
  Node gives the module's real path but `argv[1]` unresolved, so
  `node /path/through/a/symlink/server.js` exits without listening, while
  `node server.js` run from inside the real folder starts (checked with a
  scratch symlink and Node 26.14, 2026-12-11).
- Data: `RPG_DB_PATH` or `<app>/data/rpg_engine.db` (WAL mode, so also
  `-wal`/`-shm` files); narration audio under `<app>/data/audio/`
  (`audio-store.js`), generated images under `<app>/data/images/`
  (`rpg-engine.js`). Only the database path is configurable; `data` may be a
  symlink (paths are confined by string prefix, never `realpath`). Admin AI
  configuration, seats and campaigns live in the database. Schema migrations
  run in `initDb()` at every start and are not designed to be reversed.
- `.env` is read by `dotenv.config()` in `server.js` after its imports have
  evaluated, so `RPG_DB_PATH` from `.env` does not reach `db.js`; a service
  manager's environment does.
- Production mode (`NODE_ENV=production`): fail-closed start without
  `ACCESS_SECRET`; `/admin` 403 without `ADMIN_SECRET`; request- and
  admin-stored `baseUrl`/`ollamaUrl`/image endpoints ignored, environment
  only (`api-client.js` `resolveAiEndpointPolicy`, `server-config.js`).
- SSRF guard (`validateUrlForSsrfSync/Async`): an Ollama or custom endpoint
  on a private or loopback address is allowed only when its origin equals the
  environment's `OLLAMA_URL` (default `http://localhost:11434`) or
  `CUSTOM_ENDPOINT_URL`. An Ollama on another LAN machine therefore needs
  `OLLAMA_URL` set to exactly that origin. The server calls Ollama itself;
  browser CORS (`OLLAMA_ORIGINS`) is irrelevant.
- Claude Code provider (`claude-code-provider.js`): spawns `claude`
  (or absolute `CLAUDE_CODE_PATH`; a relative value is rejected) without a
  shell, in a fresh `mkdtemp` directory under the OS temp directory, with
  `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, `ANTHROPIC_BASE_URL` and the
  Bedrock/Vertex/Foundry switches stripped, `--tools ''`,
  `--setting-sources ''`, empty strict MCP config, one turn, no session
  persistence, 4 MiB output cap, 240 s default timeout. Before every
  generation it runs `claude auth status --json` and refuses unless
  `loggedIn === true` and `authMethod === 'claude.ai'`. A login made with
  `claude setup-token` (`CLAUDE_CODE_OAUTH_TOKEN`) reports `authMethod`
  `oauth_token` (observed outside this repository, 2026-12) and is refused;
  an interactive `claude auth login` reports `claude.ai`. The CLI runs with
  the service account's `HOME` and its sign-in; usage counts against that
  subscription.
- Defaults without admin configuration: `AI_PROVIDER` falls back to
  `gemini`, which fails without a key. `AI_PROVIDER=claude-code` with
  `AI_MODEL=default` makes every role use Claude Code's default model until
  `/admin` assigns others.
- Voice narration needs an OpenAI or xAI key; scene images need an OpenAI key
  or a local SD-WebUI endpoint (environment-only in production). Without
  them the app runs with voice off and procedural SVG art.
- Rate limits (`rateLimit`) key on `req.ip`. Behind a reverse proxy without
  `TRUST_PROXY`, every client shares the proxy's limits (10 turns, 5
  campaign creations, 20 admin requests per minute).
- No `SIGTERM` handler: a stop ends the process at once; committed SQLite
  transactions survive (WAL) and an in-flight turn's request fails.
- No health endpoint exists; `GET /` serves the static page (200) whether or
  not the database works.
- Logging is `console.*` (stdout/stderr): suited to a service manager's journal.
- Docker: the image (`node:22-slim`) has no Claude Code CLI, so the
  `claude-code` provider cannot work in it. `docker-compose.yml` sets
  `NODE_ENV=production` and passes neither `ADMIN_SECRET` nor the rest of
  `.env`; it still defaults `AI_PROVIDER=gemini`. The Dockerfile copies the
  whole build context (`COPY . .`) and there is no `.dockerignore`, so a
  configured checkout's `.env`, `data/` and `.git` go into the image layers,
  and the container's settings today come partly from that copied `.env`
  (read by `dotenv` at start). So in the current image `/admin` (the HTML
  page, always served) works only if the copied `.env` held `ADMIN_SECRET`;
  otherwise `/api/admin/*` answers 403 in production. Compose requires a
  non-empty `ACCESS_SECRET` at interpolation and persists only
  `/usr/src/app/data` (volume `rpg-data`).
- Tests: `node test.js` sets `RPG_DB_PATH` to a temp file before any
  dynamic import of `db.js`, imports `server.js` (so a `.env` in the working
  directory would be read), listens only on `127.0.0.1:0`, and never imports
  the opt-in live probes. Run it in a directory without `.env` and with an
  environment free of provider settings.

## Slices

One slice per commit, each with its records. Hosting needs A1; A0, A2 and
A5 may land in any order (A5 is phase 1 by the owner's H3 ruling, but the
game runs on Claude Code and Ollama without it). Suggested order: A1, A0,
A2, A5. A4 is withdrawn; its text below is kept only as the record of the
reviewed design. Verification entry point: `node test.js` (repo guidance);
docs-only slices: `git diff --check`. No slice touches `public/styles.css` or
`public/theme-vars.js`, so the browser suite is not required.

### A0 — Entry-point guard through symlinks

- `export function isEntryPoint(argv1, moduleUrl)` in `server.js`: `false`
  when `argv1` is empty; otherwise `fs.realpathSync(path.resolve(argv1)) ===
  fs.realpathSync(fileURLToPath(moduleUrl))`, `false` if either `realpath`
  throws. The guard at the end of `server.js` becomes
  `if (isEntryPoint(process.argv[1], import.meta.url))`.
- Tests in `test.js`: a temp folder holding a file and a symlinked folder
  pointing at it → `true` for the path through the link and for the real
  path; another file → `false`; empty or missing `argv1` → `false`; a
  missing file → `false`. And the guard itself, through Node: a child
  process runs `node <temp>/link/server.js`, where `link` is a symlink to
  the repository folder, with its working directory a fresh temp folder
  (no `.env`), an environment holding only `PATH`, `NODE_ENV=production`
  and a temp `RPG_DB_PATH`, and no `ACCESS_SECRET`: it must exit non-zero
  with "ACCESS_SECRET is required in production" on stderr (proving
  `startServer` ran; the check fails before any port is opened). The old
  guard exits 0 silently.
- Bite proof: restore the old `path.resolve(...) === fileURLToPath(...)`
  comparison inside `isEntryPoint` → the symlink case and the child-process
  case fail; keep `isEntryPoint` but wire the old comparison back into the
  guard → the child-process case fails; restore.
- Verify: `node test.js`; `git diff --check`.

### A1 — `GET /healthz`

- Route `GET /healthz`, outside `/api` (no authentication, no rate limit),
  registered before the static middleware. Response headers include
  `Cache-Control: no-store`.
- `200 {"ok":true,"revision":R}` when the database probe resolves within the
  timeout; `503 {"ok":false,"revision":R}` when it rejects or times out. No
  error text, configuration, provider status, path or secret in the body.
- Probe: `app.locals.healthProbe`, default `() => db.get(HEALTH_PROBE_SQL)`
  with `export const HEALTH_PROBE_SQL = 'SELECT id FROM campaigns LIMIT 1'`:
  it reads an application table, so an initialized empty database passes and
  a missing or unreadable `campaigns` table fails. Timeout
  `app.locals.healthTimeoutMs`, default 2000 (shorter than the 5 s a caller
  should allow; A2 says so). Both overridable for tests only. One timed
  result per database read: when no read is pending, a request starts one
  and stores `timed = Promise.race([read, deadline])`, where `deadline =
  app.locals.healthDeadline(healthTimeoutMs)` (default: a timer that
  settles as "timed out"; overridable for tests only); every request while that read is
  pending awaits the same `timed`, so after the deadline later polls answer
  503 at once and attach nothing new to the stalled read; when the read
  itself settles, the stored entry is cleared and the next request starts a
  fresh read.
- `R`: `export function readRevision(appDir)` returns the trimmed content of
  `<appDir>/REVISION` when it matches `^[0-9a-f]{40}$`, else `null`; read once
  at module load into `app.locals.revision`. Deploy tooling writes `REVISION`
  into each release; add `REVISION` to `.gitignore`.
- Tests in `test.js`, beside the existing `app.listen(0, '127.0.0.1')` server
  tests: (1) with `ACCESS_SECRET` set and no `Authorization` header →
  200, `ok: true`, `no-store`; (2) `readRevision` on a temp dir: valid SHA →
  the SHA, malformed or missing → `null`; the route echoes
  `app.locals.revision`; (3) a rejecting probe → 503, `ok: false`, body has
  exactly the two keys; (4) a test-controlled deferred probe with
  a test-controlled deadline (`app.locals.healthDeadline`, default a
  `healthTimeoutMs` timer; the test supplies a promise it settles itself):
  the first request is pending until the test expires the deadline, then
  answers 503; four more requests while the read is still pending each
  answer 503 without the test expiring anything again, and the probe has
  been called once; then resolve the read, and the next request calls the
  probe again and answers 200 (no wall-clock thresholds); (4b) the default
  deadline left in place, `healthTimeoutMs` 50 and a test-controlled
  deferred read: the request answers 503 (the test's own timeout is the
  only bound); then the test resolves the read, and the next request runs a
  fresh probe and answers 200, so no probe is left pending; (5) a probe that resolves after 30 ms
  with `healthTimeoutMs` 200 → 200; (6) `HEALTH_PROBE_SQL` run through a
  separate `sqlite3.Database` on temp files: an empty file rejects (no such
  table), a file with an empty `campaigns` table resolves; (7) the default
  probe through the route, in child processes (the database module is a
  singleton): `RPG_DB_PATH` at an SQLite file with no tables, `server.js`
  imported without `initDb()`, `app.listen(0, '127.0.0.1')`, `GET /healthz`
  answers 503; with an initialized database it answers 200. Each test
  restores `app.locals` and ends with no probe pending.
- Bite proof: remove the route → (1) fails; make the handler answer 200
  regardless of the probe → (3) and (4) fail; start a new probe per request
  → (4) fails; make the default deadline never settle → (4b) fails; set the
  SQL back to `SELECT 1` → (6) fails; restore.
- Verify: `node test.js`; `git diff --check`.

### A2 — README hosting guidance

- New section "Hosting as a service", generic (no host specifics):
  `NODE_ENV=production` and its consequences (the two secrets, or A4's mode if
  adopted; environment-only `OLLAMA_URL`, `CUSTOM_ENDPOINT_URL`,
  `IMAGE_ENDPOINT_URL`); `AI_PROVIDER=claude-code` / `AI_MODEL=default` as a
  key-free default; `CLAUDE_CODE_PATH` as an absolute path when the service's
  `PATH` lacks `claude`, and that the provider needs an interactive
  `claude auth login` of the service account (`setup-token` logins are
  refused); `TRUST_PROXY` set to the proxy's address only when its source
  address is stable; `/healthz` (callers allow at least 5 s; it answers
  within about 2 s); what `data/` holds and that it may be a symlink to a
  persistent directory, in which case the backup must take the link's
  target (a tool may store only the link); backup: the database the service actually uses (the
  service environment's `RPG_DB_PATH` when set, else `data/rpg_engine.db`)
  together with `data/audio` and `data/images`, taken as one unit in one
  stop. A copy of the stopped data folder (or a snapshot of it) is enough
  only when that database is inside it; otherwise also copy the database
  (with its `-wal` and `-shm`, or `sqlite3 <that database> ".backup
  <file>"`). Check a restore offline, before anything starts on it (a
  start would create a missing database and run migrations, and a running
  copy listens on every address and holds the restored provider settings):
  restore into a new folder; how the database is checked depends on how it
  was backed up — a physical copy of the stopped database (with its `-wal`
  file, if any) is compared file by file with the inventory taken then,
  while a `sqlite3 ".backup"` output (which folds the WAL into one file, so
  its bytes differ from the source) is compared with the checksum of that
  output file, recorded when it was written; then require the database and every media path to
  resolve (after following links) inside that folder, so nothing is read
  from the live data; confirm the backup tool's own content
  verification passed, and compare the restored media with an inventory
  made at backup time from the stopped source or its snapshot (relative
  paths and checksums of everything under `audio/` and `images/`, and of
  the database as described above; an empty media inventory must match an
  empty restore), because a narration folder left
  out of the backup altogether leaves no manifest to notice it by; open the restored database read-only and require
  `PRAGMA integrity_check` to say `ok` and the `campaigns`, `turns` and
  `server_settings` tables to exist and read; compare campaign and turn
  counts with a record made at backup time when there is one; check that
  every narration segment a manifest names and every image the database
  records is present. An initialized database with no campaigns, or
  holding only settings, and an empty media folder are valid results.
  Never play a narration to check it (a missing manifest makes the app
  synthesize a new one when a voice provider is configured); upgrade
  (in a fresh staged copy of the release — its whole source tree, no
  `.env`, no provider settings in the environment — run `npm ci`, then
  `node test.js` from that folder, since the suite reads `public/` relative
  to its working directory, then `npm prune --omit=dev`, then switch and
  restart; copy the data first because migrations run at
  start and are not reversible); first start versus later starts: the app
  creates a missing database, so initialize it once, deliberately, at
  install (`RPG_DB_PATH=<path> node --input-type=module -e 'const db = await
  import("./db.js"); await db.initDb(); await db.closeDb();'` in the app
  folder), and have every later start refuse to run without it, so a lost
  database or an unmounted data folder stops the service instead of
  starting an empty game (an initialized game with no campaigns stays
  valid); a generic systemd unit example whose `WorkingDirectory` is the
  app folder, whose command is `node server.js`, which sets `RPG_DB_PATH`
  in `Environment=` and, because `EnvironmentFile=` overrides
  `Environment=`, checks before each start that the value the service
  really gets is that absolute path
  (`ExecStartPre=/bin/sh -c 'test "$$RPG_DB_PATH" = <path>'`; a settings
  file naming another path then fails the start instead of opening an
  empty game there), refuses to start without that database and its game
  schema, before the app's own start-up migrations can create one
  (`ExecStartPre=/usr/bin/test -s <path>`, then a read of the `campaigns`
  table, for example `ExecStartPre=/usr/bin/sqlite3 <path> "SELECT 1 FROM
  campaigns LIMIT 1;"` or the same query through `node:sqlite`), and, when
  media live outside the app folder, refuses to start unless the app's
  `data` exists and resolves to that persistent folder (a missing link, or
  a plain folder in its place, fails: narration and images are written
  under `data/` whatever `RPG_DB_PATH` says, and the app creates missing
  folders), and, when the data lives on another mount, declares
  `RequiresMountsFor=<data folder>`.
- Rewrite "Using Local Models (Ollama Configuration)": the server, not the
  browser, calls Ollama (no CORS setting needed); configure providers in
  `/admin`; in production `OLLAMA_URL` is the endpoint and a LAN address is
  allowed only at that origin; an Ollama on another machine must listen
  beyond loopback (`OLLAMA_HOST`).
- "Docker Installation": a warning only, no new configuration advice, until
  the separate Docker plan lands: the Docker files are not ready for
  production use; the build copies the whole folder, so a configured
  checkout's `.env` (with any keys and an `ADMIN_SECRET`, which then opens
  `/admin`'s API) and local data end up inside the image; the Compose file
  passes no `ADMIN_SECRET` of its own; the image has no Claude Code. The
  native install is the planned production path.
- Verify: `git diff --check`.

### Docker, recorded for a separate plan (formerly A3)

Not needed to host the app natively, and withdrawn from this plan after four
review passes kept widening it. The defects stand as found (Facts, Docker):
the build copies the whole working folder, so a configured checkout's
`.env`, local databases and other untracked files enter the image and its
layers; settings reach the container only through that copied `.env`
(read by `dotenv` after `db.js` has already chosen its database, so a
`RPG_DB_PATH` there has no effect); Compose does not pass `ADMIN_SECRET`;
and once `.env` is passed as process environment (`env_file`), a
`RPG_DB_PATH` in it would move the database out of the `rpg-data` volume
unless Compose pins it. The approach reviewed so far, for
that plan to start from: build only from a fresh `git archive` of a commit
in a temporary context holding just the Dockerfile and that archive, which
the Dockerfile consumes explicitly; pass `.env` at runtime with `env_file`;
pass `ADMIN_SECRET`; pin `RPG_DB_PATH` inside the volume; and prove it on a
Docker host with untracked scratch files (also in a previously unpacked
release), dummy secrets, the committed import fixture
(`test-fixtures/campaign-bundle-v1.json`, no model call), and a smoke-test
override with its own image tag, container name, loopback port and volume.

### A4 — Open-access production mode (withdrawn: H1 ruled (a))

Not to be built. The design reviewed before the ruling, kept for the record:

- `ACCESS_MODE` environment value: unset or `secrets` = today's behaviour;
  `open` = in production, `startServer` does not require `ACCESS_SECRET` and
  `authenticateAdmin` admits requests without `ADMIN_SECRET`; any other value,
  or `open` together with either secret set, makes `startServer` throw
  before listening. The startup banner states the open mode.
  `startServer(port, host)` gains an optional `host` (unset: every address,
  as today) so tests can listen on loopback only.
- Tests, all on `startServer(0, '127.0.0.1')` with a temp database:
  production + `open` starts and `/api/campaigns` and `/api/admin/settings`
  answer without credentials; production + unset still throws without
  `ACCESS_SECRET`; `open` with `ACCESS_SECRET` alone set throws; `open` with
  `ADMIN_SECRET` alone set throws; an unknown value throws; seat tokens
  still authenticate as seats in `open`; and ordinary production, unchanged:
  `ACCESS_SECRET` set, `ADMIN_SECRET` absent, `ACCESS_MODE` unset —
  `/api/admin/settings` still answers 403. Bite proof for each guard.
- `docker-compose.yml` is not changed: it keeps requiring `ACCESS_SECRET`.
- Verify: `node test.js`; README (A2) updated in the same slice.

### A5 — Codex subscription provider (H3: phase 1)

- Provider id `codex`, beside `claude-code` in `AI_PROVIDERS`, the admin
  provider table and the registry; no API-key field. New module
  `codex-provider.js`, modelled on `claude-code-provider.js`.
- The child: `CODEX_PATH` (absolute) or `codex`, no shell, in its own
  process group, in a fresh `mkdtemp` folder; an explicit environment, not
  the server's (`HOME`, `PATH`, `LANG`, and `CODEX_HOME` only if set), so no
  `OPENAI_API_KEY`, `CODEX_API_KEY`, `CODEX_ACCESS_TOKEN`, `OPENAI_BASE_URL`
  or other credential or provider variable reaches it; `--ignore-user-config`
  (no account-level settings or MCP servers), `exec --json --ephemeral
  --skip-git-repo-check --sandbox read-only -C <tmp> [-m <model>] -`, plus
  H5's tool override (H5 ruled (b); the `read-only` sandbox stays, per
  the same ruling). The Council role's system instruction
  goes through Codex's developer-instruction channel (the configuration key
  established in C1), the prompt on stdin, so player text never carries the
  role's priority. Output capped at 4 MiB; `CODEX_TIMEOUT_MS` (default
  240 s) kills the whole process group (the npm launcher starts a native
  binary), and the call is retried only after the group is gone.
- Reply: success requires the terminal `turn.completed` event and exit
  status 0; the reply is the last `agent_message` item before it (an
  earlier one may be a preamble). `turn.failed`, a missing terminal event,
  a non-zero exit or the output limit is an error with no raw output in its
  message; `error` events that the stream later recovers from (reconnects)
  are not. Transient classes (retried once, then the role's fallback, per
  the 2026-07-03 decision): timeouts, and what C1's recorded streams show
  for usage limits and server errors.
- Sign-in before each generation and in the admin status row (no
  generation), in the same explicit environment and configuration as the
  generation: `codex --version`, then `codex login status`, which must
  report a ChatGPT sign-in; an API-key sign-in or none is refused.
- H5 (ruled (b)): the provider is available only after a tool check for the
  exact CLI version and model passes — the model-visible tool list, read
  from what the CLI sends the model (not from a prompt's answer), is empty;
  the result is stored with the CLI version and the configuration hash, and
  a changed CLI, model or configuration makes the provider unavailable until
  the check passes again.
- Evidence gates, recorded in this plan before code: C1 — recorded
  `--json` streams for success, a failed turn and a reconnect, the
  developer-instruction key, and `codex login status` for a ChatGPT
  sign-in, an API key and none (a usage-limit stream is captured only if
  one occurs; otherwise its handling follows the documented shape and is
  tested from a synthetic fixture); C2 (H5) — the tool-list check
  above on the installed version. C1 and C2 cost a few turns of the owner's
  Codex allowance; they are agent-run model calls, so per the 2026-09-08
  decision their scope (these prompts, at most ten turns) needs the
  owner's go first. All failure-path tests use recorded or synthetic
  streams, never live calls.
- Tests (injected runner): argv, environment (only the allowed names) and
  configuration; the process group killed on timeout before a retry; reply
  extraction from the recorded streams (preamble then answer; recovered
  reconnect; missing terminal event); each failure path; the output cap; the
  sign-in refusals; the tool-check gate (unavailable before a pass, after a
  version change, after a configuration change); the admin status row; a
  role configured with `codex` routes through it and falls back on a
  transient error. Bite proof for each guard.
- Verify: `node test.js`; README (A2's provider section) gains Codex.

## Records

- `.agents/state.md`: one "Now" entry pointing here (added with this plan).
- `.agents/review/index.md`: the review outcome line (below) when a review runs.
- On each owner ruling: record its wording here and, if durable, in
  `.agents/decisions.md`.

## Implementation record

Phase 1 (build), under the owner's 2026-12-12 go (Status). Each slice is one
commit; the suite runs as `env -i PATH=/usr/bin:/bin HOME=<scratch>
LANG=C.UTF-8 node test.js` from the repository root (no `.env`, no provider
settings), after `npm ci` in the clone.

- **A0 landed (2026-12-12).** `isEntryPoint(argv1, moduleUrl)` in
  `server.js` and the guard calling it; `testEntryPointGuard` in `test.js`
  (the helper cases, and `node <tmp>/repo-link/server.js` through a
  symlinked folder, which must fail on the production secret check). The
  suite passes on Node 26.14.0. Shown to bite, each restored: (1) the old
  `path.resolve(argv1) === fileURLToPath(moduleUrl)` comparison inside
  `isEntryPoint` fails "A path through a symlinked folder names the
  module"; (1b) the same with that assertion skipped fails the
  child-process case (the child exits 0 without starting); (2)
  `isEntryPoint` kept and the old comparison wired back into the guard
  fails the child-process case. Choice where the plan was silent: the test
  also checks a module URL whose file is missing (`false`).
- **A1 landed (2026-12-12).** `GET /healthz`, `HEALTH_PROBE_SQL`,
  `readRevision` and the single-flight timed read in `server.js`;
  `/REVISION` in `.gitignore`; `testHealthEndpoint` in `test.js` (cases 1–7
  as planned). The suite passes. Shown to bite, each restored: (1) the
  route removed fails "/healthz answers without an Authorization header";
  (2) 200 regardless of the probe fails case 3 ("A failing database read
  answers 503") and, with case 3 skipped, case 4 ("An expired deadline
  answers 503"); (3) a new probe per request fails case 4 ("A poll during
  the stalled read answers 503 at once"); (4) a default deadline that never
  settles fails case 4b at the test's own 10 s bound ("The default deadline
  answers a stalled read"); (5) `SELECT 1` fails case 6 ("Missing expected
  rejection") and, with that check skipped, case 7 ("The default probe
  fails on a database without tables"). Choices where the plan was silent:
  `revision` is `null` when unknown; a probe that throws synchronously and a
  deadline that rejects both count as failures (503); the default
  deadline's timer is unreferenced, so it never holds the process open; the
  route sits after the security-header and body-size middleware, before the
  static files; `.gitignore` anchors the file to the root (`/REVISION`);
  case 7's table-less database is a non-empty SQLite file (`PRAGMA
  user_version = 1`), not a zero-byte one.
- **A2 landed (2026-12-12).** README: a new "Hosting as a Service" section
  (production mode, the key-free Claude Code default, `TRUST_PROXY`,
  `/healthz`, data, backups with a backup-time inventory, the offline
  restore check, upgrades in a staged copy, the deliberate first-time
  database creation, and a generic systemd unit with the four start
  checks); "Using Local Models" rewritten (the server calls Ollama; `/admin`;
  `OLLAMA_URL` in production and for LAN addresses; `OLLAMA_HOST`); "Docker
  Installation" reduced to the warning. Docs only: `git diff --check`
  passes; no test reads the README. Choices where the plan was silent: the
  unit example uses placeholder paths under `/srv/aetheria` and an example
  account, matching no real host; the README notes that `localhost` and
  `127.0.0.1` are different origins for the address check, and that a stop
  ends a turn in progress (no `SIGTERM` handler). Not changed (a separate
  finding, left for its own commit if wanted): the configuration section's
  "production refuses to serve it without the secret" says `/admin`; in
  fact the page is served and its API answers 403.
- **Phase 1 closed (2026-12-12).** A0 `61e7595`, A1 `62b5afa`, A2 `34ed311`, all
  unpushed. An end-to-end check of the built server, no model involved: `node
  <symlinked folder>/server.js` in production mode with a scratch database and a
  `REVISION` file started, `GET /healthz` answered 200 with `Cache-Control: no-store`
  and that commit, and `/api/campaigns` without a token answered 401. A5 not started
  (blocked on the owner's approval of C1/C2's live turns). Next: code review, then
  phase 2.

### A5 evidence gates C1 and C2 (recorded 2026-12-12)

Under the owner's "yes" to up to ten live Codex turns (Status). codex-cli 0.174.0
(the npm launcher of the native musl binary), Node 26.14.0. Every run used an
explicit environment (`HOME`, `PATH=/usr/bin:/bin`, `LANG=C.UTF-8`, and
`CODEX_HOME` only where named), the prompt on stdin, and a fresh temporary
folder as `-C`. Live turns used the owner's ChatGPT sign-in; no credential file
was read and none was created except a synthetic API key in an empty scratch
`CODEX_HOME`. Raw captures stayed in scratch files; paths, ids and account
details are redacted here. Sources besides the runs: `codex --help`, `codex exec
--help`, `codex debug --help`, the binary's strings, and codex-cli's public
source at tag `rust-v0.174.0` (`codex-rs/codex-api/src/api_bridge.rs`,
`codex-rs/protocol/src/error.rs`, `codex-rs/protocol/src/openai_models.rs`,
`codex-rs/core/src/tools/spec_plan.rs`).

**Method for C2 (no turn spent).** The real CLI, with the A5 argv plus `-c
model_provider="c2stub" -c model_providers.c2stub.name="c2stub" -c
model_providers.c2stub.base_url="http://127.0.0.1:<port>/v1" -c
model_providers.c2stub.wire_api="responses"`, sent its model request to a
loopback Responses-API stub (Node standard library, canned SSE:
`response.created`, `response.output_item.added`/`.done`, `response.completed`),
which logged each request body. That body is what the CLI sends the model. In
0.174.0 the tools travel in two places: the top-level `tools` field (hosted and
direct tools) and an `input` item `{"type": "additional_tools", "role":
"developer", "tools": [...]}` (namespaces such as `functions`, `clock`,
`collaboration`, `mcp__codex_apps__*`; code mode's `exec` lists its nested tools
in its description). Cross-check: `codex debug prompt-input` (generation-free,
the real `openai` provider) gave the same `additional_tools` lists as the stub
at baseline and none under the A5 configuration; it omits hosted tools such as
`web_search`, so the stub capture is the complete one. Its limit: the request
to the vendor itself is TLS and was not read; the stub shows what this CLI
version builds for the model under this configuration and sign-in.

**Correction (hst-6, from Codex's review).** The stub provider below lacked
OpenAI authentication (`requires_openai_auth`), and the CLI offers
`image_gen` only to OpenAI-authenticated providers. So these results missed
it. Rerun with that setting under the owner's sign-in (no turn), the same
configuration offered `image_gen{imagegen}` to `gpt-6.2-sol` and
`gpt-6.2-astra`. The real provider would have offered it in live turns 1–3.
The check now runs with OpenAI authentication, and `--disable
image_generation` removes the tool. See the code review of the hosting
work, under Review.

**C2 results.**

- Baseline (no override; `--ignore-user-config`, `--sandbox read-only`, an
  empty `CODEX_HOME`): `functions{exec (code mode, nesting apply_patch,
  exec_command, write_stdin, view_image, the MCP resource tools), wait,
  request_user_input, request_user_input_async, send_message_to_user_async}`,
  `clock{sleep}`, `collaboration{followup_task, interrupt_agent, list_agents,
  send_message, spawn_agent, wait_agent}`. Signed in (the owner's `CODEX_HOME`,
  its `config.toml` ignored) code mode also nests `request_plugin_install`.
- The model-catalog override: `-c model_catalog_json="<tmp>/model-catalog.json"`
  (`codex debug models` output with, in every entry, `apply_patch_tool_type`
  null, `shell_type` `"disabled"`, `tool_mode` `"direct"`,
  `experimental_supported_tools` `[]`, `multi_agent_version` null,
  `supports_search_tool` false; enum values from `openai_models.rs`). Alone it
  removes code mode, the shell and the patch tool; left: `request_user_input`,
  `view_image`, `get_goal`/`create_goal`/`update_goal` and
  `multi_agent_v1{...}`. Without the catalog override the switches below leave
  code mode's `exec`, `wait`, `clock` and `collaboration`: the override is
  needed, as H5's reading assumed.
- The switches, each shown needed by removing it alone: `--disable view_image`,
  `--disable goals`, `--disable multi_agent`, `-c
  tools.experimental_request_user_input.enabled=false` (empty `CODEX_HOME`);
  `-c web_search="disabled"` and `--disable shell_tool` (for `gpt-5.5`, which
  keeps the hosted `web_search`, and for a model missing from the catalog,
  which gets the CLI's fallback metadata with `exec_command`, `write_stdin` and
  `web_search`); `--disable apps` (signed in only: without it the request
  carries ChatGPT's apps tools `mcp__codex_apps__*` — sites, environment
  variables, parental controls and others acting on the account — plus the
  three MCP resource tools and `request_plugin_install`). `--disable plugins`
  and `--disable tool_suggest` change nothing once apps are off; they stay as
  redundancy. **An empty-home check would have passed while a signed-in run
  offered tools**, so the check must run with the account's own sign-in.
- With the catalog override and all switches, signed in: no `additional_tools`
  item and no top-level `tools` (or `tools: []`) for every model in the
  account's catalog (`gpt-6.2-sol`, `gpt-6.2-astra`, `gpt-reserve`,
  `gpt-6.1-terra`, `gpt-6.1-sol`, `gpt-6-astra`, `gpt-6-sol`, `gpt-6-luna`,
  `gpt-5.6-sol`, `gpt-5.6-terra`, `gpt-5.6-luna`, `codex-auto-review`), for
  `gpt-5.5` and an unlisted name with the bundled catalog, and with no `-m`
  (the CLI then chose `gpt-6.2-sol`, the catalog's first). Every input item was
  a `message` (developer: Codex's base instructions, then the developer
  instruction, skills and permissions text; user: environment context, then
  the prompt).
- **The read-only sandbox and the override combine.** `--sandbox read-only`
  changes only the permissions text, never the tool list (the same empty list
  without it), and live turn 1 below ran with both.
- `--strict-config` refuses an unknown `-c` key before any request (exit 1,
  "Error loading config.toml: unknown configuration field `tools.no_such_key_c2`
  in -c/--config override"); an unknown `--disable` name is refused with or
  without it ("Unknown feature flag"). So a switch a later CLI drops fails the
  run instead of being ignored.
- The account's catalog differs from the bundled one (signed in: adds
  `gpt-reserve`, lacks `gpt-5.5` and two hidden entries), so the catalog to
  rewrite is the one `codex debug models` reports in the provider's own
  environment.

**C1 results.**

- **Argv correction.** `--ignore-user-config` is an `exec` option in 0.174.0:
  `codex --ignore-user-config exec …` fails ("unexpected argument
  '--ignore-user-config' found"). The child runs `codex exec
  --ignore-user-config …`.
- **The developer-instruction key** is `developer_instructions`, given as `-c
  developer_instructions=<TOML basic string>`. A value with newlines, quotes,
  a backslash, a tab, non-ASCII text and a control character, encoded as a TOML
  basic string (`\"`, `\\`, `\n`, `\t`, `\r`, `\uXXXX` for other controls and
  DEL), arrived byte for byte as the first content item of its own developer
  message, after Codex's base instructions; the prompt from stdin arrived as
  the last user message. An unencoded value that parses as TOML fails the run
  (`developer_instructions=true`: "invalid type: boolean `true`, expected a
  string"). The `-c` value replaces a configured one (web_portal E7, same
  version).
- **Live turn 1 (success):** `-m gpt-6.2-sol`, the A5 argv, developer
  instruction "Reply with exactly the single word HERON-C1 and nothing else.",
  prompt "Which word were you told to reply with?": exit 0 in 2.9 s;
  `thread.started` (`thread_id`), `turn.started`, `item.completed`
  `{"type": "agent_message", "text": "HERON-C1"}`, `turn.completed` with
  `usage` (`input_tokens` 8408, `cached_input_tokens`,
  `cache_write_input_tokens`, `output_tokens` 8, `reasoning_output_tokens`).
  stderr held only the warning that `codex exec` rejects approval requests.
- **Live turn 2 (failed turn):** `-m c1-no-such-model`: exit 1 in 2.4 s;
  `thread.started`; `item.completed` `{"type": "error", "message": "Model
  metadata for `c1-no-such-model` not found. Defaulting to fallback metadata;
  …"}` (a warning item, not the end); `turn.started`; `error` and
  `turn.failed` `{"error": {"message": "The 'c1-no-such-model' model is not
  supported when using Codex with a ChatGPT account."}}`.
- **Live turn 3 (no tool, supplementary to C2):** the prompt asked it to run
  `pwd` with its shell tool and quote the catalog file, or reply NO-TOOLS:
  exit 0 in 3.1 s, one `agent_message` "NO-TOOLS", no command or file item.
- **Streams from the real CLI against the stub (synthetic server answers, no
  turn):** a preamble arrives as an earlier `agent_message` item before the
  answer in the same turn; one 500 or one dropped stream recovers with no
  event; seven 500s then success give one `error` event "Reconnecting... 1/5
  (We’re currently experiencing high demand, which may cause temporary
  errors.)", then the answer and `turn.completed`, exit 0 (a recovered
  reconnect); persistent 500s give `error` events "Reconnecting... 1/5" to
  "5/5", then `error` and `turn.failed` "We’re currently experiencing high
  demand, …", exit 1 after 24 s and 30 requests; persistent 503s likewise end
  in "unexpected status 503 Service Unavailable: …, url: …"; persistent drops
  in "stream disconnected before completion: error sending request"; a plain
  429 fails at once with "exceeded retry limit, last status: 429 Too Many
  Requests".
- **Usage limit:** none occurred. The stub answered 429 with the body the CLI
  parses (`api_bridge.rs`: `{"error": {"type": "usage_limit_reached",
  "plan_type": "plus", "resets_at": <epoch>}}`): one request, no retry,
  `error` and `turn.failed` "You’ve hit your usage limit. Upgrade to Pro (…),
  visit … to purchase more credits or try again at 1:07 PM.", exit 1. The
  other texts of that error (`error.rs`) begin "You’ve hit your usage limit",
  "Your workspace is out of credits" or "You hit your spend cap"; quota is
  "Quota exceeded. Check your plan and billing details." Server-side texts:
  "We’re currently experiencing high demand, …" (500), "Selected model is at
  capacity. …", "Policy-restricted capacity is unavailable. …", "exceeded
  retry limit, last status: <status>", "unexpected status <status>: …",
  "stream disconnected before completion: …", "Connection failed: …",
  "request timed out".
- **`codex login status`** (its message on stderr, stdout empty): the owner's
  ChatGPT sign-in "Logged in using ChatGPT", exit 0; an empty `CODEX_HOME`
  "Not logged in", exit 1; a synthetic key saved with `codex login
  --with-api-key` into an empty `CODEX_HOME` "API key configured -
  sk-synth***00000" and "Authentication is checked when you send a request.",
  exit 0. It accepts the run's `-c` and `--disable` overrides but neither
  `--ignore-user-config` nor `--strict-config` ("`--strict-config` is not
  supported for `codex login`"). `codex --version`: "codex-cli 0.174.0".
- **The process.** On a Node with `process.execve` the launcher replaces
  itself with the native binary (same pid); otherwise it spawns the binary and
  forwards only SIGINT, SIGTERM and SIGHUP (`bin/codex.js`), so a SIGKILL of
  the launcher alone would orphan it. The CLI starts its own children: with a
  fresh `CODEX_HOME` and plugins enabled, a `git` clone of the plugin
  marketplace (network). With `--disable plugins` no child was seen, and a
  SIGTERM to the process group ended everything within a second.
- **What `--ignore-user-config` does not cover.** The account's
  `$CODEX_HOME/AGENTS.md` still reached the model, as a user message "#
  AGENTS.md instructions …" (here the owner's own global instructions);
  `-c project_doc_max_bytes=0` did not remove it. It is text, not a tool. The
  CLI also runs the account's login shell at session start to snapshot it
  (`shell_snapshots/`); `--disable shell_snapshot` stops that. It keeps its own
  state in `CODEX_HOME` (log and state databases, the model cache, the apps
  tool cache); `--ephemeral` wrote no session files.
- **Other observations.** With no tool offered, the request repeats Codex's
  base-instructions developer message twice, byte for byte (about 26 KB each);
  `tool_choice` stays `"auto"`. Signed-in stub runs refreshed the account's
  apps-tool cache from ChatGPT (no model involved).

**Turns used: 3 of 10** (live turns 1–3 above, 12:09–12:10 local time). Every
other run went to the loopback stub or made no request. Turns 1–3 ran without
`--disable shell_snapshot`, which was added afterwards; it changes no request
content (the all-models sweep above ran with it).

**Consequences for A5, adopted where the plan was silent or wrong:**

1. The argv: `codex exec --ignore-user-config --strict-config --json
   --ephemeral --skip-git-repo-check --sandbox read-only -C <tmp> -m <model> -c
   model_catalog_json="<tmp>/model-catalog.json" -c
   developer_instructions=<TOML string> --disable view_image --disable goals
   --disable multi_agent --disable shell_tool --disable apps --disable plugins
   --disable tool_suggest --disable hooks --disable shell_snapshot -c
   tools.experimental_request_user_input.enabled=false -c
   web_search="disabled" -`. `--disable hooks` and `--disable shell_snapshot`
   keep the account's hooks and login shell out of game turns; neither changes
   the tool list.
2. H5's tool check runs that argv (a fixed developer instruction and prompt)
   with the stub provider added, in the provider's own environment and
   sign-in, and passes only when every request's input items are all
   `message`s and no `tools` array anywhere in the body is non-empty. It is
   keyed by the CLI version, the requested model and a hash of the
   configuration (executable, environment, argv template, rewritten catalog).
3. The catalog is the one `codex debug models` reports in that environment,
   rewritten as above, kept with the check and written into each call's
   temporary folder.
4. A model of `default` (or blank) is resolved by the check (the model the CLI
   sends under the rewritten catalog) and then passed with `-m`, so the checked
   model and the generation's model are the same.
5. `--ignore-user-config` sits after `exec`; `login status` gets the same `-c`
   and `--disable` overrides.
6. The service account's `CODEX_HOME` should hold no `AGENTS.md` (README).

### A5 built (2026-12-12)

Gates first (`1deaff8`), then one code commit with these records. New
`codex-provider.js`; provider id `codex` in `AI_PROVIDERS`, the admin registry
and provider table, `AIClient` (routing, the reserved `default` model, no API
key, fallback key stripping through one shared `SUBSCRIPTION_PROVIDERS` set),
`server-config.js` validation and masking, the catalog/status route;
`test-codex-provider.mjs` with the recorded streams in
`test-fixtures/codex-streams/` (C1's captures, thread ids and the stub port
replaced); Codex checks beside Claude Code's in `test.js`; README.

- **Verification.** `node test.js` passes (the plan's environment-free form).
  A real-CLI integration check of the module itself, no model involved: its
  process-group runner and tool check, signed in, passed for `default`
  (resolved to `gpt-6.2-sol`) and `gpt-6.2-astra` with one configuration
  hash, and the same endpoint read the full tool list when the catalog rewrite
  and switches were left out. Not run: `npm run test:browser`. This Playwright
  wants Chromium build 1228 and the host has 1223; downloading it would be an
  install. The repo guidance requires that suite only for theme files, which
  A5 does not touch. `test-browser.mjs` is updated for the eighth provider row
  and the Codex row's status text, and that change is untested.
- **Shown to bite, each restored and compared byte for byte** (the Codex module's
  tests alone, or the full suite for code `test.js` covers): (1) the child env
  copies the server's; (2) `--ignore-user-config` dropped; (3) `--strict-config`
  dropped; (4) `--disable apps`, (5) `--disable view_image`, (6) the
  request-user-input switch dropped, each failing the tool check, so the
  provider refuses; (7) the catalog rewrite keeping code mode; (8) the
  developer instruction not TOML-encoded; (9) the encoder leaving quotes; (10) a
  failed check ignored; (11) the check key ignoring the model; (12) the hash and
  catalog key ignoring the CLI version; (13) the hash ignoring the environment;
  (14) an inconclusive check stored as a result; (15) the inspection ignoring
  input items that are not messages; (16) the inspection reading only top-level
  `tools`; (17) the sign-in check skipped; (18) any exit-0 login counted as
  ChatGPT; (19) the first `agent_message` taken (preamble); (20) `error` events
  ending the turn (a recovered reconnect then fails); (21) a non-zero exit
  accepted; (22) a missing `turn.completed` accepted; (23) the usage limit not
  transient; (24) the output cap removed; (25) the timeout killing the child
  only; (26) no SIGKILL escalation; (27) settling without waiting for the
  group; (28) helpers left after a normal exit; (29) `E2BIG` reported as not
  installed; (30) the status row passing raw tool-check records; (31) the status
  row accepting any sign-in method; (32) Codex missing from the subscription
  set (a fallback keeps key material); (33) `AIClient` accepting a Codex API
  key; (34) a Codex connection storing a key; (35) a Codex model entry using a
  custom key; (36) the admin row keeping a Codex custom key; (37) the catalog
  route forwarding request keys and endpoints for Codex (caught only after a
  test of `resolveModelCatalogRequest` was added: `listModels` never forwards
  them, so the route test alone could not see it); (38) `AIClient` not
  dispatching `codex`; (39) the generation ignoring the model the check
  resolved; (40) sign-in read without the run's configuration; (41) the timeout
  not transient (no retry).
- **Choices where the plan was silent.**
  - The tool-check results live in the server process's memory, keyed by the
    configuration hash and the requested model. A restart, a new CLI version,
    executable, environment, argv or catalog, or another model, re-runs the
    check before the next turn. The check costs no model turn and takes one
    to two seconds.
  - A failed check is stored, since it fails again for the same inputs. One
    that cannot read a request is not stored, and the turn is refused either
    way. Both refusals are non-transient, like Claude Code's sign-in refusal,
    so they do not fall back.
  - The catalog is read once per installation (executable, environment,
    version) for the process's life.
  - The admin row reports stored checks and runs none.
  - Transient classes follow the recorded texts. The usage-limit,
    credit-exhausted, spend-cap and quota texts are 429-class, and the
    server-side texts (500, capacity, 408 and 5xx statuses, a dropped stream,
    a failed connection, a request timeout) are 503-class. Both are retried
    once, then fall back, per the 2026-07-03 decision. A content-filter stop
    and every other failure are not transient.
  - Process groups are POSIX: on Windows the runner kills the child alone, and
    the group tests skip there with a note.
  - After a normal exit the group is sent SIGKILL, so helpers the CLI left
    behind end with the call.
  - A group still alive two seconds after SIGKILL is a non-transient error,
    so no retry overlaps it.
  - `E2BIG` (an instruction over the kernel's 128 KiB argument limit) has its
    own error instead of "not installed".
  - Models are typed by hand, as for Claude Code. `codex debug models` could
    list them, but that was not built.
  - The test fake reproduces C2's recorded tool rules, so removing any switch
    or the rewrite fails the check in tests too.

### Phase 2 step: the Codex check on the host's CLI (from Fable's review of A5)

C1 and C2 were recorded on codex-cli 0.174.0, while the host's CLI was
reported as 0.165.0 (0.177.4 since 2026-12-13: see the owner list). Before the deployment is offered to players, an agent
on the host runs the provider's own preflight there, for each model the
Council roles use. The command runs from the
installed app folder, as the service's account and with the service's
`HOME`, `PATH` and `CODEX_HOME` (`CODEX_PATH` too if set). It needs no model
turn: the tool check talks to a loopback endpoint.

```bash
node --input-type=module -e '
const m = await import("./codex-provider.js");
const report = await m.codexPreflight({ models: process.argv.slice(1) });
console.log(JSON.stringify(report, null, 2));
process.exitCode = report.ok ? 0 : 1;
' default <each model id the roles use>
```

`codexPreflight` is the preflight every game turn runs (hst-13). It refuses on
the same grounds and in the same order: system policy, a `.env` checked
around every spawn, the version, a required ChatGPT sign-in, and the same
skill configuration. Then it runs the tool check for each model, and never a
generation. It exits 0 only when every guard and every check passed.

Here (0.174.0, the owner's sign-in) it reported `ok: true`, version
`0.174.0`, signed in, and a pass for `default` (as `gpt-6.2-sol`) and
`gpt-6.2-astra`. With a scratch Codex home holding a `.env` it reported
`ok: false`, `CODEX_HOME_DOTENV`, and exited 1 before any spawn.

What the results mean:

- **`ok: true`:** the provider is usable there. Record the version and the
  results in the host repository.
- **`error: CONFIG_REJECTED`**, or a check with `error:
  TOOL_CHECK_INCONCLUSIVE`: that CLI refused one of the provider's switches
  (`codex login status`, or `codex exec` under `--strict-config`).
- **A check with `passed: false` and named `tools`:** that version offers a
  tool this configuration does not remove.
- **Any other `error`:** the same refusal a turn would get, named by its code
  (`CODEX_HOME_DOTENV`, `SYSTEM_POLICY_CONFLICT`,
  `SUBSCRIPTION_AUTH_REQUIRED` …).

In the second and third cases the provider stays closed for that version
(it fails closed by design), and the game can run its roles on other
providers. There are two ways forward, and the choice is the owner's: move
the host to a CLI version where the check passes (host work), or amend A5's
switch set from new C2 evidence recorded for that version. Never drop the
check. In the fourth case, remove the cause the code names. A sign-in kept
only in the keyring reads as "Not logged in": the provider reads the file
credential store alone (hst-10).

## Review

Dispatched on the orchestrating session's instruction for this work, which
named Codex `gpt-6.2-astra` at `xhigh` as the owner's reviewer. The 2026-07-26
decision makes external review opt-in by the owner's explicit naming; this
record is provenance for the owner and no standing opt-in. Material changes
were adopted into this unapproved draft by the planning agent; the owner's
approval of the plan is what approves them.

- openreview codex (`gpt-6.2-astra` @ xhigh, grade unspecified) over
  `24f32fb244fbe65b6a8f2dc7e9b4d0687dccfcb5..428dbced3e8d32a6b7606d4ecce01a129b8f9a51`:
  acceptable_with_changes. `codex exec` (codex-cli 0.174.0) `-m
  gpt-6.2-astra -c model_reasoning_effort=xhigh -s read-only --ephemeral
  --ignore-user-config --json`, prompt on stdin; 2026-12-11
  23:36:35–23:39:13 UTC; resolved model not reported in the event stream.
  Capability proof: read `AGENTS.md`, ran `git rev-parse HEAD` (the pinned
  head); envelope schema-valid, both pins exact, `capability_ok: true`; every
  command it ran was a read. Material changes, all adopted: (1) align the
  service command with the entry-point guard and verify it through a symlink
  — new slice A0 and the Facts entry; A2's unit example runs `node server.js`
  from the app folder; (2) keep credentials and data out of the Docker build
  context — A3's `.dockerignore`; (3) back up the effective `RPG_DB_PATH` and
  check a restored campaign — A2; (4) a health deadline below the caller's
  and one outstanding probe — A1 (2 s, single-flight, tests 5–6); (5) the
  open-access mode and Compose — A4 is native-only, stated in H1 and A2.
  Findings: five (HIGH: service command skips startup; HIGH: Compose image
  can carry `.env` and data; HIGH: backup can copy the wrong database;
  MEDIUM: probe and caller deadlines; MEDIUM: Compose cannot select open
  mode) — admitted, each the same defect as a material change above, and
  repaired in this plan; no code exists yet.
- Second pass, openreview codex (`gpt-6.2-astra` @ xhigh, as above) over
  `24f32fb244fbe65b6a8f2dc7e9b4d0687dccfcb5..9b2711f60275427d1359a9a299cb4ba79b862453`
  (the whole change, same neutral question): acceptable_with_changes;
  2026-12-11 23:50:20–23:53:39 UTC; resolved model not reported; capability
  proof succeeded; every command a read. Material changes, all adopted:
  (1) every backup method covers the effective database and the media, and
  a restore is checked in isolation — A2 (a folder copy only when the
  database is inside it; a second instance on the restored copies);
  (2) provider settings reach the container at runtime once `.env` leaves
  the image — A3 (`env_file` with `required: false`); (3) an explicit set
  of runtime files in the build context — A3's allowlist `.dockerignore`;
  (4) readiness reads an application table and recovers after a timed-out
  probe — A1 (`HEALTH_PROBE_SQL`, test 4's deferred probe, test 6). Findings:
  five (HIGH: a folder backup can omit a relocated database; HIGH:
  excluding `.env` drops settings Compose never passes; HIGH: the exclusion
  list misses relocated databases; MEDIUM: `SELECT 1` passes without a
  campaign table; MEDIUM: a never-settling test probe poisons later tests)
  — admitted, each the same defect as a change above, repaired in this plan.
- Third pass, openreview codex (`gpt-6.2-astra` @ xhigh, as above) over
  `24f32fb244fbe65b6a8f2dc7e9b4d0687dccfcb5..39e161ef5180b8b8b26cf06a5ca4c82771017b85`:
  acceptable_with_changes; 2026-12-12 00:10:37–00:13:08 UTC; resolved model
  not reported; capability proof succeeded; every command a read. Material
  changes, all adopted: (1) pin Compose's database inside the volume and
  check a campaign survives recreation — A3 (`RPG_DB_PATH` pinned in
  `environment`, the recreate check); (2) build the image from the
  committed tree and test for untracked files inside the included folders —
  A3 (`docker:build` via `git archive`, Compose uses that image, the
  allowlist kept as a guard, untracked files under `admin/`, `public/` and
  the root in the check); (3) verify restored media by checksum with
  provider access absent — A2; (4) one deadline per database read, reused
  until the read settles — A1 and its test 4. Findings: five (HIGH:
  forwarding `.env` can move campaigns out of the volume; HIGH: the
  allowlist admits untracked files; HIGH: playing restored narration can
  regenerate it; MEDIUM: a stalled probe gains a callback per poll; LOW:
  the Facts misdescribed `/admin` in Compose) — admitted; the first four are
  the changes above, the fifth is corrected in Facts.
- Fourth pass, openreview codex (`gpt-6.2-astra` @ xhigh, as above) over
  `24f32fb244fbe65b6a8f2dc7e9b4d0687dccfcb5..d9999ab34d184cbbce252380e8df7214a70f42df`:
  acceptable_with_changes; 2026-12-12 00:23:38–00:26:52 UTC; resolved model
  not reported; capability proof succeeded; every command a read. Material
  changes, all adopted: (1) a self-contained Docker persistence check —
  dummy secrets, a disposable volume and the committed import fixture
  instead of creating a campaign (which calls a model) — A3; (2) one
  accepted build input — A3's `BUILD_SOURCE` guard makes the committed
  archive the only way to build (a plain `docker build .` fails; the
  allowlist `.dockerignore` is no longer needed); (3) restores checked
  offline against a record made at backup time, empty counts and media
  valid — A2; (4) a controlled deadline instead of a 20 ms timing in test 4
  — A1. Findings: four (HIGH: the persistence check needs live campaign
  generation; HIGH: a plain build can package scratch files; MEDIUM: the
  drill assumes campaigns and media exist; MEDIUM: a timing threshold can
  reject a healthy release under load) — admitted, the same as the changes
  above, repaired in this plan.
- Fifth pass, openreview codex (`gpt-6.2-astra` @ xhigh, as above) over
  `24f32fb244fbe65b6a8f2dc7e9b4d0687dccfcb5..bc1e4747bce2b1dfc0671ded44ab11e8457eb367`:
  acceptable_with_changes; 2026-12-12 00:41:45–00:44:53 UTC; resolved model
  not reported; capability proof succeeded; every command a read. Material
  changes: (1) verify the restored database and media before anything can
  start on them, and (2) keep any restore check away from the LAN and
  providers — adopted together: A2's restore check is offline only
  (read-only open, integrity, expected tables, counts, references, the
  backup tool's content verification), with no second instance; (3) the
  Git archive as the Dockerfile's only input, tested from an unpacked
  release, and (4) a smoke-test override with its own tag, container name
  and port — not adopted here: the Docker work is withdrawn from this plan
  (it is not needed for the native hosting this plan serves, and four
  passes kept widening it); both are recorded as the starting point of a
  separate Docker plan. Findings: four (HIGH: a start can hide a missing
  restored database; HIGH: an alternate port does not isolate a restored
  copy; HIGH: the build marker survives an unpacked release; MEDIUM: the
  smoke test collides with a running deployment) — the first two admitted
  and repaired; the last two admitted and moved, with the Docker work, to
  the separate plan.
- Sixth pass, openreview codex (`gpt-6.2-astra` @ xhigh, as above) over
  `24f32fb244fbe65b6a8f2dc7e9b4d0687dccfcb5..5fef1005e00e91078a51a6f6b1956d8ec34175ed`:
  acceptable_with_changes; 2026-12-12 01:06:27–01:10:05 UTC; resolved model
  not reported; capability proof succeeded; every command a read. Material
  changes, all adopted: (1) back up a symlinked data folder's target, and
  require restored paths to resolve inside the restore — A2; (2) Docker
  advice with run-time-only secrets, and the correct account of how
  `RPG_DB_PATH` reaches `db.js` — A2's warning and the Docker record;
  (3) native hosting stated as the host plan's recommended assumption, with
  Docker reopening packaging and provider setup — Non-goals; (4) the entry
  guard tested through Node with a symlinked script, and open mode tested on
  loopback with each conflicting secret — A0 and A4. Findings: five (HIGH:
  a drill could read the live data through a link; HIGH: the Docker advice
  put the admin secret into an image layer; MEDIUM: a pending host choice
  treated as settled; MEDIUM: helper-only entry-point tests; MEDIUM: an
  open-mode test listening on every address) — admitted and repaired.
- Seventh pass, openreview codex (`gpt-6.2-astra` @ xhigh, as above) over
  `24f32fb244fbe65b6a8f2dc7e9b4d0687dccfcb5..6c91c1753efbae57a7a8d110614c33b08f2ef7f2`:
  acceptable_with_changes; 2026-12-12 01:31:45–01:35:24 UTC; resolved model
  not reported; capability proof succeeded; every command a read. Material
  changes, all adopted: (1) first-time database initialization separate
  from later starts, which require the database (and the data mount) — A2's
  unit example; (2) and the related finding on `RPG_DB_PATH` in Docker —
  A2's Docker section is reduced to a warning with no configuration advice,
  so it cannot mislead; the configuration belongs to the separate Docker
  plan; (3) a route test with the default deadline — A1 test 4b; (4) the
  symlinked launch is not a hosting prerequisite — A0 is independent and
  the slice order says so. Findings: four (HIGH: a generic unit can restart
  on an empty database; MEDIUM: a service `env_file` alone cannot supply
  the Compose configuration; HIGH: interim Docker advice can put campaigns
  outside the volume; MEDIUM: no test of the default deadline) — admitted
  and repaired as above.
- Eighth pass, openreview codex (`gpt-6.2-astra` @ xhigh, as above) over
  `24f32fb244fbe65b6a8f2dc7e9b4d0687dccfcb5..a439fbc95701851bb2fee02ac5b08cdde40ae993`:
  acceptable_with_changes; 2026-12-12 01:47:09–01:49:36 UTC; resolved model
  not reported; capability proof succeeded; every command a read. Material
  changes, all adopted: (1) a start check for the persistent media folder
  — A2's unit example; (2) a media inventory made at backup time and
  compared after a restore — A2; (3) test 4b settles its read in teardown
  and proves the next probe is fresh — A1; (4) upgrade tests run from a
  fresh staged copy of the release — A2; (5) the Docker warning says a
  baked-in `ADMIN_SECRET` can open the admin API — A2. Findings: five (HIGH:
  media can land in a disposable release; HIGH: a whole narration folder
  can go missing unnoticed; MEDIUM: test 4b leaves the shared probe stuck;
  MEDIUM: the suite needs the app root as its working directory; MEDIUM: the
  Docker warning misstated the admin API) — admitted and repaired.
- Ninth pass, openreview codex (`gpt-6.2-astra` @ xhigh, as above) over
  `24f32fb244fbe65b6a8f2dc7e9b4d0687dccfcb5..ec8321920c0d4857de40096f537482ea8df20632`:
  acceptable_with_changes; 2026-12-12 01:56:41–01:59:26 UTC; resolved model
  not reported; capability proof succeeded; every command a read. Material
  changes, all adopted: (1) check the game schema before the app's start-up
  migrations — A2's unit example reads `campaigns` before the start;
  (2) the backup-time inventory covers the database and its WAL — A2;
  (3) the default probe exercised through the route on a missing and an
  initialized schema — A1 test 7; (4) ordinary production still denies the
  admin API without `ADMIN_SECRET` — A4's tests. Findings: four (HIGH: a
  non-empty SQLite file passes a size check; HIGH: a restore can lack
  committed changes; MEDIUM: route tests never run the default probe;
  HIGH: open-mode tests miss the existing admin denial) — admitted and
  repaired.
- Tenth pass, openreview codex (`gpt-6.2-astra` @ xhigh, as above) over
  `24f32fb244fbe65b6a8f2dc7e9b4d0687dccfcb5..15c4611d510bb11d7e97b02092a1296e993b5043`:
  acceptable_with_changes; 2026-12-12 02:08:17–02:11:46 UTC; resolved model
  not reported; capability proof succeeded; every command a read. Its
  approach judgment: "The native deployment, private host configuration and
  bounded health check fit the goal." Material changes, all adopted: (1)
  the pre-start check compares the effective `RPG_DB_PATH` with the
  managed path, since `EnvironmentFile=` overrides `Environment=` — A2;
  (2) external media checked on every start, a missing link or a plain
  folder failing — A2; (3) distinct restore checks for a physical copy and
  a `.backup` output — A2. Findings: three (HIGH: the unit could check one
  database and start on another; HIGH: a missing media link sends new files
  into the release; MEDIUM: the drill could reject a valid `.backup`) —
  admitted and repaired.
- Eleventh pass, openreview codex (`gpt-6.2-astra` @ xhigh, as above) over
  `24f32fb244fbe65b6a8f2dc7e9b4d0687dccfcb5..38adf9da20dae55ccdb66be3b628a8f6621ad9d2`
  (the first pass to see the owner's rulings and slice A5):
  acceptable_with_changes; 2026-12-12 02:41:36–02:44:18 UTC; resolved model
  not reported; capability proof succeeded; every command a read. Its
  approach judgment: "The hosting design fits the goal." Material changes,
  all on the new Codex slice: (1) when a seat's turn may use the owner's
  subscription — not decided here: it is a question of scope the owner has
  not ruled on, so it became decision H6 (recommendation: decide before a
  second person plays); (2) the tool list checked directly, per CLI
  version, the provider unavailable otherwise — adopted in A5; (3) an
  explicit child environment and configuration, and the role's
  instructions kept apart from player text — adopted; (4) success on the
  terminal event and exit status, and a timeout that kills the whole
  invocation — adopted; (5) recorded and synthetic streams for failures, a
  usage-limit capture optional — adopted. Findings: seven (HIGH: seat turns
  on the owner's subscription (H6); HIGH: a no-tools check that can pass
  with tools present; HIGH: status and generation in different
  configurations; MEDIUM: one prompt for instructions and player text;
  MEDIUM: a recovered reconnect counted as failure; MEDIUM: a timeout
  leaving the native binary; MEDIUM: an evidence gate needing a real quota
  hit) — admitted; repaired in A5 or raised as H6. This revision has not
  been reviewed again: no consensus was reached in eleven passes (see the
  report of 2026-12-12).

### Code review of phase 1 (A0–A2), 2026-12-12

Under the owner's "yes" naming Fable, then Codex, as this work's code
reviewers (Status). Fable (`claude-fable-5-2`; effort not stated) ran
`codereview`'s generation half, read-only, over `f19013c..9b11bf8`,
reviewing SHA `9b11bf816515fb81dc2fc7435edb2bcb17a19762`. The orchestrating
session dispatched it. The reviewer did not run the suite (`npm ci` needs
the network) and drew its conclusions from reading the code. Verdict:
acceptable with changes. It found no defect in A0's or A1's server code
(its checked-and-sound list covers `isEntryPoint`, the health body and
headers, the single-flight probe, the route's placement, `/REVISION` and
the README's claims). Three findings, triaged by the implementing agent
after A5. Each was admitted only after its failure was shown, and each is
fixed in its own commit with a record in `.agents/review/findings/`:

- **hst-1 (MEDIUM), admitted, fixed.** The entry-point test's directory
  symlinks (`'dir'`) fail with EPERM on an unprivileged Windows account, so
  `node test.js` fails there. Shown by emulating that account's rules on
  Linux (EPERM for every link type but `'junction'`): the suite failed at
  the first link. Fixed with `'junction'`, which POSIX ignores: the
  emulated run passes, and A0's guard test still fails against the old
  comparison. Not run on Windows.
- **hst-2 (LOW), admitted, fixed.** The README's example unit pins and checks
  `RPG_DB_PATH` but not production mode or the two secrets, so a unit
  copied with a settings file lacking `NODE_ENV` starts open and reports
  healthy, contrary to H1. Shown on loopback: with no `NODE_ENV` and no
  secrets, `/healthz`, `/api/campaigns` and `/api/admin/settings` all
  answered 200. Fixed: the unit sets `NODE_ENV=production` and checks, before
  each start, production mode and both secrets in the environment the service
  really gets. The check's command passes only then (seven cases run), and
  `systemd-analyze verify` accepts the unit.
- **hst-3 (LOW), admitted, fixed.** The first-time database command does not say
  to run it as the service's account. Shown by giving a database made with
  that command the permissions a root-made one has for the service account
  (not writable): the unit's size check passed. The `sqlite3` read then
  failed ("attempt to write a readonly database": the WAL database needs its
  `-shm` file in that folder), and `initDb()` failed with `SQLITE_READONLY`.
  The service cannot start and retries every ten seconds. That is the loud
  failure Fable predicted, at the pre-check rather than at `initDb`. Fixed:
  the README says to run it from the app folder as the service's account
  (`sudo -u aetheria env RPG_DB_PATH=… node …`), and why. The `sudo` form was
  not run (no `sudo` for this agent).

### Code review of A5, 2026-12-12

Fable (`claude-fable-5-2`; effort not stated) ran `codereview`'s generation
half, read-only, over `9b11bf8..e8a8ad0`, reviewing SHA
`e8a8ad068351d01bc726c73c35b34ca23c88ccf3`. The orchestrating session
dispatched it, under the same owner naming. The reviewer ran `node test.js`
in an export of the pinned tree, and it passed. (`proveJourneyImportGuard`
failed with `SQLITE_NOTADB` while the export sat under `/tmp`; the reviewer
put that down to the export's location.)

Verdict: acceptable with changes. Fable found no path by which a tool,
command, file or network capability reaches the model, and no credential
leak. It closed hst-1 as far as Linux can show, and closed hst-2 and hst-3.

Its checked-and-sound list: the H5 gate, the child environment, errors and
the admin row, reply extraction, the classification against the 2026-07-03
decision, and the process group.

It also recommended running the module's real-CLI check on the host's
0.165.0: see "Phase 2 step: the Codex check on the host's CLI" above.

Two findings, triaged by the implementing agent. Each was admitted only
after its failure was shown, and each is fixed in its own commit:

- **hst-4 (MEDIUM; Fable's G1), admitted, fixed as instructed.** The account's Codex
  instructions and installed skills reach every game turn, and the provider
  neither prevents nor detects it. The target runs as the owner's account
  with its own `~/.codex`. C1's record showed `$CODEX_HOME/AGENTS.md` in the
  request. Stub runs with scratch homes and synthetic marker files (no turn
  spent) added the rest, each marker counted in the request body:
  - `AGENTS.override.md` reaches the model, in place of `AGENTS.md` when both
    exist.
  - An installed skill's name and description (not its body) reach it, from
    `$CODEX_HOME/skills/<name>/SKILL.md` and from
    `$HOME/.agents/skills/<name>/SKILL.md`.
  - The CLI's bundled skills (installed by the CLI itself under
    `$CODEX_HOME/skills/.system`) are listed in every case, and the skills
    list names the folders' paths.
  - The binary also names `/etc/codex/config.toml`, a system configuration
    layer. That file is absent on this workstation and was not tested; any
    tool it adds would still fail the H5 check.

  The fix is limited by the orchestrating session's instruction: detect the
  files, show them in `/admin` and in the server log (never their contents),
  and recommend a dedicated Codex home in the README. Turns are not refused
  because of them: refusing would limit the provider, which the owner has
  not ruled on. Whether the host's service gets its own Codex home is a host
  question, taken to the owner. Built: the provider inspects the Codex home
  and `~/.agents/skills` from directory listings only, logs one line per Codex
  call naming what it found, and the Codex row in `/admin` says the same.
  The README recommends a dedicated `CODEX_HOME`. Eight mutations were shown
  to fail its tests, among them one that refuses turns and one that opens the
  files.
- **hst-5 (LOW; Fable's G2), admitted, fixed.** A CLI that rejects one of
  the switches was reported as "not signed in". Reproduced on 0.174.0 (empty
  scratch `CODEX_HOME`, no model): `codex login status --disable
  no_such_feature_g2` gave "Error: Unknown feature flag: …" with exit 1, and
  the provider raised `SUBSCRIPTION_AUTH_REQUIRED`. Now any unrecognised
  answer raises `CONFIG_REJECTED` ("Codex rejected the provider's
  configuration."), with the same text in `/admin`. Both new tests were shown
  to fail without the fix.

### Codex's code review of the hosting work, 2026-12-12

The owner named Fable, then Codex (`gpt-6.2-astra`, xhigh), as this work's
reviewers (Status). Codex ran `codereview`'s generation half, read-only,
over `f19013c..e6360a1`, reviewing SHA
`e6360a1783d7f9b1829f96e50e01f1251c527951`, 18:09:08–18:16:20 UTC. The
orchestrating session dispatched it. Its capability proof read `AGENTS.md`
and matched the head. It ran neither the suite nor `codex`, and cited the
CLI's source at `rust-v0.165.0` (the host's reported version) for each
finding.

Verdict: not acceptable. It closed hst-1 (by inspection only), hst-2,
hst-3, hst-4 (for the instructed detection and notice) and hst-5. It raised
five HIGH findings, K1–K5, filed here as hst-6 to hst-10. Triage: reproduced
on 0.174.0 with stub runs and synthetic markers, never the owner's real
`.env`, `auth.json` or keyring, and each checked against the 0.174.0 and
0.165.0 source. One commit per finding.

- **hst-6 (K1, HIGH), admitted, fixed.**
  - **The finding:** the check's custom provider hid `image_gen`, which the
    CLI offers only to OpenAI-authenticated providers. Both tags gate it the
    same way (0.174.0's `ext/image-generation/src/extension.rs`: OpenAI's own
    provider, `requires_openai_auth`, or actor authorisation).
  - **Reproduced** with the stub and the owner's sign-in (no turn; the stub
    records only header names). The A5 configuration plus
    `requires_openai_auth = true` offered `image_gen{imagegen}`.
  - **Fix:** `--disable image_generation`. The check's provider now declares
    `requires_openai_auth` and `supports_standalone_web_search` (the other
    provider-identity gate a custom provider can claim). Its endpoint
    therefore receives the account's bearer token, and discards it.
  - **Gates a stub cannot reproduce:** history notes reach only OpenAI's own
    provider, so `--disable token_budget` and the catalog rewrite's
    `token_budget = null` (with `node_repl_disabled = true`) close them
    explicitly. Redirecting the built-in provider's base URL to the stub
    failed on ChatGPT's workspace-routing step. So the residual is any future
    tool gated on the provider being exactly OpenAI's.
  - **Checks run:** the module's real-CLI check passes for all 12 account
    models, and fails, naming `image_gen`, when the switch is stripped. All
    the new switches and keys exist in 0.165.0's source. No live turn was
    spent.
  - **Guard proof:** the image switch removed, the check without OpenAI
    authentication (caught by the image-gate test even with its argv
    assertion removed), and `token_budget` kept each fail the tests.
- **hst-7 (K2, HIGH), admitted, fixed.**
  - **The finding:** a stored pass ignored configuration the CLI loads
    whatever `--ignore-user-config` says. At both tags the loader always
    loads the system layer (`/etc/codex/config.toml` and the requirements
    files), and for business-like plans an enterprise cloud bundle cached
    in the Codex home. `--ignore-user-config` empties only the user layer.
  - **Shown without root:** the source, plus the same plan-tool setting at
    the runtime layer, which put `update_plan` in the stub request. A
    provider test showed the old pass reused after a system file gained an
    MCP server.
  - **Fix:**
    - `-c tools.update_plan.enabled=false` pins the plan tool off; the
      runtime layer outranks the system layer.
    - The system files are fingerprinted by content on every call, as part
      of the key, and the status row lists only checks of the configuration
      in effect.
    - An unreadable file, or a managed cloud bundle (which the server
      refreshes), means a fresh, unstored check on every call.
  - **Guard proof:** six mutations fail the tests, a size-and-time
    fingerprint among them. On the real CLI, `--strict-config` accepts the
    pin.
- **hst-8 (K3, HIGH), admitted, fixed.**
  - **The finding:** at start-up the native CLI loads `<Codex home>/.env`,
    `set_var`ing every name not starting with `CODEX_` (`arg0`, both tags).
  - **Reproduced** on 0.174.0, no model: a variable defined only in a
    scratch home's `.env` (a synthetic key, read through a loopback custom
    provider's `env_key`) reached the stub as the bearer value, although the
    spawn environment lacked it.
  - **Fix** (Codex's suggestion): the provider refuses before the first CLI
    run while the Codex home holds a `.env`, judged by presence and never
    opened. The status row runs no CLI, `/admin` says why, and the README no
    longer promises four variables.
  - **Scope:** this enforces the plan's explicit-environment,
    subscription-only rule. It holds under both answers to the open
    Codex-home question; the owner's `~/.codex/.env` does not exist today
    (existence only).
  - **Guard proof:** four mutations fail the tests, one of which opens the
    file.
- **hst-9 (K4, HIGH), admitted, fixed.**
  - **The finding:** a `$name` in ordinary user text loads that skill's whole
    `SKILL.md` (both tags).
  - **Reproduced** on 0.174.0 with the stub and synthetic skills: a player
    prompt naming three skills brought the full bodies of the Codex-home,
    `~/.agents/skills` and bundled ones into the request.
  - **Fix:** `skip_host_skill_discovery`, the one feature switch of the
    family, had no effect in `codex exec`. So `skills.include_instructions`
    and `skills.bundled.enabled` are off, and every host skill (Codex home,
    `~/.agents/skills`, admin root), found from directory listings, is turned
    off by path in both check and generation. The skill set joins the
    fingerprint. Turns are not refused.
  - **Notice:** the hst-4 notice is corrected: only the `AGENTS` files reach
    the model now.
  - **Checks run:** on the real CLI the module's argv let no body through,
    and the negative control let both host bodies through.
  - **Guard proof:** six mutations fail the tests, two of them only at the
    argv assertion.
- **hst-10 (K5, HIGH), admitted, fixed.**
  - **The finding:** `login status`, which reads the account's
    `config.toml`, and `exec`, which ignores it, could read different
    credential stores.
  - **Reproduced** on 0.174.0 with a scratch home: its `config.toml`
    selected the `ephemeral` store and its file store held a synthetic API
    key. Status said "Not logged in", while `exec` authenticated a loopback
    provider with that key. No keyring was touched.
  - **Found on the way:** `forced_login_method="chatgpt"` deletes the stored
    login on a mismatch, so it is not used.
  - **Fix:**
    - `cli_auth_credentials_store="file"` is pinned for status, catalog,
      check and generation.
    - The check now enforces subscription authentication inside the CLI's
      run. Its endpoint requires `authorization` and `chatgpt-account-id`
      header names (recorded: an API key sends only the first), and a
      refusal is not stored.
  - **Checks run:** the owner's sign-in passes on the real CLI, and the
    synthetic API key is refused inside the run.
  - **Guard proof:** three mutations fail the tests.

### Codex's confirmation of hst-6 to hst-10, 2026-12-12

Codex (`gpt-6.2-astra`, xhigh) ran `codereview`'s confirmation, read-only,
over `e6360a1..542376b`, reviewing SHA
`542376b863be3014298e54c7dd9a903aae6213d7`, 18:44:20–18:51:26 UTC. The
orchestrating session dispatched it. It ran neither the suite nor `codex`
(`guard_confirmed: false`), and its citations are pinned to `rust-v0.165.0`.

Verdict: not acceptable. Codex's core point: the probe proves what one
process sent to loopback, while a separately configured process receives
the player's turn.

- **Closed:** K1 (hst-6).
- **Partly closed:**
  - K2 (hst-7): a change during a turn.
  - K3 (hst-8): the host-check recipe, and a `.env` created after the first
    check.
  - K4 (hst-9): the scan limits are below the CLI's.
  - K5 (hst-10): the header check runs only on the probe.
- **New findings,** filed here as hst-11 to hst-14: L1–L3 HIGH, L4 MEDIUM.

Triage as before: shown on 0.174.0 with stub runs, scratch homes and
synthetic markers. Where `/etc` matters (writing it needs root), a scratch
home's user layer stood in for the lower layer, and the 0.165.0 source was
read. One commit per item.

- **hst-11 (L1, HIGH), admitted, fixed.**
  - **Shown:** with a lower layer selecting another loopback provider, the
    run's request went there. A runtime `-c model_provider` pin took it back.
  - **Source:** at 0.165.0 the provider is chosen from requirements' choice,
    then the CLI's, then the merged configuration, then `openai`, and the
    built-in `openai` entry cannot be redefined. At 0.174.0, requirements
    can also set providers and the ChatGPT base URL.
  - **Fix:** the generation's own argv pins `model_provider="openai"` and
    `openai_base_url=""` (empty means the built-in default). The provider
    refuses before any spawn while the system layer sets what no pin can
    override: `chatgpt_base_url`, which 0.174.0 routes differently when set
    explicitly, or a requirements file forcing a provider or providers.
    Names are reported, never values.
  - **Guard proof:** five mutations fail the tests. The hst-7 unreadable-file
    case now refuses rather than checking afresh.
- **hst-12 (L2, HIGH), admitted, fixed.**
  - **Shown** with a synthetic API-key login and a lower layer forcing
    `chatgpt`: `exec` logged the account out and deleted the login. A
    matching runtime pin kept it, and `login status` under the same layer
    said "Not logged in" and deleted nothing.
  - **Source:** at 0.165.0 the policy comes from the merged configuration,
    and `exec` enforces it before any request.
  - **Fix:**
    - `forced_login_method="chatgpt"` is pinned on every command, so each
      run's policy is known before it starts, and a run starts only after
      status under that pin said ChatGPT.
    - A system policy the pin would override refuses before any spawn
      instead of being overridden: a workspace restriction, another login
      method, or requirements on logins, workspaces or the store.
    - This supersedes hst-10's choice not to pass the setting.
  - **Residual:** a login switched between status and the run's start.
  - **Guard proof:** four mutations fail the tests.
- **hst-10 (K5 residual), reopened, fixed again.**
  - **The residual:** the probe-only header check, which a cache hit skipped.
  - **Fix:** with hst-11 and hst-12 pinned on the generation's own argv
    (OpenAI's built-in provider and the ChatGPT login policy), the run itself
    refuses any other login, on a cache hit too, and that refusal is
    reported as a sign-in error.
  - **Test:** a login switched right after status said ChatGPT is refused by
    the generation's own run, with no probe in that call. Two mutations fail
    it.
- **hst-8 (K3 residual), reopened, fixed again.**
  - **The residual:** a `.env` created after the call's initial check
    reached a later child.
  - **Fix:** the guard now runs in the runner every spawn goes through. It
    checks before each spawn, and after each spawn exits, discarding that
    child's output. The call-start check was folded into it.
  - **Guard proof:** removing either check fails the tests.
- **hst-7 (K2 residual), reopened, fixed again.**
  - **The residual:** a system change during a call.
  - **Fix:** a fingerprint just before the generation's spawn (checking once
    more if it moved) and another after the run (a reply made during a
    change is discarded as a transient `CONFIG_CHANGED`). The probe gets the
    same after-check and stores nothing then.
  - **What remains:** the CLI's own start-up instant, which no option
    pins.
  - **Guard proof:** three mutations fail the tests.
- **hst-9 (K4 residual), reopened, fixed again.**
  - **The residual:** the provider's scan (depth 4, 2,000 entries) stopped
    short of the CLI's discovery (depth 6, 20,000 entries per root).
  - **Fix:** the scan is now a superset (depth 8, 50,000 entries per root,
    sorted). The fake discovers as deep as the CLI.
  - **Guard proof:** a skill at depth 5, and one after 2,500 entries, are
    both turned off. Restoring either old limit fails the test.
- **hst-14 (L4, MEDIUM), admitted, fixed as far as the CLI allows.**
  - **Shown** here: an argument of 131,072 bytes fails with `E2BIG`, and one
    of 131,071 starts. Path selectors match one `SKILL.md` each, so the list
    must grow with the installation.
  - **Fix:** the list is fitted, whole skills in sorted order, under a
    120,000-byte budget. Turns run, and the skills left out are counted in
    the log, the status row and `/admin`; they stay selectable by mention.
  - **Guard proof:** an inventory of 1,600 long-named skills (over the
    limit) is covered, and three mutations fail it.
- **hst-13 (L3, HIGH), admitted, fixed.**
  - **The finding:** the old recipe spawned outside the `.env` guard, did not
    require the sign-in, and checked without the skill paths.
  - **Fix:** one shared preflight, `openCodexSession`, used by every turn
    and by the new `codexPreflight`, which never generates and returns
    `ok: true` only if a turn would run. The phase-2 recipe now calls it.
  - **Checks run:** on the real CLI it passes signed in, and fails with
    `CODEX_HOME_DOTENV` (exit 1, no spawn) with a `.env`.
  - **Guard proof:** four mutations fail the tests.
- **Not done:** no live turn was spent (still 3 of 10); stub runs and
  scratch homes sufficed. The real `/etc` layer was emulated by a user layer
  where it mattered. Codex's own run of the suite is still outstanding.

### Codex's second confirmation, 2026-12-12

Codex (`gpt-6.2-astra`, xhigh) ran `codereview`'s confirmation, read-only,
over `542376b..dd708cf`, reviewing SHA
`dd708cf030a8b210b0f01d909ee7b9bb54091e9e`, 19:29:56–19:39:16 UTC. The
orchestrating session dispatched it. It ran neither the suite nor `codex`;
its citations are pinned to `rust-v0.165.0`.

Verdict: not acceptable. In its words, "a stable Linux configuration can let
the loopback check pass while generation sends the game prompt and the
owner's authentication to another destination".

- **Closed:** hst-13 (L3) for the recipe bypass; hst-14 (L4) for the
  per-argument failure.
- **Partly closed, now held: a design question is with the owner.**
  - hst-7 (K2): the last fingerprint still precedes the CLI's own load, and
    a cloud marker nulls the local digest.
  - hst-8 (K3): a file appearing after the last check; and with `HOME` and
    `CODEX_HOME` both unset, the CLI falls back to the account's home from
    the password database.
  - hst-9 (K4): see hst-18.
  - hst-10 (K5): the `chatgpt` policy also accepts personal-access-token and
    agent-identity logins.
  - hst-11 (L1): see hst-15.
  - hst-12 (L2): see hst-16 and hst-17.
- **New findings, hst-15 to hst-20** (M1–M6; records in
  `.agents/review/findings/`):
  - hst-15 (M1, HIGH): the legacy `managed_config.toml` merges after session
    flags, so its `openai_base_url` redirects generation.
  - hst-16 (M2, HIGH): policy is matched as text, not parsed as TOML.
  - hst-17 (M3, HIGH): a changed configuration becomes the baseline without
    the policy guard.
  - hst-18 (M4, HIGH): a skill can escape both the exclusions and the count.
  - hst-19 (M5, MEDIUM): the host check gave all models one deadline.
  - hst-20 (M6, MEDIUM): fitting a large inventory blocks the event loop.
- **Found while assessing the owner's question, hst-21 (HIGH, held):**
  skills above the working folder. The CLI adds `.agents/skills` up to the
  nearest `.git`, and every project layer's `.codex/skills`, without a trust
  check. Shown on 0.174.0 with the stub: both kinds of planted skill under a
  stand-in for `/tmp` reached the request when named.
- **Disposition.** The orchestrating session is asking the owner whether to
  replace most of this machinery with two rules. First, the Codex child runs
  in a home of its own (service-owned `HOME` and `CODEX_HOME`, with its own
  `codex login`). Second, Codex turns are refused while `/etc/codex` holds
  any configuration, requirements, managed or skills file. So hst-15 to
  hst-18, hst-20, hst-21 and the residuals above are held.
- **hst-19 (M5), admitted, fixed:** `codexPreflight` now opens a fresh
  session per model, as a turn does, so each model gets a whole turn's
  deadline and its own sign-in and policy checks. Shown first with the old
  loop and three 600 ms probes under a 1,000 ms deadline: the second probe
  was killed. The test fails with the old loop restored.

**Assessment of the two rules** (asked by the orchestrating session; no code
written; 0.165.0 source).

- **What they would make redundant.**
  - The `AGENTS` and skills detection and notice (hst-4), the per-path skill
    exclusions with their scan, budget and fit (hst-9, hst-14, hst-18,
    hst-20), and the `.env` presence refusal (hst-8): a service-owned home
    holds none of these unless the operator puts them there.
  - The text policy matcher (hst-11, hst-12, hst-15, hst-16), replaced by a
    presence check of `/etc/codex`.
  - The system-file fingerprint and its re-checks (hst-7, hst-17), which
    reduce to "still absent" before and after each run.
  - The logout hazards (hst-12, hst-10): any login a run could remove is
    the service's own, never the owner's.
- **What to keep as defence in depth, being cheap and outside the rules.**
  - H5's tool probe, the catalog rewrite and the switches: the CLI itself,
    and its catalog, change with versions.
  - The generation pins (provider, `openai_base_url`, file store,
    `forced_login_method`, `--ignore-user-config`, `--strict-config`).
  - The exact child environment, the process group, sign-in status before
    every run, and the per-spawn `.env` check (one `stat`).
  - `skills.include_instructions=false` and `skills.bundled.enabled=false`.
  - Refusing to run when `HOME` or `CODEX_HOME` is unset, so the password
    database fallback (hst-8 residual) can never apply.
- **What would defeat the rules on 0.165.0.**
  1. Skills above the working folder (hst-21). The working folder must live
     under a service-owned path no other account can write (a private
     `TMPDIR`, systemd `PrivateTmp=yes`, or a folder in the service home).
     Otherwise any local account can plant skills through `/tmp`.
  2. An enterprise cloud bundle (business, education or enterprise plans;
     `cloud-config`) is account-level, remote, and lies outside
     `/etc/codex`. It can add configuration and requirements, and its cache
     lives in the service's Codex home. The rules hold only for a personal
     plan; refusing when a cloud-bundle cache appears would extend rule 2.
  3. Nothing else found. The packaged defaults are embedded in the binary
     (`config/src/loader/mod.rs`, `include_str!("../../defaults.toml")`), so
     they are versioned with it. `~/.agents/skills` follows `HOME`
     (`host_roots.rs`, `home_dir()`). On Linux the system proxy comes from
     the environment only, which the provider does not pass
     (`http-client/src/outbound_proxy.rs`: macOS and Windows only). Plugins
     and apps are switched off; MCP servers come only from configuration
     layers. The CLI writes state into its own home (databases, caches),
     none of it configuration it reads back for tools.
  4. A service account that is the owner's own account would still make the
     owner's real home reachable by other means (the password database), so
     the rules work best with a separate system account, or at least with
     `HOME` always set explicitly.

### H7 applied to the held findings, 2026-12-12

The owner's H7 ruling (above) decided how each held finding is handled: Codex
is held to the Claude Code provider's isolation, no more and no less. The
implementing agent decided each item on evidence, without live turns (still
3 of 10).

- **hst-21, fixed (a gap).** Claude Code's documentation shows that
  `--setting-sources ''` and `--disable-slash-commands` keep everything above
  its working folder out, so Codex was less isolated. Every Codex command
  except the bare `--version` (corrected after Codex's fourth confirmation)
  now passes `-c project_root_markers=[]`, the CLI's own switch, which keeps the
  discovery of skills, AGENTS.md and project configuration in the fresh
  working folder (0.165.0 source; shown on 0.174.0 with the stub). The test
  fails without the switch. Details in the finding.
- **hst-18, partly fixed (a gap) and partly accepted.** Claude Code turns
  every skill off with one switch; Codex has none (0.174.0's
  `skip_host_skill_discovery`, tried with the stub, still loads named skills),
  so its per-path exclusions must cover what the CLI loads. The CLI never
  looks inside hidden folders under a skills root; the provider's scan did,
  and a `.git` of over 50,000 entries stopped it before a visible skill. The
  scan now skips hidden entries; the test fails without that. A skill
  installed between the session's listing and the generation is an accepted
  residual (the owner's own files changing between check and turn).
- **hst-8's residuals: one fixed (a gap), one accepted.** With `HOME` and
  `CODEX_HOME` both unset, the CLI uses the account's home from the password
  database while the provider's `.env` and skill checks looked nowhere;
  Claude Code's switches do not depend on `HOME`. The child's `HOME` now
  falls back to that same home (`os.userInfo().homedir`), so the checks look
  where the CLI will; the test fails without it. A `.env` created between the
  last check and the CLI's start is an accepted residual. The `.env` refusal
  stays: under H7 a `.env` in the owner's own Codex home makes Codex
  unavailable until it moves, which is how H7's "API-key and endpoint
  variables removed" holds without reading the file.
- **Accepted residuals, not fixed** (each finding records its reason;
  qualified after Codex's third confirmation, below: only hst-11 and hst-15
  held as shared). Each was judged to ask for guarding beyond the Claude
  Code provider's, which reads Claude Code's managed and server-managed
  settings whatever its switches say:
  - hst-15 (and hst-11's residual): the legacy `managed_config.toml`
    outranks the pins. Machine-wide managed settings.
  - hst-17 (and part of hst-12's residual): a machine-wide file edited
    mid-call, or a cloud bundle nulling the digest.
  - hst-7's residual: a root-owned file changed between the last fingerprint
    and the CLI's load; the cloud-bundle cache.
  - hst-10's residual: the `chatgpt` policy also admits the account's own
    personal-access-token and agent-identity ChatGPT logins (assumed to draw
    on the plan, not API billing; not verified).
  - hst-16's misses: a respelled key in a machine-wide file.
  - hst-20: the fitting cost of large skill inventories, a cost of the built
    exclusions rather than a gap.
  - hst-18's other half and hst-8's late `.env`: the owner's own files
    changing between check and turn.
  - Enterprise cloud bundles in general (the two-rules assessment's point 2).
- **Kept, not removed.** No check is broken. One refuses wrongly in narrow
  cases: hst-16's text matcher refuses an inline comment that names a key, or
  a requirement that agrees with the pins. It is kept because those cases
  need a deliberately written machine-wide Codex file, the refusal names it,
  and under H7 the login it protects is the owner's own. A judgment call,
  flagged to the orchestrating session; removal would also fit H7. Kept with
  a consequence under H7: the `.env` refusal (hst-8). A `.env` in the
  owner's own Codex home makes Codex unavailable until it moves. Removed:
  nothing.
- **Parity not reachable within H7: hst-22 (MEDIUM, open).** The account's
  own `AGENTS.md` (or `AGENTS.override.md`) in the Codex home reaches every
  Codex turn. Claude Code's `--setting-sources ''` keeps its CLAUDE.md out,
  but Codex has no switch for this (0.165.0 source; 0.174.0 with the stub).
  The README's earlier remedy, a Codex home of the service's own, is what H7
  rules out. The notice (hst-4) stays. Recommended: accept it as the owner's
  own file, sent to the owner's own subscription. That needs a ruling,
  because H7's parity does not allow it otherwise.

### Fable's review of H7's application, 2026-12-12

Fable (`claude-fable-5-2`) ran `codereview` over `ae367b4..e698eba`, read-only,
22:51–23:10 UTC. The orchestrating session dispatched it. It ran the suite and the guard proofs
in exports, but no `codex` and no live call. It confirmed that the three fixes close their
failures on 0.165.0's source, that each new test bites, and that every accepted residual is one
(a claim qualified by Codex's third confirmation, below)
the Claude Code provider shares. It found two defects, triaged by the implementing agent:

- **hst-23 (MEDIUM; Fable's finding 1), admitted, fixed.** A large tree
  that is not hidden still stopped the skill scan, silently, before a skill
  the CLI loads. Reproduced by Fable with 50,001 files at depth 8. The CLI's
  walk (0.165.0 and 0.174.0) is breadth-first, sorted, to depth 6, and the
  provider's was depth-first to depth 8. It now walks as the CLI does, with
  its larger allowance. A root whose scan still stops early counts as a
  skill that could not be kept out (shown in `/admin` and the log). Each part
  fails the new test when undone.
- **hst-24 (LOW; Fable's finding 2), admitted, fixed.** Since `e4c781a`,
  `testTimeoutRetryEndToEnd`, which had no `HOME`, inspected the real Codex
  home of whoever runs the suite. Reproduced with a preload that points the
  account's home at a scratch home holding `.codex/.env`: the suite failed
  with `CODEX_HOME_DOTENV`. The test now has a scratch `HOME` and
  `CODEX_HOME`. Under the same preload, the focused suite and `node test.js`
  pass.
- **hst-25 (LOW; Fable's note, older than the range), fixed.**
  `testTimeoutRetryEndToEnd`'s 1,000 ms deadline had to cover the retry's
  own CLI runs. Reproduced with six focused suites in parallel on four cores:
  three failed with the retry timing out. The deadline is now 5,000 ms. At
  3,000 ms one of six still failed; at 5,000 ms none did. The assertions are
  unchanged, and the suite takes about four seconds longer.
- **Over-budget skills, a parity gap for the owner (Fable's note).** The
  skills that do not fit hst-14's argument budget, and any root whose scan
  stops early (hst-23), stay selectable by `$name`. "H7 applied" listed only
  their cost (hst-20). Under H7 this is a way Codex is less isolated than
  Claude Code, with no switch to close it. Like hst-22, it is the owner's own
  Codex files reaching a turn, so it goes to the owner with hst-22. The
  provider counts them in `/admin` and the log.
- **hst-22's option 2, corrected.** Its reason now cites the owner's standing
  rule, relayed by the orchestrating session: no limit on what a feature can
  do is built in unless the owner asked for it or ruled on it. Refusing turns
  would be such a limit, so it is the owner's decision. The earlier record
  cited an unrecorded instruction.
- **Record corrections.** The Commit lines of hst-21 (`f16c5f1`) and hst-18
  (`1d08706`) named "the commit that adds this record", but both records
  were first added at `ae367b4`. hst-8's line now says which of `e35148a`,
  `3a19ec6` and `e4c781a` did what.
- **The target host today** (read by the orchestrating session on
  2026-12-12, no credential read; relayed): Codex 0.165.0; no `/etc/codex`;
  no `AGENTS.md`, `AGENTS.override.md` or `.env` in the account's Codex home;
  the account's `~/.codex/skills` holds 5 `SKILL.md` files in 72 entries; no
  `~/.agents/skills`. So neither hst-22 nor the over-budget case arises
  there today, and the `.env` refusal does not apply. The orchestrating
  session has asked the owner whether to accept both.

### Codex's third confirmation, 2026-12-12

Codex (`gpt-6.2-astra`, xhigh) ran `codereview`'s confirmation, read-only,
over `ae367b4..c4ecc9f`, 23:45:33–23:54:01 UTC. The orchestrating session
dispatched it. It ran neither the suite nor `codex`; its citations are pinned
to `rust-v0.165.0`. Verdict: not acceptable.

- **Closed:** hst-21, hst-8 (the unset home), hst-23, hst-24, hst-25; hst-18,
  though its test no longer caught removal (N6, hst-31).
- **Parity judgments:** upheld for hst-11 and hst-15; disputed for hst-7,
  hst-10, hst-16, hst-17, hst-20 and the residual halves of hst-8 and hst-18
  (answered below).
- **New findings N1–N6 (hst-26 to hst-31)**, triaged by the implementing
  agent against the code and the 0.165.0 source:
  - **hst-31 (N6, LOW), admitted, fixed.** The hidden-folder test now also
    asserts a complete scan and no omission; it fails with the skip removed.
  - **hst-30 (N5, MEDIUM), admitted, fixed.** 0.165.0's status lines for
    personal-access-token, access-token (agent identity), workload-identity
    and Bedrock sign-ins are now recognised and refused as
    `SUBSCRIPTION_AUTH_REQUIRED`, naming the sign-in, instead of reading as a
    rejected configuration. Subscription-only stays. The test fails without
    the recognition.
  - **hst-26 (N1, HIGH), admitted, partly fixed.** `debug models` reads
    the account's `config.toml`. Its catalog request now gets the
    generation's provider pins and the default ChatGPT address, so the
    account's credential stays at OpenAI's addresses. The test fails without
    them. Not fixable by a switch: a `model_catalog_json` there, whose
    instruction template reached `debug models`' output on 0.174.0 (scratch
    home, synthetic marker). It is on the owner list.
  - **hst-29 (N4, MEDIUM), admitted, partly fixed.** The skill listing
    taken after the check is now compared with the session's. A skill
    installed during the check ends the call as `CONFIG_CHANGED`, and
    AIClient's one retry turns it off. The test fails without the
    comparison. Codex-specific and on the owner list: a skill installed
    after that comparison, and a `.env` appearing, in the instant before
    the CLI starts.
  - **hst-27 (N2, HIGH), admitted, partly fixed.** A cloud bundle no
    longer nulls the fingerprint. It is hashed with the system files, and
    stops only the storing of checks, so a local change during a call is
    seen again. The test fails with the old `null`. The H7 comparison was
    wrong for tool delivery: Claude Code enforces an empty tool set on its
    generation command, and Codex relies on the probe. The interval between
    the last look and the CLI's start is on the owner list.
  - **hst-28 (N3, HIGH), admitted, partly fixed.** The policy guard now
    runs before every tool check, so a policy that appears after the first
    check is refused before anything probes or generates under it. The test
    fails without the re-check. A sound TOML parse is not small (a tokenizer
    of more than a hundred lines; Node has none), so the matcher stays. On
    the owner list: its false refusals, and the race in which a policy
    changes after the last check and `exec` removes the owner's stored
    sign-in.
  - **hst-23, corrected (Codex).** The coverage claim is narrowed: the CLI
    deduplicates folders and caps them at 2,000, and the provider does
    neither. A scan that stops early is now named in the log and in
    `/admin` as a folder too large to scan in full, not as a skill that
    escaped. The over-budget case keeps its own line. Both texts fail their
    tests when the split is undone.
  - **hst-8, corrected (Codex).** A second assertion exercises `HOME` and
    `CODEX_HOME` both unset; it fails when the fallback needs `CODEX_HOME`.
    Its late-`.env` residual is Codex-specific, not shared, and is on the
    owner list (hst-29).
- **The disputed parity judgments**, answered on the evidence:
  - hst-7 and hst-17 (tool delivery): Codex is right. The Claude Code
    provider empties its tools on the generation command, and Codex relies
    on its probe. Fixed where small (hst-27, hst-28); the interval before
    the CLI's start is on the owner list.
  - hst-10: Codex is right that steady state refuses those sign-ins (hst-30).
    A sign-in changing after the check stays shared: the Claude Code
    provider's generation also uses whatever sign-in is there by then.
  - hst-16: Codex is right about the false refusals and the login removal.
    Both are on the owner list. Respelled keys stay accepted (machine-wide,
    as hst-15).
  - hst-20: Codex is right that it is not shared. It stands as an accepted
    implementation cost.
  - hst-8's late `.env` and hst-18's install during the probe: Codex is
    right. hst-29 fixes the probe case; both remaining instants are on the
    owner list.
  - hst-11 and hst-15 were upheld.
- **Record corrections:** hst-21 (the bare `--version` gets no switch);
  hst-23 (coverage claim narrowed, wording fixed in code); hst-8 (both-unset
  case now tested); the summary claims above qualified.

#### The owner list: Codex-specific gaps under H7

Revised after Codex's fifth confirmation (gpt-6.3-astra at max, 2026-12-13);
this version replaces the earlier ones. Each item is a way Codex game turns
stay less isolated than Claude Code's after every small fix. Closing one takes
a Codex home or credential store of the service's own (H7 ruled that out), or
refusing Codex turns while the condition holds (a limit on the feature, the
owner's to choose), or, where named, another remedy.

**What was observed on the target host** (read by the orchestrating session
on 2026-12-12 and 2026-12-13 without reading any credential; relayed, not
checked by the implementing agent). Re-read on 2026-12-13 after the owner
reinstalled Codex there and signed in ("I set up codex on [the host]"):
- Codex 0.177.4 (it was 0.165.0), and `codex login status` reports "Logged in
  using ChatGPT"; `auth.json` was rewritten at the sign-in (contents not read);
- no `/etc/codex`;
- in the account's Codex home: no `AGENTS.md`, `AGENTS.override.md` or `.env`;
  no `cloud-config-bundle-cache.json` and no `managed-config-*.json`;
- the account's `config.toml` has no line naming `model_catalog_json`,
  `cli_auth_credentials_store`, `forced_login_method` or
  `forced_chatgpt_workspace_id`;
- the account's `~/.codex/skills` holds 7 `SKILL.md` files in 84 entries;
- there is no `~/.agents/skills`.
- **No cloud policy reaches the account.** Codex's own log on the host
  (`~/.codex/logs_2.sqlite`, target `codex_cloud_config::service`) records
  `Cloud config bundle load completed (none) elapsed_ms=0` five seconds after
  the sign-in, and no cache file exists. The orchestrating session's own
  machine, under the owner's sign-in and the same version, logs the same and
  has no cache file either. 0.177.4 still
  caches a fetched bundle as `cloud-config-bundle-cache.json` (the name is in
  its binary), so a load that ended in 0 ms with no cache made no request.
  Inference, not read from 0.177.4's source: the CLI skipped the fetch because
  the account's plan is not one that receives cloud policy (in 0.165.0's
  source, `cloud-config/src/chatgpt.rs` and `protocol/src/account.rs`, only a
  Business workspace, including its enterprise variants, Enterprise, Edu and
  Sci receive it; Free, Go, Plus, Pro and Team receive none). Whatever the
  reason, none arrives today.

**The host's CLI is newer than every review's source.** Every Codex review
and confirmation was pinned to `rust-v0.165.0` (0.174.0 shown with the stub);
none read 0.177.4. On the orchestrating machine's 0.177.4, under the owner's sign-in, the
provider's preflight at `b2c9a79` (2026-12-13, orchestrating session; no
generation) reported `ok: true`, version `0.177.4`, signed in, and the tool
check passed with no tools for `default` (as `gpt-6.3-astra`) and
`gpt-6.3-astra`: 0.177.4 accepts every switch under `--strict-config`, and no
tool reaches the model (H5). Its `memories` feature is stable and off by
default (`codex features list`), and game turns ignore the account's
`config.toml`. The preflight does not show whether the isolation the reviews
checked against 0.165.0's source (instruction files, skills, the credential
store, the login policy) holds unchanged in 0.177.4.

**What is not known:**
- **Whether that stays so.** A change of the account's plan, or a later CLI,
  could start a cloud fetch; a `cloud-config-bundle-cache.json` appearing in
  the Codex home would show it.
- Whether `auth.json` holds a usable ChatGPT sign-in, and whether that is how
  the owner signs in. Phase 2's host check will show whether the sign-in
  check passes.
- What the system keyring holds.

1. **The account's instructions (hst-22).**
   - Condition: a non-empty `AGENTS.override.md` in the Codex home, or else a
     non-empty `AGENTS.md`.
   - Cost: those instructions go into every game turn, where they can steer
     the narration and be repeated to the table.
   - Qualification: an empty override falls through to `AGENTS.md`. The
     provider's notice checks only whether the files exist, so it can name the
     override when `AGENTS.md` is the one sent.
   - Closes it: a separate home, or refusing turns while such a file exists.
   - Target today: observed absent (neither file).
2. **Skills that cannot be turned off (hst-14).**
   - Condition: more installed skills than fit the 120,000-byte exclusion
     argument (encoded configuration: listed and resolved paths, plus syntax),
     on the order of a thousand skills.
   - Cost: a player naming one as `$name` brings its `SKILL.md` into the turn,
     up to its first 8,000 bytes (the CLI cuts longer ones). `/admin` and the
     log say how many cannot be turned off.
   - A scan that stops early is still reported. Since hst-36 and hst-40, it no
     longer lets a skill escape, as far as the 0.165.0 and 0.174.0 source
     shows. Untested edges: names that are not valid UTF-8, and file systems
     that report no entry types.
   - Closes it: a separate home, or refusing turns past the limit.
   - Target today: observed 7 skills in 84 entries, and no `~/.agents/skills`;
     does not arise.
3. **The account's static model catalog (hst-26).**
   - Condition: the account's `config.toml` names a valid `model_catalog_json`
     when the catalog is first read.
   - Cost: that file's model list and instruction templates become the catalog
     game turns use. The provider keeps the catalog until the server restarts,
     so removing the setting takes effect only after a restart.
   - Closes it: a separate home, refusing turns, or a third remedy, reading
     the built-in catalog (`debug models --bundled`). The third gives up the
     account's own models.
   - Target today: observed no such line; does not arise.
4. **A skill or `.env` appearing just before the CLI reads it (hst-29,
   hst-35).**
   - Condition, either of two:
     - a skill appears after the provider scanned its folder and before the
       CLI discovers it, including during the CLI's own start-up;
     - a `.env` appears in the Codex home before any of the call's CLI
       processes reads it, at any of its several starts.
   - Cost: a named skill's text can enter that turn. A `.env`'s variables
     (anything not starting with `CODEX_`, so API keys and endpoints) apply to
     that process. The provider discards the result if it still sees the file
     afterwards, but cannot undo what the process did with them.
   - Closes it: a separate home.
   - Target today: can arise. It needs only a concurrent change by the owner
     (installing a skill, or creating a `.env`, while a turn runs). No `.env`
     was seen when the home was read.
5. **A tool arriving after the last check (hst-27, hst-37; H5).**
   - Condition, either of two:
     - a machine-wide Codex configuration adds a tool (an MCP server, say)
       between the last check and the CLI's start;
     - for an account with cloud policy, the bundle fetched or refreshed at
       the CLI's start adds one.
   - Cost: that tool can reach the model in that turn, against H5.
     Discarding the reply cannot undo a tool call.
   - Closes it: refusing turns. A separate home does not help, because it
     still sees machine-wide configuration and the same account's cloud
     policy.
   - Target today: the machine-wide half is observed absent (no
     `/etc/codex`). The cloud half does not arise: no cloud policy reaches the
     account (observed above).
6. **Deleting the shared sign-in (hst-28, hst-32, hst-33, hst-39).** Every
   provider run pins the ChatGPT login policy (hst-12). The CLI logs out, which
   deletes the stored sign-in, when an effective *forced* policy does not match
   the sign-in it reads. Managed allowlists (`allowed_login_methods`,
   `allowed_chatgpt_workspaces`) filter instead of deleting. Five conditions:
   - a. **A stable cloud policy forcing another workspace.** `login status`
     builds no cloud bundle, so it passes. The first probe's `exec` enforces
     the bundle and logs out. No change is needed. Target today: does not
     arise (no cloud policy reaches the account).
   - b. **A stable local policy the provider misreads.** A machine-wide file
     forces a workspace in a form the provider's matcher misses (a quoted key,
     say), and either the account's `config.toml` overrides it for status, or
     the stored sign-in's account ID matches while its token's workspace claim
     is missing or different (status compares the first, enforcement the
     second). Target today: observed absent (no `/etc/codex`).
   - c. **The owner replacing the sign-in.** The owner switches the account to
     an API or Bedrock key (for example `codex login --with-api-key`) while a
     game turn sits between its sign-in check and its run. That run deletes
     the credential just stored. Target today: **can arise**, through the
     owner's own concurrent change on that account.
   - d. **A forced policy arriving late.** A machine-wide or cloud forced
     policy appears after the last check. Target today: machine-wide half
     observed absent; cloud half does not arise (no cloud policy).
   - e. **A cloud requirement selecting the credential store (hst-39).** A
     required `keyring` or `auto` store overrides the provider's file-store pin
     for `exec`, while status reads the file. If the keyring holds an API or
     Bedrock key, the run logs out. That deletes the keyring credential and,
     on successful cleanup, the auth file too. Otherwise the run uses a
     different credential from the one checked. No change is needed. Target
     today: does not arise (no cloud policy, so no cloud requirement).
   - Cost: the stored sign-in in the shared Codex home (and, in e, the
     keyring's) is deleted. The owner's own Codex use loses it, and the owner
     must sign in again. In e, a turn can also run on another credential.
   - Closes it: only a credential store of the service's own covers all five.
     Refusing turns covers only conditions that can be seen in advance (b's
     file; not a, c, d or e). A semantic TOML parse would close the misread
     part of b.
7. **False refusals of the policy matcher (hst-16, hst-28).**
   - Condition: a machine-wide Codex file in which a key appears in an
     assignment-like form inside an inline comment or a string, or a
     requirement whose value agrees with the pins. (A matching
     `forced_login_method = "chatgpt"` in `config.toml` is allowed. Matching
     restrictions in requirements still refuse.)
   - Cost: every Codex turn is refused until the file changes. The refusal
     names the file and key.
   - Closes it: a semantic TOML parse (new machinery). A separate home does
     not help, because it still reads `/etc/codex`.
   - Target today: observed absent (no `/etc/codex`).

**Availability costs of existing safeguards** (not isolation gaps; listed so
the decision is complete):
- A persistent `.env` in the Codex home, even an empty one, refuses every
  Codex turn (hst-8). Target today: none was seen.
- A ChatGPT sign-in held only in the system keyring cannot be seen under the
  provider's file-store pin (hst-10), so Codex reports it is not signed in.
  Target today: `codex login status` reports a ChatGPT sign-in and
  `auth.json` was rewritten at the sign-in, so the file store holds it
  (inference); the host check confirms it under the pin.
- On an account with cloud policy, the cloud cache's first creation during a
  check counts as a change. The host check now runs one fresh check (hst-41).
  A game call spends its one retry. Target today: does not arise (no cloud
  policy).

### Codex's fourth confirmation, 2026-12-13

Codex (`gpt-6.2-astra`, xhigh) ran `codereview`'s confirmation, read-only,
over `c4ecc9f..bb74e2a`, 2026-12-13 00:39:28–00:50:09 UTC. The orchestrating
session dispatched it. It ran neither the suite nor `codex`; its citations are
pinned to `rust-v0.165.0`. Verdict: not acceptable.

- **Its rulings:** N5 and N6 closed. N1 partly closed, with the remainder
  accurately listed. N2 partly closed (P3). N3 not closed (P1, P2). N4 not
  closed for every probe (P4).
- **New findings P1–P4 (hst-32 to hst-35)**, triaged by the implementing
  agent against the code and the 0.165.0 source:
  - **hst-35 (P4, MEDIUM), admitted, fixed.** The skill comparison now runs
    after the last probe of a call (the second one included) and after each
    host-check probe. The second-probe ordering is exercised, and each
    placement fails its test when undone.
  - **hst-34 (P3, MEDIUM), admitted, fixed.** A well-formed cloud cache is
    compared by its policy and identity, without `cached_at`, `expires_at`
    and the signature. Malformed data is compared byte for byte, and
    unreadable data is marked as such. A metadata-only renewal keeps the
    reply; a policy change, or a cache turned malformed, does not. Raw
    hashing fails the renewal case. Not on the target today: no bundle is
    cached there.
  - **hst-32 (P1, HIGH), admitted, partly fixed.** hst-28's "status is
    stricter" was wrong. `exec` enforces a cloud bundle that status never
    builds, and the account's `config.toml` can mask a misspelled system
    workspace setting for status only. Both delete the login with no
    concurrent change. Fixed: the policy guard now runs on the bytes its
    check is keyed to, after any cold catalog fetch, and the test fails
    with the old order. Both stable cases are on the owner list (item 6).
  - **hst-33 (P2, HIGH), admitted, not fixable small.** The owner might
    switch the shared sign-in to an API key between a turn's status check
    and its run. That run's pinned ChatGPT policy then logs out, deleting
    the new sign-in (0.165.0 `enforce_login_restrictions`). The race test
    now records the deletion with an auth file. Dropping the pin would
    send that run out on the API key, against subscription-only. A
    re-check only narrows the window. On the owner list (item 6).
  - **hst-36 (Codex's note on item 2), fixed.** The skill scan now reads
    each folder once by its resolved path, as the CLI does. With the CLI's
    order and a larger allowance, a scan that stops early means the CLI
    stopped earlier, so on 0.165.0 and 0.174.0 no skill escapes through it
    (corrected by hst-40: only once broken links are left out before counting
    and names sorted by UTF-8 bytes; untested edges remain).
    The CLI's 2,000-folder cap cannot hide a folder, so it is not mirrored.
    The test fails without the deduplication.
- **Record corrections:** hst-8's index row (the late `.env` is on the
  owner list, not accepted); "H7 applied" (the bare `--version` gets no
  root-marker switch); hst-30 (workload-identity and Bedrock sign-ins are
  refused as the generic `other`, not by name); hst-10 (deleting the
  replacement sign-in is Codex-specific, hst-33).
- **The owner list above is revised** with P1–P3, hst-36 and the target
  host's new facts. On the target today, only a concurrent change by the
  owner reaches any item: 6c, switching sign-in while a turn runs, and, in a
  much narrower instant, 4.

### Codex's fifth confirmation (gpt-6.3-astra @ max), 2026-12-13

At the owner's request, one more review round ran on a new model: Codex
(`gpt-6.3-astra`, max effort) ran `codereview`'s confirmation, read-only, over
`bb74e2a..6e15952`. The orchestrating session dispatched it. It ran neither
the suite nor `codex`; its citations are pinned to `rust-v0.165.0`. Verdict:
not acceptable.

- **Its rulings:** P3, P4 and hst-36's aliasing closed. P1 partly closed. P2
  open but accurately listed. The hst-23 correction partly right. The
  corrections to hst-8, hst-10, hst-21 and hst-30 supported.
- **New findings T1–T6 (hst-37 to hst-42)**, checked by the implementing agent
  against `6e15952` and the 0.165.0 source:
  - **hst-37 (T1, HIGH), admitted, fixed.** The fingerprint is compared again
    after the final skill scan, so a policy change during that scan ends the
    call before the generation. The fixture changes the system file
    mid-scan and asserts no generation; it fails without the comparison.
  - **hst-38 (T2, HIGH), admitted, fixed.** The guard before the catalog
    request is restored, and the one after it (hst-32) kept. Each side has a
    test that fails without its guard.
  - **hst-40 (T4, MEDIUM), admitted, fixed.** Links are counted only once
    they resolve, and names are sorted by UTF-8 bytes, as the CLI does. Both
    counterexamples are fixtures, and each fails when its part is undone.
    The coverage claim is corrected in the plan, the README, hst-23 and
    hst-36.
  - **hst-41 (T5, MEDIUM), admitted, fixed.** The host check runs one fresh,
    fully guarded check when the cloud cache first appears during its
    probe. A renewal needs none, and a change to an existing cache still
    fails. Each limit fails its test when undone.
  - **hst-42 (T6, LOW), admitted, fixed.** The cloud cache is checked
    against the shape 0.165.0 requires before its policy is normalised, and
    anything else is compared byte for byte. The fixtures now use realistic
    times, signatures and fragments, and a lost signature or an invalid time
    is a change; the test fails without the check.
  - **hst-39 (T3, HIGH), recorded.** A cloud requirement can choose the
    credential store for `exec` over the provider's file pin, which status
    still reads. A keyring holding an API or Bedrock key then means logout,
    deleting it and the auth file, or a run on another credential. No local
    refusal can see it in advance. It is owner-list item 6e, target unknown.
- **The owner list is revised** per the report's section 2. Each "target
  today" now separates what was observed from what is unknown. Item 1 notes
  the empty-override fall-through. Item 2 notes the 8,000-byte prompt cut and
  the corrected scan claim. Item 3 adds `--bundled` as a third remedy and
  the restart. Item 4's interval is widened. Item 5's cloud half is marked
  unknown. Item 6 becomes 6a–6e, with forced mismatches separated from
  allowlists and semantic parsing named for 6b. Item 7 is narrowed. The
  availability costs no longer read `auth.json` as proof of a usable
  sign-in. The one fact the owner can supply is named: whether the account's
  plan receives cloud policy.

### The suite's first run on Windows, 2026-12-20

Before master was published to the public mirror, `node test.js` was run on
Windows (Node 26.12.1). hst-1's record notes that the hosting work's suite
had not been run there. It failed in Codex tests that assumed POSIX. The
provider is unchanged. One commit each, not reviewed:

- **hst-43 (MEDIUM), fixed.** `testGroupWait` expected process-group signals.
  On Windows the runner signals the child alone, by design, and the test now
  asserts that sequence there. With the escalation to `SIGKILL` removed, the
  Windows assertion fails.
- **hst-44 (MEDIUM), fixed.** `testAncestorProjectFiles` (hst-21) moved the
  temporary directory with `TMPDIR`, which Windows ignores, so its working
  folder never lay under the planted files there. It now sets `TEMP` and
  `TMP` on Windows. With the discovery pin removed, the test, run alone,
  now fails on Windows.

With both, `node test.js` passes on Windows, hst-1's junction test included.
Neither change was run on Linux or macOS in that session; the lines POSIX
runs are unchanged in hst-43, and hst-44 still sets `TMPDIR` alone there.
