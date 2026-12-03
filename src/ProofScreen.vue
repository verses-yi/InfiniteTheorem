<script setup lang="ts">
import {computed,ref} from 'vue';
import {derived,units} from '../engine/game.ts';
import {producerIds,type Producer} from '../engine/content.ts';
import {PROOF_CONFIG} from '../engine/proof-config.ts';
import {layerClass} from './layers.ts';
import PurchaseButton from './PurchaseButton.vue';
import {abandonChallenge,buyAutomation,buyConfigurationMastery,buyIdentity,buyKnowledge,buyMaxUpgrade,buyProofUpgrade,buySystemUpgrade,canBuyAutomation,canBuyIdentity,canBuyKnowledge,canBuyProofUpgrade,canBuySystemUpgrade,canCompleteChallenge,canDiscoverTheorem,canPrestigeAlgebra,canStartChallenge,challengeRequirements,challengeSpecs,completeChallenge,configurationExamples,configurationMasteryCost,configurationNames,deductionSpecs,discoverTheorem,insightGenerationRate,inductionRate,knowledgeCost,knowledgeUpgradeLevel,optimizationEffectiveOutput,optimizationEfficiency,optimizationMaximumOutput,previewBuyMaxUpgrade,proofRewardExponent,proofRewardMultiplier,proofUpgradeRequirements,proofUpgrades,setAllocation,setConfiguration,startChallenge,systemUpgradeCost,systemUpgrades,toggleAutomation,weightedOptimalAllocation,weightedProduct,maximumProduct,earnAlgebra} from '../engine/proof.ts';

const props=defineProps<{state:any;revision:number;gameVersion:string}>();
const emit=defineEmits<{update:[]}>();
const tab=ref('upgrades');
const s=computed(()=>props.state);
const d=computed(()=>derived(s.value));
const p=computed(()=>s.value.proof);
const tabs=computed(()=>[
 {id:'upgrades',name:'Proof Upgrades',show:true},
 {id:'automation',name:'Automation',show:p.value.automationUnlocked},
 {id:'optimization',name:'Optimization',show:p.value.upgrades.includes('optimization')},
 {id:'induction',name:'Induction',show:p.value.upgrades.includes('induction')},
 {id:'equivalence',name:'Equivalence',show:p.value.upgrades.includes('equivalence')},
 {id:'deduction',name:'Deduction',show:p.value.upgrades.includes('deduction')},
 {id:'challenges',name:'Challenges',show:p.value.upgrades.includes('optimization')},
].filter(x=>x.show));
const visibleChallenges=computed(()=>{const complete=p.value.challenges;const max=complete.length?Math.min(6,Math.max(...complete)+1):1;return challengeSpecs.slice(0,max);});
const visibleUpgrades=computed(()=>proofUpgrades.filter(u=>!u.challenge||p.value.challenges.includes(u.challenge)));
const optimizationUpgrades=computed(()=>systemUpgrades.filter(u=>['capacity','strengthA','strengthB','mastery','weighted','m','n','optimizationProof','automaticAllocation','constraintReinforcement'].includes(u.id)));
const theoremRows=computed(()=>deductionSpecs.filter(t=>!['synthesis-one','synthesis-two','unification'].includes(t.id)||p.value.challenges.includes(4)||p.value.deduction.discoveries.includes(t.id)));
const insightUnlockRows=computed(()=>systemUpgrades.filter(u=>['advancedReasoning','unifiedReasoning'].includes(u.id)));
const insightUpgradeRows=[{id:'logical',name:'Logical Strength',description:'×2 Insight generation.'},{id:'theorem',name:'Theorem Mastery',description:'Strengthen theorem effects by 1.25 per level.'},{id:'knowledge',name:'Knowledge Reinforcement',description:'×2 Knowledge generation per level.'},{id:'proof',name:'Proof Reinforcement',description:'×2 Proof rewards per level.'},{id:'optimization',name:'Optimization Reinforcement',description:'×2 effective Optimization output per level.'},{id:'induction',name:'Induction Reinforcement',description:'Increase effective Induction depth.'},{id:'equivalence',name:'Equivalence Reinforcement',description:'Strengthen configuration mastery.'}];
const optimizationBulkPreviews=computed(()=>Object.fromEntries(optimizationUpgrades.value.filter(u=>['capacity','strengthA','strengthB','mastery','m','n','optimizationProof','constraintReinforcement'].includes(u.id)).map(u=>[u.id,previewBuyMaxUpgrade(s.value,u.id,'optimization')])));
const insightBulkPreviews=computed(()=>Object.fromEntries(insightUpgradeRows.map(row=>[row.id,previewBuyMaxUpgrade(s.value,row.id,'insight')])));
const inductionRows=[{id:'base',name:'Base Case Strength',description:'Double base case strength.'},{id:'growth',name:'Inductive Growth',description:'Add 0.25 to inductive growth.'},{id:'depth',name:'Inductive Extension',description:'Increase Induction depth by 1.'},{id:'amplification',name:'Knowledge Amplification',description:'Double Knowledge generation.'},{id:'recursive',name:'Recursive Reinforcement',description:'Strengthen Knowledge generation using Optimization.'},{id:'proofConnection',name:'Proof Connection',description:'Strengthen Proof rewards using unspent Knowledge.'},{id:'strongInduction',name:'Strong Induction',description:'Unlock the second-order recurrence.'},{id:'extendedDepth',name:'Extended Depth',description:'Raise the depth softcap from 20 to 40.'},{id:'inductiveMastery',name:'Inductive Mastery',description:'Strengthen effective depth.'},{id:'automaticExtension',name:'Automatic Extension',description:'Automatically purchase one depth level each second when affordable.'}];
const optimizationRate=computed(()=>inductionRate(s.value));
const insightRate=computed(()=>insightGenerationRate(s.value));
const unitRate=computed(()=>d.value.rate);
const currentOptimization=computed(()=>p.value.discoveries.includes('weighted')?weightedProduct(s.value):maximumProduct(s.value));
const outputPerSecond=computed(()=>Number.isFinite(unitRate.value)?fmt(unitRate.value):'1e300');
const currentConfiguration=computed(()=>configurationNames[p.value.equivalence.active]??'Expanded Form');

function fmt(n:number){if(!Number.isFinite(n))return '1e300';if(n===0)return '0';if(Math.abs(n)>=1e6||Math.abs(n)<.01)return n.toExponential(2).replace('e+','e');return n.toLocaleString('en-US',{maximumFractionDigits:2});}
function transact(fn:()=>boolean){if(fn())emit('update');}
function setAllocationFrom(event:Event,weighted=false){const el=event.target as HTMLInputElement;const n=Number(el.value);transact(()=>setAllocation(s.value,n,weighted));}
function buyChallenge(id:number){transact(()=>startChallenge(s.value,id));}
function finishChallenge(){transact(()=>completeChallenge(s.value));}
function prestige(){if(canPrestigeAlgebra(s.value))transact(()=>earnAlgebra(s.value));}
function visibleRequirement(u:any){return proofUpgradeRequirements(s.value,u);}
function subsystemLevel(id:string){return ['base','growth','depth'].includes(id)?knowledgeUpgradeLevel(s.value,id):s.value.proof.knowledgeUpgrades[id]??0;}
function remainingAlgebraRequirements(){return [`Spendable Proofs: ${fmt(s.value.proofs)} / ${fmt(PROOF_CONFIG.algebra.proofs)}`,`Insight: ${fmt(p.value.insight)} / ${fmt(PROOF_CONFIG.algebra.insight)}`];}
function selectedSystemPurchase(id:string){return transact(()=>buySystemUpgrade(s.value,id));}
function isBulkOptimization(id:string){return ['capacity','strengthA','strengthB','mastery','m','n','optimizationProof','constraintReinforcement'].includes(id);}
function buyMaxRow(id:string,kind:'optimization'|'insight'){return transact(()=>buyMaxUpgrade(s.value,id,kind).count>0);}
function canSetConfiguration(id:string){const requirements:Record<string,string[]>={expanded:[],grouped:['commutative','associative'],factored:['distributive'],power:['product-powers','power-power'],square:['binomial-square','completing-square'],difference:['difference-squares']};return (requirements[id]??[]).every(key=>p.value.equivalence.identities.includes(key));}
function automationCost(id:string){return ({constant:25,linear:100,quadratic:250,factor:1000,exponent:2500} as Record<string,number>)[id]??0;}
function theoremRequirementsText(t:any){return t.requires.map((id:string)=>deductionSpecs.find(x=>x.id===id)?.name??(id==='square-of-binomial'?'Square of a Binomial identity':id==='distributive'?'Distributive Property identity':id==='induction-unlocked'?'Induction discovered':id)).join(' · ');}
</script>

<template>
<section class="proof-screen layer-proof">
 <template v-if="p.algebra>0">
  <section class="card discovery layer-algebra"><span>ALGEBRA LAYER</span><h1>Algebra Established</h1><p>Your first Algebra proof has been established.</p><p class="currency currency-algebra">Algebra currency · {{p.algebra}}</p><p>The complete Algebra progression will be developed as its own layer.</p></section>
 </template>
 <template v-else>
  <header class="proof-header card">
   <div><span class="eyebrow">PROOF LAYER</span><h1>Mathematical Proof</h1><p>Build mathematical systems, strengthen production, and establish the route to Algebra.</p></div>
   <div class="proof-currencies"><span class="currency currency-proof">{{fmt(s.proofs)}} <small>Proofs</small></span><span v-if="p.upgrades.includes('induction')" class="currency currency-knowledge">{{fmt(p.knowledge)}} <small>Knowledge · {{fmt(optimizationRate)}}/s</small></span><span v-if="p.deduction.discoveries.length" class="currency currency-insight">{{fmt(p.insight)}} <small>Insight · {{fmt(insightRate)}}/s</small></span></div>
  </header>
  <section class="proof-summary card"><div><span>Expression production</span><strong>{{outputPerSecond}} Units/s</strong></div><div><span>Proof reward exponent</span><strong>{{proofRewardExponent(s).toFixed(1)}} · ×{{fmt(proofRewardMultiplier(s))}}</strong></div><div><span>Current system</span><strong>{{tabs.find(x=>x.id===tab)?.name??'Proof Upgrades'}}</strong></div></section>
  <nav class="proof-tabs" aria-label="Proof systems"><button v-for="item in tabs" :key="item.id" :class="{selected:tab===item.id}" @click="tab=item.id">{{item.name}}</button></nav>

  <section v-if="tab==='upgrades'" class="proof-grid">
   <article class="card discovery" :class="layerClass('proof')"><h2>Proof Upgrades</h2><p>Sixteen permanent upgrades shape production and unlock the mathematical systems. The first two are a choice of purchase order; both are needed to advance.</p></article>
   <article v-for="(u,index) in visibleUpgrades" :key="u.id" class="card purchase-card" :class="[layerClass('proof'),{'purchase-card--purchased':p.upgrades.includes(u.id),'purchase-card--affordable':!p.upgrades.includes(u.id)&&canBuyProofUpgrade(s,u)}]">
    <div class="purchase-copy"><h3><span class="upgrade-index">{{String(proofUpgrades.findIndex(x=>x.id===u.id)+1).padStart(2,'0')}}</span> {{u.name}}</h3><p>{{u.description}}</p><p v-if="visibleRequirement(u).length" class="requirement">Requires: {{visibleRequirement(u).join(' · ')}}</p></div>
    <PurchaseButton v-if="p.upgrades.includes(u.id)" state="purchased" layer="proof">✓ Purchased</PurchaseButton>
    <PurchaseButton v-else :state="visibleRequirement(u).length?'locked':canBuyProofUpgrade(s,u)?'affordable':'unaffordable'" layer="proof" @click="transact(()=>buyProofUpgrade(s,u.id))">{{visibleRequirement(u).length?'🔒 Locked · ':''}}Buy · {{fmt(u.cost)}} P</PurchaseButton>
   </article>
   <article v-if="!p.upgrades.includes('automation')" class="card discovery"><h3>Automation unlock</h3><p>Upgrade 5 unlocks the producer autobuyer store. Buy the individual autobuyers there with Proofs.</p></article>
  </section>

  <section v-else-if="tab==='automation'" class="proof-grid">
   <article class="card discovery"><h2>Producer Automation</h2><p>Purchased autobuyers attempt one normal producer purchase each second. Each uses the same affordability, discovery, and Challenge rules as manual purchases.</p><button class="automation-toggle" :class="{'automation-toggle--on':!p.automationPaused}" :aria-pressed="!p.automationPaused" @click="transact(()=>{p.automationPaused=!p.automationPaused;s.revision++;return true;})">{{p.automationPaused?'Resume all automation':'Pause all automation'}}</button></article>
   <article v-for="id in producerIds" :key="id" class="card purchase-card" :class="[layerClass('proof'),{'purchase-card--purchased':p.automationPurchased[id],'purchase-card--affordable':!p.automationPurchased[id]&&canBuyAutomation(s,id)}]">
    <div class="purchase-copy"><h3>{{id[0].toUpperCase()+id.slice(1)}} autobuyer</h3><p>{{p.automationPurchased[id]?'Purchases at most one producer per second when affordable.':'Costs '+fmt(automationCost(id))+' Proofs.'}}</p></div>
    <PurchaseButton v-if="!p.automationPurchased[id]" :state="canBuyAutomation(s,id)?'affordable':'unaffordable'" layer="proof" @click="transact(()=>buyAutomation(s,id))">Buy · {{fmt(automationCost(id))}} P</PurchaseButton>
    <button v-else class="automation-toggle" :class="{'automation-toggle--on':p.automation[id]}" :aria-pressed="p.automation[id]" @click="transact(()=>toggleAutomation(s,id))">{{p.automation[id]?'On':'Off'}}</button>
   </article>
  </section>

  <section v-else-if="tab==='optimization'" class="proof-grid">
   <article class="card discovery"><h2>{{p.discoveries.includes('weighted')?'Weighted Optimization':'Maximum Product'}}</h2><p>Allocate capacity between a and b. Variable strengths and Product Mastery affect effective output after the optimum is evaluated.</p><p v-if="!p.discoveries.includes('weighted')" class="formula">a + b = {{p.sum}} · O = ab</p><p v-else class="formula">a<sup>{{p.m.toFixed(2)}}</sup> × b<sup>{{p.n.toFixed(2)}}</sup> · a + b = {{p.weightedSum}}</p>
    <label class="allocation-control">a = {{p.discoveries.includes('weighted')?p.weightedA:p.allocation}}<input type="range" min="0" :max="p.discoveries.includes('weighted')?p.weightedSum:p.sum" :value="p.discoveries.includes('weighted')?p.weightedA:p.allocation" @input="setAllocationFrom($event,p.discoveries.includes('weighted'))"><input aria-label="Optimization allocation a" type="number" min="0" :max="p.discoveries.includes('weighted')?p.weightedSum:p.sum" :value="p.discoveries.includes('weighted')?p.weightedA:p.allocation" @change="setAllocationFrom($event,p.discoveries.includes('weighted'))"></label>
    <p>b = {{p.discoveries.includes('weighted')?p.weightedSum-p.weightedA:p.sum-p.allocation}} · Current O {{fmt(currentOptimization)}} · Effective O {{fmt(optimizationEffectiveOutput(s))}}</p><p>Maximum effective O {{fmt(optimizationMaximumOutput(s))}} · Allocation efficiency {{(optimizationEfficiency(s)*100).toFixed(2)}}%</p><p>Expression multiplier: √(1 + O<sub>effective</sub>) = ×{{fmt(Math.sqrt(1+optimizationEffectiveOutput(s)))}}</p><p>Proof reward multiplier: (1 + O<sub>effective</sub>)<sup>0.15</sup> = ×{{fmt((1+optimizationEffectiveOutput(s))**.15)}}</p>
   </article>
   <article v-for="u in optimizationUpgrades" :key="u.id" class="card purchase-card" :class="[layerClass('proof'),{'purchase-card--purchased':u.once&&(u.id==='weighted'?p.discoveries.includes('weighted'):u.id==='automaticAllocation'?p.optimizationAutoAllocation:subsystemLevel(u.id)>0),'purchase-card--affordable':canBuySystemUpgrade(s,u.id)}]">
    <div class="purchase-copy"><h3>{{u.name}}</h3><p>{{u.description}}</p><p v-if="!u.once">Level {{subsystemLevel(u.id)}} · Next cost {{fmt(systemUpgradeCost(s,u.id))}} {{u.currency}}</p></div>
    <PurchaseButton v-if="u.once&&((u.id==='weighted'&&p.discoveries.includes('weighted'))||(u.id==='automaticAllocation'&&p.optimizationAutoAllocation))" state="purchased" layer="proof">✓ Purchased</PurchaseButton><div v-else class="proof-upgrade-actions"><PurchaseButton :state="canBuySystemUpgrade(s,u.id)?'affordable':'unaffordable'" layer="proof" @click="selectedSystemPurchase(u.id)">Buy {{u.once?'':'level '+(subsystemLevel(u.id)+1)}} · {{fmt(systemUpgradeCost(s,u.id))}} {{u.currency}}</PurchaseButton><template v-if="p.buyMaxUnlocked&&isBulkOptimization(u.id)"><small class="proof-bulk-preview">{{optimizationBulkPreviews[u.id].count?`Buy Max preview · ${optimizationBulkPreviews[u.id].count} levels · ${fmt(optimizationBulkPreviews[u.id].totalCost)} ${u.currency}`:'Buy Max preview · no affordable levels'}}</small><button class="buy-button proof-buy-max" :disabled="!optimizationBulkPreviews[u.id].count" :aria-label="`Buy up to ${optimizationBulkPreviews[u.id].count} ${u.name} levels for ${fmt(optimizationBulkPreviews[u.id].totalCost)} ${u.currency}`" @click="buyMaxRow(u.id,'optimization')">Buy Max · {{optimizationBulkPreviews[u.id].count}}</button></template></div>
   </article>
  </section>

  <section v-else-if="tab==='induction'" class="proof-grid">
   <article class="card discovery"><h2>Induction</h2><p>Knowledge is generated by a recursive mathematical progression. The recurrence is a game system inspired by induction, not itself a formal proof.</p><p class="formula" v-if="!p.induction.strong">I₀ = {{fmt(p.induction.base)}} · Iₙ₊₁ = Iₙ × {{p.induction.growth.toFixed(2)}}</p><p class="formula" v-else>I₀ = B · I₁ = BG · Iₙ₊₁ = G Iₙ + Iₙ₋₁</p><p>Depth {{p.induction.depth}} · Effective depth {{fmt((p.induction.depth<= (p.induction.extended?40:20)?p.induction.depth:(p.induction.extended?40:20)+Math.sqrt(p.induction.depth-(p.induction.extended?40:20))))}} · Knowledge {{fmt(inductionRate(s))}}/s</p><p>Knowledge is spent on Induction, equivalence identities, and theorem research.</p></article>
   <article v-for="row in inductionRows" :key="row.id" class="card purchase-card" :class="[layerClass('proof'),{'purchase-card--purchased':['strongInduction','extendedDepth','automaticExtension'].includes(row.id)&&((row.id==='strongInduction'&&p.induction.strong)||(row.id==='extendedDepth'&&p.induction.extended)||(row.id==='automaticExtension'&&p.knowledgeUpgrades.automaticExtension)),'purchase-card--affordable':canBuyKnowledge(s,row.id)||canBuySystemUpgrade(s,row.id)}]">
    <div class="purchase-copy"><h3>{{row.name}}</h3><p>{{row.description}}</p><p v-if="!['strongInduction','extendedDepth','automaticExtension'].includes(row.id)">Level {{subsystemLevel(row.id)}} · Next cost {{fmt(systemUpgradeCost(s,row.id))}} K</p></div>
    <PurchaseButton v-if="['strongInduction','extendedDepth','automaticExtension'].includes(row.id)&&((row.id==='strongInduction'&&p.induction.strong)||(row.id==='extendedDepth'&&p.induction.extended)||(row.id==='automaticExtension'&&p.knowledgeUpgrades.automaticExtension))" state="purchased" layer="proof">✓ Purchased</PurchaseButton><PurchaseButton v-else :state="(canBuyKnowledge(s,row.id)||canBuySystemUpgrade(s,row.id))?'affordable':'unaffordable'" layer="proof" @click="transact(()=>['strongInduction','extendedDepth','automaticExtension'].includes(row.id)?buySystemUpgrade(s,row.id):buyKnowledge(s,row.id))">Buy · {{fmt(systemUpgradeCost(s,row.id))}} K</PurchaseButton>
   </article>
  </section>

  <section v-else-if="tab==='equivalence'" class="proof-grid">
   <article class="card discovery"><h2>Mathematical Equivalence</h2><p>Discover identities with Knowledge, then choose one active configuration. Equivalent configurations preserve value; their bonuses model computational efficiency.</p><p class="formula">{{currentConfiguration}} · {{configurationExamples[p.equivalence.active]}}</p><div class="configuration-list"><button v-for="id in Object.keys(configurationNames)" :key="id" :disabled="!canSetConfiguration(id)" :class="{selected:p.equivalence.active===id}" @click="transact(()=>setConfiguration(s,id))">{{configurationNames[id]}}</button></div><p>Configuration bonus level {{p.equivalence.mastery[p.equivalence.active]??0}} · Next mastery {{fmt(configurationMasteryCost(s))}} K</p><PurchaseButton :state="p.knowledge>=configurationMasteryCost(s)?'affordable':'unaffordable'" layer="proof" @click="transact(()=>buyConfigurationMastery(s))">Master this form · {{fmt(configurationMasteryCost(s))}} K</PurchaseButton></article>
   <article v-for="identity in identitySpecs" :key="identity.id" class="card purchase-card" :class="[layerClass('proof'),{'purchase-card--purchased':p.equivalence.identities.includes(identity.id),'purchase-card--affordable':canBuyIdentity(s,identity.id)}]"><div class="purchase-copy"><h3>{{identity.name}}</h3><p>{{identity.statement}}</p><p>Cost {{fmt(identity.cost)}} K</p></div><PurchaseButton v-if="p.equivalence.identities.includes(identity.id)" state="purchased" layer="proof">✓ Discovered</PurchaseButton><PurchaseButton v-else :state="canBuyIdentity(s,identity.id)?'affordable':'unaffordable'" layer="proof" @click="transact(()=>buyIdentity(s,identity.id))">Discover · {{fmt(identity.cost)}} K</PurchaseButton></article>
  </section>

  <section v-else-if="tab==='deduction'" class="proof-grid">
   <article class="card discovery"><h2>Deduction</h2><p>Research a directed theorem network. Formal statements include their domains; synthesis milestones are fictional gameplay milestones.</p><p>Insight {{fmt(p.insight)}} · {{fmt(insightRate)}}/s · Before Unified Reasoning, storage is capped at {{fmt(PROOF_CONFIG.unspecified.insightCapBeforeUnified)}}.</p></article>
   <article v-for="t in theoremRows" :key="t.id" class="card purchase-card" :class="[layerClass('proof'),{'purchase-card--purchased':p.deduction.discoveries.includes(t.id),'purchase-card--affordable':canDiscoverTheorem(s,t.id)}]">
    <div class="purchase-copy"><h3>{{t.name}}</h3><p class="formula">{{t.statement}}</p><p v-if="t.effect"><strong>Effect:</strong> {{t.effect}}</p><p v-if="t.requires.length">Requires: {{theoremRequirementsText(t)}}</p><p>Knowledge cost {{fmt(t.cost)}} K · First discovery adds to Insight generation.</p></div>
    <PurchaseButton v-if="p.deduction.discoveries.includes(t.id)" state="purchased" layer="proof">✓ Established</PurchaseButton><PurchaseButton v-else :state="canDiscoverTheorem(s,t.id)?'affordable':'unaffordable'" layer="proof" @click="transact(()=>discoverTheorem(s,t.id))">Establish · {{fmt(t.cost)}} K</PurchaseButton>
   </article>
   <article v-for="u in insightUnlockRows" :key="u.id" class="card purchase-card" :class="[layerClass('proof'),{'purchase-card--purchased':p.deduction.upgrades[u.id==='advancedReasoning'?'advanced':'unified']>0,'purchase-card--affordable':canBuySystemUpgrade(s,u.id)}]">
    <div class="purchase-copy"><h3>{{u.name}}</h3><p>{{u.description}}</p></div><PurchaseButton v-if="p.deduction.upgrades[u.id==='advancedReasoning'?'advanced':'unified']>0" state="purchased" layer="proof">✓ Purchased</PurchaseButton><PurchaseButton v-else :state="canBuySystemUpgrade(s,u.id)?'affordable':'unaffordable'" layer="proof" @click="selectedSystemPurchase(u.id)">Buy · {{fmt(u.cost)}} Insight</PurchaseButton>
   </article>
   <article v-for="row in insightUpgradeRows" :key="row.id" class="card purchase-card" :class="[layerClass('proof'),{'purchase-card--affordable':canBuyKnowledge(s,row.id)}]">
    <div class="purchase-copy"><h3>{{row.name}}</h3><p>{{row.description}}</p><p>Level {{p.deduction.upgrades[row.id]??0}} · Next cost {{fmt(knowledgeCost(s,row.id))}} Insight</p></div><div class="proof-upgrade-actions"><PurchaseButton :state="canBuyKnowledge(s,row.id)?'affordable':'unaffordable'" layer="proof" @click="transact(()=>buyKnowledge(s,row.id))">Buy level · {{fmt(knowledgeCost(s,row.id))}} Insight</PurchaseButton><template v-if="p.buyMaxUnlocked"><small class="proof-bulk-preview">{{insightBulkPreviews[row.id].count?`Buy Max preview · ${insightBulkPreviews[row.id].count} levels · ${fmt(insightBulkPreviews[row.id].totalCost)} Insight`:'Buy Max preview · no affordable levels'}}</small><button class="buy-button proof-buy-max" :disabled="!insightBulkPreviews[row.id].count" :aria-label="`Buy up to ${insightBulkPreviews[row.id].count} ${row.name} levels for ${fmt(insightBulkPreviews[row.id].totalCost)} Insight`" @click="buyMaxRow(row.id,'insight')">Buy Max · {{insightBulkPreviews[row.id].count}}</button></template></div>
   </article>
  </section>

  <section v-else-if="tab==='challenges'" class="proof-grid">
   <article class="card discovery"><h2>Challenges</h2><p>Each Challenge begins a fresh restricted Expression run. Proof-layer progress remains in place; the prior Expression run is restored when you complete or abandon it. Proof prestige is disabled while a Challenge is active.</p></article>
   <article v-for="(challenge,index) in visibleChallenges" :key="index" class="card purchase-card" :class="[layerClass('proof'),{'purchase-card--purchased':p.challenges.includes(index+1),'purchase-card--affordable':!p.challenges.includes(index+1)&&!challengeRequirements(s,index+1).length}]">
    <h3>{{challenge.name}}</h3><p>{{challenge.restriction}}</p><p>Target {{fmt(challenge.target)}} Units · Reward: {{challenge.reward}}</p>
    <p v-if="p.challenges.includes(index+1)" class="completed-label">✓ Completed</p>
    <template v-else-if="p.challenge?.id===index+1"><progress :max="challenge.target" :value="Math.min(challenge.target,units(s.balance))"/><p>{{fmt(units(s.balance))}} / {{fmt(challenge.target)}} Units</p><PurchaseButton :state="canCompleteChallenge(s)?'affordable':'unaffordable'" layer="proof" @click="finishChallenge">Complete Challenge</PurchaseButton></template>
    <template v-else><p v-if="challengeRequirements(s,index+1).length" class="requirement">Locked: {{challengeRequirements(s,index+1).join(' · ')}}</p><PurchaseButton :state="canStartChallenge(s,index+1)?'affordable':'locked'" layer="proof" @click="buyChallenge(index+1)">🔒 Enter Challenge</PurchaseButton></template>
   </article>
   <button v-if="p.challenge" class="danger" @click="transact(()=>abandonChallenge(s))">Abandon Challenge and restore Expression</button>
  </section>

  <section v-if="p.algebraEligible" class="card discovery algebra-prestige">
   <h2>Algebra Prestige</h2><p>Establish the first Algebra proof after Unified Reasoning and the two final resource thresholds.</p><div class="requirements-list"><p v-for="item in remainingAlgebraRequirements()" :key="item">{{item}}</p><p>Unified Reasoning: {{p.deduction.upgrades.unified?'purchased':'required'}}</p></div><PurchaseButton :state="canPrestigeAlgebra(s)?'affordable':'unaffordable'" layer="proof" @click="prestige">Establish Algebra · +1 Algebra</PurchaseButton>
  </section>
  <p v-if="p.challenge" class="card challenge-banner">Active: {{challengeSpecs[p.challenge.id-1].name}} · {{challengeSpecs[p.challenge.id-1].restriction}}</p>
  <footer class="version">{{gameVersion}}</footer>
 </template>
</section>
</template>

<style scoped>
.proof-screen{display:grid;gap:14px}.proof-header{display:flex;align-items:flex-start;justify-content:space-between;gap:20px}.proof-header h1{margin:.2rem 0}.eyebrow{color:var(--layer-proof);font-size:.72rem;letter-spacing:.14em}.proof-currencies{display:flex;flex-wrap:wrap;gap:14px;justify-content:flex-end}.currency{font-size:1.3rem;font-weight:700}.currency small{display:block;font-size:.78rem;font-weight:500}.currency-proof{color:var(--layer-proof)}.currency-knowledge{color:var(--layer-calculus,#80dce8)}.currency-insight{color:var(--layer-infinity,#ce8cf2)}.proof-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.proof-summary div{display:grid;gap:3px}.proof-summary span{font-size:.78rem;color:var(--muted)}.proof-tabs{display:flex;gap:7px;overflow-x:auto;padding:2px}.proof-tabs button{white-space:nowrap}.proof-tabs .selected,.configuration-list .selected{border-color:var(--layer-proof);color:var(--layer-proof)}.proof-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:12px}.purchase-card{display:flex;flex-direction:column;justify-content:space-between;gap:14px;padding:18px}.purchase-copy{min-width:0}.purchase-copy h3{margin:0 0 8px}.purchase-card .purchase-control{align-self:stretch}.upgrade-index{font-size:.8em;color:var(--layer-proof);opacity:.8}.requirement{color:#c3b3e7;font-size:.9rem}.formula{font-size:1.25rem;color:var(--layer-proof);overflow-wrap:anywhere}.proof-summary strong{color:var(--layer-proof)}.allocation-control{display:grid;grid-template-columns:auto 1fr minmax(80px,120px);align-items:center;gap:12px}.allocation-control input[type=range]{width:100%}.allocation-control input[type=number]{width:100%;min-height:40px}.configuration-list{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.configuration-list button{min-height:40px}.configuration-list button:disabled{opacity:.45}.completed-label{color:var(--layer-proof)}progress{width:100%;height:12px}.algebra-prestige{display:grid;gap:10px}.requirements-list{color:#d7cee9}.automation-toggle{min-height:42px;padding:8px 16px;border:1px solid var(--layer-proof);border-radius:9px;background:#28243b;color:var(--primary)}.automation-toggle--on{background:var(--layer-proof);color:#1c1830}.challenge-banner{border-color:var(--layer-proof)}@media(max-width:650px){.proof-header{display:grid}.proof-currencies{justify-content:flex-start}.proof-summary{grid-template-columns:1fr}.proof-tabs{padding-bottom:6px}.allocation-control{grid-template-columns:1fr}.purchase-card{padding:16px}}
</style>
