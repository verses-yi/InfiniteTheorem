<script setup lang="ts">
import {ref} from 'vue';
import type {createController} from './controller.ts';
import {derived} from '../engine/game.ts';
const props=defineProps<{game:ReturnType<typeof createController>;production:ReturnType<typeof derived>|null;checkpointNames:string[]}>();
const emit=defineEmits<{reset:[];export:[contents:string,filename:string]}>();
const units=ref(1000),quantity=ref(1);const producer=ref<'constant'|'linear'|'quadratic'|'factor'|'exponent'>('constant');
const discoveries=['linearDiscovery','quadraticDiscovery','distribution','exponentiation'] as const;
function setUnits(){props.game.grant(units.value);}
</script>
<template><section class="card developer-tools"><h1>Developer tools · isolated save</h1><p>These actions change only the Developer save, never the normal playtest save.</p><label>Game speed <select v-model.number="game.speed"><option v-for="n in [1,5,10,100]" :key="n" :value="n">×{{n}}</option></select></label><div class="actions"><label>Add Units <input v-model.number="units" type="number" min="0"></label><button @click="setUnits">Add specified Units</button><label>Producer <select v-model="producer"><option v-for="id in ['constant','linear','quadratic','factor','exponent']" :key="id" :value="id">{{id}}</option></select></label><label>Quantity <input v-model.number="quantity" type="number" min="0"></label><button @click="game.setOwned(producer,quantity)">Set producer quantity</button><button @click="game.freshTest">Start fresh developer run</button><button @click="game.advanceTest(60_000)">Advance one minute</button><button @click="emit('export',game.exportSave(),'infinite-theorem-developer-save.json')">Export developer state</button><button @click="emit('reset')">Reset developer save</button></div><h2>Discovery test shortcuts</h2><div class="actions"><button v-for="id in discoveries" :key="id" @click="game.setDiscovery(id)">{{id}}</button></div><h2>Production inspection</h2><pre>{{JSON.stringify(derived(game.state.value),null,2)}}</pre><details><summary>Save state</summary><pre>{{game.exportSave()}}</pre></details></section></template>
