# Infinite Theorem — Expression V2.1 Balance Proposal

Status: simulation-backed proposal; production implementation requires the user's approval.

## Recommended variable economy

Prices are rounded up for each individual item after applying the relevant efficiency discount. For variable `x` at current value `v`, `price = max(1, ceil(base × growth^index × 0.95^discountPurchases))`.

| Variable | Initial value | Base price | Growth | Exponent/index | Unlock | Discount | Cap in model |
|---|---:|---:|---:|---|---|---|---:|
| `a` | 1 | 3 Units | ×1.12 | `a−1` | Start | Foundation Efficiency | 500 |
| `b` | 0 | 40 Units | ×1.15 | `b` | Addition | Secondary Efficiency | 300 |
| `c` | 0 | 50,000 Units | ×1.40 | `c` | Distribution | Dimensional Efficiency | 150 |

The regular simulated player makes the first purchase at 4 seconds (cost 3); the first-time policy at 5 seconds. These proposed variable curves are retained. All three curves remain active in the sample completion run; however, `a` becomes mostly automation-maintained after the middle game, while `b` dominates manual investment. The model's variable caps are safety bounds, not player-facing levels, and should be revisited in implementation.

## Recommended milestones

Use current spendable Units, latch each threshold permanently for the run, and never consume milestone Units. This preserves the requested “Reach X Units” objective and makes spending meaningful after eligibility is latched. The table below is the recommended 7m mastery candidate.

| Milestone | Initial threshold | Proposed threshold | Reward |
|---|---:|---:|---|
| Foundation | Start | Start | Unlock `a`; begin production |
| Foundation Efficiency | 25 | 25 | Unlock Foundation Efficiency |
| Addition | 100 | 400 | Unlock `b` |
| Coefficients | 150 | 600 | Set `β=5`; unlock Beta Refinement |
| Secondary Efficiency | 500 | 2,500 | Unlock Secondary Efficiency |
| Summation | 2,500 | 8,000 | Unlock Batch Acquisition purchase; Buy Max after purchase |
| Multiplication | 10,000 | 20,000 | Set `κ=0.1`; unlock Interaction Refinement |
| Repeated Operations | 25,000 | 50,000 | Unlock Foundation Automation purchase |
| Distribution | 100,000 | 150,000 | Unlock `c`; production becomes expression-wide amplified |
| Dimensional Efficiency | 250,000 | 400,000 | Unlock Dimensional Efficiency |
| Advanced Repeated Operations | 500,000 | 1,000,000 | Unlock Secondary Automation purchase |
| Exponentiation | 1,000,000 | 2,000,000 | Set `q=1`; unlock Exponent Refinement |
| Advanced Automation | 2,500,000 | 4,000,000 | Unlock automated Buy 1/Buy Max selection |
| Expression Mastery | 10,000,000 | **7,000,000** | Complete Expression; record discoveries and future Proof eligibility |

Changing milestone metrics is a consequential design choice. Current-balance thresholds best match the visible objective and prevent idle earned totals from unlocking the whole layer, but purchasing can delay the next eligibility. Cumulative earned Units smooths that effect, yet the same policy completes in about 23.9 minutes rather than the desired 45–60 minutes. Recommendation: keep current balance and latch it; retune thresholds after real playtesting. The 7m candidate only modestly shortens the 8m targeted candidate (regular 58.37 vs 59.00 minutes); it is a pacing nudge, not a fix for earned-metric speed.

## Complete upgrade catalog

Repeatable purchase `n` costs `ceil(base × growth^n)`, where `n` is the number of previous purchases. Each efficiency purchase applies another `×0.95` to that variable's future item prices; discount is applied before ceiling and the floor is 1 Unit. Production refinements are available only after their milestone. “Spent by completion” is the regular 7m/current-balance run, not a universal outcome.

| Upgrade | Unlock | Initial cost / growth | Proposed cost / growth | Effect | Limit | Spent by regular completion |
|---|---|---|---|---|---:|---:|
| Beta Refinement | Coefficients | 75 / ×1.55 | unchanged | `β + 0.5` | 30 | 26 |
| Interaction Refinement | Multiplication | 5,000 / ×1.70 | unchanged | `κ + 0.05` | 25 | 14 |
| Exponent Refinement | Exponentiation | 250,000 / ×2.00 | unchanged | `q + 0.05` | 20 | 5 |
| Foundation Efficiency | 25 Units | 20 / ×1.80 | unchanged | Future `a` cost ×0.95 | 10 | 10 |
| Secondary Efficiency | 500 Units | 250 / ×1.80 | unchanged | Future `b` cost ×0.95 | 10 | 10 |
| Dimensional Efficiency | 250,000 Units | 75,000 / ×2.00 | unchanged | Future `c` cost ×0.95 | 10 | 7 |
| Batch Acquisition | Summation | 1,500 one-time | unchanged | Enable Buy 1 and Buy Max for all variables | 1 | 1 |
| Foundation Automation | Repeated Operations | 15,000 one-time | unchanged | Buy one `a` every 10 sec initially | 1 | 1 |
| Foundation Automation Speed | Foundation Automation purchased | 5,000 / ×2.50 | unchanged | Interval: 10, 8, 6, 4, 2, then 1 sec | 5 | 5 |
| Secondary Automation | Advanced Repeated Operations | 250,000 one-time | unchanged | Buy one `b` every 10 sec initially | 1 | 1 |
| Secondary Automation Speed | Secondary Automation purchased | 100,000 / ×2.50 | unchanged | Interval: 10, 8, 6, 4, 2, then 1 sec | 5 | 5 |
| Advanced Automation | 2,500,000 Units | 1,000,000 one-time | unchanged | Choose Buy 1 or Buy Max per automated `a`/`b` buyer | 1 | 1 |

“Spent by completion” counts upgrades bought at least once, including speed levels. It demonstrates the coefficient upgrades are actively purchased, not merely decorative. The initial catalog remains intact: the simulation does not show an upgrade that is consistently unreachable in the recommended run, though the last two Dimensional Efficiency purchases and final refinement levels are optional near the finish.

## Automation settings and comparison

| Setting | Proposed rule | Tested variants / result |
|---|---|---|
| Independent buyers | Separate enable and status for `a` and `b`; deterministic order `a`, then `b` | Retain |
| Reserve | Fixed configurable reserve; default 0 | 0, 1,000, and 25,000 tested; all complete in 56.20–57.04 min in automation-focused policy |
| Protect next balance milestone | Off by default; reserve set to the next threshold | **Do not recommend**: 1 successful action from 1,923 attempts (0.1% utilization), despite a 55 min completion driven by manual actions |
| Failed attempt | Wait to next interval; no per-frame retry | Retain |
| Advanced mode | After Advanced Automation, select Buy 1 or Buy Max independently | `a`/`b` only; no `c` or coefficient automation |

## Initial vs simulation-adjusted values

Variable prices, growth, discounts, upgrade costs, effects, and limits stayed at the initial proposals. Milestones changed to the recommended table above, and mastery was lowered from the initial 10m to 7m after comparison of targeted 8m and 7m candidates. The threshold set in the simulator was also tested at 12m mastery (“paced”); that candidate yields roughly 70–81 minutes for balance-based policies and is rejected for a 45–60 minute Expression target. The unadjusted original milestones yield roughly 51–66 minutes for balance-based policies, but their very early 100/150 thresholds combine with a 3–5 second click policy to unlock addition/coefficients in the first few seconds; retuning early gates to 400/600 creates a clearer foundation stage. The final recommendation remains provisional pending human playtesting.
