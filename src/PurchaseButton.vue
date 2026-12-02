<script setup lang="ts">
import type {Layer} from './layers.ts';
import {layerClass} from './layers.ts';
type PurchaseState = 'affordable' | 'purchased' | 'unaffordable' | 'locked';
withDefaults(defineProps<{state:PurchaseState;layer:Layer;disabled?:boolean;label?:string}>(),{disabled:false});
</script>
<template><button class="buy-button purchase-control" :class="[layerClass(layer), `purchase-control--${state}`]" :disabled="disabled || state==='unaffordable' || state==='locked' || state==='purchased'" :aria-label="label"><slot/></button></template>
