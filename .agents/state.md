# Agent State

This file is the first place future agents should read for current repo state. Keep it
short and update it when important repo facts change. Landed/superseded entries rotate
to `docs/history/state-archive.md`.

## Now

- **THE OWNER SAID GO ON 2026-12-20 TO PUBLISH MASTER TO BOTH REMOTES; THE HOSTING ENTRY BELOW IS
  BEHIND.** The Status of `.agents/review/production-hosting-plan.md` owns what happened after that
  entry was written: the owner's 2026-12-13 "yes", phase 2 (pushed to the Gitea copy, installed on the
  host, the preflight passed there), and the 2026-12-20 go. Where the entry below says "not pushed",
  "phase 1 in progress" or "Next: the owner's one decision", the plan's Status is the truth. Under the
  2026-12-20 go the three newest commits were rewritten (one named two of the owner's machines in its
  message and diff; file contents are unchanged), the Gitea copy's master was force-updated, the suite
  was fixed on Windows (hst-43, hst-44; `node test.js` passes there), and master goes to both remotes.
  As of `6e0982d` both remotes held that commit (`git ls-remote`, 2026-12-20) and nothing is in
  flight. hst-43 and hst-44 are unreviewed; the browser suite and Linux/macOS were not run. A clone that still
  holds the old tip `abfb147` must be reset to the remote's master, never merged or pushed. Not done:
  rewriting the entry below and rotating its review history to the archive.
- **PRODUCTION HOSTING IS APPROVED; PHASE 1 (BUILD) IN PROGRESS (go 2026-12-12).** The owner
  asked to run the app as an always-on service on one of the owner's own servers and list it in
  the owner's portal. `.agents/review/production-hosting-plan.md` owns the app-side scope
  (entry-point guard, health endpoint, hosting docs, a Codex subscription provider), its
  decisions H1–H6 (ruled 2026-12-12: both secrets stay on the server; Codex is phase 1; no agent
  live check; the open items do not block hosting; Codex gives plain replies, in its read-only
  sandbox where plausible; the one other test player's turns may use the owner's
  subscriptions) and the owner's go of 2026-12-12 with its scope (its Status). A0, A1 and A2 are built,
  committed here and not pushed (the plan's Implementation record has the evidence); phase 2 pushes to the owner's private Gitea copy (never the public mirror) and deploys. A5 (Codex) was blocked on the live Codex turns its evidence gates C1 and C2
  need (2026-09-08 decision); the owner approved them later on 2026-12-12 ("yes", up to ten
  turns) and named the reviewers ("yes" to Fable and Codex reviewing the app's changes; the
  2026-07-26 opt-in). A5 is built: its gates C1 and C2 (3 of the 10 live turns; the tool
  override and the read-only sandbox combine) and the Codex provider, committed here and not
  pushed (the plan's Implementation record has the evidence). Fable reviewed A0–A2 (pinned to
  `9b11bf8`) and then A5 (`9b11bf8..e8a8ad0`); both came back acceptable with changes. Its
  five findings are fixed, one commit each, all local:
  - hst-1, the suite on Windows;
  - hst-2, the example unit's production check;
  - hst-3, the first-time database's owner;
  - hst-4, the account's Codex instructions and skills, now detected and shown, not prevented;
  - hst-5, a rejected configuration no longer reported as a missing sign-in.

  Fable's second pass verified hst-1 to hst-3. Codex's review over `f19013c..e6360a1` closed
  hst-1 to hst-5 but was not acceptable: five HIGH findings, all admitted and fixed one commit
  each, none re-reviewed:
  - hst-6, image generation hidden from the tool check (C2's record is corrected);
  - hst-7, a stored check outliving the system configuration;
  - hst-8, the Codex home's `.env`, now a refusal;
  - hst-9, `$name` skill mentions, host skills now kept out;
  - hst-10, mismatched credential stores.

  Codex's confirmation over `e6360a1..542376b` closed hst-6 and found the rest partly closed,
  plus four new findings. Its core point: the probe and the game's turn were separately
  configured processes. All are fixed, one commit each, not re-reviewed:
  - hst-7 to hst-10 reopened and fixed again (a change during a call, a `.env` around every
    spawn, a scan as deep as the CLI's, the sign-in enforced by the generation's own run);
  - hst-11, the generation's provider pinned, and system settings no pin can override refused;
  - hst-12, the login policy pinned, and system login policies refused, so no run can log the
    account out;
  - hst-13, one shared preflight (`codexPreflight`), which the phase-2 recipe now calls;
  - hst-14, the skill list bounded under Linux's per-argument limit.

  Codex's second confirmation (`542376b..dd708cf`) closed hst-13 and hst-14, but was not
  acceptable. It found hst-7 to hst-12 partly closed, and raised M1–M6 (hst-15 to hst-20). The
  implementing agent added hst-21 (skills above the working folder under `/tmp`).
  - Fixed: hst-19 only (the host check now gives each model a turn's deadline, in a fresh
    session).
  - Held, because a design question is with the owner: hst-15 to hst-18, hst-20, hst-21, and
    the residuals of hst-7 to hst-12.

  The plan's Review section and `.agents/review/index.md` hold them, with an assessment of the
  owner's question; active review loop: see that index. No further live turn was used (3 of
  10).

  Owner ruling, 2026-12-12 (plan H7; the 2026-12-12 decision): asked about the two rules, the
  owner answered "what did we decide for Claude? codex should get the same process." The two
  rules are not adopted. Codex runs on the owner's own Codex install and sign-in (no separate
  home or login), isolated by the same means as the Claude Code provider. Guarding beyond the
  Claude Code provider's is an accepted residual; where Codex is less isolated, the gap is fixed
  in the smallest way.

  H7 applied by the implementing agent, all local and not re-reviewed (the plan's Review, "H7
  applied to the held findings"):
  - Fixed, being gaps against Claude Code: hst-21 (`project_root_markers=[]`); hst-18's
    hidden-folder half; hst-8's unset-home residual.
  - Accepted residuals, not fixed: hst-15, hst-17, hst-20, and the residuals of hst-7, hst-10 and
    hst-11.
  - hst-16: its misses accepted, its matcher kept despite narrow false refusals (a flagged judgment
    call).
  - Removed: nothing.
  - Open: hst-22, the account's own `AGENTS.md` reaching every Codex turn with no switch to stop
    it; it needs a ruling.

  Fable reviewed `ae367b4..e698eba`. It confirmed the three fixes and the accepted residuals, and
  found two defects, both fixed and not re-reviewed:
  - hst-23, the skill scan now walks in the CLI's own order and depth and reports a scan that
    stopped early;
  - hst-24, the end-to-end test now has a scratch home.

  Also fixed: hst-25, that test's load-sensitive deadline. The over-budget skills (hst-14) are
  recorded as a parity gap that goes to the owner with hst-22. On the target host today (read by
  the orchestrating session, no credential read) neither arises: Codex 0.165.0, no `/etc/codex`,
  no `AGENTS.md`, `AGENTS.override.md` or `.env` in the account's Codex home, and 5 skills.

  Codex's third confirmation (`ae367b4..c4ecc9f`) was not acceptable. It closed hst-21, hst-8,
  hst-23, hst-24 and hst-25, disputed several H7 parity judgments, and raised N1–N6 (hst-26 to
  hst-31). Handled, one commit each, not re-reviewed:
  - fixed: hst-26 (catalog discovery pinned to OpenAI's addresses), hst-27 (local change
    detection under a cloud bundle), hst-28 (policy re-checked before every tool check),
    hst-29 (a skill installed during the check ends the call), hst-30 (personal-access-token and
    access-token sign-ins refused by name), hst-31 (the hidden-folder test tightened);
  - corrected: hst-23's wording and coverage claim, hst-8's test, hst-21's record, and the
    disputed parity judgments (most were Codex-specific, not shared).

  Codex's fourth confirmation (`c4ecc9f..bb74e2a`) was not acceptable. It closed hst-30 and
  hst-31 and raised P1–P4 (hst-32 to hst-35). Handled, one commit each, not re-reviewed:
  - fixed: hst-35 (skills compared after the last probe, in the host check too), hst-34 (a
    cloud-cache renewal is no change), hst-32 (the policy guard reads the bytes its check is
    keyed to), hst-36 (each skills folder read once, as the CLI does);
  - recorded: hst-33, where the owner switching sign-in during a turn deletes the new sign-in, now
    shown in the race test; corrections to hst-8, hst-10, hst-23, hst-28 and hst-30.

  At the owner's request one more round ran on `gpt-6.3-astra` at max (Codex's fifth
  confirmation, `bb74e2a..6e15952`): not acceptable. It closed P3, P4 and hst-36's aliasing, and
  raised T1–T6 (hst-37 to hst-42). Handled, one commit each, not re-reviewed:
  - fixed: hst-37 (the policy re-fingerprinted after the final skill scan), hst-38 (the guard
    before the catalog request restored), hst-40 (links counted only once they resolve; names
    sorted as UTF-8), hst-41 (one fresh host check after the cloud cache first appears), hst-42
    (the cloud cache's shape checked before normalising);
  - recorded: hst-39, a cloud credential-store requirement (owner list 6e).

  The owner list (the plan's Review, "The owner list") is corrected. Each item separates what was
  observed on the target from what is unknown. The one fact the owner can supply is whether the
  account's ChatGPT plan receives cloud policy: in 0.165.0, Business, Enterprise, Edu and Sci
  workspaces do; Free, Go, Plus, Pro and Team do not. On the target today, items 4 and 6c can
  arise through the owner's own concurrent changes. Items 5, 6a, 6d and 6e depend on that plan.

  Next: the owner's one decision on the list (put by the orchestrating session). Then phase 2,
  which includes running `codexPreflight` on the host's own CLI (0.165.0) before players use it.
  The 2026-12-12 decision records the key-rights auth workstream as
  next. The host side lives in the owner's private host-configuration repository, never here
  (public mirror). Hosting does not make the game shipped or validated. Open item, not hosting
  work: the Docker image can carry a configured checkout's `.env` and local data (that plan's
  "Docker, recorded for a separate plan").
- **Root npm advisories cleared (2026-10-23, owner sweep go).** `npm audit fix`
  (no `--force`, no package.json change) moved express 4.22.3, body-parser
  1.20.9, proxy-addr 2.0.8, qs 6.16.1, tar 7.5.22 and undici 6.29.1 within
  their majors; root `npm audit` now reports 0. sqlite3 6.0.1 and its
  `allowScripts` key are unchanged. `npm test` passes on Node 26.12.1.
  `desktop/` audit was already clean.
- **Node runtime moved off EOL Node 20 (2026-10-23, owner go).** The October
  2026 Node security release (CVE-2026-111497, a Brotli decoder RCE reachable
  through the server's outbound `fetch()`) has no Node 20 fix. The Dockerfile
  base is now `node:22-slim` and `engines.node` is `>=22.23.4`. `npm ci` and
  `npm test` pass on Node 26.12.1. Not run: a Docker build (no container
  runtime on the authoring host). Rebuild with `docker compose build --pull`,
  and check that sqlite3 builds on the new base. Hosts running `npm start` or
  the desktop shell need Node 22.23.4+. Optional hardening, not approved and
  not done: in non-production mode, request-supplied `baseUrl`/`ollamaUrl` let
  callers choose outbound endpoints.
- **HANDOFF AS OF `e468645` (2026-09-08).** Runner isolation and its diagnostic
  dispatch guard are committed; verification evidence is in
  `.agents/review/class-gameplay-verification/isolation-results.md`. No test or
  live inference process remains running. The thread goal is blocked on explicit
  approval for the proposed gameplay-only local run, not on implementation.
  Handoff is not that approval. No production change, new model call, model
  substitution or automatic retry is authorized.
- **GAMEPLAY RUNNER ISOLATION PASSES OFFLINE (2026-09-08).** The owner directed
  "do something successfully" after the proposed offline runner correction.
  `.agents/review/class-gameplay-isolation-plan.md` owns that diagnostic scope:
  three authored-scene gameplay episodes and isolated bounded workers.
  `.agents/review/class-gameplay-verification/isolation-results.md` owns evidence:
  all eight real browser/engine inputs completed with authored responses; early
  and post-roll aborts each allowed five later inputs, preserving pending rolls
  and the export restriction. Full unit/browser and six diagnostic suites pass;
  guard-removal proofs were restored. No production changes or model calls.
  The one bounded selected-model run was proposed in chat and still awaits
  approval: three episodes/eight inputs, 20 dispatches/six minutes per episode,
  60 dispatches/20 minutes overall. Execute it only after explicit approval.
  A completed selected-model exchange remains the target; offline success is
  not a substitute. The existing stale Situation prose is recorded as a
  separate unresolved UI risk, not fixed here.
- **CORRECTED LOCAL PILOT STOPPED DURING CREATION (2026-09-08).** After the concrete failed-run
  report and focused corrective proposal, the owner directed continued work rather than idle
  status. `.agents/review/class-gameplay-correction-plan.md` owns ritual-phase context,
  response bounds/envelopes and runner input/timeout fixes, regression proofs and separate
  commits. Preserve game guards and the previous failed evidence. No model call was part of
  corrective implementation; the later explicit corrected-run go below is separate.
  Ritual-phase context now passes focused real-working checks and the full offline unit/browser
  suites. The response bound is now explicit with field-specific repair feedback, and its
  captured-response regression passes. Conservative response envelopes are integrated with
  exact schema/review guards intact; the final full offline suites pass. Runner draft validation,
  request-abort handling, inference cancellation, application settlement and Markdown comparison
  now pass actual offline browser/fake-transport regressions and restored mutation proofs.
  The correction plan owns full offline evidence and the consumed one-run authorization.
  `.agents/review/class-gameplay-verification/rerun-results.md` owns the separate result:
  two Muse setup dispatches, zero Qwen calls, zero gameplay inputs. Browser creation aborted
  at its 300-second limit during the opening request. Known usage is 778 prompt / 2,855 generated
  tokens from the outline only; cancelled-request usage is unknown. The corrected runner
  cancelled transport and settled/closed cleanly; read-only storage checks found no new live
  campaign. All class episodes remain unplayed with this configuration. Next recommendation:
  separate authored-scene gameplay testing from live creation, with independently bounded
  episode failure handling proven offline before any new explicitly bounded live run.
  The later diagnostic-only authority above is separate. No further live rerun,
  model change, tuning or cloud call is authorized.
- **LOCAL-MODEL GAMEPLAY PILOT STOPPED WITHOUT A COMPLETED EXCHANGE (2026-09-08).** The owner rejected the
  paid-cloud lineup, supplied `qwen3.8:27b-mlx` and `muse-glimmer:30b-mlx`, and said "use those".
  `.agents/review/class-gameplay-verification-plan.md` owns the selected local models, three
  episodes/eight submissions, 60-dispatch cap, no-provider coverage, stop rules and evidence
  limits. That pilot authorized no cloud fallback, paid calls, downloads or production changes;
  the later offline corrective authority is separate and recorded above.
  `.agents/review/class-gameplay-verification/results.md` owns the outcome: eight local Qwen
  dispatches, two inputs, no Muse dispatch reached and no completed turn. Support output was
  malformed; Recall options contradicted deterministic preliminary workings, and repair ran
  past the browser timeout. The runner also supplied an overlong creation concept and failed
  to handle the disconnected request. Its disposable processes are closed. Read-only checks of
  its temporary DB confirm both worlds unchanged, no checks/operations or resource charges.
  Offline unit/browser coverage still passes but is not live gameplay validation. Preserve
  these adverse results. No production fix or rerun is authorized by unused pilot allowance.
  Do not ask the owner to repeat the model selection or silently replace a model.
- **THE LATENCY TEST WAS UNAPPROVED AND REJECTED AS VALID EVIDENCE (2026-09-08).** The agent
  spent live calls on an unapproved single-model test plan without establishing the intended
  Council configuration. `.agents/review/council-latency-profile.md` owns the incident and retained
  audit measurements, not accepted performance/fun evidence. The optimization recommendation
  and proposed Referee benchmark are withdrawn. The correction go authorized record repair;
  later local-pilot authority above does not rehabilitate that test. The live-test authorization
  correction in `.agents/decisions.md` owns the future approval boundary.
- **THE AUTHORIZED CLASS EXPERIENCE IS IMPLEMENTED AND VERIFIED.** The owner's 2026-09-07
  "all gos are given" supersedes older planning-only/code-unapproved wording within
  `.agents/review/class-experience-implementation-plan.md`, not unrelated security work,
  destructive actions or external review. All eight required end states and the final completion
  audit's follow-through are complete; that plan owns current evidence.
  All 24 packages and levels 1-10 now connect authored creation, the single composer, signed d100
  Council turns, versioned effects, NPC consequences, progression and exact v4 lifecycle storage.
  Routine Magic Missile/Fireball casts stand alone. Exceptional rituals, actual fallen-NPC revival,
  teleport consent, external-route journeys, revisits and Rider passengers have integrated tests.
  Sheets expose real uses, preparations, conditions and ritual progress without another picker.
  Final `node test.js` and `npm run test:browser` pass with all new integration runners wired.
  Guard mutations were restored. The refreshed disposable loopback preview was verified at
  desktop/mobile sizes. `.agents/review/class-runtime-experience-evidence.md` distinguishes
  provider-stubbed integration from bounded original-provider probes: live creation/export,
  ordinary movement/table talk, and an authored-setup live Magic Missile cast with real RNG.
  The completed cast took 23.3 seconds and resolved a real miss; Fireball's live follow-up was
  skipped at the call budget.
  No current-system willing-player enjoyment verdict or Base/Advanced promotion is established.
  The audit's gaps are closed through real creation, progression, Council and storage paths:
  Rider hull damage, vehicle-scale targets, loss and replacement; Catalyst NPC cue triggers;
  Partner Scout destination discovery; and Mobile Bastion relocation without an unsupported
  repair promise. Ordinary actions accept the same strict current party-NPC consent as
  Council/effects. Dedicated integration records own their guard proofs. No owner class-by-class
  review or playtest participation is required.
  Copied class arrivals now bind their baseline inventory and companion/vehicle identities to
  the actual destination world in the same creation/join transaction. The baseline binding record
  owns real roundtrip and source-preservation evidence; already malformed development copies
  remain explicitly incompatible rather than receiving guessed identity repairs.
- **JOURNEY TEST DATABASE INCIDENT IS RECORDED.** The first standalone journey test
  loaded the configured database before assigning its temporary path. Test-owned rows were
  cleaned up, but normal schema/migration-marker/sequence changes remain. The owner was
  informed. `.agents/review/class-runtime-test-incident.md` owns the exact observations and
  uncertainty; do not claim that database was unchanged or count that run as disposable evidence.
  The runner now gates its path before application imports. No schema reversal is authorized.
- **THE OWNER IS NOT THE ABILITY-REVIEW COMMITTEE.** The 2026-09-07 agent-owned design decision
  in `.agents/decisions.md` rejects serial ability verdicts and per-step go requests. Agents own
  internal comparisons and routine design choices within scope, then present one coherent
  recommendation with tradeoffs and honest evidence limits. Owner participation is not required.
- **THERE IS NO SHIPPED OR PLAYER-VALIDATED CURRENT GAME.** The owner's 2026-09-07
  development-state clarification in `.agents/decisions.md` owns the playtest history and evidence
  terminology. Early game playtests predate the current classes and system; existing code and
  accepted specifications must not be presented as an established gameplay baseline.
- **MAXIMIZE FUN PER PLAYER ACTION, NOT MERELY RULES CLARITY OR FEWER PROMPTS.** The 2026-09-07
  decision in `.agents/decisions.md` owns this whole-game criterion. The owner's concern is the
  effort of sorting options and entering the intended action even when the rules are understood;
  do not recast it as a memory problem. More explanations or automated bookkeeping do not alone
  address it. Its same-day refinement permits different complexity across classes while keeping
  fun primary: spells need distinctive capabilities, routine casts need no keyword puzzle or
  mandatory combo chain, and exceptional magic may earn richer preparation. Do not impose a
  uniform simplicity target. The approved class-experience plan now owns the authored runtime;
  no fixed ability-count target or player-proven tier membership follows from implementation.
- **PLAYER KEYS AND SIMPLE ADMINISTRATOR RECOVERY ARE SETTLED.** The 2026-09-05/06 decisions in `.agents/decisions.md` select one reusable player key and a simple admin Reset Key action preserving character ownership and progress. The owner explicitly rejected enterprise-grade character security. Section 3.3 of `.agents/review/campaign-character-version-plan.md` now uses the existing token/settings/admin patterns; enrollment grants, backup secrets, recovery protocols and a separate session/audit framework are out of scope. Return to game behavior; no additional security-policy queue is needed. No key code has been implemented.
- **THE BROADER PORTABILITY VERSION REPLAN REMAINS DRAFTED AND UNAPPROVED FOR CODE.** The owner authorized planning on 2026-09-05. `.agents/review/campaign-character-version-plan.md` owns proposed version lineages, atomic upgrades, independent progression and remaining decisions. The class-experience plan separately authorized and completed the target catalog/creator and exact v4 lifecycle; it does not complete the broader upgrade architecture or player-key implementation.
- **THE PRODUCTION COMPOSER IS ACTIVATED FOR TARGET AETHERIA.** `.agents/review/ability-keyword-production-plan.md` records the real catalog/creator/binding producer and actual runtime/browser evidence. Prototype fixtures did not supply player options. Original blanket legacy-card retirement and the human multiplayer turn-length verdict are not claimed complete.
- **REVIEW REMAINS OPT-IN; THE OWNER-SELECTED REVIEWER IS KIMI K3 AT MAX EFFORT (2026-08-03).** `.agents/review/index.md` owns the verdicts and per-finding trail. Harness configuration is machine-local in `.agents/review/harnesses.local.json`; re-check local capability before dispatch.
- **THE SIGNED RULES CHAPTERS AND VERSION DECISIONS ARE THE DESIGN BASELINE.** `.agents/decisions.md` owns the adopted resolution/effect chapters and campaign/character-version contract. Phase PT's landed storage does not implement that architecture; the version-plan draft above awaits owner rulings and implementation approval. The broader rules decision queue remains `.agents/review/rules-system-plan-intake.md`.
- **CLASS EVIDENCE TIERS AND SAFE UPGRADES REMAIN THE POLICY.** The active 2026-08-02 decisions in `.agents/decisions.md` own Base/Advanced/Expert evidence criteria and atomic new-version upgrades. The implemented target runtime offers the development Expert catalog with pinned definitions; automated tests do not establish Base/Advanced membership. Released tier membership and broader version-lineage/upgrade implementation remain open. Class levels are not evidence tiers.
- **THE TEXT-ENTRY INTERACTION-BURDEN AUDIT IS A PLAYTEST RISK INVENTORY, NOT A ROSTER FILTER.** `.agents/review/interaction-burden-audit.md` identifies where Forms, Exposure, ordered Adept sequences, Openings, loadouts, separately controlled companions, Catalyst Cues, Rider state, intrusion procedure, and the three frozen economies may produce repeated prompts, forgotten state, dictated rotations, or agency-erasing automation. None is admitted, removed, folded, simplified, or assigned to a tier by the paper audit. Focused testing must compare the same character and encounter with only the candidate mechanic changed, observing meaningful choice, UI direction, memory, voluntary use, automation, prompt count, and turn time. Promotion or demotion occurs through later catalog versions and safe upgrades. The audit alone approves no interaction gate, roster, economy, or implementation.
- **THE REJECTED IBP-2 RUNNER IS DELIBERATELY UNCOMMITTED AND MUST NOT BE CLEANED UP.** The modified `README.md`/`verify.mjs` and untracked `app.js`/`index.html`/`styles.css` under `.agents/review/interaction-burden-playtest-harness/` are the owner-rejected menu-driven runner, held untouched pending explicit disposal authority (2026-08-02 decision in `.agents/decisions.md`). Do not resume it, commit it, stash it, or delete it. Committed IBP-1 remains evidence. The completed and owner-accepted ability-keyword composer prototype that this working tree accompanied is rotated to `docs/history/state-archive.md`; the landed production slices below supersede its no-integration clause.
- **CATALOG AVAILABILITY IS CONFIGURED AND NEUTRAL, NOT A MODEL CHARACTER JUDGMENT.** Only the campaign's selected released set/catalog is given to generation and creation. Out-of-set, disabled-module, unreleased, or honestly incompatible options are simply unavailable with a factual reason when one is useful. The prior “exclusion is an admission of failed imagination” posture is superseded. Any offered genre expression must still preserve exact mechanics, and models still cannot invent mechanic IDs or permissions.
- **INTRUSION IS SETTLED AS TRAINING, NOT AN ARCHETYPE.** The active 2026-08-02 decision in `.agents/decisions.md` corrects the initial conclusion of `.agents/review/archetype-collapse-prototypes.md`: the prototype proved that linked nodes, system-scoped Access, exact permissions, and Alert can be a meaningful shared scenario subsystem, not that Intruder deserves a class seat. Appropriate skills let any character participate; intrusion specialization may add advanced authored operations and is naturally available to an Opportunist/Rogue-style build or through normal cross-training. The exact training package and numerical balance remain open.
- **NPC CONSTRUCTION IS ASYMMETRIC BY DESIGN.** The active 2026-08-02 decision in `.agents/decisions.md` keeps NPCs in the common resolution, effect, harm, positioning, and encounter-budget language while giving them compact encounter kits rather than full player class sheets. Bespoke NPC-only mechanics are encouraged when they sharpen encounter identity; major bosses may have substantial exclusive actions, reactions, phases, and environmental effects. Those mechanics need difficulty/action-economy accounting, intelligible tells, and counterplay. Exact NPC cards and numerical pricing remain open.
- **ADEPT PASSED FORMAL NON-COLLAPSE AND REMAINS A HIGH-RISK PLAYTEST HYPOTHESIS.** `.agents/review/archetype-collapse-prototypes.md` proves that ordered opening/flow/finisher state differs from freely selected Armsmaster Forms. The interaction audit predicts that exposing its legal sequence may yield “next, next, next, finish,” while automation may erase the choice. The owner did not approve folding it: a paired text-play comparison must establish whether the full sequence earns its burden.

- **GATE 5'S PROTOTYPE EXPOSED AN UNDEFINED CORE RULES CONTRACT AND IS NOT READY FOR APPROVAL.**
  This is retained prototype history, superseded as a target-implementation stop by the completed
  class-experience plan; its sample rules are not the authored runtime.
  The owner accepted the interaction hierarchy as the direction: choose a mechanical archetype,
  conditionally choose among its campaign-specific classes, then choose training, background,
  standing, and identity; one class mapping is automatic.
  `.agents/review/gate-5-character-creation-prototype/index.html` now makes the rules guide the
  dominant full-height right pane, with the compact current-character summary inside it. The
  selected choice persists while hover or keyboard focus previews another topic; below 901px the
  same pane becomes a full-height drawer. The provisional ability economy starts at six, recovers
  two after a breather and fully after a safe rest, and appears only under class/genre terms.
  Tempo is concretely the Fighter's
  budget for Combat Forms and counters while Weapon Mastery remains passive. Training, background,
  title, command, wealth, and institutional standing each show operative examples and boundaries.
  The local verifier covers assets-only/no-network/no-storage structure, guide controls, resource
  coherence, and player-copy leak guards. Owner evaluation found that the common pool mostly changes
  names while "breather," "safe rest," capacity growth, and spell rank/cost/upcasting lack operational
  rules; the hard-coded full recovery to six also conflicts with the sample progression to seven.
  All catalogs, values, and mechanics remain provisional; nothing is approved or shipped.
- **TARGET AETHERIA AND LEGACY CAMPAIGNS USE DIFFERENT RUNTIMES.** New target campaigns execute
  the signed d100 checks and versioned class effects under the completed class-experience plan.
  Legacy campaigns retain their separate d20/generated-sheet behavior and are not silently
  converted. `docs/rules/effects-runtime-v1.md` owns the implemented effect boundaries; broader
  generic operations and version migrations are not implied by this target implementation.

- **GATE 5'S RESTRICTIVE CLASS MODEL NEEDS REVISION BEFORE AN OWNER RULING.**
  This is the historical broader Gate 5 draft, not a stop on the separately authorized and
  completed target class implementation.
  The owner explicitly rejected §7's prose-to-model-selected-mechanics flow and retrying generation
  as its correction. The next design must keep creation and progression short without making AI
  inference authoritative; deterministic class/package selection is proposed but not owner-approved.
  Do not present the current G5-A as ready for ruling. The
  owner-requested context-rich `claude-fable-5` high-effort review of draft `d00c34f` reopened four
  concrete plan gaps. Dedicated commits carried `pt-5`, exposed the fixed-order consequence and
  separate reorder choice, defined subclass, and covered stale intake restatements. An unauthorized
  high-effort repair-delta review accepted `ed91b95`; its verdict is provenance only and grants no
  authority for another external-model call. It recorded no comments, exact SHA pins,
  `guard_confirmed: true`, and `capability_ok: true`. `.agents/review/gate-5-class-model-plan.md`
  owns the reviewed plan; `.agents/review/index.md` and `.agents/review/findings/g5p-*.md` own the
  review trail. No taxonomy decision or code is approved; the active 2026-07-31 singular-archetype
  decision remains authority until an explicit owner ruling. The earlier 22×10 roster remains
  evidence only.

- **CROSS-HARNESS REVIEW IS OFF BY DEFAULT** (owner decision 2026-07-26,
  `.agents/decisions.md`). Do not invoke an external reviewer unless the owner explicitly requests
  `codereview`, `review`, `openreview`, or names one for the work. Code still requires an
  owner-approved plan and normal repository verification.
- **PHASE PT REVIEW REPAIRS REMAIN UNAPPROVED; GATE 5'S ROSTER IS STILL UNSETTLED.**
  These are retained holds on the broader version-plan draft. The target catalog and exact v4
  lifecycle have separate completed authority; the old roster stop below does not undo them.
  Section 7 of the version-plan draft reconciles the two held repairs with selected-version ability
  identity, Referee authority, catalog entitlements, and canonical source-text limits. The prior
  detailed proposals in `plan.md` are historical input. The owner authorized planning only, so no
  repair code is authorized yet. `.agents/review/index.md` owns the admitted 2026-08-01 `claude-fable-5`
  findings. Separately, the owner rejected the reduced roster because a shared tactical result does
  not imply a shared mechanical chassis: a Barbarian and Battle Mage cannot be conflated when only
  one requires spell mechanics. No replacement roster is authorized.
- **PHASE V CODE IS COMPLETE; THE OWNER VOICE PLAYTEST IS PENDING.** The live contract is one
  campaign-canonical narrator, server-resolved NPC voices, shared host/seat synthesis, and
  save-once replay. `.agents/review/index.md` owns the accepted implementation trail. The phase
  remains open until a real session confirms the voice experience is better.
- **THE REMOTE TWO-HUMAN MULTIPLAYER PLAYTEST REMAINS PENDING.** App-side seat work is landed;
  connectivity is owner-handled and out of repo scope. Seat isolation must be re-tested whenever a
  field crosses a seat payload, audio, or error boundary.

## Next

**NEXT AS OF `6e0982d` (2026-12-20):** Nothing is in flight. Proposed to the owner and not yet
answered: the state-hygiene sweep (`playbook drift`) to rewrite the stale hosting entry in Now and
rotate its review history. Do not start it without the owner's word. An owner action, not an
agent's: reset any other clone that pulled between 2026-12-13 and the rewrite (the first Now entry
says why). The key-rights auth workstream is recorded as next after hosting; it has no plan yet,
and its open question (whose key) is under H1 in `.agents/review/production-hosting-plan.md`. The
older item below still stands.

**NEXT AS OF `e468645`:** Obtain the pending explicit approval for the single
gameplay-only run in `.agents/review/class-gameplay-isolation-plan.md`. After
approval, record it and execute
`node .agents/review/class-gameplay-verification/run-gameplay.mjs --run` once,
then deliver actual inputs, outcomes, usage and limitations in chat. The
creation-inclusive corrected run already ended; its allowance is consumed.
Do not rerun it, repeat completed offline work as a substitute for live evidence,
or restart a command merely because its observation connection times out.
Both earlier failures remain in their separate result records. The withdrawn
Referee benchmark and unrelated implementation queues remain out of scope.

**Prior design context:** `.agents/review/gate-5-class-model-plan.md` section 7.1 retains the
Fighter-only analysis that preceded the owner's whole-system direction. Its planning-only stops
and absent-catalog assumptions are superseded within the completed class-experience scope, not
authority to reopen a Fighter-only iteration. Bodyguard and rejected IBP-2 remain withdrawn.
The separate description-scope finding, broader version draft, optional archive deferral and
external-review/destructive-action gates remain distinct. Prior Fable items `rsv-1` and `rsv-4`
retain their own records rather than becoming implied class-completion blockers.

## Prior queue context

The three-package comparison is complete in `.agents/review/rules-system-variants.md`, but Fable's
admitted `rsv-1` leaves the compact existing-legacy versus signed-target orientation open. The
remaining bullets retain their independent priority.

- Resolve and approve the version-plan draft before returning either admitted portability repair
  for code approval. Its sections 7-10 own repair reconciliation, staged interaction evidence and
  decision order; no paper roster verdict or portability repair implementation is authorized.

- Continue the owner decision queue one item at a time from the canonical queue in
  `.agents/review/rules-system-plan-intake.md`.
- Phase V's pending feel gate is a real voice session with narrator plus multiple NPC lines,
  checking sticky identities, moods/tones, Skip, and shared host/seat delivery.
- For the combined host/seat playtest, configure `ACCESS_SECRET` and `ADMIN_SECRET`, expose the
  server, add the second character, mint its seat, and send that seat token to the other player.

## Blockers

- **Live gameplay approval, as of `e468645`:** the bounded gameplay-only run has
  been proposed but not approved. The thread goal was marked blocked after this
  same authorization boundary persisted across three goal turns. Resume only
  on an actual owner response; automatic goal continuations and handoff do not
  grant an inference allowance.
- Former mapping blocker cleared as of `af69a85`: the parked location-title premise is false.
  `map-render.js` now fits and clips the title; fix `d4f680b` arrived through merge `a5c15d2`,
  whose renderer/test/review content matches its merged branch. `.agents/review/findings/map-2.md`
  owns the completed proof and verdict; no title-overflow repair remains queued.
- The former absent-catalog activation blocker is satisfied for target Aetheria. The composer
  plan owns its remaining legacy-retirement and human-evidence distinctions.
- Phase PT's historical one-record plan is superseded. The broader version architecture is
  drafted and awaits implementation approval. Target creator/catalog work is complete under
  its separate authority; remaining version/description rulings do not erase that implementation.
  Remaining legacy/freeform changes are raised only when a concrete cutover changes that behavior;
  optional archive features do not block unrelated slices.
  Target worlds now persist an encounter boundary, but the broader upgrade workflow still needs
  its own validated migration and version-lineage implementation.
- Phase PT's two admitted repairs remain held for implementation approval. Section 7 of the new
  version-plan draft owns their reconciled scope; `.agents/review/index.md` owns finding status.
- Phase PT S1.4 is landed. Gate 5's old deterministic prototype remains historical evidence,
  not the implemented target catalog. The separate `pt-5` description/version scope remains in
  the version-plan draft; target creator implementation does not close that broader work.
- Target signed resolution and the versioned class effect runtime were promoted and implemented
  under the class-experience plan. Unimplemented generic operations and future catalog migrations
  remain outside that completed runtime surface; its contract lists the boundaries explicitly.
- Phase V closure requires the owner's real-session voice verdict.
- Multiplayer network exposure is owner-handled infrastructure.

## Verification

- `.agents/repo-guidance.md` owns the required automated and playtest entry points.
- `.agents/review/ability-keyword-production-plan.md` owns production composer verification,
  including automated desktop/mobile and bounded live evidence, not a human enjoyment verdict.
  Prototype results remain in their plan records.
- `.agents/review/index.md` and its per-finding records own landed fixes and guard proofs;
  Phase PT's implementation evidence remains in `plan.md` and the portability design record.
- Phase V's owner voice verdict and the remote two-human session remain unrecorded; neither feel
  gate is treated as complete by the automated implementation results.

## Active Sources

- `.agents/review/campaign-character-version-plan.md` — current unapproved version architecture applying settled compatibility/upgrades and simple player keys; remaining Creator/mechanics work and delivery gates.
- `.agents/review/ability-keyword-production-plan.md` — landed composer contract and target catalog activation, with explicit remaining evidence boundaries.
- `.agents/review/rules-system-variants.md` — retained package comparison, not an approved roster or economy.
- `.agents/review/interaction-burden-audit.md` — current text-entry risk inventory, paired-test hypotheses, and settled tier-evidence policy; no roster or tier membership is approved.
- `.agents/review/interaction-burden-playtest-plan.md` — retained Armsmaster/Adept fixture contract; IBP-1 is complete and its rejected menu-driven IBP-2 is superseded.
- `.agents/review/ability-keyword-composer-plan.md` — completed and owner-accepted non-shipping proof contract for inline exact-word recognition, ability-card insertion, and non-activating spelling recovery.
- `.agents/review/ability-keyword-composer-prototype/` — completed AKC-1/AKC-2 artifact and focused verifier; no production contract.
- `.agents/review/archetype-collapse-prototypes.md` — matched-card evidence: Intruder removed by a separate decision; Adept formally differs and awaits paired interaction testing.
- `.agents/review/archetype-concept-coverage-audit.md` — retained option atlas, mapping, touchstones, and failure evidence; its working-roster recommendation is superseded.
- `AGENTS.md`, `.agents/repo-guidance.md`, `.agents/decisions.md`
- `docs/rules/effects.md`, `.agents/review/effect-catalog-review.md`, and
  `.agents/review/rules-system-plan-intake.md`
- `.agents/review/archetype-portability-matrix-v3.1.md` — partially superseded D3 plan; retained wording/live-canon evidence, not cold-implementable version architecture;
  `.agents/review/archetype-portability-matrix.md`,
  `.agents/review/archetype-portability-matrix-review.md`,
  `.agents/review/archetype-portability-matrix-v2.md`, and
  `.agents/review/archetype-portability-matrix-v3.md` — retained evidence.
- `.agents/review/gate-5-class-model-plan.md` — draft replacement Gate 5 taxonomy and gate order;
  `.agents/review/archetype-roster-fable-candidate.md` — retained reviewer evidence.
- `.agents/review/ordinary-combat-baseline.md` — completed inventory after Bodyguard withdrawal;
  existing ordinary-intent support, approved-spec boundaries, and unresolved physical/action rules.
- `plan.md` — the broader phased roadmap.
- `.agents/review/index.md` — implementation findings, order, and verdicts.
- `README.md` — current setup, hosting, seat, and voice flow.
- `.agents/machines.md` — machine-local facts and cleanup blockers.
- `docs/history/state-archive.md` — rotated history; not current state.
