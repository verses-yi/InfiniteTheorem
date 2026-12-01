# Infinite Theorem — Phase 1 Report

**Date:** 2026-12-01  
**Status:** Research and planning only. No production game features or dependencies were implemented. The existing GDD was read but not modified.

## Executive summary

Infinite Theorem has a coherent confirmed direction: a standalone browser incremental game with mostly active, semi-idle play, very large numbers, gradually increasing mathematical complexity, early automatic production, meaningful purchase order, Buy 1 / Buy Max, progressively unlocked automation, offline progress, and a roughly one-month full-game target. Selected upgrades and discoveries should survive specified resets, while major prestige layers open new progression and old layers remain useful.

The local Algebraic Progression snapshot (v3.0.3) demonstrates how a broad incremental game can connect layers through altered costs, exponents, passive currencies, challenges, milestones and automation. Its architecture also shows the maintenance cost of cross-file global state and many conditional interactions. Exact playtime, optimal strategies, complete reset matrices, and repository licensing could not be verified in this research; the companion reference analysis states these limits.

The project is ready to move into **Phase 2: Expression Layer Design**, subject to owner approval to begin that design phase. This report does not begin it and does not finalize any proposed game mechanics.

## Existing GDD: governance and status

The authoritative source is `Infinite_Theorem_GDD_v0.2.md`. It explicitly distinguishes Confirmed, Proposed, Open and Validated, says all numerical figures are starting hypotheses, and prohibits implementation until the design is approved. No amendments were made.

### Confirmed decisions

- Infinite Theorem is a standalone, original browser-based incremental game, unrelated to Bellhaven or the two archived project concepts.
- The complete experience targets approximately one month for a reasonably engaged player; the reference activity schedule still needs definition.
- Play is mostly active and semi-idle: automatic production, meaningful decisions, progressive automation, offline progress, minimal repetitive clicking and minimal forced waiting.
- The game begins simply and becomes mathematically complex gradually; it does not require manual math exercises.
- Repeatable purchases expose Buy 1 and Buy Max only. Ordinary non-exclusive upgrades should eventually be obtainable; purchase order matters early.
- Some upgrades and unlocks persist through named prestige resets. The exact per-item reset policy remains to be designed.
- Major prestige resets unlock progression layers; earlier layers remain meaningful.
- Design precedes implementation. The next proposed design stage is Expression gameplay; no game code has been authorized.

### Proposed, not approved

The GDD proposes the Expression → Proof → Axiom direction, with Laboratory as a side system and Continuum as a possible later extension. It proposes a Units/buildings economy, a formula workbench, Proof and Axiom resets, sample effects, upgrade trees, challenge rewards, reset behavior, a UI structure, technical stack, offline defaults, and simulation requirements. All specific formulas, costs, thresholds, durations, effects, layer counts and reset details in those sections remain hypotheses. They must not be treated as implementation requirements until reviewed and approved.

The “Theorem” identity progression (Expression → Conjecture → Proof → Theorem → Axiom) in the task prompt is also a concept proposal; the v0.2 GDD’s current concept labels are not all identical. This is an identity question to reconcile in a later design discussion, not a silent naming change.

### Open questions and potential inconsistencies

- **Target duration vs milestone table:** the GDD targets roughly one month for a reasonably engaged player, while its proposed initial release endpoint is 2–5 days mixed play and Axiom is 8–16 hours. The intended meaning of “complete game” and whether those timings are cumulative need reconciliation.
- **Engagement schedule:** define what a month of “reasonably engaged” play means in sessions/check-ins and offline intervals before testing the target.
- **Layer scope:** the GDD lists two main resets plus a side system, while its open questions ask how many prestige layers the initial release contains; decide what constitutes a layer and the release endpoint.
- **Identity/nomenclature:** decide whether “Theorem” is a resource, permanent law, discovery tier, broad narrative framing, or a combination. No choice is made here.
- **Mathematics vs fantasy and visual style:** the GDD leaves these open; they affect copy, visual design and onboarding.
- **Automation and reset persistence:** the policy is thoughtfully proposed, but the exact field-by-field reset matrix and recovery paths are not validated.
- **Offline progress:** cap, time-jump strategy and whether offline automation can trigger resets remain proposals requiring a player-experience decision.
- **Challenge cadence and currency load:** the number of simultaneous currencies and the strategic/convenience balance remain open.
- **Ending:** finite ending, endless mode, or both remains open.

These issues are not contradictions in confirmed decisions; they are unresolved design choices or differences between target statements and unvalidated illustrative estimates.

## Lessons from Algebraic Progression

The companion [reference analysis](../research/Algebraic_Progression_Reference_Analysis.md) examines the local v3.0.3 source snapshot. Its most relevant transferable lessons are design principles, not copied mechanics:

1. New layers can make earlier play interesting again by changing cost curves, production relationships or the value of old currencies.
2. Milestones and automation should remove repetitive rebuilding after the player has demonstrated mastery, while preserving a reason to care about the older economy.
3. Prestige systems need distinct reset semantics; a single blanket reset rule is insufficient once challenges and persistent rewards interact.
4. Formula visibility, reset previews and a progressively expanding handbook help players understand a large system.
5. Dynamic costs, softcaps, nonlinear feedback and bulk purchases are high-risk math surfaces. Test arithmetic and display against the same authoritative formulas.
6. Cross-layer interaction produces depth, but source-wide shared state and conditional branches increase regression risk. Infinite Theorem should keep formulas/data centralized and interactions explicit.
7. Automation supports active/semi-idle play when it handles repeated actions and leaves strategic choices visible. It should not obscure why a reset or purchase happened.

Reference timing and exact optimal play were not observed. The report does not claim that Algebraic Progression takes a particular number of hours or days.

## Original design principles for Infinite Theorem

These are recommendations, not finalized mechanics.

### Growth and mathematical meaning

- Make each new operation change a legible relationship: what produces what, how costs scale, or which quantity controls a multiplier.
- Let the player inspect the formula and the source of each factor. Introduce one unfamiliar mathematical idea at a time, then combine familiar ideas later.
- Use additive growth for the opening, multiplicative growth for satisfying compounding, and nonlinear/exponent effects only after the player has a useful mental model.
- Introduce softcaps with a visible threshold, current formula and continuing path forward. Avoid hidden cliffs and unexplained stalls.
- Design cross-layer effects so they produce a measurable, explainable change to both old and new systems.

### Choices and upgrades

- Make early order matter through payback time, bottleneck relief and synergy, not permanent traps.
- Give alternatives contexts in which each can be useful; evaluate them across early/late runs and challenge conditions.
- Separate ordinary temporary purchases from retained discoveries in both labels and reset previews.
- Keep Buy 1 and Buy Max behavior consistent with the exact sum of displayed costs and the current unlock limit.

### Prestige and persistence

- Show current prestige gain, the next reward threshold, what will reset, and what remains before the player commits.
- Make each major prestige add a new decision or rule interaction, not only a larger multiplier.
- Preserve selected durable unlocks and provide a clear route to reacquire anything that resets.
- Make returning to an older layer faster through automation, passive support or changed rules, while retaining useful decisions there.
- Compare short and long run strategies with simulations and playtests rather than assuming one prestige cadence.

### Active/semi-idle play and pacing

- Reward attention with decisions and feedback; reserve automation for repeated execution.
- Avoid stretches without a decision by offering an alternative goal, a meaningful purchase, or an informed reset choice.
- Treat offline progress as a convenience with explicit rules, not as a required overnight gate.
- Measure pacing with named player schedules: active, hybrid, and occasional check-in. Report milestones and time-to-next-choice, not only total runtime.
- Make progress recoverable after suboptimal ordinary choices, consistent with the confirmed desire that most ordinary upgrades eventually be obtainable.

### Original identity

- Use mathematical concepts as the game’s causal machinery and visual language, with terminology introduced when it becomes useful.
- If Theorems become permanent laws, make each one feel like a discovered rule that changes the system and can be explained in player terms.
- Develop original terminology, UI, prose, progression structure and formulas. High-level inspiration is not a license to reproduce the reference’s expressive content.

## Theorem-based identity assessment

The proposed chain Expression → Conjecture → Proof → Theorem → Axiom has a strong thematic arc: a player observes a pattern, investigates it, establishes a result, and eventually changes the rules of the system. Permanent Theorems could give the title a memorable mechanical center if they represent durable discoveries that alter a mathematical relationship or unlock a new operator. This could make prestige feel like knowledge gained rather than a generic wipe.

Risks to resolve later: theorem names may be flavor-only if rewards are merely multipliers; several abstract vocabulary tiers can overwhelm early onboarding; “Axiom” conventionally precedes theorems in formal mathematics, so the narrative order needs either an intentional fictional framing or reconsideration; and a permanent theorem catalog can become a large balance surface. A small number of clearly explained discoveries, introduced after players understand the base expression, would be easier to evaluate. No reward structure, names, unlock requirement or progression order is approved here.

## Recommended technical foundation

The GDD’s TypeScript + Vite + Vue proposal is reasonable for a solo, responsive browser game, with a few decisions best deferred until Phase 2’s scope is clearer. Do not initialize a production application or install packages in this phase.

| Topic | Recommendation | Trade-off / guardrail |
|---|---|---|
| Language | TypeScript for game state, commands, data definitions and simulator interfaces. | Types catch shape mismatches, but do not validate economic invariants or Decimal semantics; keep runtime validation and tests. |
| UI | Vue 3 with Vite is a suitable simple component stack; a similarly small framework is acceptable if the owner prefers it. | Avoid coupling formulas to components. Keep rendering replaceable and presentation-focused. |
| Large numbers | Evaluate `break_eternity.js` against the expected number range and required operations; pin a known version and retain license notices. | Layered Decimal libraries do not represent every operation exactly and can produce NaN/Infinity. Define valid-domain checks and notation bounds. Do not convert economic values to native `number` casually. |
| Game engine | One authoritative state model plus pure functions for costs, production, effects, affordability and prestige gain. Commands perform validated atomic actions. | Pure functions are easier to simulate and test; state transitions still need explicit ordering and transaction boundaries. |
| Content | Data-driven, stable-ID definitions for generators, upgrades, milestones, unlocks and challenges; formulas can be named functions where data alone is too opaque. | Over-generalized formula DSLs become hard to debug. Prefer typed, composable logic over a bespoke expression language in the first layer. |
| Simulation | Deterministic elapsed-time engine with a documented tick/event order; renderer refresh can run separately. | Large offline jumps may need event-aware segmentation. Validate optimized stepping against a simple reference stepper. |
| Saves | Versioned local save, schema migration, validation, import/export, last-known-good recovery. | Browser storage can be cleared and local files can be malformed; tell players where saves live and reject invalid state safely. |
| Offline | Reuse the same engine and automation rules where practical; define caps and unsupported events explicitly. | Closed-form production is unsafe when unlocks/purchases happen during the interval. Do not double-credit time on visibility changes. |
| Tests | Unit/property tests for formulas, purchases, reset matrices, migrations, and deterministic simulation; browser tests for key flows after implementation is authorized. | Tests must encode approved rules, not prematurely lock proposals. No implementation tests were run in Phase 1. |
| Hosting | Static hosting can serve a single-player game without paid backend services; GitHub Pages is one possible host. | Confirm host terms and path/base URL behavior at deployment time. CDN dependencies weaken offline availability; bundle required libraries for a self-contained release. |
| Expansion | Separate layer modules over shared state/effect interfaces; specify reset scopes explicitly and use stable content IDs. | Cross-layer effects require careful dependency direction and migration policy; avoid circular imports and implicit global mutations. |

The GDD’s proposed 100 ms tick, 24-hour cap, autosave interval and Vue choice are not confirmed specifications. They should be selected only after timing, offline semantics and browser constraints are measured.

## Automated balancing framework

Build the future simulator around the same authoritative game engine used by the browser. It should import the game’s pure cost/effect/production functions and apply the same validated commands; it should not maintain a second copy of the economic formulas. Keep the simulator headless so it can run many deterministic scenarios without rendering.

### Proposed components

1. **Scenario:** content version, initial state, duration, click/check-in schedule, offline intervals and optional seed.
2. **Player policy:** active/hybrid/idle schedules, Buy Max use, purchase scoring, challenge preference and prestige timing. Include greedy and deliberately imperfect but recoverable policies.
3. **Engine adapter:** invoke the same production and state-transition functions as the game; log decisions and state checkpoints.
4. **Event recorder:** milestone, purchase, unlock, challenge, prestige, currency and production-rate timestamps.
5. **Analysis:** time-to-milestone, time with no meaningful decision, affordability/payback, reset timing, dead ends, dominant strategies, numerical validity and sensitivity to parameter changes.
6. **Regression suite:** fixed deterministic scenarios and invariants; compare reports after each approved balance change.

### Layer 0 use

For the eventual Expression layer, compare active, hybrid and check-in schedules, plus multiple upgrade policies. Report first-generator and automation timing, purchase order variation, periods with no actionable choice, reset/rebuild times if the layer includes a reset, and sensitivity to cost/output adjustments. A simple slow reference stepper should be the correctness oracle for any optimized time-jump simulation. This lets the team identify a pacing or formula problem before building the next layer on top of it.

The simulator is a proposal only; it was not implemented. Exact policies and acceptance criteria should be approved alongside Layer 0 rules.

## Development risks and mitigations

- **Unverified reference provenance/license:** keep reference separate; verify upstream commit and license before any potential reuse. Current design does not require reuse.
- **Pacing target ambiguity:** define engagement schedule and reconcile the one-month goal with proposed 2–5 day endpoint before balance targets are accepted.
- **Formula coupling:** centralize authoritative math and avoid duplicated UI/simulator formulas.
- **Large-number failures:** test domain boundaries, rounding, NaN/Infinity and formatting; define the supported number range.
- **Reset complexity:** versioned state plus explicit per-field reset policies and atomic reset preview/commit.
- **Automation exploits:** test affordability, unlock conditions, purchase order, reset thresholds, offline intervals and duplicate awards.
- **Formula dominance:** compare alternatives over multiple states and strategies; revise choices that have no useful context.
- **Scope expansion:** keep Continuum and later detailed layers out of Expression design until the base layer is validated.
- **Browser persistence/deployment:** no paid server is required for a basic local single-player game, but local saves, static-host paths and dependency availability need user-facing decisions.

## Recommended roadmap and Phase 2 readiness

The existing roadmap’s approval gates are sound. Before implementation, continue design and validation in this order:

1. **Phase 2 — Expression layer design:** define the first 30–60 minutes, starting state, resource loop, generator roles, first meaningful decisions, unlock sequence, UI flow and explicit open/proposed/confirmed labels. Do not design later prestige layers in detail.
2. **Expression math review:** only after the owner chooses the experience, propose candidate costs/effects and test purchase arithmetic, growth, choices and active/hybrid pacing in an isolated simulator plan.
3. **Proof design:** specify reward curve, reset scope, persistent rewards and rebuild path only after Expression has a coherent measured loop.
4. **Challenge/automation and later layer design:** define their restrictions, persistence and interactions from the approved base rules.
5. **Implementation authorization gate:** implement only an approved specification, shared engine and balancing framework; validate against acceptance checks and playtests before adding layers.
6. **Release planning:** accessibility, save/export, offline behavior, static hosting and finite/endless scope.

**Readiness:** the project is ready for Phase 2 design discussion: identity is selected and the major experience constraints are explicit. It is not ready for implementation or final balancing. The owner should resolve or explicitly defer the duration/scope relationship and choose a reference play schedule before accepting pacing targets. All proposed mechanics remain unapproved.

## Questions requiring owner decisions

1. What does “reasonably engaged for one month” mean in weekly play sessions/check-ins?
2. Is the initial release endpoint expected to take roughly a month, or is the current proposed 2–5 days a first milestone within a longer release?
3. Should Theorems be a resource, permanent law/discovery, progression vocabulary, or a broader theme?
4. Is a finite ending required for the initial release, with optional endless play afterward?
5. Which visual tone should guide the Expression design: minimalist, polished dashboard, or lightly animated mathematical diagrams?

No answer is required to preserve the Phase 1 result. Phase 2 should begin only when the owner authorizes it.
