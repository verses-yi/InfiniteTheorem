# Developer testing — v0.01

Use Node.js 22.18 or newer. Run `npm ci`, then `npm run dev`; add `?dev=1` to the local URL to open the separate Developer save.

The Developer panel can start a fresh test run, add a chosen number of Units, set producer quantities, unlock discoveries, change simulation speed, advance engine time, and export the test save. Use **Economy test configuration** to switch between the original economy, the initial human-playtest economy, and isolated simulation candidates. Each configuration has its own developer save; the player save remains on the initial playtest economy. Use the ordinary Upgrades panel to test amplification and efficiency purchases. Use the normal prestige confirmation to check the first Proof reset. Developer and player saves use separate storage keys.

The initial human-playtest configuration is the production default. Its three Amplification upgrades repeat without a purchase limit; the next cost is `ceil(base cost × 2.5^previous purchases)`, and each purchase multiplies that producer's output by 1.5. Each Efficiency upgrade is a one-time 25% cost reduction for its matching producer.

## Checks

```sh
npm test
npm run simulate
npm run build
npm run test:production
```

`npm run test:browser` runs a Playwright smoke check when Chromium is installed. The simulation estimates first-run pacing using the same engine and economy as the game.
