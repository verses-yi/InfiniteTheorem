# Infinite Theorem — Expression Layer Balance Spec v0.1

**Status:** proposed simulator input; not validated and not a simulator result.  
**Design companion:** [Expression Layer Design v0.1](Infinite_Theorem_Expression_Design_v0.1.md).  
**Purpose:** define parameters, invariant checks and Phase 3 scenarios for the first playable layer. Do not use these numbers as approved implementation requirements yet.

## 1. Status labels

- **Confirmed:** requirement stated in GDD v0.3 (Buy 1/Buy Max only; Theorems are permanent; first run target 40–60 minutes; etc.).
- **Proposed:** a candidate rule or parameter in the companion design.
- **Calculated:** arithmetic directly evaluated from a stated formula and state snapshot.
- **Estimated:** qualitative expectation, not measured.
- **Assumed:** scenario setup for future simulation.
- **Not yet validated:** requires the shared engine, strategy runs or playtest.

No elapsed-time output below is presented as a computed simulation. Time targets are hypotheses from the design brief.

## 2. Proposed parameters

### Variables and prices

For each variable with current level `n`, base price `C`, ratio `r` and price factor `d`:

`nextPrice = ceilToCent(C × d × r^n)`

| Variable | C | r | d at start | Level cap | Effective-value base | Role |
|---|---:|---:|---:|---:|---|---|
| a | 5 U | 1.16 | 1 | 500 | `1+0.25n_a`, or `1+0.30n_a` after UPG-A-02 | Positive base producer |
| b | 40 U | 1.22 | 1 | 300 | `1+0.20n_b`, or `1+0.24n_b` after UPG-B-02 | Additive output and interaction partner |
| c | 1,200 U | 1.28 | 1 | 150 | `1+0.10n_c`, or `1+0.12n_c` after UPG-C-02 | Controls bounded exponent factor |

Cost modifiers are multiplicative factors: a ratio reduction changes `r`; it does not retroactively refund purchases. Proposed final ratios are `r_a=1.13` after UPG-A-04, `r_b=1.18` after UPG-B-03, and `r_c=1.23` after UPG-C-04.

### Production parameters

`P = P_raw × M_prod × M_a × M_c`.

| Stage | Proposed raw formula | Gate |
|---|---|---|
| 1 | `a` | first a level |
| 2 | `a+b` | THM-002: `n_a≥5` and Run U≥50 |
| 3 | `a+b+κab`, base κ=.10 | THM-003: `n_b≥3` and Run U≥250 |
| 4 | `(a+b+κab)c^q`; `q=.5+.1min(n_c,10)+e_q`; `e_q=.1` after UPG-C-03 | THM-005: `n_b≥4` and Run U≥2,000 |
| 5 | Same form; κ base increases to .15, or .20 with UPG-B-04; q gains .1, maximum 1.7 | THM-006: UPG-C-05, `n_c≥8`, Run U≥25,000 |

Multipliers: UPG-A-01 `M_a×1.5`; UPG-A-05 `M_a×1.6`; UPG-A-03 `M_prod×1.4`; UPG-B-01 `M_prod×1.5`; UPG-P-01 `M_prod×1.35`; UPG-P-02 conditionally `×1.2`; UPG-P-03 conditionally `×1.3`; UPG-C-01 `M_c×1.25`. All are run-only; multipliers activate only after purchase and any condition is true.

The design's intended “cost ratio 1.16→1.13” is a parameter substitution, not division. Define cost ratio modifiers in code as explicit final ratios, not textual delta shorthand, to avoid a 10× error.

### Unlock conditions used in simulation

| Event | Exact condition |
|---|---|
| THM-001 / first expression | `n_a≥1` |
| Upgrade tab | `P≥1.25 U/s` continuously for 5 s |
| THM-002 / b | `n_a≥5` and `runUnits≥50` |
| THM-003 / κ interaction | `n_b≥3` and `runUnits≥250` |
| THM-004 / preservation | `lifetimeUnits≥1,000` and at least 2 one-time upgrades bought |
| THM-005 / c | `n_b≥4` and `runUnits≥2,000` |
| THM-006 / convergence | UPG-C-05 purchased, `n_c≥8`, `runUnits≥25,000` |
| Prototype endpoint | `runUnits≥1,000,000` |

## 3. Calculated snapshots (not simulated)

### Example A — early production and cost

One `a` purchase costs 5 U. It changes `n_a:0→1`, so `a:1→1.25`, and Stage 1 rate becomes 1.25 U/s before upgrades. **Calculated:** the first next-a price is `ceilCent(5×1.16)=5.80 U`. The next rate after buying a second level is 1.50 U/s, an absolute gain of .25 U/s and a 20% increase over 1.25 U/s. That next level's simple static payback at an unchanged rate gain is `5.80/.25=23.2 seconds`; actual time to afford it depends on current Units and production, and the payback ignores subsequent purchases.

### Example B — additive-to-interaction transition

At `n_a=5`, base effective `a=2.25`; at `n_b=3`, base `b=1.60`. **Calculated:** Stage 2 rate is `2.25+1.60=3.85 U/s`. With κ=.10, Stage 3 rate is `3.85 + .10×2.25×1.60 = 4.21 U/s`. The new term adds .36 U/s, a 9.35% increase relative to 3.85 U/s. This is a formula transition at unchanged state; the exact unlock state can exceed these values if the player bought UPG-A-02/UPG-B-02.

At the same values, one more a level adds `Δa=.25` before upgrades. Its Stage 3 marginal raw effect is `Δa×(1+κb)=.25×1.16=.29 U/s`. One more b level adds `Δb=.20`; effect is `.20×(1+κa)=.245 U/s`. **Calculated:** with these assumed levels, a level is somewhat stronger; UPG-B-02 and current multipliers can reverse the comparison. This demonstrates situational investment rather than a permanent choice.

### Example C — controlled exponent transition

At `n_a=8`, `n_b=4`, `n_c=0`, without variable efficiency upgrades: `a=3`, `b=1.8`, `c=1`, q=.5. **Calculated:** Stage 3 raw output is `3+1.8+.10×3×1.8=5.34 U/s`; Stage 4 is `5.34×1^.5=5.34 U/s`. Unlocking c does not reduce production. At `n_c=5`, `c=1.5`, q=1.0, so output is `5.34×1.5=8.01 U/s`, before c-specific and other multipliers. With UPG-C-03, q=1.1, factor `1.5^1.1≈1.56`, yielding about 8.33 U/s (calculated approximate). The purchase path to these states is unknown.

### Example D — convergence effect

At `a=3`, `b=2`, `c=1.8`, `n_c=8`, with UPG-B-04, UPG-C-03, and UPG-C-05/THM-006: κ=.20; q=`.5+.8+.1+.1=1.5`; inside term=`3+2+.20×6=6.2`; `1.8^1.5≈2.415`; raw rate≈14.97 U/s. Without THM-006, holding c and UPG-C-03 constant: κ=.15, q=1.4; inside=`5.9`; `1.8^1.4≈2.20`; raw≈12.98 U/s. The permanent law adds about 15.3% at this snapshot (calculated approximate). This is a local comparison only, not a claim about time-to-endpoint.

### Example E — sum of early a prices

Ignoring cent rounding, five a purchases from level 0 to level 5 cost `5×(1.16^5−1)/(.16)≈34.39 U`. With each price rounded upward to cents, exact cost is slightly greater than or equal to the unrounded sum. The requirement to reach five a levels can therefore be funded by an amount near 35 U, before other spending. This is a static cost calculation, not a time estimate.

## 4. Analytical balance questions

### Production history

The future simulator should record exact `P(t)` after each event and summarize the integral of production as Run Units. No closed-form progression curve is claimed because purchasing and unlock events make production piecewise. For intervals with fixed state, `U(t+Δ)=U(t)+P×Δ` if no costs/events intervene. The simulator should use deterministic event handling at unlock thresholds and player interaction times.

### Payback and cost reduction

For a static production increase `ΔP` purchased for price `C`, simple payback is `C/ΔP` seconds, assuming no other effects. This is a comparison aid, not a full strategy metric. Cost-ratio reduction value depends on the number of remaining levels `k`; compare cumulative old/new next-k purchase costs using the exact rounded schedule. An early cost reduction can outperform a multiplier over many levels, but a late one may never repay before the endpoint.

### Buy 1 vs Buy Max

Buy Max is not a separate economy rule. For a fixed state and formula, repeated Buy 1 operations and Buy Max must end with the same variable level and same Units balance, subject only to the event scheduling policy (milestones are checked after the committed transaction). The initial design has no purchase-triggered self-modifying price effect, so batching is safe. If later an upgrade changes a price ratio or reveals new levels during bulk buying, define whether a single Buy Max transaction stops at the pre-purchase unlock limit; proposed behavior: yes, snapshot unlocks and modifiers, then recompute after commit.

### Dominance and bottlenecks to inspect

- Does the lowest-cost generic multiplier dominate variable-specific efficiency at every stage?
- Does UPG-A-04/UPG-B-03/UPG-C-04 repay before the endpoint under all strategies?
- Is Balanced Pair worth pursuing after a player favors one variable?
- Does `c^q` make the same upgrade/purchase order optimal for all policies?
- Can a poor purchase order recover without a prestige, consistent with the layer's finite caps and automatic production?
- Does THM-004 appear before the Journal is useful, or should its requirement coincide with the Journal UI opening?
- Does the Run U threshold make the endpoint inevitable too early once c scaling starts, or too late for semi-idle play?
- Are all one-time upgrades obtainable by the endpoint for a Buy Max-focused policy, not only a theoretical infinite run?

No answer is asserted before Phase 3.

## 5. Player strategy definitions for Phase 3

All are **assumed test policies**, not prescriptions for real players. Use multiple deterministic schedules; store the exact policy version with each report.

### A — Optimized active

- Interact every 5 seconds; evaluate every affordable upgrade and variable level.
- Use a simple lookahead score: estimated next-60-second production gain divided by cost, plus goal-progress bonuses for unlock prerequisites. Recalculate after each purchase.
- Uses Buy 1 for a single level when it reaches a planned level threshold; otherwise Buy Max where a variable is best score.
- Buys cost reductions when the modeled remaining purchase count makes cumulative savings beat immediate output; tests alternate tie-breaking.
- Completes all available theorem/milestone requirements; endpoint at 1e6 Run U.
- Compare against an oracle search on bounded early states if feasible; “optimized” is not assumed globally optimal.

### B — Regular player

- Checks every 60–120 seconds during the first 15 minutes, then every 5–10 minutes; still runs active production while present.
- Buys the first affordable variable, then the first affordable eligible one-time upgrade by UI order, with a preference to buy affordable new variables.
- Uses Buy 1 for variable levels while exploring; uses Buy Max when returning after a break.
- Does not calculate payback; follows clear next goal and buys upgrades when affordance is obvious.
- Endpoint at 1e6 Run U; also record if it misses THM-006.

### C — Buy Max-focused

- Checks every 30 seconds, presses Buy Max on all affordable variables in fixed UI order, then buys all affordable one-time upgrades.
- No custom quantity controls. It may purchase a less efficient item first; this deliberately tests transaction stability and recoverability.
- Uses no manual Observe after first a purchase.
- Repeats until endpoint; record whether fixed UI order creates a substantial pacing penalty.

### D — Semi-idle

- Opens for 5 minutes at the start; thereafter checks at 15-minute intervals (and optionally at 1 hour to emulate a longer absence); production advances continuously between check-ins under the approved offline model.
- At each check-in, buys the best currently obvious variable with Buy Max, then one-time upgrades in UI order; does not auto-prestige.
- Unlocks and theorem discoveries occur automatically when thresholds are crossed; whether offline simulation may cross multiple unlocks must be specified by event stepping.
- Completion criterion is endpoint reached without requiring an overnight wait; report time-to-next-action and longest interval with no meaningful choice.

For all policies, run at least three purchase tie-break orders and record a “no upgrades purchased” recovery path. Randomness is unnecessary; if any is introduced, use fixed seeds.

## 6. Required simulator outputs

At each event and at fixed sampling intervals, record elapsed wall-play time, current Units, Run/Lifetime Units, U/s, levels/effective values, active formula stage, upgrade flags, theorem flags, milestone flags, displayed available purchases, and strategy action. Produce:

- Time to first automatic production, each variable, each theorem, each formula stage and endpoint.
- Purchase sequence with exact cost, post-purchase output, marginal gain and estimated payback.
- Current and cumulative Units; production history sampled at 1-second early / 1-minute later intervals and event boundaries.
- Upgrade efficiency and dominance by stage and policy.
- Longest interval with no meaningful interaction; separately identify voluntary check-in gaps vs forced waits.
- Unlock bottlenecks (requirement near miss, resource affordability, or purchase prerequisite).
- Ending levels, Units, rate, all upgrade/theorem/fragment state and percentage of catalog obtainable by endpoint.
- Difference between strategies, particularly endpoint duration and missing discoveries.
- Arithmetic failures, invalid values, negative balances, cap hits, zero/negative production, duplicate discoveries, event-order dependence and Buy Max mismatch.
- Sensitivity runs with costs, ratios, outputs and thresholds perturbed ±10% and ±20% one parameter family at a time.

## 7. Proposed balance acceptance criteria

These criteria are proposals for owner approval before they become validation gates:

1. First automatic production occurs within 15 seconds for active and regular-start policies; Buy 1 clicks are not required afterward.
2. Regular policy reaches endpoint in 40–60 minutes. Optimized active should not exceed the regular time by more than 20%; semi-idle may take longer but should not require a mandatory overnight wait. These relative targets need owner approval.
3. No policy has more than 5 continuous early-game minutes with no meaningful purchase, unlock, theorem or choice before first prestige, unless the player voluntarily waits.
4. Every theorem intended for Layer 0 is reachable under the regular policy before or near endpoint; no theorem is permanently missable.
5. At least two upgrade categories (immediate output and cost/variable efficiency) are useful in distinct states; no one upgrade is best at every decision state by a large margin.
6. At least 90% of one-time ordinary upgrades are obtainable by the prototype endpoint under regular and Buy Max policies; if not, lower costs or shorten catalog.
7. Buy Max matches sequential Buy 1 end-state exactly for all generated bounded test cases, including rounding, modifiers and caps.
8. Production is nonnegative and finite within supported Decimal domain; formula transitions never decrease output at unchanged state.
9. No mandatory stage depends on a hidden hint or manual clicking beyond the opening; story can be skipped.
10. A ±10% change to a cost/output parameter should produce an explainable change, not a deadlock or multi-order-of-magnitude discontinuity; investigate ±20% for robustness.

Thresholds 2–6 are design judgments, not GDD-approved rules. Review after initial simulations.

## 8. Mathematical invariants

For every valid state and action:

- `n_a,n_b,n_c` are integers in `[0,cap]`.
- `a,b,c≥1`; all variable prices are positive and nondecreasing in level while a fixed ratio is `>1`.
- `κ≥0`, `.5≤q≤1.7`, `M_*≥1` in proposed content; formulas have no division by player-controlled values.
- `P≥0`; adding an unlocked variable at base effective value 1 cannot lower `P`.
- Units, Run Units and Lifetime Units never decrease due to purchases; only spendable Units decreases, by an exact affordable cost.
- Run Units increases by actual generated Units, not spending; Lifetime Units increases by the same generated amount.
- No purchase exceeds the level cap or consumes more than current balance.
- Unlock predicates are monotone within a run unless an explicit condition is state-dependent (e.g., Balanced Pair effect); theorem flags are monotone permanent until hard reset.
- Each theorem/fragment is awarded at most once and ordered deterministically by threshold event order.
- Formula calculation is pure for a fixed state. UI and simulator query the same function.
- At fixed state and price modifiers, `BuyMax(balance)` returns the maximum affordable k; `BuyMax(CostSum(k)-ε)` returns at most k−1 where meaningful.
- Offline/large-step advancement and fine-grained advancement agree within documented Decimal precision when no player actions occur.

## 9. Exploits and edge cases to test

- Buy Max called twice from stale UI state; transaction version mismatch must recalculate.
- Cent rounding causes a candidate geometric total to undercharge by one cent.
- Level cap reached with leftover balance; show no buy action or buy exactly remaining valid levels.
- Theorem gate and variable card unlock occur on the same tick as a purchase; deterministic event order must award theorem then refresh UI without free purchase.
- Offline time crosses multiple thresholds; reveal them in deterministic order, count generated Units once and do not auto-purchase.
- Page hidden/resumed or system clock changes; do not grant duplicate elapsed time.
- Purchase then reset-preview; no actual reset is allowed in prototype.
- Repeated manual Observe macro; it should not become the optimal required strategy after first a.
- Negative, NaN, Infinity, malformed import, or unsupported Decimal layer; reject safely.
- Conditional multiplier boundary at `n_c=8`; display and production must agree on whether UPG-P-03 expires before/after THM-006.
- Respec is not defined; avoid implicit refund or upgrade removal.
- Save restore of permanent Theorems with all variable levels zero; formula stage is known but unavailable until its run gate is met.

## 10. Phase 3 test plan (not executed)

1. **Formula unit table:** evaluate every production stage at boundary levels 0/1, each theorem unlock, multiplier on/off, q cap and variable cap.
2. **Transition property:** for fixed levels, each newly unlocked formula produces at least the prior formula's rate.
3. **Cost table:** list next 20 prices per variable with no modifiers and each cost-reduction modifier; verify cents upward rounding.
4. **Buy Max differential:** compare algorithm to repeated Buy 1 for balances spanning below, exactly at, and above each cumulative price; include maximum levels and very large Decimal exponents.
5. **State invariant/property tests:** random bounded sequences of purchases, production ticks and unlock checks preserve invariants.
6. **Strategy runs:** execute policies A–D; publish full parameter manifest, event logs, milestone table and unknowns.
7. **Sensitivity suite:** adjust each cost/output/unlock parameter family ±10/20%; identify discontinuities and strategy reversals.
8. **Recovery tests:** spend on weak upgrades, buy variables in poor order and skip Observe; verify no softlock.
9. **Offline equivalence:** compare many short deterministic steps with an equivalent long jump between player actions; assert matching currency and unlock state.
10. **Human playtest:** after simulator review, ask first-time players to play without verbal coaching; observe confusion, purchase pauses and formula comprehension. Do not infer “meaningful” from timestamps alone.

No tests or simulations have been run for this document. Phase 3 should be authorized only after the owner approves the layer rules and parameter set.
