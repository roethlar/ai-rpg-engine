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
