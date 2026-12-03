import {mkdirSync,writeFileSync} from 'node:fs';
import {amplificationIds,activateConfiguration,config,economyConfigs,discoveryIds,doublingIds,efficiencyIds,producerIds} from './content.ts';
import type {ConfigurationId,EconomyConfiguration,Producer} from './content.ts';
import {advance,amount,buy,click,derived,fresh,preview,price} from './game.ts';
import type {Preview} from './game.ts';
import {units} from './game.ts';

export type StrategyId='efficient-active'|'casual-active'|'producer-focused'|'upgrade-focused'|'semi-idle'|'discovery-focused';
export type Strategy={id:StrategyId;label:string;actionIntervalMs:number;mode:'continuous'|'burst';burstPeriodMs?:number;burstWindowMs?:number;notes:string};
export const strategies:Strategy[]=[
  {id:'efficient-active',label:'Highly efficient active',actionIntervalMs:450,mode:'continuous',notes:'About 2.2 purchase-key presses/sec; prefers production payback and strong rate gains.'},
  {id:'casual-active',label:'Casual active',actionIntervalMs:850,mode:'continuous',notes:'About 1.2 purchase-key presses/sec; favors visible gains and a stable mixed purchase order.'},
  {id:'producer-focused',label:'Producer focused',actionIntervalMs:650,mode:'continuous',notes:'About 1.5 purchase-key presses/sec; favors producers, occasionally buys cost or production upgrades.'},
  {id:'upgrade-focused',label:'Upgrade focused',actionIntervalMs:700,mode:'continuous',notes:'About 1.4 purchase-key presses/sec; favors Amplification, Factor, Exponent and Efficiency.'},
  {id:'semi-idle',label:'Semi-idle bursts',actionIntervalMs:650,mode:'burst',burstPeriodMs:45_000,burstWindowMs:4_000,notes:'About six decisions in a 4-second burst every 45 seconds; passive production accumulates between bursts.'},
  {id:'discovery-focused',label:'Discovery focused',actionIntervalMs:900,mode:'continuous',notes:'About 1.1 purchase-key presses/sec; buys discoveries when affordable, with useful intermediate purchases.'},
];
const MAX_MS=12*60*60*1000;
const CLICK_INTERVAL_MS=250; // Five quick opening clicks at 4 presses/sec.
const round=(n:number,digits=2)=>Number.isFinite(n)?Number(n.toFixed(digits)):null;
function predictionCopy(s:ReturnType<typeof fresh>){return {...s,proof:{...s.proof,upgrades:[...s.proof.upgrades],automation:{...s.proof.automation},knowledgeUpgrades:{...s.proof.knowledgeUpgrades},discoveries:[...s.proof.discoveries],workspace:[...s.proof.workspace],workspaces:Object.fromEntries(Object.entries(s.proof.workspaces).map(([key,value])=>[key,[...value]])),completedProofs:[...s.proof.completedProofs],history:[...s.proof.history],challenges:[...s.proof.challenges],challenge:s.proof.challenge?{...s.proof.challenge}:null},owned:{...s.owned},purchases:{...s.purchases},discoveries:new Set(s.discoveries),amplifications:{...s.amplifications},doublings:new Set(s.doublings),efficiencies:{...s.efficiencies},events:[] as typeof s.events};}

type Candidate={id:Preview['id'];kind:'producer'|'discovery'|'amplification'|'doubling'|'efficiency'|'proof';cost:bigint;affordable:boolean;deltaRate:number;futureSavings:number;payback:number;relativeGain:number;meaningful:boolean;score:number};
function classify(id:Preview['id']):Candidate['kind']{
  if(id==='proof')return 'proof';
  if(producerIds.includes(id as Producer))return 'producer';
  if(discoveryIds.includes(id as any))return 'discovery';
  if(amplificationIds.includes(id as any))return 'amplification';
  if(doublingIds.includes(id as any))return 'doubling';
  return 'efficiency';
}
function allIds():Preview['id'][]{return [...producerIds,...discoveryIds,...amplificationIds,...(config.legacyUpgrades?doublingIds:[]),...efficiencyIds,'proof'];}
function safePreview(s:ReturnType<typeof fresh>,id:Preview['id']){try{return preview(s,id);}catch(error){if(error instanceof RangeError)return {id,count:0,cost:0n,revision:s.revision};throw error;}}
export function candidates(s:ReturnType<typeof fresh>,strategy:Strategy):Candidate[]{
  const rate=derived(s).rate;
  return allIds().flatMap(id=>{
    const p=safePreview(s,id);if(!p.cost)return [];
    const copy=predictionCopy(s);copy.balance=p.cost>copy.balance?p.cost:copy.balance;
    const hypothetical=safePreview(copy,id);if(!hypothetical.cost||!buy(copy,hypothetical))return [];
    const deltaRate=Math.max(0,derived(copy).rate-rate),relativeGain=deltaRate/Math.max(rate,1),cost=units(p.cost),payback=deltaRate>0?cost/deltaRate:Infinity;
    let futureSavings=0;
    if(id in config.efficiency){const producer=config.efficiency[id as keyof typeof config.efficiency].producer;try{const before=price(s,producer),next=predictionCopy(s);next.efficiencies[producer]=Math.min(next.efficiencies[producer]+1,config.efficiency[id as keyof typeof config.efficiency].limit);futureSavings=units(before-price(next,producer));}catch(error){if(!(error instanceof RangeError))throw error;}}
    const kind=classify(id),meaningful=kind==='proof'||kind==='discovery'||deltaRate>0&&(relativeGain>=.01||payback<=25)||kind==='efficiency'&&futureSavings>=cost*.5;
    let score=(deltaRate>0?Math.log1p(deltaRate)/(Math.log1p(cost)+.5):.0001/(Math.sqrt(cost)+1));
    const weights:Record<StrategyId,Record<Candidate['kind'],number>>={
      'efficient-active':{producer:1,discovery:2.6,amplification:1.05,doubling:1.05,efficiency:.85,proof:1000},
      'casual-active':{producer:1.2,discovery:2.3,amplification:1, doubling:.8,efficiency:.75,proof:1000},
      'producer-focused':{producer:2.3,discovery:2.8,amplification:.65,doubling:.5,efficiency:.25,proof:1000},
      'upgrade-focused':{producer:.8,discovery:2.8,amplification:2.7,doubling:1.7,efficiency:1.6,proof:1000},
      'semi-idle':{producer:1.25,discovery:2.4,amplification:1.1,doubling:.8,efficiency:.8,proof:1000},
      'discovery-focused':{producer:.9,discovery:4.5,amplification:1.05,doubling:.8,efficiency:.8,proof:1000},
    };
    score*=weights[strategy.id][kind];
    if(kind==='discovery')score=Math.max(score,weights[strategy.id].discovery/(Math.sqrt(cost)+1));
    if(futureSavings>0)score+=Math.log1p(futureSavings)/(Math.log1p(cost)+.5)*weights[strategy.id][kind];
    if(!meaningful)score*=.35;
    if(kind==='producer'&&['constant','linear','quadratic'].includes(id))score*=1+Math.min(relativeGain,1)*.25;
    return [{id,kind,cost:p.cost,affordable:p.count===1,deltaRate,futureSavings,payback,relativeGain,meaningful,score}];
  });
}
export function chooseAction(available:Candidate[],strategy:Strategy,s:ReturnType<typeof fresh>){
  const score=(items:Candidate[])=>items.sort((a,b)=>b.score-a.score||Number(a.cost-b.cost))[0];
  const discoveries=available.filter(item=>item.kind==='discovery');
  if(strategy.id==='discovery-focused'&&discoveries.length)return score(discoveries);
  if(strategy.id==='casual-active'){
    if(discoveries.length)return score(discoveries);
    const actionable=available.filter(item=>item.kind==='producer'&&item.meaningful);
    if(actionable.length){const owned=producerIds.reduce((sum,id)=>sum+s.purchases[id],0),start=owned%producerIds.length;for(let offset=0;offset<producerIds.length;offset++){const preferred=producerIds[(start+offset)%producerIds.length],match=actionable.find(item=>item.id===preferred);if(match)return match;}}
    return score(available.filter(item=>item.meaningful))??score(available);
  }
  if(strategy.id==='producer-focused'){
    const producers=available.filter(item=>item.kind==='producer'&&item.meaningful);
    if(producers.length)return score(producers);
    if(discoveries.length)return score(discoveries);
    return score(available.filter(item=>['amplification','doubling','efficiency'].includes(item.kind)&&item.meaningful))??score(available);
  }
  if(strategy.id==='upgrade-focused'){
    if(discoveries.length)return score(discoveries);
    const upgrades=available.filter(item=>['amplification','doubling','efficiency'].includes(item.kind)&&item.meaningful);
    if(upgrades.length)return score(upgrades);
    return score(available.filter(item=>['factor','exponent'].includes(String(item.id))&&item.meaningful))??score(available);
  }
  if(discoveries.length&&['efficient-active','semi-idle'].includes(strategy.id)){
    const next=score(discoveries),other=score(available.filter(item=>item.kind!=='discovery'&&item.meaningful));
    if(next&&(!other||next.cost*5n<=other.cost*6n))return next;
  }
  return score(available)??null;
}
function nextPlayerAction(time:number,strategy:Strategy){
  if(strategy.mode==='continuous')return time+strategy.actionIntervalMs;
  const period=strategy.burstPeriodMs!,window=strategy.burstWindowMs!,phase=time%period;
  return phase<window?time+strategy.actionIntervalMs:time+(period-phase)+strategy.actionIntervalMs;
}
function percentiles(values:number[]){if(!values.length)return {median:null,p90:null,p95:null};const sorted=[...values].sort((a,b)=>a-b),at=(q:number)=>sorted[Math.min(sorted.length-1,Math.ceil(q*sorted.length)-1)];return {median:round(at(.5)),p90:round(at(.9)),p95:round(at(.95))};}
function simulation(strategy:Strategy,manualClickIntervalMs:number|null=null){
  const s=fresh(),decisionTimes:number[]=[],meaningfulTimes:number[]=[],meaningfulIds:string[]=[],purchaseIntervals:number[]=[],meaningfulWaits:number[]=[],discoveryTimes:Record<string,number>={};
  let nextClick=manualClickIntervalMs??CLICK_INTERVAL_MS,clicks=0,nextAction=nextPlayerAction(0,strategy),lastTime=0,previousMeaningfulAvailable=false,meaningfulWaitStart:number|null=0,mandatoryMs=0,voluntaryMs=0,guard=0;
  const actionCatalog=(state=s)=>candidates(state,strategy);
  const nearestAffordableMeaningfulMs=(list:Candidate[],rate:number)=>{
    if(rate<=0)return Infinity;let nearest=Infinity;
    for(const item of list){if(item.affordable||!item.meaningful||item.cost<=s.balance)continue;const ms=Math.ceil((Number(item.cost-s.balance)/Number(amount(1)))/rate*1000);if(ms>0&&Number.isFinite(ms))nearest=Math.min(nearest,ms+1);}
    return nearest;
  };
  while(s.time<MAX_MS&&s.proofs<1&&guard++<2_000_000){
    let list=actionCatalog();const meaningfulAvailable=list.some(item=>item.affordable&&item.meaningful);
    if(meaningfulAvailable&&meaningfulWaitStart!==null){meaningfulWaits.push(s.time-meaningfulWaitStart);meaningfulWaitStart=null;}
    else if(!meaningfulAvailable&&meaningfulWaitStart===null)meaningfulWaitStart=s.time;
    previousMeaningfulAvailable=meaningfulAvailable;
    const rate=derived(s).rate,availableWait=nearestAffordableMeaningfulMs(list,rate);
    let eventTime=Math.min(nextClick, nextAction, s.time+availableWait, MAX_MS);
    if(!Number.isFinite(eventTime)||eventTime<=s.time)eventTime=Math.min(s.time+1,MAX_MS);
    const elapsed=eventTime-s.time;
    if(previousMeaningfulAvailable)voluntaryMs+=elapsed;else mandatoryMs+=elapsed;
    advance(s,elapsed);lastTime=s.time;
    if(s.time===nextClick){click(s);clicks++;nextClick=manualClickIntervalMs===null?(clicks<5?nextClick+CLICK_INTERVAL_MS:Infinity):nextClick+manualClickIntervalMs;}
    if(s.time===nextAction){decisionTimes.push(s.time);list=actionCatalog();const available=list.filter(item=>item.affordable);if(available.length){
        const best=chooseAction(available,strategy,s);
        if(best){const purchased=buy(s,preview(s,best.id));if(purchased){if(best.kind==='discovery')discoveryTimes[String(best.id)]=s.time;if(best.meaningful){if(meaningfulTimes.length)purchaseIntervals.push((s.time-meaningfulTimes.at(-1)!)/1000);meaningfulTimes.push(s.time);meaningfulIds.push(String(best.id));}}}
      }
      nextAction=nextPlayerAction(s.time,strategy);
    }
    list=actionCatalog();const nowMeaningful=list.some(item=>item.affordable&&item.meaningful);
    if(nowMeaningful&&meaningfulWaitStart!==null){meaningfulWaits.push(s.time-meaningfulWaitStart);meaningfulWaitStart=null;}
    else if(!nowMeaningful&&meaningfulWaitStart===null)meaningfulWaitStart=s.time;
    previousMeaningfulAvailable=nowMeaningful;
  }
  if(meaningfulWaitStart!==null&&s.time>meaningfulWaitStart)meaningfulWaits.push(s.time-meaningfulWaitStart);
  const elapsed=s.time,lastMeaningful=meaningfulTimes.at(-1)??0,rate=derived(s).rate;
  const noMeaningfulAt=[10,15,30,60].map(seconds=>({seconds,count:meaningfulWaits.filter(ms=>ms>seconds*1000).length}));
  const eventCounts:Record<string,number>={};for(const e of s.events){if(e.kind==='purchase')eventCounts[e.id]=(eventCounts[e.id]??0)+1;}
  return {strategy:strategy.id,strategyLabel:strategy.label,assumptions:strategy.notes,manualClickIntervalMs,manualClicksPerSecond:manualClickIntervalMs===null?null:round(1000/manualClickIntervalMs,2),completed:s.proofs>0,elapsedMs:elapsed,completionMinutes:round(elapsed/60_000),clicks,actions:decisionTimes.length,engineEvents:s.events.length,owned:s.owned,purchases:s.purchases,amplifications:s.amplifications,doublings:[...s.doublings],efficiencies:s.efficiencies,discoveryTimesMs:discoveryTimes,discoveryTimesMinutes:Object.fromEntries(Object.entries(discoveryTimes).map(([k,v])=>[k,round(v/60_000)])),purchaseCounts:eventCounts,meaningfulPurchaseCount:meaningfulTimes.length,meaningfulPurchaseIntervalsSeconds:percentiles(purchaseIntervals),longestMeaningfulPurchaseGapSeconds:meaningfulTimes.length>1?round(Math.max(...purchaseIntervals)):null,mandatoryWaitMs:mandatoryMs,mandatoryWaitPercent:elapsed?round(mandatoryMs/elapsed*100,1):0,voluntaryActionAvailableMs:voluntaryMs,voluntaryActionAvailablePercent:elapsed?round(voluntaryMs/elapsed*100,1):0,longestMandatoryWaitSeconds:round(Math.max(0,...meaningfulWaits)/1000),mandatoryWaitPeriods:meaningfulWaits.length,mandatoryWaitsOver:noMeaningfulAt,finalIdleToProofSeconds:round((elapsed-lastMeaningful)/1000),finalRate:round(rate),finalBalance:units(s.balance),completedAtProof:s.proofs>0};
}

function runProfile(profile:EconomyConfiguration,subset:Strategy[],manualClickIntervalMs:number|null=null){const previous=config;activateConfiguration(profile);try{return subset.map(strategy=>simulation(strategy,manualClickIntervalMs));}finally{activateConfiguration(previous);}}
function candidateScore(result:ReturnType<typeof simulation>){return result.mandatoryWaitPercent*10+(result.longestMandatoryWaitSeconds??MAX_MS/1000)*.35+(result.completionMinutes??10_000)*.08+(result.meaningfulPurchaseIntervalsSeconds.p95??0)*.25;}
function candidatePacingScore(result:ReturnType<typeof simulation>){
  // Exploratory score that penalizes runaway click volume and implausibly short clears.
  const purchases=Object.values(result.purchaseCounts).reduce((sum,count)=>sum+count,0);
  return result.mandatoryWaitPercent*2+(result.longestMandatoryWaitSeconds??MAX_MS/1000)*.25+(result.completionMinutes??10_000)*.15+Math.max(0,purchases-150)*.35;
}
function profileSummary(profile:EconomyConfiguration,results:ReturnType<typeof simulation>[]){return {id:profile.id,label:profile.label,producers:Object.fromEntries(producerIds.map(id=>[id,{baseCost:profile.producers[id].baseCost,growth:profile.producers[id].growth}])),discoveries:Object.fromEntries(discoveryIds.map(id=>[id,profile.discoveries[id].cost])),amplification:Object.fromEntries(amplificationIds.map(id=>[id,{baseCost:profile.amplification[id].baseCost,growth:profile.amplification[id].growth,effect:profile.amplification[id].multiplier}])),efficiency:Object.fromEntries(efficiencyIds.map(id=>[id,{baseCost:profile.efficiency[id].baseCost,discount:profile.efficiency[id].discount}])),strategyResults:results};}

export function simulateAll(){
  const original=economyConfigs.original,initial=economyConfigs['initial-playtest'],candidateIds:ConfigurationId[]=['smooth-active','active-idle','strategic'];
  const comparisonProfiles=[original,initial,...candidateIds.map(id=>economyConfigs[id])];
  const comparison=comparisonProfiles.map(profile=>{console.log(`Simulating six strategies · ${profile.label}`);return profileSummary(profile,runProfile(profile,strategies));});

  // Focused grid over the three parameters with the largest direct early/midgame effects.
  const sweep=[] as {profile:EconomyConfiguration;result:ReturnType<typeof simulation>;score:number}[];
  let gridIndex=0;for(const effect of [1.25,1.4,1.5,1.6,1.75,2])for(const costGrowth of [1.75,2,2.25,2.5,2.75,3,4])for(const discount of [.15,.25,.4]){
    console.log(`Parameter grid ${++gridIndex}/126 · multiplier ${effect} · cost scale ${costGrowth} · efficiency ${Math.round(discount*100)}%`);
    const profile=structuredClone(initial);profile.label=`Sweep ×${effect} / ${costGrowth} / ${Math.round(discount*100)}%`;
    for(const id of amplificationIds){profile.amplification[id].multiplier=effect;profile.amplification[id].growth=costGrowth;}
    for(const id of efficiencyIds)profile.efficiency[id].discount=discount;
    const result=runProfile(profile,[strategies[0]])[0];sweep.push({profile,result,score:candidateScore(result)});
  }
  sweep.sort((a,b)=>a.score-b.score);
  const pacingSweep=[...sweep].sort((a,b)=>candidatePacingScore(a.result)-candidatePacingScore(b.result));
  // Refine around the strongest three grid points with smaller changes to cost and effect.
  const refinements=[] as typeof sweep;
  let refinementIndex=0;for(const item of sweep.slice(0,3)){
    for(const effectShift of [-.05,0,.05])for(const costShift of [-.1,0,.1]){
      if(effectShift===0&&costShift===0)continue;
      console.log(`Targeted refinement ${++refinementIndex}/24`);
      const profile=structuredClone(item.profile);profile.label=`Refine ×${round(profile.amplification.constantAmplification.multiplier+effectShift,2)} / ${round(profile.amplification.constantAmplification.growth+costShift,2)} / ${Math.round(profile.efficiency.constantEfficiency.discount*100)}%`;
      for(const id of amplificationIds){profile.amplification[id].multiplier=round(profile.amplification[id].multiplier+effectShift,2)!;profile.amplification[id].growth=round(profile.amplification[id].growth+costShift,2)!;}
      const result=runProfile(profile,[strategies[0]])[0];refinements.push({profile,result,score:candidateScore(result)});
    }
  }
  refinements.sort((a,b)=>a.score-b.score);
  const finalistCandidates=[...new Map([...sweep.slice(0,3),...refinements.slice(0,3),...pacingSweep.slice(0,3)].map(x=>[x.profile.label,x.profile])).values()];
  const finalists=finalistCandidates;
  const finalistResults=finalists.map(profile=>profileSummary(profile,runProfile(profile,strategies)));
  return {generatedAt:new Date().toISOString(),publicGameVersion:initial.gameVersion,methodology:{engine:'same engine/game.ts preview, buy, advance, derived, price and content.ts configuration as the playable app',maxRunHours:MAX_MS/3_600_000,openingManualClicks:{count:5,intervalMs:CLICK_INTERVAL_MS,ratePerSecond:1000/CLICK_INTERVAL_MS},meaningfulPurchaseRule:'A meaningful purchase is a discovery, Proof, a positive production increase at least 1% of current rate or with <=25s payback, or an Efficiency purchase that saves at least half its cost on the next producer.',idleRule:'Mandatory wait counts only when no meaningful purchase is affordable; time when a meaningful purchase is available but the strategy does not act is tracked separately.',exploratoryPacingLens:'A second exploratory ranking penalizes clears under 15 minutes and more than 150 total purchases. This is a diagnostic, not an automatic balance decision.',simulationAssumptions:strategies.map(({id,label,actionIntervalMs,mode,burstPeriodMs,burstWindowMs,notes})=>({id,label,keypressesPerSecond:round(1000/actionIntervalMs,2),actionIntervalMs,mode,burstPeriodMs,burstWindowMs,notes})),limitations:['Heuristic strategies are deterministic behavioral models, not observed humans.','Strategy priorities are simplified; results measure broad pacing and are not predictive of player choices.','The 1%/25-second meaningful-action threshold is a declared heuristic and affects idle percentages.','Keypress intervals model one manual purchase action; they do not assume automated purchasing.','The initial playtest economy is the deployed default. Simulation candidates are developer-only and are not selected as the player default.']},configurationComparison:comparison,parameterSweep:{grid:{amplificationMultipliers:[1.25,1.4,1.5,1.6,1.75,2],amplificationCostScaling:[1.75,2,2.25,2.5,2.75,3,4],efficiencyDiscounts:[.15,.25,.4],runs:sweep.length},topConfigurations:sweep.slice(0,10).map(x=>({label:x.profile.label,score:round(x.score,2),configuration:profileSummary(x.profile,[x.result])})),targetedRefinement:{evaluated:refinements.length,best:refinements.slice(0,6).map(x=>({label:x.profile.label,score:round(x.score,2),strategyResults:[x.result]}))},pacingCandidates:pacingSweep.slice(0,6).map(x=>({label:x.profile.label,score:round(candidatePacingScore(x.result),2),configuration:profileSummary(x.profile,[x.result])}))},finalistConfigurations:finalistResults};
}

export function simulateEfficiencyClickComparison(){
  const base=economyConfigs['initial-playtest'];
  const clickScenarios=[{id:'opening-only',label:'Five opening clicks only',interval:null},{id:'continuous-1-click-sec',label:'Continuous manual clicking at 1/sec',interval:1000},{id:'continuous-2-clicks-sec',label:'Continuous manual clicking at 2/sec',interval:500},{id:'continuous-4-clicks-sec',label:'Continuous manual clicking at 4/sec',interval:250}];
  const results=[];
  for(const discount of [.25,.5]){
    const profile=structuredClone(base);profile.label=`Efficiency ${Math.round(discount*100)}%`;
    for(const id of efficiencyIds)profile.efficiency[id].discount=discount;
    for(const scenario of clickScenarios){
      const result=runProfile(profile,[strategies[0]],scenario.interval)[0];
      results.push({efficiencyDiscount:discount,scenario:scenario.id,scenarioLabel:scenario.label,result});
    }
  }
  return {publicGameVersion:base.gameVersion,productionEconomy:'initial-playtest',runs:results,assumptions:['All five one-time producer efficiency discounts are changed together from 25% to 50%; all other game values remain the same.','The opening-only case preserves the prior five clicks at 250 ms intervals.','Continuous tap scenarios model one intentional +1 Unit click every 500 ms or 250 ms from the start until first Proof; this is an upper-bound input pattern that ignores fatigue and breaks.','Purchase decisions remain the efficient-active strategy at 450 ms intervals.','The simulator runs the same game engine and does not modify the playable economy.']};
}

export function simulateBasicFirstProof(){
  const result=runProfile(economyConfigs['initial-playtest'],[strategies[0]])[0];
  return {scope:'fresh Expression save through first Proof prestige',simulationModel:result,engine:'same preview/buy/advance/click and current initial-playtest configuration used by the game'};
}

if(process.argv[1]?.endsWith('simulate.ts')){
  const result=simulateAll();mkdirSync('results',{recursive:true});writeFileSync('results/active-progression-v0.02-proof.json',JSON.stringify(result,null,2));
  console.log('Progression comparison (same engine; sub-25m run cap is 12h virtual time)');
  for(const profile of result.configurationComparison){const efficient=profile.strategyResults.find(x=>x.strategy==='efficient-active')!,casual=profile.strategyResults.find(x=>x.strategy==='casual-active')!;console.log(`${profile.label.padEnd(48)} efficient ${String(efficient.completionMinutes??'—').padStart(6)} min · mandatory ${String(efficient.mandatoryWaitPercent).padStart(5)}%/${String(efficient.longestMandatoryWaitSeconds).padStart(6)}s · casual ${String(casual.completionMinutes??'—').padStart(6)} min · ${casual.mandatoryWaitPercent}% mandatory`);}
  console.log(`Grid: ${result.parameterSweep.grid.runs} configs; targeted candidates: ${result.parameterSweep.targetedRefinement.evaluated}. Detailed results: results/active-progression-v0.02-proof.json`);
}
