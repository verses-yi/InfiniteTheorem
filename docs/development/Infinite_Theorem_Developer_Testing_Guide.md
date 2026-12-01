# Infinite Theorem developer testing

Use Node.js 22.18 or newer. Run `npm ci`, then `npm run dev`. Add `?dev=1` to the localhost URL and choose **Developer** after starting the game. Production builds omit checkpoint assets and disable Developer Mode.

- `npm test` runs the engine and save integration suites.
- `npm run test:browser` runs Chrome browser checks and captures images under `docs/testing/screenshots/`. Set `BROWSER_CHANNEL=msedge` in your environment to use Edge.
- `npm run simulate -- all candidate` runs five policies and writes the results locally.
- `npm run checkpoints` rebuilds the ten developer checkpoints by replaying the regular simulator trace through the engine.
- `npm run build` builds the static app. `npm run preview` serves the result on localhost.

Choose ×1, ×5, ×10 or ×100 to advance the engine at the given speed while viewing the game. **Add 1,000 spendable Units** changes only the test balance. **Generate 1 minute through engine** advances production and cumulative generation. **Simulate 24 hours** advances the same engine for the offline cap. To verify the real wall clock resume flow, close the tab after saving and reopen it after a delay.

Normal and developer saves use the `infinite-theorem:expression:player` and `infinite-theorem:expression:developer` localStorage keys with separate lock names and backup keys. The developer panel shows derived values and exposes the serialized save and events. Export the playtest event log to inspect time to each discovery, upgrades, and purchases. Timings in events use simulation time, which includes offline time and accelerated developer time. See the Phase 4 report for measurement limitations.

If the primary save cannot be read, use **Restore backup** or import an export from Settings. Use **Reset developer save** to restart just the developer namespace. Keep one active tab per save namespace.
`statistics.activeMs` counts visible real time within 30 seconds of an Observe or purchase attempt. `offlineMs` counts credited intervals of at least five seconds between clock ticks. `buyOne` and `buyMax` count successful commands. These values and the engine event log are exported locally.
