# Infinite Theorem — Expression V2.1 Simulation Report

Status: isolated headless model only. No production engine, interface, save format, or deployment was changed. Full event-level source output is in `simulation-data.json`; reproducible model source is `tools/expression-v21-sim.mjs`.

## Method

The model compares 11 behavior policies: first-time, regular, optimized, variable-focused, coefficient-focused, efficiency-focused, Buy Max-focused, automation-focused, semi-idle, milestone-prioritizing, and spend-most. It runs current-balance and cumulative-earned milestone metrics against the provisional, paced, targeted 8m, and recommended 7m threshold sets (176 policy/metric/threshold combinations), then tests four automation reserve variants. It records every purchase/upgrade/automation attempt, milestone eligibility, production rate, and balance. The regular policy checks the shop every 2 seconds, first-time every 5 seconds, optimized every second, and semi-idle every 30 seconds. This is a policy model, not user research.

## Candidate comparison

The recommended candidate uses current spendable balance, latched eligibility, and the 7m mastery threshold. Completion is 57.04–64.85 minutes across active and semi-idle policies, matching the 45–60 minute aim for active players and slightly exceeding it for semi-idle play. Targeted 8m thresholds give 58.25–65.93 minutes. The 12m paced candidate takes about 69.72–81.41 minutes under balance measurement. Cumulative earned measurement finishes in 22.98–41.68 minutes for the 7m set; it is too fast for the target. The original provisional set takes 50.94–62.39 minutes, though Addition and Coefficients are reached almost immediately at 100/150 Units.

| Policy | Click/check cadence | First purchase | 7m balance completion | Successful manual shop actions | Before Buy Max | After Buy Max | Actions/min | Longest gap between successful manual actions |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| First-time | 5 sec | 5 sec | 62.39 min | 270 | 73 | 197 | 4.33 | 83 sec |
| Regular | 2 sec | 4 sec | 58.37 min | 273 | 116 | 70 | 4.68 | 94 sec |
| Optimized | 1 sec | 3 sec | 57.79 min | 279 | 115 | 164 | 4.83 | 88 sec |
| Variable-focused | 3 sec | 3 sec | 57.99 min | 279 | 117 | 162 | 4.81 | 90 sec |
| Coefficient-focused | 3 sec | 3 sec | 58.45 min | 275 | 115 | 160 | 90 sec |
| Efficiency-focused | 3 sec | 3 sec | 57.82 min | 275 | 115 | 160 | 90 sec |
| Buy Max-focused | 3 sec | 3 sec | 57.94 min | 279 | 113 | 166 | 88 sec |
| Automation-focused | 3 sec | 3 sec | 57.04 min | 274 | 114 | 160 | 90 sec |
| Semi-idle | 30 sec | 30 sec | 64.85 min | 128 | 18 | 110 | 1.97 | 2.5 min |
| Milestone-prioritizing | 4 sec | 8 sec | 58.20 min | 265 | 116 | 149 | 4.55 | 92 sec |
| Spend-most | 3 sec | 3 sec | 58.16 min | 275 | 114 | 161 | 4.73 | 90 sec |

“Manual shop actions” combines a variable purchase (which may buy many items) and an upgrade purchase. “Before/after Buy Max” counts only manual variable-purchase events around the Batch Acquisition purchase; upgrades are excluded. It therefore is not a raw click count or the number of individual levels bought.

## Discovery and utility timing: regular candidate

| Event | Time |
|---|---:|
| First `a` purchase | 4 sec |
| Foundation Efficiency eligibility | 16 sec |
| Addition eligibility / `b` unlock | 2 min 28 sec |
| Coefficients / `β=5` | 2 min 37 sec |
| Secondary Efficiency eligibility | 5 min 38 sec |
| Summation eligibility | 11 min 16 sec |
| Batch Acquisition purchase; Buy Max enabled | 11 min 16 sec |
| Multiplication / `κ=0.1` | 18 min 48 sec |
| Repeated Operations eligibility | 24 min 12 sec |
| Foundation Automation purchase | 24 min 12 sec |
| Distribution / unlock `c` | 36 min 24 sec |
| Dimensional Efficiency eligibility | 40 min 43 sec |
| Advanced Repeated Operations eligibility | 44 min 48 sec |
| Secondary Automation purchase | 44 min 48 sec |
| Exponentiation | 49 min 57 sec |
| Advanced Automation eligibility | 53 min 46 sec |
| Advanced Automation purchase | 53 min 52 sec |
| Expression Mastery | 58 min 22 sec |

The model's “meaningful decisions per minute” field is successful manual shop actions per minute, not a qualitative estimate of decision quality. It ranges 4.33–4.83 across active policies and 1.97 for semi-idle. Current-balance eligibility is latched after first reaching the requirement, so spending afterwards does not erase it.

## Representative regular purchase sequence

This is the simulated regular player's observable sequence, grouped into phases; detailed event rows are in JSON. Starting at one `a` and one Unit/sec, the player buys individual `a` roughly every two seconds. At 25 Units the player starts buying the 20-Unit efficiency upgrade, repeatedly taking the available discount when affordable. Once `b` unlocks, the player buys `b` one at a time; its first price is 40 Units, and its contribution becomes substantially stronger when Coefficients sets `β=5`. Beta Refinement is purchased repeatedly when affordable. At 8,000 Units, Batch Acquisition costs 1,500 Units and unlocks Buy Max. The regular policy makes 116 individual variable-purchase events before that unlock; it buys 70 more manual variable-purchase events after, often purchasing multiple `b` levels per event once the modeled affordability condition is met.

At Multiplication the player begins purchasing Interaction Refinement, balancing it with `b`. Foundation Automation is bought at 24:12, followed immediately by several speed upgrades; automation maintains `a` while the player continues to purchase `b` and later `c`. At 36:24, `c` unlocks at a 50,000-Unit first cost; subsequent prices grow ×1.40, and the player buys Dimensional Efficiency when it fits. Secondary Automation arrives at 44:48. Exponentiation arrives at 49:57; `q` refinement purchases begin at 250,000 Units and double each time. Advanced Automation is purchased at 53:52, after which the automated buyers can use Buy Max. The run ends at 58:22 with `a=135`, `b=90`, `c=16`, `β=18`, `κ=0.8`, `q=1.25`; ending production is about 396,108 Units/sec.

The first 116 variable events occur before Buy Max in this simulated regular strategy, at 11:16, which is within the requested 10–15 minute feel but still a large number of repeated actions. Buy Max then reduces variable-purchase events; there are 70 manual variable events after it. The model indicates the timing target is met, but the high pre-unlock input count warrants a playtest for fatigue because the policy model does not score enjoyment.

## Automation and interactions

Automation-focused candidate has 1,923 automated attempts, of which 114 succeed (5.9% utilization) in the recommended no-protection/no-fixed-reserve run. The final automation layer adds limited value before the 58-minute finish. Fixed reserves of 0, 1,000, and 25,000 complete in 57.04, 56.74, and 56.20 minutes respectively; this counterintuitive faster result is policy noise from spending choices, not evidence that a reserve increases production. Under “protect next balance milestone,” only 1 of 1,923 automated attempts succeeds (0.1%); completion still occurs at 55 minutes because the manual policy continues to spend. This validates leaving milestone protection disabled. The model logs a successful attempt as a purchase action; failures wait until the next interval.

## Problems and recommendations

- **Buy Max arrives late:** 116 regular single-variable purchase events occur before Batch Acquisition at 11:16. Review the 8,000 threshold and 1,500 cost, aiming to bring the unlock into the requested 10–15 minute window while reducing repeated input.
- **Early gate gap:** Addition/coefficients at 400/600 are reached at 2:28/2:37 in the regular policy, not within the requested first 2–5 minutes? They fit, but the first 150 Units proposal was too fast. Keep the retuned gates and verify the additive-only `b` interval feels brief.
- **Automation is expensive and low-use:** foundation automation is bought at 24:12 and `b` automation at 44:48. Attempts are frequent but successful utilization is modest, especially with rising prices. Keep reserve protection off; consider a less aggressive automation cadence or lower costs only after playtesting.
- **Long gaps remain:** active policies have 83–94 second longest gaps between successful manual shop actions; semi-idle reaches 2.5 minutes. The simulation counts checks, not meaningful choices, and cannot establish whether these waits feel empty.
- **No modeled hard progression wall:** all tested policies complete within the 30-day cap. Production and costs remain finite in tested ranges.
- **Balance strategy sensitivity:** current-balance metric preserves a 45–60 minute active run, while earned-currency cuts completion to under 42 minutes even for semi-idle. Retain latched current balance in this proposal.

## Limitations

The simulator is an isolated JavaScript economic model and not the browser engine. It approximates one policy per named behavior and lacks human subjects, UI timing, save/load, offline progression, real frame scheduling, device performance, and cross-version compatibility. The “optimized” policy is a greedy gain-per-cost heuristic, not a proof of optimality. The simulation verifies selected formula invariants and event accounting; it does not establish production acceptance. Do not treat these times as a release guarantee.
