# Infinite Theorem — Expression V2.1 Implementation Plan

Status: planning only. The approval checkpoint in the user's request remains in force; do not begin implementation without explicit approval.

## Existing scope and systems to preserve

The current repository is a Vue/TypeScript game with a separate `engine/` layer, a controller, save handling, Expression screen, developer tools, PWA assets, and Cloudflare Pages deployment configuration. Preserve the current Celestial Mathematics / Soft Scientific visual identity, responsive desktop/mobile/tablet/PWA layout, existing save export/import affordances, developer testing, accessibility, and deployment setup. Avoid a full visual redesign or broad engine rewrite. Keep Proof unimplemented.

Files inspected for planning: `engine/game.ts`, `engine/content.ts`, `engine/simulate.ts`, `engine/engine.test.ts`, `src/controller.ts`, `src/save.ts`, `src/ExpressionScreen.vue`, `src/VariableCard.vue`, `src/copy.ts`, `src/DeveloperPanel.vue`, `src/save.test.ts`, `tools/production-check.mjs`, `tools/browser-check.mjs`, and current design/QA documents. The present V1 model differs in discovery gates, variables, and upgrades, so compatibility is a migration decision rather than a field rename.

## Proposed affected files

| Area | Likely files | Change |
|---|---|---|
| Authoritative rules/config | `engine/content.ts`, `engine/game.ts` | Centralize V2.1 milestones, variables, price curves, upgrades, discoveries, automation, formula and transaction rules. |
| Deterministic progression | `engine/simulate.ts` | Share production, rounding, purchase and offline advancement semantics with the live engine; remove independent duplicated equations. |
| Presentation state | `src/controller.ts`, `src/copy.ts` | Expose current objective, latched eligibility, exact next effects, Buy Max quote, automation waiting reason and discovered Journal entries. |
| Main interface | `src/ExpressionScreen.vue`, `src/VariableCard.vue` | Progressive disclosure of the current expression, values, Units and Units/sec, one objective, affordable purchases, upgrades, and unlocked automation controls. |
| Persistence | `src/save.ts` | Versioned V2 schema, validation, explicit legacy handling, safe import/export, migration tests. |
| Developer support | `src/DeveloperPanel.vue` and focused QA tooling | Keep testing controls useful while routing all game-changing actions through authoritative engine transactions. |
| Tests | `engine/engine.test.ts`, `src/save.test.ts` plus focused new suites | Verify formula parity, pricing, milestone latching, exact Buy Max, automation, migration, offline progression, and UI state. |

These are candidate files, subject to confirming current call paths at implementation time. Do not replace files wholesale without a demonstrated need.

## Save compatibility plan

1. Introduce a versioned schema (for example, `schemaVersion: 2`) with explicit V2.1 state for variables, coefficients, milestone eligibility, upgrades, automation, Journal discoveries, and layer completion.
2. Preserve the user's original V1 save unchanged in export/backup until the user chooses a path. Do not silently reinterpret V1 values as V2.1 state.
3. Present a clear migration choice: start a fresh V2.1 Expression run while retaining V1 export, or continue using the existing version if product requirements permit. No automatic conversion should invent values or grant milestones.
4. Validate imported data: known IDs only, integer nonnegative variable values within bounds, valid upgrade counts, finite allowed coefficients/exponents, nonnegative finite balance, and valid milestone/automation state. Reject malformed saves with a recoverable message and keep the prior save.
5. Test round-trip export/import for both supported schema versions, migration rejection/acceptance, corrupted input, and backup recovery before release.

## Implementation sequence after approval

1. **Baseline and recovery:** inspect current Git diff/status and working tree; create a recovery checkpoint only with the user's approval if one is needed. Record current build/test baselines without altering existing user changes.
2. **Rule module:** add data-driven V2.1 configuration and pure functions for production, exact per-item costs, rounded Buy Max quotes, upgrade effects, and milestone latching. Write focused unit tests first.
3. **Transactions:** route manual variable purchases, upgrades, automation, and offline catch-up through the same checked transaction rules. Enforce balance nonnegativity, caps, deterministic event order, and safe numerical bounds.
4. **Versioned state:** add V2.1 save schema and explicit legacy handling. Prove export/import round trips before connecting the UI.
5. **Progression and automation:** implement objective eligibility, discovery recording, Buy Max after Batch Acquisition, independent `a`/`b` automation, reserves, intervals, and advanced selection. No `c`/coefficient automation and no Proof reset.
6. **UI integration:** wire the existing visual system to authoritative state. Show only relevant gates, exact upgrade current/next effects, exact Buy Max result, automation interval/countdown and waiting reasons. Verify mobile touch targets and equation readability.
7. **Validation:** execute engine and save tests, mathematical invariant checks, production integration checks, desktop/mobile browser checks, offline/resume cases, and migration tests. Compare a deterministic live-engine run with the isolated simulator and explain expected differences before tuning.
8. **Balance/playtest:** adjust only from recorded evidence; run first-time, regular, idle, spending, and automation-focused human playtests. Re-check the 45–60 minute first Expression goal and click burden.
9. **Review and checkpoint:** inspect diffs and recovery path, document known limitations, and present the completed implementation for review. Deployment remains a separate explicitly authorized action.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| UI equation differs from engine output | Render equation and numeric production from the same state/config; parity assertions. |
| Rounded prices drift between Buy Max and single purchases | Sum exact itemized `ceil` prices in one shared quote/transaction routine. |
| Automation starves milestones or useful purchases | Default reserve 0, protection disabled, independent toggles, visible waiting reasons; test reserve scenarios. |
| Current-balance thresholds discourage spending | Latch reached eligibility; present progress/reward clearly; playtest before changing metric. |
| Floating-point growth or long idle overflows | Establish safe upper bounds or a deliberate large-number representation, validate imports, cap offline advancement. |
| Old saves are misinterpreted or lost | Versioned schema, export/backup, explicit choice, migration and rollback tests. |
| Offline catch-up grants free purchases or skips rules | Simulate elapsed time with the same ordered purchase and affordability events; test boundary timestamps and reload parity. |
| Balance model overstates enjoyment or completion pace | Treat simulation as a hypothesis; collect human playtest data and retune. |
| Scope expands into Proof or visual redesign | Keep this approval phase limited to Expression and preserve existing design language. |

## Approval gate

This plan does not authorize code changes. Once the five requested reports are reviewed, ask the user to approve or revise the proposed Expression V2.1 implementation. Until then, production engine, playable interface, save schema, and deployment remain untouched.
