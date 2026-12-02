# Infinite Theorem

**Current playable release: v0.01 (Pre-Alpha)**

The first playable Expression clicker is ready for playtesting. Its public game version is configured in `engine/content.ts`; save schema versioning is independent. See [CHANGELOG.md](CHANGELOG.md) for playable updates.

**Play the deployed build:** [Infinite Theorem v0.01](https://verses-yi.github.io/InfiniteTheorem/). The current initial playtest economy is deployed from `main`.

## Run locally

Use Node.js 22.18 or newer from this directory:

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite, then press **Begin Discovery**. You start at 0 Units. Click **+1 Unit** five times to buy the first Constant. Add `?dev=1` to use the separate Developer save and its test controls.

## Checks

```sh
npm test
npm run simulate
npm run build
```

`npm run simulate` uses the same engine and economy as the game. It compares player-behavior heuristics, idle gaps, and a parameter sweep; the results are estimates, not observed player data or a balance guarantee. See the [simulation report](docs/testing/Infinite_Theorem_v0.01_Economy_Simulation.md). `npm run test:browser` runs a Playwright smoke flow when its Chromium browser is installed.

On desktop, hold **1–5** (or keypad 1–5) on the Producers page to keep buying the matching producer while purchases remain affordable; **Space** generates +1 Unit once per press. Shortcuts are inactive while typing or using a modal. Touch devices retain the existing touch controls.

Older Expression saves are incompatible with this economy. The app keeps them in a legacy backup slot and starts a clean game without requiring the player to clear browser storage.

The existing PWA remains in place. Pushing to `main` runs the [GitHub Pages workflow](.github/workflows/deploy-pages.yml).

## Playtest references

- [Expression Layer GGD](docs/Infinite_Theorem_Expression_GGD.md)
- [Player guide](docs/Infinite_Theorem_Player_Guide.md)
- [Developer testing guide](docs/development/Infinite_Theorem_Developer_Testing_Guide.md)
- [Playtest checklist](docs/testing/Infinite_Theorem_Expression_Playtest_Checklist.md)
- [Visual design](INFINITE_THEOREM_VISUAL_DESIGN.md)
