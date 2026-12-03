# Proof Layer Master Design v1.0 — Audit and Implementation Decisions

This audit accompanies the playable implementation. The public game version remains v0.02; the v1.0 title identifies the design document only.

## Existing implementation audit

- The repository already has a Proof currency, first-prestige Buy Max, automation, a simplified Maximum Product screen, six restricted Expression Challenges, save migration, and isolated testing saves.
- The current implementation is an earlier playtest design: 35 Proof upgrades, two small Optimization bonuses, no full Induction/Equivalence/Deduction progression, and Algebra at a much smaller threshold. Those Proof-specific rules are replaced by this design.
- The existing save schema is v5 and uses fixed-point `BigInt` Units; Proof, Knowledge, and other system resources are JavaScript numbers. The existing testing registry is data-driven and already supports custom isolated checkpoints.

## Logical and mathematical resolutions

1. Upgrades 1 and 2 are a *purchase-order choice*: either can be bought first for 1 Proof. Neither is mutually exclusive, because Upgrade 3 requires both.
2. Upgrade 10 requires the Optimization subsystem, Weighted Optimization, and `O_effective ≥ 1e5`. That condition is the additional, exact “Optimization requirements” referenced by the Induction unlock. Upgrade 11 requires Induction depth 15 and Challenge II; Upgrade 12 requires all eight identities and Challenge III.
3. Challenge II's prerequisite is therefore achievable before it unlocks Equivalence: Weighted Optimization is an Optimization upgrade, not an Equivalence identity. Challenge III becomes available only after the identities can be bought.
4. Maximum Product and Weighted Optimization use their mathematical outputs for allocation/efficiency calculations. Strengths and Product Mastery multiply `O_effective` after the optimum is calculated, so they cannot move the mathematical optimum.
5. `Theorem Resonance` doubles only the bonus above 1 for theorem-derived multipliers (`1 + 2 × (bonus − 1)`). It is applied once at the effect boundary, avoiding recursive amplification.
6. Fractional effective Induction depth is evaluated by log interpolation between adjacent recurrence values. Strong Induction uses the stated second-order recurrence; the basic `B × G^D` formula is used before it is unlocked.
7. Equivalent forms are configuration choices with game bonuses. The UI labels each as a representative equivalent expression and avoids claiming that an arbitrary production polynomial factors into that form. Identities are unlocked by spending Knowledge, not by solving a mandatory quiz.
8. Deduction's 13-node network follows the stated prerequisites. Equality and induction statements state their domains; AM–GM and inequality statements state nonnegativity/real-domain assumptions. Synthesis I/II and Mathematical Unification are labeled fictional gameplay milestones.
9. Challenge completion requirements use temporary run Units. Proof-layer currencies and systems remain intact, and the saved Expression run is restored on completion or abandonment. Prestige remains disabled during an active Challenge.
10. The Algebra endpoint requires both exact spendable thresholds (`1e100` Proofs and `1e50` Insight) in addition to progression gates. It awards exactly one Algebra and resets active Expression/Proof progression while retaining historical records and settings.
11. The design names final Insight scaling after Challenge VI but leaves its formula unspecified. The initial implementation adds `2 × (1 + K)^0.4` to the Insight multiplier after Unified Reasoning. Together with the specified base `K^0.1`, this makes the final Insight threshold numerically reachable; the coefficient is centralized for playtest adjustment.

## Numerical and balance policy

- Unit ledgers remain fixed-point `BigInt`; calculated rates use finite IEEE-754 numbers with guarded ceilings. Proof, Knowledge, and Insight values are capped at `1e300` to preserve arithmetic headroom while supporting every specified `1e100` endpoint.
- Proof prestige reward exponent is 0.5, or 0.6 with Higher Proof. Reward multipliers are applied once and the final result is floored. First prestige remains exactly one Proof.
- The initial challenge targets are retained from the master design. Automated reachability simulations are a regression aid, not evidence of fun or a promise of a 6–10 hour completion time.
- Unspecified bonus coefficients and high-level softcaps are centralized in `engine/proof-config.ts`; any chosen values are labeled as initial balancing assumptions there.

## Recovery point

Before editing, the original worktree was archived to `/tmp/InfiniteTheorem-recovery/worktree-before-proof-v1.tgz`, and its pre-existing unstaged patch and untracked simulation file were copied into `/tmp/InfiniteTheorem-recovery/`. Existing edits in `engine/game.ts` and `engine/simulate.ts` are being retained.
