# Infinite Theorem
## Master Game Design Document — v0.3

**Date:** December 1, 2026  
**Status:** Phase 1 research complete; ready for Phase 2 design; implementation not authorized  
**Game title:** Infinite Theorem  
**Scope:** Standalone project, unrelated to Bellhaven

## 0. Design governance

The player experience and mechanics are designed collaboratively before implementation. The owner approves design choices; ChatGPT helps develop and maintain this specification; Codex implements and tests approved specifications. A proposal is not an approved requirement. No game code has been created in this phase.

Status vocabulary: **Confirmed** = explicitly requested by owner; **Proposed** = awaiting approval; **Open** = needs a decision; **Validated** = tested against agreed acceptance criteria. Give finalized mechanics stable IDs (e.g., GEN-01, PRE-01, CH-01). Record amendments in the change log, preserve earlier versions in Git, and never silently change an approved formula. If a rule is ambiguous or contradictory, Codex should report it rather than invent behavior. All economic figures in this revision are starting hypotheses, not a balanced economy. Confirmed v0.3 decisions supersede earlier conflicting proposals.

## 1. Confirmed project goals

- Original mathematical browser-based incremental/idle game, inspired by Algebraic Progression by randomtuba, not a clone or reskin.
- Very large numbers, interdependent currencies, generators, repeatable upgrades, meaningful upgrade choices, multiple prestige layers, progressive automation and challenges with persistent rewards.
- Early mechanics remain useful later. New systems introduce new decisions and not merely bigger multipliers.
- Active and idle play both matter; discovery is gradual and excessive repetitive grinding is avoided.
- Clean responsive interface; no paid service or external server required for basic single-player use.
- Design before development. No implementation until approval.

### 1.1 Confirmed decisions — v0.2

- Infinite Theorem is a standalone game. Recursive Universe and The Probability Engine are independent future projects, not layers of Infinite Theorem. Their descriptions in Section 3 are archived concepts only.
- Target full-game duration: approximately one month for a reasonably engaged player, with 1–2 hours of daily play and periodic check-ins as the regular-player reference profile.
- Mostly active, semi-idle gameplay inspired by Algebraic Progression: automatic production, meaningful frequent decisions, minimal repetitive clicking, progressively unlocked automation, offline progress, and minimal forced waiting.
- Mathematical complexity begins simple and gradually becomes extremely complex; no manual math exercises required.
- Upgrade purchase order should matter early. Players can eventually obtain most or all ordinary upgrades rather than being forced into permanent mutually exclusive paths. Some unlocks are persistent through specified prestige resets. Exact reset scope for each item remains to be designed.
- Repeatable purchases expose **Buy 1** and **Buy Max** only. No Buy 10, Buy 100, or other fixed bulk purchase options. One-time upgrades use a single purchase action. Buy Max means the largest affordable valid quantity under current costs and unlock limits, not a free grant.
- No gameplay implementation until the design is approved.

### 1.2 Proposed upgrade persistence policy

Use explicit reset scopes for every upgrade: run-only, retained through a named lower-layer reset, or retained through all ordinary prestige resets. Higher prestige must not silently revoke an upgrade advertised as permanently retained. Standard upgrades and repeatable variable purchases may reset; prestige upgrades persist through their lower-layer reset; milestones and challenge rewards may preserve specific unlocks. These are proposed defaults, not a finalized reset matrix. A new-game/hard reset is distinct from prestige.

Early choices should be about purchase order, opportunity cost and current strategy. No permanent mutually exclusive upgrade paths are assumed. If reversible specializations are later introduced, specify respec costs and safeguards separately.

### 1.3 Confirmed decisions — v0.3

- Ultimate objective: discover the **Theory of Everything**, a fictional unified mathematical framework connecting the laws discovered throughout the game. This is not a claim to solve a real scientific problem.
- Theorems are permanent mathematical discoveries, not spendable currency or a separate prestige layer. They survive ordinary prestige resets and may establish new relationships, unlock operators or change rules. Exact individual effects and unlock conditions require approval.
- Major prestige resets exchange temporary progress for new progression opportunities while retaining designated knowledge. Previously established Theorems and collected story fragments remain available; temporary resources and purchases may reset. Exact field-level reset rules remain open.
- Include a defined ending upon achieving the Theory of Everything, followed by optional endless progression. The final layer, exact ending conditions and post-game mechanics are not yet designed.
- Full-game target: approximately 30 calendar days for a regular player spending 1–2 hours daily with periodic check-ins. Highly active players (3–4 hours daily, optimized choices) provisionally target 2–3 weeks; casual players (15–30 minutes daily, mostly offline production) provisionally target 1–2 months. These are balancing targets, not verified results. The former 2–5-day release target is withdrawn.
- Use a clean, minimalist, easy-to-read pastel mathematical dashboard with clear hierarchy, legible formulas and high-contrast text. Exact palette and layout remain proposals.
- Include lightweight mysterious, philosophical storytelling through short progression-triggered fragments. Some fragments hint at upcoming mechanics; practical instructions must remain explicit. No lengthy dialogue, mandatory story reading or interruptive cutscenes.
- Maintain a Discovery Journal for Theorems, Fragments and Knowledge (practical mechanical help). Reveal content gradually; previously unlocked entries can be reread.
- Design, simulate, implement and playtest one layer at a time. First playable scope ends at the first prestige requirement, without implementing the Proof economy or executing its reset. Target 40–60 minutes for the first run, pending simulation and playtesting.
- Reserve the more intricate equal-cost upgrade choices for later layers. Early purchase order still matters, but the base layer should remain approachable. Most ordinary upgrades eventually become obtainable.
- Use an internal balancing simulator and human playtesting; the simulator is a developer tool, not a player-facing feature.

## 2. Reference research

Reference: [Algebraic Progression repository](https://github.com/randomtuba/Algebraic-Progression), [playable interface](https://randomtuba.github.io/Algebraic-Progression/), [official changelog](https://randomtuba.github.io/Algebraic-Progression/changelog.html). Reviewed Dec 1, 2026. The changelog identifies v3.0.3, dated Aug 15, 2026.

The original progresses from points, buildings and mathematical variables into Quadratic, Complex and Integration prestige layers. Square Root and other side mechanics alter ordinary progression, and later unlocks include automation, challenges, milestones and an evolving in-game guide. The reference's appeal is the interaction of systems: a reward can change the cost scaling of a prior system, rather than simply multiply production. A series of increasingly automated systems also reduces the burden of repeating old runs. The changelog shows that substantial balancing and quality-of-life work were needed as the game expanded.

[game.js](https://github.com/randomtuba/Algebraic-Progression/blob/glitch/game.js) exposes elapsed-time updates, Decimal operations, variable purchases, and cost scaling that is modified by later rewards. For example, the X cost follows geometric growth whose ratio is reduced by several other systems; conditional challenge modifiers alter the effective cost. Y and Z depend on other variables for affordability. This demonstrates a useful pattern of linked economies. The repository separates systems into directories and includes dedicated save, achievement and textbook files. [save.js](https://github.com/randomtuba/Algebraic-Progression/blob/glitch/save.js) and [index.html](https://github.com/randomtuba/Algebraic-Progression/blob/glitch/index.html) were located. This is a selective inspection, not a complete source audit or completed playthrough; some subdirectory requests failed. No source code, assets, exact upgrade trees or reference formulas are to be reused. The visible repository listing did not establish a reuse license, so treat permission as unverified.

### Phase 1 research completion

Codex inspected the local v3.0.3 reference checkout (branch `glitch`, commit `5502337ad6197388ba7617d78f61083846c62e1d`) and produced `Algebraic_Progression_Reference_Analysis.md` and `Infinite_Theorem_Phase_1_Report.md` on December 1, 2026. Findings include dynamic cost ratios, cross-layer production, distinct reset scopes, milestone-driven automation and progressively revealed help. This was static source inspection, not a full playthrough or numerical strategy simulation; exact reference completion times and optimal purchase sequences remain unknown. Repository-level licensing remains unverified; no reference code or assets may be copied without verified permission. Phase 1 is accepted for proceeding to design, not implementation.

Design lessons:
1. Let new systems change production relationships, resource allocation and costs.
2. Show the next meaningful goal; progressively reveal additional systems.
3. Use milestones to remove obsolete manual work, but retain the underlying economy.
4. Create side challenges that reward understanding rather than waiting alone.
5. Make the current formula and its component bonuses inspectable.
6. Balance reset timing, avoid excessive time walls and implement bulk buying early.

## 3. Concept selection and archived future projects

| Concept | Fantasy | Distinctive mechanic | Sample major progression |
|---|---|---|---|
| A — Infinite Theorem | Discover an ever more powerful mathematical system | Assemble formulas with resource-producing terms, choose operator rules, then prove permanent identities | Expression → Proof → Axiom → optional Continuum |
| B — Recursive Universe | Build a universe out of self-producing structures | Generators create lower generators; select and rewire production paths using limited connections | Construction → Recursion → Fractal → optional Singularity |
| C — The Probability Engine | Manipulate probability distributions to generate increasingly rare outcomes | Allocate probability mass between outcomes; choose distributions and deterministic risk/reward tradeoffs | Experiment → Inference → Certainty → optional Reality |

### A. Infinite Theorem (selected concept; original pitch retained for context)

Begin with clicks that produce Units. Generators supply Units automatically. Later, configure two mathematical operators and their coefficients, unlocking more complex expressions. Proofs allow permanent improvements to the run; Axioms change the rules by which expressions work. Later play is about choosing the best mathematical structure, not endlessly pressing the same button. No algebra homework or solving quizzes is required. The mathematics is the machinery of the game.

### B. Recursive Universe

Begin with particles and fabricators. Higher tiers generate lower tiers rather than only currency. A recursion reset creates Patterns, enabling new production paths and loops with explicit damping. Fractal resets create Seeds used to allocate branching capacity. The player experiments with network topology and depth-versus-width tradeoffs. It is more visually structural than A and requires careful protection against self-amplifying loops and tick-order exploits.

### C. The Probability Engine

Begin with repeatable experiments producing Observations. Probability allocation changes expected output; Inference prestige yields Models that improve allocation and distribution shapes. Certainty prestige yields Laws that change allowed probability rules. Use deterministic expected-value production for routine progress, with seeded randomness only for optional events; never require lucky rolls for major unlocks. Focus on optimization rather than gambling or paid mechanics.

## 4. Proposed experience for Concept A

Infinite Theorem (Concept A) is selected. All detailed mechanics below remain proposals unless explicitly confirmed in Section 1. Target audience: people who enjoy deep incremental games. The final release ends with the Theory of Everything; the number and names of intervening layers remain open. Axiom and Continuum are candidate concepts, not committed release scope.

Core loop: generate → buy → inspect formula → choose a research path → unlock mechanic → prestige → rebuild faster → revisit the old system with a new rule.

| Layer/system | Currency | Purpose | Status |
|---|---|---|---|
| Expression (base) | Units (U) | Purchase variables and repeatable upgrades | Proposed |
| Proof (prestige 1) | Proofs (P) | Persistent perks and deeper discoveries | Proposed |
| Laboratory (side system) | Insight (I) | Challenge rewards and targeted improvements | Proposed |
| Axiom (prestige 2) | Axioms (A) | Change rules, alter old layer behavior | Proposed |
| Continuum (possible prestige 3) | Continuum marks (C) | Rewrite relationships among existing systems | Open; future expansion |

A side system is not simply another required full reset. Laboratory challenges use isolated temporary runs; the ordinary run is frozen and restored afterward. Main prestige layers intentionally reset specified lower-layer state.

## 5. Candidate mathematical economy (not balanced or approved)

### 5.0 Current Phase 2 design direction

The following is the preferred starting hypothesis for Phase 2, superseding the old building-first proposal in 5.1–5.2 for the initial layer. Those older examples are retained as archived brainstorming, not implementation instructions.

- Start with 0 Units, manual +1 Unit per click, first variable costing 5 Units and generating automatic production. Exact starting values are provisional.
- Use approximately 3–4 mathematical variables as the primary producers, rather than conventional buildings. Define purchased levels separately from effective values. Give each variable a distinct role.
- Illustrative formula evolution: `P=a` → `P=a+b` → `P=ab` → `P=abc` → `P=(ab)^c` → `P=(ab)^c M`. These are not approved equations. Ensure transitions do not reduce production, zero out income, or render earlier variables useless; choose suitable scaling and starting effective values.
- Introduce operator discoveries through Theorems where appropriate. Distinguish permanently unlocked relationships from temporary variable levels. Retained operators must function safely after a reset.
- Design a flexible catalog of useful upgrades and milestones; avoid filler merely to reach a numeric quota. More sophisticated equal-price upgrade comparisons belong mainly in later layers.
- Defer the configurable Expression Workbench until the basic progression is enjoyable. Defer detailed Proof rewards, challenges, advanced automation and higher-layer formulas until the first layer is validated.
- End the prototype at first prestige eligibility, showing a clear completion message. No actual reset or future-layer economy is required in this prototype.



### 5.1 Archived v0.2 base game proposal — not current scope

Start with U=0, no generators, and +1 U per click. First generator costs 10 U and produces 1 U/s. No passive production before the first generator; provide keyboard-accessible click and buy controls. Unlock second generator when 5 first generators have been purchased, and third when 3 second generators have been purchased. These unlocks apply to the current run unless a persistent milestone bypasses them.

Let n1,n2,n3 be owned generators. Per-tier next price is `ceil(b_i × r_i^n_i)`. Candidate values:

| Generator | Base cost b | Cost ratio r | Base output/s |
|---|---:|---:|---:|
| Spark | 10 | 1.15 | 1 |
| Array | 100 | 1.18 | 12 |
| Engine | 1,000 | 1.22 | 150 |

Initially all tiers produce U. A later Axiom can change one tier into a producer of virtual lower-tier generators; virtual counts do not count toward owned-level prices or purchase milestones. Base generator output `G = n1 + 12n2 + 150n3`.

Repeatable upgrade Amplify: cost `ceil(50 × 3^m)`, multiplier `M = 2^m`, m starts at 0. Unlock at lifetime U earned in current run ≥50. Apply to both clicks and passive production.

Initial production `U/s = G × M × F × B × K`; click gain `M × F × B × K` (no generator requirement). F, B and K default to 1. F = expression effect; B = Proof effect; K = Axiom effect. Challenge restrictions affect production or price at one named calculation stage. Always show a factor breakdown and exact effect order.

Bulk buying must match the sum of individually rounded prices. Use a geometric closed form only if the rounding convention makes it exact, otherwise bounded correction or another safe method. No negative currencies or double spending.

### 5.2 Archived v0.2 expression workbench proposal — deferred

Proposed unlock: 1,000 cumulative U in current run. Two coefficients a,b start at 1. Upgrade costs `ceil(200 × 2^(a−1))` and `ceil(500 × 2^(b−1))` U respectively. Player chooses one active operator:

- Sum: `F = (a+b)/2` (cheap, reliable, useful early).
- Product: `F = (a×b)^0.6` (rewards balanced coefficient investment; unlock after first Proof).
- Power: `F = a^(1+0.12×log2(b))` (unlocks after a later milestone, encourages specialization).

Switching should initially be free outside challenges. Later operator choices could use slots or conditional restrictions, but do not introduce a cooldown simply to force waiting. At a=8, b=4, Sum=6, Product≈8, Power≈13.2. At a=4,b=4, Power≈5.57, Product≈5.28, Sum=4. These examples illustrate formulas, not evidence of balanced choices. Product and Power need simulation across feasible a/b budgets; if one dominates, introduce different situational effects, cost structures, or restrictions before finalizing. The first operator need not remain the best production choice forever, but should later support some distinct challenge or resource.

### 5.3 Historical Proof reset proposal — deferred

Proposed threshold: 100,000 cumulative Units generated this Proof run (R, not current spendable balance). Award `floor((R/100000)^0.40)` P when eligible. Thus 1e5 → 1 P, 1e6 → 2 P, 1e8 → 15 P. Show current gain, next gain threshold and the precise reset preview. Reset R and all base-run state on confirmation; never award the same R twice.

P is spendable. Track unspent P separately from lifetime P and P earned since the last Axiom. Candidate persistent multiplier `B=(1+P_earned_since_Axiom)^0.5` avoids punishing purchases. Proposed Proof tree: 1 P grants Product; 1 P unlocks generator autobuyers; 2 P grants starting Units; 3 P unlocks Laboratory; 5 P unlocks Power. These are examples, not approved costs or prerequisites. Choose paths and allow meaningful respec only if no currency/achievement duplication is possible.

### 5.4 Historical Laboratory challenges proposal — deferred

Isolated run: preserve normal state, use a documented challenge seed with explicit starting upgrades and restrictions, and disable offline gains in challenge mode at launch. Suspend normal economy until return. On completion restore the original state, then award Insight and record the completion once. Exit without completion gives no reward. No overlapping challenges.

| Challenge | Restriction | Candidate first reward |
|---|---|---|
| Minimalist | Tier 2/3 disabled | 1 Insight |
| Friction | Generator growth ratios raised to 1.5 power | 1 Insight |
| Sum Only | Non-Sum operators disabled | 1 Insight |
| Quiet Laboratory | Manual clicks disabled; start with one Spark | 1 Insight |

Each challenge needs an explicit goal, unlock, starting state, allowed upgrades, success condition and tier scaling in the next revision. Rewards must be non-repeatable for a given tier. Spend I on cross-layer improvements or unlocks; retain completed challenge records through Axiom. Later automation may re-create completed rewards, but cannot repeatedly claim a one-time reward. Optional challenge tiers may increase reward and difficulty with a visible next goal.

### 5.5 Historical Axiom reset proposal — deferred

Candidate unlock: ≥100 P earned since previous Axiom and three distinct challenge completions (retained completions count). Award `floor((P_earned_since_Axiom/100)^0.5)` A. Reset lower-layer balances and Proof upgrades, but retain Insight, challenge records, Axiom upgrades and durable automation configuration. Track A earned lifetime separately from spendable A. Candidate multiplier `K = 1+0.5×A_earned_lifetime`.

Axioms should do more than multiply: choose a rule card, for example Cascade (Engine produces virtual Sparks), Economy (reduce generator cost ratios toward a positive floor), or Synthesis (combine Sum and Product under controlled rules). Final selection costs and numerical effects are deliberately TBD. Provide a clear route to reacquire lost Proof perks; a milestone may preserve autobuyer unlocks permanently. No higher-layer reset may remove the only means to regain an essential unlock.

### 5.6 Future Continuum layer

Not in initial implementation. Could trade accumulated Axioms and mastery of operators for permanent rule slots, making multiple Axiom effects coexist and introducing new interactions across the economy. Avoid designing its threshold or reward until the Proof/Axiom progression is simulated and playtested.

## 6. Proposed reset and persistence matrix

| State | Proof reset | Challenge entry/exit | Axiom reset |
|---|---|---|---|
| Units, run earnings, generators, repeatable upgrades, coefficients | Reset | Snapshot / restore | Reset |
| Proof balance, Proof earned since Axiom, Proof purchases | Keep | Snapshot / restore | Reset |
| Lifetime Proof statistics | Keep | Keep normal record | Keep |
| Insight balance, purchases and completed challenge records | Keep | Apply new reward after restore | Keep |
| Axioms, Axiom purchases, lifetime Axioms | Keep | Snapshot / restore | Keep, add awarded A |
| Automation unlocks | Keep | Apply challenge restrictions | Reset Proof-sourced unlocks unless milestone retains |
| Automation settings and preferences | Keep | Restore | Keep, disabled until re-unlocked |
| Achievements, lifetime statistics, settings | Keep | Restore except challenge completion record | Keep |
| Discovered Theorems and collected Fragments | Keep | Preserve permanent collection; avoid duplicate awards | Keep |

Unlocks derived from cleared purchases must be recomputed. Persistent discovery indicators can remain visible while the actual mechanic is unavailable. Preserve player configuration, but do not execute automation whose unlock is currently missing. Challenge entry/exit and prestige are atomic transactions.

## 7. Progression pacing targets

The first-run schedule is a provisional design target, not a measured result. Phase 2 should propose exact unlock conditions; Phase 3 should test them. Time is elapsed during an engaged session unless explicitly stated otherwise.

| Cumulative milestone | Target | Experience |
|---|---|---|
| First automatic production | 5–15 seconds | Minimal initial clicking |
| First meaningful upgrade | About 1 minute | Immediate purchasing decision |
| Second variable | 2–3 minutes | New relationship |
| First major formula transformation | About 5 minutes | Discover a mathematical law |
| Additional variable | 8–10 minutes | Expand production |
| Variable synergies | 10–15 minutes | Interconnected effects |
| Exponential production | 15–25 minutes | New growth behavior |
| Advanced Expression upgrades | 25–40 minutes | Prepare for prestige |
| First prestige eligibility | 40–60 minutes | End of first playable prototype |
| Theory of Everything ending | Approximately 30 calendar days for regular player | Complete the unified theory |
| Optional post-game | No fixed endpoint | Continue exploring growth |

The previous 2–5-day release endpoint and specific later-layer timing estimates are retired. Layer counts and allocation of the month remain open until earlier layers are tested. The regular, highly active and casual reference profiles are in Section 1.3. Measure decision frequency, not just elapsed time; flag long periods with no meaningful action (especially gaps exceeding 10 minutes early), and investigate shorter stalls as well. Avoid compulsory overnight gates. Automation should reduce repeated work without eliminating meaningful new choices.

## 8. Why old layers stay useful

Axiom rewards change base generator behaviors and Proof formulas. Proof perks still influence subsequent Axiom speed. Challenge Insight can improve both operators and later rule choices. Earlier operators gain specialized roles through challenges and higher-layer constraints. Old currencies retain sinks, but manual purchasing becomes automatic. Later progression must not depend solely on the newest currency. Add at least one backward and one forward dependency for each major layer, and test that changing an early-layer strategy measurably improves a late-layer outcome.

Avoid compulsory repetitive manual resets. An unlocked Proof autobuyer should support minimum reward and rate-based conditions with safe defaults; when passive Proof income is eventually considered, define its interaction with resets and prevent duplicate reward counting.

## 9. UI / quality-of-life (proposed)

Desktop-first responsive layout, functional without sprites or external images. Header: active currency, per-second gain, current milestone and prestige preview. Tabs: Generation, Expressions, Proofs, Laboratory, Axioms, Automation, Statistics, Handbook, Settings. Reveal gameplay tabs as they become relevant. Use a clean light pastel theme, legible numbers and darker text with accessible contrast. Optional dark mode can be considered later. Each buyable shows level, current effect, next effect, cost, affordable state and Buy 1 and Buy Max only for repeatable purchases. Show softcaps and the exact reason an unlock is unavailable. Keep locked content discoverable without spoiling everything.

The Discovery Journal expands with unlocks; its Knowledge section serves as the handbook. Theorems, Fragments and Knowledge are distinct entry types. Include formula breakdowns, clear reset previews, confirmations (option to disable routine ones), purchase time estimates when meaningful, challenge descriptions, hotkeys, accessible keyboard navigation and reduced motion. No ads, purchases, login, daily streak obligations, or artificial paid speedups in the proposed first release.

### 9.1 Proposed pastel palette and presentation

| Role | Candidate color |
|---|---|
| Primary currency / lavender | #C5B5E8 |
| Variables / pastel blue | #B8D3F2 |
| Production / mint | #B8DFC9 |
| Upgrades / peach | #F6D3B1 |
| Special mechanics / pink | #EBC2D3 |
| Theorems / buttercream | #F5E5AF |
| Background / off-white | #FAFAFD |
| Borders / soft gray | #E5E3ED |
| Primary text / slate purple | #514B69 |

Palette values are illustrative, not locked. Use pastel colors mainly for surfaces and accents; verify contrast and do not rely on color alone to convey affordability or status. Start with only relevant controls. Show currency, production per second, current formula, variable levels and Buy 1 / Buy Max. Reveal upgrades and the journal as discoveries occur. No artwork is required. Avoid clutter, excessive animation and spoilers.

## 10. Proposed technical architecture

- Static browser app: TypeScript, Vite, Vue 3 (or equivalent simple component UI), CSS. No backend or database required. Deploy on static hosting such as GitHub Pages, subject to host terms. Work locally before public release.
- Large-number library: break_eternity.js ([npm](https://www.npmjs.com/package/break_eternity.js), [upstream](https://github.com/Patashu/break_eternity.js)). Pin the selected dependency; verify and retain license notices. This is a recommendation for our game, not a verified claim about the exact reference dependency. Use Decimal values for economic quantities and avoid native-number conversion beyond safe bounded values. Format scientific/engineering and layered exponents.
- Single authoritative state and pure economy functions independent of the UI. Commands perform atomic buy, reset, challenge entry/completion, and respec validation. UI reads derived values; never computes a conflicting formula. Stable IDs for content.
- Data-driven definitions for generators, upgrades, unlocks, milestones and challenges. Keep costs/effects centralized and testable. Separate modules for base economy, prestiges, challenges, automation, persistence, simulation and UI.
- Proposed simulation tick of 100 ms for live production; UI refresh independent of economy; elapsed wall time drives progress rather than frame count. Snapshot inputs before simultaneous generation. Offline simulation: default cap 24 hours (proposed), use the same deterministic engine with efficient batching, preserve event order and affordability; stop at unsupported decisions and report limitations. Do not auto-prestige unless opted in. Background tabs and resume cannot credit the same time twice.
- Versioned local save; autosave every 15 seconds and at important actions; last-known-good backup, import/export JSON file, validate and migrate imports, protect against corruption and invalid numeric state. No account sync initially. Users should be warned clearing browser data may erase local saves.
- Unit/integration tests (e.g., Vitest) and browser tests (e.g., Playwright); commit lockfile; no copied reference code or assets. Add a README and reproducible local launch command when implementation is authorized.

## 11. Automated balancing framework (proposed requirements)

The simulator runs the same economy engine as the browser game, without rendering. Inputs: game content version, starting save, player policy, time budget, click rate, check-in schedule and random seed if relevant. Fixed step is the reference; optimized time jumps are accepted only after comparison against it. Report effective rate, timestamps, unlocks, purchases, reset gains and idle gaps.

The simulator is an internal headless testing tool that can advance game time faster than real time. It must share the authoritative game logic rather than maintain a second independent set of production formulas. Simulation measures pacing and arithmetic, not enjoyment; human playtesting remains mandatory.

Test policies: active (e.g., 3 clicks/sec until automation, decisions every few seconds), idle (brief setup then checks hourly), hybrid (10-minute sessions plus offline), greedy payback optimizer, prestige early, prestige late, challenge focused, and deliberate poor-but-recoverable choices. Simulate 10 minutes, 1 hour, 8 hours, 24 hours, 72 hours, 7 days, 14 days and 30 days. Compare deterministic runs and fixed seeds. Do not assume all real players optimize perfectly.

Outputs: milestone time table by policy; currency and production curves (log scale); purchase payback distributions; time without meaningful unlock; optimal reset windows vs naive timings; domination analysis for operators/upgrades; effects of +/-10% and +/-20% balance changes; late-game dependence on prior systems; report of dead ends, numerical instability, excessive automation loops and exploit candidates.

Acceptance checks before each release: no negative or invalid currency, no purchase before unlock, buy max equals reference buying, prestige award exactly once, reset matrix honored, save round-trip preserves numbers, offline/online equivalence within documented tolerance, challenges restore normal state, and all mandatory milestones reachable by reasonable strategies. For choice balancing, demonstrate at least two situations where each major alternative is useful or revise it. Report pacing deviations against Section 7; do not quietly adjust approved parameters to force a pass.

## 12. Roadmap and approval gates

| Phase | Scope | Exit requirement |
|---|---|---|
| 0 — completed | Collaborative brainstorming and GDD | Concept and initial goals selected |
| 1 — completed | Codex reference research and project familiarization | Both research reports reviewed; limitations recorded |
| 2 — next | Expression design: variables, formulas, costs, upgrades, Theorems, opening, fragments, UI, prestige eligibility | Owner approves the Layer 0 specification |
| 3 | Numerical simulation of Layer 0 | Report reproducible pacing, strategy comparisons, invariants and proposed balance adjustments; owner approves |
| 4 | Implement approved Expression layer, shared engine, save/load and UI | Tests pass; prototype stops at first prestige eligibility |
| 5 | Human playtesting and balancing | Owner plays from new game to endpoint and approves changes |
| 6 | Proof layer design | Define reward, reset scope, retained knowledge and new choices only after Layer 0 approval |
| 7+ | Implement, test and extend subsequent layers individually | Repeat approval gates; define ending and release scope as development advances |

Implementation phases are blocked until explicitly authorized. Codex receives the master GDD and exact approved scope. After each implementation stage it reports files modified, tests executed and actual results, known issues, design discrepancies and proposed balance changes. It must not expand scope or implement future ideas on its own.

## 13. Open decisions for the owner

Resolved: project identity; approximate one-month duration and reference activity profile; active semi-idle gameplay; Buy 1 / Buy Max; permanent Theorems; mystery storytelling; Theory of Everything ending with optional endless progression; clean pastel visual direction; one-layer-at-a-time workflow.

Open for Phase 2: exact currency and variable specifications; formula evolution; upgrade costs and effects; milestone and Theorem requirements; first prestige eligibility; per-item persistence; initial journal entries; exact UI layout; offline cap and time accounting; simulation schedules and acceptance thresholds. Open for later phases: Proof economy, challenge design, automation scope, number and names of major layers, ending implementation and optional endless mechanics. The final identity of the mysterious message sender remains undecided.

## 14. Change log

| Version | Date | Change | Approval |
|---|---|---|---|
| 0.1 | 2026-12-01 | Established goals, reference analysis, three concepts, candidate A mechanics, timing targets, architecture, simulator and roadmap | Goals confirmed in request; all new design details proposed |
| 0.2 | 2026-12-01 | Selected Infinite Theorem; confirmed one-month target, active semi-idle play, gradual complexity, upgrade persistence and Buy 1 / Buy Max only | Owner approved direction; numeric mechanics remain proposed |
| 0.3 | 2026-12-01 | Incorporated Phase 1 review, Theory of Everything objective, permanent Theorems, reference player profiles, defined ending and optional endless play, pastel UI, mystery story and journal; retired old pacing target and revised roadmap | Owner approved direction; example narrative, formulas, exact values and final revelation remain proposed |

## 15. Narrative and discovery design

### 15.1 Confirmed narrative direction

Infinite Theorem is a minimalist mathematical mystery. The player begins with almost nothing and gradually discovers the fundamental laws of a mysterious mathematical universe. Mathematical knowledge accumulates even when temporary resources are lost. The final objective is to unify the discovered laws into the Theory of Everything. The story is optional to read, philosophical and mysterious, and unfolds through discoveries rather than traditional characters or lengthy scenes.

The preferred premise combines the Unknown Universe and Unfinished Theorem concepts: mysterious messages from an unknown source appear as the player progresses. The player's questions evolve from “Where am I?” to “Why are these laws connected?” and ultimately “What lies beyond the unified theory?” The exact origin of the messages is not established canon.

### 15.2 Proposed opening

> Before everything, there was nothing.
>
> And then, there was one.

A minimal introduction with the title, a single number and a Begin Discovery action is proposed. The player may proceed immediately; do not require reading, animation or a cutscene before playing.

### 15.3 Proposed Expression fragments

These are draft text and thematic triggers, not approved numeric unlocks. Phase 2 should refine approximately five to eight entries alongside actual progression rules.

| ID | Proposed trigger | Draft fragment | Purpose |
|---|---|---|---|
| F-001 | Beginning | Every infinity begins somewhere. Yours begins with one. | Introduce discovery |
| F-002 | First variable | A single quantity can grow. But what happens when another is introduced? | Hint at variable b |
| F-003 | Addition discovered | Combining quantities is only the beginning. There are stronger relationships waiting to be found. | Hint at multiplication |
| F-004 | Multiplication discovered | Growth no longer follows a straight line. Perhaps the rules themselves can be changed. | Hint at exponential production |
| F-005 | Mid-layer discovery | You are not creating the laws. You are remembering them. | Deepen mystery |
| F-006 | Approaching prestige | Knowledge is not measured by what you possess, but by what remains when everything is taken away. | Hint at retained knowledge |
| F-007 | First prestige eligibility | You have discovered how numbers grow. But growth alone cannot explain existence. Let go of what you have accumulated. Keep what you have learned. The first Proof awaits. | Tease next layer without implementing it |

Narrative hints complement explicit unlock requirements and descriptions; no player must decode a cryptic message to progress. Fragments should appear unobtrusively, remain rereadable and not block gameplay. No replay spam on repeated prestige; collected entries are persistent.

### 15.4 Discovery Journal and Theorems

| Section | Purpose | Persistence |
|---|---|---|
| Theorems | Permanent fictional mathematical laws with real gameplay effects | Retained through ordinary prestige |
| Fragments | Short narrative discoveries and subtle hints | Retained through ordinary prestige |
| Knowledge | Clear practical explanations of unlocked mechanics and formulas | Previously learned entries remain readable; distinguish currently available mechanics |

Candidate Theorems: The Origin (`P=a`), Additive Harmony (`P=a+b`), Multiplicative Synergy (`P=ab`), and later a law introducing exponents. Names, formulas, conditions and rewards are illustrative. A Theorem is not merely a badge or generic multiplier: it should establish a meaningful relationship, enable an operator or change a rule. These are fictional game laws rather than formal real-world mathematical theorems. Players never need to produce a written proof or solve a math exercise. Define how retained laws interact with reset variables and prevent duplicate awards.

### 15.5 Long-term mystery and ending — proposed narrative arc

Expression: discover the first relationships. Proof: learn the distinction between temporary resources and enduring knowledge. Intermediate progression: uncover connections between seemingly independent laws. Advanced progression: reveal inconsistencies or missing pieces. Final progression: unify all discoveries into the Theory of Everything and resolve the core mystery. Optional post-game: continue mathematical exploration beyond the ending. These are narrative beats, not fixed layer names or requirements.

Possible revelation (unapproved): the messages were written by the player in an earlier iteration of the mathematical universe, and previous iterations failed to finish the unified theory. Prestige could be thematically connected to this cycle. Do not establish this twist, its mechanics or its ending as canon until approved. No final story or higher-layer implementation is required for Phase 2.

**Next design session:** Phase 2 — design Layer 0 from a new game to first prestige eligibility, including initial Theorems, journal, opening and short narrative fragments. Keep numerical balancing for Phase 3, then implement and playtest the approved first layer before designing Proof. No production code is authorized yet.

