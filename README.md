# Aetheria GM - AI Persistent RPG Engine

Aetheria GM is an AI-backed role-playing game (RPG) engine for solo and shared-table play. By defining any genre or setting, the AI Game Master (GM) procedurally designs a coherent 2-4 hour questline divided into three structured acts. As you play, the GM logs progress, tracks character stats/level/inventory, and presents AI-generated scene art when configured, with procedural SVG fallbacks and deterministic maps.

The engine stores all events in a persistent SQLite database, which double-functions as a **Model Context Protocol (MCP)** server endpoint. This allows external LLMs or future game sessions to connect directly to the database to retrieve memories, character status, and adventure logs!

---

## Features

1. **Infinite Genres**: Play anything from Gothic Eldritch Horror to Cyberpunk Detective Noir or High Fantasy.
2. **Coherent Game Outline**: At startup, the AI designs an Act-by-Act blueprint and sticks to it as a guideline, preventing the story from running off-track or concluding prematurely.
3. **Adaptive Visual Theme**: The campaign's Setup agent generates the full visual theme — color palette and a font pairing chosen for the genre's atmosphere — applied the moment the campaign loads.
4. **Scene Visualizer, Heroics & Tactical Map**: The visualizer slot shows AI-generated heroic renders of the current focal subject when an image provider is configured (see `/admin` → Scene Images; without one, the procedural SVG path is used). Locations are persistent structured state: the GM keeps a layout and occupancy record per place, shown as a deterministic top-down map in the Situation panel whenever position matters — alongside, never instead of, the written scene grounding.
5. **Interactive Controls**: Suggests quick action choices or accepts free-form text input for full player agency.
6. **Reusable Player Characters**: Characters are stored as persistent profiles with stats, inventory, AI-managed abilities, progression notes, and checkout status. Available characters can be reused in new campaigns, active characters can be copied into a new branch, and campaign cards can release a character profile while preserving the campaign snapshot.
7. **Shared Tables (multiplayer)**: A campaign seats multiple characters, each bound to its own revocable seat token. A seat can act only as — and see only — its own character (partymates are silhouettes; the GM's outline, NPC dossiers, and memories stay server-side), and the server enforces round-robin turns — committed actions wait for your turn, while questions and table talk are always open to everyone.
8. **Council GM Pipeline**: Player turns run through ordered interaction, continuity, referee, continuity archive, and final narration context calls. The player still sees one GM voice, and only the final checked response can update canonical state.
9. **Voice Narration**: Optional AI-generated text-to-speech narration plays only for the final player-facing GM response, never for internal council context calls.
10. **Model Context Protocol (MCP)**: Hosts a Server-Sent Events (SSE) MCP server exposing tools (`list_campaigns`, `list_characters`, `get_campaign_outline`, `get_campaign_history`, `get_character_state`, `search_memories`) for semantic query search of past sessions.
11. **Production Hardened Security & Concurrency**:
   - **DOMPurify Sanitization**: All HTML narrative dialogues and SVG frames are scrubbed using locally bundled DOMPurify and Marked assets, avoiding CDN script trust at runtime.
   - **Content Security Policy**: Served pages include a restrictive CSP and browser hardening headers.
   - **Transaction Isolation**: Multi-table writes execute within queued SQLite immediate write transactions (`BEGIN IMMEDIATE`) to prevent transaction interleaving without serializing unrelated full LLM requests.
   - **Enforced Uniqueness**: Features unique constraints on `turns(campaign_id, turn_number)` and query indexing for performance.
   - **WAL (Write-Ahead Logging)**: Configured for improved concurrent read/write throughput.
   - **Optional Authentication**: Supports a gateway authorization token (`ACCESS_SECRET`) to prevent unauthorized game turns or deletion events.

---

## Supported AI Providers

- **Google Gemini**
- **OpenAI GPT**
- **Anthropic Claude**
- **Claude Code** (the server process's logged-in Claude.ai subscription; no API key)
- **Codex** (the server process's ChatGPT sign-in through the Codex CLI; plain replies, no API key)
- **xAI Grok**
- **Ollama** (local models)
- **Custom OpenAI-Compatible** (LM Studio, OpenRouter, Groq, etc.)

Provider model catalogs change. Configure an available model explicitly in `/admin` instead of
treating documentation examples as durable defaults.

---

## Native Installation (Direct Run)

Aetheria GM runs on any machine (Windows, macOS, Linux) with Node.js installed.
The themed UI uses CSS `color-mix()`, so the supported browser floors are
Chrome/Edge 111, Firefox 113, and Safari/WebKit 16.2; see the
[MDN browser-compatibility table](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/color-mix#browser_compatibility).
The Linux desktop shell renders through the machine's installed WebKitGTK rather
than a separately declared WebKitGTK floor; verify the shell on the target machine.

### 1. Install Dependencies
Clone or copy the directory and run:
```bash
npm install
```

The browser harness uses Chromium through Playwright. Install that browser once
on each development machine:

```bash
npx playwright install chromium
```

### 2. Configure AI Provider & Keys (server-owned)
AI configuration belongs to the server operator — players never supply keys or
model choices. Configure it either way:

- **Admin panel**: open **`/admin`** (not linked from the game UI). Add each provider connection once,
  refresh its live model catalog where available, create reusable model entries (with an optional
  per-model custom key), then assign a primary and fallback to each Council role. Catalog suggestions
  are editable and manual entry remains available. Voice and image credentials stay in their
  separate sections. Settings persist in the server database and take precedence over environment
  variables. Gate the
  panel with `ADMIN_SECRET` in `.env`; if unset, `/admin` is open for
  single-operator localhost use (production refuses to serve it without the secret).
- **Environment**: create a `.env` from the template (`cp .env.example .env`) and
  fill in API keys (e.g. `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`,
  or `XAI_API_KEY`).

**Claude Code subscription provider**: install Claude Code and log the server process in with
`claude auth login`, then set `AI_PROVIDER=claude-code`. Set `AI_MODEL` to any model alias or full
identifier available to that login, or leave it blank/use `default` to let Claude Code choose its
configured default. If `claude` is not on the server's `PATH`, set `CLAUDE_CODE_PATH` to its absolute
path. `CLAUDE_CODE_TIMEOUT_MS` may override the 240-second request limit from 1,000 through 900,000
milliseconds. This transport deliberately ignores API-key/cloud-provider authentication and runs
Claude Code without repository tools, settings, MCP servers, browser access, or session persistence.
In `/admin`, the Claude Code provider row reports safe install/login/plan status without making a
generation call. It has no API-key control and accepts a manually entered model id because Claude
Code does not expose a documented machine-readable account model catalog.

**Codex subscription provider**: install the Codex CLI and sign the server process's account in
with ChatGPT (`codex login`), then set `AI_PROVIDER=codex` or assign a `codex` model in `/admin`.
The provider reads credentials only from Codex's file store (`auth.json` in the Codex home, the
default; a sign-in kept in the system keyring is not seen). It checks the sign-in before every call,
and checks again inside the CLI's run itself, so a run that would authenticate any other way is
refused. Codex logs an account out when a run's login does not match its login policy, so the
provider pins that policy to ChatGPT on every Codex command. A run starts only after `codex login
status`, under the same pin, has said ChatGPT. The provider also refuses to run while the system's
Codex configuration sets a policy of its own: a workspace restriction, another login method, or
requirements constraining logins, workspaces or the credential store.
Each turn goes to Codex's built-in OpenAI provider at its default address, pinned on the run's
command line over any configuration. The provider refuses to run while the system's Codex
configuration (`/etc/codex/`) sets what no pin can override: a `chatgpt_base_url`, or a
requirements file forcing a provider or providers. It names the setting, never its value.
`codex login status` must say "Logged in using ChatGPT": an API-key, personal-access-token,
access-token or other sign-in, or none, is refused, and named as such,
and `OPENAI_API_KEY`, `CODEX_API_KEY` and other provider variables never reach the CLI (it gets only
`HOME`, `PATH`, `LANG` and, when set, `CODEX_HOME`; with no `HOME`, the account's home, which the
CLI would fall back to anyway). The CLI would load a `.env` file in its Codex
home into its own environment past that filter (every name not starting with `CODEX_`, so
`OPENAI_API_KEY` and `OPENAI_BASE_URL` included). The provider therefore refuses to run while the
Codex home holds one, judging by presence alone without opening it. If the CLI refuses one of the provider's
switches (a version without that feature, say), sign-in cannot be read and the provider reports
"Codex rejected the provider's configuration" instead; signing in again does not fix that, a
different CLI version or provider configuration does. Leave `AI_MODEL` blank or `default` for the
CLI's own choice, or name a model from `codex debug models`. Set `CODEX_PATH` to the CLI's absolute
path if `codex` is not on the server's `PATH`; `CODEX_TIMEOUT_MS` may override the 240-second limit
(1,000 through 900,000 milliseconds), after which the CLI's whole process group is stopped before
any retry. Game turns get plain replies: the provider rewrites the CLI's model catalog and turns
off its tools, and before the first turn on each CLI version and model it checks, against a
loopback endpoint and without a model call, that the request the CLI builds offers the model no
tool. Until that check passes, the provider is unavailable for that model. The Council role's
instruction goes in as Codex's developer instructions, the player's text on standard input; the CLI
also runs in its read-only sandbox, with no session files, and finds no project files above its
fresh working folder (`project_root_markers` is empty). In `/admin` the Codex row reports
install, sign-in and tool-check status without a generation.

Codex runs on the server account's own Codex install and sign-in, the way the Claude Code provider
runs Claude Code. It is kept apart by the same means: the CLI's own switches, provider variables
removed, a fresh working folder, one turn with no session saved, and a subscription sign-in check.
`CODEX_HOME` is passed on if set, but no separate Codex home is needed. `codex login status` and
`codex debug models` have no `--ignore-user-config`, so they read the account's `config.toml`; game
turns do not. The model list is therefore fetched with the turn's provider pins and OpenAI's default
ChatGPT address, so a provider or address set there is not used. A `model_catalog_json` set there
cannot be overridden: that file becomes the catalog game turns use, its instruction templates
included (see the hosting plan's owner list).

Some of the account's own Codex setup still reaches every game turn. Codex sends the model the
`AGENTS.override.md` (or else the `AGENTS.md`) in the account's Codex home (`CODEX_HOME`, by default
`~/.codex`). Unlike Claude Code, which `--setting-sources ''` keeps from reading the account's
CLAUDE.md, Codex has no switch that keeps it out. The provider does not refuse turns for this. It
names the file (never its contents) on the Codex row in `/admin` and in one server-log line per
Codex call. Installed skills are kept out: the provider turns off the skills list, the CLI's bundled
skills, and each skill found in the Codex home, in `~/.agents/skills` and in the system's admin
skills, one by one by path. It searches as the CLI does: in the same order (file names compared as
UTF-8), to the same depth, each folder once, never inside hidden folders, leaving out broken links; a
skills folder too large to search in full is named as such. Without that, a
player's text naming a skill as `$name` would bring the skill's whole `SKILL.md` into the turn. The
list travels as one command-line argument, which Linux caps at 128 KiB, so only as many skills as
fit (about 120 KB of paths) are turned off. `/admin` and the server log name how many could not be,
and any skills folder too large to scan in full.
Keep the number of installed skills modest: the list is fitted on every turn, and fitting slows
down near that cap.

As with Claude Code, the provider does not guard against some things outside the game's control:
- machine-wide Codex settings (`/etc/codex/`), beyond the specific refusals above, including the
  legacy `managed_config.toml`, which outranks the provider's command-line pins;
- an enterprise or education plan's cloud configuration bundle;
- the account's own Codex files changing between the provider's checks and the CLI's start (a
  `.env`, a skill or a configuration file appearing mid-turn).

Anyone who can change those already controls the machine, the account or the plan.

**Fallback tier**: transient provider errors (overload, rate limit, timeout) retry once, then fail
over per-call to the fallback assigned to that Council role. A blank stored fallback retains the
environment fallback tier (`FALLBACK_AI_PROVIDER` / `FALLBACK_AI_MODEL` / `FALLBACK_API_KEY`).

#### Setting Up Access Authentication (Optional)
To lock the server endpoints from unauthorized third-party users, add a secret token in your `.env` file:
```env
ACCESS_SECRET=your_secret_access_password
```
If this is configured, click **AI Settings** in the top right of the game interface and paste this token into the **Server Access Token** field to authorize play.

The in-game settings panel holds player preferences only (access token, voice narration choice, diagnostics); AI provider, models, and keys are configured at `/admin` or via environment variables.

#### Reverse Proxy Deployments
If the server is behind a trusted reverse proxy, configure Express proxy handling:
```env
TRUST_PROXY=1
```
Use the number of trusted proxy hops appropriate for your deployment.

### 3. Run the Server
```bash
npm start
```
Open your browser to: **`http://localhost:3000`**

### 4. Hosting a Shared Table (multiplayer: per-seat credentials)

One person runs the server (the **host**); every other player gets a **seat
token** — a private credential bound server-side to exactly one character.
A seat can act only as its own character and sees only its own sheet:
partymates appear as name/class/level/HP silhouettes, and the GM's private
record (campaign outline, NPC dossiers, memories) never leaves the server.

1. **Host**: set `ACCESS_SECRET` (your own credential) and `ADMIN_SECRET`
   in `.env`, start the server, and load the campaign. Use the **+ Join**
   button in the party strip to create each player's character, then click
   the **key icon** next to that character to mint their seat token. The
   token is shown once — send it to that player only. Minting again replaces
   the old token (the recovery move if one leaks); a seat can also be
   revoked outright: `DELETE /api/campaigns/:id/characters/:cid/seat`.
2. **Players**: open the URL, paste your seat token into Settings → Server
   Access Token, and save. Your character loads automatically — there is no
   campaign list and nothing to pick.
3. **Turns**: committed actions go round-robin — the input tells you whose
   turn it is. Questions and table talk ("what do I see?", in-character
   banter) are always open to everyone and never advance the world.
4. Leaving the table: the host releases a character from their campaign
   card, which frees the underlying profile; the campaign's history keeps
   them.

Meta-actions (creating/deleting/forking campaigns, export/import, table
style dials, minting seats) are host-only and rejected for seats
server-side. The AI configuration, keys, and image/voice providers all
belong to the host (`/admin`); players never enter any of that.

**Hosting beyond your LAN**: the app serves plain HTTP — put a
TLS-terminating layer in front of it (reverse proxy, tunnel, or VPN) before
sending seat tokens across the internet, and always set both secrets.

### Optional: Desktop Shell (dev tooling)

A standalone Tauri window for quicker local testing — same server, same UI, same
database; the browser path stays canonical. One-time setup (needs the Rust
toolchain and `webkit2gtk-4.1`):

```bash
npm install --prefix desktop
```

Then launch with:

```bash
npm run desktop
```

The shell reuses a server already running on port 3000, or starts `node server.js`
itself and shuts it down again on exit (a reused server is left running). Set
`AETHERIA_SERVER_DIR` if the shell binary is run from outside the repo.

---

## Hosting as a Service

For an always-on server under a service manager such as systemd. The native
install above is the supported way to host the game; the Docker files are not
ready for it (see the next section).

**Production mode.** Set `NODE_ENV=production`. Then the server refuses to
start without `ACCESS_SECRET`, and `/admin`'s API answers 403 until
`ADMIN_SECRET` is set: set both. AI and image endpoints come from the
environment only (`OLLAMA_URL`, `CUSTOM_ENDPOINT_URL`, `IMAGE_ENDPOINT_URL`);
endpoints sent with a request or stored in `/admin` are ignored.

**A provider without API keys.** `AI_PROVIDER=claude-code` with
`AI_MODEL=default` runs every Council role on Claude Code's default model
until `/admin` assigns others. The provider runs the `claude` CLI as the
service's own account: if the service's `PATH` lacks `claude`, set
`CLAUDE_CODE_PATH` to its absolute path. That account must be signed in
interactively with `claude auth login` (a Claude subscription); a login made
with `claude setup-token` reports a different sign-in method and is refused.
Usage counts against that subscription. Codex works the same way
(`AI_PROVIDER=codex`, `CODEX_PATH`; a ChatGPT sign-in made with `codex login`
by the service's account), as described under the Codex subscription provider.

**Behind a reverse proxy.** Rate limits (10 turns, 5 campaign creations and
20 admin requests a minute) count per client address, so without
`TRUST_PROXY` every client behind a proxy shares the proxy's limits. Set
`TRUST_PROXY` to the proxy's address only when the proxy always reaches the
server from that address.

**Health check.** `GET /healthz` needs no credentials and is not rate
limited. It answers `200 {"ok":true,"revision":"<commit>"}` when a read of
the game database succeeds within about 2 seconds, and `503
{"ok":false,"revision":...}` otherwise; `revision` is the full commit id in
a `REVISION` file in the app folder (written by your deploy tooling), or
`null`. Callers should allow at least 5 seconds. The game's page (`GET /`)
answers 200 whether or not the database works, so it is no health check.

**Data.** The app folder's `data/` holds the database `rpg_engine.db` (in WAL
mode, so also `rpg_engine.db-wal` and `rpg_engine.db-shm`), narration audio
under `data/audio/` and generated images under `data/images/`. Only the
database path can be moved (`RPG_DB_PATH`), and only through the process
environment: `.env` is read after the database module has chosen its file,
so `RPG_DB_PATH` in `.env` has no effect. Narration and images are always
written under `data/`, which the app creates if it is missing. `data` may be
a symlink to a persistent folder outside the app folder, so that a release
can be replaced without moving the data; a backup must then take the link's
target (some tools store only the link).

**Backups.** Back up the database the service actually uses (the service
environment's `RPG_DB_PATH` when set, else `data/rpg_engine.db`) together
with `data/audio` and `data/images`, as one unit, taken during one stop of
the service (or from one filesystem snapshot). A copy of the stopped data
folder, or a snapshot of it, is enough only when that database is inside
it; otherwise also copy the database itself, with its `-wal` and `-shm`
files, or write a consistent copy with `sqlite3 <database> ".backup
<file>"`. At the same time, from the stopped source or its snapshot, record
an inventory: the relative path and checksum of every file under `audio/`
and `images/`, the checksums of the database files as copied (for a
`.backup` output, of that output file), and the campaign and turn counts.

**Checking a restore.** Check it offline, before anything starts on it: a
start creates a missing database and runs migrations, and a running copy
listens on every address with the restored provider settings.

1. Restore into a new folder, and confirm that the backup tool's own content
   verification passed.
2. Require the database and every media path to resolve, after following
   links, inside that folder, so nothing is read from the live data.
3. Compare with the backup-time inventory. A physical copy of the stopped
   database (with its `-wal` file, if any) is compared file by file; a
   `.backup` output, which folds the WAL into one file and so differs from
   its source byte for byte, is compared with the checksum recorded when it
   was written. Compare the media by relative path and checksum; an empty
   media inventory must match an empty restore. The inventory is what
   notices a narration folder left out of the backup altogether, which
   leaves no manifest behind to miss.
4. Open the restored database read-only: `PRAGMA integrity_check` must say
   `ok`, and the `campaigns`, `turns` and `server_settings` tables must exist
   and read. Compare the campaign and turn counts with the backup-time
   record when there is one.
5. Check that every narration segment a manifest names
   (`audio/<campaign>/<turn>/manifest.json`) and every image the database
   records (`campaign_images.file_path`, relative to `data/`) is present.

An initialized database with no campaigns, or holding only settings, and an
empty media folder are valid results. Never play a narration to check it: a
missing manifest makes the app synthesize a new one when a voice provider is
configured.

**Upgrades.** Build each release in a fresh staged copy of its whole source
tree, with no `.env` and no provider settings in the environment. In that
folder run `npm ci`, then `node test.js` (from that folder: the suite reads
`public/` relative to its working directory and uses its own temporary
database), then `npm prune --omit=dev`. Only then stop the service, copy the
data, switch to the new release and start it. Copy the data first: schema
migrations run at every start and cannot be reversed.

**The first start and later starts.** The app creates a missing database, so
create it once, deliberately, when installing, from the app folder and as
the account the service runs as (here `aetheria`):

```bash
sudo -u aetheria env RPG_DB_PATH=/srv/aetheria/data/rpg_engine.db node --input-type=module \
  -e 'const db = await import("./db.js"); await db.initDb(); await db.closeDb();'
```

The database, its folder and its `-wal` and `-shm` files must belong to that
account. Made from a root shell, they cannot be written by the service, and
it cannot start: SQLite cannot create the `-shm` file it needs even to read
the database, and the app's start-up migrations cannot write. Have every
later start refuse to run without the database, so that a lost database or
an unmounted data folder stops the service instead of starting an empty
game. An initialized game with no campaigns is valid.

**An example systemd unit.** The paths are examples: the app in
`/srv/aetheria/app` (a real folder, run as `node server.js` from it), its
`data` a link to `/srv/aetheria/data`, settings (the two secrets among them) in
`/etc/aetheria/aetheria.env`.

```ini
[Unit]
Description=Aetheria GM game server
Wants=network-online.target
After=network-online.target
# Only when the data folder is on another mount:
RequiresMountsFor=/srv/aetheria/data
StartLimitIntervalSec=0

[Service]
Type=simple
User=aetheria
WorkingDirectory=/srv/aetheria/app
EnvironmentFile=/etc/aetheria/aetheria.env
Environment=NODE_ENV=production
Environment=RPG_DB_PATH=/srv/aetheria/data/rpg_engine.db
# EnvironmentFile= overrides Environment=, so check the values the service
# really gets. Without production mode the game would start with no access
# check and an open admin API while /healthz reported it healthy.
ExecStartPre=/bin/sh -c 'test "$$NODE_ENV" = production && test -n "$$ACCESS_SECRET" && test -n "$$ADMIN_SECRET"'
# A settings file naming another database fails the start.
ExecStartPre=/bin/sh -c 'test "$$RPG_DB_PATH" = /srv/aetheria/data/rpg_engine.db'
# Refuse to start without the database and its game schema, before the
# app's own start-up migrations could create an empty one.
ExecStartPre=/usr/bin/test -s /srv/aetheria/data/rpg_engine.db
ExecStartPre=/usr/bin/sqlite3 /srv/aetheria/data/rpg_engine.db "SELECT 1 FROM campaigns LIMIT 1;"
# Media live outside the app folder: refuse unless the app's data link leads
# there (a missing link, or a plain folder in its place, fails).
ExecStartPre=/bin/sh -c 'test "$$(readlink -f /srv/aetheria/app/data)" = "$$(readlink -f /srv/aetheria/data)"'
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Without the `sqlite3` command-line tool, the same read of the `campaigns`
table can run through Node's built-in `node:sqlite`. Leave out the data-link
check when the data stays inside the app folder, and `RequiresMountsFor=`
when it is on the same mount. Logs go to stdout and stderr, so the service
manager's journal holds them. A stop ends the process at once: committed
turns survive, and a turn in progress fails.

---

## Docker Installation (not ready for production)

The Docker files are not ready for production use and are due to be
reworked. As they stand, the build copies the whole working folder, so a
configured checkout's `.env` (with any API keys, and an `ADMIN_SECRET` that
then opens `/admin`'s API) and its local data end up inside the image; the
Compose file passes no `ADMIN_SECRET` of its own; and the image has no
Claude Code, so the `claude-code` provider cannot work in it. Host the game
with the native install instead (see "Hosting as a Service").

---

## Using Local Models (Ollama Configuration)

The game server, not the browser, calls Ollama, so Ollama needs no CORS
setting (`OLLAMA_ORIGINS`). Configure it in `/admin`: add an Ollama provider
connection, refresh its model list (the models that Ollama has installed),
create model entries with the exact model names, and assign them to Council
roles. Players' settings panels have no AI configuration.

- **Address.** In production (`NODE_ENV=production`) the endpoint is the
  environment's `OLLAMA_URL` only (default `http://localhost:11434`); an
  address entered in `/admin` is ignored. Outside production the address in
  `/admin` is used.
- **Private and loopback addresses.** The server refuses to call a private
  or loopback address unless its origin (scheme, host and port) is exactly
  that of `OLLAMA_URL`, or of `CUSTOM_ENDPOINT_URL` for the custom provider.
  `localhost` and `127.0.0.1` are different origins. So an Ollama on another
  machine of your LAN needs `OLLAMA_URL` set to exactly its address (for
  example `OLLAMA_URL=http://<ollama-host>:11434`), in production and
  outside it.
- **Ollama on another machine** must listen beyond loopback, which it does
  not by default: set `OLLAMA_HOST` for the Ollama server there (for example
  `OLLAMA_HOST=0.0.0.0:11434`), and only on a network you trust, since
  Ollama has no authentication of its own.

## Council GM Pipeline

Player turns use the **Council GM Pipeline**. It presents as one GM to the player while the server runs ordered context calls behind the scenes:

* **Interaction** interprets the player's exact input and proposes intent.
* **Continuity** approves, denies, or revises that proposal against established facts, pacing, NPC memory, and campaign archive.
* **Referee** adjudicates whether the proposal is approved, denied, or needs clarification, and defines allowed state changes.
* **Continuity final check** verifies the ruling and prepares archive notes.
* **Interaction narration** relays the final result in in-world terms as a single GM response.

The engine has five first-class AI roles, each independently configurable in `/admin` (or via `SETUP_*`, `INTERACTION_*`, `CONTINUITY_*`, `REFEREE_*`, `NARRATION_*` env variables): **Setup** designs the campaign outline and opening scene (once per campaign — use your strongest model), **Interaction** classifies player input every turn (fast/cheap wins), **Continuity** grounds everything against the campaign record, **Referee** adjudicates actions and dice, and **Narration** writes the final player-facing prose (your best stylist). A blank primary uses the role environment/default chain; configured entries are reusable across roles and may share a provider key. Council turns make 2 model calls for table talk and 5 for committed actions.

## Voice Narration

Voice narration can be enabled or previewed in the player settings panel. Voice identity and delivery
belong to the campaign, not to each listener: the server resolves the GM narrator and NPC voices, and
identical host/seat playback shares one synthesis result instead of multiplying provider calls.

The operator chooses **OpenAI** or **xAI Grok** and stores that provider's voice key at `/admin`.
Environment alternatives are `TTS_PROVIDER=openai` with `OPENAI_API_KEY` and optional `TTS_MODEL`, or
`TTS_PROVIDER=grok` with `XAI_API_KEY`. Grok batches adjacent lines from the same speaker while
preserving each line's delivery tone; OpenAI uses one line per request. The app labels playback as
AI-generated voice narration for user disclosure.

---

## Model Context Protocol (MCP) Integration

Aetheria GM acts as an MCP server using Server-Sent Events (SSE). External LLM clients (like Claude Desktop or Cursor) can connect to the server to look up campaign history.

### Claude Desktop Configuration
Add the following configuration to your `claude_desktop_config.json` (located at `%APPDATA%\Claude\claude_desktop_config.json` on Windows or `~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "aetheria-gm": {
      "command": "node",
      "args": ["/absolute/path/to/ai-rpg-engine/server.js"],
      "env": {
         "NODE_ENV": "production",
         "ACCESS_SECRET": "your_secret_access_password"
      }
    }
  }
}
```
*(Alternatively, you can connect using SSE transport by providing the URL: `http://localhost:3000/api/mcp/sse?token=your_secret_access_password` if the client supports SSE connections)*.

### Exposed Tools
* `list_campaigns`: Returns IDs, titles, and genres of all games.
* `list_characters`: Returns reusable character profiles, checkout status, stats, inventory, abilities, and progression notes.
* `get_campaign_outline`: Returns the full story blueprint and NPC index.
* `get_campaign_history`: Retreives the full dialogue log of what happened.
* `get_character_state`: Returns campaign character stats (HP/Mana/XP), items, abilities, and progression notes.
* `search_memories`: Runs search queries on campaign memories.
