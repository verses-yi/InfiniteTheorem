<script setup lang="ts">
import {computed, defineAsyncComponent, ref} from 'vue';
import {amount, derived} from '../engine/game.ts';
import {fragments, knowledge, laws, opening} from '../engine/content.ts';
import {createController} from './controller.ts';
import VariableCard from './VariableCard.vue';
import ExpressionScreen from './ExpressionScreen.vue';
import {duration, formatUnits} from './format.ts';
import {lessons, theoremEffects} from './copy.ts';

const game = createController();
const checkpoints = import.meta.env.DEV ? import('./checkpoints.json').then(module => module.default) : Promise.resolve({});
const DeveloperPanel = import.meta.env.DEV ? defineAsyncComponent(() => import('./DeveloperPanel.vue')) : null;
const checkpointNames = ref<string[]>([]);
if (game.developer) void checkpoints.then(entries => checkpointNames.value = Object.keys(entries));
async function loadCheckpoint(name: string) {
  const entries = await checkpoints as Record<string,string>;
  if (!entries[name]) return;
  game.loadCheckpoint(entries[name]);
  completionDismissed.value = false;
  panel.value = 'game';
}
const {state, settings, ready, recovery, ownsSave, started, status, offline, developer, speed} = game;
const panel = ref<'game'|'journal'|'settings'|'developer'>('game');
const completionDismissed = ref(false);
const production = computed(() => derived(state.value));
const fmt = (n: bigint) => formatUnits(n, settings.value.notation);
const exact = (n: bigint) => formatUnits(n);
const number = (n: number) => n.toLocaleString('en-US', {maximumFractionDigits: 3});
const rate = computed(() => new Intl.NumberFormat('en-US', {notation:settings.value.notation, maximumFractionDigits:2}).format(production.value.rate));
const formula = computed(() => {
  const {stage,k,q,multiplier} = production.value;
  const sum = 'a + b + ' + k.toFixed(2) + 'ab';
  const base = stage === 1 ? 'a' : stage === 2 ? 'a + b' : stage === 3 ? sum : '(' + sum + ')c';
  return {base, exponent: stage >= 4 ? number(q) : '', multiplier: multiplier !== 1 ? number(multiplier) : ''};
});
const objective = computed(() => {
  const s = state.value;
  const [a,b,p,c,last] = s.config.gates;
  const [aNeed,bNeed,cNeed,lastNeed] = s.config.required;
  const d = s.discovered;
  const requirements=(...items:{label:string;met:boolean}[])=>items;
  const level=(id:'a'|'b'|'c',need:number,label=`Variable ${id}`)=>({label:`${label} level: ${s.levels[id]} / ${need}${id==='b'?' · effective value '+number(derived(s).b):''}`,met:s.levels[id]>=need});
  const run=(need:number)=>({label:`Run Units produced: ${exact(s.run)} / ${exact(amount(need))}`,met:s.run>=amount(need)});
  const theorem=(id:number,name:string)=>({label:`${name} discovered`,met:d.has(id)});
  if (!d.has(1)) return {title:'Discover Additive Harmony',summary:'Build the first term of your expression. Each requirement below must be met.',requirements:requirements(theorem(0,'The Origin'),level('a',aNeed),run(a)),next:'Buy Variable a levels in the Variables tab. The Origin is discovered automatically when a reaches level 1.'};
  if (!d.has(2)) return {title:'Discover Multiplicative Synergy',summary:'Variable b adds to your expression, and the product of a and b further increases production.',requirements:requirements(theorem(1,'Additive Harmony'),level('b',bNeed),run(b)),next:s.levels.b>=bNeed&&s.run>=amount(b)?'Requirements met. Multiplicative Synergy will be discovered automatically.':'Raise Variable b in the Variables tab and keep producing Run Units.'};
  if (!d.has(4)) return {title:'Discover Exponential Growth',summary:'Unlock Variable c to apply a power to the full expression.',requirements:requirements(theorem(2,'Multiplicative Synergy'),level('b',cNeed),run(c)),next:'Keep raising Variable b and producing Run Units; Variable c unlocks when this theorem is discovered.'};
  if (!d.has(5)) return {title:'Discover Convergent Measure',summary:'Strengthen the expression with Variable c and the Convergent Terms upgrade.',requirements:requirements(theorem(4,'Exponential Growth'),level('c',lastNeed),run(last),{label:'Convergent Terms upgrade purchased',met:s.upgrades.has('C05')}),next:'Raise Variable c, produce Run Units, and purchase Convergent Terms in the Upgrades tab.'};
  if (!s.completion) {
    const proofRequirements=requirements(run(s.config.goal),{label:`Theorems discovered: ${d.size} / 6`,met:d.size>=6});
    if(!d.has(3))proofRequirements.push({label:`Mathematical Preservation: ${exact(s.lifetime)} / ${exact(amount(p))} Lifetime Units and ${s.upgrades.size} / 2 upgrades`,met:s.lifetime>=amount(p)&&s.upgrades.size>=2});
    return {title:'Complete Expression and reach First Proof eligibility',summary:'Finish the discovery of this layer by meeting every requirement below.',requirements:proofRequirements,next:'When these requirements are met, this layer is complete and First Proof eligibility is recorded.'};
  }
  return null;
});
const lastDiscovery = computed(() => state.value.events.findLast(event => event.kind === 'theorem'));
function download(contents: string, filename: string) {
  const url = URL.createObjectURL(new Blob([contents], {type:'application/json'}));
  const link = document.createElement('a');
  link.href = url; link.download = filename; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function importFile(event: Event) {
  const input = event.target as HTMLInputElement;
  try {
    const file = input.files?.[0];
    if (file) game.importSave(await file.text());
  } catch (error) {status.value = 'Import failed. ' + String(error);}
  finally {input.value = '';}
}
function reset() {
  if (confirm('Erase all progress and settings for this save?')) {
    game.reset();
    completionDismissed.value = false;
    panel.value = 'game';
  }
}
</script>

<template>
  <div class="shell" :class="{still:settings.reducedMotion}">
    <header>
      <a href="#" @click.prevent="panel='game'" class="brand">Infinite Theorem</a>
      <nav aria-label="Main navigation">
        <button v-if="started && state.levels.a" @click="panel=panel==='journal'?'game':'journal'">Discovery Journal</button>
        <button v-if="ownsSave" @click="panel=panel==='settings'?'game':'settings'">Settings</button>
        <button v-if="developer && started" @click="panel=panel==='developer'?'game':'developer'">Developer</button>
      </nav>
    </header>
    <main>
      <p v-if="developer" class="developer" role="status">Developer save · ×{{ speed }} speed</p>
      <p v-if="!ready">Opening your save…</p>
      <p v-else-if="!ownsSave" role="alert">{{ status }}</p>
      <section v-else-if="recovery || panel==='settings'" class="card">
        <h1>{{ recovery ? 'Save recovery' : 'Settings' }}</h1>
        <p role="status">{{ status }}</p>
        <button v-if="recovery" @click="game.restoreBackup">Restore backup</button>
        <label>Number notation <select v-model="settings.notation" @change="game.save()"><option value="compact">Compact</option><option value="standard">Standard</option><option value="scientific">Scientific</option></select></label>
        <label><input v-model="settings.reducedMotion" type="checkbox" @change="game.save()"> Reduce motion</label>
        <p>Production continues while away, up to 24 hours. Prototype 0.4.</p>
        <div class="actions">
          <button v-if="!recovery" @click="download(game.exportSave(),'infinite-theorem-save.json')">Export save</button>
          <label class="file-label">Import save <input type="file" accept=".json,application/json" @change="importFile"></label>
          <button @click="reset">Reset game</button>
        </div>
      </section>
      <section v-else-if="!started" class="opening">
        <p v-for="line in opening" :key="line">{{ line }}</p>
        <button class="primary" @click="game.begin">Begin Discovery</button>
      </section>
      <section v-else-if="panel==='journal'" class="card journal">
        <h1>Discovery Journal</h1>
        <h2>Theorems</h2>
        <ul><li v-for="i in [...state.discovered]" :key="i"><strong>{{ laws[i] }}</strong> <small>Permanent · {{ duration(state.events.find(e=>e.id==='THM-00'+(i+1))?.time ?? 0) }}</small><p>{{ theoremEffects[i] }}</p></li></ul>
        <h2>Fragments</h2>
        <article v-for="i in [...state.fragments]" :key="i"><h3>{{ fragments[i][0] }}</h3><p>{{ fragments[i][1] }}</p></article>
        <h2>Knowledge</h2>
        <ul><li v-for="i in [...state.knowledge]" :key="i"><strong>{{ knowledge[i] }}</strong><p>{{ lessons[i] }}</p></li></ul>
        <p>Offline production uses your saved expression and credits up to 24 hours per absence.</p>
      </section>
      <component v-else-if="developer && panel==='developer'" :is="DeveloperPanel" :game="game" :production="production" :checkpoint-names="checkpointNames" @load="loadCheckpoint" @reset="reset" @export="download" />
      <template v-else-if="!state.levels.a && panel==='game'">
        <ExpressionScreen :state="state" :revision="state.revision" :notation="settings.notation" @observe="game.observe" @purchase="game.purchase" />
      </template>
      <template v-else>
        <section v-if="offline" class="card summary" role="status">
          <h2>While you were away</h2>
          <p>{{ duration(offline.elapsed) }} away · {{ duration(offline.credited) }} credited · +{{ fmt(offline.gain) }} Units<span v-if="offline.discoveries"> · {{ offline.discoveries }} new Theorems</span></p>
          <button @click="offline=undefined">Dismiss</button>
        </section>
        <section v-if="state.completion && !completionDismissed" class="card completion">
          <h1>The first Proof awaits</h1>
          <p>You have discovered the fundamental relationships of Expression.</p>
          <p>{{ fragments[6][1] }}</p>
          <div class="actions"><button @click="panel='journal'">Review Discoveries</button><button @click="completionDismissed=true">Continue Observing</button></div>
        </section>
        <ExpressionScreen v-if="panel==='game'" :state="state" :revision="state.revision" :notation="settings.notation" @observe="game.observe" @purchase="game.purchase" />
        <div v-if="panel==='game' && state.levels.a" class="columns">
          <div class="stack">
            <section v-if="objective" class="card goal"><span class="goal-label">CURRENT OBJECTIVE</span><h2>{{ objective.title }}</h2><p>{{ objective.summary }}</p><ul class="objective-requirements"><li v-for="requirement in objective.requirements" :key="requirement.label" :class="{met:requirement.met}"><span aria-hidden="true">{{ requirement.met?'✓':'○' }}</span>{{ requirement.label }}</li></ul><p class="goal-next">{{ objective.next }}</p></section>
            <section v-if="lastDiscovery" class="card discovery" aria-live="polite"><h2>{{ laws[Number(lastDiscovery.id.slice(-1))-1] }}</h2><p>Theorem discovered · {{ theoremEffects[Number(lastDiscovery.id.slice(-1))-1] }}</p></section>
          </div>
        </div>
      </template>
    </main>
  </div>
</template>
