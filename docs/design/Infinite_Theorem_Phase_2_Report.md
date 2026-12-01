# Infinite Theorem — Phase 2 Report

**Date:** 2026-12-01  
**Status:** Proposed Expression-layer design delivered for review. Phase 3 has not started. No production code, simulator, dependencies, or GDD edits were made.

## Summary

Phase 2 proposes a complete first-run Expression layer from the opening through eligibility for the first Proof prestige. It uses Units and three mathematical variables:

- `a` creates the first automatic stream.
- `b` contributes additively and then interacts with `a` through a product term.
- `c` controls a capped exponent applied to the established expression.

The proposed law progresses from `P=a`, to `P=a+b`, to `P=a+b+κab`, and then to `(a+b+κab)c^q`. Each transformation is nondecreasing at the same state. Theorems permanently record discoveries and establish relationships, while run milestones still gate the temporary variables and formula stages after a future reset.

The layer proposes 20 standard upgrades, six Theorems, seven short story fragments, automatic milestones, a three-section Discovery Journal, Buy 1/Buy Max transaction rules, a first-run endpoint at one million Run Units, a reset preview without an actual reset, and progressive pastel dashboard layouts. The target 40–60 minutes remains unvalidated.

## Deliverables

- [Complete Expression Layer Design v0.1](Infinite_Theorem_Expression_Design_v0.1.md)
- [Expression Layer Balance Spec v0.1](Infinite_Theorem_Expression_Balance_Spec_v0.1.md)
- This report.

## Major design choices

### Mathematical structure

The base uses positive effective values with a floor of 1. That keeps every expression defined even when a player has not purchased a variable level. The additive term makes the second variable immediately useful; the `κab` term makes both variables more valuable together; and the `c^q` factor introduces controlled exponential growth without feeding production back into itself. The proposed exponent and variable caps bound the first layer, while the endpoint should occur much earlier than those caps.

### Theorems and identity

The six proposed Theorems name the rules being discovered: Origin, Additive Harmony, Multiplicative Synergy, Mathematical Preservation, Exponential Growth, and Convergent Measure. They are not currencies and cannot be bought. Their effects either establish a law, reveal a relationship or change coefficients/exponents. Permanence represents knowledge; run gates preserve the experience of rebuilding. This makes Theorems part of the actual mathematical system rather than a parallel multiplier currency.

### Narrative and Journal

The opening preserves the GDD’s “Before everything, there was nothing. And then, there was one.” Fragments are short, optional, noninterruptive, and connected to discoveries. Each narrative hint is paired with explicit UI requirements and practical Knowledge entries. The source of the fragments and the final mystery remain unrevealed.

### Differences from Algebraic Progression

The proposed layer uses no conventional building tiers, no copied reference content, no reference formulas, no multi-layer prestige inside Layer 0, and no configurable expression workbench. It focuses the first run on a small number of values whose mathematical relationships change. Reference research informed only general lessons about visible formulas, milestones, automation, reset scope and the risk of cross-system complexity.

## Mathematical risks

- Costs, outputs, upgrade costs and thresholds have not been run in a simulator; the proposed schedule may not reach 40–60 minutes.
- There are 21 upgrades in the candidate catalog; some may be redundant, dominant or unobtainable before the endpoint.
- The requirement combination for later Theorems may create awkward ordering or become too easy under Buy Max.
- Variable-specific cost discounts may not repay before the endpoint.
- `c^q` and conditional multipliers may dominate or contribute too little, depending on purchase order.
- Buy Max with individually rounded geometric costs needs a proven, Decimal-safe exact sum method.
- Permanent QOL-upgrade retention is a proposed policy, not confirmed.
- Long offline jumps that cross multiple unlocks require deterministic event stepping and duplicate-time protection.

The balance specification separates direct arithmetic calculations from untested timing estimates and defines the Phase 3 outputs and invariants needed to resolve these risks.

## Outstanding owner decisions

1. Approve or revise three variables and the proposed production relationship sequence.
2. Approve Theorem and fragment names/copy, including whether the quiet philosophical tone fits the game.
3. Approve or revise proposed prices, cost ratios, upgrade effects, variable caps and 0.01 U price precision.
4. Decide whether QOL upgrades persist through Proof resets.
5. Confirm the first prestige trigger should be cumulative Run Units at 1,000,000, and whether the prototype may continue observing afterward.
6. Decide whether all six Theorems are expected before the endpoint or merely available to players who pursue them; current design does not make all six a prestige prerequisite.
7. Approve the proposed simulator strategy schedules and relative pacing acceptance criteria before they become validation gates.

These are proposed questions, not requests to proceed automatically. GDD v0.3 remains authoritative; no decision has been silently added to it.

## Readiness assessment for Phase 3

The documents provide a sufficiently explicit candidate state model, formulas, content IDs, unlock rules, reset intentions, strategies and test plan to prepare a headless simulator after owner review. They do **not** establish that the economic pacing or upgrade choices are balanced. Phase 3 should begin only after the owner approves the core formula, the proposed parameter set (or a chosen revision), and the prestige endpoint semantics.

No Proof economy, later prestige layer, ending, or Theory of Everything mechanics were designed. Phase 2 is complete as a design proposal and is now awaiting review; stop here until the owner approves revisions or Phase 3.
