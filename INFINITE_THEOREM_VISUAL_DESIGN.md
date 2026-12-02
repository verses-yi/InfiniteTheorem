# Infinite Theorem — v0.01 visual design

The playable Expression screen keeps the celestial visual identity: a deep indigo field, lavender typography and geometry, mint production values, and restrained gold accents. Georgia is used for the title and symbolic expression; the system sans stack keeps the app self-contained and available offline.

The compact top bar shows one smaller “Infinite Theorem” title, led by the orbital infinity emblem with planet dots. The Expression screen no longer repeats the game title. It retains the centered chapter label, prominent resource panel, bordered cards, and responsive spacing. The +1 Unit control is a circular centerpiece. The large `U =` polynomial and separate Units/sec total keep the expression legible; Next Discovery sits after the producer or upgrade content. Producer cards summarize ownership and single-purchase and total owned rates, including Factor's marginal and cumulative production gains. Affordable purchase buttons use green, and purchased cards and upgrade rows use gold. Cards stack to one column below 700px.

Design tokens live in `src/style.css`. The active game view and its controls are in `src/ExpressionScreen.vue`; shared gameplay calculations are in `engine/game.ts`, with economy values in `engine/content.ts`.
