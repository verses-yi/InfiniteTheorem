# Infinite Theorem — v0.02 Proof Layer GGD

**Public version:** Infinite Theorem v0.02 — Proof  
**Status:** Pre-alpha; implemented rules below describe the current playtest build.  
**Version policy:** The public version is held in `GAME_VERSION` in `engine/content.ts`. Save schema versions are independent. No automatic version increment is used.

## Product goal

Proof extends the existing Expression idle-incremental game. Players generate Units, prestige Expression runs into Proofs, spend Proofs on persistent foundations, automate individual producers, and build mathematical results. Knowledge is a separate persistent resource earned from mathematical optimization. Completing restricted Challenges opens additional systems and ultimately Algebra eligibility.

The Celestial Mathematics interface and existing Expression controls remain the visual foundation. Proof sections use compact cards and are revealed through progression.

## Currencies and reset behavior

| Currency | Earned from | Spent on | Persistence |
|---|---|---|---|
| Units | Manual +1 and passive Expression production | Producers, discoveries, Expression upgrades, 25,000,000 prestige threshold | Reset at Expression prestige |
| Proofs (P) | Expression prestige | Proof Upgrades and Algebra transition | Persists through Expression resets; clears at Algebra |
| Knowledge (K) | Maximum Product after Mathematical Reasoning | Mathematical variable, capacity, and theorem upgrades | Persists through Expression resets; clears at Algebra |
| Algebra | First completed Algebra transition | Reserved for a future layer | Current build only tracks the transition |

The first prestige grants exactly 1 Proof. Later reward is `floor(sqrt(current Units / 25,000,000) × reward modifiers)`, with a minimum of one. Proofs earned during the current Algebra cycle provide `1 + 0.25 × cycle Proofs` passive Expression production. Spending Proofs does not lower the cycle bonus. Manual generation remains +1 Unit.

Expression prestige clears Units, producers, Expression discoveries, amplification, and efficiency. Purchased Proof foundations apply after the reset. Algebra requires Challenge VI and 1,000 spendable Proofs; it clears active lower-layer progress and awards exactly one Algebra currency.

## Proof Upgrades

There are 35 configured general Proof upgrades. Upgrades appear as their requirements are met; prices below are the initial one-time Proof costs.

| Group | Upgrade and cost | Effect / unlock |
|---|---|---|
| Foundations | Initial Foundation · 1; Constant Mastery · 1; Simplification · 2 | Start with 5 Units; Constant ×2; producer prices ×0.85 |
| Access | Automation Discovery · 1; Mathematical Reasoning · 5 | Unlock per-producer automation; unlock Theorems and Knowledge |
| Producer mastery | Linear Mastery · 2; Quadratic Mastery · 3 | Corresponding producer ×2 |
| Foundations | Constant Foundation · 3; Linear Foundation · 5; Quadratic Foundation · 10; Factor Foundation · 15; Exponent Foundation · 25 | Start with 10 Constants, 5 Linears, 5 Quadratics, Factor 2, or unlock Exponent |
| Automation | Auto Linear · 2; Auto Quadratic · 3; Auto Factor · 5; Auto Exponent · 8 | Unlock each producer's independent toggle |
| Production | Enhanced Distribution · 5; Advanced Distribution · 12; Constant Mastery II · 20; Linear Mastery II · 25; Quadratic Mastery II · 30 | Improve Factor/producer output; gated by completed Challenges |
| Knowledge | Knowledge Foundation · 8 | Knowledge generation ×1.5 |
| Progression | Efficient Amplification · 35; Efficient Discovery · 25; Advanced Simplification · 40; Mathematical Optimization · 40; Exponential Mastery · 50; Unified Foundation · 60; Complete Simplification · 100 | Cost reduction, weighted system access, exponent improvement, or later-run foundations |
| Cross-system | Theorem Mastery · 30; Mathematical Capacity · 40; Advanced Deduction · 75; Challenge Mastery · 80; Proof Reinforcement · 120; Final Reasoning · 200 | Improve math output/capacity/rewards; unlock final Challenge |

The first Proof automatically unlocks manual Buy Max. It is never activated by automation.

## Automation and Buy Max

Each unlocked automation toggle attempts one matching producer purchase per second. At each cycle, the engine prioritizes enabled producers by actual marginal Units/sec per Unit cost, recalculating after each producer purchase. A producer can be purchased at most once in a cycle. Purchases use the same `preview` and `buy` engine paths as the manual button. The master pause, affordability, discovery, and Challenge restrictions apply.

Buy Max is a manually activated Production-page action (`M`). It repeatedly chooses the affordable, unlocked producer with the greatest actual marginal production per cost and uses normal purchases, with deterministic tie-breaking and a 1,000-purchase safety bound. It cannot purchase upgrades, discoveries, or prestige.

## Theorems and Knowledge

### Maximum Product

After Mathematical Reasoning, allocate an integer `a` from `0` to sum `S`, with `b = S − a`. Initially `S = 10`. Product `a × b` drives Knowledge at `Product / 100 K/s`. Expression passive production receives `1 + sqrt(effective Product) / 10`, before the Proof-cycle multiplier. Equal values maximize the product for a fixed sum. Strengthen-a/b upgrades improve their effective values by 25% per level; capacity increases S by 5.

### Weighted Optimization

Challenge II unlocks the weighted system. It maximizes `a^m × b^n` under `a + b = S`. The continuous optimum is `a = S·m/(m+n)` and `b = S·n/(m+n)`; displayed output is kept separate from the Proof reward modifier `1 + log10(1 + output)/100`. Knowledge upgrades increase capacity or m/n by 0.25.

### Equivalence and proof construction

The workspace validates ordered, curated transformation chains, rather than accepting free-form claims. AM–GM proof:

1. `(a − b)² ≥ 0`
2. `a² − 2ab + b² ≥ 0`
3. `(a + b)² ≥ 4ab`
4. `ab ≤ ((a + b)/2)²`

Difference of Squares:

1. `(a + b)(a − b)`
2. `a² − ab + ab − b²`
3. `a² − b²`

Valid completion records the discovery and gives 25 K once. Challenge I requires the AM–GM result. Challenge II unlocks weighted optimization. The workspace stores progress separately per proof.

### Theorem Knowledge upgrades

Knowledge upgrades are repeatable with escalating costs. Maximum Product upgrades: Constraint Expansion (10 K ×1.8), Strengthen a (15 K ×1.8), Strengthen b (15 K ×1.8), Knowledge Amplification (15 K ×2), Product Mastery (25 K ×2.2). Weighted Capacity (40 K ×2), Exponent m/n (30 K ×2 each), and additional theorem upgrades affect equivalence, distribution, exponent reasoning, proof reward, theorem generation, challenge reward, and deduction bonuses. All use the shared K balance.

## Challenges and progression

Challenges have no shop. Entry snapshots the current Expression run and starts a fresh restricted run; abandon or complete restores the snapshot. Completion requires reaching the target and can award each record once. Prestige is disabled during an active Challenge. The list unlocks after Mathematical Reasoning; Challenge I also requires the AM–GM proof. Challenge II opens Weighted Optimization; completing Challenge VI opens Algebra eligibility.

| Challenge | Restrictions | Target | Permanent reward |
|---|---|---:|---|
| I — Pure Constant | Constants only | 100,000 Units | Knowledge generation ×1.25 |
| II — First Degree | Constants and Linears only | 1,000,000 Units | Linear production ×1.5 |
| III — Undistributed | Factor and Exponent unavailable | 10,000,000 Units | Factor production ×1.5 |
| IV — Unamplified | Expression amplification disabled | 25,000,000 Units | Producer amplification ×1.25 |
| V — Limited Growth | Exponent unavailable / held at base | 100,000,000 Units | Exponent effectiveness +0.05 |
| VI — Final Proof | Factor, Exponent, and amplification disabled | 1,000,000,000 Units | Proof reward ×1.25 and Algebra eligibility |

Progression outline: first Proof → Proof Upgrades and Buy Max → Mathematical Reasoning → Knowledge and Theorems → valid AM–GM chain → Challenge I and stronger upgrades → Challenge II and Weighted Optimization → later Challenges and upgrades → Difference of Squares / theorem reinforcement → Challenge V and Final Reasoning → Challenge VI → 1,000 spendable Proofs → Algebra transition.

## Save, offline, and developer tools

Save schema v5 adds Proof ledgers, Knowledge allocations and upgrades, theorem discoveries and proof workspaces, automation settings, Challenge records/snapshot, and Algebra state. Schema v4 Expression saves migrate into v5 while preserving their Expression state and earned Proofs. Older unsupported saves remain preserved in the legacy backup flow. Public game version does not affect the save schema.

Knowledge advances in the shared `advance` engine path. The controller applies automation cycles at one-second game-time boundaries, including offline time up to the existing 24-hour cap. Offline progress never clicks, purchases upgrades, or prestiges.

Developer mode uses isolated saves. Its controls can seed resources and progression for focused testing; they do not alter the normal player save.

## Acceptance and balancing notes

The core engine tests cover first and repeat prestige, upgrades, foundations, Buy Max, automation, Knowledge effects, proof-chain validation, Challenge restriction/restoration/reward uniqueness, Algebra eligibility, and save migration. Browser smoke checks cover the existing Expression flow and deployed app shell. Full human balance and end-to-end active/semi-idle completion timing still require playtesting. Initial economy targets and modeled times are not observations about real players.

Meaningful balancing changes are documented in `CHANGELOG.md`. Public version changes only with explicit approval.
