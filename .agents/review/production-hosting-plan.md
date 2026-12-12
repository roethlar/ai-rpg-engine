# Production hosting readiness (app side)

**Status (2026-12-11).** Drafted on the owner's request to run this app as a
supervised, always-on service on one of the owner's own servers and list it in
the owner's home portal. Planning only: no code in this plan is approved.
Awaiting the owner's rulings H1–H4 below and an explicit go. Revised after
Codex's openreview (acceptable with changes, all adopted); the review record
and its provenance are at the end.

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
  when launched through a symlinked path.
- A1: an unauthenticated health endpoint the deploy tooling and the portal
  can poll.
- A2: README hosting guidance, and a correction of the stale Ollama section.
- A3: Docker (independent of the native hosting): the image is built from
  the committed tree so it never carries `.env`, data or untracked files;
  Compose passes `.env` at runtime, passes `ADMIN_SECRET`, and pins the
  database inside its volume.
- A4: only if H1 is ruled "open": an explicit open-access production mode,
  for native installations only.

Non-goals: gameplay, rules, UI or provider behaviour; the pending gameplay
verification run and the open playtests (they gate game quality, not hosting:
see H2); a Codex provider (H3); remote-player connectivity, which the
2026-07-09 decision keeps with the owner. Hosting does not change the
maturity statements in `.agents/repo-guidance.md` and `.agents/state.md`:
there is still no shipped or player-validated game.

## Owner decisions (pending; ask one at a time)

- **H1 — Access in production.** Context: with `NODE_ENV=production` the
  server refuses to start without `ACCESS_SECRET` (`server.js`
  `startServer`), and `/admin` answers 403 without `ADMIN_SECRET`
  (`authenticateAdmin`). The host token is pasted once per browser into
  Settings → Server Access Token (kept in `localStorage` under
  `aetheria_settings`); the admin password
  is asked once per browser session (`sessionStorage`). Options: (a) keep
  both secrets — no code change; seat isolation for a future remote player
  keeps working; (b) open access on the owner's private network — A4 adds an
  explicit `ACCESS_MODE=open` production mode with no token and no admin
  password, for native installations (Compose keeps requiring
  `ACCESS_SECRET`); anyone who can reach the server is the host and the
  admin, a seat player who omits their seat token is the host, and both
  secrets must be set before anyone else plays. Recommendation: (a).
- **H2 — Open items before hosting.** Context: `.agents/state.md` lists the
  non-production `baseUrl`/`ollamaUrl` hardening as optional and unapproved,
  and the gameplay-only run as awaiting approval. In production mode the first
  does not apply (`resolveAiEndpointPolicy` ignores request and stored
  endpoints; only the environment's `OLLAMA_URL`/`CUSTOM_ENDPOINT_URL` count),
  and the second is a game-quality check unrelated to hosting.
  Recommendation: neither blocks hosting; host with `NODE_ENV=production`.
- **H3 — Codex as a provider.** Context: the app has no Codex transport; the
  Claude Code subscription provider and Ollama cover the no-API-key setup.
  Adding Codex is a new provider with its own design (tool lockdown, auth
  status, fallback classification). Recommendation: not part of hosting;
  plan it separately if wanted.
- **H4 — A live check by an agent after deployment.** Context: the
  2026-09-08 decision requires the owner's approval of model assignments,
  scope and spending before any agent-run live test. Acceptance in this plan
  uses no model call (health, provider status rows, model catalogs).
  Recommendation: no agent live check; the owner's first real session is the
  live check. If the owner wants one, it needs its own approved scope.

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

One slice per commit, each with its records. Order: A0, A1, A2, A3; A4 only
after H1 = (b). Verification entry point: `node test.js` (repo guidance);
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
  missing file → `false`.
- Bite proof: restore the old `path.resolve(...) === fileURLToPath(...)`
  comparison inside `isEntryPoint` → the symlink case fails; restore.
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
  probe again and answers 200 (no wall-clock thresholds); (5) a probe that resolves after 30 ms
  with `healthTimeoutMs` 200 → 200; (6) `HEALTH_PROBE_SQL` run through a
  separate `sqlite3.Database` on temp files: an empty file rejects (no such
  table), a file with an empty `campaigns` table resolves. Each test
  restores `app.locals` and ends with no probe pending.
- Bite proof: remove the route → (1) fails; make the handler answer 200
  regardless of the probe → (3) and (4) fail; start a new probe per request
  → (4) fails; set the SQL back to `SELECT 1` → (6) fails; restore.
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
  persistent directory; backup: the database the service actually uses (the
  service environment's `RPG_DB_PATH` when set, else `data/rpg_engine.db`)
  together with `data/audio` and `data/images`, taken as one unit in one
  stop. A copy of the stopped data folder (or a snapshot of it) is enough
  only when that database is inside it; otherwise also copy the database
  (with its `-wal` and `-shm`, or `sqlite3 <that database> ".backup
  <file>"`). Check a restore in isolation: put the restored database and
  media in a new folder, start a second instance on another port with
  `RPG_DB_PATH` pointing at the restored database and `data` at the
  restored media, the live ones out of its reach and no provider or voice
  settings in its environment. Compare offline against a record made when
  the backup was taken: campaign and turn counts and a list of the media
  files with their checksums. Zero campaigns and an empty media list are
  valid results (a new install, or procedural art only). Never play a
  narration to check it (a missing manifest makes the app synthesize a new
  one when a voice provider is configured); read the files. A non-empty
  restore is exercised separately with a disposable instance holding the
  imported `test-fixtures/campaign-bundle-v1.json`; upgrade
  (`npm ci`, `node test.js` in a directory without `.env`, `npm prune
  --omit=dev`, then restart; copy the data first because migrations run at
  start and are not reversible); a generic systemd unit example whose
  `WorkingDirectory` is the app folder and whose command is `node
  server.js`.
- Rewrite "Using Local Models (Ollama Configuration)": the server, not the
  browser, calls Ollama (no CORS setting needed); configure providers in
  `/admin`; in production `OLLAMA_URL` is the endpoint and a LAN address is
  allowed only at that origin; an Ollama on another machine must listen
  beyond loopback (`OLLAMA_HOST`).
- "Docker Installation": the image cannot use the `claude-code` provider;
  set `ADMIN_SECRET` (after A3); the open-access mode (A4, if adopted) is
  not offered through Compose.
- Verify: `git diff --check`.

### A3 — Docker build context and Compose

Independent of hosting on the owner's server (which runs natively); it makes
the documented Docker path safe.

- The image is built only from the committed tree. A tracked file
  `BUILD_SOURCE` holds `$Format:%H$` and `.gitattributes` marks it
  `export-subst`, so `git archive` writes the commit id into it and a
  working folder keeps the placeholder. The Dockerfile copies `BUILD_SOURCE`
  first and refuses to continue unless it holds a 40-hex id ("Build the
  image with npm run docker:build (from the committed tree)"), before
  `COPY . .` can take anything else; after that copy it writes the id to
  `REVISION`, so `/healthz` names the commit in Docker too. `package.json`
  gains `"docker:build": "git archive --format=tar HEAD | docker build -t
  aetheria-gm:local -"`; `docker-compose.yml` uses `image:
  aetheria-gm:local` instead of `build: .`. Untracked files (a local
  database anywhere, `.env`, scratch files in `admin/` or `public/`)
  therefore never reach an image, and a plain `docker build .` fails with
  that message.
- `docker-compose.yml`, runtime configuration instead of the copied `.env`:
  `env_file: [{ path: .env, required: false }]` (Compose 2.24 or later), so
  every setting in `.env` (custom and image endpoints, xAI and other keys,
  per-role settings) reaches the container without being in the image;
  `environment` adds `ADMIN_SECRET=${ADMIN_SECRET:-}` and
  `TRUST_PROXY=${TRUST_PROXY:-}` and pins
  `RPG_DB_PATH=/usr/src/app/data/rpg_engine.db`, which overrides any
  `RPG_DB_PATH` in `.env`, so campaigns always live in the `rpg-data`
  volume (README: a different path needs its own volume). The required
  `ACCESS_SECRET` stays.
- README "Docker Installation": `npm run docker:build`, then
  `docker compose up -d`; the image has no Claude Code; open mode (A4) is
  not offered through Compose.
- Verify: `git diff --check`; `node -e` parse of `package.json`; `git
  archive HEAD BUILD_SOURCE | tar -xO` prints the commit id, while the
  working copy still holds the placeholder. Not runnable here (no container
  runtime on the authoring host), so the commit says so and the first
  Docker host runs, from a checkout holding a dummy `.env`
  (`ACCESS_SECRET` and `ADMIN_SECRET` dummies, a dummy
  `CUSTOM_ENDPOINT_URL`, and `RPG_DB_PATH=/tmp/x.sqlite`) and untracked
  `admin/scratch.db`, `public/scratch.txt`, `local-config.js` and
  `data/marker`: `docker build .` fails with the message; `docker compose
  config`; `npm run docker:build`; `docker run --rm aetheria-gm:local find
  /usr/src/app -maxdepth 2 -not -path '*/node_modules*'` shows none of the
  untracked files and no `.env`; with a disposable volume
  (`COMPOSE_PROJECT_NAME` set to a scratch name), `docker compose up -d`,
  import `test-fixtures/campaign-bundle-v1.json` with `POST
  /api/campaigns/import` and the dummy host token (no model call), note its
  campaign id and title ("Shadows of the Sunken Sands"), `docker compose
  down` and `up -d` again: the same id and title are listed (the pinned
  path, not `/tmp/x.sqlite`); `POST /api/admin/verify` answers 401 with a
  wrong password and 200 with the dummy `ADMIN_SECRET`; `docker compose exec
  aetheria-gm printenv CUSTOM_ENDPOINT_URL` shows the dummy endpoint;
  `GET /healthz` names the commit; then `docker compose down -v`.

### A4 — Open-access production mode (only if H1 = (b); native only)

- `ACCESS_MODE` environment value: unset or `secrets` = today's behaviour;
  `open` = in production, `startServer` does not require `ACCESS_SECRET` and
  `authenticateAdmin` admits requests without `ADMIN_SECRET`; any other value,
  or `open` together with either secret set, makes `startServer` throw. The
  startup banner states the open mode.
- Tests: production + `open` starts and `/api/campaigns` and
  `/api/admin/settings` answer without credentials; production + unset still
  throws without `ACCESS_SECRET`; `open` with `ACCESS_SECRET` set throws; an
  unknown value throws; seat tokens still authenticate as seats in `open`.
  Bite proof for each guard.
- `docker-compose.yml` is not changed: it keeps requiring `ACCESS_SECRET`.
- Verify: `node test.js`; README (A2) updated in the same slice.

## Records

- `.agents/state.md`: one "Now" entry pointing here (added with this plan).
- `.agents/review/index.md`: the review outcome line (below) when a review runs.
- On each owner ruling: record its wording here and, if durable, in
  `.agents/decisions.md`.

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
