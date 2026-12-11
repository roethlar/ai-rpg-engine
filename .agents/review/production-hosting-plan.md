# Production hosting readiness (app side)

**Status (2026-12-11).** Drafted on the owner's request to run this app as a
supervised, always-on service on one of the owner's own servers and list it in
the owner's home portal. Planning only: no code in this plan is approved.
Awaiting the owner's rulings H1–H4 below and an explicit go. The 2026-07-26
cross-harness decision applies to any review of this plan; the review record is
at the end.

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

- A1: an unauthenticated health endpoint the deploy tooling and the portal
  can poll.
- A2: README hosting guidance, and a correction of the stale Ollama section.
- A3: the Docker Compose file passes `ADMIN_SECRET` (today `/admin` is
  unusable in that deployment).
- A4: only if H1 is ruled "open": an explicit open-access production mode.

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
  password; anyone who can reach the server is the host and the admin, a seat
  player who omits their seat token is the host, and both secrets must be set
  before anyone else plays. Recommendation: (a).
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
  `claude-code` provider cannot work in it; `docker-compose.yml` sets
  `NODE_ENV=production` but does not pass `ADMIN_SECRET`, so `/admin` is
  always 403 there, and it still defaults `AI_PROVIDER=gemini`.
- Tests: `node test.js` sets `RPG_DB_PATH` to a temp file before any
  dynamic import of `db.js`, imports `server.js` (so a `.env` in the working
  directory would be read), listens only on `127.0.0.1:0`, and never imports
  the opt-in live probes. Run it in a directory without `.env` and with an
  environment free of provider settings.

## Slices

One slice per commit, each with its records. Order: A1, A2, A3; A4 only after
H1 = (b). Verification entry point: `node test.js` (repo guidance); docs-only
slices: `git diff --check`. No slice touches `public/styles.css` or
`public/theme-vars.js`, so the browser suite is not required.

### A1 — `GET /healthz`

- Route `GET /healthz`, outside `/api` (no authentication, no rate limit),
  registered before the static middleware. Response headers include
  `Cache-Control: no-store`.
- `200 {"ok":true,"revision":R}` when the database probe resolves within the
  timeout; `503 {"ok":false,"revision":R}` when it rejects or times out. No
  error text, configuration, provider status, path or secret in the body.
- Probe: `app.locals.healthProbe`, default `() => db.get('SELECT 1 AS ok')`;
  timeout `app.locals.healthTimeoutMs`, default 5000. Both overridable for
  tests only.
- `R`: `export function readRevision(appDir)` returns the trimmed content of
  `<appDir>/REVISION` when it matches `^[0-9a-f]{40}$`, else `null`; read once
  at module load into `app.locals.revision`. Deploy tooling writes `REVISION`
  into each release; add `REVISION` to `.gitignore`.
- Tests in `test.js`, beside the existing `app.listen(0, '127.0.0.1')` server
  tests: (1) with `ACCESS_SECRET` set and no `Authorization` header →
  200, `ok: true`, `no-store`; (2) `readRevision` on a temp dir: valid SHA →
  the SHA, malformed or missing → `null`; the route echoes
  `app.locals.revision`; (3) a rejecting probe → 503, `ok: false`, body has
  exactly the two keys; (4) a never-settling probe with `healthTimeoutMs` 50 →
  503 within one second. Restore `app.locals` after each test.
- Bite proof: remove the route → (1) fails; make the handler answer 200
  regardless of the probe → (3) and (4) fail; restore.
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
  address is stable; `/healthz`; what `data/` holds and that it may be a
  symlink to a persistent directory; backup (a filesystem snapshot, or
  `sqlite3 data/rpg_engine.db ".backup <file>"` plus `data/audio` and
  `data/images`); upgrade (`npm ci`, `node test.js` in a directory without
  `.env`, `npm prune --omit=dev`, restart; copy the database first because
  migrations run at start and are not reversible); a generic systemd unit
  example.
- Rewrite "Using Local Models (Ollama Configuration)": the server, not the
  browser, calls Ollama (no CORS setting needed); configure providers in
  `/admin`; in production `OLLAMA_URL` is the endpoint and a LAN address is
  allowed only at that origin; an Ollama on another machine must listen
  beyond loopback (`OLLAMA_HOST`).
- "Docker Installation": the image cannot use the `claude-code` provider;
  set `ADMIN_SECRET` (after A3).
- Verify: `git diff --check`.

### A3 — Compose passes `ADMIN_SECRET`

- `docker-compose.yml`: add `ADMIN_SECRET=${ADMIN_SECRET:-}` and
  `TRUST_PROXY=${TRUST_PROXY:-}` to `environment`. No other change.
- Verify: `git diff --check`. Not runnable here: `docker compose config` and
  a build (no container runtime on the authoring host); say so in the commit.

### A4 — Open-access production mode (only if H1 = (b))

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
- Verify: `node test.js`; README (A2) updated in the same slice.

## Records

- `.agents/state.md`: one "Now" entry pointing here (added with this plan).
- `.agents/review/index.md`: the review outcome line (below) when a review runs.
- On each owner ruling: record its wording here and, if durable, in
  `.agents/decisions.md`.

## Review

(none yet)
