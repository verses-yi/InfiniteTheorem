# Infinite Theorem Phase 4 implementation report

The Expression prototype runs locally as a Vue 3 and Vite application. It starts with five observations and proceeds through the three variables, 18 upgrades, six Theorems, seven narrative fragments and First Proof eligibility. Players can continue using their existing run after the completion presentation.

## Implementation

- `index.html`, `vite.config.ts` and `src/main.ts` bootstrap the browser application.
- `src/App.vue`, `src/VariableCard.vue`, `src/style.css`, `src/copy.ts` and `src/format.ts` render the pastel, responsive interface, formulas, settings, Journal and locally formatted values.
- `src/controller.ts` connects purchases and time advancement to the existing engine. `src/save.ts` holds the version 1 browser save codec.
- `tools/checkpoints.ts` replays genuine engine events to generate the ten `src/checkpoints.json` developer fixtures. `tools/browser-check.mjs` drives Chrome and captures the actual application.
- `src/save.test.ts` adds serialization, rejection, offline cursor and completion coverage. Package scripts, the lockfile, README and companion documentation describe how to run the prototype.

The original engine, simulator and candidate parameters remain the authoritative implementation. Buy 1 and Buy Max use engine quotes, including exact cent rounding, caps and revision checks. Displayed currency is formatted from BigInt without changing the purchase ledger. The completion snapshot persists with the save.

## Saves and clock

The version 1 envelope stores the candidate identifier, settings, progression, exact decimal strings for all BigInt ledgers, discovered IDs, the event log, the wall clock cursor and the completion snapshot. An exclusive browser Web Lock is held per save namespace. This requires localhost or HTTPS and a browser supporting Web Locks. Losing or clearing browser storage requires a previously exported file for recovery.

Autosave runs about every 20 seconds and also saves purchases, discoveries, completion and page visibility changes. Malformed saves stay in storage until the player chooses recovery, import or reset. The primary key has a rolling backup. Import validates the structure before confirmation and restarts the wall clock at import time. Offline resume credits up to 24 hours through the engine and advances the persisted cursor in one save. Backward clock changes generate no credit.

Local playtest exports include the event log, Buy 1 and Buy Max totals, credited offline time, and time spent in a visible tab within 30 seconds of an Observe or purchase attempt. Developer Mode uses separate storage and supports acceleration, spendable test grants, engine-driven generation, offline simulation, state inspection, event export and checkpoints. The production build disables Developer Mode.

## Verification

- Baseline engine suite passed all eight tests before integration. After integration all eight passed again, as did five save and completion tests.
- All five candidate simulations reproduced Phase 3 completion times of 38.30, 41.82, 49.53, 83.47 and 50.76 minutes. Every strategy acquired all 18 upgrades.
- Chrome browser checks passed for starting and reloading a game, observing five times, purchasing a, viewing the formula and Journal, Buy Max, save export and import, hard reset, corrupt-save recovery, competing tabs, the offline cap, no duplicate credit, developer isolation and checkpoints, completion dismissal and mobile overflow.
- The static production build succeeded.
- Actual Chrome captures cover the opening, initial gameplay, automatic production, Theorem, Journal, Settings, Developer Mode, upgrades, several variables, advanced Expression, Proof preview, completion and 390 px mobile layout. [Screenshot directory](../testing/screenshots/)

## Limits and Phase 5 readiness

The browser suite uses developer checkpoints to inspect later stages. It does not replace a real-time playthrough. The captured desktop and mobile layouts were checked in Chrome. Other browser engines and physical mobile devices remain to be checked. Background suspension behavior depends on the browser, with reload and long-absence credit exercised in the browser suite.

The prototype is ready for owner playtesting. Opening clarity, purchase strategy and the time after convergence still need human feedback. See the [playtest checklist](../testing/Infinite_Theorem_Expression_Playtest_Checklist.md) and [proposed GDD v0.5 changes](Infinite_Theorem_GDD_v0.5_Proposal.md).
