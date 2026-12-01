<script setup lang="ts">
import {ref} from 'vue';
import type {createController} from './controller.ts';
import type {derived} from '../engine/game.ts';
const props = defineProps<{game: ReturnType<typeof createController>; production: ReturnType<typeof derived>; checkpointNames: string[]}>();
const emit = defineEmits<{reset: []; load: [name:string]; export: [contents:string,filename:string]}>();
const checkpoint = ref('');
const speed = props.game.speed;
</script>
<template>
      <section class="card">
        <h1>Developer tools</h1>
        <label>Game speed <select v-model.number="speed"><option v-for="n in [1,5,10,100]" :key="n" :value="n">×{{ n }}</option></select></label>
        <div class="actions">
          <button @click="game.grant">Add 1,000 spendable Units</button>
          <button @click="game.advanceTest(60_000)">Generate 1 minute through engine</button>
          <button @click="game.advanceTest(86_400_000)">Simulate 24 hours</button>
          <button @click="emit('export',game.exportSave(),'infinite-theorem-playtest.json')">Export state and event log</button>
          <button @click="emit('reset')">Reset developer save</button>
        </div>
        <label>Progression checkpoint <select v-model="checkpoint"><option value="">Select a checkpoint</option><option v-for="name in checkpointNames" :key="name">{{ name }}</option></select></label>
        <button :disabled="!checkpoint" @click="emit('load',checkpoint)">Load checkpoint</button>
        <h2>Engine state</h2>
        <pre>{{ JSON.stringify({...production, quantized:String(production.quantized)}, null, 2) }}</pre>
        <details><summary>Save data and recent engine events</summary><pre>{{ game.exportSave() }}</pre></details>
      </section>
</template>
