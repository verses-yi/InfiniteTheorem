<script setup lang="ts">
import {computed,ref} from 'vue';
import {amplificationIds,config,discoveryIds,efficiencyIds,producerIds} from '../engine/content.ts';
import type {Discovery,Producer,Upgrade} from '../engine/content.ts';
import {amplificationMultiplier,amount,derived,efficiencyPrice,expression,exponentStep,exponentValue,preview,price,unlocked,unlockedDiscoveries} from '../engine/game.ts';
import type {State} from '../engine/game.ts';
import CelestialHeader from './CelestialHeader.vue';
import {formatUnits} from './format.ts';
const props=defineProps<{state:State;revision:number;notation:'compact'|'standard'|'scientific';gameVersion:string}>();
const emit=defineEmits<{purchase:[id:Producer|Discovery|Upgrade|'proof'];observe:[]}>();
const tab=ref<'producers'|'upgrades'>('producers');
// Return a fresh snapshot when the revision changes so computed production
// values invalidate even though the controller keeps the same state object.
const s=computed(()=>{void props.revision;return {...props.state};});
const d=computed(()=>derived(s.value));
const fmt=(v:bigint)=>formatUnits(v,props.notation);
const num=(v:number,digits=2)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:digits}).format(v);
const rate=computed(()=>num(d.value.rate,5));
const discoveries=computed(()=>unlockedDiscoveries(s.value));
const producerView=(id:Producer)=>({id,available:unlocked(s.value,id),cost:price(s.value,id),purchase:preview(s.value,id),owned:s.value.owned[id]});
const nextDiscovery=computed(()=>discoveries.value[0]);
const discoveryProgress=computed(()=>{if(!nextDiscovery.value)return 0;const cost=amount(config.discoveries[nextDiscovery.value].cost);return Math.min(100,Number(s.value.balance*100n/cost));});
const prestigeReady=computed(()=>discoveryIds.every(id=>s.value.discoveries.has(id)));
function upgradeName(id:Upgrade){return id in config.amplification?config.amplification[id as keyof typeof config.amplification].name:config.efficiency[id as keyof typeof config.efficiency].name;}
function upgradeCost(id:Upgrade){return id in config.amplification?amount(config.amplification[id as keyof typeof config.amplification].cost):efficiencyPrice(s.value,config.efficiency[id as keyof typeof config.efficiency].producer);}
function canBuy(id:Upgrade){return preview(s.value,id).count>0;}
function nextRate(id:Producer){const current=derived(s.value);if(id==='factor')return current.base*(s.value.owned.factor+1)**current.exponent;if(id==='exponent')return current.base*current.factor**exponentValue(s.value.purchases.exponent+1);return current.rate+config.producers[id].contribution*amplificationMultiplier(s.value,id)*current.multiplier;}
function nextProducerBenefit(id:Producer){return num(nextRate(id)-d.value.rate,7);}
function visibleDiscoveries(){return discoveryIds.filter(id=>s.value.discoveries.has(id)||discoveries.value.includes(id));}
function visibleAmplifications(){return amplificationIds.filter(id=>{const spec=config.amplification[id as keyof typeof config.amplification];return unlocked(s.value,spec.producer)&&(!spec.prerequisite||s.value.amplifications.has(spec.prerequisite as Upgrade));});}
function efficiencyLimit(id:Upgrade){return config.efficiency[id as keyof typeof config.efficiency].limit;}
function efficiencyText(id:Upgrade){const spec=config.efficiency[id as keyof typeof config.efficiency],count=s.value.efficiencies[spec.producer],current=count*spec.discount*100,next=(count+1)*spec.discount*100;return count>=spec.limit?`${count} / ${spec.limit} purchased · cost discount ${current}% · fully upgraded`:`${count} / ${spec.limit} purchased · cost discount ${current}% → ${next}%`;}
function buyPrestige(){if(!window.confirm('Discover Proof? This resets your Expression progress, including Units, producers, discoveries, and upgrades. You will receive 1 Proof.'))return;emit('purchase','proof');}
</script>
<template>
<div class="expression-screen celestial">
 <div class="chapter"><CelestialHeader/><div class="wordmark">INFINITE THEOREM</div><p>EXPRESSION</p></div>
 <section class="resource-panel">
  <div class="resource-total"><span>AVAILABLE UNITS</span><strong>{{fmt(state.balance)}}</strong></div>
  <div class="production-rate"><span>UNITS PER SECOND</span><strong>{{rate}} <small>U/s</small></strong></div>
  <div class="formula-panel"><span>CURRENT PRODUCTION EXPRESSION</span><p>{{expression(state)}}</p><small>Evaluated production · {{rate}} Units/sec</small></div>
 </section>
 <section v-if="nextDiscovery" class="objective discovery"><span>NEXT DISCOVERY</span><h2>{{config.discoveries[nextDiscovery].name}}</h2><p>{{config.discoveries[nextDiscovery].description}}</p><p><strong>Cost · {{fmt(amount(config.discoveries[nextDiscovery].cost))}} Units</strong> · Current balance · {{fmt(state.balance)}}</p><progress max="100" :value="discoveryProgress"></progress><p>{{discoveryProgress.toFixed(1)}}% affordable</p><button :disabled="!preview(state,nextDiscovery).count" @click="emit('purchase',nextDiscovery)">Discover · {{fmt(amount(config.discoveries[nextDiscovery].cost))}} Units</button></section>
 <section v-else-if="prestigeReady&&!state.proofAwarded" class="objective discovery"><span>EXPRESSION PRESTIGE</span><h2>Discover Proof</h2><p>Spend {{fmt(amount(config.prestige.cost))}} Units to reset Expression and discover {{config.prestige.reward}} Proof.</p><p>{{fmt(state.balance)}} / {{fmt(amount(config.prestige.cost))}} Units</p><progress max="100" :value="Math.min(100,Number(state.balance*100n/amount(config.prestige.cost)))"></progress><button :disabled="!preview(state,'proof').count" @click="buyPrestige">Discover Proof · {{fmt(amount(config.prestige.cost))}} Units</button></section>
 <section v-if="state.proofUnlocked" class="card proof"><span>PROOF DISCOVERED</span><h2>{{state.proofs}} Proof</h2><p>Your first Expression prestige is complete.</p></section>
 <button class="clicker" aria-label="Generate one Unit" @click="emit('observe')"><span>+1</span><small>UNIT</small></button>
 <p class="click-hint">Tap or click to generate exactly 1 Unit</p>
 <nav class="tabs" aria-label="Expression sections"><button v-for="name in ['producers','upgrades'] as const" :key="name" :class="{selected:tab===name}" @click="tab=name">{{name}}</button></nav>
 <section v-if="tab==='producers'" class="cards producers">
  <article v-for="id in producerIds" :key="id" v-show="unlocked(state,id)" class="producer card">
   <small>PRODUCER</small><h3>{{config.producers[id].name}}</h3>
   <p v-if="id==='factor'">Factor · {{num(state.owned.factor,0)}}×</p><p v-else-if="id==='exponent'">Effective Exponent · {{num(d.exponent,5)}}</p><p v-else>Owned · {{num(state.owned[id],0)}}</p>
   <p v-if="id==='constant'">Production contribution · {{num(d.contributions.constant)}} Units/sec</p><p v-if="id==='linear'">Production contribution · {{num(d.contributions.linear)}} Units/sec</p><p v-if="id==='quadratic'">Production contribution · {{num(d.contributions.quadratic)}} Units/sec</p>
   <p v-if="id==='factor'">Global multiplier · {{num(d.multiplier,5)}}× · increases all passive production</p><p v-if="id==='exponent'">Next exponent increase · +{{num(exponentStep(state.purchases.exponent),7)}} · current multiplier {{num(d.multiplier,5)}}×</p>
   <p>Next purchase production · {{num(d.rate,5)}} → {{num(nextRate(id),5)}} Units/sec · +{{nextProducerBenefit(id)}}</p>
   <p>Next cost · {{fmt(producerView(id).cost)}} Units</p><button :disabled="!producerView(id).purchase.count" @click="emit('purchase',id)">Buy 1 · {{fmt(producerView(id).cost)}} Units</button>
  </article>
 </section>
 <section v-else class="upgrade-groups">
  <article class="card"><h2>Discoveries</h2><p v-for="id in visibleDiscoveries()" :key="id" class="upgrade-row"><span><strong>{{config.discoveries[id].name}}</strong><small>{{config.discoveries[id].description}}</small></span><button v-if="state.discoveries.has(id)" disabled>Discovered</button><button v-else :disabled="!preview(state,id).count" @click="emit('purchase',id)">Buy · {{fmt(amount(config.discoveries[id].cost))}} Units</button></p></article>
  <article class="card"><h2>Production Amplification</h2><p v-for="id in visibleAmplifications()" :key="id" class="upgrade-row"><span><strong>{{upgradeName(id)}}</strong><small>{{config.amplification[id as keyof typeof config.amplification].producer}} production ×{{config.amplification[id as keyof typeof config.amplification].multiplier}}. Multipliers stack.</small></span><button v-if="state.amplifications.has(id)" disabled>Purchased</button><button v-else :disabled="!canBuy(id)" @click="emit('purchase',id)">Buy · {{fmt(upgradeCost(id))}} Units</button></p></article>
  <article class="card"><h2>Efficiency</h2><p v-for="id in efficiencyIds.filter(id=>unlocked(state,config.efficiency[id as keyof typeof config.efficiency].producer))" :key="id" class="upgrade-row"><span><strong>{{upgradeName(id)}}</strong><small>{{efficiencyText(id)}}</small></span><button v-if="state.efficiencies[config.efficiency[id as keyof typeof config.efficiency].producer]>=efficiencyLimit(id)" disabled>Fully upgraded</button><button v-else :disabled="!canBuy(id)" @click="emit('purchase',id)">Buy · {{fmt(upgradeCost(id))}} Units</button></p></article>
 </section>
 <footer class="version">{{gameVersion}}</footer>
</div></template>
<style scoped>
.expression-screen{max-width:1120px;margin:auto}.chapter{text-align:center;padding:10px 0 18px}.wordmark{font:500 clamp(1.65rem,4vw,2.55rem)/1.1 Georgia,serif;letter-spacing:.16em;color:var(--primary)}.chapter>p,.resource-panel span,.objective>span{font-size:.68rem;letter-spacing:.18em;color:var(--muted)}.resource-panel{display:grid;grid-template-columns:1fr 1fr;gap:1rem;background:linear-gradient(145deg,#1d233b,#20243a);border:1px solid var(--border);padding:clamp(18px,3vw,30px)}.resource-total,.production-rate{text-align:center}.resource-total strong,.production-rate strong{display:block;font-size:clamp(2rem,6vw,3.4rem);overflow-wrap:anywhere;font-variant-numeric:tabular-nums}.resource-total strong{color:var(--accent)}.production-rate strong{color:var(--mint)}.production-rate small{font-size:.75rem}.formula-panel{grid-column:1/-1;text-align:center;border-top:1px solid var(--border);padding-top:12px}.formula-panel p{font:clamp(1.2rem,4vw,2rem) Georgia,serif;color:var(--primary);overflow-wrap:anywhere}.objective,.card{padding:16px;background:var(--panel);border:1px solid var(--border);margin:14px 0}.objective h2,.card h3{margin:.35rem 0;color:var(--primary);font-family:Georgia,serif}.objective progress{width:100%;height:12px;accent-color:#9fceb0}.clicker{display:flex;flex-direction:column;align-items:center;justify-content:center;width:clamp(130px,25vw,180px);height:clamp(130px,25vw,180px);margin:24px auto 4px;border-radius:50%;border:2px solid #b8a8e5;background:radial-gradient(circle at 35% 30%,#51476d,#27243d 68%);box-shadow:0 0 36px #a99ad933,inset 0 0 20px #ddd3ff1c;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}.clicker:active{transform:scale(.96);background:#51476d}.clicker span{font:2.4rem Georgia,serif;color:var(--primary)}.clicker small{letter-spacing:.2em;color:var(--muted)}.click-hint{text-align:center;color:var(--muted);font-size:.88rem}.tabs{display:flex;gap:8px;margin:16px 0;border-bottom:1px solid var(--border)}.tabs button{text-transform:capitalize}.tabs button.selected{color:var(--primary);border-bottom:2px solid var(--accent)}.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.producer{margin:0}.producer button,.upgrade-row button,.objective button{min-height:42px}.upgrade-groups{display:grid;grid-template-columns:1fr;gap:12px}.upgrade-groups .card{margin:0}.upgrade-row{display:flex;justify-content:space-between;align-items:center;gap:14px;border-top:1px solid var(--border);padding:.75rem 0}.upgrade-row span{display:grid}.upgrade-row small{color:var(--muted)}.version{text-align:right;color:var(--muted);font-size:.75rem;letter-spacing:.05em;margin-top:18px}.proof{border-color:var(--gold)}@media(max-width:700px){.chapter{padding:0 0 12px}.wordmark{font-size:1.35rem}.resource-panel{padding:16px 12px}.resource-total strong,.production-rate strong{font-size:clamp(1.5rem,8vw,2.3rem)}.cards{grid-template-columns:1fr}.upgrade-row{align-items:flex-start;flex-direction:column}.upgrade-row button{width:100%}}
</style>
