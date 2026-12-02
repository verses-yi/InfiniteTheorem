<script setup lang="ts">
import {computed, ref} from 'vue';
import {amount, derived, preview, unlocked, upgradeUnlocked} from '../engine/game.ts';
import {laws, names, upgradeIds, variables} from '../engine/content.ts';
import type {State} from '../engine/game.ts';
import type {Upgrade} from '../engine/content.ts';
import VariableCard from './VariableCard.vue';
import CelestialHeader from './CelestialHeader.vue';
import {formatUnits} from './format.ts';
import {upgradeEffects} from './copy.ts';

const props=defineProps<{state:State;revision:number;notation:'compact'|'standard'|'scientific'}>();
const emit=defineEmits<{purchase:[id:'a'|'b'|'c'|Upgrade,mode:'one'|'max'];observe:[]}>();
const activeTab=ref<'variables'|'upgrades'|'milestones'>('variables');
const production=computed(()=>{void props.revision;return derived(props.state)});
const available=computed(()=>variables.filter(id=>unlocked(props.state,id)));
const firstPurchase=computed(()=>{void props.revision;return preview(props.state,'a')});
const firstCost=computed(()=>amount(props.state.config.prices.a));
const formatted=(n:bigint)=>formatUnits(n,props.notation);
const upgradeCards=computed(()=>{
  void props.revision;
  const s=props.state;
  return upgradeIds.map((id,index)=>{
    const req=(label:string,met:boolean)=>({label,met});
    const common=[req('Automatic production running for 5 seconds',s.milestones.has('stream'))];
    const a=(target:number)=>req(`Variable a level: ${s.levels.a} / ${target}`,s.levels.a>=target);
    const b=(target:number)=>req(`Variable b level: ${s.levels.b} / ${target}`,s.levels.b>=target);
    const c=(target:number)=>req(`Variable c level: ${s.levels.c} / ${target}`,s.levels.c>=target);
    const runUnits=(target:number)=>req(`Run Units: ${formatted(s.run)} / ${formatted(amount(target))}`,s.run>=amount(target));
    const discovered=(i:number)=>req(`${laws[i]} discovered`,s.discovered.has(i));
    const specific:Record<Upgrade,ReturnType<typeof req>[]>={
      A01:[a(1)],A02:[a(3)],A03:[runUnits(30)],A04:[a(5)],A05:[a(8)],
      B01:[discovered(0)],B02:[b(2)],B03:[discovered(0)],B04:[discovered(1)],B05:[a(8),b(4)],
      C01:[discovered(4)],C02:[c(3)],C03:[discovered(4)],C04:[c(4)],C05:[a(10),b(6),c(5)],
      P01:[runUnits(250)],P02:[discovered(1)],P03:[runUnits(10000),...(s.config.historical?[]:[discovered(4)])],
    };
    return {
      id,name:names[index],effect:upgradeEffects[index],owned:s.upgrades.has(id),
      unlocked:upgradeUnlocked(s,id),purchase:preview(s,id),cost:amount(s.config.costs[id]),
      requirements:[...common,...specific[id]],
    };
  });
});
const availableUpgrades=computed(()=>upgradeCards.value.filter(item=>item.unlocked));
const lockedUpgrades=computed(()=>upgradeCards.value.filter(item=>!item.unlocked&&!item.owned));
const purchasedUpgrades=computed(()=>upgradeCards.value.filter(item=>item.owned));
const milestoneCards=computed(()=>{
  const s=props.state;
  const [aNeed,bNeed,cNeed,lastNeed]=props.state.config.required;
  const req=(label:string,met:boolean)=>({label,met});
  const run=(target:number)=>req(`Run Units: ${formatted(s.run)} / ${formatted(amount(target))}`,s.run>=amount(target));
  const lifetime=(target:number)=>req(`Lifetime Units: ${formatted(s.lifetime)} / ${formatted(amount(target))}`,s.lifetime>=amount(target));
  const variable=(id:'a'|'b'|'c',target:number)=>req(`Variable ${id} level: ${s.levels[id]} / ${target}`,s.levels[id]>=target);
  const lawsRequirements=[
    [variable('a',1)],
    [req('The Origin discovered',s.discovered.has(0)),variable('a',aNeed),run(props.state.config.gates[0])],
    [req('Additive Harmony discovered',s.discovered.has(1)),variable('b',bNeed),run(props.state.config.gates[1])],
    [req('The Origin discovered',s.discovered.has(0)),lifetime(props.state.config.gates[2]),req(`One-time upgrades purchased: ${s.upgrades.size} / 2`,s.upgrades.size>=2)],
    [req('Multiplicative Synergy discovered',s.discovered.has(2)),variable('b',cNeed),run(props.state.config.gates[3])],
    [req('Exponential Growth discovered',s.discovered.has(4)),variable('c',lastNeed),run(props.state.config.gates[4]),req('Convergent Terms purchased',s.upgrades.has('C05'))],
  ];
  const elapsed=s.firstAt===null?0:Math.max(0,s.time-s.firstAt);
  const streamRequirement=s.firstAt===null
    ? req('Start automatic production by purchasing Variable a',false)
    : req(`Automatic production time: ${Math.min(5,elapsed/1000).toFixed(1)} / 5.0 seconds`,elapsed>=5000);
  const proofRequirements=[run(s.config.goal)];
  if(s.config.allLaws)proofRequirements.push(req(`Theorems discovered: ${s.discovered.size} / 6`,s.discovered.size>=6));
  const rewards=[
    'Unlock Variable a and automatic Unit production.',
    'Unlock Variable b and additive production.',
    'Unlock Beta upgrades and the a × b interaction.',
    'Record Mathematical Preservation in the Journal and satisfy its discovery milestone.',
    'Unlock Variable c and expression amplification.',
    'Complete the Expression discoveries and layer objective.',
  ];
  return [
    ...laws.map((name,index)=>({id:`law-${index+1}`,name,reward:rewards[index],requirements:lawsRequirements[index],reached:s.milestones.has(`law-${index+1}`)})),
    {id:'stream',name:'Steady Stream',reward:'Unlock the one-time upgrade catalog.',requirements:[streamRequirement],reached:s.milestones.has('stream')},
    {id:'proof-eligible',name:'First Proof Eligibility',reward:'Record Expression completion and eligibility for the next layer.',requirements:proofRequirements,reached:s.milestones.has('proof-eligible')},
  ];
});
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
      <button class="observe-button" @click="emit('observe')">Observe <span>+1 Unit</span></button>
      <button v-if="!state.levels.a" class="first-purchase" :class="{affordable:!!firstPurchase.count}" :disabled="!firstPurchase.count" @click="emit('purchase','a','one')">Start automatic production <span>Buy Variable a · {{ formatted(firstCost) }} Units</span></button>
      <details v-if="state.levels.a" class="breakdown"><summary>Production breakdown</summary><p>{{ available.map(id=>id+' = '+production[id].toLocaleString('en-US',{maximumFractionDigits:3})).join(' · ') }}</p><p>{{ production.stage>=3?'κ = '+production.k.toFixed(2)+' · ':'' }}{{ production.stage>=4?'q = '+production.q.toFixed(2)+' · ':'' }}Raw {{ production.raw.toLocaleString('en-US',{maximumFractionDigits:3}) }} U/s · ×{{ production.multiplier.toFixed(3) }}</p><p>Run {{ formatted(state.run) }} U · Lifetime {{ formatted(state.lifetime) }} U</p></details>
    </section>
    <section v-if="state.levels.a" class="progression-panel">
      <p class="layer-goal"><strong>Goal for this layer:</strong> Discover the required Theorems and reach {{ formatted(amount(state.config.goal)) }} Run Units to complete Expression.</p>
      <div class="screen-tabs" role="tablist" aria-label="Progression">
        <button class="screen-tab" :class="{selected:activeTab==='variables'}" type="button" role="tab" :aria-selected="activeTab==='variables'" @click="activeTab='variables'">Variables</button>
        <button class="screen-tab" :class="{selected:activeTab==='upgrades'}" type="button" role="tab" :aria-selected="activeTab==='upgrades'" @click="activeTab='upgrades'">Upgrades<span v-if="state.milestones.has('stream')"> · {{ availableUpgrades.length }}</span></button>
        <button class="screen-tab" :class="{selected:activeTab==='milestones'}" type="button" role="tab" :aria-selected="activeTab==='milestones'" @click="activeTab='milestones'">Milestones · {{ milestoneCards.filter(item=>item.reached).length }}/{{ milestoneCards.length }}</button>
      </div>
      <section v-if="activeTab==='variables'" class="tab-panel" role="tabpanel">
        <div class="section-heading"><h2>Variables</h2><span>GROWTH PARAMETERS</span></div>
        <div class="variable-grid"><VariableCard v-for="id in available" :key="id" :id="id" :state="state" :revision="revision" @purchase="(id,mode)=>emit('purchase',id,mode)"/></div>
      </section>
      <section v-else-if="activeTab==='upgrades'" class="tab-panel" role="tabpanel">
        <div class="section-heading"><h2>Upgrades</h2><span>ONE-TIME PURCHASES</span></div>
        <template>
          <div v-if="availableUpgrades.length" class="upgrade-grid" aria-label="Available one-time upgrades">
            <article v-for="item in availableUpgrades" :key="item.id" class="upgrade-card" :class="{affordable:!!item.purchase.count}">
              <span class="upgrade-kind">ONE-TIME UPGRADE</span>
              <h3>{{ item.name }}</h3>
              <p>{{ item.effect }}</p>
              <ul class="unlock-requirements"><li v-for="requirement in item.requirements" :key="requirement.label" :class="{met:requirement.met}">{{ requirement.label }}</li></ul>
              <button class="upgrade-buy" :class="{affordable:!!item.purchase.count}" :disabled="!item.purchase.count" @click="emit('purchase',item.id,'one')">Buy · {{ formatted(item.cost) }} U</button>
            </article>
          </div>
          <div v-if="lockedUpgrades.length" class="upgrade-grid locked-grid" aria-label="Locked upgrades">
            <article v-for="item in lockedUpgrades" :key="item.id" class="upgrade-card locked">
              <span class="upgrade-kind">LOCKED · ONE-TIME</span>
              <h3>{{ item.name }}</h3>
              <p>{{ item.effect }}</p>
              <div class="unlock-label">Unlock requirements</div>
              <ul class="unlock-requirements"><li v-for="requirement in item.requirements" :key="requirement.label" :class="{met:requirement.met}">{{ requirement.label }}</li></ul>
            </article>
          </div>
          <section v-if="purchasedUpgrades.length" class="purchased-section">
            <div class="section-heading"><h3>Purchased one-time upgrades</h3><span>{{ purchasedUpgrades.length }} COMPLETE</span></div>
            <div class="upgrade-grid">
              <article v-for="item in purchasedUpgrades" :key="item.id" class="upgrade-card purchased">
                <span class="upgrade-kind">PURCHASED · ONE-TIME</span>
                <h3>{{ item.name }}</h3>
                <p>{{ item.effect }}</p>
              </article>
            </div>
          </section>
        </template>
      </section>
      <section v-else class="tab-panel" role="tabpanel">
        <div class="section-heading"><h2>Milestones</h2><span>{{ milestoneCards.filter(item=>item.reached).length }} / {{ milestoneCards.length }} REACHED</span></div>
        <div class="milestone-grid" aria-label="All milestones">
          <article v-for="item in milestoneCards" :key="item.id" class="milestone-card" :class="{reached:item.reached}">
            <span class="milestone-status">{{ item.reached ? 'REACHED' : 'NOT YET REACHED' }}</span>
            <h3>{{ item.name }}</h3>
            <ul class="milestone-requirements"><li v-for="requirement in item.requirements" :key="requirement.label" :class="{met:requirement.met}"><span aria-hidden="true">{{ requirement.met ? '✓' : '○' }}</span>{{ requirement.label }}</li></ul>
            <p class="milestone-reward"><strong>Effect after unlock</strong>{{ item.reward }}</p>
          </article>
        </div>
      </section>
    </section>
    <p v-else class="opening-note">{{ firstPurchase.count ? 'Purchase Variable a to begin automatic production. Observe remains available afterward.' : 'Observe to add Units, then purchase Variable a to begin automatic production.' }}</p>
  </div>
</template>

<style scoped>
.expression-screen{--a:#b9c8f5;--b:#a0dbc9;--c:#e9c4a6;max-width:1120px;margin:0 auto}.chapter{text-align:center;padding:10px 0 18px}.wordmark{font:500 clamp(1.65rem,4vw,2.55rem)/1.1 Georgia,serif;letter-spacing:.16em;color:var(--primary)}.chapter>p,.section-heading>span,.resource-panel>div>span,.formula-panel>span{font-size:.68rem;letter-spacing:.18em;color:var(--muted)}.chapter>p{margin:.7rem 0 0}.resource-panel{display:grid;grid-template-columns:1fr 1fr;gap:1rem;background:linear-gradient(145deg,#1d233b,#20243a);border:1px solid var(--border);padding:clamp(18px,3vw,30px);position:relative}.resource-total,.production-rate{text-align:center;padding:4px 0 12px}.resource-total strong,.production-rate strong{display:block;font-size:clamp(2rem,6vw,3.65rem);line-height:1.2;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.resource-total strong{color:var(--accent)}.production-rate strong{color:var(--mint)}.production-rate small{font-size:.9rem}.formula-panel,.breakdown{grid-column:1/-1;text-align:center;border-top:1px solid var(--border);padding-top:14px}.formula-panel p{font:clamp(1.35rem,4vw,2rem) Georgia,serif;margin:.4rem 0;color:var(--primary);overflow-wrap:anywhere}.breakdown{text-align:left;color:var(--secondary)}.breakdown summary{cursor:pointer}.breakdown p{margin:.5rem 0;font-size:.9rem}.observe-button,.first-purchase{grid-column:1/-1;justify-self:center;min-width:min(100%,240px);min-height:48px}.observe-button span,.first-purchase span{display:block;letter-spacing:normal;font-size:.82rem;font-weight:400}.first-purchase{border-color:#a6d7b7;background:#c8ecd4;color:#173b2b}.first-purchase:hover:enabled{background:#b5e2c5;border-color:#8fc9a4}.first-purchase:disabled{border-color:var(--border);background:var(--button);color:var(--muted)}.progression-panel{margin-top:22px}.layer-goal{margin:0 0 12px;padding:12px 15px;border-left:3px solid var(--accent);background:var(--panel);color:var(--secondary);font-size:.92rem}.layer-goal strong{color:var(--primary)}.screen-tabs{display:flex;gap:8px;border-bottom:1px solid var(--border);margin-bottom:16px}.screen-tab{position:relative;padding:.7rem 1rem;border:1px solid transparent;border-bottom:0;background:transparent;color:var(--secondary)}.screen-tab.selected{border-color:var(--border);background:var(--panel);color:var(--primary)}.tab-panel .section-heading h2{font:1.45rem Georgia,serif}.variable-grid,.upgrade-grid,.milestone-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.upgrade-card,.milestone-card{display:flex;flex-direction:column;gap:8px;min-width:0;padding:15px;background:var(--panel);border:1px solid var(--border);border-top:2px solid var(--border-hi)}.upgrade-card.affordable{border-top-color:#9fceb0}.upgrade-kind,.milestone-status{font-size:.65rem;letter-spacing:.13em;color:var(--muted)}.upgrade-card h3,.milestone-card h3{margin:0;color:var(--primary);font:1.06rem Georgia,serif}.upgrade-card p,.milestone-card p{margin:0;color:var(--secondary);font-size:.85rem;line-height:1.45}.upgrade-buy{margin-top:auto;min-height:42px;background:var(--button);color:var(--secondary);border-color:var(--border)}.upgrade-buy.affordable{background:#c8ecd4;color:#173b2b;border-color:#a6d7b7}.upgrade-buy.affordable:hover:enabled{background:#b5e2c5;border-color:#8fc9a4}.upgrade-buy:disabled{opacity:.76}.upgrade-card.purchased{background:#302d23;border-color:#78663c;border-top-color:#c5a957}.upgrade-card.purchased .upgrade-kind,.milestone-card.reached .milestone-status{color:#d7bd65}.upgrade-card.purchased h3{color:#f0d98b}.purchased-section{margin-top:24px}.unlock-note{text-align:center;color:var(--secondary);padding:22px 12px}.milestone-card.reached{background:#26352e;border-color:#577962;border-top-color:#8fc89f}.milestone-card.reached h3{color:#b8e3bf}.milestone-card:not(.reached){opacity:.8}.milestone-requirements{list-style:none;margin:2px 0 0;padding:0;display:grid;gap:5px}.milestone-requirements li{display:flex;gap:7px;align-items:flex-start;color:var(--muted);font-size:.78rem;line-height:1.35}.milestone-requirements li.met{color:#a9d8b3}.milestone-requirements li span{width:1em;flex:none;color:#8fc89f}.opening-note{text-align:center;color:var(--secondary);margin:16px 0}
@media(max-width:700px){.chapter{padding:0 0 12px}.celestial-mark{height:82px;margin-bottom:4px}.wordmark{font-size:1.35rem;letter-spacing:.1em}.chapter>p{font-size:.6rem}.resource-panel{gap:.55rem;padding:16px 12px}.resource-total strong,.production-rate strong{font-size:clamp(1.7rem,8vw,2.35rem)}.variable-grid,.upgrade-grid,.milestone-grid{grid-template-columns:1fr;gap:9px}.progression-panel{margin-top:17px}.screen-tabs{gap:2px;overflow-x:auto}.screen-tab{padding:.65rem .55rem;white-space:nowrap;font-size:.86rem}.section-heading{margin-bottom:9px}}
.milestone-reward{border-top:1px solid var(--border);padding-top:8px!important}.milestone-reward strong{display:block;color:var(--mint);font-size:.7rem;letter-spacing:.08em;text-transform:uppercase}.upgrade-card.locked{opacity:.82}.upgrade-card.locked .upgrade-kind,.unlock-label{color:var(--muted)}.unlock-label{font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase}.unlock-requirements{list-style:none;margin:0;padding:0;display:grid;gap:4px}.unlock-requirements li{color:var(--muted);font-size:.75rem;line-height:1.35}.unlock-requirements li.met{color:#a9d8b3}
</style>
