# Infinite Theorem

The playable Expression prototype uses the approved candidate from [GDD v0.4](docs/Infinite_Theorem_GDD_v0.4.md).

Use Node.js 22.18 or newer. From this directory run:

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Add `?dev=1` for the isolated Developer Mode. Run `npm test` for engine and integration tests, `npm run test:browser` for Chrome browser checks and screenshots, and `npm run build` for static output in `dist/`. Use localhost or HTTPS for single-writer browser saves.

- [Player guide](docs/Infinite_Theorem_Prototype_Player_Guide.md)
- [Developer testing guide](docs/development/Infinite_Theorem_Developer_Testing_Guide.md)
- [Human playtest checklist](docs/testing/Infinite_Theorem_Expression_Playtest_Checklist.md)
- [Phase 4 report](docs/design/Infinite_Theorem_Phase_4_Report.md)

- [Cloudflare Pages deployment](docs/development/Cloudflare_Pages.md)

## Headless engine and simulator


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
