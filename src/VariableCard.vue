<script setup lang="ts">
import {computed} from 'vue';
import {derived, preview, price} from '../engine/game.ts';
import type {State} from '../engine/game.ts';
import type {Variable} from '../engine/content.ts';
import {formatUnits} from './format.ts';

const props = defineProps<{id: Variable; state: State; revision: number}>();
const emit = defineEmits<{purchase: [id: Variable, mode: 'one' | 'max']}>();
const descriptions = {a:'The starting term of your expression.', b:'Adds to production and interacts with a.', c:'Multiplies the expression through its power.'};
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
  <article>
    <div class="row"><h3>{{ id }}</h3><span>Level {{ view.level }}</span></div>
    <p v-if="state.levels.a">{{ descriptions[id] }} Effective value {{ amount(view.current[id]) }}.</p>
    <details v-if="state.levels.a && !view.capped">
      <summary>Next level</summary>
      <p>Effective value {{ amount(view.current[id]) }} → {{ amount(view.next[id]) }}<template v-if="id==='c'"> · Exponent {{ amount(view.current.q) }} → {{ amount(view.next.q) }}</template>.</p>
    </details>
    <p v-if="view.capped">Maximum level reached.</p>
    <div v-else class="actions">
      <button :disabled="!view.one.count" @click="emit('purchase',id,'one')">Buy 1 · {{ formatUnits(view.price) }} U</button>
      <button v-if="state.levels.a" :disabled="!view.max.count" @click="emit('purchase',id,'max')">Buy Max<span v-if="view.max.count"> · {{ view.max.count }} for {{ formatUnits(view.max.cost) }} U</span></button>
    </div>
  </article>
</template>
