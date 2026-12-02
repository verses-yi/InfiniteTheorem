# Developer testing — v0.01

Use Node.js 22.18 or newer. Run `npm ci`, then `npm run dev`; add `?dev=1` to the local URL to open the separate Developer save.

The Developer panel can start a fresh test run, add a chosen number of Units, set producer quantities, unlock discoveries, change simulation speed, advance engine time, and export the test save. Use the ordinary Upgrades panel to test amplification and efficiency purchases. Use the normal prestige confirmation to check the first Proof reset. Developer and player saves use separate storage keys.

## Checks

```sh
npm test
npm run simulate
npm run build
npm run test:production
```

`npm run test:browser` runs a Playwright smoke check when Chromium is installed. The simulation estimates first-run pacing using the same engine and economy as the game.
