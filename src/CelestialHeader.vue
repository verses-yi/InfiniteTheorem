<template>
  <div class="celestial-mark" aria-hidden="true">
    <svg viewBox="0 0 320 180" role="presentation">
      <circle class="orbit orbit-one" cx="160" cy="90" r="66" />
      <circle class="orbit orbit-two" cx="160" cy="90" r="50" />
      <path class="geometry" d="M60 90h200M160 24v132M104 40l112 100M216 40 104 140" />
      <path class="infinity" d="M160 90c-22-29-49-32-59-10s16 43 39 17l40-15c23-26 49-5 39 17s-37 19-59-9" />
      <circle class="star" cx="160" cy="24" r="5"/><circle class="star" cx="160" cy="156" r="5"/>
      <circle class="star" cx="60" cy="90" r="5"/><circle class="star" cx="260" cy="90" r="5"/>
      <circle class="gold-point" cx="104" cy="40" r="5"/><circle class="gold-point" cx="216" cy="140" r="5"/>
    </svg>
  </div>
</template>

<style scoped>
.celestial-mark{display:block;width:64px;height:36px;flex:none;color:var(--celestial)}
svg{width:100%;height:100%;overflow:visible}
.orbit,.geometry{fill:none;stroke:currentColor;stroke-width:1.2;opacity:.62;vector-effect:non-scaling-stroke}
.orbit-two{opacity:.4}
.infinity{fill:none;stroke:var(--accent);stroke-width:3;stroke-linecap:round;vector-effect:non-scaling-stroke}
.star{fill:var(--accent);opacity:.9}
.gold-point{fill:var(--gold)}
</style>
