# Expression balance specification v0.2

Candidate approved for Phase 4 prototyping. The complete parameter manifest is the `candidate` configuration in [engine/content.ts](../../engine/content.ts). The [Expression Design](Infinite_Theorem_Expression_Design_v0.2.md) gives every candidate price, condition, and effect. GDD v0.4 remains authoritative.

## Calculation and command contract

For each variable, round the geometric price up exactly using integer arithmetic. With base price C in cents and ratio R in hundredths, price in cents is ceil(C × R^n / 100^n). A discount subtracts 3, 4 or 5 ratio points for a, b or c respectively, with a minimum ratio of 1.01. For the candidate the resulting ratios are 1.23, 1.25 and 1.21. Buy Max adds individual prices in order up to the cap. Commands take a preview and reject stale revisions or changed cost and quantity. Nonrepeatable upgrades accept a single purchase. Advance the clock to action time, evaluate all unlocks, validate the proposed purchase, debit balance, change levels or flags, reevaluate discoveries and emit events. Purchases never change cumulative generation.

Effective values are 1 + purchased level × slope. Candidate slopes are .25, .20, .10, or .30, .24, .12 with A02/B02/C02. Select successively 0, a, a+b, X = a+b+κab, and Xc^q. κ = .50 + .10[B04] + .10[Convergence]. q = .5 + .1 min(n_c,10) + .10[C03] + .10[Convergence]. Terms in brackets are 1 when present. At stage four or five apply C01 as an outer multiplier. A01, A03, A05, B01, P01 and P03 apply once when owned. B05 and P02 require both effective a and b at least 2. Multiply after raw production. Proof requires 14,000,000 Run Units and six laws. Store actual threshold crossing time and leave progression running.

The engine uses built-in BigInt for economic ledgers and rational geometric prices, and binary64 for bounded powers and rates. No third-party numerical library or license is needed at this scale. The runtime supports arbitrary integer balances and exact cent prices at integer levels up to 1,000. Production must be finite and within 0–1 billion Units/s. Round the computed rate to the nearest millionth of a Unit/s once. Millisecond time yields a ledger in billionths of a Unit, accumulated exactly. UI rounding must never set affordability. Number conversion is used for telemetry and policy scoring. Purchase totals and economic thresholds use fixed point integers.

Advancement divides elapsed time at the first representable millisecond meeting a passive threshold. At each segment start production is constant. Unlocks, discoveries and completion are checked at each boundary. Offline resume uses the same advance command. A wall-clock cursor consumes elapsed time only once, caps each resume at a proposed 24 hours, and ignores duplicate or backwards timestamps. Integrators must persist the cursor, provide the authoritative clock and avoid also crediting that elapsed time through the live tick. Save serialization and migrations are Phase 4 integration work. Proof reset and rewards remain outside the engine API.

## Reproducible policies

Each policy uses five evenly spaced Observations and buys a at 6 seconds. The default visit intervals and nominal action limits differ. The second deterministic variant inserts two extra seconds on alternate visits.

| Policy | Visit interval | Actions at visit | Selection behavior |
|---|---|---:|---|
| A Optimized heuristic | 5 sec | up to 4 | Scores immediate gain per U, alternates goal progress and efficient purchases, may save for a goal within 45 sec. No global optimality claim. |
| B Regular proxy | 20 sec | up to 2 | Follows attainment goals, saves for required purchases, prefers Counted Once and positive-output upgrades; uses Buy Max for variables every fifth visit when it reaches the fallback. The fallback uses marginal-value ranking as a proxy for an obvious purchase. |
| C Buy Max | 15 sec | up to 2 | Frequently spends on a or b with Buy Max, also follows goals and can advance all discoveries. |
| D Semi-idle | 20 sec for 3 min, then 8 min | up to 12 | Resolves goals in batches, buys variables with Buy Max and allows production during absences. |
| E Inefficient | 30 sec | up to 2 | Overinvests in a, sometimes saves for Wider Exponent, and eventually follows the same public goals. |

Target order in the policy is required a levels, b for product and c unlock, a10/b6, required c levels, then Convergent Terms. Thresholds still apply even if purchases happen early. Automated policies can make decisions with cleaner information than a first-time human. Wait figures measure lack of any currently affordable purchase, or declining/deferring an affordable action as sampled by the strategy. They are proxies and can miss stretches with no *useful* purchase. See the [simulation report](../research/Infinite_Theorem_Expression_Simulation_Report_v0.1.md) for measured runs.

## Acceptance and playtest

The candidate meets the first automatic production and regular endpoint timing targets under the two recorded schedules. All five strategies recover and acquire all 18 economic upgrades by eligibility in both schedules. Observed candidate purchases never reduced income. The first useful upgrade lands around 1:46 in the regular trace. Semi-idle takes about 83–89 minutes, with Convergence beyond the usual window. The regular tail after Convergence is about 16 minutes. These are pacing issues to observe, even though players are still buying levels. A deterministic policy cannot determine whether a choice feels meaningful.

Have first-time players explain why they want a, b and c, read the next-goal card without coaching, and complete a run with timestamps for meaningful decisions. Inspect pauses around c purchases and the Convergent Terms save. Test whether players can notice the real value of ratio discounts. Check whether a closing milestone or an earlier endpoint improves the last stretch. Do not treat classifying a purchase as affordable as proof of good pacing.
