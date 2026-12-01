<script setup lang="ts">
import {computed, ref} from 'vue';
import {amount, derived, preview, unlocked, upgradeUnlocked} from '../engine/game.ts';
import {fragments, knowledge, laws, names, opening, upgradeIds, variables} from '../engine/content.ts';
import {createController} from './controller.ts';
import VariableCard from './VariableCard.vue';
import {duration, formatUnits} from './format.ts';
import {lessons, theoremEffects, upgradeEffects} from './copy.ts';

const game = createController();
const checkpoints = import.meta.env.DEV ? import('./checkpoints.json').then(module => module.default) : Promise.resolve({});
const checkpoint = ref('');
const checkpointNames = ref<string[]>([]);
if (game.developer) void checkpoints.then(entries => checkpointNames.value = Object.keys(entries));
async function loadCheckpoint() {
  const entries = await checkpoints as Record<string,string>;
  if (!entries[checkpoint.value]) return;
  game.loadCheckpoint(entries[checkpoint.value]);
  completionDismissed.value = false;
  panel.value = 'game';
}
const {state, settings, ready, recovery, ownsSave, started, status, offline, developer, speed} = game;
const panel = ref<'game'|'journal'|'settings'|'developer'>('game');
const completionDismissed = ref(false);
const production = computed(() => derived(state.value));
const available = computed(() => variables.filter(id => unlocked(state.value, id)));
const upgrades = computed(() => upgradeIds.filter(id => upgradeUnlocked(state.value, id)));
const ownedUpgrades = computed(() => upgradeIds.filter(id => state.value.upgrades.has(id)));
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

  const progress = (count: number) => exact(s.run < amount(count) ? s.run : amount(count))+' / '+exact(amount(count))+' Run Units';
  const d = s.discovered;
  if (!d.has(1)) return {title:'Explore addition', detail:'a level '+s.levels.a+' / '+aNeed+' · '+progress(a)};
  if (!d.has(2)) return {title:'Explore interaction', detail:'b level '+s.levels.b+' / '+bNeed+' · '+progress(b)};
  if (!d.has(4)) return {title:'Explore powers', detail:'b level '+s.levels.b+' / '+cNeed+' · '+progress(c)};
  if (!d.has(5)) return {title:'Explore convergence', detail:'c level '+s.levels.c+' / '+lastNeed+' · '+progress(last)+' · '+(s.upgrades.has('C05') ? 'Convergent Terms purchased' : 'Purchase Convergent Terms')};
  if (!s.completion) return {title:'First Proof', detail:d.size+' / 6 Theorems · '+progress(s.config.goal) + (d.has(3) ? '' : ' · Preservation requires '+exact(amount(p))+' Lifetime Units and two upgrades')};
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
        <button class="quiet" @click="game.begin">Skip introduction</button>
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
      <section v-else-if="panel==='developer'" class="card">
        <h1>Developer tools</h1>
        <label>Game speed <select v-model.number="speed"><option v-for="n in [1,5,10,100]" :key="n" :value="n">×{{ n }}</option></select></label>
        <div class="actions">
          <button @click="game.grant">Add 1,000 spendable Units</button>
          <button @click="game.advanceTest(60_000)">Generate 1 minute through engine</button>
          <button @click="game.advanceTest(86_400_000)">Simulate 24 hours</button>
          <button @click="download(game.exportSave(),'infinite-theorem-playtest.json')">Export state and event log</button>
          <button @click="reset">Reset developer save</button>
        </div>
        <label>Progression checkpoint <select v-model="checkpoint"><option value="">Select a checkpoint</option><option v-for="name in checkpointNames" :key="name">{{ name }}</option></select></label>
        <button :disabled="!checkpoint" @click="loadCheckpoint">Load checkpoint</button>
        <h2>Engine state</h2>
        <pre>{{ JSON.stringify({...production, quantized:String(production.quantized)}, null, 2) }}</pre>
        <details><summary>Save data and recent engine events</summary><pre>{{ game.exportSave() }}</pre></details>
      </section>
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
        <section class="ledger">
          <div><span>Available Units</span><strong>{{ fmt(state.balance) }}</strong></div>
          <div><span>Production per second</span><strong>{{ rate }} <small>U/s</small></strong></div>
          <button v-if="!state.levels.a" class="primary" :disabled="state.observed >= state.config.manualLimit" @click="game.observe">Observe · +1 Unit</button>
        </section>
        <div class="columns" :class="{solo:!state.levels.a}">
          <div class="stack">
            <section v-if="state.levels.a" class="card expression">
              <h2>Current expression</h2>
              <p class="formula">P = {{ formula.base }}<sup>{{ formula.exponent }}</sup><template v-if="formula.multiplier"> × {{ formula.multiplier }}</template></p>
              <details><summary>Production breakdown</summary><p>{{ available.map(id=>id+' = '+number(production[id])).join(' · ') }}</p><p>{{ production.stage>=3?'κ = '+number(production.k)+' · ':'' }}{{ production.stage>=4?'q = '+number(production.q)+' · ':'' }}Raw {{ number(production.raw) }} U/s · ×{{ number(production.multiplier) }}</p><p>Run {{ fmt(state.run) }} U · Lifetime {{ fmt(state.lifetime) }} U</p></details>
            </section>
            <section class="card variables"><h2>Variables</h2>
              <VariableCard v-for="id in available" :key="id" :id="id" :state="state" :revision="state.revision" @purchase="game.purchase" />
            </section>
          </div>
          <div v-if="state.levels.a" class="stack">
            <section v-if="objective" class="card goal"><h2>{{ objective.title }}</h2><p>{{ objective.detail }}</p></section>
            <section v-if="lastDiscovery" class="card discovery" aria-live="polite"><h2>{{ laws[Number(lastDiscovery.id.slice(-1))-1] }}</h2><p>Theorem discovered · {{ theoremEffects[Number(lastDiscovery.id.slice(-1))-1] }}</p></section>
            <section v-if="state.milestones.has('stream')" class="card upgrades"><h2>Upgrades</h2>
              <div v-for="id in upgrades" :key="id" class="row purchase"><div><strong>{{ names[upgradeIds.indexOf(id)] }}</strong><div class="effect">{{ upgradeEffects[upgradeIds.indexOf(id)] }}</div></div><button :disabled="!preview(state,id).count" @click="game.purchase(id,'one')">Buy · {{ exact(amount(state.config.costs[id])) }} U</button></div>
              <details v-if="ownedUpgrades.length"><summary>Purchased ({{ ownedUpgrades.length }})</summary><ul><li v-for="id in ownedUpgrades" :key="id">{{ names[upgradeIds.indexOf(id)] }}</li></ul></details>
            </section>
          </div>
        </div>
      </template>
    </main>
  </div>
</template>
