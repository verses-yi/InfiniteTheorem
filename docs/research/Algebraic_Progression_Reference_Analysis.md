# Algebraic Progression — Reference Analysis

**Research date:** 2026-12-01  
**Purpose:** design research for Infinite Theorem. This document describes the inspected reference; it does not authorize reuse of its code, assets, text, catalog, or distinctive formulas.

## Provenance, version, and limits

| Item | Finding |
|---|---|
| Repository | [randomtuba/Algebraic-Progression](https://github.com/randomtuba/Algebraic-Progression) |
| Playable site | [randomtuba.github.io/Algebraic-Progression](https://randomtuba.github.io/Algebraic-Progression/) |
| Local copy | `C:\AI\InfiniteTheorem\Algebraic-Progression`, now a Git checkout; no source modifications observed |
| Branch / commit | `glitch` at `5502337ad6197388ba7617d78f61083846c62e1d` |
| Commit date / subject | `2026-08-23T20:10:56-05:00` — `Update v3.0.3 Fix 3` |
| Version | `v3.0.3`, stated by `game.js` and the HTML document title |
| Dated source evidence | Changelog identifies v3.0.3 dated 2026-08-15. The repository itself was not fetched or refreshed during this inspection. |
| License | No repository-level LICENSE/COPYING file or license declaration was found in the checked-out tree. The game's license remains unverified; do not reuse code or assets without explicit permission or a verified applicable license. Third-party utilities have their own notices; those do not license the game's original content. |

This is a static source inspection, not a complete playthrough, exhaustive audit, or performance/security audit. The code is a large browser application with a substantial cross-file global namespace. It was not executed in a browser for this report. Source facts are distinguished from design interpretation; progression times and optimal play are not inferred from formulas alone. The checkout has no reported working-tree changes; it was not modified during this research update.

## Architecture and system relationships

The game is a browser application built largely from JavaScript globals. `index.html` loads a local `break_eternity.js` Decimal implementation, formatting and notification utilities, Vue 2.6.12 and jQuery from CDNs, then `save.js`, `game.js`, and many layer modules as deferred scripts. The page contains a large amount of Vue-bound interface markup. This is a modular-by-file architecture, but not a strongly isolated module architecture: modules share `player`, `tmp`, global functions, and layer objects.

### Initialization, state, and update flow

`save.js` defines `start()`, which builds the initial `player` object with Decimal currencies, arrays of generator counts, settings, prestige state, timers, challenges, and layer records. It also defines persistence, import/export, offline accounting, autosave and resets. `game.js` defines `tmp` for derived/transient state and identifies itself in its header as the home of the main loop, autobuyers, core formulas, navigation and hotkeys.

`mainLoop()` in `game.js` uses elapsed wall-clock time (`(Date.now()-player.lastTick)/1000`) rather than assuming a fixed frame duration. The loop calculates `diff`, advances `lastTick`, updates time statistics, adds production to currencies, runs automation and layer updates, checks unlocks/challenges/notifications, and schedules the next frame with `requestAnimationFrame`. The update path calls many systems in a fixed sequence. This accommodates browser frame variation but makes ordering and interactions important: production, autobuying, prestige conditions, and derived state must be read together to understand a mechanic.

`player` is the persisted source of truth; `tmp` holds non-save state. Layer files define functions and content objects such as `BUYABLES`, upgrade tables, challenges, milestones, and prestige operations. The UI binds to these global objects and is updated through Vue/render helpers. Formulas therefore live near their feature in some files and in `game.js` in others; this is flexible for a mature game but raises discoverability and regression costs.

### Key source map

| Concern | Files / functions and relationship |
|---|---|
| HTML, navigation, UI | `index.html` contains the app shell and extensive tab/subtab UI; `game.js` includes tab and challenge-header logic; CSS is in `style.css` and `style-dark.css`. |
| Initialization and save schema | `save.js`: `start()` creates default player data; `load()` and `save()` handle state; import/export and reset helpers are in the same file. |
| Main tick and production | `game.js`: `mainLoop()` computes elapsed time and applies production/update calls; `pps()` and layer-specific effects aggregate production. |
| Base buildings and functions | `normal/buyables.js`: `BUYABLES` defines costs, effects, displays, and unlock predicates; `normal/upgrades.js` defines ordinary upgrades; `normal/simulation.js` contains recursive/simulated point and essence calculations. |
| Large numbers / notation | `utils/break_eternity.js` supplies Decimal arithmetic; `utils/format.js` formats values. `game.js` and layer modules use Decimal operations throughout. |
| Quadratic prestige | `quadratic/prestige.js`: `goQuadratic()` handles reset and award; adjacent files define upgrades, challenges, coordinate-plane and square-root systems. |
| Complex prestige and milestones | `complex/prestige.js`: `goComplex()` and `complexesGain()`; `complex/milestones.js`, `comp-upgs.js`, `comp-challenges.js`, `complex-plane.js`, and `z-lab.js` extend the layer. |
| Further prestige / systems | `y-quadratic/prestige.js`, `integration/integ-prestige.js`, `sinusoidal/sin-prestige.js`; folders hold their related upgrades, challenges, automation and mechanics. `lost-integration/` implements an alternate/reset world with parallel variants. |
| Textbook and achievements | `textbook.js`, `achievements.js`; `game.js` also holds textbook topic metadata and triggers. |
| Automation | `game.js:updateAuto()` contains many purchase and prestige automation paths; `integration/automation-core.js` provides a later programmable automation system. Layer modules expose additional automators. |
| Changelog/version evidence | `changelog.html`; `game.js` `versionNumber`; `index.html` title. |

### Game initialization and save/load

The initial state is not just currencies: it includes UI selection, settings, timers, statistics, unlock flags, arrays of upgrades and autobuyers, and nested records for later layers. `load()` overlays persisted data on a fresh `start()` state, which is a common way to supply defaults for newer fields. The save subsystem supports browser storage, export/import, autosave controls and offline progress. The changelog records historical fixes for save migrations, offline behavior, buy-max errors, and timing bugs. Those fixes are useful evidence that bulk purchase, time accounting and evolving save schemas require sustained QA.

## Progression map

The source and in-game textbook metadata show a broad chain of main layers plus side systems. Exact unlock thresholds and every reward are distributed across files; this map describes verified structural relationships, not a complete numeric walkthrough.

```mermaid
flowchart TD
  N[Normal: Points, Buildings, Variables, Functions] --> Q[Quadratic: x² / Root Essence]
  Q --> C[Complex: Complexes, i, milestones]
  C --> Y[Y-Quadratic]
  Y --> P[Polynomials / Synthetic Division]
  P --> I[Integration]
  I --> S[Sinusoidal / trigonometry]
  S --> H[Hypercomplex systems]
  I --> L[Lost Integration alternate world]
  Q -. side mechanics .-> R[Square Root, Coordinate Plane, challenges]
  C -. side mechanics .-> Z[Z Lab, Complex Plane, Complex Challenges]
  Y -. side mechanics .-> V[Variable Synthesizer, Y Challenges]
  I -. side mechanics .-> T[Number Sets, Temporal Plane, Automation Core, The Limit, derivatives]
  S -. side mechanics .-> U[Unit Circle, Pythagorean Triples]
  L --> LL[World-specific generators, resets, challenges, milestones]
```

The progression is not a simple chain of identical resets. At early stages, the normal economy drives ordinary purchases; Quadratic prestige resets much of it for a new currency and unlocks additional mechanics. Complex progression adds its own currencies and milestone gates, then later systems add alternative formulas, challenges, parallel progression and cross-layer automation. Integration is a large expansion with multiple side systems and prestige-like modes. Lost Integration is a parallel/alternate world with its own reset and mechanics, not merely another multiplier tier. Some systems unlock from prior currencies or milestones and operate alongside the current layer.

| Layer / system | Evidence-backed role and interactions | Reset / persistence interpretation |
|---|---|---|
| Normal | Points; buildings such as Autoclickers, Point Factories and Portals; variables and function buyables. `normal/buyables.js` expresses costs, production, effects and unlocks. | Base state is reset by higher prestige operations, subject to upgrades and milestones. |
| Quadratic | Quadratics (`x²`) are a major prestige currency. The prestige module grants the currency; its upgrades and challenges affect normal production, costs and access to side mechanics. Root Essence / Square Root and Coordinate Plane extend this stage. | Resets lower progression; upgrades, records and milestone effects may alter what is retained or bypassed. Exact retained fields are coded per reset and milestone, not one universal policy. |
| Complex | Complexes and imaginary-related resources; milestones; Complex Upgrades; Complex Plane; Z Lab; Complex Challenges. Complex rewards affect earlier production and costs. `complexesGain()` is a separate gain function. | Complex reset is distinct from Quadratic; the implementation includes condition-specific reset/retention behavior. Do not reduce it to “all earlier currency resets.” |
| Y-Quadratic | A separate prestige progression with its own upgrades, variable synthesizer and challenges. It changes variable relationships and affects previous layers. | Own reset logic and persistence; some automation/unlocks are milestone-dependent. |
| Polynomials / Synthetic Division | Additional mathematical systems introduced later, with dedicated purchase and transformation logic. These provide new progression mechanics rather than simply another currency multiplier. | Integrate with current state and can be gated by prior milestones/upgrades. |
| Integration | Major expansion with Integration currency/upgrades, Number Sets, Temporal Plane, Automation Core, The Limit, challenges, derivatives and more. Integration upgrades can provide passive production of earlier prestige currencies. | The code has special reset paths and world modes. Automation and permanent upgrades can retain or restore access to earlier mechanics. |
| Sinusoidal | Prestige and trigonometric/unit-circle systems; Pythagorean triples and associated upgrades/challenges. | A later layer with its own prestige and integration interactions. |
| Hypercomplex | Alterations, upgrade and Flune mechanics; later game extension. | Layered on top of prior systems and uses separate modules. |
| Lost Integration | An alternate progression world with its own reset-prestige, modified costs, generators, Square Root/Complex variants, challenges and Fractal Arm/Minibrot mechanics. | It has world-specific reset behavior and parallel implementations. Main-world assumptions do not always apply. |

This table is intentionally not an exhaustive catalogue of each individual challenge, milestone, or upgrade. It would require a full in-game traversal and a line-by-line audit of every condition to certify every threshold and reset field. Module names and `tmp.textbook.names` corroborate the breadth and order of many mechanics.

## Mathematical systems and examples

### Production, costs, and interactions

Base building production is additive across building effects: `pps()` sums effects from selected building tiers and applies a cap before certain progression states. A building effect is generally owned amount times a base output and a product of multipliers/exponents, with challenge-dependent exceptions. For example, a basic tier can produce at a linear rate per owned unit; an upgrade or prestige reward can multiply or exponentiate that effect. Later generators can produce lower-tier buildings, adding another production graph.

The ordinary building cost pattern in `normal/buyables.js` is geometric: a base cost multiplied by `buildingCostScaling()` raised to owned count. As a simple illustration of this general form, a base cost of 25 and ratio 1.15 makes the next cost after 10 purchases approximately `25 × 1.15^10 ≈ 101`. The actual game’s scaling is affected by progression and can differ by world. This example illustrates geometric scaling only, not a game-time prediction.

Variables introduce dependent currencies: one variable is bought using points, another using the first variable, and another using the next. The x/y/z costs in `game.js` include scaling factors modified by upgrades, challenge rules, and later systems. For example, `xCost()` in normal mode uses a base cost multiplied by `(1 + 0.11/xDivision())^x`, then divides by eligible upgrade/challenge reductions. A reward that improves `xDivision()` reduces the effective cost ratio for every future x purchase. This has compounding value, unlike a one-time production multiplier.

Function buyables include exponential effects. In `normal/buyables.js`, function bases can be raised to owned count and later softened by a piecewise exponent. The file also shows a base softcap around 5e7 for function bases and `funcSoftcapExponent()` effects. `normal/simulation.js` repeatedly recalculates point effects from simulated points, applying static multipliers and nonlinear/non-static multipliers. This is a feedback loop: more points change the modeled multiplier, which changes points again. Iteration count and caps matter for stability and predictable behavior.

### Broad mathematical patterns

- **Additive production:** separate generators contribute to a common flow; buying any useful producer improves the shared stock.
- **Multiplicative bonuses:** ordinary upgrades and prestige rewards compound, so a modest factor can dominate a flat addition at large scale.
- **Exponent effects:** later functions and prestige upgrades change exponents, producing qualitatively faster growth and a reason to rebalance earlier costs.
- **Geometric cost scaling:** fixed ratios support closed-form bulk buying, but modifiers that change the ratio require careful recalculation.
- **Dynamic exponents and ratios:** later upgrades alter the effective cost or production formula of old purchases. In `xCost()`, `xDivision()` aggregates Square Root, Quadratic and Complex Challenge effects; in building/function effects, challenges and later upgrades can change production and scaling.
- **Softcaps:** later effects bend growth instead of hard stopping it. A representative generic form is `base^start × base^((n-start)^p)` for `0<p<1`; the actual source has this structure for selected function effects. The marginal benefit shrinks after the threshold.
- **Cross-currency / cross-layer feedback:** later progression can multiply or passively generate earlier prestige currencies; number-set effects and integration upgrades can feed back into costs, output and other currencies.
- **Prestige conversion:** prestige functions compute currency from current run state, then reset state. Award formulas and eligibility are layer-specific and should be audited independently.
- **Challenges:** modify or disable parts of production, costs, upgrades or automation, often in exchange for completion rewards and milestone progress.
- **Growth controls:** softcaps, hard caps, challenge restrictions, conditional resets and later costs are among the controls. The code also has extreme-scale Decimal support. These controls do not eliminate risk: the changelog records fixes for softcaps, incorrect displays, negative balances and offline edge cases.

The interesting design lesson is the change in *relationships*: later rewards sometimes change costs, exponents, production targets, or which currencies generate others. The challenge for Infinite Theorem is to build original relationships that can be explained and tested, not to imitate these specific functions.

## Strategic upgrade decisions

The reference creates purchase ordering through opportunity cost. With a limited current currency, an upgrade that improves current output can bring an immediate purchase sooner, while a cheaper cost-scaling improvement can repay over many future purchases. Function buyables can amplify a production path strongly but have large costs and diminishing returns after softcaps. Different challenges disable or alter particular effects, making a normally strong purchase less valuable in that context. Later systems can change which earlier tier or currency is the bottleneck.

The source supports several decision types:

- **Near-term output vs. long-term efficiency:** buy production now to accelerate the next milestone, or reduce recurring costs to improve many later purchases.
- **Layer-specific choice:** upgrades in Quadratic, Complex and later trees compete for their own prestige currencies; reset timing determines when the next award is valuable.
- **Situational value:** challenge restrictions and different world modes alter effects. A purchase can be strong in normal progression and unavailable or weak in a challenge.
- **Cross-system investment:** an upgrade that improves a prior cost curve or prestige currency can have delayed downstream value.
- **Temporary vs. persistent value:** ordinary purchases are often rebuilt after resets; milestone unlocks, permanent upgrades and retained automation reduce the cost of future runs.

Because the inspected game was not simulated, this report does not claim exact optimal purchase sequences or quantify when one named upgrade overtakes another. A systematic comparison would require save-state snapshots, a consistent strategy policy and simulations across multiple progression points. For Infinite Theorem, the reusable principle is to make choices differ in *payback timing, bottleneck, or future interaction*, then eventually let ordinary non-exclusive upgrades be collected if that remains the confirmed direction.

## Prestige, resets, milestones, and automation

Each prestige has its own gain function and reset routine: `goQuadratic()` is in `quadratic/prestige.js`; `goComplex()` and `complexesGain()` are in `complex/prestige.js`; later layers have dedicated modules. This structure confirms that reset scope is not uniform. Challenge states, alternate worlds and milestone ownership add further conditions. A reset can wipe a lower currency and its purchases while preserving higher currencies, selected upgrades, completion records, settings, or automation unlocks. The exact rule must be read from the individual function and state field.

Milestones bridge the old and new layers: they can grant new effects, preserve access, make currencies passive, or reduce rebuilding. The `mainLoop()` calls include passive generation of Root Essence and Challenge Essence behind milestones, and integration upgrades can add passive Quadratic or Complex currency production. This means progression can eventually rebuild prior layers through a mix of a faster normal loop and direct passive income.

Automation expands gradually. Early autobuyers purchase variables/buildings and can trigger prestige when configured thresholds are reached. `updateAuto()` is a large central set of conditional routines; its formulas sometimes invert cost functions to set owned counts in bulk. Later systems add more specialized automation, and `integration/automation-core.js` provides a programmable script-like system. The changelog explicitly records “an exhaustive amount of automation” with Integration. Automation reduces repeated work but adds configuration and edge cases; challenge rules can disable it.

Offline progress is a save/load subsystem rather than simply continuing animation in the background. `save.js` tracks wall time and offline options; `game.js` can display an offline-progress modal. The changelog documents its introduction, options, and several offline-specific fixes. Exact offline caps and per-system approximation details were not exhaustively established in this inspection, so no universal cap is claimed.

### Reset-run strategy implications

The source proves availability of manual and automated prestige paths and tracks prestige times / last runs. It does not prove a universal short-run or long-run optimum. In general, a threshold-based gain function with diminishing marginal return often favors resetting once the next reward’s marginal acceleration beats waiting; milestones can change that decision. For this reference, exact optimal windows should be established from the actual gain functions and controlled simulation, not inferred from the existence of an autobuyer.

## Active and semi-idle play

Automatic production is central from the building system onward. Player interaction shifts from purchases and unlock decisions to selecting upgrades, starting/completing challenges, choosing reset timing, configuring autobuyers and later managing complex systems. Some early attention comes from choosing when to spend scarce currencies; later automation handles repeated purchases and resets. Offline progression supports check-in play.

This is meaningfully active when the player decides which bottleneck to address or whether a reset/challenge is worthwhile. Repetitive clicking would be repeated execution of the same purchase/reset with no new choice. The reference's expanding autobuyers directly acknowledge that repetition becomes a problem. Likely interaction bottlenecks include many currencies/tabs, automation setup and tracking challenge constraints; these are design risks inferred from source breadth, not measured player telemetry. A measured interaction-frequency study would require playtesting.

## Progression duration and pacing evidence

The local source provides prestige timers and a last-ten-runs interface, but this research did not run a clean save through the game or inspect a representative save history. Consequently, **time to first upgrade, time to first prestige, layer duration, total completion time, and efficient/casual/idle completion estimates are unknown**. No completion time should be invented from the v3.0.3 version or changelog.

The available evidence is structural: the changelog spans multiple dated releases and later content additions; source includes multiple prestige layers, challenges, automation and a game-ending path. This indicates substantial content breadth, not a verified play duration. To measure pacing, use a fresh browser profile and record milestone timestamps under declared active/hybrid/offline policies, or replay a deterministic simulation of the source formulas. Control for version, settings, save state, interaction schedule and automation configuration.

## Interface, information, and quality of life

The interface uses a tab/subtab structure and increasingly reveals content. `textbook.js`, textbook topic metadata in `game.js`, and in-game descriptions provide a reference/help system; achievements and notifications surface milestones. The page has dedicated prestige panels, challenge headers and offline modal. The source contains formula strings for certain effects, while many formulas are derived and displayed through effects/formatters. Number formatting lives in `utils/format.js`, with Decimal support in `utils/break_eternity.js`.

**Strengths visible in source/changelog:** a help/textbook grows with mechanics; challenge headers make current restrictions salient; prestige requirements and last-run statistics have been improved; offline progress has a modal; settings cover automation, saving and presentation; number formatting is centralized.

**Difficulties visible in the source:** a large number of tabs and parallel mechanics raise navigation cost; formulas are distributed through globals and layer files; some descriptions may lag formulas (the changelog records a corrected Integration prestige formula display); exact factor order may be hard to infer from a compact effect string; automation can become a separate system to learn.

For Infinite Theorem, show the current effect, next effect, cost, affordance and production factor breakdown at the point of purchase; explain reset scope before confirmation; reveal terms as they become relevant; keep notation and rounding consistent; expose “why locked” and the next milestone. Buy 1 / Buy Max is the confirmed constraint for our repeatables; it is not a statement about the reference's every purchase button.

## Licensing and usage restrictions

No game-level license was present in the local snapshot, and exact upstream metadata was not retrieved in this phase. Treat the game code, original assets, text and distinctive content as **all rights reserved / permission unknown** until verified. `utils/panzoom.js` and `utils/notify.js` contain third-party MIT notices; the included `break_eternity.js` has its own upstream licensing terms that must be checked separately. A third-party utility notice does not grant rights to the rest of the repository. Learn from high-level design patterns; do not copy or adapt source, prose, artwork, upgrade catalogs, or distinctive formulas into Infinite Theorem without license verification and approval.

## Research limitations / follow-up evidence needed

1. Branch and commit are now verified from the local checkout; this analysis does not establish whether that commit remains the current upstream head.
2. No browser playthrough or clean-save milestone timing study.
3. No exhaustive enumeration of each layer's thresholds, reward formulas, reset matrix or all challenge/milestone interactions.
4. No optimal purchase-order, prestige-window, or strategy simulation.
5. License remains unverified at repository level.
6. CDN-based dependencies and current upstream availability were not tested.

These boundaries should be retained when using this report: architectural and systemic observations are useful, while exact numerical balance and pacing conclusions remain open.
