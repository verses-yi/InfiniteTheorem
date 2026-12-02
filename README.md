# Infinite Theorem

**Current playable release: Infinite Theorem v0.02 — Proof**

The playable Expression and Proof layers are ready for playtesting. Its public game version is configured in `engine/content.ts`; save schema versioning is independent. See [CHANGELOG.md](CHANGELOG.md) for playable updates.

**Play the deployed build:** [Infinite Theorem v0.02 — Proof](https://verses-yi.github.io/InfiniteTheorem/). The playtest build is deployed from `main`.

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

`npm run simulate` uses the same engine and economy as the game. It compares player-behavior heuristics, idle gaps, and a parameter sweep; the results are estimates, not observed player data or a balance guarantee. See the [v0.02 Proof GGD](docs/Infinite_Theorem_v0.02_Proof_GGD.md) for layer rules; the [Expression economy simulation](docs/testing/Infinite_Theorem_v0.01_Economy_Simulation.md) is historical. `npm run test:browser` runs a Playwright smoke flow when its Chromium browser is installed.

On desktop, hold **1–5** (or keypad 1–5) on the Producers page to keep buying the matching producer while purchases remain affordable; **Space** generates +1 Unit once per press. Shortcuts are inactive while typing or using a modal. Touch devices retain the existing touch controls.

Compatible v0.01 Expression saves migrate to save schema v5. Older unsupported saves stay preserved in a legacy backup slot.

The existing PWA remains in place. Pushing to `main` runs the [GitHub Pages workflow](.github/workflows/deploy-pages.yml).

## Playtest references

- [v0.02 Proof Layer GGD](docs/Infinite_Theorem_v0.02_Proof_GGD.md)
- [Expression Layer GGD](docs/Infinite_Theorem_Expression_GGD.md)
- [Player guide](docs/Infinite_Theorem_Player_Guide.md)
- [Developer testing guide](docs/development/Infinite_Theorem_Developer_Testing_Guide.md)
- [Playtest checklist](docs/testing/Infinite_Theorem_Expression_Playtest_Checklist.md)
- [Visual design](INFINITE_THEOREM_VISUAL_DESIGN.md)
