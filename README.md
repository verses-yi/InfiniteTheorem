# Infinite Theorem headless Expression engine

Use Node.js 22.18 or newer. The engine uses TypeScript with native Node type stripping for developer commands. No packages, browser services, or reference game code are required.

```sh
npm test
npm run simulate -- candidate B
npm run simulate -- all candidate
npm run simulate -- all candidate 1
npm run simulate -- compare
npm run simulate -- sensitivity
```

Result JSON is regenerated under `results/`. Each file contains the full parameter configuration, policy and variant, opening and purchase events, discoveries, periodic snapshots, completion summary and wait estimates.

`engine/content.ts` holds the candidate, archived parameter variants, and discovery copy. `engine/game.ts` exposes the state, math and commands. `engine/simulate.ts` adds policies and reporting. See the [candidate balance specification](docs/design/Infinite_Theorem_Expression_Balance_Spec_v0.2.md) for precision and simulator assumptions.
