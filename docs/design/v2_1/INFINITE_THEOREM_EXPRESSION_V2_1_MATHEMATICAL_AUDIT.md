# Infinite Theorem — Expression V2.1 Mathematical Audit

Status: audit of the proposed equations and isolated simulation rules. This is not verification of production code.

## Conventions and production equation

`U` denotes production in Units per second, while accumulated currency is displayed separately as **Units**. The implementation should label the equation output `Units/sec`; it should never describe `U` as accumulated currency or use derivative notation. Variables `a`, `b`, and `c` are nonnegative integers; coefficients `β`, `κ`, and exponent `q` are nonnegative real-valued upgrade parameters in the proposal.

The final equation after all relevant discoveries is:

`U = (1+c)^q (a + βb + κab)`.

Within Expression the proposed starting values at their respective discovery gates are `β=5`, `κ=0.1`, `q=1`; all three are increased in fixed increments by upgrades. Before Multiplication, omit `κab`. Before Distribution, omit the outer factor. At `c=0`, `(1+c)^q=1` for every real `q`, so unlocking an initially zero `c` does not zero production. For `a≥1`, `b,c≥0`, `β≥0`, `κ≥0`, and `q≥0`, production is nonnegative. Increasing `a` or `b` cannot reduce production under these conditions; positive coefficients make their contribution nondecreasing. Since `a` is always at least 1, increasing `c` also cannot reduce output when `q≥0`.

The expanded final equation is:

`a + βb + κab + ac + βbc + κabc` when `q=1`.

This is obtained by distributing `(1+c)` over each term. It is equivalent only for `q=1`. For the final equation with `q≠1`, expansion is generally not a finite polynomial of this form; show the factored equation and do not imply that the above expansion remains equivalent after Exponent Refinement. Changing the display between equivalent forms must have no production side effect.

## Discovery-by-discovery classification and conditions

| Discovery | Classification | Mathematical audit and conditions | Gameplay connection |
|---|---|---|---|
| Foundation | Variable/definition | A variable is a symbol representing a value; `U=a` is a game-defined production rule, not a universal theorem. | Direct foundation production and first purchase. |
| Addition | Arithmetic operation | Addition combines quantities; for nonnegative `a,b`, `a+b≥a`. | Unlock `b`; the two terms contribute additively. |
| Coefficients | Algebraic notation/concept | In `βb`, `β` is a coefficient multiplying `b`. Increasing `β` by 0.5 raises output by `0.5b` before later factors. `β=5` is a game parameter, not a discovered mathematical constant. | Repeatable refinement strengthens current and future `b`. |
| Summation | Mathematical notation | `Σ C(x+k)` for `k=0…n−1` denotes the sum of the listed prices. It does not authorize replacing itemized rounded prices with an unrounded geometric formula. | Buy Max charges the exact sum of individually computed item costs. |
| Multiplication | Arithmetic operation | `ab` is the product. With `κ≥0`, adding a level of `a` changes the interaction term by `κb`; adding a level of `b` changes it by `κa`. Both changes are nonnegative. | A distinct interaction makes both variables jointly relevant. |
| Repeated Operations | Gameplay discovery | Automatic purchasing repeats an action under game rules. It is not a theorem and does not demonstrate mathematical induction. | Automation removes repeated manual purchases. |
| Distribution | Algebraic property | `x(y+z)=xy+xz` for numbers in the stated domains. Thus `(1+c)(a+βb+κab)` expands to six terms when `q=1`. | Unlocking `c` multiplies the whole inner expression. Rewriting alone changes nothing. |
| Advanced Repeated Operations | Gameplay discovery | A second automated buyer is an implementation/game mechanic, not a mathematical identity. | Automation handles `b` while player attention moves to `c` and upgrades. |
| Exponentiation | Arithmetic operation | `x^q` is a power. Here `x=1+c≥1`, so real fractional `q≥0` is well-defined as a real number, including `q=1.05`. `q=0` would give 1; proposed upgrades keep q at least 1. | Exponent upgrades strengthen expression-wide amplification. |
| Expression Mastery | Layer completion milestone | Progression completion has no theorem status. “Proof eligibility” is a future game gate, not a mathematical proof. | Records completion and discoveries without a reset. |

The Journal should label the general section **Mathematical Discoveries** and use the classifications above. Avoid calling the full production rule a theorem or identity; it is a gameplay-defined formula built from standard operations and properties.

## Economy and purchase formula audit

The proposed item price is `max(1, ceil(base × growth^index × 0.95^d))`, where `d` is the number of applicable efficiency purchases. The base/growth/index pairs are `a: (3,1.12,a−1)`, `b: (40,1.15,b)`, and `c: (50,1.40,c)`. Each next price is rounded separately. For quantity `n`, Buy Max total is `Σ[j=0…n−1] price(currentValue+j)`, and it buys the largest `n` for which the exact sum is at most spendable Units minus any fixed automation reserve. This is correct even when ceilings prevent a closed-form geometric sum from matching the actual price sequence.

All currency changes should be finite and nonnegative. Upgrade prices use `ceil(base × growth^owned)` with the specified base and growth; one-time upgrades have fixed cost. The isolated model uses JavaScript `Number`, whose exact integer representation ends above `2^53−1`. Tested values are far smaller, but production should use checked safe integers or an explicitly designed large-number representation before long idle accumulation. The simulator rejects non-finite production but does not comprehensively prove overflow safety for every future save/offline duration.

## Verified properties and boundaries

The simulation's `validateMath()` routine exhaustively compares factored and expanded distribution for sampled integer `a,b,c` values and selected `β,κ`, checks the `c=0` multiplier at a fractional exponent, and checks exact Buy Max totals for seven individually rounded items with discounts for each variable. The run records nonnegative balances for purchases. This validates those sampled model paths only.

Still requiring implementation-level verification: parity between display and production engine; consistent rounding order and purchase indices; all automation/manual paths sharing the same transaction function; serialization of fractional coefficients and upgrade counts; offline event ordering; save migration; and upper-bound handling. Negative or non-finite input should be rejected during save import. Production must guard `Number.isSafeInteger` where applicable, or adopt a documented alternative before values exceed the safe range.

## Corrections to misleading terminology

- Call `U` **Units/sec** (production rate), and call accumulated balance **Units**.
- Call `β`, `κ`, and `q` upgradeable game parameters; do not suggest their selected values are canonical mathematical constants.
- Call Summation a notation and Distribution a property; reserve “identity” for a true general equality and “theorem” for a proven statement.
- Describe automation as a repeated game process, not mathematical induction.
- The expanded formula is equivalent to the factored equation only at `q=1`; after `q` changes, use the factored form.
- The exact Buy Max total sums the rounded costs that the game actually charges, rather than rounding a geometric-series approximation.
