/**
 * Deterministic opening audit. This is intentionally limited to the fresh
 * Expression -> first Proof transition: it does not fake the authored Proof
 * choices/challenges or claim a full-game run. All currency starts from fresh().
 * Virtual elapsed time is exact engine time; user-action intervals are modeled.
 */
import {advance,amount,buy,click,derived,fresh,preview,units} from '../engine/game.ts';
import {candidates,chooseAction,strategies} from '../engine/simulate.ts';
import {pathToFileURL} from 'node:url';

const capMs=12*60*60*1000,openingClickMs=250;
function nextAction(time,strategy){
  if(strategy.mode==='continuous')return time+strategy.actionIntervalMs;
  const period=strategy.burstPeriodMs,window=strategy.burstWindowMs,phase=time%period;
  return phase<window?time+strategy.actionIntervalMs:time+(period-phase)+strategy.actionIntervalMs;
}
function round(n){return Number.isFinite(n)?Number(n.toFixed(2)):null;}
function run(strategyId){
  const strategy=strategies.find(x=>x.id===strategyId);if(!strategy)throw Error(`Unknown policy ${strategyId}`);
  const s=fresh(),counts={},meaningful=[],gaps=[],clickTimes=[],mandatoryWaits=[];let nextClick=openingClickMs,clicks=0,nextDecision=nextAction(0,strategy),waitingStart=0,mandatoryMs=0,voluntaryMs=0,decisionCount=0,guard=0;
  const catalog=()=>candidates(s,strategy);
  while(s.time<capMs&&s.proofs<1&&guard++<2_000_000){
    const list=catalog(),hasAffordable=list.some(x=>x.affordable&&x.meaningful),rate=derived(s).rate;
    if(hasAffordable&&waitingStart!==null){mandatoryWaits.push(s.time-waitingStart);waitingStart=null;}else if(!hasAffordable&&waitingStart===null)waitingStart=s.time;
    let nextMeaningful=Infinity;
    if(rate>0)for(const item of list){if(item.meaningful&&item.cost>s.balance){const wait=Math.ceil(Number(item.cost-s.balance)/Number(amount(1))/rate*1000);if(wait>0)nextMeaningful=Math.min(nextMeaningful,s.time+wait+1);}}
    const event=Math.min(nextClick,nextDecision,nextMeaningful,capMs);if(!Number.isFinite(event)||event<=s.time)break;
    const elapsed=event-s.time;if(hasAffordable)voluntaryMs+=elapsed;else mandatoryMs+=elapsed;advance(s,elapsed);
    if(s.time===nextClick){click(s);clicks++;clickTimes.push(s.time);nextClick=clicks<5?nextClick+openingClickMs:Infinity;}
    if(s.time===nextDecision){
      decisionCount++;const freshList=catalog().filter(x=>x.affordable);const selected=freshList.length?chooseAction(freshList,strategy,s):null;
      if(selected&&buy(s,preview(s,selected.id))){counts[selected.id]=(counts[selected.id]??0)+1;if(selected.meaningful){if(meaningful.length)gaps.push((s.time-meaningful.at(-1).time)/1000);meaningful.push({time:s.time,id:selected.id});}}
      nextDecision=nextAction(s.time,strategy);
    }
    const after=catalog().some(x=>x.affordable&&x.meaningful);if(after&&waitingStart!==null){mandatoryWaits.push(s.time-waitingStart);waitingStart=null;}else if(!after&&waitingStart===null)waitingStart=s.time;
  }
  const total=Object.values(counts).reduce((a,b)=>a+b,0);
  return {state:s,policy:strategyId,startingState:'fresh() (zero Units, no unlocked content, no Proof)',timeModel:'engine advance() exact virtual milliseconds; decisions follow the policy intervals; first five clicks modeled at 250ms, then none',completion:s.proofs>0,elapsedMs:s.time,elapsedMinutes:round(s.time/60_000),manualClicks:clicks,purchaseDecisions:decisionCount,purchasesMade:total,meaningfulPurchases:meaningful.length,meaningfulPurchaseIds:[...new Set(meaningful.map(x=>x.id))],purchaseCounts:counts,meaningfulActionTimesMinutes:meaningful.slice(0,12).map(x=>({minute:round(x.time/60_000),action:x.id})),meaningfulGapSeconds:{median:round(gaps.sort((a,b)=>a-b)[Math.floor(gaps.length/2)]??0),max:round(Math.max(0,...gaps))},mandatoryWaitMs:mandatoryMs,mandatoryWaitPercent:round(mandatoryMs/Math.max(1,s.time)*100),voluntaryActionAvailableMs:voluntaryMs,mandatoryWaitPeriods:mandatoryWaits.length,longestMandatoryWaitSeconds:round(Math.max(0,...mandatoryWaits)/1000),firstProofs:s.proofs,endingBalance:units(s.balance),endingRate:round(derived(s).rate)};
}
export {run};

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result={scope:'fresh Expression to first Proof only',unverified:'No claim of natural Proof-to-Algebra or full-game completion; see docs/development/Full_Run_Playability_Audit.md',runs:[run('efficient-active'),run('semi-idle')].map(({state,...summary})=>summary)};
  console.log(JSON.stringify(result,null,2));
}
