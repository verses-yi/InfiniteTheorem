import assert from 'node:assert/strict';
import {run} from './progression-audit.mjs';
import {acquireProof,buyProofUpgrade,challengeRequirements,proofUpgrades} from '../engine/proof.ts';
import {advance,buy,canPrestige,click,derived,price,prestigeReward,preview,units} from '../engine/game.ts';
import {candidates,chooseAction,strategies} from '../engine/simulate.ts';

const {state,completion,elapsedMs,policy}=run('efficient-active');
assert(completion,'fresh opening must naturally reach first Proof');
const firstAffordable=proofUpgrades.find(upgrade=>upgrade.cost<=state.proofs);
assert(firstAffordable,'generated state must afford a Proof upgrade');
assert(buyProofUpgrade(state,firstAffordable.id),'first affordable upgrade must be legally purchasable');
const targetArg=process.argv.find(arg=>arg.startsWith('--target='));
if(targetArg){
 const target=Number(targetArg.slice('--target='.length));assert(Number.isFinite(target)&&target>0,'--target must be positive');
 const strategy=strategies.find(x=>x.id===policy);let decisions=0,constantClicks=0;const gains=[];
 while(decisions<10_800&&state.proofs<target){
  decisions++;
  if(state.owned.constant===0&&state.balance<price(state,'constant')&&constantClicks<5){click(state);constantClicks++;}
  const available=candidates(state,strategy).filter(item=>item.affordable&&item.id!=='proof');
  const selected=available.length?chooseAction(available,strategy,state):null;
  if(selected)buy(state,preview(state,selected.id));
  if(canPrestige(state)&&prestigeReward(state)>=target){const before=state.proofs;if(acquireProof(state))gains.push({atVirtualMs:state.time,gain:state.proofs-before,total:state.proofs});}
  if(state.proofs<target)advance(state,1000);
 }
 console.log(JSON.stringify({policy,target,reached:state.proofs>=target,decisions,virtualElapsedMs:state.time,proofs:state.proofs,proofGains:gains,units:units(state.balance),rate:derived(state).rate,optimizationOwned:state.proof.upgrades.includes('optimization'),challengeOneRequirements:challengeRequirements(state,1)},null,2));
}else console.log(JSON.stringify({policy,firstProofAtVirtualMs:elapsedMs,bought:firstAffordable.id,remainingProofs:state.proofs,challengeOneRequirements:challengeRequirements(state,1)},null,2));
