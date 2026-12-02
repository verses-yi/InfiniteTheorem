# Infinite Theorem — Celestial Mathematics

## Step B visual system

The Expression screen uses a deep indigo field, quiet lavender geometry, mint production values, and gold theorem accents. The title mark is original inline SVG geometry. Desktop uses a three-column variable layout and a compact symmetric resource panel. Narrow screens stack variable purchases into full-width cards and reduce the decorative mark height.

Design tokens and all game text colors are centralized as CSS custom properties in `src/style.css`. The display uses the system sans stack and Georgia for the celestial title and equation, avoiding network font requests so the interface remains available offline.

The Expression screen is isolated in `src/ExpressionScreen.vue`. It receives the authoritative engine state and emits the existing observe and purchase commands. Formula stages, resource totals, price calculations, unlocks, and purchase behavior still come from the engine and `VariableCard.vue`.

The Step B preview captures are stored under `docs/testing/visual-redesign/` at 390×844, 430×932, 768×1024, and 1440×900. This document records Step B only. Other screens wait for visual approval.
