# Expression design v0.2

Simulation-supported design approved for Phase 4 prototyping. GDD v0.4 governs confirmed requirements. v0.1 remains the source for unchanged presentation details. This revision covers the first Expression run through its completion preview.

## Opening and economy

Show “Before everything, there was nothing.” followed by “And then, there was one.” Begin Discovery opens a 0 U dashboard. Observe grants 1 U up to five times and retires when a is bought. Spending affects only the available balance. Run and lifetime counters record all generation. Units are the sole currency. The three purchased level counts start at zero. Show the formula breakdown automatically as terms are revealed. Repeatable variables offer Buy 1 and Buy Max. Each upgrade has one Buy action.

| Variable | First price | Ratio | Level cap | Base effective value | Role |
|---|---:|---:|---:|---|---|
| a | 5 U | 1.26 | 500 | 1 + .25n_a | Available at the opening. Sustains initial production. |
| b | 85 U | 1.29 | 300 | 1 + .20n_b | Additive term and later interaction partner. |
| c | 1,600 U | 1.26 | 150 | 1 + .10n_c | Changes the multiplier on the whole expression. |

Next price is base price × ratio^current level, rounded up to the cent. Discount upgrades substitute the specified ratio. Buy Max sums exact cent prices until the next debit would exceed the balance or the cap.

## Discoveries and production

Run generation drives gates unless the table specifies lifetime. Discoveries are automatic and free. Each adds a noninterruptive notification, a permanent Journal entry, a fragment, and practical Knowledge. Undiscovered starts, rules and fragments stay hidden. The engine awards eligible laws in table order on the same event, and otherwise records the order in which they actually occur.

| ID | Theorem | Requirement | Immediate effect / milestone |
|---|---|---|---|
| THM-001 | The Origin | First a purchase | Formula panel, passive P = a. |
| THM-002 | Additive Harmony | Origin, n_a ≥ 5, Run U ≥ 360 | Reveal b. P = a + b, with b = 1 before first purchase. |
| THM-003 | Multiplicative Synergy | Additive Harmony, n_b ≥ 3, Run U ≥ 2,800 | P = a + b + κab with κ = .50. |
| THM-004 | Mathematical Preservation | Origin, lifetime U ≥ 9,000 and two economic upgrades | Records permanence. No direct output bonus. |
| THM-005 | Exponential Growth | Multiplicative Synergy, n_b ≥ 4, Run U ≥ 13,000 | Reveal c and P = (a + b + κab)c^q. q = .5 + .1 min(n_c,10). |
| THM-006 | Convergent Measure | Exponential Growth, n_c ≥ 10, Run U ≥ 700,000 and Convergent Terms owned | Increase κ by .10 and q by .10. |

P above is raw production and receives the applicable multipliers below. Before a, P = 0. At c reveal, c = 1 and its factor is neutral. At first purchase c becomes 1.1 and q becomes .6 with no paid modifiers, so the factor increases to about 1.059. The outer factor is a power of c, with a variable exponent, and no direct feedback from Units into the rate. Stable Stream opens the upgrade panel five seconds after the first a purchase. All six laws and at least 14,000,000 Run U trigger the Proof preview. Keep all progress, store an immutable completion snapshot, and allow purchases and production to continue.

## Economic upgrades

All 18 purchases are one-time, nonexclusive and run-only. The upgrade panel is required for each. Multiply applicable production bonuses once after evaluating raw production, including Counted Once and Repeated Measure. Conditional factors use the current effective a and b. IDs use the same suffixes as the engine, with the UPG prefix in player design references.

| ID / name | Additional gate | Cost U | Effect |
|---|---|---:|---|
| A01 Counted Once | n_a ≥ 1 | 70 | ×1.35 |
| A02 Wider Measure | n_a ≥ 3 | 45 | a slope .30 |
| A03 Steady Accumulation | Run U ≥ 30 | 180 | ×1.25 |
| A04 Patient Pricing | n_a ≥ 5 | 320 | a ratio 1.23 |
| A05 Repeated Measure | n_a ≥ 8 | 650 | ×1.35 |
| B01 Shared Scale | Additive Harmony | 900 | ×1.25 |
| B02 Open Interval | n_b ≥ 2 | 240 | b slope .24 |
| B03 Lower Entry | Additive Harmony | 850 | b ratio 1.25 |
| B04 Productive Contact | Multiplicative Synergy | 2,100 | κ + .10 |
| B05 Balanced Pair | n_a ≥ 8 and n_b ≥ 4 | 2,500 | ×1.25 while effective a and b are both ≥ 2 |
| C01 Third Coordinate | Exponential Growth | 4,400 | ×1.20 |
| C02 Curved Measure | n_c ≥ 3 | 6,800 | c slope .12 |
| C03 Wider Exponent | Exponential Growth | 10,000 | q + .10 |
| C04 Patient Curvature | n_c ≥ 4 | 8,200 | c ratio 1.21 |
| C05 Convergent Terms | n_a ≥ 10, n_b ≥ 6, n_c ≥ 5 | 42,000 | Satisfies the purchase requirement for Convergent Measure |
| P01 Next Measure | Run U ≥ 250 | 2,300 | ×1.25 |
| P02 Common Ground | Multiplicative Synergy | 1,900 | ×1.20 while effective a and b are both ≥ 2 |
| P03 Measured Reserve | Exponential Growth and Run U ≥ 10,000 | 12,000 | ×1.15 for the rest of the run |

## Journal and completion

Show only known entries. The Theorems tab states the law, its discovery order, current effect and permanent status. Fragments are optional. Knowledge entries explain, in law order, Units and variable levels, addition and Buy Max, interaction, permanent knowledge, powers and effective values, convergence, and the Proof preview. Use generated current-state examples.

| Event | Fragment | Exact copy |
|---|---|---|
| Origin | 01 The Beginning | Every infinity begins somewhere. Yours begins with one. |
| Additive Harmony | 02 Another Measure | A single quantity can grow. But what happens when another is introduced? |
| Multiplicative Synergy | 03 The Relationship | The numbers themselves are not the answer. Look between them. |
| Mathematical Preservation | 04 The Forgotten | You are not creating the laws. You are remembering them. |
| Exponential Growth | 05 Beyond Growth | What if the rules governing growth could themselves grow? |
| Convergent Measure | 06 Convergence | They were never separate. You simply could not see the connection. |
| Completion | 07 The First Boundary | Let go of what you have accumulated. Keep what you have learned. The first Proof awaits. |

Keep the v0.1 pastel dashboard, progressively revealed cards and accessible labels. Display discovered requirements and rate changes separately from story hints. At completion, show the six Theorems and cumulative Units met, a preview of what a future reset would retain, and Continue observing.

### Future reset intent

Theorems, fragments, discovery history, lifetime generation and settings persist. Balance, Run U, variables, standard upgrades, current-run gates and completion flag reset. Derived values are recomputed and the time cursor restarts at the reset. Future run gates govern access to known laws. The headless Layer 0 state currently represents a single run, so no reset path consumes permanent flags or reactivates stage gates. Mathematical Preservation tells the player why discoveries will remain.

## Change log from v0.1

- Corrected the catalog from 20 to 18. Clear Notation becomes automatic and Observe retires for free. Preservation counts economic upgrades.
- Replaced Measured Reserve's disappearing ×1.30 with run-long ×1.15, gated on c discovery. This removes the income drop when c reaches level eight.
- Selected κ .50 and capped q's level contribution at 1.0. Paid and discovery modifiers give a maximum q of 1.7. Corrected the neutral c reveal versus the positive first c purchase.
- Unified variable and upgrade gates, multiplier placement and exact cent rounding with the engine. Run and lifetime generation remain unchanged by purchases.
- Revised variable ratios, prices, upgrade values and law thresholds. Convergence now requires c level ten and 700,000 Run U.
- Proof eligibility requires all six laws and 14 million Run U in the proposed candidate. Completion emits once and retains the active run.
- Adopted the revised seven fragments and separated their discovery timestamps from practical Knowledge unlocks conceptually while emitting both on the same progression event.
