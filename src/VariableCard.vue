<script setup lang="ts">
import {computed} from 'vue';
import {derived, preview, price} from '../engine/game.ts';
import type {State} from '../engine/game.ts';
import type {Variable} from '../engine/content.ts';
import {formatUnits} from './format.ts';

const props = defineProps<{id: Variable; state: State; revision: number}>();
const emit = defineEmits<{purchase: [id: Variable, mode: 'one' | 'max']}>();
const descriptions = {a:'The starting term of your expression.', b:'Adds to production and strengthens the a × b product.', c:'Multiplies the expression through its power.'};
const view = computed(() => {
  // The controller keeps the authoritative engine state stable as it advances.
  void props.revision;
  const {state,id} = props;
  const level = state.levels[id];
  const current = derived(state);
  const capped = level >= state.config.caps[id];
  const next = capped ? current : derived({...state,levels:{...state.levels,[id]:level+1}});
  return {level,current,next,capped,
    price: capped ? 0n : price(state,id),
    one: preview(state,id), max: preview(state,id,'max')};
});
const amount = (n: number) => n.toLocaleString('en-US',{maximumFractionDigits:3});
</script>

<template>
  <article class="variable-card" :class="'variable-'+id">
    <div class="identity"><span class="emblem" aria-hidden="true">{{ id }}</span><div><h3>Variable {{ id }}</h3><span>LEVEL {{ view.level }}</span></div></div>
    <p v-if="state.levels.a" class="contribution">{{ descriptions[id] }} <span>Effective Variable {{ id }} value: {{ amount(view.current[id]) }}</span></p>
    <details v-if="state.levels.a && !view.capped">
      <summary>Next level</summary>
      <p>Effective value {{ amount(view.current[id]) }} → {{ amount(view.next[id]) }}<template v-if="id==='c'"> · Exponent {{ amount(view.current.q) }} → {{ amount(view.next.q) }}</template>.</p>
    </details>
    <p v-if="view.capped">Maximum level reached.</p>
    <div v-else class="actions purchase-actions">
      <button :class="{affordable:!!view.one.count}" :disabled="!view.one.count" @click="emit('purchase',id,'one')">Buy 1 · {{ formatUnits(view.price) }} U</button>
      <button v-if="state.levels.a" :class="{affordable:!!view.max.count}" :disabled="!view.max.count" @click="emit('purchase',id,'max')">Buy Max<span v-if="view.max.count"> · {{ view.max.count }} for {{ formatUnits(view.max.cost) }} U</span></button>
    </div>
  </article>
</template>

<style scoped>
.variable-card{--variable:var(--a);position:relative;padding:16px;background:var(--panel);border:1px solid var(--border);border-top:2px solid color-mix(in srgb,var(--variable),transparent 35%);min-width:0}.variable-b{--variable:var(--b)}.variable-c{--variable:var(--c)}.identity{display:flex;align-items:center;gap:12px}.emblem{width:44px;height:44px;display:grid;place-items:center;flex:none;border:1px solid var(--variable);border-radius:50%;font:italic 1.6rem Georgia,serif;color:var(--variable);background:color-mix(in srgb,var(--variable),transparent 92%)}.identity h3{font:1.05rem Georgia,serif;color:var(--primary);margin:0 0 3px}.identity div>span{font-size:.68rem;letter-spacing:.12em;color:var(--muted)}.contribution{color:var(--secondary);font-size:.88rem;min-height:3em}.contribution span{display:block;color:var(--variable);margin-top:.2rem;font-variant-numeric:tabular-nums}.purchase-actions{display:flex;gap:8px;flex-wrap:wrap}.purchase-actions button{flex:1 1 120px;min-height:44px;padding:.6rem .7rem;border-color:var(--border);background:var(--button);color:var(--primary);font-size:.84rem}.purchase-actions button.affordable{background:#c8ecd4;color:#173b2b;border-color:#a6d7b7}.purchase-actions button.affordable:hover:enabled{background:#b5e2c5;border-color:#8fc9a4}.purchase-actions button:disabled{opacity:.72}.variable-card details{color:var(--secondary);font-size:.86rem;margin-bottom:8px}.variable-card details p{margin:.3rem 0}
</style>
