# Infinite Theorem — Expression V2.1 Design Proposal

Status: analysis and simulation proposal only. This document does not authorize production implementation.

## Design loop

Expression follows **Discover → Develop → Optimize → Automate → Expand**. Units are the sole spendable currency. The player buys each variable directly with Units, keeps its value as a nonnegative integer, and gains production from every purchase. The start state is `a = 1`, `b = 0`, `c = 0`; production starts at 1 Unit/sec. There is no unlimited free “Observe +1” action: it would bypass the purchase economy and the 3–5 second first-purchase beat.

Early play emphasizes individual purchases. Summation plus the one-time Batch Acquisition purchase enables Buy 1 and Buy Max for all Expression variables. Automation is purchased separately for `a` and `b`, with independent on/off controls and speed. Advanced Automation later lets each automatic buyer use Buy 1 or Buy Max. No `c` or coefficient automation is included.

## Equation and discovery sequence

| # | Discovery and correct classification | Displayed expression / definition | Gameplay unlocked |
|---|---|---|---|
| 1 | Foundation — variable/definition | `U = a` | Start production and buy `a`; a variable represents a numerical value. |
| 2 | Addition — arithmetic operation | `U = a + b` | Unlock `b`; the output is the sum of two terms. This is an introductory stage before its coefficient arrives. |
| 3 | Coefficients — algebraic notation/concept | `U = a + βb`, initially `β = 5` | Unlock repeatable Beta Refinement; `β` multiplies `b`, so each increase strengthens all `b` contribution. |
| 4 | Summation — mathematical notation | `Total Cost = Σ C(x+k)`, `k = 0…n−1` | Purchase Batch Acquisition to enable Buy Max. It sums individually rounded item costs exactly. |
| 5 | Multiplication — arithmetic operation | `U = a + βb + κab`, initially `κ = 0.1` | Unlock repeatable Interaction Refinement. `a` and `b` now each affect the interaction term. |
| 6 | Repeated Operations — gameplay discovery | No new production identity | Purchase Foundation Automation for `a` and its speed upgrades. Iterative purchasing is a game process, not a theorem. |
| 7 | Distribution — algebraic property | `U = (1+c)(a+βb+κab)` | Unlock `c`, expression-wide amplification, and Dimensional Efficiency. Optional expanded/factored display is allowed, with identical output. |
| 8 | Advanced Repeated Operations — gameplay discovery | No new identity | Purchase `b` automation and speed upgrades, reducing older-variable upkeep. |
| 9 | Exponentiation — operation | `U = (1+c)^q(a+βb+κab)`, initially `q = 1` | Unlock repeatable Exponent Refinement. Fractional powers are shown only in factored form. |
| 10 | Expression Mastery — layer milestone | No new identity | Record completion, discoveries, completion summary, optional short story fragment, and eligibility for a future Proof layer. Do not reset or implement Proof here. |

Use “Mathematical Discoveries” as the Journal category. Classify individual entries accurately; do not call automation a theorem. Do not show derivative notation, `U′`, integrals, matrices, trigonometry, or complex numbers in Expression.

## Variable acquisition and costs

All prices are paid in Units and use the same authoritative rules for manual, Buy Max, automation, offline progress, and save restoration. Each next item is rounded up separately, then discounts are applied before that rounding:

`price(id, n) = max(1, ceil(base × growth^index(n) × 0.95^discountPurchases))`.

| Variable | Start | Production role | First price | Growth | Index |
|---|---:|---|---:|---:|---|
| `a` | 1 | Standalone foundation term throughout the layer; no personal coefficient | 3 | ×1.12 | `a−1` |
| `b` | 0, locked until Addition | Additive term, then coefficient-weighted and coupled to `a` | 40 | ×1.15 | `b` |
| `c` | 0, locked until Distribution | Amplifies the entire inner expression by `1+c` | 50,000 | ×1.40 | `c` |

`b` is initially a brief equal-output additive purchase, not a long-term inferior choice: the nearby Coefficients discovery changes its coefficient to 5. `c=0` is safe because the multiplier is `1+c`, never `c` alone. Variable caps for the isolated balance model are `a=500`, `b=300`, `c=150`; these are implementation guardrails to revisit, not player-facing “levels.”

## Milestones and objective

The initial model tests milestones against **current spendable Units**. On reaching the requirement, eligibility is permanently latched for that run; later spending never removes it. Milestone requirements do not consume Units. Display one primary objective with the exact wording “Reach X Units,” current/target progress, and the reward. When latched, show “Discovery available” and a Discover action. Optional upgrade purchases do not block the main sequence.

The recommended simulation-adjusted thresholds are in the Balance document. The complete reward chain is: Foundation→`a`; Foundation Efficiency→`a` discount; Addition→`b`; Coefficients→`β=5` and Beta Refinement; Secondary Efficiency→`b` discount; Summation→Batch Acquisition purchase/Buy Max; Multiplication→`κ=0.1` and Interaction Refinement; Repeated Operations→Foundation Automation; Distribution→`c` and expression amplification; Dimensional Efficiency→`c` discount; Advanced Repeated Operations→Secondary Automation; Exponentiation→`q=1` and Exponent Refinement; Advanced Automation→automated Buy 1/Buy Max choice; Expression Mastery→layer completion and future Proof eligibility.

## Upgrade and automation model

The full catalog, exact price curves, effects, and caps are in the Balance document. Production upgrades change `β`, `κ`, or `q` additively and repeatably. Efficiency upgrades reduce only the next-variable price by a compounding 5% per purchase (floor 1 Unit). Utility purchases unlock an ability, not an unexplained multiplier. Buy Max sums the exact rounded price for each item and reports quantity, total cost, resulting variable value, and production delta.

Automation buyers have independent toggles, interval, time-to-next-activation, reserve setting, and waiting reason. Their priority is deterministic (`a`, then `b`); each uses the same price, cap, and balance checks as a manual purchase and pays in full. A failed attempt waits until its next interval, rather than retrying every frame. The optional “protect next milestone balance” mode is off by default and is not recommended: it blocks nearly all automated actions in the simulated run. A fixed reserve defaults to zero and must never be silently replaced by the next distant milestone requirement.

## Mathematical Journal

Each entry is optional and concise: name, correct classification, definition and conditions, numerical example, gameplay connection, and unlocked ability. Examples: Addition: `3+2=5`; coefficient: in `5b`, 5 multiplies `b`; summation: `Σ k` from 1 to 5 is 15; distribution: `2(3+4)=2·3+2·4=14`; exponent: `2^3=8`. Explain that the Buy Max total is the sum of per-item integer prices, including their individual ceiling and discount rules.

## Scope and risks

This proposal covers only Expression. It preserves the current visual identity, desktop/mobile/PWA support, export/import, and accessibility; it does not prescribe a complete redesign. The candidate timing is sensitive to milestone measurement and the player policy. The isolated simulation is an economic approximation, not runtime acceptance evidence. Save migration needs an explicit player choice because the present V1 save encodes different variables, discovery gates, and upgrades. See the implementation plan for the approval boundary and recovery sequence.
