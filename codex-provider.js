import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readdir, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

// Codex subscription provider (production-hosting plan, slice A5). Every CLI
// shape below is recorded in that plan's evidence gates C1 and C2
// (codex-cli 0.174.0); nothing here is written from memory.

const DEFAULT_TIMEOUT_MS = 240_000;
const MIN_TIMEOUT_MS = 1_000;
const MAX_TIMEOUT_MS = 900_000;
const STATUS_TIMEOUT_MS = 10_000;
const MAX_OUTPUT_BYTES = 4 * 1024 * 1024;
const MAX_CHECK_REQUEST_BYTES = 8 * 1024 * 1024;
const KILL_ESCALATION_MS = 250;
const GROUP_EXIT_POLL_MS = 25;
const GROUP_EXIT_WAIT_MS = 2_000;
const CHILD_ENV_NAMES = ['HOME', 'PATH', 'LANG'];
const CATALOG_FILE = 'model-catalog.json';
const CHECK_PROVIDER = 'aetheria_tool_check';
const CHECK_INSTRUCTION = 'Tool check.';
const CHECK_PROMPT = 'Tool check.';
// hst-7: configuration the CLI reads whatever --ignore-user-config says. The
// system layer and requirements (loader at rust-v0.174.0/0.165.0) are
// fingerprinted by content on every call; an enterprise-managed cloud bundle,
// cached in the Codex home and refreshed from the server, cannot be, so its
// presence makes every call run a fresh, unstored check.
const SYSTEM_CONFIG_FILES = process.platform === 'win32'
  ? ['config.toml', 'requirements.toml'].map(name =>
    path.join(process.env.ProgramData || 'C:\\ProgramData', 'OpenAI', 'Codex', name))
  : ['/etc/codex/config.toml', '/etc/codex/requirements.toml', '/etc/codex/managed_config.toml'];
const MANAGED_CLOUD_CONFIG = /^(cloud-config-bundle-cache\.json|managed-config-.+\.json)$/;
// Settings in the system layer that decide where a turn goes and that no `-c`
// pin can override: requirements outrank every layer (0.165.0 selects
// requirements' model_provider first; 0.174.0 also applies requirements'
// providers and ChatGPT base URL), and an explicit ChatGPT base URL cannot be
// pinned back to the default (hst-11).
// hst-12: login policies the CLI enforces by logging the account out on a
// mismatch. A pin would override an administrator's policy, so the provider
// refuses instead: a workspace restriction, a login method other than ChatGPT,
// or requirements constraining logins, workspaces or the credential store.
const SYSTEM_POLICY_KEYS = {
  config: ['chatgpt_base_url', 'forced_chatgpt_workspace_id'],
  requirements: [
    'model_provider', 'model_providers', 'chatgpt_base_url',
    'forced_login_method', 'forced_chatgpt_workspace_id', 'allowed_login_methods',
    'allowed_chatgpt_workspaces', 'cli_auth_credentials_store'
  ]
};
// hst-9, hst-23: as far as the CLI's own discovery and no further
// (ext/skills/src/loader at rust-v0.165.0 and 0.174.0: depth 6, 2,000
// directories and 20,000 entries per root, directory symlinks followed), with
// a larger allowance. Turning off a path the CLI never found is harmless;
// missing one it did find is not, and neither is spending the allowance on
// folders the CLI never reads.
const SKILL_SCAN_DEPTH = 6;
const SKILL_SCAN_ENTRIES = 50_000;

/**
 * H5 (plain replies): with the rewritten model catalog these switches leave
 * the model no tool (gate C2). Each is shown needed in the record, except
 * plugins/tool_suggest (redundant once apps are off); hooks and shell_snapshot
 * keep the account's hooks and login shell out of game turns.
 * image_generation (hst-6) is offered only under OpenAI authentication, so the
 * first check, run without it, never saw it; token_budget keeps the history and
 * notes tools off, which only OpenAI's own provider can be offered.
 */
export const CODEX_CONFIG_SWITCHES = Object.freeze([
  '--disable', 'view_image',
  '--disable', 'goals',
  '--disable', 'multi_agent',
  '--disable', 'shell_tool',
  '--disable', 'apps',
  '--disable', 'plugins',
  '--disable', 'tool_suggest',
  '--disable', 'hooks',
  '--disable', 'shell_snapshot',
  '--disable', 'image_generation',
  '--disable', 'token_budget',
  '-c', 'tools.experimental_request_user_input.enabled=false',
  '-c', 'tools.update_plan.enabled=false',
  '-c', 'web_search="disabled"',
  // hst-9: no skills listing and no bundled skills in game turns; host skills
  // are turned off one by one by path (codexSkillArgs).
  '-c', 'skills.include_instructions=false',
  '-c', 'skills.bundled.enabled=false',
  // hst-10: one credential store for status, catalog, check and generation.
  // `login status` reads the account's config.toml and `exec` ignores it, so
  // unpinned they could read different stores.
  '-c', 'cli_auth_credentials_store="file"',
  // hst-12: the effective login policy of every run, known before it starts
  // (0.165.0 takes it from the merged configuration, where `-c` wins). `exec`
  // logs the account out when its login does not match the policy, so a run
  // starts only after `login status` under this same pin said ChatGPT.
  '-c', 'forced_login_method="chatgpt"',
  // hst-21: no project discovery above the working folder. By default the CLI
  // walks up to the nearest `.git` and adds every `.agents/skills`,
  // `.codex/skills` and AGENTS.md on the way, with no trust check, and the
  // working folder lies under the shared temporary directory. An empty marker
  // list keeps discovery in the fresh folder (0.165.0: host_roots.rs,
  // agents_md.rs, config loader), as `--setting-sources ''` does for Claude Code.
  '-c', 'project_root_markers=[]'
]);

function providerError(message, { status, transient = false, code } = {}) {
  const error = new Error(message);
  error.name = 'CodexProviderError';
  if (Number.isInteger(status)) error.status = status;
  if (transient) error.transient = true;
  if (code) error.code = code;
  return error;
}

export function codexTimeoutMs(env = process.env) {
  const configured = Number(env.CODEX_TIMEOUT_MS);
  return Number.isInteger(configured) && configured >= MIN_TIMEOUT_MS && configured <= MAX_TIMEOUT_MS
    ? configured
    : DEFAULT_TIMEOUT_MS;
}

export function resolveCodexExecutable(env = process.env) {
  const configured = typeof env.CODEX_PATH === 'string' ? env.CODEX_PATH.trim() : '';
  if (!configured) return 'codex';
  if (!path.isAbsolute(configured)) {
    throw providerError('Codex executable configuration is invalid.', { code: 'INVALID_EXECUTABLE' });
  }
  return configured;
}

/**
 * The child's whole environment: HOME (else the account's home), PATH and
 * LANG from the server, and CODEX_HOME only when set. No credential or provider variable
 * (OPENAI_API_KEY, CODEX_API_KEY, CODEX_ACCESS_TOKEN, OPENAI_BASE_URL, ...)
 * can reach it, because nothing else is copied.
 */
export function codexChildEnv(env = process.env) {
  const child = {};
  for (const name of CHILD_ENV_NAMES) {
    if (typeof env[name] === 'string' && env[name] !== '') child[name] = env[name];
  }
  if (!child.HOME) {
    // hst-8: without HOME the CLI falls back to the account's home from the
    // password database (0.165.0 utils/home-dir, dirs::home_dir). Naming that
    // home makes the provider's .env and skill checks look where the CLI will.
    try {
      const home = os.userInfo().homedir;
      if (home) child.HOME = home;
    } catch (error) {
      // No password entry: the CLI finds no home either.
    }
  }
  if (typeof env.CODEX_HOME === 'string' && env.CODEX_HOME.trim() !== '') child.CODEX_HOME = env.CODEX_HOME;
  return child;
}

/** A TOML basic string, for `-c key=<value>`; a raw value could parse as another TOML type. */
export function encodeTomlString(value) {
  let out = '"';
  for (const ch of String(value ?? '')) {
    const code = ch.codePointAt(0);
    if (ch === '"') out += '\\"';
    else if (ch === '\\') out += '\\\\';
    else if (ch === '\n') out += '\\n';
    else if (ch === '\t') out += '\\t';
    else if (ch === '\r') out += '\\r';
    else if (code < 0x20 || code === 0x7f) out += `\\u${code.toString(16).padStart(4, '0')}`;
    else if (code >= 0xd800 && code <= 0xdfff) out += '�';
    else out += ch;
  }
  return `${out}"`;
}

/**
 * Rewrites the CLI's own catalog (`codex debug models`) so that no entry
 * describes a tool to the CLI: no patch tool, no shell, direct tool mode, no
 * experimental tools, no multi-agent tools, no tool search.
 */
export function rewriteCodexModelCatalog(raw) {
  let catalog;
  try {
    catalog = typeof raw === 'string' ? JSON.parse(raw) : structuredClone(raw);
  } catch (error) {
    throw providerError('Codex model catalog could not be read.', { code: 'CATALOG_INVALID' });
  }
  if (!catalog || typeof catalog !== 'object' || !Array.isArray(catalog.models) || catalog.models.length === 0
    || catalog.models.some(entry => !entry || typeof entry !== 'object' || typeof entry.slug !== 'string')) {
    throw providerError('Codex model catalog could not be read.', { code: 'CATALOG_INVALID' });
  }
  for (const entry of catalog.models) {
    entry.apply_patch_tool_type = null;
    entry.shell_type = 'disabled';
    entry.tool_mode = 'direct';
    entry.experimental_supported_tools = [];
    entry.multi_agent_version = null;
    entry.supports_search_tool = false;
    entry.token_budget = null;
    entry.node_repl_disabled = true;
  }
  return JSON.stringify(catalog);
}

function selectedModel(model) {
  const value = typeof model === 'string' ? model.trim() : '';
  return value && value !== 'default' ? value : '';
}

/**
 * hst-9: a `$name` in ordinary user text loads that skill's whole SKILL.md into
 * the request (skills/src/selection.rs, rust-v0.174.0 and 0.165.0), so a
 * player's text could pull in the host's skills. Each host skill is turned off
 * by path; no setting turns them all off.
 */
export function codexSkillArgs(skillFiles = []) {
  if (skillFiles.length === 0) return [];
  const entries = skillFiles.map(file => `{path=${encodeTomlString(file)},enabled=false}`);
  return ['-c', `skills.config=[${entries.join(',')}]`];
}

// hst-14: Linux caps one argument at 32 pages (131,072 bytes on 4 KiB pages,
// the NUL included), and the CLI has no switch for all skills, so the list
// lives in one growing argument. It is kept under this budget.
export const SKILL_ARGUMENT_BUDGET = 120_000;

/**
 * As many skills as fit the budget, whole (listed and resolved path
 * together), in sorted order; the rest are counted, never silently dropped,
 * and so is each root whose scan stopped early (hst-23).
 */
export function fitCodexSkills(skills, budget = SKILL_ARGUMENT_BUDGET) {
  const kept = [];
  let omitted = 0;
  for (const entry of skills?.entries ?? []) {
    const candidate = [...kept, ...entry.paths];
    const [, argument] = codexSkillArgs(candidate);
    if (argument !== undefined && Buffer.byteLength(argument) > budget) {
      omitted += 1;
      continue;
    }
    kept.push(...entry.paths);
  }
  // `incomplete`: how many of the omitted are folders whose scan stopped
  // early (hst-23), an unknown remainder rather than one known skill.
  const incomplete = skills?.truncated ?? 0;
  return { paths: [...new Set(kept)].sort(), omitted: omitted + incomplete, incomplete };
}

/** `codex exec` argv shared by the tool check and the generation (C1, consequence 1). */
export function codexExecArgs({ cwd, catalogPath, model, skillFiles = [] }) {
  const args = [
    'exec',
    '--ignore-user-config',
    '--strict-config',
    '--json',
    '--ephemeral',
    '--skip-git-repo-check',
    '--sandbox', 'read-only',
    '-C', cwd
  ];
  const chosen = selectedModel(model);
  if (chosen) args.push('-m', chosen);
  args.push('-c', `model_catalog_json=${encodeTomlString(catalogPath)}`, ...CODEX_CONFIG_SWITCHES,
    ...codexSkillArgs(skillFiles));
  return args;
}

/**
 * hst-11: the generation's own provider and destination, pinned on its argv
 * (`-c` outranks every configuration layer but requirements): OpenAI's
 * built-in provider, which configuration cannot redefine, at its default API
 * base. Its ChatGPT base URL is not pinned: 0.174.0 routes an explicit value
 * differently from the default, so a layer setting it is refused instead
 * (codexSystemPolicyConflicts).
 */
export const CODEX_GENERATION_PINS = Object.freeze([
  '-c', 'model_provider="openai"',
  '-c', 'openai_base_url=""'
]);

/**
 * hst-26 (Codex's N1): `codex debug models` has no --ignore-user-config, so it
 * reads the account's own config.toml, and with a ChatGPT sign-in it fetches
 * the account's catalog with the account's credential. The same provider and
 * API-base pins as the generation, plus the ChatGPT base URL at 0.165.0's
 * default (`chatgpt_base_url.unwrap_or("https://chatgpt.com/backend-api/")`),
 * keep that request at OpenAI's own addresses whatever the account's file
 * says. A `model_catalog_json` there cannot be unset by `-c`: see the plan's
 * owner list.
 */
export const CODEX_CATALOG_PINS = Object.freeze([
  ...CODEX_GENERATION_PINS,
  '-c', 'chatgpt_base_url="https://chatgpt.com/backend-api/"'
]);

export function codexGenerationArgs({ cwd, catalogPath, model, systemInstruction, skillFiles = [] }) {
  return [
    ...codexExecArgs({ cwd, catalogPath, model, skillFiles }),
    ...CODEX_GENERATION_PINS,
    '-c', `developer_instructions=${encodeTomlString(systemInstruction)}`,
    '-'
  ];
}

function boundedRunnerResult(result, maxOutputBytes = MAX_OUTPUT_BYTES) {
  const stdout = typeof result?.stdout === 'string' ? result.stdout : '';
  const stderr = typeof result?.stderr === 'string' ? result.stderr : '';
  if (Buffer.byteLength(stdout) > maxOutputBytes || Buffer.byteLength(stderr) > maxOutputBytes) {
    throw providerError('Codex response exceeded the output limit.', { code: 'OUTPUT_LIMIT' });
  }
  return {
    exitCode: Number.isInteger(result?.exitCode) ? result.exitCode : 1,
    stdout,
    stderr
  };
}

function groupAlive(pgid, killImpl) {
  try {
    killImpl(-pgid, 0);
    return true;
  } catch (error) {
    return error?.code === 'EPERM';
  }
}

/**
 * Bounded, shell-free runner. The child leads its own process group (the npm
 * launcher may start the native binary as a child, and the CLI starts its own
 * helpers), so a timeout or the output limit kills the whole group, and the
 * call settles only once the group is gone: a retry never overlaps it.
 */
export function runCodexProcess({
  executable,
  args,
  stdin = '',
  env,
  cwd,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  maxOutputBytes = MAX_OUTPUT_BYTES
}, { spawnImpl = spawn, killImpl = process.kill.bind(process) } = {}) {
  return new Promise((resolve, reject) => {
    // Process groups are POSIX; on Windows the child alone is killed.
    const useGroup = process.platform !== 'win32';
    let child;
    try {
      child = spawnImpl(executable, args, {
        cwd,
        env,
        shell: false,
        detached: useGroup,
        stdio: ['pipe', 'pipe', 'pipe']
      });
    } catch (error) {
      reject(spawnFailure(error));
      return;
    }

    const stdout = [];
    const stderr = [];
    let stdoutBytes = 0;
    let stderrBytes = 0;
    let terminalError = null;
    let closed = false;
    let settled = false;
    let escalationTimer = null;
    const pgid = useGroup ? child.pid : undefined;

    const killGroup = signal => {
      if (!Number.isInteger(pgid)) {
        try { child.kill(signal); } catch (error) { /* settled by close */ }
        return;
      }
      try { killImpl(-pgid, signal); } catch (error) { /* already gone */ }
    };
    const settleAfterGroupExit = (method, value) => {
      if (settled) return;
      const started = Date.now();
      const poll = () => {
        if (settled) return;
        if (!Number.isInteger(pgid) || !groupAlive(pgid, killImpl)) {
          settled = true;
          method(value);
          return;
        }
        if (Date.now() - started >= GROUP_EXIT_WAIT_MS) {
          settled = true;
          reject(providerError('Codex process group did not exit.', { code: 'PROCESS_GROUP_ALIVE' }));
          return;
        }
        setTimeout(poll, GROUP_EXIT_POLL_MS);
      };
      poll();
    };
    const terminate = error => {
      if (terminalError || closed) return;
      terminalError = error;
      clearTimeout(timeoutTimer);
      killGroup('SIGTERM');
      escalationTimer = setTimeout(() => {
        killGroup('SIGKILL');
        settleAfterGroupExit(reject, terminalError);
      }, KILL_ESCALATION_MS);
    };

    const timeoutTimer = setTimeout(() => {
      terminate(providerError('Codex request timed out.', { transient: true, code: 'TIMEOUT' }));
    }, timeoutMs);

    const collect = (chunks, chunk, isStdout) => {
      const buffer = Buffer.from(chunk);
      if (isStdout) stdoutBytes += buffer.length;
      else stderrBytes += buffer.length;
      if ((isStdout ? stdoutBytes : stderrBytes) > maxOutputBytes) {
        terminate(providerError('Codex response exceeded the output limit.', { code: 'OUTPUT_LIMIT' }));
        return;
      }
      chunks.push(buffer);
    };
    child.stdout.on('data', chunk => collect(stdout, chunk, true));
    child.stderr.on('data', chunk => collect(stderr, chunk, false));
    child.on('error', error => {
      if (terminalError) return;
      clearTimeout(timeoutTimer);
      terminalError = spawnFailure(error);
      settleAfterGroupExit(reject, terminalError);
    });
    child.on('close', exitCode => {
      closed = true;
      clearTimeout(timeoutTimer);
      if (terminalError) {
        if (!escalationTimer) settleAfterGroupExit(reject, terminalError);
        return;
      }
      // Helpers the CLI left behind belong to this call's group.
      killGroup('SIGKILL');
      settleAfterGroupExit(resolve, {
        exitCode: Number.isInteger(exitCode) ? exitCode : 1,
        stdout: Buffer.concat(stdout).toString('utf8'),
        stderr: Buffer.concat(stderr).toString('utf8')
      });
    });
    child.stdin.on('error', () => { /* early child exit is classified from close/output */ });
    child.stdin.end(String(stdin));
  });
}

function spawnFailure(error) {
  if (error?.code === 'E2BIG') {
    return providerError('Codex instructions exceed the command-line size limit.', { code: 'ARGUMENT_TOO_LARGE' });
  }
  return providerError('Codex is not installed or executable.', { code: 'EXECUTABLE_UNAVAILABLE' });
}

export function parseCodexVersion(stdout, exitCode = 0) {
  if (exitCode !== 0 || typeof stdout !== 'string') return '';
  const match = stdout.trim().match(/^codex-cli ([0-9]+(?:\.[0-9]+){1,3}(?:-[0-9A-Za-z.]+)?)$/);
  return match ? match[1] : '';
}

/** `codex login status` writes its one-line answer to stderr (C1). */
// hst-30: the other sign-ins `codex login status` reports (cli/src/login.rs
// at rust-v0.165.0 and 0.174.0), each refused: only a ChatGPT sign-in is a
// subscription.
const OTHER_SIGN_INS = [
  ['Logged in using personal access token', 'personal-access-token'],
  ['Logged in using access token', 'access-token'],
  ['Logged in using workload identity', 'other'],
  ['Logged in using Amazon Bedrock API key', 'other'],
  ['Logged in using Amazon Bedrock AWS access keys', 'other']
];

export function parseCodexLoginStatus({ stdout = '', stderr = '', exitCode = 1 } = {}) {
  const lines = `${stdout}\n${stderr}`.split('\n').map(line => line.trim());
  if (exitCode === 0 && lines.includes('Logged in using ChatGPT')) return { signedIn: true, authMethod: 'chatgpt' };
  if (lines.some(line => line.startsWith('API key configured'))) return { signedIn: false, authMethod: 'api-key' };
  for (const [line, authMethod] of OTHER_SIGN_INS) {
    if (exitCode === 0 && lines.includes(line)) return { signedIn: false, authMethod };
  }
  if (lines.includes('Not logged in')) return { signedIn: false, authMethod: 'none' };
  return { signedIn: false, authMethod: 'unknown' };
}

const REFUSED_SIGN_INS = {
  'api-key': 'an API key',
  'personal-access-token': 'a personal access token',
  'access-token': 'an access token (agent identity)',
  other: 'a sign-in other than ChatGPT'
};

const TRANSIENT_FAILURES = [
  {
    code: 'USAGE_LIMIT',
    status: 429,
    label: 'usage limit',
    pattern: /hit your usage limit|out of credits|hit your spend cap|^Quota exceeded/i
  },
  {
    code: 'RATE_LIMIT',
    status: 429,
    label: 'rate limit',
    pattern: /^exceeded retry limit, last status: 429|^rate limit exceeded/i
  },
  {
    code: 'SERVER_ERROR',
    status: 503,
    label: 'server error',
    pattern: new RegExp([
      '^We’re currently experiencing high demand',
      '^Selected model is at capacity',
      '^Policy-restricted capacity is unavailable',
      '^exceeded retry limit, last status: (408|5\\d\\d)',
      '^unexpected status (408|5\\d\\d)',
      '^stream disconnected before completion: (?!Incomplete response returned, reason: content_filter)',
      '^Connection failed:',
      '^request timed out$'
    ].join('|'))
  }
];

/** Classifies a `turn.failed` message from the recorded texts; the message itself never leaves here. */
export function classifyCodexFailure(message) {
  const text = typeof message === 'string' ? message.trim() : '';
  for (const failure of TRANSIENT_FAILURES) {
    if (failure.pattern.test(text)) {
      return providerError(`Codex request failed (${failure.label}).`, {
        status: failure.status,
        transient: true,
        code: failure.code
      });
    }
  }
  return providerError('Codex request failed.', { code: 'GENERATION_FAILED' });
}

/**
 * Success needs `turn.completed` and exit status 0; the reply is the last
 * `agent_message` before it (an earlier one may be a preamble). `error`
 * events are reconnect notices, not the end of a turn (C1).
 */
export function parseCodexGeneration(stdout, exitCode = 0) {
  let reply = null;
  let completed = false;
  let failedMessage = null;
  for (const line of String(stdout ?? '').split('\n')) {
    if (!line.trim()) continue;
    let event;
    try {
      event = JSON.parse(line);
    } catch (error) {
      continue;
    }
    if (!event || typeof event !== 'object') continue;
    if (completed || failedMessage !== null) break;
    if (event.type === 'item.completed' && event.item?.type === 'agent_message'
      && typeof event.item.text === 'string') {
      reply = event.item.text;
    } else if (event.type === 'turn.completed') {
      completed = true;
    } else if (event.type === 'turn.failed') {
      failedMessage = typeof event.error?.message === 'string' ? event.error.message : '';
    }
  }
  if (failedMessage !== null) throw classifyCodexFailure(failedMessage);
  if (exitCode !== 0) throw providerError('Codex request failed.', { code: 'GENERATION_FAILED' });
  if (!completed || reply === null) {
    throw providerError('Codex returned an invalid response.', { code: 'INVALID_RESPONSE' });
  }
  return reply;
}

function collectToolNames(value, names) {
  if (Array.isArray(value)) {
    for (const item of value) collectToolNames(item, names);
    return;
  }
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (key === 'tools' && Array.isArray(child) && child.length > 0) {
      for (const tool of child) {
        const name = tool && typeof tool === 'object' ? (tool.name || tool.type || 'tool') : 'tool';
        names.push(String(name).slice(0, 80));
      }
    }
    collectToolNames(child, names);
  }
}

/**
 * Reads the model-visible tools from the request bodies the CLI sent (C2):
 * top-level `tools` and `additional_tools` input items, read conservatively —
 * any non-empty `tools` array anywhere, or any input item that is not a
 * message, counts as a tool.
 */
export function inspectCodexToolRequests(bodies) {
  if (!Array.isArray(bodies) || bodies.length === 0) {
    return { conclusive: false, passed: false, model: '', tools: [] };
  }
  const tools = [];
  const models = new Set();
  for (const body of bodies) {
    if (!body || typeof body !== 'object' || Array.isArray(body) || typeof body.model !== 'string'
      || !Array.isArray(body.input)) {
      return { conclusive: false, passed: false, model: '', tools: [] };
    }
    models.add(body.model);
    for (const item of body.input) {
      if (!item || typeof item !== 'object' || item.type !== 'message') {
        tools.push(`input:${String(item?.type || 'unknown').slice(0, 80)}`);
      }
    }
    collectToolNames(body, tools);
  }
  if (models.size !== 1) return { conclusive: false, passed: false, model: '', tools };
  const [model] = models;
  return { conclusive: true, passed: tools.length === 0, model, tools: [...new Set(tools)] };
}

function sseCompletion() {
  const id = 'resp_tool_check';
  const message = {
    type: 'message',
    id: 'msg_tool_check',
    role: 'assistant',
    status: 'completed',
    content: [{ type: 'output_text', text: 'ok', annotations: [] }]
  };
  const events = [
    { type: 'response.created', response: { id } },
    { type: 'response.output_item.added', output_index: 0, item: { ...message, content: [] } },
    { type: 'response.output_item.done', output_index: 0, item: message },
    {
      type: 'response.completed',
      response: {
        id,
        object: 'response',
        status: 'completed',
        usage: {
          input_tokens: 0,
          input_tokens_details: { cached_tokens: 0 },
          output_tokens: 0,
          output_tokens_details: { reasoning_tokens: 0 },
          total_tokens: 0
        }
      }
    }
  ];
  return events.map(event => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join('');
}

/**
 * A loopback Responses-API endpoint that records what the CLI would send a
 * model: each body, and each request's header names (never values; the
 * bearer token the check's OpenAI authentication sends is discarded).
 */
export async function startToolCheckEndpoint() {
  const bodies = [];
  const headerNames = [];
  const server = http.createServer((req, res) => {
    const chunks = [];
    let bytes = 0;
    let tooLarge = false;
    req.on('data', chunk => {
      bytes += chunk.length;
      if (bytes > MAX_CHECK_REQUEST_BYTES) {
        tooLarge = true;
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const route = String(req.url || '').split('?')[0];
      if (req.method === 'POST' && route === '/v1/responses') {
        let body = null;
        if (!tooLarge) {
          try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (error) { body = null; }
        }
        bodies.push(body);
        headerNames.push(Object.keys(req.headers).map(name => name.toLowerCase()));
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
        res.end(sseCompletion());
        return;
      }
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end('{"error":{"message":"not found"}}');
    });
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return {
    baseUrl: `http://127.0.0.1:${server.address().port}/v1`,
    bodies,
    headerNames,
    close: () => new Promise(resolve => {
      server.closeAllConnections?.();
      server.close(() => resolve());
    })
  };
}

// The check's provider keeps the production provider's tool eligibility
// (hst-6): OpenAI authentication (the account's own sign-in, so the endpoint
// receives its bearer token and discards it) and standalone web search.
function toolCheckProviderArgs(baseUrl) {
  return [
    '-c', `model_provider=${encodeTomlString(CHECK_PROVIDER)}`,
    '-c', `model_providers.${CHECK_PROVIDER}.name=${encodeTomlString(CHECK_PROVIDER)}`,
    '-c', `model_providers.${CHECK_PROVIDER}.base_url=${encodeTomlString(baseUrl)}`,
    '-c', `model_providers.${CHECK_PROVIDER}.wire_api="responses"`,
    '-c', `model_providers.${CHECK_PROVIDER}.requires_openai_auth=true`,
    '-c', `model_providers.${CHECK_PROVIDER}.supports_standalone_web_search=true`
  ];
}

// H5's stored results: per process, keyed by the configuration hash and the
// requested model. A restart, a changed CLI version, executable, environment,
// argv or catalog, or another model, needs a new passing check.
const catalogs = new Map();
const toolChecks = new Map();
const pendingChecks = new Map();

export function resetCodexToolChecks() {
  catalogs.clear();
  toolChecks.clear();
  pendingChecks.clear();
}

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function installationKey(executable, childEnv, version) {
  return JSON.stringify({ executable, env: childEnv, version });
}

export function codexConfigurationHash({ executable, childEnv, version, catalogJson }) {
  return sha256(JSON.stringify({
    executable,
    env: childEnv,
    version,
    argv: codexGenerationArgs({
      cwd: '<tmp>',
      catalogPath: `<tmp>/${CATALOG_FILE}`,
      model: '<model>',
      systemInstruction: '<instruction>'
    }),
    catalog: sha256(catalogJson)
  }));
}

async function loadCatalog({ executable, childEnv, version, run }) {
  const key = installationKey(executable, childEnv, version);
  if (catalogs.has(key)) return catalogs.get(key);
  const result = await run(['debug', 'models', ...CODEX_CONFIG_SWITCHES, ...CODEX_CATALOG_PINS]);
  if (result.exitCode !== 0) {
    throw providerError('Codex model catalog could not be read.', { code: 'CATALOG_INVALID' });
  }
  const catalogJson = rewriteCodexModelCatalog(result.stdout);
  const loaded = {
    catalogJson,
    configHash: codexConfigurationHash({ executable, childEnv, version, catalogJson })
  };
  catalogs.set(key, loaded);
  return loaded;
}

async function runToolCheck({ catalogJson, model, run, workspace, skillFiles }) {
  const endpoint = await startToolCheckEndpoint();
  try {
    const catalogPath = path.join(workspace, CATALOG_FILE);
    await writeFile(catalogPath, catalogJson, { mode: 0o600 });
    const args = [
      ...codexExecArgs({ cwd: workspace, catalogPath, model, skillFiles }),
      '-c', `developer_instructions=${encodeTomlString(CHECK_INSTRUCTION)}`,
      ...toolCheckProviderArgs(endpoint.baseUrl),
      '-'
    ];
    const result = await run(args, CHECK_PROMPT, workspace);
    const inspection = inspectCodexToolRequests(endpoint.bodies);
    if (result.exitCode !== 0 || !inspection.conclusive) {
      throw providerError('Codex tool check could not read the model request.', { code: 'TOOL_CHECK_INCONCLUSIVE' });
    }
    // hst-10: subscription authentication in the generation context. A
    // ChatGPT sign-in sends chatgpt-account-id with its bearer token; an API
    // key sends the token alone (recorded on 0.174.0).
    if (!endpoint.headerNames.every(names => names.includes('authorization') && names.includes('chatgpt-account-id'))) {
      throw providerError('Codex is not signed in through a ChatGPT subscription.', { code: 'SUBSCRIPTION_AUTH_REQUIRED' });
    }
    return inspection;
  } finally {
    await endpoint.close();
  }
}

/**
 * H5's gate: the provider is available for a model only after a check of the
 * exact CLI version, model and configuration has read an empty tool list from
 * the request the CLI builds. A failed check is stored too (it would fail
 * again for the same inputs); a check that could not finish is not.
 */
/**
 * The effective configuration a stored check cannot see in its argv: the
 * system layer's files by content, and any managed cloud bundle cached in the
 * Codex home by name and content. `null` when a system file cannot be read
 * (which the policy guard refuses anyway). A cloud bundle does not null it
 * (hst-27): its presence only stops checks being stored
 * (hasManagedCloudBundle), so a local change during a call is still seen.
 */
export async function codexConfigFingerprint(childEnv, systemConfigFiles = SYSTEM_CONFIG_FILES, skillFiles = []) {
  const hash = createHash('sha256');
  // The skills turned off by path are part of the argv the check ran.
  hash.update(`skills\u0000${[...skillFiles].sort().join('\u0000')}\u0000`);
  for (const file of systemConfigFiles) {
    try {
      hash.update(`${file}\u0000${sha256(await readFile(file))}\u0000`);
    } catch (error) {
      if (error?.code !== 'ENOENT' && error?.code !== 'ENOTDIR') return null;
      hash.update(`${file}\u0000absent\u0000`);
    }
  }
  for (const file of await managedCloudBundleFiles(childEnv)) {
    let bytes;
    try {
      bytes = await readFile(file);
    } catch (error) {
      hash.update(`${file}\u0000unreadable\u0000`);
      continue;
    }
    hash.update(`${file}\u0000${cloudBundleDigest(bytes)}\u0000`);
  }
  return hash.digest('hex');
}

// hst-34 (Codex's P3): the CLI renews its signed cache with a new cached_at,
// expires_at and signature even when the policy is unchanged (0.165.0
// cloud-config/src/cache.rs). For a cache of the shape the CLI accepts, the
// policy and the account it belongs to decide. hst-42 (Codex's T6): anything
// else, including a missing signature or an invalid time, which the CLI
// rejects, is compared byte for byte.
function cloudBundleDigest(bytes) {
  let file;
  try {
    file = JSON.parse(bytes.toString('utf8'));
  } catch (error) {
    return `malformed:${sha256(bytes)}`;
  }
  if (!isCloudCacheShape(file)) return `malformed:${sha256(bytes)}`;
  const { cached_at: _cachedAt, expires_at: _expiresAt, ...policy } = file.signed_payload;
  return `policy:${sha256(Buffer.from(canonicalJson(policy)))}`;
}

const isObject = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isTime = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(value)
  && !Number.isNaN(Date.parse(value));
const isFragments = value => Array.isArray(value)
  && value.every(fragment => isObject(fragment) && ['id', 'name', 'contents'].every(key => typeof fragment[key] === 'string'));

// The fields 0.165.0's CloudConfigBundleCacheFile requires, with their types.
function isCloudCacheShape(file) {
  const payload = file?.signed_payload;
  return isObject(file) && typeof file.signature === 'string' && isObject(payload)
    && Number.isInteger(payload.version) && payload.version >= 0
    && isTime(payload.cached_at) && isTime(payload.expires_at)
    && ['chatgpt_user_id', 'account_id'].every(key => payload[key] === null || payload[key] === undefined || typeof payload[key] === 'string')
    && isObject(payload.bundle)
    && isObject(payload.bundle.config_toml) && isFragments(payload.bundle.config_toml.enterprise_managed)
    && isObject(payload.bundle.requirements_toml) && isFragments(payload.bundle.requirements_toml.enterprise_managed);
}

function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

async function managedCloudBundleFiles(childEnv) {
  const codexHome = codexHomeDir(childEnv);
  if (!codexHome) return [];
  try {
    return (await readdir(codexHome)).filter(name => MANAGED_CLOUD_CONFIG.test(name)).sort()
      .map(name => path.join(codexHome, name));
  } catch (error) {
    // A missing Codex home holds no cloud bundle.
    return [];
  }
}

/**
 * hst-7: an enterprise-managed cloud bundle is refreshed from the server when
 * the CLI starts, so no local fingerprint can vouch for it: while one is
 * cached, every call checks afresh and nothing is stored.
 */
async function hasManagedCloudBundle(childEnv) {
  return (await managedCloudBundleFiles(childEnv)).length > 0;
}

function configChanged() {
  return providerError("Codex's configuration changed during the call.", {
    status: 503,
    transient: true,
    code: 'CONFIG_CHANGED'
  });
}

function tomlKeyPattern(key) {
  return new RegExp(`(^|[\\s.\\[{,])${key}(\\s*[=.\\]])`, 'm');
}

/**
 * The system layer's settings that would take a turn out of the provider's
 * pins, by key name only (values are never reported). A file that cannot be
 * read counts as a conflict: what it sets cannot be known.
 */
export async function codexSystemPolicyConflicts(systemConfigFiles = SYSTEM_CONFIG_FILES) {
  const conflicts = [];
  for (const file of systemConfigFiles) {
    let text;
    try {
      text = await readFile(file, 'utf8');
    } catch (error) {
      if (error?.code === 'ENOENT' || error?.code === 'ENOTDIR') continue;
      conflicts.push(`${path.basename(file)} (unreadable)`);
      continue;
    }
    const kind = path.basename(file) === 'config.toml' ? 'config' : 'requirements';
    const uncommented = text.split('\n').map(line => line.replace(/^\s*#.*$/, '')).join('\n');
    for (const key of SYSTEM_POLICY_KEYS[kind]) {
      if (tomlKeyPattern(key).test(uncommented)) conflicts.push(`${path.basename(file)}: ${key}`);
    }
    if (kind === 'config' && tomlKeyPattern('forced_login_method').test(uncommented)) {
      // Matching the provider's own pin is no conflict; any other value is.
      const values = [...uncommented.matchAll(/(^|[\s.\[{,])forced_login_method\s*=\s*["']?([A-Za-z]*)/gm)].map(match => match[2]);
      if (values.length === 0 || values.some(value => value !== 'chatgpt')) {
        conflicts.push(`${path.basename(file)}: forced_login_method`);
      }
    }
  }
  return conflicts;
}

async function requireNoSystemPolicyConflict(systemConfigFiles) {
  const conflicts = await codexSystemPolicyConflicts(systemConfigFiles);
  if (conflicts.length > 0) {
    throw providerError(`Codex is unavailable: the system's Codex configuration sets ${conflicts.join(', ')}, which the provider cannot pin.`, {
      code: 'SYSTEM_POLICY_CONFLICT'
    });
  }
}

export async function ensureCodexToolCheck({
  executable, childEnv, version, model, run, makeWorkspace, systemConfigFiles = SYSTEM_CONFIG_FILES, skillFiles = []
}) {
  const { catalogJson, configHash } = await loadCatalog({ executable, childEnv, version, run });
  const fingerprint = await codexConfigFingerprint(childEnv, systemConfigFiles, skillFiles);
  // hst-28, hst-32: the system policy is checked on the bytes this check is
  // keyed to, after a cold catalog fetch, not before it: unchanged on both
  // sides of the guard, or the call ends as a configuration change.
  await requireNoSystemPolicyConflict(systemConfigFiles);
  if (await codexConfigFingerprint(childEnv, systemConfigFiles, skillFiles) !== fingerprint) throw configChanged();
  const storable = fingerprint !== null && !(await hasManagedCloudBundle(childEnv));
  const requested = selectedModel(model) || 'default';
  const key = `${configHash}\u0000${fingerprint ?? 'unfingerprinted'}\u0000${requested}`;
  if (storable && toolChecks.has(key)) return { ...toolChecks.get(key), catalogJson };
  if (!storable || !pendingChecks.has(key)) {
    const check = (async () => {
      const workspace = await makeWorkspace();
      try {
        const inspection = await runToolCheck({ catalogJson, model, run, workspace, skillFiles });
        // hst-7: a change while the probe ran leaves its result unknown.
        if (fingerprint !== null && await codexConfigFingerprint(childEnv, systemConfigFiles, skillFiles) !== fingerprint) {
          throw configChanged();
        }
        const stored = {
          installation: installationKey(executable, childEnv, version),
          version,
          configHash,
          fingerprint,
          requestedModel: requested,
          model: inspection.model,
          passed: inspection.passed,
          tools: inspection.tools,
          checkedAt: new Date().toISOString()
        };
        if (storable) toolChecks.set(key, stored);
        return stored;
      } finally {
        await rm(workspace, { recursive: true, force: true }).catch(() => {});
      }
    })();
    if (!storable) return { ...(await check), catalogJson };
    pendingChecks.set(key, check.finally(() => pendingChecks.delete(key)));
  }
  return { ...(await pendingChecks.get(key)), catalogJson };
}

/** The stored checks for one installation, for the admin status row. */
export function listCodexToolChecks({ executable, childEnv, version, fingerprint }) {
  const installation = installationKey(executable, childEnv, version);
  return [...toolChecks.values()]
    .filter(check => check.installation === installation)
    .filter(check => fingerprint === undefined || check.fingerprint === fingerprint)
    .map(check => ({
      requestedModel: check.requestedModel,
      model: check.model,
      passed: check.passed,
      version: check.version,
      checkedAt: check.checkedAt
    }));
}

/** The Codex home the CLI uses: CODEX_HOME, else $HOME/.codex. */
export function codexHomeDir(childEnv) {
  if (typeof childEnv?.CODEX_HOME === 'string' && childEnv.CODEX_HOME !== '') return childEnv.CODEX_HOME;
  if (typeof childEnv?.HOME === 'string' && childEnv.HOME !== '') return path.join(childEnv.HOME, '.codex');
  return '';
}

async function isFile(file) {
  try {
    return (await stat(file)).isFile();
  } catch (error) {
    return false;
  }
}

// Lists SKILL.md files under a skills folder from directory listings alone;
// no file is opened. It walks as the CLI's own walk does (exec-server
// local_file_system.rs at 0.165.0 and 0.174.0): breadth-first, each folder's
// names sorted by their UTF-8 bytes (hst-40), folders read to depth 6, each
// folder read once by its resolved path (hst-36), hidden folders never
// entered (hst-18). Like the CLI it leaves out broken or inaccessible links
// before counting (hst-40), and it does not count hidden entries, which the
// CLI does. So over the same stretch of that walk it counts no more entries
// than the CLI, and its allowance (50,000) is larger than the CLI's (20,000):
// as far as that source shows, if it stops first, the CLI has stopped earlier
// still. Untested edges: file names that are not valid UTF-8, and file
// systems that report no entry types. The CLI's cap of 2,000 folders is not
// mirrored: folders past it are read after all the CLI's, so they cannot hide
// one. `truncated` says the allowance ran out (hst-23), reported
// conservatively.
async function collectSkillFiles(root, skipTopLevel = new Set()) {
  const found = [];
  let entriesSeen = 0;
  const visited = new Set();
  try {
    visited.add(await realpath(root));
  } catch (error) {
    return { found, truncated: false };
  }
  const queue = [[root, 0]];
  for (let next = 0; next < queue.length; next += 1) {
    const [dir, depth] = queue[next];
    let entries;
    try {
      entries = (await readdir(dir, { withFileTypes: true }))
        .sort((a, b) => Buffer.compare(Buffer.from(a.name, 'utf8'), Buffer.from(b.name, 'utf8')));
    } catch (error) {
      continue;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      let isDirectory = entry.isDirectory();
      let isRegular = entry.isFile();
      if (entry.isSymbolicLink()) {
        try {
          const target = await stat(full);
          isDirectory = target.isDirectory();
          isRegular = target.isFile();
        } catch (error) {
          continue;
        }
      }
      entriesSeen += 1;
      if (entriesSeen > SKILL_SCAN_ENTRIES) return { found, truncated: true };
      if (depth === 0 && skipTopLevel.has(entry.name)) continue;
      if (isRegular && entry.name === 'SKILL.md') found.push(full);
      else if (isDirectory && depth < SKILL_SCAN_DEPTH) {
        let identity;
        try {
          identity = await realpath(full);
        } catch (error) {
          continue;
        }
        if (visited.has(identity)) continue;
        visited.add(identity);
        queue.push([full, depth + 1]);
      }
    }
  }
  return { found, truncated: false };
}

const ADMIN_SKILLS_ROOT = process.platform === 'win32'
  ? path.join(process.env.ProgramData || 'C:\\ProgramData', 'OpenAI', 'Codex', 'skills')
  : '/etc/codex/skills';

/**
 * The host's SKILL.md files the CLI can load: the Codex home's skills (its
 * bundled `.system` set is turned off by skills.bundled.enabled=false), the
 * account's ~/.agents/skills and the system layer's admin skills (host_roots.rs
 * at rust-v0.174.0 and 0.165.0). Project roots lie under the fresh temporary
 * working folder. Returns how many skills were found and every path (listed and
 * resolved) to turn off.
 */
export async function listCodexSkillFiles(childEnv, adminSkillsRoot = ADMIN_SKILLS_ROOT) {
  const codexHome = codexHomeDir(childEnv);
  const home = typeof childEnv?.HOME === 'string' ? childEnv.HOME : '';
  const scans = [
    codexHome ? await collectSkillFiles(path.join(codexHome, 'skills'), new Set(['.system'])) : null,
    home ? await collectSkillFiles(path.join(home, '.agents', 'skills')) : null,
    adminSkillsRoot ? await collectSkillFiles(adminSkillsRoot) : null
  ].filter(Boolean);
  const listed = scans.flatMap(scan => scan.found);
  // A root whose scan stopped early counts as one more skill that may not be
  // kept out (hst-23): its rest is unknown.
  const truncated = scans.filter(scan => scan.truncated).length;
  const entries = [];
  for (const file of [...listed].sort()) {
    const paths = [file];
    try {
      const resolved = await realpath(file);
      if (resolved !== file) paths.push(resolved);
    } catch (error) {
      // Listed a moment ago; the listed path stays.
    }
    entries.push({ paths });
  }
  return { count: listed.length + truncated, paths: [...new Set(entries.flatMap(entry => entry.paths))].sort(), entries, truncated };
}

/**
 * hst-4: what of the account's own setup reaches every game turn although
 * --ignore-user-config is passed (recorded with stub runs): the Codex home's
 * AGENTS.override.md, else its AGENTS.md. The host's installed skills are
 * counted too; since hst-9 they are turned off for game turns. Existence only:
 * no file is read. Shown, never a reason to refuse a turn.
 */
const NO_SKILLS = Object.freeze({ count: 0, paths: [], entries: [], truncated: 0 });

export async function inspectCodexAccountFiles(childEnv, adminSkillsRoot = ADMIN_SKILLS_ROOT, listing = null) {
  const codexHome = codexHomeDir(childEnv);
  return {
    agentsMd: codexHome ? await isFile(path.join(codexHome, 'AGENTS.md')) : false,
    agentsOverrideMd: codexHome ? await isFile(path.join(codexHome, 'AGENTS.override.md')) : false,
    ...(await (async () => {
      const skills = listing ?? await listCodexSkillFiles(childEnv, adminSkillsRoot);
      const fitted = fitCodexSkills(skills);
      return { skills: skills.count, skillsNotKeptOut: fitted.omitted, skillsScanIncomplete: fitted.incomplete };
    })())
  };
}

/**
 * hst-8: the native CLI loads `<Codex home>/.env` into its own environment at
 * start-up, past the provider's filter (every name not starting with CODEX_,
 * OPENAI_API_KEY and OPENAI_BASE_URL included; arg0 at rust-v0.174.0 and
 * 0.165.0). Presence alone decides, so the file is never opened.
 */
export async function codexHomeHasDotenv(childEnv) {
  const codexHome = codexHomeDir(childEnv);
  return codexHome ? isFile(path.join(codexHome, '.env')) : false;
}

async function requireNoDotenv(childEnv) {
  if (await codexHomeHasDotenv(childEnv)) {
    throw providerError('Codex is unavailable: its home holds a .env file, which the CLI would load into its environment.', {
      code: 'CODEX_HOME_DOTENV'
    });
  }
}

/** What of the account's setup reaches the model: "the account's AGENTS.md", or ''. */
export function describeCodexAccountFiles(files) {
  if (files?.agentsOverrideMd) {
    return `the account's ${files.agentsMd ? 'AGENTS.override.md (used in place of its AGENTS.md)' : 'AGENTS.override.md'}`;
  }
  return files?.agentsMd ? "the account's AGENTS.md" : '';
}

// Every native process loads <Codex home>/.env when it starts (hst-8), so the
// check guards each spawn: before it, and after it exits, when the output of a
// child that may have loaded one is discarded.
function makeRunner({ runner, executable, childEnv, cwd, deadline }) {
  return async (args, stdin = '', workingDirectory = cwd) => {
    await requireNoDotenv(childEnv);
    const result = await runner({
      executable,
      args,
      stdin,
      env: childEnv,
      cwd: workingDirectory,
      shell: false,
      timeoutMs: Math.max(1, deadline - Date.now()),
      maxOutputBytes: MAX_OUTPUT_BYTES
    });
    await requireNoDotenv(childEnv);
    return boundedRunnerResult(result);
  };
}

async function requireVersion(run) {
  const result = await run(['--version']);
  const version = parseCodexVersion(result.stdout, result.exitCode);
  if (!version) throw providerError('Codex is not installed or executable.', { code: 'EXECUTABLE_UNAVAILABLE' });
  return version;
}

async function requireChatGptSignIn(run) {
  const status = parseCodexLoginStatus(await run(['login', 'status', ...CODEX_CONFIG_SWITCHES]));
  if (status.authMethod === 'unknown') {
    // None of the recorded answers: the CLI refused the run's configuration
    // (for example "Error: Unknown feature flag: ..."), not the sign-in.
    throw providerError("Codex rejected the provider's configuration.", { code: 'CONFIG_REJECTED' });
  }
  if (!status.signedIn) {
    const used = REFUSED_SIGN_INS[status.authMethod];
    throw providerError(used
      ? `Codex is signed in with ${used}; game turns need a ChatGPT subscription sign-in.`
      : 'Codex is not signed in through a ChatGPT subscription.', {
      code: 'SUBSCRIPTION_AUTH_REQUIRED'
    });
  }
}

/**
 * hst-13: the one preflight shared by every game turn and by the host check
 * (codexPreflight): the system-policy guard, then, through a runner that
 * checks for a .env before and after every spawn, the CLI version, a required
 * ChatGPT sign-in, the fitted host-skill configuration and the tool check for
 * a model, run with that same configuration.
 */
async function openCodexSession({ env, runner, logger, systemConfigFiles, adminSkillsRoot }) {
  const executable = resolveCodexExecutable(env);
  const childEnv = codexChildEnv(env);
  const deadline = Date.now() + codexTimeoutMs(env);
  await requireNoSystemPolicyConflict(systemConfigFiles);
  const cwd = await mkdtemp(path.join(os.tmpdir(), 'aetheria-codex-'));
  const close = async () => {
    try {
      await rm(cwd, { recursive: true, force: true });
    } catch (error) {
      throw providerError('Codex temporary workspace cleanup failed.', { code: 'WORKSPACE_CLEANUP_FAILED' });
    }
  };
  try {
    const run = makeRunner({ runner, executable, childEnv, cwd, deadline });
    const version = await requireVersion(run);
    await requireChatGptSignIn(run);
    const skills = fitCodexSkills(await listCodexSkillFiles(childEnv, adminSkillsRoot));
    const overBudget = skills.omitted - skills.incomplete;
    if (overBudget > 0) {
      logger.warn(`[Codex] ${overBudget} installed skill${overBudget === 1 ? '' : 's'} could not be turned off for this call `
        + '(too many for one command-line argument); a player naming one would bring its text into the turn.');
    }
    if (skills.incomplete > 0) {
      logger.warn(`[Codex] ${skills.incomplete} skills folder${skills.incomplete === 1 ? ' was' : 's were'} too large to scan in full `
        + 'for this call; a skill in the unscanned part may not be turned off.');
    }
    // hst-28 (Codex's N3): every tool check, the second one after a
    // configuration change included, checks the system policy first
    // (ensureCodexToolCheck), so a changed policy is refused before any probe
    // or generation runs under it.
    const check = async model => {
      // hst-38 (Codex's T2): also before the catalog request, which a cold
      // check sends with the account's credential; ensureCodexToolCheck
      // checks again after it, on the bytes the probe is keyed to (hst-32).
      await requireNoSystemPolicyConflict(systemConfigFiles);
      return ensureCodexToolCheck({
        executable,
        childEnv,
        version,
        model,
        run,
        makeWorkspace: () => mkdtemp(path.join(os.tmpdir(), 'aetheria-codex-check-')),
        systemConfigFiles,
        skillFiles: skills.paths
      });
    };
    const fingerprint = () => codexConfigFingerprint(childEnv, systemConfigFiles, skills.paths);
    // hst-29, hst-35: called after the last tool check of a call or host
    // check. A skill installed while a check ran is not among the exclusions
    // that check covered, so a changed listing ends it as a configuration
    // change (AIClient retries once; the retry's session turns the skill off).
    const requireSameSkills = async () => {
      const current = fitCodexSkills(await listCodexSkillFiles(childEnv, adminSkillsRoot));
      if (current.omitted !== skills.omitted || current.paths.join('\u0000') !== skills.paths.join('\u0000')) throw configChanged();
    };
    return { childEnv, cwd, run, version, skills, check, fingerprint, requireSameSkills, close };
  } catch (error) {
    await close();
    throw error;
  }
}

/**
 * Invoke the signed-in Codex CLI as one AIClient transport. Tests inject
 * runner; production uses the process-group runner above.
 */
export async function callCodex({
  systemInstruction,
  prompt,
  model,
  env = process.env,
  runner = runCodexProcess,
  logger = console,
  systemConfigFiles = SYSTEM_CONFIG_FILES,
  adminSkillsRoot = ADMIN_SKILLS_ROOT
}) {
  const session = await openCodexSession({ env, runner, logger, systemConfigFiles, adminSkillsRoot });
  const { childEnv, cwd, run, skills, fingerprint } = session;
  try {
    let check = await session.check(model);
    const catalogPath = path.join(cwd, CATALOG_FILE);
    await writeFile(catalogPath, check.catalogJson, { mode: 0o600 });
    // The notice names instruction files only, so it needs no skill scan.
    const accountFiles = describeCodexAccountFiles(await inspectCodexAccountFiles(childEnv, adminSkillsRoot, NO_SKILLS));
    if (accountFiles) logger.warn(`[Codex] This call also sends the model ${accountFiles}.`);
    // hst-7: the generation must start on the configuration that was checked.
    // Fingerprint again just before the spawn (checking again once if it
    // moved), and after the run, discarding a reply made while it changed.
    let before = await fingerprint();
    if (before !== check.fingerprint) {
      check = await session.check(model);
      before = await fingerprint();
      if (before !== check.fingerprint) throw configChanged();
    }
    // After the last probe of this call, the second one included (hst-35).
    await session.requireSameSkills();
    // hst-37 (Codex's T1): that scan takes time, so the policy the generation
    // starts under is fingerprinted again after it.
    if (await fingerprint() !== before) throw configChanged();
    if (!check.passed) {
      throw providerError('Codex is unavailable: its tool check found tools offered to the model.', {
        code: 'TOOL_CHECK_FAILED'
      });
    }
    const generated = await run(codexGenerationArgs({
      cwd,
      catalogPath,
      model: check.model,
      systemInstruction,
      skillFiles: skills.paths
    }), String(prompt ?? ''));
    if (await fingerprint() !== before) throw configChanged();
    // hst-10: the run itself enforces the pinned ChatGPT login policy, on a
    // stored check too; its refusal (stderr, no events) is a sign-in error.
    if (generated.exitCode !== 0 && !generated.stdout.trim() && /login is required/i.test(generated.stderr)) {
      throw providerError('Codex is not signed in through a ChatGPT subscription.', { code: 'SUBSCRIPTION_AUTH_REQUIRED' });
    }
    return parseCodexGeneration(generated.stdout, generated.exitCode);
  } finally {
    await session.close();
  }
}

/**
 * hst-13: the host check (the plan's phase-2 step). For each model, the
 * session a game turn opens, then that model's tool check, never a generation.
 * hst-19: a fresh session per model, as each game turn opens its own, so each
 * model gets a turn's whole deadline and its own sign-in and policy checks
 * instead of what an earlier model left of one shared deadline. `ok` is true
 * only when every guard passed and every model's check passed; a refusal is
 * reported as the error a turn would get.
 */
export async function codexPreflight({
  models = ['default'],
  env = process.env,
  runner = runCodexProcess,
  logger = console,
  systemConfigFiles = SYSTEM_CONFIG_FILES,
  adminSkillsRoot = ADMIN_SKILLS_ROOT
} = {}) {
  const toolChecks = [];
  let report = null;
  for (const model of models) {
    let session;
    try {
      session = await openCodexSession({ env, runner, logger, systemConfigFiles, adminSkillsRoot });
    } catch (error) {
      return { ok: false, error: error?.code || 'PREFLIGHT_FAILED', message: error?.message || '', toolChecks };
    }
    try {
      try {
        const hadCloudBundle = await hasManagedCloudBundle(session.childEnv);
        let check;
        try {
          check = await session.check(model);
        } catch (error) {
          // hst-41 (Codex's T5): on an account with cloud policy, the first
          // probe can publish the bundle cache, which changes the
          // fingerprint. One fresh check under the published bundle, with
          // every guard and the tool check run again; any other change, or
          // a second one, still fails.
          if (error?.code !== 'CONFIG_CHANGED' || hadCloudBundle || !(await hasManagedCloudBundle(session.childEnv))) throw error;
          check = await session.check(model);
        }
        // hst-35: as a game call does after its last probe.
        await session.requireSameSkills();
        toolChecks.push({ requestedModel: selectedModel(model) || 'default', model: check.model, passed: check.passed, tools: check.tools });
      } catch (error) {
        toolChecks.push({ requestedModel: selectedModel(model) || 'default', passed: false, error: error?.code || 'TOOL_CHECK_FAILED' });
      }
      report = {
        version: session.version,
        signedIn: true,
        skillsNotKeptOut: session.skills.omitted,
        accountFiles: await inspectCodexAccountFiles(session.childEnv, adminSkillsRoot)
      };
    } finally {
      await session.close();
    }
  }
  return {
    ok: toolChecks.length > 0 && toolChecks.every(check => check.passed),
    ...(report ?? {}),
    toolChecks
  };
}

/** Safe, generation-free install/sign-in status for the admin status row. */
export async function getCodexStatus({
  env = process.env,
  runner = runCodexProcess,
  timeoutMs = STATUS_TIMEOUT_MS,
  systemConfigFiles = SYSTEM_CONFIG_FILES,
  adminSkillsRoot = ADMIN_SKILLS_ROOT
} = {}) {
  const unavailable = { installed: false, signedIn: false, authMethod: '', version: '', toolChecks: [] };
  let executable;
  try {
    executable = resolveCodexExecutable(env);
  } catch (error) {
    return unavailable;
  }
  const childEnv = codexChildEnv(env);
  // No CLI run at all while the Codex home holds a .env (hst-8), or while the
  // system layer sets what the provider cannot pin (hst-11).
  if (await codexHomeHasDotenv(childEnv)) return { ...unavailable, dotenv: true };
  const policyConflicts = await codexSystemPolicyConflicts(systemConfigFiles);
  if (policyConflicts.length > 0) return { ...unavailable, policyConflicts };
  let cwd;
  let version = '';
  try {
    cwd = await mkdtemp(path.join(os.tmpdir(), 'aetheria-codex-status-'));
    const run = makeRunner({ runner, executable, childEnv, cwd, deadline: Date.now() + timeoutMs });
    const versionResult = await run(['--version']);
    version = parseCodexVersion(versionResult.stdout, versionResult.exitCode);
    if (!version) return unavailable;
    const login = parseCodexLoginStatus(await run(['login', 'status', ...CODEX_CONFIG_SWITCHES]));
    return {
      installed: true,
      signedIn: login.signedIn,
      authMethod: login.authMethod,
      version,
      // Only checks of the configuration in effect now (hst-7).
      toolChecks: listCodexToolChecks({
        executable,
        childEnv,
        version,
        fingerprint: await codexConfigFingerprint(childEnv, systemConfigFiles,
          fitCodexSkills(await listCodexSkillFiles(childEnv, adminSkillsRoot)).paths)
      }),
      accountFiles: await inspectCodexAccountFiles(childEnv, adminSkillsRoot)
    };
  } catch (error) {
    return { ...unavailable, installed: version !== '', version };
  } finally {
    if (cwd) await rm(cwd, { recursive: true, force: true }).catch(() => {});
  }
}
