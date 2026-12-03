# Full progression playability audit

**Audited baseline:** current `codex/algebra-first-playtest` with the Adapter Contract follow-up.
**Audit update:** current branch after the follow-up UI correction. This is a development audit, not a release sign-off.

## Result

The standalone `tools/proof-upgrade-audit.mjs` now reproduces a continuous, unseeded state from `fresh()` through all six Proof Challenges, natural Algebra prestige, Geometry, Series, Linear Algebra’s Adapter Contract, and the first Unification ending. The route uses accelerated virtual time and scripted legal actions; it is not observed player time. Developer Testing checkpoints remain useful for isolated UI coverage, but are not used as evidence for the full path. The audited route ends with a stable limit-2 recurrence and the saved title.

The earliest quantified wall is Expression → first Proof. The existing efficient-active model reaches it in **34.82 virtual minutes**, with five opening clicks, 163 meaningful purchases, and **98.34%** of virtual time in periods where its declared meaningful-action heuristic finds nothing affordable. The longest such interval is **53.24 seconds**. That is a model result, not observed player time. A semi-idle policy (650ms decisions during a 4-second window every 45 seconds) reaches first Proof in **30.82 virtual minutes**, with five opening clicks, 180 meaningful purchases, 9.67% mandatory wait, and a 9.14-second longest mandatory wait. Its 264 purchases include 84 purchases classified as non-meaningful by the model’s heuristic. That difference points to an early upgrade/purchase-choice audit, not a reason to inflate later prices.

The modeled first useful purchase occurs about 1.2 seconds after starting, after the five 250ms opening taps. The first Proof, not the first useful action, is the wait-heavy gate. Semi-idle is faster in this deterministic model because accumulated funds allow a burst of purchases; neither run represents observed human behavior. Both stop at the same first Proof and say nothing about full-run active hours.

## Verified gates and route coverage

The Algebra gate remains implemented in `engine/proof-config.ts` and `engine/proof.ts`: Challenge VI completion, Unified Reasoning, at least `1e100` spendable Proofs, and at least `1e50` Insight are required. Challenge VI requires the prior five challenges, Mathematical Unification, all 16 Proof upgrades, and a `1e100` Unit challenge target. The pre-Unified Insight cap is `1e49`; Unified Reasoning removes that cap. The current deterministic runner reaches this gate and earns Algebra through public engine actions. High-magnitude Proof subtraction still has the precision limitation documented below.

The locally exercised chapter paths are action-based, not passive timers:

- **Algebra:** solve the starter equation; choose the active derive/engine utility route; solve the second equation once; factor the guided polynomial; claim its interpretation and Algebra capstone.
- **Geometry:** edit a connected region; claim area and boundary studies; buy the plot; arrange a four-cell T; claim the capstone.
- **Series:** commit a two-term decaying window for the burst objective, then a three-term growing window for the accumulation objective. Steps can be advanced immediately in testing; normal engine time accrues terms without requiring long offline waits.
- **Linear Algebra:** earn focused and balanced receipts, then choose either Wide Manifold or the Series Adapter Kit and satisfy the Adapter Contract with both sources split across both ports and each output in the exact 40–60% band. Both choices have multiple feasible integer routes; receipts are exact-once.
- **Unification:** choose a footprint, schedule, and feedback setting; advance six explicit recurrence steps; claim the ending. The finale can be replayed without clearing its original receipt, and the earlier routing board remains editable.

The chapter-specific unit tests and 390px Developer Testing browser flow validate the isolated controls and checkpoints. The separate continuity runner verifies natural cross-layer unlocks on its carried save, using public chapter actions after Algebra. The Proof portion is still an authored deterministic policy rather than a human playthrough; its action counts, clock acceleration, and purchase-precision limitation remain important qualifications.

## Fresh-run model and limits

`tools/progression-audit.mjs` starts only from `fresh()` and models the first Proof. `tools/proof-upgrade-audit.mjs` continues from its generated state using public game actions and a bounded policy for Proof upgrades and Challenges. It accelerates **elapsed game time** by jumping between affordability and policy-action events; it does not grant currencies or directly modify balances/unlocks. The five opening taps and each policy interval are modeled inputs. The audited default producer price growth is Constant ×1.18, Linear ×1.25, Quadratic ×1.32, Factor ×4, and Exponent ×2.5. The expression exponent begins at 1 and advances in five-purchase groups toward 2, with a diminishing step (initial increase 0.1, decay 0.5). Unit balances cap at 1e189; Proof-side resources cap at 1e300. The first-Proof run buys Constant 96 times (active) / 98 times (semi-idle), versus Linear 55 / 59 and Quadratic 31 / 39; that is a repeated low-tier purchase bias worth checking in a human session, not evidence that one choice skips the progression.

Run it with:

```sh
node tools/progression-audit.mjs
```

The source `engine/simulate.ts` was not modified. The full audit command below does not use the `ready-algebra`, `challenge-*`, `final-insight`, or chapter checkpoint fixtures.

## Migration and interface checks

An isolated schema-12 Proof save migrated to schema 13 in a new 390px browser context. Proof currency and progression were unchanged, Unification remained blank for this non-completed save, and Algebra/Geometry/Series ledgers retained their expected values. The migration test and full UI test use isolated browser storage; neither opens nor rewrites Irene’s actual save.

The mobile-width Developer Testing flow initially failed while editing a routing value after a saved route. The routing fields listened only for `change`; the test’s mobile-style edit did not commit until blur. They now respond to `input`, and the flow passes through changed-route receipts and Unification. This fixes preview responsiveness and avoids a confusing tap-to-edit/tap-to-preview sequence.

## Release-readiness assessment

This is a **launchable playtest prototype**, not yet evidence of a meaningfully balanced first release. A continuous deterministic Proof-to-ending route now exists, but its scripted policy is not a human playthrough and the early Proof funnel remains wait-heavy: the first gate model reports 98.34% time without an affordable action on the active policy. The full route also exposes high-magnitude Proof subtraction precision limits during late Optimization preparation. No one-month or 12–18-hour playtime claim is supported. Human phone play and currency precision review remain release evidence needs.

Recommended next evidence before release:

1. Build a deterministic Proof policy that performs legal, visible choices across all six challenges and Algebra prestige, without setting resources or calling Developer Testing fixture helpers.
2. Record continuous active and burst-play routes from fresh state; report virtual elapsed time, action count by type, longest intervals with no useful action, and bottleneck requirements separately from observed hands-on time.
3. Have a human play the fresh flow through the phone entry point and record actual engagement, confusion, and purchase choice; the engine model cannot estimate human session duration.

## Reproduction commands

```sh
npm test
npm run build:testing
npm run build
node tools/progression-audit.mjs
BROWSER_EXECUTABLE=/usr/bin/chromium npm run test:browser
BROWSER_EXECUTABLE=/usr/bin/chromium npm run test:testing-ui
BROWSER_EXECUTABLE=/usr/bin/chromium npm run test:legacy-save
npm run build
npm run test:production
```

In this container, Playwright’s downloaded browser was absent; `/usr/bin/chromium` was used for browser checks. `test:production` checks the current `dist` directory, so run the production build immediately before it (the testing build also writes to `dist`).

## Bounded repeated prestige runner (2026-12-03)

`node tools/proof-upgrade-audit.mjs --target=10 --cycles=5` uses the carried state and real prestige/acquisition methods. Each cycle has its own five-click Constant bootstrap and a 10,800 one-second decision cap (3 virtual hours). It checks the target reward before spending on the next purchase; after each successful prestige it buys the first affordable one-time upgrade in the fixed priority `producer-synergy`, `amplified-reasoning`, `optimization`.

Observed five-cycle output: all five cycles succeeded. Cycle durations were 596s, 173s, 118s, 117s, 115s; reward was 10 each time; Proof balance after each cycle (and its optional priority purchase) was 10, 19, 24, 34, 44. Producer Synergy was bought after cycle 1 and Amplified Reasoning after cycle 2. Total virtual time was 3,208,350ms including the initial fresh-to-first-Proof run; 1,124 post-start decisions were executed.

`node tools/proof-upgrade-audit.mjs --target=2500` reached its per-cycle cap without a prestige. After 10,800 decisions / 10,800,000ms of that cycle: Proofs 0, Units 69,594,772,163,665.65, production 387,239,964,737.77423 Units/s, 187 Constant producers, all four Expression discoveries, and prospective prestige reward 1,668. Optimization remained locked; Challenge I still requires Optimization and effective output at least 1,000 (current 25). These results are from the harness policy and cap, not observed player time. No economy values changed.

### Staged targets and Optimization priority follow-up

The runner also accepts `--targets=10,10,100,500,2500`; this overrides `--target` and sets the number of sequential cycle targets. Purchases between prestiges use real `buyProofUpgrade` gates: after the initial two upgrades the runner advances the legal upgrade chain, checking Optimization before optional buys once Optimization is affordable.

Observed sequence: all five target cycles succeeded. Cycle durations were 596s, 122s, 212s, 251s, and 218s; prestige gains were 10, 10, 100, 507, and 2,553; virtual clock ended at 3,488,350ms from fresh start. Upgrades bought by cycle: I Producer Synergy and Amplified Reasoning; II Simplification; III Automation; IV Collective Growth and Distribution Synergy; V Conservation. After the chain purchases the spendable Proof balance was 1,789, so Optimization (cost 2,500) was still unavailable. This is the first exact stopping point for this five-target sample; it is not a blocker conclusion.

A fixed `--target=2500` run with the same single-cycle runner still hit its 10,800-decision cap before prestige: reward forecast 1,668, Units 69,594,772,163,665.65, rate 387,239,964,737.77423 Units/s, 187 Constant producers, all four Expression discoveries. This deliberately single-cycle comparison is not evidence of a balance wall; the staged route records rising gains across repeated cycles.

### Challenge I executable continuation

`node tools/proof-upgrade-audit.mjs --targets=10,10,100,500,2500,5000 --optimization-study --challenge-one` naturally reached Optimization output 1,139.0625, legally started Challenge I, and completed it after 20 virtual seconds / 20 decisions. The active challenge bought Constant producers under the documented only-Constant restriction, with one Constant Amplification purchase. Peak balance was 10,495,185.397058 Units; Challenge I receipt 1 was recorded, and normal Expression ownership/discoveries were restored exactly. This extends a deterministic engine-action model, not observed player time.

### Challenge II prerequisite depth study

Reproduce on the generated fresh state with:

```sh
node tools/proof-upgrade-audit.mjs --targets=10,10,100,500,2500,5000,100000,500000,2000000 --optimization-study --challenge-one --weighted-study --induction-study --depth-study
```

The `--depth-study` continuation uses legal `buyKnowledge` actions and `advance(state, 1000)` ticks only. After the preceding chain naturally bought Induction and Weighted Optimization, it reached depth 15 from depth 1 in 18,000 virtual milliseconds / 35 decision iterations. It bought 14 depth levels and three Base upgrades, ending with 644 Knowledge at a modeled 262,144 Knowledge/s. `challengeRequirements(state, 2)` returned no remaining requirements. The run does not start or complete Challenge II; it proves the prerequisite path on the same deterministic generated state. This virtual duration is not observed player time.

### Challenge II executable continuation

The same nine-target chain, with `--optimization-study --challenge-one --weighted-study --induction-study --depth-study --challenge-two`, now continues from the generated state through the shared `runChallenge(2)` helper. Challenge I still completed and restored its normal Expression snapshot (4,000 simulated milliseconds in this run). The depth study cleared Challenge II’s gates; Challenge II then completed in 55,000 simulated milliseconds / 55 one-second ticks, recording receipt 2 and restoring the saved Expression state exactly. Peak challenge balance was 1,052,180,256,180.0754 Units. Its observed legal action set included Constant and Linear purchases, their available amplifications, and Linear Discovery; the printed restriction comes from the authored Challenge II specification. This is deterministic engine progression, not observed player time. The helper calls `startChallenge`, `completeChallenge`, and verifies the receipt and full saved Expression snapshot; Challenge I's opening gate remains unchanged.

### Post-Challenge-II prestige continuation

Run the same documented nine-target route through Challenge II, then append `--after-two=1e8,1e10,1e12`. The extracted `runPrestigeCycle(target, cycle)` carries the existing generated state forward and preserves the original 10,800 one-second decision cap and upgrade buying policy. All three targets succeeded: gains were 100,749,725 Proofs in 343,000ms, 10,263,912,556 in 472,000ms, and 1,011,576,383,277 in 617,000ms. The ordinary earned-upgrade loop then legally purchased Equivalence for 1e12 Proofs. End state: 21,941,419,450.578125 spendable Proofs, Equivalence owned, and `proofUpgradeRequirements` empty. This demonstrates that Induction depth 15 and Challenge II suffice for the gate and that the chain reaches Equivalence without a Knowledge wait after depth 15; the three modeled cycles took 1,432,000 virtual milliseconds total, not observed human play time.

### Equivalence and Challenge III continuation

Append `--equivalence-study --challenge-three` to the nine-target / Challenges I–II / `--after-two=1e8,1e10,1e12` command. On the same carried state, all eight `identitySpecs` were bought in authored order through `buyIdentity`; no extra engine time was needed because the state had 389,808,772 Knowledge available before the first identity (62,626,000 total identity cost). The Equivalence study finished with 327,182,772 Knowledge and Challenge III requirements clear. The existing `runChallenge(3)` then reached the authored 1e20 Unit target in 227 simulated seconds (227 one-second ticks), recorded receipt 3, and restored the saved Expression state. Peak/end challenge balance was 103,110,985,346,663,120,000 Units, and the authored restriction was “Factor and Exponent are disabled.” The runner reports its 3,600-second cap and requirements if a challenge is ineligible or does not complete. These are deterministic modeled engine seconds, not observed human play time.

### Post-Challenge-III prestige continuation

Append `--after-three=1e16,1e18,1e20` after `--challenge-three` in the command above. The same `runPrestigeCycle` helper and automatic legal upgrade purchasing completed all three cycles in 1,005,000ms, 1,104,000ms, and 1,278,000ms of virtual time. Proof gains were 10,121,202,818,560,610; 1,005,958,811,928,070,900; and 101,764,618,225,276,420,000. On the last cycle, the existing earned-upgrade policy legally bought Deduction (cost 1e20). The runner ended with 2,780,698,261,964,472,300 spendable Proofs and no remaining `proofUpgradeRequirements` for Deduction. None of these targets hit the 10,800-second per-cycle cap, so there was no first-cap balance/rate/reward record; on a cap, `runPrestigeCycle` logs Proofs, Units, rate, owned Constant count, discoveries, and prospective reward. This is deterministic modeled progression, not observed player time.

### Deduction theorem and Challenge IV continuation

Append `--deduction-study --challenge-four` to the full prefix above. The study legally discovered Equality Rules, Nonnegative Squares, Square Inequality, AM–GM, and Induction Principle in the requested order. It advanced the engine clock normally for 5,919 seconds (inside its 10,800-second bound) and bought four legal Base upgrades when the projected remaining theorem wait exceeded the bound; Knowledge rate rose from 262,144/s to 5,242,880/s. All five theorem purchases succeeded and Challenge IV requirements were clear.

Challenge IV started legally but did not complete within its existing 3,600-second simulation cap. At the cap, the state had 2.3519253387227954e25 Units, production was 8.605552232160264e21 Units/s, and the 1e35 target was unmet; no Challenge IV receipt was recorded. The observed purchase set was Constant, Linear Discovery, Linear, Quadratic Discovery, Quadratic, Distribution, and Exponentiation. The authored restriction disables Expression amplification upgrades. This is a bounded deterministic engine run, not observed player time; the result identifies a substantial Challenge IV progression gap rather than an unverified completion.

### Challenge IV with earned Optimization preparation

Repeat the exact full prefix above, adding `--optimize-four` before `--challenge-four`. The opt-in pass ranks legally affordable `mastery`, `strengthA`, `strengthB`, `capacity`, `m`, and `n` purchases by simulated effective-output gain per Proof cost, re-optimizing the weighted allocation before each comparison and after each real purchase. It stops after 200 buys or when no eligible upgrade fits while preserving 10% of starting Proofs.

In the same deterministic route, starting Optimization output was 158,400. The pass reached 2.1672388669974256e51 output after 200 purchases and left 2,764,977,932,132,301,000 Proofs versus a 278,069,826,196,447,230-Proof reserve. Challenge IV then completed in one virtual second (same 3,600-second cap), recording receipt 4 at 8.842789988273985e35 Units against its 1e35 target. Compare the unprepared run above: it reached only 2.3519253387227954e25 Units after 3,600 seconds at 8.605552232160264e21 Units/s, with no receipt. This evidence identifies a missing Optimization preparation route in the baseline audit policy; it does not establish a gameplay pacing wall. The 200-buy study cap was reached, and no Proof balance was externally seeded or modified.

### Synthesis and Challenge V continuation

Append `--synthesis-study --challenge-five` to the full prefix ending in `--optimize-four --challenge-four`. The state carried forward legally from Challenge IV. The study first purchased ten Knowledge upgrades (one Recursive, four Growth, five Base) using `buyKnowledge`, raising Knowledge production from 5,242,880/s to 1.6657845311832772e14/s. It then used `discoverTheorem` in the specified order for Weighted AM–GM, Strong Induction Principle, Finite Geometric Sum, Binomial Theorem, Mathematical Synthesis I, and Mathematical Synthesis II. All six succeeded; normal engine advances supplied 6,065 virtual seconds total (inside the 10,800-second study cap), with per-theorem wait ticks included in the runner output. Challenge V requirements were clear.

The optional existing `runChallenge(5)` completed the authored 1e60 Unit target in 818 virtual seconds / 818 one-second ticks, recorded receipt 5, and restored the normal Expression snapshot. End challenge balance was 1.0006824170398247e60 Units; rate was 4.2734034965123536e58 Units/s. The 3,600-second Challenge V cap was not reached. These are deterministic engine-model timings, not observed player time.

### Earned Proof-yield preparation and post-Challenge-V targets

After the established prefix completes Challenge V, append `--proof-yield-prep --after-five=1e35,1e45,1e65,1e82`. The opt-in preparation used legal `buyKnowledge('proofConnection')` 20 times and legal `buySystemUpgrade('optimizationProof')` eight times, keeping a 10% starting-Proof reserve (2.7649779321323008e17). It spent 871,696,100,000 Knowledge on Proof Connection and 327,999,488 Proofs on Optimization Proof, leaving 2,764,977,931,804,301,300 spendable Proofs. The actual `proofRewardMultiplier` rose from 80,433,085.77 to 3.873753166177377e57 (4.816119049695408e49×); these are earned formula outputs, not seeded balances.

All four requested prestige cycles succeeded in 165s, 169s, 170s, and 170s virtual time, each below the existing 10,800-second cycle cap. Real Proof gains were 6.169598404191482e76, 3.2775157285538246e97, 1e100, and 1e100 (the engine reward cap). After the first cycle the legal upgrade policy bought Theorem Resonance, Higher Proof, and Mathematical Unity; after the second it bought Absolute Proof. The run ended with all 16 authored Proof upgrades owned, no remaining upgrades in the list, and 2.003277515728554e100 spendable Proofs. No Challenge VI attempt was made. This is deterministic engine-model output, not observed player time.

### Unification and Challenge VI continuation

Reproduce from a generated fresh state with the full prior prefix and these final flags:

```sh
node tools/proof-upgrade-audit.mjs --targets=10,10,100,500,2500,5000,100000,500000,2000000 --optimization-study --challenge-one --weighted-study --induction-study --depth-study --challenge-two --after-two=1e8,1e10,1e12 --equivalence-study --challenge-three --after-three=1e16,1e18,1e20 --deduction-study --optimize-four --challenge-four --synthesis-study --challenge-five --proof-yield-prep --after-five=1e35,1e45,1e65,1e82 --unification-study --challenge-six --challenge-six-prep
```

The run completed all 19 prestige cycles, Challenges I–V, and their authored gates from a genuine `fresh()` opening state. After Challenge V, Mathematical Unification cost 1e20 Knowledge and was discovered legally after 3 virtual seconds of normal `advance` (Knowledge rose from 2.5014216171203453e17 at 1.6950053947115094e14/s to 3.355079041908423e19; Challenge VI requirements were empty). The entire model, including chapter/challenge simulation, took 26,816.35 virtual seconds; this is engine-clock time, not observed player time.

The first Challenge VI attempt honored the 3,600-second cap and did not complete: it reached 6.350421709668231e85 Units at 1.5870291508642824e84 Units/s after 3,325 selected actions; target is 1e100 and no receipt was awarded. With `--challenge-six-prep`, the runner legally abandoned the challenge, asserted restoration of the normal Expression snapshot, and made 200 real Optimization-system purchases selected by effective-output gain per Proof cost while preserving a nominal 10% Proof reserve. Effective output rose from 2.8371126986148114e51 to 2.2866723465578254e103. This prep limit was reached. The Proof balance printed as 2.003277515728554e100 both before and after: at this magnitude, costs around 1e15–1e28 are below JavaScript Number precision, so legal purchase subtraction is not representable in the balance. The audit exposes this numeric precision limitation; it did not change or bypass the engine state.

The prepared retry completed Challenge VI in 5 virtual seconds at 1.4386749152780963e100 Units, recording receipt 6 and restoring the normal Expression snapshot. It bought only Constant; the runner checked on each tick that exponent remained 1, rejected Factor/Exponent and all amplification/doubling/efficiency actions, and verified full Unit-price spending for producer purchases while Conservation was disabled. All checks passed. This demonstrates a continuous, legal deterministic route to the Algebra-ready Challenge VI receipt under this earned optimization policy, but the route depends on a 200-purchase optimization preparation and reveals the floating-point Proof subtraction limitation. It is not a human playtime or balance claim.

### Algebra gate continuation

Run the same fresh-state command above with `--algebra-gate` appended. The gate runner calls `buySystemUpgrade(state, 'unifiedReasoning')` as soon as it becomes affordable, uses only public `buyKnowledge('logical')` purchases and `advance(state, 1000)` for Insight progression, then checks `canPrestigeAlgebra` before calling `earnAlgebra`.

Before Algebra progression, the save had all six Challenge receipts, Mathematical Unification, all 16 Proof upgrades, `algebraEligible`, 2.003277515728554e100 spendable Proofs, 6,375,120,169.978383 Insight, and 3.459522910009994e25 Knowledge. Unified Reasoning costs 1e10 Insight and was not initially affordable; it was bought legally after 29 Logical upgrades when Insight was 1.5709645597405498e15, leaving 1.5709545597405498e15. The repaired policy bought 153 Logical upgrades total, with costs scaling geometrically, and advanced the normal game clock by 4 seconds. At the gate it had 2.003277515728554e100 Proofs, 1.4448636799697555e63 Insight at 1.4448636799697555e63/s, and 6.2143416917220475e25 Knowledge. The cumulative virtual engine clock from fresh start through Algebra was 26,820.35 seconds. These are modeled game-clock/action results, not observed player time.

The corrected runner passed `canPrestigeAlgebra` and `earnAlgebra` recorded cycle 1. The reset cleared spendable Proofs and Insight and reset active challenge/upgrade ledgers, while preserving the 2.003277515728554e100 lifetime/total Proof summary, challenge completion history, and a valid Algebra session. It asserted the six challenge receipts, 16 Proof upgrades, and Unification theorem immediately before reset.

The pricing bug is fixed in `engine/proof.ts`: repeatable Insight-currency items now use the saved `proof.deduction.upgrades` level for both price and affordability; Proof/Knowledge currency items keep their prior level source. The new regression verifies Logical prices 10, 20, and 40 with exact remaining balances, rejects an unaffordable next purchase, and round-trips saved Logical/Theorem levels before checking their next costs. The current full test suite passes 88/88; both production and testing builds succeed.

**Remaining number caveat:** Proofs are still stored as JavaScript numbers. During the 200-purchase Optimization preparation for Challenge VI, the Proof balance (~2e100) is too large for the system upgrade costs (~1e15–1e28) to decrement reliably; the printed balance remains 2.003277515728554e100. Even subtracting the whole preparation cost would leave this run above the 1e100 Algebra requirement, but those buys are not evidence of accurately charged Proofs. No zero-cost workaround or floating-point ledger change was introduced. Review high-magnitude currency arithmetic before release.

### Continuous chapter route through the first ending

Reproduce the same unseeded save and append `--to-ending` to the full command above:

```sh
node tools/proof-upgrade-audit.mjs --targets=10,10,100,500,2500,5000,100000,500000,2000000 --optimization-study --challenge-one --weighted-study --induction-study --depth-study --challenge-two --after-two=1e8,1e10,1e12 --equivalence-study --challenge-three --after-three=1e16,1e18,1e20 --deduction-study --optimize-four --challenge-four --synthesis-study --challenge-five --proof-yield-prep --after-five=1e35,1e45,1e65,1e82 --unification-study --challenge-six --challenge-six-prep --algebra-gate --to-ending
```

This extends the same fresh-save object after its natural Algebra prestige; the suffix only uses exported chapter actions, with a real `encode`/`decode` reload after each chapter. It does not use Developer Testing fixtures, add balances, or set unlock flags. Algebra solved `2x+3=11` as `x=4`, bought the active Exploration route and derived once, solved `3x+2x=25` as `x=5`, then used the Rack, Inverse Core + Balance Utility, polynomial roots 3 and 2, and the engine interpretation to claim Geometry readiness. The active purchase/action path is a choice (an alternate passive route exists); the rest of its capstone sequence is required for this route.

The naturally unlocked Geometry board used its area and boundary studies to fund Survey Plot, formed the valid connected T layout (area 4, perimeter 10), and claimed its capstone. It then bought optional Survey Atlas. Series committed and completed separate two-term Fading Echo and three-term Doubling Sequence plans, claimed both objectives, and bought the optional Forecast Ledger. Linear Algebra ran focused `[4,0;4,0]` and balanced `[2,2;2,2]` plans for distinct receipts, bought the Series Adapter Kit, selected the saved Doubling Sequence profile, and re-ran `[2,2;2,2]`. The exact outputs were 5 and 5 from input total 10; both rows split across both ports and each output met the 40–60% band. It claimed the Adapter Contract from that receipt, then bought optional Wide Manifold and explored an expanded route. The finale bought the optional Convergence Lens, chose Measured Series with slow-return feedback for the compact basin, advanced 12 discrete recurrence steps, and claimed its first title. A second immediate title claim was rejected, and the saved ending survived reload.

The contract test enumerates every row-valid integer matrix at each available capacity/profile: seven legal routes for default inputs with Wide Manifold, three for the Series North profile, and three for Series South. Each route has both rows strictly split; the test also rejects an all-to-one-port route. Both paid choices cost 8 Charge, are independently affordable from the core receipts (26 Charge), and produce different total output under their supported profiles (6, 10, and 8, respectively).

| Chapter | Successful actions | Required in chosen route | Optional choices | Extra game-clock time |
| --- | ---: | ---: | ---: | ---: |
| Algebra | 10 | 8 | 2 | 0s |
| Geometry | 8 | 6 | 2 | 0s |
| Series | 12 | 11 | 1 | 0s |
| Linear Algebra | 13 | 10 | 3 | 0s |
| Unification | 16 | 15 | 1 | 0s |

There were five saved chapter-boundary reloads, and all five chapter session validators passed after reload. The finale converged to limit 2 with `stable`, `limitMatches`, `settled`, and `ready` all true. The full game-clock total through the ending was 26,820.35 virtual seconds; the Proof opening, prestige cycles, and challenges used the deterministic runner and bounded Challenge VI Optimization preparation. The 55 chapter action calls, including optional choices, added no waiting time. This is engine/model time and scripted API action count, not observed human playtime. The Proof `Number`-precision caveat above remains a release blocker for interpreting the preparation as accurately charged purchases.

### Induction pricing, save reload, and current continuity rerun (2026-12-03)

The remaining Knowledge pricing audit confirmed that Base, Growth, and Depth do not use `knowledgeUpgrades` as their level source: the real purchase path writes `proof.induction.base`, `.growth`, and `.depth`, and Automatic Extension increments `.depth` after paying. Prices and affordability now derive from those authoritative saved values. Base uses the configured start and ×2 recurrence; Growth uses its configured +0.25 step; Depth uses its start offset. Costs payable in Knowledge are rounded up to whole K, so cost preview, affordability, payment, and system-row display agree despite the 2.5 Growth scaling. Legacy states retain their mathematical levels without needing a migration or replay. Developer Testing uses the same config values when it authors induction checkpoints.

Focused regression results: Base costs 10, 18, 33 K after successive purchases; Growth costs 25, 63, 157 K; Depth costs 50, 100, 200 K. Automatic Extension at depth 1 pays 50 K once and advances to depth 2; a later manual Depth purchase pays 100 K and leaves the next cost at 200 K. The test saves/reloads between purchases and checks both `knowledgeCost` and the displayed `systemUpgradeCost`. A 390px browser test buys Base twice, Growth once, and Depth once, checks the visible levels/costs, reloads, and verifies the same state. Normal save data remains unchanged in Developer Testing.

That browser run exposed a related save-validation mismatch: generated Knowledge/Insight and spendable Proof/spent ledgers can be fractional. The decoder now validates these as finite nonnegative resource values, while lifetime/cycle earned Proof counters remain integers; Developer Testing's `setProofs` rounds its authored checkpoint balance upward so it does not fabricate fractional earned counters. Regressions round-trip fractional values and reject existing invalid ledgers. The mobile testing UI check passes through chapter checkpoints and ending/replay.

A separate authored-theorem key mismatch was confirmed: the theorem is discovered as `am-gm`, but both the effect map and one production caller looked up `amgm`. Both now use the authored `am-gm` ID. Regression verifies the discovered theorem grants its documented 10% multiplier to effective Optimization output and production.

The full fresh-state continuity command above was rerun after these changes and still reached the first ending on the same naturally earned save. It completed all six Challenge receipts, Algebra prestige, and all chapter validators; the chapter suffix used 55 public game actions and added 0 virtual waiting seconds. Total modeled engine time is now 25,740.35 seconds, including the Proof preparation and Insight gate (this is deterministic model time, not observed human time). The corrected depth study reached depth 15 in 57,000ms / 74 decisions, with 14 paid depth steps, two Base purchases and one Growth purchase; end Knowledge was 72,366.46 at 767,004.24 K/s. Challenge II then completed as before. Algebra earned with six Challenge receipts, all 16 Proof upgrades and Unification preserved; its final threshold was met after four simulated seconds. The audited run continues to reveal the existing high-magnitude JavaScript `Number` precision limitation for Proof arithmetic around 1e100; this task did not change that representation or claim those sub-ULP costs are accurately reflected.

Current verification: `npm test` passes 92/92; `npm run build`, `npm run test:production`, `npm run build:testing`, and `BROWSER_EXECUTABLE=/usr/bin/chromium TESTING_UI_PORT=4201 npm run test:testing-ui` pass. These are deterministic tests/builds and scripted mobile UI checks, not observed player playtime.
