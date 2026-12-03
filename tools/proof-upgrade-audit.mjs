import assert from 'node:assert/strict';
import {run} from './progression-audit.mjs';
import {acquireProof,buyProofUpgrade,buySystemUpgrade,canBuySystemUpgrade,canCompleteChallenge,challengeRequirements,completeChallenge,optimizationEffectiveOutput,proofUpgrades,setAllocation,startChallenge} from '../engine/proof.ts';
import {advance,buy,canPrestige,click,derived,price,prestigeReward,preview,units} from '../engine/game.ts';
import {candidates,chooseAction,strategies} from '../engine/simulate.ts';

const {state,completion,elapsedMs,policy}=run('efficient-active');
assert(completion,'fresh opening must naturally reach first Proof');
const firstAffordable=proofUpgrades.find(upgrade=>upgrade.cost<=state.proofs);
assert(firstAffordable,'generated state must afford a Proof upgrade');
assert(buyProofUpgrade(state,firstAffordable.id),'first affordable upgrade must be legally purchasable');
const targetArg=process.argv.find(arg=>arg.startsWith('--target='));const targetsArg=process.argv.find(arg=>arg.startsWith('--targets='));
if(targetArg||targetsArg){
 const targetSequence=targetsArg?targetsArg.slice('--targets='.length).split(',').map(Number):[Number(targetArg.slice('--target='.length))];assert(targetSequence.length&&targetSequence.every(n=>Number.isFinite(n)&&n>0),'targets must be positive numbers');
 const cyclesArg=process.argv.find(arg=>arg.startsWith('--cycles='));const cycleLimit=targetsArg?targetSequence.length:(cyclesArg?Number(cyclesArg.slice('--cycles='.length)):1);
 assert(Number.isSafeInteger(cycleLimit)&&cycleLimit>0,'--cycles must be a positive integer');
 const strategy=strategies.find(x=>x.id===policy);let decisions=0;const gains=[],cycleResults=[];
 for(let cycle=1;cycle<=cycleLimit;cycle++){
  const target=targetSequence[Math.min(cycle-1,targetSequence.length-1)];
  const beforeTime=state.time;let cycleDecisions=0,constantClicks=0,success=false;
  while(cycleDecisions<10_800){
   decisions++;cycleDecisions++;
   if(canPrestige(state)&&prestigeReward(state)>=target){const before=state.proofs;if(acquireProof(state)){const reward=state.proofs-before;gains.push({cycle,atVirtualMs:state.time,gain:reward,total:state.proofs});cycleResults.push({cycle,success:true,virtualDurationMs:state.time-beforeTime,proofs:state.proofs,gain:reward});const bought=[];for(const id of ['producer-synergy','amplified-reasoning']){const upgrade=proofUpgrades.find(x=>x.id===id);if(upgrade&&!state.proof.upgrades.includes(id)&&state.proofs>=upgrade.cost&&buyProofUpgrade(state,id))bought.push(id);}if(state.proof.upgrades.includes('producer-synergy')&&state.proof.upgrades.includes('amplified-reasoning')){if(state.proofs>=proofUpgrades.find(x=>x.id==='optimization').cost&&buyProofUpgrade(state,'optimization'))bought.push('optimization');for(const upgrade of proofUpgrades){if(upgrade.id==='optimization')continue;if(!state.proof.upgrades.includes(upgrade.id)&&state.proofs>=upgrade.cost&&buyProofUpgrade(state,upgrade.id))bought.push(upgrade.id);}}if(bought.length)cycleResults.at(-1).upgradesPurchased=bought;success=true;break;}}
   if(state.owned.constant===0){while(state.balance<price(state,'constant')&&constantClicks<5){click(state);constantClicks++;}if(state.balance>=price(state,'constant'))buy(state,preview(state,'constant'));}
   const available=candidates(state,strategy).filter(item=>item.affordable&&item.id!=='proof');
   const selected=available.length?chooseAction(available,strategy,state):null;if(selected)buy(state,preview(state,selected.id));
   advance(state,1000);
  }
  if(success)continue;
  if(cycleDecisions>=10_800){cycleResults.push({cycle,success:false,virtualDurationMs:state.time-beforeTime,proofs:state.proofs,units:units(state.balance),rate:derived(state).rate,ownedConstant:state.owned.constant,discoveries:[...state.discoveries],prestigeReward:prestigeReward(state)});break;}
 }
 const study=process.argv.includes('--optimization-study')?(()=>{const buys=[];for(let i=0;i<20&&optimizationEffectiveOutput(state)<1000;i++){const id=['mastery','strengthA','strengthB','capacity'].find(x=>canBuySystemUpgrade(state,x));if(!id)break;if(!buySystemUpgrade(state,id))break;buys.push(id);setAllocation(state,Math.floor(state.proof.sum/2));}return {buys,output:optimizationEffectiveOutput(state),remainingProofs:state.proofs,challengeOneRequirements:challengeRequirements(state,1)};})():undefined;
 const challengeOne=process.argv.includes('--challenge-one')?(()=>{assert(process.argv.includes('--optimization-study'),'--challenge-one requires --optimization-study');assert(targetSequence.length===6&&targetSequence[5]===5000,'--challenge-one requires the six-target sequence ending at 5000');assert.equal(optimizationEffectiveOutput(state)>=1000,true,'Challenge I output gate must be met');assert(startChallenge(state,1),'Challenge I should start legally');const start=state.time,peak=units(state.balance),normal={owned:{...state.owned},discoveries:[...state.discoveries]};let ticks=0,clicks=0,purchases=[];while(ticks<3600&&!canCompleteChallenge(state)){ticks++;if(state.owned.constant===0){while(state.balance<price(state,'constant')&&clicks<5){click(state);clicks++;}if(state.balance>=price(state,'constant'))buy(state,preview(state,'constant'));}if(canCompleteChallenge(state))break;const available=candidates(state,strategy).filter(x=>x.affordable&&x.id!=='proof');const selected=available.length?chooseAction(available,strategy,state):null;if(selected&&buy(state,preview(state,selected.id)))purchases.push(selected.id);advance(state,1000);}const completed=canCompleteChallenge(state);const challengeBalance=units(state.balance);if(completed)assert(completeChallenge(state),'Challenge I completion should record receipt');assert.equal(state.proof.challenges.includes(1),completed);if(completed){assert.deepEqual(state.owned,normal.owned);assert.deepEqual([...state.discoveries],normal.discoveries);}return {started:true,completed,virtualDurationMs:state.time-start,ticks,peakBalance:Math.max(peak,challengeBalance),balanceAtEnd:challengeBalance,choices:purchases,restriction:'Only Constant producers are available.',receipt:state.proof.challenges.includes(1),restoredNormalExpression:completed&&JSON.stringify(state.owned)===JSON.stringify(normal.owned)};})():undefined;
 const weightedStudy=process.argv.includes('--weighted-study')?(()=>{const purchased=buySystemUpgrade(state,'weighted');return {purchased,remainingProofs:state.proofs};})():undefined;
 console.log(JSON.stringify({policy,targets:targetSequence,cycleLimit,cycles:cycleResults,decisions,virtualElapsedMs:state.time,proofs:state.proofs,proofGains:gains,units:units(state.balance),rate:derived(state).rate,optimizationOwned:state.proof.upgrades.includes('optimization'),challengeOneRequirements:challengeRequirements(state,1),...(study?{optimizationStudy:study}:{}),...(challengeOne?{challengeOne}:{}),...(weightedStudy?{weightedStudy}:{})},null,2));
}else console.log(JSON.stringify({policy,firstProofAtVirtualMs:elapsedMs,bought:firstAffordable.id,remainingProofs:state.proofs,challengeOneRequirements:challengeRequirements(state,1)},null,2));
