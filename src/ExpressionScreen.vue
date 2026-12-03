<script setup lang="ts">
import {computed,nextTick,onBeforeUnmount,onMounted,ref,watch} from 'vue';
import {amplificationIds,config,discoveryIds,doublingIds,efficiencyIds,producerIds} from '../engine/content.ts';
import type {Discovery,Producer,Upgrade} from '../engine/content.ts';
import {amplificationMultiplier,amount,derived,prestigeReward,expressionParts,exponentValue,preview,price,unlocked,unlockedDiscoveries} from '../engine/game.ts';
import {UNIT} from '../engine/game.ts';
import type {State} from '../engine/game.ts';
import {formatUnits} from './format.ts';
import PurchaseButton from './PurchaseButton.vue';
import {layerClass} from './layers.ts';
const props=defineProps<{state:State;revision:number;notation:'compact'|'standard'|'scientific';gameVersion:string;buyMaxUnlocked?:boolean}>();
const emit=defineEmits<{purchase:[id:Producer|Discovery|Upgrade|'proof'];observe:[];buymax:[]}>();
const tab=ref<'producers'|'upgrades'>('producers');
const formulaPanel=ref<HTMLElement|null>(null);
const formulaText=ref<HTMLElement|null>(null);
// Return a fresh snapshot when the revision changes so computed production
// values invalidate even though the controller keeps the same state object.
const s=computed(()=>{void props.revision;return {...props.state};});
const d=computed(()=>derived(s.value));
const symbolic=computed(()=>expressionParts(s.value));
const fmt=(v:bigint)=>formatUnits(v,props.notation);
const fmtBalance=(v:bigint)=>fmt(v/UNIT*UNIT);
const num=(v:number,digits=2)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:digits}).format(v);
// Keep gameplay calculations at full precision; round only the headline rate.
const rate=computed(()=>num(d.value.rate,2));
const discoveries=computed(()=>unlockedDiscoveries(s.value));
const producerView=(id:Producer)=>({id,available:unlocked(s.value,id),cost:price(s.value,id),purchase:preview(s.value,id),owned:s.value.owned[id]});
const producerPurchases=(id:Producer)=>id==='factor'||id==='exponent'?s.value.purchases[id]:s.value.owned[id];
const nextDiscovery=computed(()=>discoveries.value[0]);
const discoveryProgress=computed(()=>{if(!nextDiscovery.value)return 0;const cost=amount(config.discoveries[nextDiscovery.value].cost);return Math.min(100,Number(s.value.balance*100n/cost));});
const prestigeReady=computed(()=>discoveryIds.every(id=>s.value.discoveries.has(id)));
function upgradeName(id:Upgrade){if(id in config.amplification)return config.amplification[id as keyof typeof config.amplification].name;if(id in config.doubling)return config.doubling[id as keyof typeof config.doubling].name;return config.efficiency[id as keyof typeof config.efficiency].name;}
function canBuy(id:Upgrade){return preview(s.value,id).count>0;}
function upgradeState(id:Upgrade){return canBuy(id)?'affordable':'unaffordable';}
function amplificationText(id:typeof amplificationIds[number]){const count=s.value.amplifications[id],spec=config.amplification[id];return `${count?'✓ Purchased · ':''}Level ${count} · Current ×${num(spec.multiplier**count,2)} · Next ×${num(spec.multiplier**(count+1),2)}`;}
function efficiencyEffect(id:Upgrade){const spec=config.efficiency[id as keyof typeof config.efficiency],count=s.value.efficiencies[spec.producer],current=(1-(1-spec.discount)**count)*100,next=(1-(1-spec.discount)**Math.min(count+1,spec.limit))*100;if(spec.limit===1)return count?`Purchased · Active: ${num(spec.discount*100,0)}% lower producer costs`:`One-time purchase · ${num(spec.discount*100,0)}% lower producer costs`;if(count>=spec.limit)return `Max level · ${num(current,1)}% lower producer costs`;return `${count} / ${spec.limit} purchased · cost discount ${num(current,1)}% → ${num(next,1)}%`;}
function nextRate(id:Producer){const current=derived(s.value);if(id==='factor')return current.base*(s.value.owned.factor+1)**current.exponent;if(id==='exponent')return current.base*current.factor**exponentValue(s.value.purchases.exponent+1);return current.rate+config.producers[id].contribution*amplificationMultiplier(s.value,id)*current.multiplier;}
function nextProducerBenefit(id:Producer){return num(nextRate(id)-d.value.rate,2);}
function perProducerRate(id:'constant'|'linear'|'quadratic'){return config.producers[id].contribution*amplificationMultiplier(s.value,id)*d.value.multiplier;}
function totalProducerRate(id:'constant'|'linear'|'quadratic'){return d.value.contributions[id]*d.value.multiplier;}
function producerMultiplier(id:Producer){const raw=id==='factor'?d.value.factor**d.value.exponent:amplificationMultiplier(s.value,id)*d.value.multiplier;return Number.isFinite(raw)?Math.min(1e300,Math.max(0,raw)):1e300;}
function factorSingleRate(){return nextRate('factor')-d.value.rate;}
function factorTotalRate(){return d.value.rate-d.value.base;}
function exponentSingleRate(){const current=derived(s.value);return current.base*current.factor**exponentValue(s.value.purchases.exponent+1)-current.rate;}
function exponentTotalRate(){return d.value.rate-d.value.base*d.value.factor;}
function visibleDiscoveries(){return discoveryIds.filter(id=>s.value.discoveries.has(id)||discoveries.value.includes(id));}
function visibleAmplifications(){return amplificationIds.filter(id=>{const spec=config.amplification[id];return unlocked(s.value,spec.producer)&&(!spec.prerequisite||s.value.amplifications[spec.prerequisite]>0);});}
function visibleDoublings(){return config.legacyUpgrades?doublingIds.filter(id=>unlocked(s.value,config.doubling[id].producer)):[];}
function efficiencyLimit(id:Upgrade){return config.efficiency[id as keyof typeof config.efficiency].limit;}
function efficiencyPriceText(id:Upgrade){const spec=config.efficiency[id as keyof typeof config.efficiency],count=s.value.efficiencies[spec.producer];if(count>=spec.limit)return '';return ` · ${spec.limit===1?'Price':'Next cost'} ${fmt(preview(s.value,id).cost)} Units`;}
const shortcuts:Record<string,Producer>={Digit1:'constant',Numpad1:'constant',Digit2:'linear',Numpad2:'linear',Digit3:'quadratic',Numpad3:'quadratic',Digit4:'factor',Numpad4:'factor',Digit5:'exponent',Numpad5:'exponent'};
function onGameplayKeydown(event:KeyboardEvent){if(tab.value!=='producers'||event.ctrlKey||event.altKey||event.metaKey||event.shiftKey)return;const target=event.target instanceof Element?event.target:null;if(target?.closest('input,textarea,select,[contenteditable="true"],[role="dialog"],dialog,[aria-modal="true"]'))return;if(event.code==='KeyM'&&props.buyMaxUnlocked){event.preventDefault();emit('buymax');return;}if(event.code==='Space'||event.key===' '){if(event.repeat||target?.closest('button,a,[role="button"]'))return;event.preventDefault();emit('observe');return;}const producer=shortcuts[event.code];if(!producer||!unlocked(s.value,producer)||!preview(s.value,producer).count)return;emit('purchase',producer);}
function fitFormula(){const panel=formulaPanel.value,text=formulaText.value;if(!panel||!text)return;text.style.fontSize='';const available=Math.max(0,panel.clientWidth-12);text.style.whiteSpace='nowrap';text.style.overflowWrap='normal';const natural=text.scrollWidth;text.style.whiteSpace='';text.style.overflowWrap='';if(natural>available&&available>0){const current=Number.parseFloat(getComputedStyle(text).fontSize);text.style.fontSize=`${Math.max(12,current*(available/natural)*.96)}px`;}}
onMounted(()=>{window.addEventListener('keydown',onGameplayKeydown);window.addEventListener('resize',fitFormula);void nextTick(fitFormula);});
watch(()=>props.revision,()=>void nextTick(fitFormula));
onBeforeUnmount(()=>{window.removeEventListener('keydown',onGameplayKeydown);window.removeEventListener('resize',fitFormula);});
function buyPrestige(){if(!window.confirm('Prestige for '+prestigeReward(props.state)+' Proof(s)? This resets Expression progress, including Units, producers, discoveries, and upgrades.'))return;emit('purchase','proof');}
</script>
<template>
<div class="expression-screen celestial layer-expression">
 <div class="chapter"><p>EXPRESSION</p></div>
 <section class="resource-panel">
  <div class="resource-total"><span>AVAILABLE UNITS</span><strong>{{fmtBalance(state.balance)}}</strong></div>
  <div class="production-rate"><span>UNITS PER SECOND</span><strong>{{rate}} <small>U/s</small></strong></div>
 <div ref="formulaPanel" class="formula-panel"><span>CURRENT EXPRESSION</span><p ref="formulaText" class="symbolic-expression"><strong>U = </strong><template v-if="symbolic.factor!==null"><span>{{num(symbolic.factor,0)}}</span><sup v-if="symbolic.exponent!==null">{{num(symbolic.exponent,5)}}</sup><span>(</span></template><template v-if="symbolic.terms.length"><template v-for="(term,index) in symbolic.terms" :key="term.degree"><span v-if="index"> + </span><span v-if="term.degree===0||term.coefficient!==1">{{num(term.coefficient)}}</span><span v-if="term.degree===1">x</span><span v-else-if="term.degree===2">x<sup>2</sup></span></template></template><span v-else>0</span><span v-if="symbolic.factor!==null">)</span></p></div>
 </section>
 <div class="generation-controls"><button class="clicker" aria-label="Generate one Unit" @click="emit('observe')"><span>+1</span><small>UNIT</small></button><button v-if="buyMaxUnlocked" class="buy-button buy-max purchase-control layer-expression purchase-control--affordable" @click="emit('buymax')">Buy Max · M</button></div>
 <p class="click-hint">Tap Space or click to generate 1 Unit</p>
 <nav class="tabs" aria-label="Expression sections"><button v-for="name in ['producers','upgrades'] as const" :key="name" :class="{selected:tab===name}" @click="tab=name">{{name}}</button></nav>
 <section v-if="tab==='producers'" class="cards producers">
  <article v-for="id in producerIds" :key="id" v-show="unlocked(state,id)" class="producer card purchase-card" :class="[layerClass('expression'),{'purchase-card--purchased':producerPurchases(id)>0,'purchase-card--affordable':!producerPurchases(id)&&producerView(id).purchase.count>0}]">
   <small>PRODUCER</small><h3>{{config.producers[id].name}}</h3>
   <p v-if="id==='factor'">Owned · {{num(state.owned.factor-1,0)}} · Factor {{num(state.owned.factor,0)}}×</p><p v-else-if="id==='exponent'">Owned · {{num(state.purchases.exponent,0)}} · Effective Exponent {{num(d.exponent,5)}}</p><p v-else>Owned · {{num(state.owned[id],0)}}</p>
   <p v-if="id==='factor'">Factor effect · ×{{num(producerMultiplier(id),2)}} to base production</p><p v-else-if="id==='exponent'">Power applied to Factor · ^{{num(d.exponent,5)}}</p><p v-else>Production multiplier · ×{{num(producerMultiplier(id),2)}}</p>
   <template v-if="id==='constant'||id==='linear'||id==='quadratic'"><p>Single production rate · {{num(perProducerRate(id),2)}} Units/sec</p><p>Total from owned · {{num(totalProducerRate(id),2)}} Units/sec</p></template>
   <template v-else-if="id==='factor'"><p>Single production rate · +{{num(factorSingleRate(),2)}} Units/sec</p><p>Total from owned · +{{num(factorTotalRate(),2)}} Units/sec</p></template>
   <template v-else><p>Single production rate · +{{num(exponentSingleRate(),2)}} Units/sec</p><p>Total from owned · +{{num(exponentTotalRate(),2)}} Units/sec</p></template>
   <PurchaseButton :state="producerView(id).purchase.count?'affordable':'unaffordable'" layer="expression" :disabled="!producerView(id).available" @click="emit('purchase',id)">Buy 1 · {{fmt(producerView(id).cost)}} Units <kbd class="shortcut-hint">{{producerIds.indexOf(id)+1}}</kbd></PurchaseButton>
  </article>
 </section>
 <section v-else class="upgrade-groups">
  <article class="card"><h2>Discoveries</h2><p v-for="id in visibleDiscoveries()" :key="id" class="upgrade-row purchase-card" :class="[layerClass('expression'),{'purchase-card--purchased':state.discoveries.has(id),'purchase-card--affordable':!state.discoveries.has(id)&&preview(state,id).count>0}]"><span><strong>{{config.discoveries[id].name}}</strong><small>{{config.discoveries[id].description}}</small></span><PurchaseButton v-if="state.discoveries.has(id)" state="purchased" layer="expression">✓ Purchased</PurchaseButton><PurchaseButton v-else :state="preview(state,id).count?'affordable':'unaffordable'" layer="expression" @click="emit('purchase',id)">Discover · {{fmt(preview(state,id).cost)}} Units</PurchaseButton></p></article>
  <article class="card"><h2>Production Amplification</h2><p v-for="id in visibleAmplifications()" :key="id" class="upgrade-row purchase-card" :class="[layerClass('expression'),{'purchase-card--purchased':state.amplifications[id]>0,'purchase-card--affordable':state.amplifications[id]===0&&canBuy(id)}]"><span><strong>{{upgradeName(id)}}</strong><small>{{config.amplification[id].producer}} · {{amplificationText(id)}} · Next cost {{fmt(preview(state,id).cost)}} Units</small></span><PurchaseButton :state="upgradeState(id)" layer="expression" @click="emit('purchase',id)">Buy · {{fmt(preview(state,id).cost)}} Units</PurchaseButton></p>
   <p v-for="id in visibleDoublings()" :key="id" class="upgrade-row purchase-card" :class="[layerClass('expression'),{'purchase-card--purchased':state.doublings.has(id)}]"><span><strong>{{config.doubling[id].name}}</strong><small>{{config.doubling[id].producer}} production ×{{config.doubling[id].multiplier}}</small></span><PurchaseButton v-if="state.doublings.has(id)" state="purchased" layer="expression">✓ Purchased</PurchaseButton><PurchaseButton v-else :state="upgradeState(id)" layer="expression" @click="emit('purchase',id)">Buy · {{fmt(preview(state,id).cost)}} Units</PurchaseButton></p>
  </article>
  <article class="card"><h2>Efficiency</h2><p v-for="id in efficiencyIds.filter(id=>unlocked(state,config.efficiency[id].producer))" :key="id" class="upgrade-row purchase-card" :class="[layerClass('expression'),{'purchase-card--purchased':state.efficiencies[config.efficiency[id].producer]>0,'purchase-card--affordable':state.efficiencies[config.efficiency[id].producer]===0&&canBuy(id)}]"><span><strong>{{upgradeName(id)}}</strong><small>{{efficiencyEffect(id)}}{{efficiencyPriceText(id)}}</small></span><PurchaseButton v-if="state.efficiencies[config.efficiency[id].producer]>=efficiencyLimit(id)" state="purchased" layer="expression">✓ {{efficiencyLimit(id)===1?'Purchased':'Max level'}}</PurchaseButton><PurchaseButton v-else :state="upgradeState(id)" layer="expression" @click="emit('purchase',id)">{{efficiencyLimit(id)===1?'Buy once · ': 'Buy · '}}{{fmt(preview(state,id).cost)}} Units</PurchaseButton></p></article>
 </section>
 <section v-if="nextDiscovery" class="objective discovery" :class="[layerClass('expression'),{'purchase-card--affordable':preview(state,nextDiscovery).count>0}]"><span>NEXT DISCOVERY</span><h2>{{config.discoveries[nextDiscovery].name}}</h2><p>{{config.discoveries[nextDiscovery].description}}</p><p><strong>Cost · {{fmt(preview(state,nextDiscovery).cost)}} Units</strong> · Current balance · {{fmtBalance(state.balance)}}</p><progress max="100" :value="discoveryProgress"></progress><p>{{discoveryProgress.toFixed(1)}}% affordable</p><PurchaseButton :state="preview(state,nextDiscovery).count?'affordable':'unaffordable'" layer="expression" @click="emit('purchase',nextDiscovery)">Discover · {{fmt(preview(state,nextDiscovery).cost)}} Units</PurchaseButton></section>
 <section v-else-if="prestigeReady" class="objective discovery" :class="layerClass('proof')"><span>EXPRESSION PRESTIGE</span><h2>{{state.proof.prestiges===0?'Discover Proof':'Prestige for Proofs'}}</h2><p>Reset Expression at {{fmt(amount(config.prestige.cost))}} Units · Current reward {{prestigeReward(state)}} Proof{{prestigeReward(state)===1?'':'s'}}.</p><p>{{fmtBalance(state.balance)}} / {{fmt(amount(config.prestige.cost))}} Units</p><progress max="100" :value="Math.min(100,Number(state.balance*100n/amount(config.prestige.cost)))"></progress><PurchaseButton :state="preview(state,'proof').count?'affordable':'unaffordable'" layer="proof" @click="buyPrestige">Discover Proof · {{fmt(amount(config.prestige.cost))}} Units</PurchaseButton></section>
 <footer class="version">{{gameVersion}}</footer>
</div></template>
<style scoped>
.expression-screen{max-width:1000px;margin:auto}
.chapter{text-align:center;padding:0 0 8px}
.chapter>p,.resource-panel>div>span,.objective>span{font-size:.68rem;letter-spacing:.18em;color:var(--muted)}
.resource-panel>div>span{font-size:.78rem;letter-spacing:.12em}
.chapter>p{margin:.2rem 0}
.chapter>p{color:var(--layer-accent)}
.resource-panel{display:grid;grid-template-columns:1fr 1fr;gap:.5rem .8rem;background:linear-gradient(145deg,#1d233b,#20243a);border:1px solid var(--border);padding:12px 16px}
.resource-total,.production-rate{text-align:center}
.resource-total strong,.production-rate strong{display:block;font-size:clamp(1.5rem,4vw,2.35rem);overflow-wrap:anywhere;font-variant-numeric:tabular-nums;line-height:1.2}
.resource-total strong{color:var(--currency-units)}
.production-rate strong{color:var(--mint)}
.production-rate small{font-size:.75rem}
.formula-panel{grid-column:1/-1;min-width:0;width:100%;text-align:center;border-top:1px solid var(--border);padding-top:7px}
.formula-panel p{max-width:100%;font-family:inherit;font-size:clamp(1.5rem,4.5vw,2.4rem);font-weight:500;color:var(--primary);white-space:normal;overflow-wrap:anywhere;overflow:visible;margin:.25rem 0;line-height:1.35}
.formula-panel .symbolic-expression{color:var(--layer-accent)}
.symbolic-expression strong{font-weight:500}
.symbolic-expression sup{font-size:.68em;vertical-align:super;line-height:0}
.formula-panel>small{font-size:.82rem;color:var(--muted)}
.objective,.card{padding:12px;background:var(--panel);border:1px solid var(--border);margin:8px 0}
.objective h2,.card h3{margin:.25rem 0;color:var(--primary);font-family:Georgia,serif}
.objective p{margin:.35rem 0}
.objective progress{width:100%;height:10px;accent-color:var(--color-expression)}
.generation-controls{display:flex;align-items:center;justify-content:center;gap:12px;margin:12px auto 0}
.clicker{display:flex;flex-direction:column;align-items:center;justify-content:center;width:clamp(96px,14vw,116px);height:clamp(96px,14vw,116px);margin:0;border-radius:50%;border:2px solid var(--color-expression);background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--color-expression) 35%,var(--panel)),var(--surface) 72%);box-shadow:0 0 28px color-mix(in srgb,var(--color-expression) 30%,transparent),inset 0 0 20px color-mix(in srgb,var(--color-expression) 18%,transparent);touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.clicker:active{transform:none;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--color-expression) 35%,var(--panel)),var(--surface) 72%)}
.clicker span{font:2.2rem Georgia,serif;color:var(--primary)}
.clicker small{letter-spacing:.2em;color:var(--muted)}
.click-hint{text-align:center;color:var(--muted);font-size:.95rem;margin:3px 0 8px}
.tabs{display:flex;gap:6px;margin:8px 0;border-bottom:1px solid var(--border)}
.tabs button{text-transform:capitalize;padding:.45rem .75rem;min-height:38px}
.tabs button.selected{color:var(--primary);border-bottom:2px solid var(--accent)}
.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:stretch}
.producer{display:flex;flex-direction:column;margin:0}
.producer .buy-button{align-self:flex-start;margin-top:auto}
.buy-button.purchase-control--affordable:not(:disabled){background:var(--layer-accent,var(--color-expression));border-color:var(--layer-accent,var(--color-expression));color:var(--purchase-text);box-shadow:0 4px 16px color-mix(in srgb,var(--layer-accent,var(--color-expression)) 34%,transparent)}
.buy-button.purchase-control--affordable:not(:disabled):hover{background:color-mix(in srgb,var(--layer-accent,var(--color-expression)) 86%,white);border-color:var(--layer-accent,var(--color-expression));color:var(--purchase-text)}
.purchased-cell{background:color-mix(in srgb,var(--layer-accent,var(--color-expression)) 25%,var(--panel));border-color:var(--layer-accent,var(--color-expression));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--layer-accent,var(--color-expression)) 22%,transparent)}
.upgrade-row.purchased-cell{padding-inline:.55rem;border-radius:3px}
.producer p{margin:.3rem 0}
.producer button,.upgrade-row button,.objective button{min-height:38px;padding:.45rem .7rem}
.shortcut-hint{display:inline-block;margin-left:.25rem;padding:.02rem .28rem;border:1px solid currentColor;border-radius:3px;font-family:inherit;font-size:.7em;font-weight:600;line-height:1.35;opacity:.72}
.clicker .shortcut-hint{margin-top:.2rem;color:var(--muted);font-size:.65rem;line-height:1.2}
.upgrade-groups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.upgrade-groups .card{margin:0}
.upgrade-groups .card:last-child:nth-child(odd){grid-column:1/-1}
.upgrade-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:stretch;gap:10px;border-top:1px solid var(--border);padding:.45rem 0;margin:.35rem 0}
.upgrade-row.purchase-card{padding:.65rem .75rem;border-radius:var(--radius-control)}
.upgrade-row span{display:grid;gap:2px}
.upgrade-row button{align-self:end}
.upgrade-row small{color:var(--muted);line-height:1.35}
.version{text-align:right;color:var(--muted);font-size:.72rem;letter-spacing:.05em;margin-top:10px}
.proof{border-color:var(--gold)}
@media(hover:none) and (pointer:coarse){.shortcut-hint{display:none}}
@media(max-width:700px){
 .chapter{padding:0 0 6px}
 .resource-panel{padding:10px 9px;gap:.4rem}
 .resource-total strong,.production-rate strong{font-size:clamp(1.3rem,6vw,1.9rem)}
 .cards,.upgrade-groups{grid-template-columns:1fr}
 .upgrade-groups .card:last-child:nth-child(odd){grid-column:auto}
 .upgrade-row{grid-template-columns:minmax(0,1fr);gap:7px}
 .upgrade-row button{width:100%}
}
</style>
