# Agent State

This file is the first place future agents should read for current repo state. Keep it
short and update it when important repo facts change. Landed/superseded entries rotate
to `docs/history/state-archive.md`.

## Now

- **PRODUCTION HOSTING: THE APP SIDE IS LANDED AND THE PLAN RECORDS THE INSTALL (2026-12-13).**
  `.agents/review/production-hosting-plan.md` owns the scope (entry-point guard, health endpoint,
  hosting docs, the Codex subscription provider), the owner's rulings H1–H7, the 2026-12-13 "yes" to
  installing as it stands with the owner list of accepted gaps, and the install and host preflight it
  relays. The install's own record is in the owner's private host-configuration repository, never
  here (public mirror). The plan's Status also records the 2026-12-20 go, under which the three
  newest commits were rewritten to take two machine names out of history. A clone that still holds
  the old tip `abfb147` must be reset to the remote's master, never merged or pushed.
  `.agents/review/index.md` owns the finding trail: no Codex round called the provider acceptable,
  its later fixes and hst-43/hst-44 are not re-reviewed, and no further review is requested. Hosting
  does not make the game shipped or validated. The 2026-12-12 decision records the key-rights auth
  workstream as next; it has no plan yet. Open items, not hosting work: the Docker image can carry a
  configured checkout's `.env` and local data (that plan's "Docker, recorded for a separate plan");
  no Docker build on the `node:22-slim` base is recorded since the 2026-10-23 move; and the optional
  non-production `baseUrl`/`ollamaUrl` hardening is unapproved (H2).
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
- **THE 2026-09-08 LIVE-RUN HISTORY IS ROTATED; ITS RECORDS AND LIMITS STAND.** The two stopped
  local-model pilots and the rejected latency test are in `docs/history/state-archive.md`. Their
  records stay authoritative: `.agents/review/class-gameplay-verification/results.md` and
  `rerun-results.md` (adverse results, preserved), `.agents/review/class-gameplay-correction-plan.md`
  (the offline corrections), and `.agents/review/council-latency-profile.md` (an incident record, not
  performance or fun evidence). Still binding: `.agents/review/class-gameplay-verification-plan.md`
  owns the owner-selected local models (do not ask the owner to repeat the selection, and do not
  substitute a model), and the live-test authorization decision of 2026-09-08 in
  `.agents/decisions.md` requires the owner's approval for any agent-run live model call.
- **THE TARGET CLASS EXPERIENCE IS IMPLEMENTED; ITS DETAIL IS ROTATED.**
  `.agents/review/class-experience-implementation-plan.md` owns the scope and current evidence, and
  `.agents/review/class-runtime-experience-evidence.md` separates provider-stubbed integration from
  the bounded live probes. No current-system willing-player enjoyment verdict or Base/Advanced
  promotion is established.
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

**NEXT AS OF `2c24e52` (2026-12-20):** Two items wait on the owner. One is the approval described
below for the gameplay-only run. The other is the key-rights auth workstream, which the 2026-12-12
decision names as next after hosting: it has no plan yet, and its open question (whose key) is under
H1 in `.agents/review/production-hosting-plan.md`. One flag also needs the owner: the committed
IBP-2 runner (Blockers).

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
- **The rejected IBP-2 runner is committed, not held uncommitted, as of `2c24e52`:** the rotated Now
  entry said its files under `.agents/review/interaction-burden-playtest-harness/` were deliberately
  uncommitted and must not be committed. On master they are tracked: `app.js`, `index.html` and
  `styles.css` were added in `af69a85` (2026-09-05), and `README.md` and `verify.mjs` were last
  changed in `ac3a174` (2026-08-05). Whether another machine still holds uncommitted copies cannot be
  seen from one clone. Still in force from the 2026-08-02 decision in `.agents/decisions.md`: do not
  resume the runner, and do not delete it without the owner's explicit disposal ruling. Needs the
  owner: whether the committed runner stays as retained evidence or is removed.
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
- `.agents/review/production-hosting-plan.md` — hosting scope, the owner's rulings H1–H7, the
  2026-12-13 install and the 2026-12-20 publication go; its Review holds the finding dispositions.
- `plan.md` — the broader phased roadmap.
- `.agents/review/index.md` — implementation findings, order, and verdicts.
- `README.md` — current setup, hosting, seat, and voice flow.
- `.agents/machines.md` — machine-local facts and cleanup blockers.
- `docs/history/state-archive.md` — rotated history; not current state.
