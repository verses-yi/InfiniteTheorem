// Isolated Expression V2.1 balance model. This file does not import or change the playable engine.
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

const milestones=[
  {id:'foundation',name:'Foundation',at:0,unlock:'a'},
  {id:'foundationEfficiency',name:'Foundation Efficiency',at:25,unlock:'a cost reduction'},
  {id:'addition',name:'Addition',at:100,unlock:'b'},
  {id:'coefficients',name:'Coefficients',at:150,unlock:'β = 5 and Beta Refinement'},
  {id:'secondaryEfficiency',name:'Secondary Efficiency',at:500,unlock:'b cost reduction'},
  {id:'summation',name:'Summation',at:2500,unlock:'Batch Acquisition'},
  {id:'multiplication',name:'Multiplication',at:10000,unlock:'κab and Interaction Refinement'},
  {id:'repeatedOperations',name:'Repeated Operations',at:25000,unlock:'Foundation Automation'},
  {id:'distribution',name:'Distribution',at:100000,unlock:'c and expression-wide amplification'},
  {id:'dimensionalEfficiency',name:'Dimensional Efficiency',at:250000,unlock:'c cost reduction'},
  {id:'advancedRepeatedOperations',name:'Advanced Repeated Operations',at:500000,unlock:'Secondary Automation'},
  {id:'exponentiation',name:'Exponentiation',at:1000000,unlock:'q = 1 and Exponent Refinement'},
  {id:'advancedAutomation',name:'Advanced Automation',at:2500000,unlock:'automated bulk purchasing'},
  {id:'expressionMastery',name:'Expression Mastery',at:10000000,unlock:'Expression completion'},
];
const upgradeSpecs={
  beta:{name:'Beta Refinement',gate:'coefficients',base:75,growth:1.55,max:30,effect:'β + 0.5'},
  kappa:{name:'Interaction Refinement',gate:'multiplication',base:5000,growth:1.70,max:25,effect:'κ + 0.05'},
  q:{name:'Exponent Refinement',gate:'exponentiation',base:250000,growth:2,max:20,effect:'q + 0.05'},
  effA:{name:'Foundation Efficiency',gate:'foundationEfficiency',base:20,growth:1.8,max:10,effect:'a cost × 0.95'},
  effB:{name:'Secondary Efficiency',gate:'secondaryEfficiency',base:250,growth:1.8,max:10,effect:'b cost × 0.95'},
  effC:{name:'Dimensional Efficiency',gate:'dimensionalEfficiency',base:75000,growth:2,max:10,effect:'c cost × 0.95'},
  batch:{name:'Batch Acquisition',gate:'summation',cost:1500,effect:'Unlocks Buy Max'},
  autoA:{name:'Foundation Automation',gate:'repeatedOperations',cost:15000,effect:'Buys one a every 10 seconds'},
  autoB:{name:'Secondary Automation',gate:'advancedRepeatedOperations',cost:250000,effect:'Buys one b every 10 seconds'},
  autoBulk:{name:'Advanced Automation',gate:'advancedAutomation',cost:1000000,effect:'Select Buy 1 or Buy Max for automated a and b'},
  speedA:{name:'Foundation Automation Speed',gate:'autoA',base:5000,growth:2.5,max:5,effect:'Shorter a automation interval'},
  speedB:{name:'Secondary Automation Speed',gate:'autoB',base:100000,growth:2.5,max:5,effect:'Shorter b automation interval'},
};
const speedIntervals=[10,8,6,4,2,1];
const defaultConfig={
  costs:{a:{base:3,growth:1.12,index:s=>s.levels.a-1,discount:'effA'},b:{base:40,growth:1.15,index:s=>s.levels.b,discount:'effB'},c:{base:50000,growth:1.40,index:s=>s.levels.c,discount:'effC'}},
  maxLevels:{a:500,b:300,c:150},milestoneMetric:'earned',milestoneProtection:'none',reserve:0,
  milestoneThresholds:{},
};
const pacedThresholds={foundation:0,foundationEfficiency:25,addition:400,coefficients:600,secondaryEfficiency:2500,summation:8000,multiplication:20000,repeatedOperations:50000,distribution:250000,dimensionalEfficiency:750000,advancedRepeatedOperations:1500000,exponentiation:3000000,advancedAutomation:6000000,expressionMastery:12000000};
const targetThresholds={foundation:0,foundationEfficiency:25,addition:400,coefficients:600,secondaryEfficiency:2500,summation:8000,multiplication:20000,repeatedOperations:50000,distribution:150000,dimensionalEfficiency:400000,advancedRepeatedOperations:1000000,exponentiation:2000000,advancedAutomation:4000000,expressionMastery:8000000};
const target7Thresholds={...targetThresholds,expressionMastery:7000000};
const policyNames=['first-time','regular','optimized','variable-focused','coefficient-focused','efficiency-focused','buy-max-focused','automation-focused','semi-idle','milestone-prioritizing','spend-most'];
const copy=s=>({...s,levels:{...s.levels},upgrades:{...s.upgrades},milestones:new Set(s.milestones),events:[...s.events]});
const ceil=n=>Math.ceil(n-1e-10);

function fresh(config=defaultConfig){
  const s={time:0,balance:0,earned:0,levels:{a:1,b:0,c:0},beta:1,kappa:0,q:1,upgrades:{},milestones:new Set(['foundation']),events:[],interval:{a:10,b:10},nextAuto:{a:Infinity,b:Infinity},reserve:config.reserve,config,firstManual:null,lastManual:null,manualActions:0,manualLevels:0,attempts:0,autoActions:0,autoLevels:0,autoAttempts:0,completed:false,unlocks:{foundation:0}};
  log(s,'milestone','foundation',{name:'Foundation',unlock:'a',target:0,metric:'start'});return s;
}
function production(s){
  const stage=s.milestones;
  let expression=s.levels.a;
  if(stage.has('addition'))expression+=s.levels.b;
  if(stage.has('coefficients'))expression=s.levels.a+s.beta*s.levels.b;
  if(stage.has('multiplication'))expression+=s.kappa*s.levels.a*s.levels.b;
  if(stage.has('distribution'))expression*=1+s.levels.c;
  if(stage.has('exponentiation'))expression=(1+s.levels.c)**s.q*(s.levels.a+s.beta*s.levels.b+(stage.has('multiplication')?s.kappa*s.levels.a*s.levels.b:0));
  if(!Number.isFinite(expression)||expression<0)throw new RangeError('Invalid V2.1 production result');
  return expression;
}
function variableAvailable(s,id){return id==='a'||(id==='b'&&s.milestones.has('addition'))||(id==='c'&&s.milestones.has('distribution'));}
function variableCost(s,id,level=s.levels[id]){
  const spec=s.config.costs[id],index=spec.index(s),discount=s.upgrades[spec.discount]??0;
  return Math.max(1,ceil(spec.base*spec.growth**index*.95**discount));
}
function upgradeGateOpen(s,id){const gate=upgradeSpecs[id].gate;return s.milestones.has(gate)||gate==='autoA'&&s.upgrades.autoA||gate==='autoB'&&s.upgrades.autoB;}
function upgradeLevel(s,id){return s.upgrades[id]??0;}
function upgradeCost(s,id){const spec=upgradeSpecs[id];return spec.cost??ceil(spec.base*spec.growth**upgradeLevel(s,id));}
function upgradeAvailable(s,id){
  if(!upgradeGateOpen(s,id))return false;
  const spec=upgradeSpecs[id];
  if(spec.max!==undefined&&upgradeLevel(s,id)>=spec.max)return false;
  if(spec.cost!==undefined&&s.upgrades[id])return false;
  return true;
}
function log(s,kind,id,detail={}){s.events.push({time:+s.time.toFixed(3),kind,id,balance:+s.balance.toFixed(3),earned:+s.earned.toFixed(3),rate:+production(s).toFixed(3),levels:{...s.levels},...detail});}
function latchMilestones(s){
  const metric=s.config.milestoneMetric==='balance'?s.balance:s.earned;
  for(const milestone of milestones){
    const target=s.config.milestoneThresholds[milestone.id]??milestone.at;
    if(!s.milestones.has(milestone.id)&&metric>=target){
      s.milestones.add(milestone.id);s.unlocks[milestone.id]=s.time;
      if(milestone.id==='coefficients')s.beta=5;
      if(milestone.id==='multiplication')s.kappa=.1;
      log(s,'milestone',milestone.id,{name:milestone.name,unlock:milestone.unlock,target,metric:s.config.milestoneMetric});
    }
  }
  if(s.milestones.has('expressionMastery')&&!s.completed){s.completed=true;log(s,'completion','Expression Mastery');}
}
function purchaseUpgrade(s,id,source='manual'){
  if(!upgradeAvailable(s,id))return false;
  const cost=upgradeCost(s,id),reserve=source==='automation'?automationReserve(s):0;
  if(s.balance+1e-9<cost+reserve)return false;
  const before=production(s);s.balance-=cost;
  if(upgradeSpecs[id].cost!==undefined)s.upgrades[id]=1;else s.upgrades[id]=upgradeLevel(s,id)+1;
  if(id==='beta')s.beta=5+.5*s.upgrades.beta;
  if(id==='kappa')s.kappa=.1+.05*s.upgrades.kappa;
  if(id==='q')s.q=1+.05*s.upgrades.q;
  if(id==='autoA')s.nextAuto.a=s.time+s.interval.a;
  if(id==='autoB')s.nextAuto.b=s.time+s.interval.b;
  if(id==='speedA'){s.interval.a=speedIntervals[s.upgrades.speedA];s.nextAuto.a=s.time+s.interval.a;}
  if(id==='speedB'){s.interval.b=speedIntervals[s.upgrades.speedB];s.nextAuto.b=s.time+s.interval.b;}
  const after=production(s);log(s,source==='automation'?'automation-upgrade':'upgrade',id,{name:upgradeSpecs[id].name,cost,before:+before.toFixed(3),after:+after.toFixed(3),level:upgradeLevel(s,id)});latchMilestones(s);return true;
}
function purchaseVariable(s,id,mode='one',source='manual'){
  if(!variableAvailable(s,id))return 0;
  const reserve=source==='automation'?automationReserve(s):0;let total=0,count=0;
  const max=mode==='max'?s.config.maxLevels[id]-s.levels[id]:1;
  while(count<max){const cost=variableCost(s,id);if(s.balance-total+1e-9<cost+reserve)break;total+=cost;count++;s.levels[id]++;}
  if(!count)return 0;
  const before=production(s);s.levels[id]-=count;s.balance-=total;s.levels[id]+=count;
  const after=production(s);log(s,source==='automation'?'automation-purchase':'purchase',id,{quantity:count,mode,cost:total,before:+before.toFixed(3),after:+after.toFixed(3),resultingValue:s.levels[id]});latchMilestones(s);return count;
}
function nextMilestone(s){return milestones.find(m=>!s.milestones.has(m.id));}
function milestoneTarget(s,m){return s.config.milestoneThresholds[m.id]??m.at;}
function automationReserve(s){
  let reserve=s.reserve;
  if(s.config.milestoneProtection==='next-balance'&&s.config.milestoneMetric==='balance'){
    const next=nextMilestone(s);if(next)reserve=Math.max(reserve,milestoneTarget(s,next));
  }
  return reserve;
}
function offers(s){
  const list=[];
  for(const id of ['a','b','c'])if(variableAvailable(s,id)&&s.levels[id]<s.config.maxLevels[id]){const cost=variableCost(s,id);if(s.balance>=cost)list.push({id,type:'variable',cost});}
  for(const id of Object.keys(upgradeSpecs))if(upgradeAvailable(s,id)){const cost=upgradeCost(s,id);if(s.balance>=cost)list.push({id,type:'upgrade',cost});}
  return list;
}
function projectedGain(s,item){
  const baseline=production(s),t=copy(s);
  if(item.type==='variable')t.levels[item.id]++;
  else {t.upgrades[item.id]=upgradeLevel(t,item.id)+1;if(item.id==='beta')t.beta+=.5;if(item.id==='kappa')t.kappa+=.05;if(item.id==='q')t.q+=.05;}
  return Math.max(0,production(t)-baseline);
}
function recommendedVariable(s){
  if(variableAvailable(s,'b')&&s.levels.b<3)return 'b';
  if(variableAvailable(s,'c')&&s.levels.c<1)return 'c';
  if(variableAvailable(s,'b')&&s.levels.b<8)return 'b';
  return 'a';
}
function choose(s,policy){
  const items=offers(s);if(!items.length)return null;
  const by=id=>items.find(item=>item.id===id);
  const utilityOrder=['batch','autoA','speedA','autoB','speedB','autoBulk'];
  const utility=utilityOrder.find(id=>by(id));
  const productionUpgrade=['beta','kappa','q'].filter(id=>by(id));
  const efficiency=['effA','effB','effC'].filter(id=>by(id));
  const variables=['a','b','c'].filter(id=>by(id));
  if(policy==='first-time'){
    const target=recommendedVariable(s);if(by(target))return by(target);
    const lowUpgrade=items.filter(i=>i.type==='upgrade').sort((a,b)=>a.cost-b.cost)[0];
    return lowUpgrade??items.filter(i=>i.type==='variable').sort((a,b)=>a.cost-b.cost)[0]??items[0];
  }
  if(policy==='automation-focused'){
    const priority=['batch','autoA','speedA','autoB','speedB','autoBulk'];
    for(const id of priority)if(by(id))return by(id);
  }
  if(policy==='buy-max-focused'){
    if(by('batch'))return by('batch');
    const target=recommendedVariable(s);if(by(target))return by(target);
  }
  if(policy==='efficiency-focused'&&efficiency.length){return efficiency.sort((a,b)=>by(a).cost-by(b).cost).map(id=>by(id))[0];}
  if(policy==='coefficient-focused'){
    if(by('beta'))return by('beta');if(by('kappa'))return by('kappa');if(by('q'))return by('q');
    if(by('b'))return by('b');
  }
  if(policy==='variable-focused'){
    const target=recommendedVariable(s);if(by(target))return by(target);
  }
  if(policy==='milestone-prioritizing'){
    const milestone=nextMilestone(s);
    if(milestone&&s.config.milestoneMetric==='balance'){
      const threshold=milestoneTarget(s,milestone),closest=items.filter(i=>i.type==='variable').sort((a,b)=>a.cost-b.cost)[0];
      if(s.balance< threshold && s.balance-(closest?.cost??0)<Math.max(0,threshold-s.balance)*.25)return null;
    }
  }
  if(policy==='spend-most')return items.sort((a,b)=>b.cost-a.cost)[0];
  if(policy==='regular'){
    if(utility)return by(utility);
    const target=recommendedVariable(s);if(by(target))return by(target);
  }
  if(policy==='semi-idle'&&utility)return by(utility);
  if(policy==='optimized'&&utility)return by(utility);
  if(policy==='optimized'||policy==='regular'||policy==='semi-idle'||policy==='milestone-prioritizing'||policy==='buy-max-focused'||policy==='automation-focused'){
    const candidates=items.map(item=>({...item,score:projectedGain(s,item)/Math.max(item.cost,1)})).sort((a,b)=>b.score-a.score);
    const positive=candidates.find(item=>item.score>0);
    if(positive)return items.find(item=>item.id===positive.id);
  }
  if(policy==='efficiency-focused'&&efficiency.length)return by(efficiency[0]);
  return items.filter(i=>i.type==='variable').sort((a,b)=>a.cost-b.cost)[0]??items[0];
}
function waitInterval(s,id){return speedIntervals[s.upgrades[id==='a'?'speedA':'speedB']??0];}
function autoStep(s){
  let actions=0;
  for(const id of ['a','b']){
    const autoId=id==='a'?'autoA':'autoB';if(!s.upgrades[autoId]||s.time+1e-8<s.nextAuto[id])continue;
    s.autoAttempts++;const mode=s.upgrades.autoBulk&&s.upgrades.batch?'max':'one';
    const count=purchaseVariable(s,id,mode,'automation');
    if(count){s.autoActions++;s.autoLevels+=count;actions++;}
    s.nextAuto[id]+=waitInterval(s,id);
  }
  return actions;
}
function nextBoundary(s,nextClick,maxTime){
  const rate=production(s);let next=Math.min(maxTime,nextClick);
  if(s.upgrades.autoA)next=Math.min(next,s.nextAuto.a);
  if(s.upgrades.autoB)next=Math.min(next,s.nextAuto.b);
  if(rate>0){
    const nextM=nextMilestone(s);if(nextM){const metric=s.config.milestoneMetric==='balance'?s.balance:s.earned;const delta=milestoneTarget(s,nextM)-metric;if(delta>1e-8)next=Math.min(next,s.time+delta/rate);}
  }
  return Math.max(s.time+1e-6,next);
}
function recordGap(s){if(s.lastManual!==null)s.maxManualGap=Math.max(s.maxManualGap??0,s.time-s.lastManual);}
function simulate(policy,options={}){
  const config={...defaultConfig,...options};const s=fresh(config);const clickEvery=policy==='first-time'?5:policy==='regular'?2:policy==='optimized'?1:policy==='semi-idle'?30:policy==='milestone-prioritizing'?4:3;
  let nextClick=clickEvery,guard=0;
  while(!s.completed&&s.time<30*24*3600&&guard++<2_000_000){
    const before=s.time,next=nextBoundary(s,nextClick,30*24*3600),dt=next-before,rate=production(s);
    s.balance+=rate*dt;s.earned+=rate*dt;s.time=next;latchMilestones(s);
    autoStep(s);
    if(Math.abs(s.time-nextClick)<1e-5){
      s.attempts++;const item=choose(s,policy);
      if(item){
        let count=0,boughtUpgrade=false;
        if(item.type==='variable'){
          const bulk=s.upgrades.batch&&['buy-max-focused','regular','optimized','automation-focused','milestone-prioritizing','spend-most','semi-idle'].includes(policy)&&item.cost*2<=s.balance;
          count=purchaseVariable(s,item.id,bulk?'max':'one');
        }else boughtUpgrade=purchaseUpgrade(s,item.id);
        if(count||boughtUpgrade){s.manualActions++;s.manualLevels+=count;if(s.firstManual===null)s.firstManual=s.time;recordGap(s);s.lastManual=s.time;}
      }
      nextClick+=clickEvery;
    }
  }
  const completedAt=s.completed?s.time:null;
  const events=s.events;
  const byId=Object.fromEntries(milestones.map(m=>[m.id,events.find(e=>e.kind==='milestone'&&e.id===m.id)?.time??null]));
  const utilityIds=['batch','autoA','speedA','autoB','speedB','autoBulk'];
  const purchaseTimes=Object.fromEntries(utilityIds.map(id=>[id,events.find(e=>e.kind==='upgrade'&&e.id===id)?.time??null]));
  const discovered=milestones.filter(m=>['addition','coefficients','summation','multiplication','repeatedOperations','distribution','advancedRepeatedOperations','exponentiation','expressionMastery'].includes(m.id)).map(m=>({name:m.name,time:byId[m.id]}));
  const purchases=events.filter(e=>['purchase','upgrade','automation-purchase','automation-upgrade'].includes(e.kind));
  const manualEvents=purchases.filter(e=>e.kind==='purchase'||e.kind==='upgrade');
  const purchaseWindows=[0,2,5,10,15,20,30,40,50,60].slice(0,-1).map((start,index)=>{
    const end=[2,5,10,15,20,30,40,50,60][index];
    const count=manualEvents.filter(e=>e.time>=start*60&&e.time<end*60).length;
    return {fromMinute:start,toMinute:end,successfulPurchases:count,perMinute:+(count/(end-start)).toFixed(2)};
  });
  const preBatch=purchases.filter(e=>e.kind==='purchase'&&(!purchaseTimes.batch||e.time<purchaseTimes.batch));
  const postBatch=purchases.filter(e=>e.kind==='purchase'&&purchaseTimes.batch&&e.time>=purchaseTimes.batch);
  const afterAuto=purchases.filter(e=>e.kind==='purchase'&&((purchaseTimes.autoA&&e.time>=purchaseTimes.autoA)||(purchaseTimes.autoB&&e.time>=purchaseTimes.autoB)));
  return {policy,options:{...config},completionMinutes:completedAt===null?null:+(completedAt/60).toFixed(2),completionTime:completedAt,
    firstPurchase:events.find(e=>e.kind==='purchase')?.time??null,discoveries:discovered,milestoneTimes:byId,utilityPurchaseTimes:purchaseTimes,
    manualPurchasesBeforeBatch:preBatch.length,manualPurchasesAfterBatch:postBatch.length,manualPurchasesAfterAutomation:afterAuto.length,
    manualPurchaseActions:s.manualActions,manualVariableLevels:s.manualLevels,clickAttempts:s.attempts,purchasesPerMinute:completedAt?+(s.manualActions/(completedAt/60)).toFixed(2):null,purchaseWindows,
    maxGapBetweenManualPurchases:+(s.maxManualGap??s.time).toFixed(2),upgradePurchaseFrequency:purchases.filter(e=>e.kind.includes('upgrade')).length,
    automation:{attempts:s.autoAttempts,successfulActions:s.autoActions,levelsBought:s.autoLevels,utilization:s.autoAttempts?+(s.autoActions/s.autoAttempts*100).toFixed(1):0},
    ending:{time:s.time,rate:+production(s).toFixed(3),balance:+s.balance.toFixed(2),earned:+s.earned.toFixed(2),levels:s.levels,beta:s.beta,kappa:s.kappa,q:s.q,upgrades:s.upgrades,milestones:[...s.milestones]},
    nonnegativeBalance:purchases.every(e=>e.balance>=-1e-9),events,chronologicalPurchases:purchases};
}
function validateMath(){
  for(let a=1;a<=20;a++)for(let b=0;b<=20;b++)for(let c=0;c<=10;c++)for(const beta of [1,5,7.5])for(const kappa of [0,.1,.35]){
    const inner=a+beta*b+kappa*a*b;
    const factored=(1+c)*inner,expanded=a+beta*b+kappa*a*b+a*c+beta*b*c+kappa*a*b*c;
    if(Math.abs(factored-expanded)>1e-9)throw new Error('Distributive formula audit failed');
    if(c===0&&Math.abs((1+c)**1.25*inner-inner)>1e-9)throw new Error('Zero-c amplification audit failed');
  }
  for(const id of ['a','b','c']){
    const s=fresh();if(id==='b')s.milestones.add('addition');if(id==='c')s.milestones.add('distribution');
    const discountId=id==='a'?'effA':id==='b'?'effB':'effC';s.upgrades[discountId]=2;
    const wanted=7;let exactTotal=0;for(let i=0;i<wanted;i++){exactTotal+=variableCost(s,id);s.levels[id]++;}s.levels[id]-=wanted;s.balance=exactTotal;
    const purchased=purchaseVariable(s,id,'max');
    if(purchased!==wanted||s.balance!==0)throw new Error(`Buy Max itemized-price audit failed for ${id}`);
  }
}
function runAll(){
  validateMath();
  const runs=[];
  for(const thresholdSet of [{name:'provisional',milestoneThresholds:{}},{name:'paced',milestoneThresholds:pacedThresholds}]){
    for(const metric of ['balance','earned'])for(const policy of policyNames){
      runs.push(simulate(policy,{milestoneMetric:metric,...thresholdSet}));
    }
  }
  for(const metric of ['balance','earned'])for(const policy of policyNames)runs.push(simulate(policy,{milestoneMetric:metric,name:'targeted',milestoneThresholds:targetThresholds}));
  for(const metric of ['balance','earned'])for(const policy of policyNames)runs.push(simulate(policy,{milestoneMetric:metric,name:'recommended-7m',milestoneThresholds:target7Thresholds}));
  for(const reserve of [0,1000,25000])runs.push(simulate('automation-focused',{milestoneMetric:'balance',milestoneProtection:'none',reserve,milestoneThresholds:target7Thresholds}));
  runs.push(simulate('automation-focused',{milestoneMetric:'balance',milestoneProtection:'next-balance',reserve:0,milestoneThresholds:target7Thresholds}));
  const output={model:'Expression V2.1 isolated proposal model',milestones,upgrades:upgradeSpecs,strategies:policyNames,runs};
  mkdirSync('docs/design/v2_1',{recursive:true});
  writeFileSync(join('docs/design/v2_1','simulation-data.json'),JSON.stringify(output,null,2));
  for(const r of runs)console.log(JSON.stringify({policy:r.policy,metric:r.options.milestoneMetric,reserve:r.options.reserve,protection:r.options.milestoneProtection,thresholds:r.options.name??(Object.keys(r.options.milestoneThresholds).length?'paced':'provisional'),minutes:r.completionMinutes,first:r.firstPurchase,decisionsPerMinute:r.purchasesPerMinute,manual:r.manualPurchaseActions,levelsBought:r.manualVariableLevels,preBatch:r.manualPurchasesBeforeBatch,postBatch:r.manualPurchasesAfterBatch,afterAuto:r.manualPurchasesAfterAutomation,maxGap:r.maxGapBetweenManualPurchases,automation:r.automation,utilities:r.utilityPurchaseTimes,discoveries:r.discoveries.map(d=>d.time===null?null:+(d.time/60).toFixed(1)),rate:r.ending.rate}));
}
runAll();
