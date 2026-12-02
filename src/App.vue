<script setup lang="ts">
import {computed, defineAsyncComponent, ref} from 'vue';
import {derived} from '../engine/game.ts';
import {discoveryCopy, knowledge, laws, opening} from '../engine/content.ts';
import {createController} from './controller.ts';
import VariableCard from './VariableCard.vue';
import ExpressionScreen from './ExpressionScreen.vue';
import {duration, formatUnits} from './format.ts';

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
        <h2>Mathematical Discoveries</h2>
        <ul><li v-for="i in [...state.discovered]" :key="i"><strong>{{ laws[i] }}</strong> <small>· {{ discoveryCopy[i][0] }}</small><p>{{ discoveryCopy[i][1] }}</p></li></ul>
        <h2>Discovery notes</h2>
        <article v-for="i in [...state.fragments]" :key="i"><h3>{{ discoveryCopy[i][0] }}</h3><p>{{ discoveryCopy[i][1] }}</p></article>
        <h2>Knowledge</h2>
        <ul><li v-for="i in [...state.knowledge]" :key="i"><strong>{{ knowledge[i] }}</strong></li></ul>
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
          <h1>Expression Mastered</h1>
          <p>You have discovered the fundamental relationships of Expression.</p>
          <p>{{ discoveryCopy[9][1] }}</p>
          <div class="actions"><button @click="panel='journal'">Review Discoveries</button><button @click="completionDismissed=true">Continue Observing</button></div>
        </section>
        <ExpressionScreen v-if="panel==='game'" :state="state" :revision="state.revision" :notation="settings.notation" @observe="game.observe" @purchase="game.purchase" />
      </template>
    </main>
  </div>
</template>
