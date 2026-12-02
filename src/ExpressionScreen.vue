<script setup lang="ts">
import {computed} from 'vue';
import {amount, derived, preview, unlocked} from '../engine/game.ts';
import {variables} from '../engine/content.ts';
import type {State} from '../engine/game.ts';
import VariableCard from './VariableCard.vue';
import CelestialHeader from './CelestialHeader.vue';
import {formatUnits} from './format.ts';

const props=defineProps<{state:State;revision:number;notation:'compact'|'standard'|'scientific'}>();
const emit=defineEmits<{purchase:[id:'a'|'b'|'c',mode:'one'|'max'];observe:[]}>();
const production=computed(()=>{void props.revision;return derived(props.state)});
const available=computed(()=>variables.filter(id=>unlocked(props.state,id)));
const firstPurchase=computed(()=>preview(props.state,'a'));
const firstCost=computed(()=>amount(props.state.config.prices.a));
const formatted=(n:bigint)=>formatUnits(n,props.notation);
const rate=computed(()=>new Intl.NumberFormat('en-US',{notation:props.notation,maximumFractionDigits:2}).format(production.value.rate));
const formula=computed(()=>{const {stage,k,q,multiplier}=production.value;const sum=`a + b + ${k.toFixed(2)}ab`;const base=stage===1?'a':stage===2?'a + b':stage===3?sum:`(${sum})c`;return {base,exponent:stage>=4?q.toFixed(2):'',multiplier:multiplier!==1?multiplier.toFixed(2):''}});
</script>

<template>
  <div class="expression-screen celestial">
    <div class="chapter"><CelestialHeader/><div class="wordmark">INFINITE THEOREM</div><p>EXPRESSION · CHAPTER I</p></div>
    <section class="resource-panel">
      <div class="resource-total"><span>AVAILABLE UNITS</span><strong>{{ formatted(state.balance) }}</strong></div>
      <div class="production-rate"><span>PRODUCTION</span><strong>{{ rate }} <small>U/s</small></strong></div>
      <section v-if="state.levels.a" class="formula-panel"><span>CURRENT EXPRESSION</span><p>P = {{ formula.base }}<sup>{{ formula.exponent }}</sup><template v-if="formula.multiplier"> × {{ formula.multiplier }}</template></p></section>
      <button v-if="!state.levels.a" class="observe-button" :disabled="state.observed>=state.config.manualLimit" @click="emit('observe')">Observe <span>+1 Unit</span></button>
      <button v-if="!state.levels.a" class="first-purchase" :disabled="!firstPurchase.count" @click="emit('purchase','a','one')">Start automatic production <span>Buy Variable a · {{ formatted(firstCost) }} Units</span></button>
      <details v-if="state.levels.a" class="breakdown"><summary>Production breakdown</summary><p>{{ available.map(id=>id+' = '+production[id].toLocaleString('en-US',{maximumFractionDigits:3})).join(' · ') }}</p><p>{{ production.stage>=3?'κ = '+production.k.toFixed(2)+' · ':'' }}{{ production.stage>=4?'q = '+production.q.toFixed(2)+' · ':'' }}Raw {{ production.raw.toLocaleString('en-US',{maximumFractionDigits:3}) }} U/s · ×{{ production.multiplier.toFixed(3) }}</p><p>Run {{ formatted(state.run) }} U · Lifetime {{ formatted(state.lifetime) }} U</p></details>
    </section>
    <section v-if="state.levels.a" class="variables-panel"><div class="section-heading"><h2>Variables</h2><span>GROWTH PARAMETERS</span></div><div class="variable-grid"><VariableCard v-for="id in available" :key="id" :id="id" :state="state" :revision="state.revision" @purchase="(id,mode)=>emit('purchase',id,mode)"/></div></section>
    <p v-else class="opening-note">{{ firstPurchase.count ? 'Purchase Variable a to begin automatic production.' : 'Observe up to five Units, then purchase Variable a to begin automatic production.' }}</p>
  </div>
</template>

<style scoped>
.expression-screen{--a:#b9c8f5;--b:#a0dbc9;--c:#e9c4a6;max-width:1120px;margin:0 auto}.chapter{text-align:center;padding:10px 0 18px}.wordmark{font:500 clamp(1.65rem,4vw,2.55rem)/1.1 Georgia,serif;letter-spacing:.16em;color:var(--primary)}.chapter>p,.section-heading>span,.resource-panel>div>span,.formula-panel>span{font-size:.68rem;letter-spacing:.18em;color:var(--muted)}.chapter>p{margin:.7rem 0 0}.resource-panel{display:grid;grid-template-columns:1fr 1fr;gap:1rem;background:linear-gradient(145deg,#1d233b,#20243a);border:1px solid var(--border);padding:clamp(18px,3vw,30px);position:relative}.resource-total,.production-rate{text-align:center;padding:4px 0 12px}.resource-total strong,.production-rate strong{display:block;font-size:clamp(2rem,6vw,3.65rem);line-height:1.2;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.resource-total strong{color:var(--accent)}.production-rate strong{color:var(--mint)}.production-rate small{font-size:.9rem}.formula-panel,.breakdown{grid-column:1/-1;text-align:center;border-top:1px solid var(--border);padding-top:14px}.formula-panel p{font:clamp(1.35rem,4vw,2rem) Georgia,serif;margin:.4rem 0;color:var(--primary);overflow-wrap:anywhere}.breakdown{text-align:left;color:var(--secondary)}.breakdown summary{cursor:pointer}.breakdown p{margin:.5rem 0;font-size:.9rem}.observe-button,.first-purchase{grid-column:1/-1;justify-self:center;min-width:min(100%,240px);min-height:48px}.observe-button span,.first-purchase span{display:block;letter-spacing:normal;font-size:.82rem;font-weight:400}.first-purchase{border-color:var(--border-hi);background:#3c3654;color:var(--primary)}.first-purchase:hover:enabled{background:#4a4266;border-color:var(--accent)}.variables-panel{margin-top:22px}.section-heading{display:flex;align-items:baseline;justify-content:space-between;border-bottom:1px solid var(--border);margin-bottom:14px}.section-heading h2{font:1.45rem Georgia,serif;color:var(--primary)}.variable-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.opening-note{text-align:center;color:var(--secondary);margin:16px 0}
@media(max-width:700px){.chapter{padding:0 0 12px}.celestial-mark{height:82px;margin-bottom:4px}.wordmark{font-size:1.35rem;letter-spacing:.1em}.chapter>p{font-size:.6rem}.resource-panel{gap:.55rem;padding:16px 12px}.resource-total strong,.production-rate strong{font-size:clamp(1.7rem,8vw,2.35rem)}.variable-grid{grid-template-columns:1fr;gap:9px}.variables-panel{margin-top:17px}.section-heading{margin-bottom:9px}}
</style>
