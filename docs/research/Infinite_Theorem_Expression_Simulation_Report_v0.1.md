# Expression simulation report v0.1

**Recommendation:** Model B at κ = .50 with the paced costs in `candidate`. A regular policy finished in 41.82 minutes. The second schedule finished in 40.79 minutes. The candidate is ready for owner review and prototype playtesting.

## Engine and method

TypeScript definitions hold content and named parameter configurations. The engine exposes deterministic derived values, precise quote and purchase commands, discovery events and accelerated time advancement. The headless driver supplies the five policies and emits JSON with full parameter manifests, event traces and histories. All values here are simulated unless identified as calculated. Node 24.21.0 was used. Regenerate the matrix with commands in the [README](../../README.md).

Regular default schedule below. Historical A keeps the original coefficient, cumulative threshold and expiring Measured Reserve, but shares the corrected catalog (no paid interface upgrades) and the common opening policy. It is an economic reconstruction, so absolute differences from the historical design are approximate. A-control and B-original differ only in κ.

| Configuration | Change | Proof, min | Convergence, min | Ending levels a/b/c | Upgrades |
|---|---|---:|---:|---|---:|
| A-historical | Historical economy with caveat above | 22.87 | 16.10 | 68/42/19 | 16 |
| A-control | Corrected rules, κ .10 | 22.84 | 16.10 | 70/36/17 | 17 |
| B-original | κ .50 | 16.61 | 11.77 | 60/29/14 | 16 |
| B-600 | c = 600, ratio 1.28 | 13.99 | 9.10 | 73/26/21 | 17 |
| B-120 | c = 1,200, ratio 1.20 | 15.44 | 10.43 | 77/30/22 | 16 |
| B-combined | c = 600, ratio 1.20 | 12.66 | 8.43 | 61/27/22 | 15 |
| C-combined | Whole expression power, capped at 20 c levels | 10.66 | 7.43 | 54/34/9 | 15 |
| B-upgrades | Lower advanced prices on B-combined | 10.50 | 7.19 | 63/27/28 | 15 |
| B-gates | Changed early gates and convergence κ | 9.45 | 5.77 | 48/34/22 | 15 |
| B-paced | Raised costs and reduced early multipliers | 20.11 | 16.17 | 58/39/18 | 17 |
| B-longer | More costly levels, later discoveries | 26.21 | 22.67 | 44/28/20 | 18 |
| B-convergence | Raise convergence gate to 700k | 26.60 | 25.65 | 42/28/21 | 18 |
| candidate | Raise cumulative target to 14M | 41.82 | 25.65 | 58/42/35 | 18 |
| C-paced | Model C on candidate prices and gates | 20.70 | 19.11 | 44/39/20 | 16 |

Cheaper c alone accelerated the economy too far. Model C hit its c cap by the endpoint even on the paced prices. It uses C02 as +.05 exponent, so there is no ineffective c slope purchase. Keep whole-expression powers as an experiment for later. Model D was deferred. The paced iterations changed related groups together. The measurements isolate κ, the individual c price factors and the final threshold. They do not isolate each change inside the larger paced price and upgrade groups.

## Candidate strategy traces

Times in minutes. Estimated forced and voluntary waits are in seconds. Counts include the first a transaction. Each default and alternate candidate strategy bought all 18 upgrades and collected all six laws.

| Strategy | Default | Alternate | Convergence default | Ending a/b/c | Purchase commands | Forced est. | Voluntary est. |
|---|---:|---:|---:|---|---:|---:|---:|
| A Optimized | 38.30 | 38.40 | 22.11 | 59/42/34 | 153 | 40 | 45 |
| B Regular | 41.82 | 40.79 | 25.65 | 58/42/35 | 136 | 40 | 180 |
| C Buy Max | 49.53 | 50.19 | 32.85 | 60/41/34 | 144 | 40 | 75 |
| D Semi-idle | 83.47 | 88.68 | 59.22 | 55/42/36 | 44 | 13 | 480 |
| E Inefficient | 50.76 | 51.48 | 30.05 | 58/41/34 | 151 | 40 | 150 |

The regular run reached 14,000,018.44 Run U at the first eligible millisecond, with approximately 236,190 U spendable and 20,921 U/s. The roughly 16-minute tail after Convergence stayed active by transaction count. This does not demonstrate decision quality. At the endpoint the last regular purchase was within 20 seconds. “Forced” reports intervals with no affordable item, sampled at visits and estimated from current production. Affordable but strategically unattractive items can mask a bottleneck. “Voluntary” includes check-in cadence and saving. Logs retain exact eligibility events and visit snapshots. The driver's final visit timestamp may follow eligibility by up to one visit interval.

## Discoveries in the regular candidate

Rates before/after include owned applicable multipliers. Corresponding fragments and Knowledge entries unlock at each row. First Boundary is awarded separately at eligibility.

| Theorem | Minute | a/b/c | Rate U/s before → after | Improvement and opportunity |
|---|---:|---|---|---|
| Origin | .10 | 1/0/0 | 0 → 1.25 | Automatic generation begins |
| Additive Harmony | 2.25 | 10/0/0 | 5.40 → 6.75 | +25%, b purchases become available |
| Multiplicative Synergy | 6.46 | 17/6/0 | 14.41 → 26.97 | +87%, b and a interact, Contact and Common Ground available |
| Mathematical Preservation | 8.66 | 21/10/0 | 65.81 → 65.81 | Permanent knowledge demonstrated in the Journal |
| Exponential Growth | 9.58 | 25/11/0 | 78.62 → 78.62 | Neutral reveal, then paid c levels grow the factor |
| Convergent Measure | 25.65 | 41/26/18 | 3,636.75 → 4,581.88 | +26%, raises both κ and q |

The representative +47% multiplier jump in the design review assumed fewer levels. The regular proxy reached a higher investment before the gate. Verify whether its larger real jump feels proportionate.

## Upgrade efficiency and bottlenecks

Regular trace simple paybacks after purchase were approximately 50 s for Counted Once, 91 s for Shared Scale, 29 s for Balanced Pair, 121 s for Measured Reserve, and 153 s for Wider Exponent. Open Interval showed a roughly 593 s payback at purchase, but its improvement compounds with interaction and later raises the b-dependent effect. Convergent Terms had no immediate gain and was purchased at 19.77 minutes. Trace affordability and opportunity-cost decisions at this purchase in playtesting. Ratio discounts have no instant rate delta and should be judged on cumulative savings. For example, a c level 16 price drops to about 52% of its former amount with the 1.26 → 1.21 discount, so two or more later c purchases can make it worthwhile. Early generic multipliers are attractive, but the law goals ensure a, b and c levels remain necessary. This is not a proof that every upgrade has a distinct optimal context.

Manual generation was limited after five observations. Calculated comparison: continuing at the study's opening cadence would add 0.83 U/s, about 67% of the first automatic rate. A fast repeat input would add even more. Retiring the action removes that incentive. Historical Measured Reserve could lower income by about 13% at c 7 → 8 absent simultaneous bonuses. The run-long effect passed the traced purchase monotonicity check.

## Sensitivity and tests

Regular sensitivity times for c base price −20%, −10%, +10%, +20% were **39.62, 40.70, 43.16, 43.96 min**. Times for the same perturbations to the Proof threshold were **39.45, 40.66, 42.92, 44.00 min**. Two negative variants slip slightly below 40. None caused a deadlock. These are local one-parameter experiments. Broader interactions and human performance remain unmeasured.

Eight automated test cases passed. They cover the opening, reproducible discovery events, geometric rounding and bulk equivalence, all variable discounts, the historical production drop, stale commands and cap behavior, accelerated versus fine stepping, offline replay protection, dual eligibility conditions, continued earning, formula application and traced candidate policy recovery. This is runtime verification using Node type stripping. No standalone TypeScript checker or browser integration run was performed. Browser persistence, reset/reactivation behavior, and subjective pacing await future work.
