# Infinite Theorem — v0.02 Proof Layer GGD

**Public game version:** v0.02 — Proof (Pre-Alpha)
**Design revision:** Proof Layer Master Design v1.0 (internal design label only)
**Status:** Playable implementation for human evaluation. Values marked as assumptions are initial balance choices, not validated fun targets.
**Version policy:** `GAME_VERSION` in `engine/content.ts` is the single public version source. Save schema versioning is independent. The public version does not auto-increment.

## Goal and boundaries

Proof extends the existing Expression incremental game. The player earns Proofs by resetting Expression, buys permanent upgrades, develops Optimization and Induction, researches equivalent forms and theorems, completes six restricted Challenges, then establishes one Algebra as a functional endpoint. This update does not implement the Algebra progression.

The Celestial Mathematics interface, Expression gameplay, mobile layout, keyboard controls, automation, PWA support, and isolated Developer Testing remain in place.

## Currencies and reset hierarchy

| Currency | Source and use | Reset |
|---|---|---|
| Units | Manual +1, passive Expression output; producer and discovery costs | Expression prestige |
| Proofs (P) | Expression prestige; Proof upgrades and Algebra requirement | Expression persists; Algebra resets |
| Knowledge (K) | Induction recurrence; identities, theorem research, and system upgrades | Expression persists; Algebra resets |
| Insight (I) | Deduction discoveries; Insight upgrades and Algebra requirement | Expression persists; Algebra resets |
| Algebra | First Algebra prestige; reserved for later layer | Retained as the endpoint currency |

The first Expression prestige always grants exactly 1 Proof and unlocks manual Buy Max. Later Proof rewards are `floor(max(1, (Units / 25,000,000)^p × M))`, capped at `1e100`, where `p=0.5` or `0.6` after Higher Proof. Passive production also has the specified cycle multiplier `(1 + cumulative Proofs earned this Algebra cycle)^0.2`, unaffected by spending. Expression prestige clears Expression resources and upgrades while preserving Proof systems. Algebra requires completed Challenge VI, Unified Reasoning, `1e100` spendable Proofs, and `1e50` spendable Insight; it awards exactly 1 Algebra and resets active Expression and Proof progression while retaining historical Proof totals and history.

## The 16 Proof Upgrades

Costs and effects are centralized in `engine/proof-config.ts`.

| # | Upgrade | Cost | Unlock or effect |
|---:|---|---:|---|
| 1 | Proof Resonance | 1 P | Production × `5 × (1 + unspent P)^0.25` |
| 2 | Producer Synergy | 1 P | Production × `2 × (1 + (C+L+Q)/10)^0.8` |
| 3 | Amplified Reasoning | 5 P | Producer amplification improves from ×1.5 to ×2; requires 1 and 2 |
| 4 | Simplification | 10 P | Producer prices ×0.5 and gentler price growth |
| 5 | Automation | 25 P | Opens individual producer autobuyers |
| 6 | Collective Growth | 100 P | Production × `[(1+C)(1+L)(1+Q)]^0.4` |
| 7 | Distribution Synergy | 250 P | Effective Factor is strengthened by C+L+Q |
| 8 | Conservation | 1,000 P | Normal producer purchases no longer spend Units |
| 9 | Optimization | 2,500 P | Unlocks Maximum Product and Optimization systems |
| 10 | Induction | 1e6 P | Requires Weighted Optimization and effective output ≥1e5 |
| 11 | Equivalence | 1e12 P | Requires depth 15 and Challenge II |
| 12 | Deduction | 1e20 P | Requires all eight identities and Challenge III |
| 13 | Theorem Resonance | 1e30 P | Doubles the bonus above 1 from theorem effects; Challenge II |
| 14 | Higher Proof | 1e40 P | Proof reward exponent becomes 0.6; Challenge III |
| 15 | Mathematical Unity | 1e60 P | Adds controlled cross-system bonuses; Challenge IV |
| 16 | Absolute Proof | 1e80 P | Proof reward multiplier ×`10^(completed Challenges)`; Challenge V |

Upgrades 1 and 2 can be purchased in either order; both are required for #3. Other upgrades are sequential within the first twelve; #10–12 also have their explicit subsystem and Challenge gates. Challenge-gated upgrades 13–16 are shown as progression allows.

## Automation and Optimization

Automation attempts at most one ordinary producer purchase per purchased and enabled producer, per second. The engine ranks eligible producers by actual marginal Units/sec per cost, recalculates after each purchase, and uses normal purchase validation. The manual Buy Max remains a separate player action; neither feature buys upgrades or unlocks.

Maximum Product uses integer allocation `a+b=S` and `O=ab`, with starting capacity `S=10` and allocation 5. Initial bonuses are:

- `O_effective = O × 1.5^StrengthA × 1.5^StrengthB × 2^ProductMastery × 5^ChallengeI`
- Expression production multiplier: `(1 + O_effective)^0.5`
- Proof reward multiplier: `(1 + O_effective)^0.15`

The variable-strength and mastery modifiers are applied after choosing the mathematical optimum. Weighted Optimization changes the objective to `a^m × b^n`, with continuous optimal allocation `a=S·m/(m+n)` rounded to the nearest integer for play. Capacity, strength, mastery, exponents, and auto-allocation use the costs and gates in `proof-config.ts` and `proof.ts`.

## Induction and Knowledge

Knowledge is produced from `I₀=B`, `Iₙ₊₁=G·Iₙ`, with `K/s=B·G^D·M`. Initial values are `B=1`, `G=2`, depth `D=1`, so starting output is 2 K/s. Depth above 20 uses `20+sqrt(D−20)`; Extended Depth raises that threshold to 40. Fractional effective depth uses logarithmic interpolation. Strong Induction changes the recurrence to `Iₙ₊₁=G·Iₙ+Iₙ₋₁`, initialized with `I₀=B`, `I₁=BG`.

Repeatable Knowledge upgrades improve base strength, growth, depth, generation, Optimization coupling, Proof rewards, and effective depth. Automatic Extension attempts one depth purchase each second when affordable. Costs and assumed softcaps are centralized in the engine.

## Equivalence and Deduction

Equivalence contains eight purchasable identities: Commutative, Associative, Distributive, Product of Powers, Power of a Power, Square of a Binomial, Difference of Squares, and Completing the Square. Their initial costs are `1e3`, `5e3`, `2e4`, `1e5`, `5e5`, `2e6`, `1e7`, and `5e7 K`, respectively. Six free-to-switch configurations have representative mathematically valid expressions and system-specific mastery bonuses; the game does not claim arbitrary polynomials factor into each sample form.

Deduction uses a directed 13-node network. Formal identities state domains and assumptions. Mathematical Synthesis I/II and Mathematical Unification are labeled fictional gameplay milestones. Each discovery contributes to Insight:

`Insight/s = (2^T − 1) × (1 + K)^0.1 × M`

where `T` is the number of discovered nodes. `M` contains logical, theorem, and identity bonuses. Before Unified Reasoning, Insight storage is capped at `1e49`.

**Initial balancing assumption for the underspecified final scaling:** after Unified Reasoning, `M` gains `2 × (1 + K)^0.4`. Combined with the base formula, high Knowledge meaningfully advances the specified `1e50` Algebra requirement. This coefficient is defined as `unifiedInsightExponent` in `engine/proof-config.ts` and should be judged in playtesting.

## Challenges and unlock order

Each Challenge snapshots the current Expression run, resets the temporary Expression run, applies its producer or upgrade restrictions, and restores the snapshot on completion or abandonment. Proof-layer progression remains. Targets are initial design values and need human pacing feedback.

| Challenge | Requirement | Restriction | Target | Reward |
|---|---|---|---:|---|
| I — The Constant | Optimization and `O_effective ≥1e3` | Constant only | 1e7 Units | Automatic Allocation; Optimization ×5 |
| II — Linear Limitation | Induction depth 10 and Challenge I | Constant and Linear | 1e12 Units | Strong Induction; Equivalence progression |
| III — Without Distribution | All eight identities and Challenge II | No Factor or Exponent | 1e20 Units | Equivalence mastery bonuses ×3 |
| IV — Unamplified | AM–GM, Induction Principle, Challenge III | No Expression amplification | 1e35 Units | Advanced Reasoning and theorem research |
| V — Restricted Growth | Synthesis I/II and Challenge IV | Exponent fixed at 1; selected exponential bonuses disabled | 1e60 Units | Mathematical Unification |
| VI — The Final Proof | Unification, Challenge V, all 16 upgrades | Exponent fixed at 1; amplification and Conservation disabled; selected bonuses reduced | 1e100 Units | Unified Reasoning, Insight cap removal and final scaling |

Full intended sequence: first Proof → upgrades and automation → Optimization → Challenge I → Weighted Optimization → Induction → Challenge II → Equivalence identities → Challenge III → Deduction and Insight → Challenge IV → Synthesis I/II → Challenge V → Unification and upgrade 16 → Challenge VI → Unified Reasoning → final Proof and Insight thresholds → Algebra.

## Save, testing and compatibility

Public version v0.02 is independent from save schema v6. Schema v4/v5 migration keeps Expression state, earned Proof totals, Knowledge, automation settings, and history; the superseded Proof upgrades and Challenge completions are archived in Proof history because their meanings and gates changed. Schema v1–v3/older Expression formats remain handled by the legacy backup path.

Developer Testing builds use a separate storage key and an isolated Developer flag. Testing saves cannot be imported as normal saves. The data-driven registry includes Expression checkpoints, Fresh/Early Proof, Automation, Maximum Product, Weighted Optimization, Induction, Equivalence, Deduction, each active Challenge, Mid/Late Proof, Final Challenge, and Ready for Algebra. Checkpoints construct progression through ordinary purchase, theorem, Challenge, and prestige functions, with fixture currency added only to get past economy waits. Custom saves and time simulation remain in the testing build.

## Open playtest questions

- Are the `1e35`, `1e60`, `1e100` Challenge targets reachable at an acceptable pace under ordinary play?
- Is the Induction depth/effective Knowledge curve rewarding without forcing excessive waiting?
- Does the final Insight scaling feel understandable after Challenge VI?
- Do configuration bonuses create meaningful reasons to switch forms?
- Are the six Challenge restrictions distinct and readable on mobile?

The automated simulation and checkpoint tests establish implementation consistency and gate reachability only. They do not establish that the progression is enjoyable or well paced.
