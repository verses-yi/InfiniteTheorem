# Infinite Theorem v0.01 — Economy Simulation

**Run date:** 2026-12-02  
**Player build under test:** Initial rebalance, deployed to GitHub Pages from `main`  
**Public version:** v0.01 (Pre-Alpha)

## What was simulated

The simulator uses the same `engine/game.ts` production, price, preview, purchase, and time-advance functions as the playable game. Each run starts fresh, makes five manual +1 Unit clicks 250 ms apart, then attempts one purchase action at each strategy's stated interval. It ends at the first Proof or after 12 virtual hours.

It compared the original economy, the deployed initial rebalance, and three developer-only candidate configurations. It also tested 126 combinations of amplification strength, amplification cost scaling, and efficiency discount, then 24 targeted refinements. These candidate results are analysis only; they do not change the deployed default.

| Modeled behavior | Decision interval | Pattern |
|---|---:|---|
| Highly efficient active | 450 ms | About 2.2 actions/sec, favors production payback |
| Casual active | 850 ms | About 1.2 actions/sec, favors visible mixed producer gains |
| Producer focused | 650 ms | About 1.5 actions/sec, favors producers |
| Upgrade focused | 700 ms | About 1.4 actions/sec, favors upgrades and multipliers |
| Semi-idle | 650 ms | Six actions during a 4-second burst every 45 seconds |
| Discovery focused | 900 ms | About 1.1 actions/sec, favors available discoveries |

The “meaningful purchase” diagnostic counts a discovery or Proof, a purchase that raises production by at least 1% or pays back within 25 seconds, and an Efficiency purchase that saves at least half its cost on the next producer. “Mandatory wait” means no such action is affordable. This is a chosen heuristic; it is not an objective property of gameplay.

## First Proof comparison

| Economy | Efficient active | Casual active | Semi-idle | Efficient longest no-actionable window |
|---|---:|---:|---:|---:|
| Original | 146.02 min | 146.33 min | 129.76 min | 733 sec |
| Initial rebalance (deployed) | 34.82 min | 34.78 min | 30.82 min | 53 sec |
| Smooth active candidate | 12.13 min | 12.28 min | 78.78 min | 15 sec |
| Active + semi-idle candidate | 23.49 min | 23.86 min | 48.79 min | 37 sec |
| Strategic choices candidate | 26.49 min | 26.79 min | 39.79 min | 56 sec |

The deployed rebalance reduces the estimated active first-Proof time by about 76% versus the original. The deployed fast-active run still records 98.3% “mandatory wait,” despite a longest such gap of about 53 seconds. This high percentage reflects the strict affordability-based definition across the full run; it should not be read as players spending 98% of the session staring at a screen. The semi-idle strategy benefits substantially from passive accumulation and bursts.

Discovery times under the deployed initial rebalance were approximately 1.6 min for Linear, 6.3 min for Quadratic, 19.2 min for Distribution, and 20.8 min for Exponentiation under the efficient active heuristic. The semi-idle timings were approximately 2.3, 6.0, 12.8, and 14.3 minutes.

## Parameter sweep and pacing caution

The first sweep ranking optimized the wait heuristic and produced very short clears. The top-ranked examples finished in about 6 minutes with roughly 630–650 purchase transactions. A secondary ranking penalized very short clears and more than 150 purchases, but its fastest outputs were even more compressed: around 3.5 minutes and about 330 transactions. That result demonstrates that a numeric score can reward a poor player experience when its assumptions are wrong.

The semi-idle model also made hundreds of purchases in the fastest economy configurations because each purchase was assumed to be an intentional manual keypress. This is not automated purchasing, but it is still an unrealistic volume for a brief session. The sweep therefore does **not** establish a winning balance or support replacing the deployed profile. The three developer-only candidates are useful comparison points, not recommendations.

## Interpretation and limitations

- These are deterministic heuristic agents, not recruited human playtesters. The strategy variants still converge on similar timings in several economies, so the numbers mainly describe economy pacing rather than robust differences in player skill.
- The model assumes players continue making purchases at its stated intervals whenever the strategy selects an available action. Real players pause, read discoveries, change tabs, and may stop before their first Proof.
- The meaningful-action threshold materially affects the mandatory-wait percentage. It is included to expose long gaps, not as a validated fun metric.
- The simulation ends at the first Proof. It says nothing about later prestige loops, long-term retention, or eventual balance.
- The parameter sweep varies only amplification multipliers, amplification cost scaling, and efficiency discounts. It is not an exhaustive search of all game parameters.

Treat the deployed initial rebalance as a playtest baseline. Use actual player feedback and session observations before approving another economy change. The public version stays v0.01; save schema versions remain separate.

## Reproduce

From the project directory, run:

```sh
npm run simulate
```

Detailed per-strategy output is generated at `results/active-progression-v0.01.json` (the `results/` directory is intentionally ignored by Git). Economy candidates can be tested locally in the Developer panel with `?dev=1`; each developer configuration uses an isolated save.
