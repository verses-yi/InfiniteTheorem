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
 const cyclesArg=process.argv.find(arg=>arg.startsWith('--cycles='));const cycleLimit=cyclesArg?Number(cyclesArg.slice('--cycles='.length)):1;
 assert(Number.isSafeInteger(cycleLimit)&&cycleLimit>0,'--cycles must be a positive integer');
 const strategy=strategies.find(x=>x.id===policy);let decisions=0;const gains=[],cycleResults=[];
 for(let cycle=1;cycle<=cycleLimit;cycle++){
  const beforeTime=state.time;let cycleDecisions=0,constantClicks=0,success=false;
  while(cycleDecisions<10_800){
   decisions++;cycleDecisions++;
   if(canPrestige(state)&&prestigeReward(state)>=target){const before=state.proofs;if(acquireProof(state)){const reward=state.proofs-before;gains.push({cycle,atVirtualMs:state.time,gain:reward,total:state.proofs});cycleResults.push({cycle,success:true,virtualDurationMs:state.time-beforeTime,proofs:state.proofs,gain:reward});for(const id of ['producer-synergy','amplified-reasoning','optimization']){const upgrade=proofUpgrades.find(x=>x.id===id);if(upgrade&&!state.proof.upgrades.includes(id)&&state.proofs>=upgrade.cost&&buyProofUpgrade(state,id)){cycleResults.at(-1).upgradePurchased=id;break;}}success=true;break;}}
   if(state.owned.constant===0){while(state.balance<price(state,'constant')&&constantClicks<5){click(state);constantClicks++;}if(state.balance>=price(state,'constant'))buy(state,preview(state,'constant'));}
   const available=candidates(state,strategy).filter(item=>item.affordable&&item.id!=='proof');
   const selected=available.length?chooseAction(available,strategy,state):null;if(selected)buy(state,preview(state,selected.id));
   advance(state,1000);
  }
  if(success)continue;
  if(cycleDecisions>=10_800){cycleResults.push({cycle,success:false,virtualDurationMs:state.time-beforeTime,proofs:state.proofs,units:units(state.balance),rate:derived(state).rate,ownedConstant:state.owned.constant,discoveries:[...state.discoveries],prestigeReward:prestigeReward(state)});break;}
 }
 console.log(JSON.stringify({policy,target,cycleLimit,cycles:cycleResults,decisions,virtualElapsedMs:state.time,proofs:state.proofs,proofGains:gains,units:units(state.balance),rate:derived(state).rate,optimizationOwned:state.proof.upgrades.includes('optimization'),challengeOneRequirements:challengeRequirements(state,1)},null,2));
}else console.log(JSON.stringify({policy,firstProofAtVirtualMs:elapsedMs,bought:firstAffordable.id,remainingProofs:state.proofs,challengeOneRequirements:challengeRequirements(state,1)},null,2));
