# Infinite Theorem
## Master Game Design Document — v0.2

**Date:** December 1, 2026  
**Status:** Phase 1 — brainstorming; implementation not authorized  
**Working title:** Infinite Theorem  
**Scope:** Standalone project, unrelated to Bellhaven

## 0. Design governance

The player experience and mechanics are designed collaboratively before implementation. The owner approves design choices; ChatGPT helps develop and maintain this specification; Codex implements and tests approved specifications. A proposal is not an approved requirement. No game code has been created in this phase.

Status vocabulary: **Confirmed** = explicitly requested by owner; **Proposed** = awaiting approval; **Open** = needs a decision; **Validated** = tested against agreed acceptance criteria. Give finalized mechanics stable IDs (e.g., GEN-01, PRE-01, CH-01). Record amendments in the change log, preserve earlier versions in Git, and never silently change an approved formula. If a rule is ambiguous or contradictory, Codex should report it rather than invent behavior. All figures in this revision are starting hypotheses, not a balanced economy.

## 1. Confirmed project goals

- Original mathematical browser-based incremental/idle game, inspired by Algebraic Progression by randomtuba, not a clone or reskin.
- Very large numbers, interdependent currencies, generators, repeatable upgrades, meaningful upgrade choices, multiple prestige layers, progressive automation and challenges with persistent rewards.
- Early mechanics remain useful later. New systems introduce new decisions and not merely bigger multipliers.
- Active and idle play both matter; discovery is gradual and excessive repetitive grinding is avoided.
- Clean responsive interface; no paid service or external server required for basic single-player use.
- Design before development. No implementation until approval.

### 1.1 Confirmed decisions — v0.2

- Infinite Theorem is a standalone game. Recursive Universe and The Probability Engine are independent future projects, not layers of Infinite Theorem. Their descriptions in Section 3 are archived concepts only.
- Target full-game duration: approximately one month for a reasonably engaged player, with the reference activity schedule to be defined before balancing.
- Mostly active, semi-idle gameplay inspired by Algebraic Progression: automatic production, meaningful frequent decisions, minimal repetitive clicking, progressively unlocked automation, offline progress, and minimal forced waiting.
- Mathematical complexity begins simple and gradually becomes extremely complex; no manual math exercises required.
- Upgrade purchase order should matter early. Players can eventually obtain most or all ordinary upgrades rather than being forced into permanent mutually exclusive paths. Some unlocks are persistent through specified prestige resets. Exact reset scope for each item remains to be designed.
- Repeatable purchases expose **Buy 1** and **Buy Max** only. No Buy 10, Buy 100, or other fixed bulk purchase options. One-time upgrades use a single purchase action. Buy Max means the largest affordable valid quantity under current costs and unlock limits, not a free grant.
- No gameplay implementation until the design is approved.

### 1.2 Proposed upgrade persistence policy

Use explicit reset scopes for every upgrade: run-only, retained through a named lower-layer reset, or retained through all ordinary prestige resets. Higher prestige must not silently revoke an upgrade advertised as permanently retained. Standard upgrades and repeatable variable purchases may reset; prestige upgrades persist through their lower-layer reset; milestones and challenge rewards may preserve specific unlocks. These are proposed defaults, not a finalized reset matrix. A new-game/hard reset is distinct from prestige.

Early choices should be about purchase order, opportunity cost and current strategy. No permanent mutually exclusive upgrade paths are assumed. If reversible specializations are later introduced, specify respec costs and safeguards separately.

## 2. Reference research

Reference: [Algebraic Progression repository](https://github.com/randomtuba/Algebraic-Progression), [playable interface](https://randomtuba.github.io/Algebraic-Progression/), [official changelog](https://randomtuba.github.io/Algebraic-Progression/changelog.html). Reviewed Dec 1, 2026. The changelog identifies v3.0.3, dated Aug 15, 2026.

The original progresses from points, buildings and mathematical variables into Quadratic, Complex and Integration prestige layers. Square Root and other side mechanics alter ordinary progression, and later unlocks include automation, challenges, milestones and an evolving in-game guide. The reference's appeal is the interaction of systems: a reward can change the cost scaling of a prior system, rather than simply multiply production. A series of increasingly automated systems also reduces the burden of repeating old runs. The changelog shows that substantial balancing and quality-of-life work were needed as the game expanded.

[game.js](https://github.com/randomtuba/Algebraic-Progression/blob/glitch/game.js) exposes elapsed-time updates, Decimal operations, variable purchases, and cost scaling that is modified by later rewards. For example, the X cost follows geometric growth whose ratio is reduced by several other systems; conditional challenge modifiers alter the effective cost. Y and Z depend on other variables for affordability. This demonstrates a useful pattern of linked economies. The repository separates systems into directories and includes dedicated save, achievement and textbook files. [save.js](https://github.com/randomtuba/Algebraic-Progression/blob/glitch/save.js) and [index.html](https://github.com/randomtuba/Algebraic-Progression/blob/glitch/index.html) were located. This is a selective inspection, not a complete source audit or completed playthrough; some subdirectory requests failed. No source code, assets, exact upgrade trees or reference formulas are to be reused. The visible repository listing did not establish a reuse license, so treat permission as unverified.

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

### A. Infinite Theorem (recommended starting direction)

Begin with clicks that produce Units. Generators supply Units automatically. Later, configure two mathematical operators and their coefficients, unlocking more complex expressions. Proofs allow permanent improvements to the run; Axioms change the rules by which expressions work. Later play is about choosing the best mathematical structure, not endlessly pressing the same button. No algebra homework or solving quizzes is required. The mathematics is the machinery of the game.

### B. Recursive Universe

Begin with particles and fabricators. Higher tiers generate lower tiers rather than only currency. A recursion reset creates Patterns, enabling new production paths and loops with explicit damping. Fractal resets create Seeds used to allocate branching capacity. The player experiments with network topology and depth-versus-width tradeoffs. It is more visually structural than A and requires careful protection against self-amplifying loops and tick-order exploits.

### C. The Probability Engine

Begin with repeatable experiments producing Observations. Probability allocation changes expected output; Inference prestige yields Models that improve allocation and distribution shapes. Certainty prestige yields Laws that change allowed probability rules. Use deterministic expected-value production for routine progress, with seeded randomness only for optional events; never require lucky rolls for major unlocks. Focus on optimization rather than gambling or paid mechanics.

## 4. Proposed experience for Concept A

Infinite Theorem (Concept A) is selected. All detailed mechanics below remain proposals unless explicitly confirmed in Section 1. Target audience: people who enjoy deep incremental games. The suggested initial release ends with the third major system (Axiom); Continuum is an expansion idea, not required scope.

Core loop: generate → buy → inspect formula → choose a research path → unlock mechanic → prestige → rebuild faster → revisit the old system with a new rule.

| Layer/system | Currency | Purpose | Status |
|---|---|---|---|
| Expression (base) | Units (U) | Purchase generators and repeatable upgrades | Proposed |
| Proof (prestige 1) | Proofs (P) | Persistent perks and new operators | Proposed |
| Laboratory (side system) | Insight (I) | Challenge rewards and targeted improvements | Proposed |
| Axiom (prestige 2) | Axioms (A) | Change rules, alter old layer behavior | Proposed |
| Continuum (possible prestige 3) | Continuum marks (C) | Rewrite relationships among existing systems | Open; future expansion |

A side system is not simply another required full reset. Laboratory challenges use isolated temporary runs; the ordinary run is frozen and restored afterward. Main prestige layers intentionally reset specified lower-layer state.

## 5. Candidate mathematical economy (not balanced or approved)

### 5.1 Base game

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

### 5.2 Expression workbench

Proposed unlock: 1,000 cumulative U in current run. Two coefficients a,b start at 1. Upgrade costs `ceil(200 × 2^(a−1))` and `ceil(500 × 2^(b−1))` U respectively. Player chooses one active operator:

- Sum: `F = (a+b)/2` (cheap, reliable, useful early).
- Product: `F = (a×b)^0.6` (rewards balanced coefficient investment; unlock after first Proof).
- Power: `F = a^(1+0.12×log2(b))` (unlocks after a later milestone, encourages specialization).

Switching should initially be free outside challenges. Later operator choices could use slots or conditional restrictions, but do not introduce a cooldown simply to force waiting. At a=8, b=4, Sum=6, Product≈8, Power≈13.2. At a=4,b=4, Power≈5.57, Product≈5.28, Sum=4. These examples illustrate formulas, not evidence of balanced choices. Product and Power need simulation across feasible a/b budgets; if one dominates, introduce different situational effects, cost structures, or restrictions before finalizing. The first operator need not remain the best production choice forever, but should later support some distinct challenge or resource.

### 5.3 Proof reset

Proposed threshold: 100,000 cumulative Units generated this Proof run (R, not current spendable balance). Award `floor((R/100000)^0.40)` P when eligible. Thus 1e5 → 1 P, 1e6 → 2 P, 1e8 → 15 P. Show current gain, next gain threshold and the precise reset preview. Reset R and all base-run state on confirmation; never award the same R twice.

P is spendable. Track unspent P separately from lifetime P and P earned since the last Axiom. Candidate persistent multiplier `B=(1+P_earned_since_Axiom)^0.5` avoids punishing purchases. Proposed Proof tree: 1 P grants Product; 1 P unlocks generator autobuyers; 2 P grants starting Units; 3 P unlocks Laboratory; 5 P unlocks Power. These are examples, not approved costs or prerequisites. Choose paths and allow meaningful respec only if no currency/achievement duplication is possible.

### 5.4 Laboratory challenges

Isolated run: preserve normal state, use a documented challenge seed with explicit starting upgrades and restrictions, and disable offline gains in challenge mode at launch. Suspend normal economy until return. On completion restore the original state, then award Insight and record the completion once. Exit without completion gives no reward. No overlapping challenges.

| Challenge | Restriction | Candidate first reward |
|---|---|---|
| Minimalist | Tier 2/3 disabled | 1 Insight |
| Friction | Generator growth ratios raised to 1.5 power | 1 Insight |
| Sum Only | Non-Sum operators disabled | 1 Insight |
| Quiet Laboratory | Manual clicks disabled; start with one Spark | 1 Insight |

Each challenge needs an explicit goal, unlock, starting state, allowed upgrades, success condition and tier scaling in the next revision. Rewards must be non-repeatable for a given tier. Spend I on cross-layer improvements or unlocks; retain completed challenge records through Axiom. Later automation may re-create completed rewards, but cannot repeatedly claim a one-time reward. Optional challenge tiers may increase reward and difficulty with a visible next goal.

### 5.5 Axiom reset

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

Unlocks derived from cleared purchases must be recomputed. Persistent discovery indicators can remain visible while the actual mechanic is unavailable. Preserve player configuration, but do not execute automation whose unlock is currently missing. Challenge entry/exit and prestige are atomic transactions.

## 7. Progression pacing targets

The times below are untested design targets for cumulative elapsed play (active/idle mixed; not guaranteed completion times). The first 10 minutes should feel busy; later runs should increasingly support idle play.

| Cumulative milestone | Target | Experience |
|---|---|---|
| First generator | 5–15 seconds active | Immediate payoff |
| Second generator and first upgrade | 1–3 minutes | First meaningful buying decisions |
| Workbench | 5–10 minutes | Learn the first formula |
| First Proof | 20–40 minutes | Reset with a meaningful choice |
| Initial automation | 30–60 minutes | Reduce repeated buying |
| Laboratory | 1–3 hours | Alternate play goals |
| Axiom | 8–16 hours | Change production rules |
| Initial release endpoint | 2–5 days mixed play | Master multiple interconnected systems |
| Optional Continuum | TBD | Expansion only |

Desired pacing: first rebuild after Proof materially faster than first run; once a task is mastered, offer automation or skip repetitive steps. Flag stretches exceeding 10 minutes of no meaningful decision during the early active game. Do not force players to leave the game overnight just to clear a poorly scaled gate. Long-term goals can take longer if multiple useful paths remain available. Target approximately 30 calendar days for an engaged semi-idle player; the exact reference play schedule and release scope remain open. Earlier timing estimates are provisional and must be reconciled with this target.

## 8. Why old layers stay useful

Axiom rewards change base generator behaviors and Proof formulas. Proof perks still influence subsequent Axiom speed. Challenge Insight can improve both operators and later rule choices. Earlier operators gain specialized roles through challenges and higher-layer constraints. Old currencies retain sinks, but manual purchasing becomes automatic. Later progression must not depend solely on the newest currency. Add at least one backward and one forward dependency for each major layer, and test that changing an early-layer strategy measurably improves a late-layer outcome.

Avoid compulsory repetitive manual resets. An unlocked Proof autobuyer should support minimum reward and rate-based conditions with safe defaults; when passive Proof income is eventually considered, define its interaction with resets and prevent duplicate reward counting.

## 9. UI / quality-of-life (proposed)

Desktop-first responsive layout, functional without sprites or external images. Header: active currency, per-second gain, current milestone and prestige preview. Tabs: Generation, Expressions, Proofs, Laboratory, Axioms, Automation, Statistics, Handbook, Settings. Reveal gameplay tabs as they become relevant. Use a clean dark/light theme and legible numbers. Each buyable shows level, current effect, next effect, cost, affordable state and Buy 1 and Buy Max only for repeatable purchases. Show softcaps and the exact reason an unlock is unavailable. Keep locked content discoverable without spoiling everything.

Handbook expands with unlocks. Include formula breakdowns, clear reset previews, confirmations (option to disable routine ones), purchase time estimates when meaningful, challenge descriptions, hotkeys, accessible keyboard navigation and reduced motion. No ads, purchases, login, daily streak obligations, or artificial paid speedups in the proposed first release.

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

Test policies: active (e.g., 3 clicks/sec until automation, decisions every few seconds), idle (brief setup then checks hourly), hybrid (10-minute sessions plus offline), greedy payback optimizer, prestige early, prestige late, challenge focused, and deliberate poor-but-recoverable choices. Simulate 10 minutes, 1 hour, 8 hours, 24 hours, 72 hours, 7 days, 14 days and 30 days. Compare deterministic runs and fixed seeds. Do not assume all real players optimize perfectly.

Outputs: milestone time table by policy; currency and production curves (log scale); purchase payback distributions; time without meaningful unlock; optimal reset windows vs naive timings; domination analysis for operators/upgrades; effects of +/-10% and +/-20% balance changes; late-game dependence on prior systems; report of dead ends, numerical instability, excessive automation loops and exploit candidates.

Acceptance checks before each release: no negative or invalid currency, no purchase before unlock, buy max equals reference buying, prestige award exactly once, reset matrix honored, save round-trip preserves numbers, offline/online equivalence within documented tolerance, challenges restore normal state, and all mandatory milestones reachable by reasonable strategies. For choice balancing, demonstrate at least two situations where each major alternative is useful or revise it. Report pacing deviations against Section 7; do not quietly adjust approved parameters to force a pass.

## 12. Roadmap and approval gates

| Phase | Scope | Exit requirement |
|---|---|---|
| D1 | Reference research, concepts, draft design | Concept selected; release scope remains open |
| D2 (next) | Base loop, full price/output formulas, UI flow, balance targets | Owner approves every base mechanic and starting values |
| D3 | Prestige 1, tree, automation, challenge rules, reset matrix | Owner approves rules and dependencies |
| D4 | Axiom, release endpoint, cross-layer balance, edge cases | Owner approves complete scoped specification |
| I1 | Implement shared engine, base UI, saving, simulator | Tests + first 30-minute playtest |
| I2 | Implement Proof, automation, Laboratory | Pacing and reset tests, owner playtest |
| I3 | Implement Axiom and release content | End-to-end tests and balancing report |
| I4 | Accessibility, polish, deployment | Owner approves release; document any remaining issues |

Implementation phases are blocked until explicitly authorized. Codex receives the master GDD and exact approved scope. After each implementation stage it reports files modified, tests executed and actual results, known issues, design discrepancies and proposed balance changes. It must not expand scope or implement future ideas on its own.

## 13. Open decisions for the owner

1. Resolved: Infinite Theorem selected; the other two concepts are independent future projects.
2. Should mathematics itself be the theme, or should it power a more concrete fantasy?
3. Resolved: approximately one month; define the reference player schedule for simulations.
4. Resolved: mostly active semi-idle, with automatic production and progressively unlocked automation; offline cap remains open.
5. How much strategic complexity vs convenience, and how many currencies at a time?
6. Visual tone: minimalist spreadsheet-like, polished dashboard, or lightly animated diagrams?
7. Number of major prestige layers in initial release (current proposal has two resets plus a side system; third reset deferred).
8. Whether to have a finite ending, endless mode, or both.

## 14. Change log

| Version | Date | Change | Approval |
|---|---|---|---|
| 0.1 | 2026-12-01 | Established goals, reference analysis, three concepts, candidate A mechanics, timing targets, architecture, simulator and roadmap | Goals confirmed in request; all new design details proposed |

| 0.2 | 2026-12-01 | Selected Infinite Theorem; confirmed one-month target, active semi-idle play, gradual complexity, upgrade persistence and Buy 1 / Buy Max only | Owner approved direction; numeric mechanics remain proposed |

**Next design session:** fully design the first 30–60 minutes of Expression gameplay before committing higher-layer formulas. No game implementation yet.
