import assert from 'node:assert/strict';
import {run} from './progression-audit.mjs';
import {buyProofUpgrade,challengeRequirements,proofUpgrades} from '../engine/proof.ts';

const {state,completion,elapsedMs,policy}=run('efficient-active');
assert(completion,'fresh opening must naturally reach first Proof');
const firstAffordable=proofUpgrades.find(upgrade=>upgrade.cost<=state.proofs);
assert(firstAffordable,'generated state must afford a Proof upgrade');
assert(buyProofUpgrade(state,firstAffordable.id),'first affordable upgrade must be legally purchasable');
console.log(JSON.stringify({policy,firstProofAtVirtualMs:elapsedMs,bought:firstAffordable.id,remainingProofs:state.proofs,challengeOneRequirements:challengeRequirements(state,1)},null,2));
