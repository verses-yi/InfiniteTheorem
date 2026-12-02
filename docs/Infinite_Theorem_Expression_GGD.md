# Infinite Theorem — Expression Layer GGD

**Game version:** v0.01 (Pre-Alpha)  
**Status:** Playable design specification  
**Scope:** First playable Expression layer

## Design intent

Expression is an incremental mathematics game in which the player grows a production expression from a constant into a polynomial, then applies Factor and Exponent operations. The celestial interface presents the current expression, available Units, production rate, producers, upgrades, discoveries, and the next progression goal.

Active play should feel worthwhile. A player who chooses to tap should earn Units through those taps and make progress toward purchases, instead of being pushed to wait for passive production. Passive production supports progression between actions and while away; it should not be the only practical way to advance.

This is a design goal for playtesting and balance work. It does not authorize changing the current economy values by itself.

## Core loop

1. Tap or click to generate Units.
2. Spend Units on producers and upgrades.
3. Discover new operations to unlock Linear, Quadratic, Factor, and Exponent.
4. Watch the displayed expression and Units/sec update with purchases.
5. Reach the first Proof requirement and choose whether to prestige.

The player may generate Units through manual taps, passive production, or both. The interface should make both sources of progress understandable.

## Manual generation and active play

- Each intentional click, tap, or Space press generates exactly **+1 Unit**.
- Manual click power does not increase during Expression.
- Holding Space generates once; it must not auto-repeat.
- Repeated intentional taps remain useful because each adds another Unit.
- Do not add click-power upgrades, automatic clicking, or other automation to this layer.
- Producer purchase shortcuts are separate from manual generation. On desktop, holding **1–5** may repeat purchases while affordable; holding Space still generates only once.
- Balance evaluation must include sustained manual tapping during active play, not only the five opening clicks used by the earlier simulation.
- Compare active tapping, mixed tapping and passive production, and semi-idle play. Record the assumed human tap cadence and how it affects the next meaningful purchase and first-Proof timing.

The current click amount remains +1. If playtests show active players still spend too much time waiting for enough Units, review producer and discovery costs, production gains, and cost scaling. Any numerical rebalance is a separate gameplay decision and should be tested before it replaces the current values.

## Starting state

| Property | Starting value |
|---|---:|
| Spendable Units | 0 |
| Passive production | 0 Units/sec |
| Manual generation | +1 Unit per intentional press |
| Constants owned | 0 |
| Linears owned | 0 |
| Quadratics owned | 0 |
| Factor | 1 |
| Exponent | 1.00 |
| Proofs | 0 |

Only Constant is initially available. Passive production begins after its first purchase. Five manual clicks can afford the first Constant at its current cost of 5 Units.

## Producer economy

The player purchases one producer at a time with Units. Discovery unlocks access; it does not grant a free producer.

| Producer | Base cost | Cost scaling | Base contribution |
|---|---:|---:|---:|
| Constant | 5 | ×1.18 | +1 Unit/sec |
| Linear | 180 | ×1.25 | +10 Units/sec |
| Quadratic | 6,500 | ×1.32 | +100 Units/sec |
| Factor | 200,000 | ×4.00 | Increases the outside Factor |
| Exponent | 500,000 | ×2.50 | Increases Factor's effective exponent with diminishing returns |

For a producer, the next price is `ceil(base cost × cost scaling^previous purchases × efficiency multiplier)`, with a minimum cost of 1 Unit. Factor and Exponent begin at 1 while their purchase counts begin at zero.

## Discoveries

Discoveries are one-time purchases. Prerequisites must be met in order.

| Discovery | Cost | Unlocks |
|---|---:|---|
| Linear Discovery | 250 Units | Linear |
| Quadratic Discovery | 15,000 Units | Quadratic |
| Distribution | 350,000 Units | Factor |
| Exponentiation | 500,000 Units | Exponent |

## Production and expression

Constant, Linear, and Quadratic contribute to a polynomial. Their effective coefficients reflect owned quantities and applicable amplification upgrades. The main expression stays symbolic in `x`; production evaluates it at `x = 10` using the same authoritative production calculation.

```text
Polynomial = quadratic coefficient × x²
           + linear coefficient × x
           + constant coefficient

Units/sec = Factor ^ effective Exponent × Polynomial evaluated at x = 10
```

Render terms in descending degree, omit zero terms, and show actual numerical coefficients. Factor applies to the whole polynomial. Exponent applies to Factor, not directly to the polynomial. The equation updates immediately after relevant purchases and must fit the available interface width without horizontal scrolling.

## Upgrades and progression

- Amplification upgrades repeatedly multiply the matching producer's effective coefficient; their cost rises after each purchase.
- Efficiency upgrades reduce the matching producer's cost and are limited by their configured purchase cap.
- Exponent increases follow diminishing returns and approach an effective upper limit of 2.
- The current first-Proof requirement is 25,000,000 spendable Units. The first prestige awards exactly 1 Proof and resets Expression progress.
- Expression has one spendable currency: Units. No Buy Max, milestones, or automation are in scope.

## Pacing and playtest criteria

The earlier design brief set an approximate 30–45 minute first-run target. Treat that as a provisional target to evaluate with human playtests, not a guarantee or an instruction to force passive waiting.

For each playtest, record:

- Whether the player chose to tap, rely on passive production, or mix the two.
- How long the player waits with no affordable meaningful purchase.
- Whether manual tapping noticeably shortens that wait and brings the next purchase closer.
- Time to Linear, Quadratic, Distribution, Exponentiation, and the first Proof.
- Whether players understand that each tap gives exactly +1 Unit and that passive production continues separately.

The existing simulator's five opening clicks are not a complete model of active play. Future balance simulations should include sustained manual taps at stated human input cadences, test tapping alone as well as mixed play, and report results separately from semi-idle behavior. Do not infer that faster purchase-key presses solve resource waits when the player lacks enough Units.

## Versioning

The public game version remains **v0.01 (Pre-Alpha)** until an explicitly approved playable release increments it. Internal design revisions and save-schema versions are independent. Version 1.0 is reserved for the completed, balanced, tested, and polished game.
