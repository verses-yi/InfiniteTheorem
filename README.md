# Infinite Theorem

The playable browser prototype now implements Expression V2.1 using the shared deterministic engine from `engine/`. The candidate economy is based on the isolated simulation proposal in `docs/design/v2_1/` and remains intended for human playtesting.

Use Node.js 22.18 or newer. From this directory run:

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Add `?dev=1` for Developer Mode. Developer Mode has isolated saves, test grants and accelerated engine advancement. Run `npm test` for engine/save checks, `npm run simulate -- regular` (or `first-time`, `optimized`, `semi-idle`, `all`) to simulate the shared engine, and `npm run build` for static output in `dist/`.

The V2.1 schema does not reinterpret earlier V1 progress because its economy and discoveries differ. Export a V1 save before starting a fresh V2.1 run; importing the old save reports that requirement and leaves the stored save untouched. Proof and prestige resets are out of scope.

- [Player guide](docs/Infinite_Theorem_Prototype_Player_Guide.md)
- [V2.1 design proposal](docs/design/v2_1/INFINITE_THEOREM_EXPRESSION_V2_1_DESIGN.md)
- [V2.1 balance proposal](docs/design/v2_1/INFINITE_THEOREM_EXPRESSION_V2_1_BALANCE.md)
- [V2.1 mathematical audit](docs/design/v2_1/INFINITE_THEOREM_EXPRESSION_V2_1_MATHEMATICAL_AUDIT.md)
- [Phase 4 report](docs/design/Infinite_Theorem_Phase_4_Report.md)
- [Cloudflare Pages deployment](docs/development/Cloudflare_Pages.md)
