<script setup lang="ts">
import {defineAsyncComponent,ref,watch} from 'vue';
import {config} from '../engine/content.ts';
import {createController} from './controller.ts';
import CelestialHeader from './CelestialHeader.vue';
import ExpressionScreen from './ExpressionScreen.vue';
import ProofScreen from './ProofScreen.vue';
import AlgebraScreen from './AlgebraScreen.vue';
import GeometryScreen from './GeometryScreen.vue';
import {duration,formatUnits} from './format.ts';
const game=createController();
const DeveloperPanel=(import.meta.env.DEV||import.meta.env.MODE==='testing')?defineAsyncComponent(()=>import('./DeveloperPanel.vue')):null;
const {state,settings,ready,recovery,ownsSave,started,status,offline,developer,speed}=game;
document.title=`Infinite Theorem — ${config.gameVersion}`;
const panel=ref<'game'|'settings'|'developer'>('game');
const gameLayer=ref<'expression'|'proof'>('expression');
const algebraLayer=ref(false),geometryLayer=ref(false);
watch(()=>game.state.value.proof.algebra,(count)=>{algebraLayer.value=count>0;geometryLayer.value=false;},{immediate:true});
watch(()=>game.state.value.algebraSession.geometryReady,(ready)=>{geometryLayer.value=ready;if(ready)algebraLayer.value=false;},{immediate:true});
const fmt=(n:bigint)=>formatUnits(n,settings.value.notation);
function download(contents:string,filename:string){const url=URL.createObjectURL(new Blob([contents],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function importFile(event:Event){const input=event.target as HTMLInputElement;try{const file=input.files?.[0];if(file)game.importSave(await file.text());}catch(error){status.value='Import failed. '+String(error);}finally{input.value='';}}
function reset(){if(window.confirm('Start a clean Expression run? Existing backups will remain available.')){game.reset();panel.value='game';}}
function selectLayer(layer:'expression'|'proof'){algebraLayer.value=false;geometryLayer.value=false;gameLayer.value=layer;}
</script>
<template><div class="shell" :class="{still:settings.reducedMotion}">
 <header><a href="#" @click.prevent="panel='game'" class="brand"><CelestialHeader/><span>Infinite Theorem</span></a><nav aria-label="Main navigation"><button v-if="ownsSave" @click="panel=panel==='settings'?'game':'settings'">Settings</button><button v-if="developer&&started" @click="panel=panel==='developer'?'game':'developer'">Developer</button></nav></header>
 <main><p v-if="developer" class="developer" role="status">Developer save · ×{{speed}} speed</p><p v-if="!ready">Opening your save…</p><p v-else-if="!ownsSave" role="alert">{{status}}</p>
  <section v-else-if="recovery||panel==='settings'" class="card"><h1>{{recovery?'Save recovery':'Settings'}}</h1><p role="status">{{status}}</p><div v-if="!started&&!recovery" class="card legacy-note"><h2>Start a clean game</h2><p>Begin a fresh Expression run. Your previous incompatible save is preserved in browser storage as a legacy backup.</p><button @click="game.begin">Start new game</button></div><button v-if="recovery" @click="game.restoreBackup">Restore backup</button>
   <label>Number notation <select v-model="settings.notation" @change="game.save()"><option value="compact">Compact</option><option value="standard">Standard</option><option value="scientific">Scientific</option></select></label><label><input v-model="settings.reducedMotion" type="checkbox" @change="game.save()"> Reduce motion</label><p>Production continues while away, up to 24 hours. Offline time never creates clicks or purchases.</p><div class="actions"><button v-if="started" @click="download(game.exportSave(),'infinite-theorem-save.json')">Export save</button><label class="file-label">Import save <input type="file" accept=".json,application/json" @change="importFile"></label><button @click="reset">Start clean game</button></div>
   <section v-if="game.testingAvailable" class="card developer-settings"><h2>Developer Testing</h2><p>Use a separate testing save. Your normal game is saved before entering and restored when you exit.</p><p v-if="game.testingActive.value" class="developer" role="status">Developer Testing session active · isolated save</p><div class="actions"><button v-if="!game.testingActive.value" @click="game.enterTesting();panel='developer'">Enter Developer Testing</button><button v-else @click="game.exitTesting();panel='game'">Save testing session and return to normal game</button><button v-if="game.testingActive.value" @click="panel='developer'">Open testing controls</button></div></section>
  </section>
  <section v-else-if="!started" class="opening"><p>Before everything, there was nothing.</p><p>And then, there was possibility.</p><p v-if="status" class="legacy-note" role="status">{{status}}</p><button class="primary" @click="game.begin">Begin Discovery</button><small class="opening-version">{{config.gameVersion}}</small></section>
  <component v-else-if="developer&&panel==='developer'" :is="DeveloperPanel" :game="game" @reset="reset" @export="download"/>
  <template v-else><nav v-if="panel==='game'&&state.proofUnlocked" class="layer-nav"><button :class="{selected:!algebraLayer&&!geometryLayer&&gameLayer==='expression'}" @click="selectLayer('expression')">Expression</button><button :class="{selected:!algebraLayer&&!geometryLayer&&gameLayer==='proof'}" @click="selectLayer('proof')">Proof</button><button v-if="state.proof.algebra>0" :class="{selected:algebraLayer}" @click="geometryLayer=false;algebraLayer=true">Algebra</button><button v-if="state.algebraSession.geometryReady" :class="{selected:geometryLayer}" @click="algebraLayer=false;geometryLayer=true">Geometry</button></nav><section v-if="offline" class="card summary" role="status"><h2>While you were away</h2><p>{{duration(offline.elapsed)}} away · +{{fmt(offline.gain)}} Units</p><button @click="offline=undefined">Dismiss</button></section><ExpressionScreen v-if="panel==='game'&&!algebraLayer&&gameLayer==='expression'" :state="state" :revision="state.revision" :notation="settings.notation" :game-version="config.gameVersion" @observe="game.observe" @purchase="game.purchase" @buymax="game.buyMax" :buy-max-unlocked="state.proof.buyMaxUnlocked"/><ProofScreen v-if="panel==='game'&&!algebraLayer&&gameLayer==='proof'&&state.proofUnlocked" :state="state" :revision="state.revision" :game-version="config.gameVersion" @update="game.touch"/><AlgebraScreen v-if="panel==='game'&&algebraLayer&&state.proof.algebra>0" :state="state" :revision="state.revision" :game="game" :game-version="config.gameVersion"/><GeometryScreen v-if="panel==='game'&&geometryLayer&&state.algebraSession.geometryReady" :state="state" :revision="state.revision" :game="game" :game-version="config.gameVersion"/></template>
 </main></div></template>
