# Infinite Theorem

**Current playable release: v0.01 (Pre-Alpha)**

The first playable Expression clicker is ready for local playtesting. Its public game version is configured in `engine/content.ts`; save schema versioning is independent. See [CHANGELOG.md](CHANGELOG.md) for playable updates.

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

`npm run simulate` uses the same engine and economy as the game. The first-run simulation is a rough playtest estimate, not a balance guarantee. `npm run test:browser` runs a Playwright smoke flow when its Chromium browser is installed.

Older Expression saves are incompatible with this economy. The app keeps them in a legacy backup slot and starts a clean game without requiring the player to clear browser storage.

The existing PWA remains in place. Pushing to `main` runs the [GitHub Pages workflow](.github/workflows/deploy-pages.yml).

## Playtest references

- [Player guide](docs/Infinite_Theorem_Player_Guide.md)
- [Developer testing guide](docs/development/Infinite_Theorem_Developer_Testing_Guide.md)
- [Playtest checklist](docs/testing/Infinite_Theorem_Expression_Playtest_Checklist.md)
- [Visual design](INFINITE_THEOREM_VISUAL_DESIGN.md)
