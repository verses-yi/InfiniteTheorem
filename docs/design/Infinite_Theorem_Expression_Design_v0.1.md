# Infinite Theorem — Expression Layer Design v0.1

**Status:** Proposed design for owner review; no mechanics in this document are approved or validated unless separately identified as confirmed by GDD v0.3.  
**Scope:** Expression (Layer 0) from a new game through eligibility for the first Proof prestige. No Proof economy or destructive reset is specified.  
**Target:** 40–60 minutes for a reasonably engaged first-time player; this is a design target, not a measured result.

## 1. Executive summary

The player begins with zero Units and can make a brief manual observation that yields one Unit. At five Units, they discover variable `a`; it immediately produces Units automatically. A small set of variable levels and upgrades builds the base expression. Subsequent discoveries add `b`, multiplication, `c`, and a diminishing power relation. The first Theorems preserve the discovery of these laws as permanent knowledge, but temporary run milestones still gate their use. This gives later prestige a rebuilding arc without making it a replay of every early click.

The proposed production law evolves through three transparent stages:

1. `P = a` — the first variable sustains automatic production.
2. `P = a + b + κab` — an additional variable contributes on its own and through a visible interaction term.
3. `P = (a + b + κab) × c^q` — the third variable changes the scale of the known expression through a controlled exponent.

Here `a`, `b`, and `c` are effective values with a minimum of 1, `κ` is a coefficient introduced by a Theorem, and `q` is a bounded exponent derived from `c` and an upgrade. Adding a new term cannot lower production or cause a zero. There is no configurable formula workbench in this layer.

**All proposed values below are balancing hypotheses.** The balance companion supplies calculated snapshots and test requirements, not fabricated simulator output.

## 2. Status key and confirmed constraints

GDD v0.3 confirms: original standalone browser incremental game; one-month eventual target for regular player (1–2 hours/day plus check-ins); mostly active/semi-idle play; very simple opening with gradual complexity; early automation; only Buy 1 and Buy Max for repeatables; meaningful early purchase order; ordinary upgrades generally recoverable; selected discoveries persist across prestige; Theorems are permanent mathematical discoveries, not currency; Discovery Journal sections; minimalist pastel UI; short optional story fragments; first playable scope ends at Proof eligibility without executing reset; design and validation proceed one layer at a time.

Everything specific in this document—including start values, formula, names, upgrade effects, costs, milestones, narrative copy, interface details and the time estimates—is **proposed** until owner approval. The numbers are **not yet validated**. “Calculated” labels refer only to arithmetic shown explicitly.

## 3. Opening and currencies

### Opening sequence (proposed copy)

Intro text, shown once and skippable:

> Before everything, there was nothing.
>
> And then, there was one.

Button: **Begin Discovery**.

The game opens with `0 U`, `+0 U/s`, a single keyboard-accessible **Observe** action, and one locked `a` card with the clear requirement “Cost: 5 U.” The first Observe action adds 1 Unit. Thereafter the control remains available, but it is not required; automatic production begins as soon as `a` is bought. Disable repeat activation while a click is in flight; no click multiplier or click-dependent progression in this layer.

### Currency catalog

| ID | Display | Meaning | Spent? | Reset scope (proposal) |
|---|---|---|---|---|
| `CUR-UNIT` | Unit (U) | Current spendable run resource for variables and standard upgrades | Yes | Resets at future Proof prestige |
| `STAT-UNIT-LIFE` | Lifetime Units | Total Units generated across this save; stat only | No | Persists across prestige; hard reset clears |
| `STAT-UNIT-RUN` | Run Units | Total Units generated since current run began; stat and selected milestone trigger | No | Resets at future Proof prestige |

Units generated includes manual Observe, passive production, and direct production grants if any are later approved. Spending does not reduce either statistic. No other spendable currency exists in Layer 0. Theorems, milestones, fragments and unlock flags are state, not currencies.

## 4. Variables

Purchased levels (`n_a`, `n_b`, `n_c`) are nonnegative integers. Effective values (`a`, `b`, `c`) are derived values, not stored separately, and never fall below 1. The level counts drive cost and purchase milestones; effective values drive production.

For variable `i` with base cost `C_i`, ratio `r_i`, purchased level `n_i`, cost factor `d_i`, and applicable cost discount `s_i`:

`Cost_i(n_i) = ceilToUnit(C_i × d_i × r_i^n_i × s_i)`

The cost is the price of the *next* level. `ceilToUnit(x)` rounds upward to the smallest 0.01 U increment; all displayed prices and debits use integer cents to avoid floating point ambiguity. A variable's cost modifiers are snapshotted per purchase command. A modifier cannot change halfway through one bulk transaction.

| ID | Name / role | Unlock | Start state | Cost | Effective value | Production role | Max / reset |
|---|---|---|---|---|---|---|---|
| `VAR-A` | First quantity; establishes the stream | Available immediately; costs 5 U | `n_a=0`, `a=1` | `C_a=5`, `r_a=1.16`, `d_a=1`; next cost `ceilCent(5×1.16^n_a)` | `a=1+0.25n_a` | Stage 1: `P=a`; remains the foundation in every later expression | Proposed cap: 500 purchased levels; run-only |
| `VAR-B` | Partner quantity; introduces interaction | Theorem `THM-002` discovered after 5 `a` levels and 50 Run U; also require current run unlock flag, met automatically on discovery | `n_b=0`, `b=1` | `C_b=40`, `r_b=1.22`; next cost `ceilCent(40×1.22^n_b)` | `b=1+0.20n_b` | Adds independent output and, after `THM-003`, interaction term `κab` | Proposed cap: 300; run-only |
| `VAR-C` | Relationship depth; changes scaling | Theorem `THM-005` discovered after 4 `b` levels and 2,000 Run U | `n_c=0`, `c=1` | `C_c=1,200`, `r_c=1.28`; next cost `ceilCent(1200×1.28^n_c)` | `c=1+0.10n_c` | Raises the known expression to `q`, giving a new relationship instead of another additive producer | Proposed cap: 150; run-only |

`ceilCent` must be implemented with exact cents or decimal-safe arithmetic. Effective values are decimal quantities; no truncation of a purchase level is permitted. All variables are rate-capable regardless of which expression stage has been discovered: a newly unlocked variable starts at 1, so no stage can be zeroed by a missing variable.

The proposed caps are defensive bounds for simulation and implementation, not intended play limits. If a cap is reached, the UI must explain it and provide the layer endpoint or a balance correction; never silently clamp a successful purchase.

## 5. Production formula sequence

Let `P` be passive production in U/s. Define `P = max(0, P_raw)` for display safety; the formulas below are nonnegative by construction. Apply multiplier upgrades after the expression:

`P = P_raw × M_prod × M_a × M_b × M_c`

An unavailable factor is 1. Multipliers are positive and never alter variable costs unless explicitly stated.

### Stage 1 — first variable

**Unlock:** purchase the first `a` level for 5 U.  
**Theorem:** none required.  
**Formula:** `P_raw = a`.  
With `n_a=1`, `a=1.25`, so production is 1.25 U/s before upgrades. The purchase adds automatic production, making further manual Observe unnecessary.

### Stage 2 — additive partner

**Unlock:** `THM-002` discovery; requires `n_a≥5` and Run U `≥50`. The `b` card appears when its theorem is discovered.  
**Formula:** `P_raw = a + b`.  
Before transition, example `a=2.25`: `P=2.25`. Immediately after, `b=1`: `P=3.25`. The transition adds 1 U/s; it cannot decrease output. This introduces additive contribution and a separate cost curve.

### Stage 3 — multiplicative interaction

**Unlock:** discover `THM-003` at `n_b≥3` and Run U `≥250`.  
**Coefficient:** `κ=0.10`, then `κ=0.15` if standard upgrade `UPG-B-04` is purchased.  
**Formula:** `P_raw = a + b + κab`.  
At `a=2.25`, `b=1.6`, prior stage yields 3.85; after, it yields `2.25+1.6+0.1×2.25×1.6=4.21` U/s (calculated). Both variables still contribute at minimum value 1, and increasing either improves the interaction. The theorem applies immediately at discovery.

### Stage 4 — controlled exponent

**Unlock:** discover `THM-005` at `n_b≥4` and Run U `≥2,000`; reveals `c`.  
**Formula:** `P_raw = (a+b+κab) × c^q`.  
`q = 0.5 + 0.1 × min(n_c, 10) + e_q`, where `e_q=0` initially and `0.1` after `UPG-C-03`. Thus `0.5≤q≤1.6`. At unlock, `c=1`, so output is unchanged from Stage 3. After 5 `c` levels, `c=1.5`, q=1.0 and its factor is 1.5. The cap on q plus level caps bounds the layer; no variable produces itself, and production is an explicit function of current levels, not a recursive feedback loop.

### Stage 5 — convergence

**Unlock:** `THM-006` after `n_c≥8`, Run U `≥25,000`, and purchase of `UPG-C-05`.  
**Effect:** `κ` becomes `0.15` (or `0.20` with `UPG-B-04`), and `q` becomes `q + 0.1`, still capped at 1.7. This is a permanent rule that strengthens the interaction of known variables; it does not add a new free variable. At `a=3`, `b=2`, `c=1.8`, `n_c=8`, with UPG-C-03 and UPG-B-04 (`κ=.20`, `q=1.5`): base inside power is `3+2+.20×6=6.2`; `c^q≈2.415`; `P_raw≈14.98` U/s (calculated, rounded). Without convergence but at the same state and with UPG-B-04 (`κ=.15`, `q=1.4`), result is approximately `5.9×2.20=12.98` U/s. This jump is meaningful but bounded; exact balance remains unvalidated.

Theorems modify the law, not the expression editor. No free choice, operator switching, or arbitrary expression configuration is available in Layer 0.

### Future extension point

Higher layers may add a nonnegative outer factor `F_future` or alter a named coefficient/exponent through an explicit effect interface: `P = P_raw × M_prod × F_future`. Layer 0 must not assume a particular Proof/Axiom formula. Never let a future effect change a denominator, operator, or reset semantics implicitly.

## 6. Standard upgrade catalog

All prices are U. All upgrades below are **proposed**, one-time, nonexclusive and run-only unless marked as QOL. “Timing” is a pacing target, not an observed result. Unlock requirements are checked after production and purchases in the same simulation event order. If effects can be stacked, multiply factors in the listed order. One-time upgrades have a single **Buy** control, not Buy 1/Max.

| ID | Name | Unlock / cost | Exact effect | Dependencies / purpose / target timing |
|---|---|---|---|---|
| `UPG-A-01` | Counted Once | `n_a≥1`; 12 U | `M_a×=1.5` | Immediate baseline; first meaningful purchase target ~1 min |
| `UPG-A-02` | Wider Measure | `n_a≥3`; 45 U | `a=1+0.30n_a` instead of .25 | Improves future a levels; efficiency vs immediate multiplier |
| `UPG-A-03` | Steady Accumulation | Run U≥30; 70 U | `M_prod×=1.4` | Broad multiplier; does not change clicks |
| `UPG-A-04` | Patient Pricing | `n_a≥5`; 100 U | Future a cost ratio 1.16→1.13 | `r_a` only; buy after deciding immediate output vs long-term savings |
| `UPG-A-05` | Repeated Measure | `n_a≥8`; 260 U | `M_a×=1.6` | Complements efficient a buying |
| `UPG-B-01` | Shared Scale | `THM-002`; 160 U | `M_prod×=1.5` | Useful whichever variable is behind |
| `UPG-B-02` | Open Interval | `n_b≥2`; 240 U | `b=1+0.24n_b` instead of .20 | Improves b's direct and interaction output |
| `UPG-B-03` | Lower Entry | `THM-002`; 350 U | `r_b=1.18` instead of 1.22 | Long-term b efficiency; geometric savings |
| `UPG-B-04` | Productive Contact | `THM-003`; 650 U | `κ+=0.05` at Stage 3+ | Strengthens only interaction; rewards balanced investment |
| `UPG-B-05` | Balanced Pair | `n_a≥8` and `n_b≥4`; 900 U | If `min(a,b)≥2`, `M_prod×=1.25`; otherwise 1 | Situational reward for raising both quantities; reversible by state, not choice |
| `UPG-M-01` | Clear Notation | Run U≥100; 180 U | QOL: displays exact per-second formula breakdown and next-level delta | No economic effect; can be purchased once, reduces opacity |
| `UPG-M-02` | Quiet Observation | Lifetime U≥500; 300 U | QOL: removes Observe control after first `a` purchase; no gameplay effect | Convenience only; control may also be hidden by setting |
| `UPG-C-01` | Third Coordinate | `THM-005`; 2,500 U | `M_c×=1.25` at Stage 4+ | First c effect upgrade; approximate 8–12 min after unlock |
| `UPG-C-02` | Curved Measure | `n_c≥3`; 4,500 U | `c=1+0.12n_c` instead of .10 | Improves c value and exponent factor |
| `UPG-C-03` | Wider Exponent | `THM-005`; 7,500 U | `e_q=0.1` | Raises q by .1; gated by `q` cap |
| `UPG-C-04` | Patient Curvature | `n_c≥4`; 10,000 U | `r_c=1.23` instead of 1.28 | Cost efficiency, long-term path |
| `UPG-C-05` | Convergent Terms | `n_a≥10`, `n_b≥6`, `n_c≥5`; 18,000 U | Unlock requirement for `THM-006`; no direct effect | Visible goal for law discovery, not a dead-end purchase |
| `UPG-P-01` | Next Measure | Run U≥250; 1,000 U | `M_prod×=1.35` | Alternative to variable efficiency; often affordable after b interaction |
| `UPG-P-02` | Common Ground | `THM-003`; 1,000 U | If both `a,b≥2`, `M_prod×=1.2` | Same price as UPG-P-01, synergistic; one can buy both eventually |
| `UPG-P-03` | Measured Reserve | Run U≥10,000; 12,000 U | `M_prod×=1.3` while `n_c<8`; factor becomes 1 after 8 | Helps reach advanced stage, intentionally yields to convergence |

There are 20 entries, of which two are QOL. This is a candidate catalog; cut any upgrade with no distinct measured use in Phase 3. No purchase is permanently exclusive. Eventual obtainability is expected because the prototype has no currency sinks other than repeatables and each one-time cost is finite; this must be verified against endpoint growth.

### Multipliers

`M_prod` is the product of effects from UPG-A-03, UPG-B-01, UPG-P-01, UPG-P-02 (conditional), UPG-P-03 (conditional), and future explicit effects. `M_a` is the product of UPG-A-01 and UPG-A-05. `M_b` and `M_c` default to 1; UPG-C-01 contributes to `M_c`. Conditional upgrades reevaluate from current state every tick. No multiplier is both included in a variable's effective value and applied again outside the expression.

## 7. Theorems

Theorems are permanent Boolean discoveries with timestamp/order metadata. They are awarded automatically; they cost no Units and do not occupy upgrade slots. The exact effects are deterministic and visible in the formula panel. Timing is proposed.

| ID / Name | Discovery requirement | Relationship and exact effect | Immediate / dependency / persistence | Journal and timing |
|---|---|---|---|---|
| `THM-001` The Origin | First `a` purchase | Establishes `P=a` | Immediate; none; permanent across prestige | First law entry; ~0:00:10–0:00:30 |
| `THM-002` Additive Harmony | `n_a≥5` AND Run U≥50 | Reveals `b`; establishes `P=a+b` | Immediate; THM-001; permanent | Additive law entry; ~2–3 min |
| `THM-003` Multiplicative Synergy | `n_b≥3` AND Run U≥250 | Adds `κab` with κ=.10; `a` and `b` now interact | Immediate; THM-002; permanent | Product law entry; ~5–10 min |
| `THM-004` Mathematical Preservation | Lifetime U≥1,000 AND any two standard upgrades bought | Journal-only law: records that a discovered relationship is knowledge; no production effect in Layer 0 | Immediate; none beyond THM-001; permanent. Mechanically signals persistence without a free skip | Entry ~8–15 min |
| `THM-005` Exponential Growth | `n_b≥4` AND Run U≥2,000 | Reveals `c`; establishes factor `c^q`, q=.5+.1min(n_c,10) | Immediate; THM-003; permanent; first c level leaves output unchanged because c=1 | Exponent law; ~8–12 min |
| `THM-006` Convergent Measure | Buy UPG-C-05 AND `n_c≥8` AND Run U≥25,000 | Set κ base to .15 and add .1 to q (subject to cap 1.7); effect is a new law strengthening two known relationships | Immediate; THM-005; permanent | Convergence entry; ~25–40 min |

Discovery requirements use `Run U` to ensure the player actually advanced in the current run; `Lifetime U` supports persistent knowledge without making a prestige rebuild auto-complete every run milestone. Permanent discovery and current-run availability are separate fields. If a future prestige retains a theorem but resets variables, its law remains discovered in the Journal, but its formula stage activates only after its separate stage gate is met in that run. For Layer 0 prototype there is no second run.

## 8. Milestones and unlocks

Milestones are automatic, nonspendable flags. Except where noted, they reset on the future Proof prestige. Theorems are separate permanent knowledge. No reward is silently granted twice.

| ID | Exact trigger | Reward | Spends currency? | Reset / notification / target |
|---|---|---|---|---|
| `MS-001` First Measure | `n_a≥1` | Unlock base formula panel and THM-001 | No | Current-run state; “A quantity is producing.” ~0:00:10–0:00:30 |
| `MS-002` Stable Stream | `P≥1.25 U/s` for 5 consecutive seconds | Reveal Upgrade tab; do not grant currency | No | Current run; “The first stream holds.” ~0:00:30–1:00 |
| `MS-003` Second Quantity | THM-002 | Reveal b card and additive formula | No | Run gate; theorem permanent; “A second quantity joins the expression.” ~2–3 min |
| `MS-004` Product Observed | THM-003 | Reveal interaction term and formula breakdown | No | Run gate; theorem permanent; “The quantities affect one another.” ~5–10 min |
| `MS-005` Third Coordinate | THM-005 | Reveal c card, exponent display and advanced formula panel | No | Run gate; theorem permanent; “A relationship changes the scale.” ~8–12 min |
| `MS-006` Convergence | THM-006 | Reveal first-prestige objective preview and completion tracker | No | Theorem permanent; milestone UI per run | ~25–40 min |
| `MS-007` Proof threshold reached | `Run U≥1,000,000` | Mark prototype complete; show preview only, no reset button | No | Run flag; cleared by future reset; “A proof can begin.” ~40–60 min |

The 1,000,000 Run U threshold is proposed. The endpoint is cumulative generation, not current balance, so buying upgrades cannot move the player away from the goal. A displayed preview may say “Proof is available in the next layer” but cannot award Proof currency.

## 9. Unlock sequence

| Order | Unlock | Requirement | What changes |
|---|---|---|---|
| 0 | Observe action, `a` card | New game | Manual +1 U action; cost and effect visible |
| 1 | Automatic production | Buy `a` level 1 for 5 U | `P=a`; no more clicking required |
| 2 | Upgrade list | `P≥1.25` for 5 s | Reveal UPG-A-01 through currently eligible purchases |
| 3 | Additive Harmony / b | `n_a≥5`, Run U≥50 | Add b, its cost and additive formula |
| 4 | Productive interaction | `n_b≥3`, Run U≥250 | Add κab and interaction-focused upgrades |
| 5 | Permanent preservation idea | Lifetime U≥1,000 and 2 upgrades | Discover THM-004 and Journal Theorems section |
| 6 | Exponent / c | `n_b≥4`, Run U≥2,000 | Add c and `c^q`; advanced formula panel appears |
| 7 | Convergent relationship | prerequisites for UPG-C-05 and THM-006 | Strengthen κ and q; reveal prestige preview |
| 8 | Proof eligibility | Run U≥1e6 | End-of-prototype presentation; no destructive reset |

Exact presentation timing depends on production and player policy; this is not a guaranteed schedule.

## 10. Purchase system

### Buy 1

Evaluate current unlock conditions and next price from the transaction snapshot. If the item is unlocked and `balance≥price`, atomically debit exactly that price and increment the purchased level by 1. Otherwise no state changes. Recompute derived values after the transaction. One-time upgrades use the same atomic affordability rule with a single purchase action.

### Buy Max

Only shown for repeatable variable purchases. It buys the maximum integer `k≥0` such that the sum of the next k individually rounded prices is within available Units and the level cap/unlock limit is respected. Display `k`, total debit in U, and resulting level before confirmation; one click commits the preview against the same state version. If state changes before commit, recalculate.

For constant multiplier `d` and geometric ratio `r>1`, unrounded cost sum from level `n` for `k` levels is:

`S(n,k) = C d r^n × (r^k−1)/(r−1)`.

Since each cost is rounded to cents, compute the largest affordable `k` by a logarithmic estimate using the unrounded sum, then correct `k` downward/upward against the exact sum of per-level cent-rounded costs. To avoid an O(k) loop at extreme scale, represent integer-cent costs with Decimal/BigInt-safe arithmetic and use monotone binary search over k; each sum is evaluated with a bounded geometric sum plus a conservative rounding correction or a segmented exact sum. Phase 3 must validate the chosen implementation against enumerated individual purchases. Never debit based on an approximate sum.

For cents rounding, define cost cents `p_j = ceil(100×C d r^j)/100`. The exact total is `Σp_j`. A simple upper bound for the accumulated rounding difference is `<0.01k` U; binary search candidates must still be validated with an exact or proven-conservative sum method. If the numeric library cannot safely represent the count/cost exponent, refuse the transaction with a clear limit message, not a partial debit.

Cost ratios change only between commands. At transaction start, snapshot active cost modifiers; the whole bulk purchase uses that snapshot, increments levels, then recomputes. No self-modifying cost effect within a Buy Max transaction is currently proposed.

## 11. Discovery Journal

The Journal appears after THM-004 or when the player opens a newly earned Theorem notification. It has three tabs and does not list unrevealed entries.

### Theorems

Each discovered entry shows: name, discovery order/date, concise thematic description, relationship notation, plain-language interpretation, exact gameplay effect, applicable run-stage requirement, and whether it persists through resets. Undiscovered Theorems do not appear as locked slots. A currently known theorem can be marked “law known; use in this run after [requirement]” if retained knowledge exists but run gate is unmet.

### Fragments

Each discovered fragment shows its number, title, exact text and discovery order. No unrevealed titles or slots. Entries remain readable after future prestige.

### Knowledge

Practical entries appear when relevant: Units and spending; Observe; variable level vs effective value; automatic production; additive term; product interaction; cost scaling; Buy 1/Buy Max; multipliers vs exponents; Theorems vs run unlocks; prestige preview and reset warning. Each entry uses an example from the player’s current state, but the copy remains correct when values are 0 or 1. Practical explanations are direct and complete; narrative fragments never carry required instructions.

## 12. Layer 0 story fragments

Opening prose above is an intro, not a Journal fragment. Proposed fragments are short, optional, and unlocked by mechanics. They do not reveal the origin of the messages or the ultimate mystery.

| ID / number | Title | Exact text | Trigger / purpose / hint | Journal / target |
|---|---|---|---|---|
| `FRAG-01` / 1 | A Quantity | “One is small. It is not nothing.” | Buy first a; establishes the significance of the first quantity without instruction | Fragments; 0:00:10–0:00:30 |
| `FRAG-02` / 2 | Another Measure | “The first measure was not the only one.” | Discover THM-002; subtle hint that another variable is possible | Fragments; 2–3 min |
| `FRAG-03` / 3 | Between Them | “Some things exist only in the relation.” | Discover THM-003; hints at the interaction term | Fragments; 5–10 min |
| `FRAG-04` / 4 | Kept | “A mark can remain after its source is gone.” | Discover THM-004; hints knowledge can persist, not reset details | Fragments; 8–15 min |
| `FRAG-05` / 5 | More Than Repetition | “The same relation, repeated, becomes a different scale.” | Discover THM-005; hints exponent without explaining mechanic | Fragments; 8–12 min |
| `FRAG-06` / 6 | Convergence | “Separate measures begin to agree.” | Discover THM-006; reinforces convergence | Fragments; 25–40 min |
| `FRAG-07` / 7 | A Boundary | “You have reached the edge of what this measure can show.” | Reach 1e6 Run U; signals end of prototype and next layer without revealing story source | Fragments; 40–60 min |

All text is proposed original content and should receive owner review. The notification has a dismiss button and never pauses production or forces a Journal view.

## 13. First prestige requirement and reset preview

**Proposed requirement:** Run Units `≥1,000,000`, counted as total generated since the current run began. The requirement is intentionally a single clear condition for the first prototype endpoint, independent of current spending. No Proof gain formula is designed. No Proof currency is awarded here.

**Expected state at endpoint:** not yet validated. Target expectation is current Units anywhere from 10,000 to 1,000,000 depending on upgrade purchases; Run Units exactly at or above 1,000,000; Lifetime Units at least that amount; production rate and variable levels vary substantially by policy; all six Theorems and seven fragments intended to be available if the player follows visible goals. The simulator must challenge the assumption that the player can reach `THM-006` before the endpoint without purchasing the upgrades in an exact order.

At endpoint, display a completion card and reset preview: “A Proof may be possible. Units and temporary measures would be surrendered; discovered laws and notes would remain.” Buttons: **Review discoveries** and **Continue observing**. There is no **Prestige** or destructive action in this prototype. “Continue” continues the same save, but no new Layer 0 content is promised.

### Proposed future Proof reset persistence matrix

This matrix defines only intended Layer 0 state treatment if a later phase approves and implements a Proof reset. It does not define the Proof layer.

| State field | Proposed on Proof reset | Reason / notes |
|---|---|---|
| Spendable Units | Reset to 0 | Temporary run resource |
| Run Units | Reset to 0 | Run milestones must be re-earned |
| Lifetime Units | Retain | Permanent statistic; hard reset clears |
| Variable purchased levels | Reset to 0 | Rebuild the temporary expression |
| Effective values | Recompute from reset levels (minimum 1) | Derived, never separately persisted |
| Standard economic upgrades | Reset | Run-only; no permanent trap because can be repurchased |
| QOL upgrades UPG-M-01/02 | Retain proposed | Convenience, no production or unlock skip; requires approval |
| Theorem discoveries | Retain | Permanent knowledge confirmed by GDD direction |
| Current-run theorem stage flags | Reset and recompute from new-run requirements | Knowledge persists; using a law requires re-establishing variables/run milestones |
| Milestones MS-001–MS-007 | Reset; historical completion record retained | Rewards/unlocks are re-earned; endpoint display clears |
| Fragments | Retain | Permanent Journal content confirmed direction |
| Knowledge entries | Retain discovered entries; availability follows current unlocks | Help can be reread; future mechanics remain hidden until unlocked once |
| Journal open tab/scroll state | Retain as preference | No gameplay effect |
| Settings, number notation, accessibility options | Retain | Player preference |
| Last tick and offline timestamp | Reset to current time when reset is eventually confirmed | Prevent duplicate offline credit |
| Production rate, formula cache | Discard/recompute | Derived state only |
| Prestige eligibility flag | Reset; recompute false | Prevent repeat award |
| Save schema/version and history metadata | Retain/update | Persistence integrity |

Hard reset is distinct: it clears all save progression, Theorems and fragments after explicit confirmation.

## 14. Progression timeline (targets, unvalidated)

| Window | Player activity and goal | Decisions / interactions | New mechanic / waiting risk |
|---|---|---|---|
| 0–15 sec | Observe once or a few times; buy first a | Stop clicking when a is affordable | Automatic production starts; target 5–15 seconds |
| 0.5–2 min | Buy a levels, inspect first upgrades | Immediate multiplier vs higher effective a vs cost ratio | First opportunity cost; upgrade target ~1 minute |
| 2–5 min | Reach 5 a levels and discover b | Continue a for stronger base or save for first b level | Additive term; target 2–3 min, may slip |
| 5–10 min | Raise b to 3; discover interaction | Balance a/b; choose product efficiency vs general multiplier | Multiplication interaction; formula becomes legible |
| 8–15 min | Buy varied upgrades; discover preservation and c | Spend on current output or c unlock path | Theorem permanence becomes clear; exponent stage arrives |
| 15–25 min | Develop a, b, c and formula upgrades | Choose cost-reduction vs output; all upgrades eventually recoverable | Dynamic but bounded exponent, not free workbench |
| 25–40 min | Meet Convergent Measure conditions | Invest across all three values and prerequisite upgrade | Theorem changes two relationships; prestige preview appears |
| 40–60 min | Reach 1e6 Run U and review discoveries | Continue / inspect journal, no reset | Prototype endpoint; no forced idle wall desired |

These timings need simulator and playtest evaluation. If the gap from the final meaningful purchase to endpoint is long, add a meaningful milestone or reduce the target requirement; do not inflate cost ratios merely to fill the clock.

## 15. Mathematical notes and risks

- All costs grow geometrically. Without modifiers, marginal prices rise by the listed ratios. Discounts lower long-run cost; their value depends on how many levels remain.
- Additive stage has linear marginal effects: each a level adds 0.25 U/s before upgrades; each b level adds 0.20 U/s. UPG-A-02 and UPG-B-02 increase these marginal amounts.
- Product interaction marginal for a is `κb×Δa`; for b it is `κa×Δb`. This means balanced investment improves synergy while either variable still has independent positive output.
- At Stage 4, the c effect is `c^q`; because c≥1 and q>0, it never reduces output. q≤1.7 keeps growth bounded by the explicit c cap. It is not an exponential feedback loop because neither production nor Units directly changes c except through paid discrete purchases.
- The largest candidate formula can still grow rapidly: at `n_a=500`, `n_b=300`, `n_c=150`, with upgrades, the raw interaction and exponent can become extremely large. The prototype endpoint should arrive far earlier; caps are safeguards, not target values. Decimal arithmetic and output formatting need domain tests.
- Conditional multipliers may become dominant or irrelevant. Theorem jumps and cost discounts may be under/overvalued. Compare investment payback using actual simulator timelines.
- Permanent theorem effects can create a fast rebuild. Keep the stage gate separate, preserve law but reset variables; do not automatically grant all stage milestones.
- A player who buys all affordable upgrades may experience little strategic pressure. A purchase selector must surface marginal production and approximate payback without presenting false precision.
- Cumulative Run Units avoid a prestige threshold that regresses when spending, but buying output upgrades competes with saving Units only indirectly. A growing run total can make milestone completion inevitable once production is nonzero; this is intended for the first straightforward prototype.

## 16. Interface layouts

Palette proposal from GDD v0.3: off-white `#FAFAFD` background, slate-purple `#514B69` text, lavender currency accent, pastel blue variable cards, mint production, peach upgrades, pink special discoveries, buttercream Theorems, soft-gray borders. Confirm all text/background pairs against WCAG contrast; never use color alone for locked/affordable/discovered states. Use labels, icons/shapes and text.

Global layout after opening:

```text
┌ Infinite Theorem ─────────────────────────────────────── Journal ⚙ ┐
│ Units  123.45 U                 Production  +4.20 U/s               │
│ Run progress  0.8%  [progress to next discovery]                    │
├ Expression ──────────────────────────────── Next discovery card ────┤
│ Variables / formula                    Upgrade list (when unlocked) │
│ Formula breakdown                       Price • effect • Buy        │
└────────────────────────────────────────────────────────────────────┘
```

### Progressive states

1. **New game:** centered intro and Begin Discovery; after begin show only Units, +0 U/s, Observe, and one `a` purchase card. No future currency/tab silhouettes.
2. **First production:** Units and rate have strongest hierarchy; `a` card shows owned 1, effective value 1.25, next cost, and `Buy 1` / `Buy Max`; upgrades appear only when unlocked.
3. **Multiple variables:** `a` and `b` cards side by side on wide view or stacked on narrow view; formula `P=a+b`; a next-goal card says exact b/Run U requirement and current status.
4. **First Theorem:** brief nonmodal toast; formula visibly adds `0.10ab`; buttercream theorem card shows effect and “known permanently”; Journal button gains a numeric unread marker.
5. **Upgrade progression:** eligible upgrade cards list cost, current/next effect, a short purpose, Buy action, affordable text. Repeatable variables show only Buy 1 and Buy Max. Equal-price options list marginal value with no false “best” badge.
6. **Discovery Journal:** modal/page with Theorems, Fragments and Knowledge tabs; only discovered entries; theorem entries distinguish permanent knowledge from current-run usability.
7. **Advanced Expression:** a, b and c cards; center formula panel with explicit `κ`, `q`, and multiplier factor breakdown; collapsed “Why this value?” detail; all units and notations defined on hover/focus.
8. **Prestige requirement reached:** celebratory but quiet completion panel, Run U requirement, current Units/rate, discovery checklist, reset preview, Continue observing. No active reset control.

Responsive behavior: no horizontal scrolling on phone; sticky currency/rate header; cards stack; formula wraps at operators; keyboard focus is visible. Motion is optional and brief, with reduced-motion support. Show exact rate values and a readable compact notation, plus a toggle for notation style.

## 17. Potential problems

1. Several proposed unlock timing requirements depend on both purchased levels and lifetime production; simulations may reveal awkward requirement ordering.
2. 21 upgrades may be too many for one layer; remove items without distinct strategy value.
3. `THM-006` plus 1e6 endpoint may take too long or arrive in the wrong order under Buy Max-focused play.
4. QOL upgrades have no direct economic effect; the owner should decide whether purchased interface preferences persist through Proof resets.
5. Decimal cents and geometric sums at large exponents require careful numeric representation; native floats are not authoritative.
6. Formula panel can become dense at Stage 4; progressively disclose factors while retaining a one-line summary.
7. There is an unresolved choice whether lifetime-generated thresholds should be per-save permanent or run-only. This proposal uses Run U for access to active stages and lifetime only for THM-004/statistics.
8. The first layer must feel complete despite ending before the reset; clear prototype boundary and no unavailable Proof currency are essential.

## 18. Unresolved decisions

- Approve or revise the three-variable structure and formula `a+b+κab`, followed by a controlled `c^q` factor.
- Approve naming and narrative tone for the six Theorems and seven fragments.
- Approve unit precision of 0.01 U, variable caps, and cost parameters.
- Decide whether QOL upgrades persist through Proof reset.
- Decide whether the first prestige requirement should be Run U generated, a current balance, or a combined condition. This proposal uses cumulative Run U.
- Decide whether the prototype may continue indefinitely after endpoint or should pause production; this document proposes Continue observing.
- Confirm whether expected Theorem/fragment set is mandatory before endpoint or only aspirational; current proposal treats all six Theorems as designed discoveries, but endpoint does not require all six.
- Approve contrast-tested palette and exact UI labels after a visual prototype in a later authorized phase.

## 19. Readiness

This specification is complete enough to translate into Phase 3 simulator scenarios after owner approval, but its economic schedule, purchase-order strategy and 40–60 minute target are unvalidated. No production code, dependencies or simulator were created. Do not proceed to Phase 3 until the owner reviews and approves this proposal or records revisions.
