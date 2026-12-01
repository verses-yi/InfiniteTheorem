# Expression formula review v0.1

**Recommendation for owner review:** Start with Model B at κ = 0.50. Compare an exponent on the whole expression (Model C) against the existing outer power factor before choosing the final law. The multiplication discovery needs a stronger effect. The more pressing pacing risk is how long it takes to buy the next meaningful improvement.

This review builds on GDD v0.3, the Phase 1 findings and reference analysis, and the Phase 2 design and balance specifications. All proposed changes are candidates. Calculations below are static comparisons, with no playthrough or simulated completion times.

## A and B — From addition to multiplication

Model A is readable and safe at discovery. The first plausible additive unlock at five a levels gives 2.25 → 3.25 U/s (+44%, raw). Multiplication at five a and three b levels gives just 3.85 → 4.21 (+9.4%). The product is a good idea, but at κ = 0.10 it can look like a small bonus. Linear effective values paired with geometric prices also mean the next level gets expensive much faster than its output improves, unless later laws or discounts change its value.

Calculated at a = 2.25, b = 1.60. Each marginal gain assumes one level at the baseline steps of +.25 a or +.20 b. No paid bonuses.

| κ | U/s after discovery | Gain over addition | Next a Δ U/s | Next b Δ U/s |
|---:|---:|---:|---:|---:|
| .10 (A) | 4.21 | 9% | .290 | .245 |
| .25 | 4.75 | 23% | .350 | .313 |
| .50 | 5.65 | 47% | .450 | .425 |
| .75 | 6.55 | 70% | .550 | .538 |
| 1.00 | 7.45 | 94% | .650 | .650 |

A larger κ makes investment in either variable increase the value of the other. It does not guarantee balanced purchases. At κ = .50, the next a and b cost 10.51 and 72.64 U, respectively. With 75 U, either is affordable and static payback is about 23 s for a versus 171 s for b. Buy a for income unless b advances a goal such as unlocking c. At κ = 1, the marginal gains tie and the price gap remains. A fixed .05 coefficient upgrade also becomes a smaller relative bonus as κ rises. At fixed levels production remains constant through time, and geometric prices eventually outgrow the product of linear levels. The danger is compressing the middle of the run, particularly when other upgrades stack.

## C — Exponentiate the expression

Let X = a + b + κab. Use X^q with q starting at 1. Each .05 exponent increment multiplies output by X^.05, so buying c rewards investment in both earlier variables. For a fixed q above 1, an increase in X also has a bigger percentage effect on output than it does under the outer-factor formula. The law is easy to explain in the UI if the next c level shows the before and after rate.

| q step per c level | q at 10 | q at 20 | Next c increase at X = 10, before cap |
|---:|---:|---:|---:|
| .025 | 1.25 | 1.50 | 5.9% |
| .05 | 1.50 | 2.00 | 12.2% |
| .075 | 1.75 | 2.50 | 18.9% |
| .10 | 2.00 | 3.00 | 25.9% |

I would compare .025 and .05 and cap the purchasable c levels at 20. A cap on q alone makes later purchases worthless unless they have a separate benefit. A smooth alternative is q = 1 + n_c/(20+n_c), which reaches 1.5 at level 20 and approaches 2. Use the hard purchase cap first because it's easier to communicate. Future layers can add an explicitly bounded exponent adjustment or multiply the result outside the power. Raising all future multipliers to q or letting Units determine q would make the system harder to control.

## D — Variable milestones

At fixed levels the formula gives a clear saving target. It also grants little reason to stop one purchase short, and a player who can reach the next threshold with Buy Max can outperform a player buying the best visible individual level. For a, the recurring bonus outgrows 1.16 price scaling when the multiplier exceeds 1.16^interval. The respective thresholds for intervals 5, 10 and 20 are about 2.10, 4.41 and 19.46. All nine proposed combinations fall below those thresholds at base prices. With the discounted ratio 1.13, however, ×2 every five levels exceeds 1.13^5 ≈ 1.84, before counting the linear term and interactions. That combination could make a rush to a dominate.

I would test one milestone on a, such as ×1.25 at level 10, before trying repeating milestones. As an independent comparison under A, a recurring ×2 at levels 10, 20, and so on gives raw rates 4.21, 14.54 and 76.35 in the three states below (including the existing outer power). At level 9 → 10 effective a jumps from 3.25 to 7. This is a much larger incentive than adjacent levels and would compete with the Theorem reveals. Another candidate is a one-time milestone that raises κ when both variables reach modest levels. That rewards joint investment with a single visible target.

## Representative purchase comparisons

Calculated raw rates. Levels are assumed snapshots, not predicted player states. Early c is locked. Late Convergent Measure and temporary bonuses are excluded to isolate the laws. C is shown with κ = .50 to isolate the difference from B.

| State (a,b,c levels) | A | B (.50) | C (.50, .05 step) | Next prices a / b / c, U |
|---|---:|---:|---:|---|
| Early (5,3,0) | 4.21 | 5.65 | 5.65 | 10.51 / 72.64 / locked |
| Middle (10,6,4) | 8.76 | 12.93 | 15.00 | 22.06 / 131.90 / 3,221.23 |
| Late (20,12,8) | 24.56 | 42.08 | 64.44 | 97.31 / 434.89 / 8,646.92 |

| State / model | Next a Δ U/s | Next b Δ U/s | Next c Δ U/s |
|---|---:|---:|---:|
| Middle A | .413 | .365 | .947 |
| Middle B | .711 | .745 | 1.397 |
| Middle C | .995 | 1.042 | 1.791 |
| Late A | .719 | .687 | 3.535 |
| Late B | 1.449 | 1.718 | 6.057 |
| Late C | 3.128 | 3.712 | 10.337 |

At the middle B snapshot with 500 U, c is unavailable on price alone. Get a or b immediately, or save 2,721.23 more for c. At the raw rate that shortfall takes about 211 seconds at fixed output. If Counted Once and Shared Scale are owned, the rate is about 29.09 U/s and that same wait is about 94 seconds. All three marginal gains scale by 2.25. With sufficient balance, middle B static paybacks before those multipliers are about 31 s, 177 s and 2,306 s for a, b and c. Middle C reduces the c payback to about 1,799 s, still a long time relative to a. Payback omits progress toward a discovery, but c needs either a much stronger goal reward or cheaper levels. At level 4, the c ratio discount from 1.28 to 1.23 cuts the next cost by about 15%, before paying the upgrade's own 10,000 U price. That is hard to justify for just one purchase.

## Theorems and adjacent rules

- **Additive Harmony** already offers about +44% at minimum a. Keep it as a clear example of a discovery changing the formula.
- **Multiplicative Synergy** should initially target roughly +35–60% at the expected unlock state. κ = .50 reaches that range in the worked example. Test κ = .25 and .75 as sensitivity cases.
- **Exponential Growth** gives 0% immediately at c = 0 under both power laws. That's acceptable if the reveal comes with an affordable first purchase. At X = 10, the first c level gives about +5.9% under B and +12.2% under C at a .05 step. Show that gain before the player spends.
- **Convergent Measure** should reward the third variable and keep a and b relevant. Under B, test raising κ from .50 to .60 at convergence while leaving q gains out of the first comparison. At the late snapshot this gives roughly +10% from the change in κ alone. If the discovery requires saving for an 18,000 U prerequisite as well as eight c levels, compare a cheaper or automatic milestone before tuning the bonus upward.
- **Clear Notation and Quiet Observation** should become automatic interface improvements. Update Mathematical Preservation to count two economic upgrades explicitly. Put Observe out of the main flow once passive income starts.
- **Proof** should ask for the six Theorems and a cumulative Units target if the game clearly surfaces the next prerequisite. That makes completing the set part of the ending. Test whether convergence becomes the real gate while the Units goal adds a long tail, or whether the Units goal is redundant. Keep 1,000,000 as a comparison case, alongside lower calibrated targets.
- **Measured Reserve** can make production fall. Under A, moving from c level 7 to 8 changes the power factor from 1.7^1.2 to 1.8^1.3. After losing ×1.30, the ratio is about .874, a drop of roughly 13%, when convergence does not activate. Replace it with a permanent-in-run ×1.15 once c is unlocked, then test whether its price merits the effect.
- **Buy Max** can scan the capped list of individually rounded prices, accumulating exact cents and stopping at the first unaffordable price or cap. At most 500 entries for any one variable under the current caps. Use monotone prices and exact rational price calculations rounded to integer cents. Test equivalence with identical modifiers and fixed purchase availability.

## Parameters to compare and owner decisions

Keep the linear a and b effective values while testing κ. Start with the existing a price of 5 U at ratio 1.16, b at 40 U at 1.22, c at 1,200 U at 1.28 as controls. Test b ratio 1.18 and c base 400–800 U with ratio 1.18–1.23 independently. These are proposed experiment ranges. Under B keep the existing c effective value while testing prices. Under C remove the c effective-value upgrade or replace it with a small, explicitly capped exponent increment. Reprice Productive Contact after comparing its savings or output with a variable level. Test replacing cheap unconditional multipliers that always beat comparable purchases. Adjust Show Next Goal around affordable steps toward c and convergence.

The owner decisions are whether to favor the clearer outer factor or the stronger expression-wide exponent, whether to require every Theorem at Proof, and whether a one-time variable milestone fits beside the permanent discoveries.

## Phase 3 experiments

Compare A against B at four κ values with prices held fixed, then compare B and C with independent c price changes. Add D as one single-variable variant. Record time to each law, next affordable goal purchase, unspent balance, which upgrades were skipped, and the time between last discovery and Proof. Run a regular player who takes five opening actions promptly, rechecks every 10–20 seconds when active and takes occasional 1–3-minute breaks. Keep separate optimized, Buy Max and periodic check-in policies. Compare buying a immediately versus saving for b and c, measure recoverability after inefficient purchases, and check that no purchase reduces income. Treat the 40–60 minute first run as a pacing target to validate. Phase 3 requires owner review.
