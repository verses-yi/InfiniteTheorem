import {producerIds,type Producer} from './content.ts';
import {PROOF_CONFIG,KNOWLEDGE_UPGRADES} from './proof-config.ts';
import {UNIT,amount,canPrestige,derived,price,preview,buy,fresh,resetExpression,unlocked,type State,units} from './game.ts';
import {effectiveDepth,optimizationOutput,maximumOptimizationOutput,optimizationEfficiency as optimizationEfficiencyFromMath,knowledgeRate,insightRate,proofRewardMultiplier as calculatedProofRewardMultiplier,theoremEffectMultiplier,configurationMultiplier,weightedOptimal as calculateWeightedOptimal,weightedOutput as calculateWeightedOutput} from './math-systems.ts';

export type ProofUpgrade=typeof PROOF_CONFIG.upgrades[number];
export const proofUpgrades=[...PROOF_CONFIG.upgrades];
export const challengeSpecs=PROOF_CONFIG.challenges;
export const identitySpecs=PROOF_CONFIG.equivalence.identities;
export const deductionSpecs=PROOF_CONFIG.deduction.theorems;
export const producerAutomationCosts:Record<Producer,number>={constant:25,linear:100,quadratic:250,factor:1000,exponent:2500};
const MAX=PROOF_CONFIG.maxResource;
const clamp=(n:number)=>Number.isFinite(n)?Math.min(MAX,Math.max(0,n)):MAX;
const has=(s:State,id:string)=>s.proof.upgrades.includes(id);
const kLevel=(s:State,id:string)=>s.proof.knowledgeUpgrades[id]??0;
const iLevel=(s:State,id:string)=>s.proof.deduction.upgrades[id]??0;
const pushUnique=(values:string[],id:string)=>{if(!values.includes(id))values.push(id);};
const cycleTheoremBonus=(s:State,base:number)=>1+(base-1)*(has(s,'theorem-resonance')?2:1);

export const maximumProduct=(s:State)=>Math.max(0,s.proof.allocation*(s.proof.sum-s.proof.allocation));
export const weightedProduct=(s:State)=>calculateWeightedOutput(s);
export const weightedOptimalAllocation=(s:State)=>calculateWeightedOptimal(s);
export const optimizationEffectiveOutput=(s:State)=>optimizationOutput(s);
export const optimizationMaximumOutput=(s:State)=>maximumOptimizationOutput(s);
export const optimizationEfficiency=(s:State)=>optimizationEfficiencyFromMath(s);
export const effectiveInductionDepth=(s:State)=>effectiveDepth(s);
export const inductionRate=(s:State)=>knowledgeRate(s);
export const insightGenerationRate=(s:State)=>insightRate(s);
export const proofRewardMultiplier=(s:State)=>calculatedProofRewardMultiplier(s);
export function proofRewardExponent(s:State){return has(s,'higher-proof')?PROOF_CONFIG.prestige.higherExponent:PROOF_CONFIG.prestige.exponent;}
export function theoremBonusMultiplier(s:State){return has(s,'theorem-resonance')?2:1;}

function hasIdentity(s:State,id:string){return s.proof.equivalence.identities.includes(id);}
export function canBuyProofUpgrade(s:State,u:ProofUpgrade){
 const index=proofUpgrades.findIndex(item=>item.id===u?.id),owned=has(s,u.id);if(index<0||owned||s.proofs<u.cost)return false;
 if(index===0||index===1)return true;
 if(index===2&&!['proof-resonance','producer-synergy'].every(id=>has(s,id)))return false;
 if(index>2&&index<12&&!has(s,proofUpgrades[index-1].id))return false;
 if(index===9&&(!has(s,'optimization')||!s.proof.discoveries.includes('weighted')||optimizationEffectiveOutput(s)<1e5))return false;
 if(index===10&&(!has(s,'induction')||s.proof.induction.depth<15||!s.proof.challenges.includes(2)))return false;
 if(index===11&&(!has(s,'equivalence')||identitySpecs.some(x=>!hasIdentity(s,x.id))||!s.proof.challenges.includes(3)))return false;
 if(index===12&&!s.proof.challenges.includes(2)||index===13&&!s.proof.challenges.includes(3)||index===14&&!s.proof.challenges.includes(4)||index===15&&!s.proof.challenges.includes(5))return false;
 return true;
}
export function proofUpgradeRequirements(s:State,u:ProofUpgrade){
 const index=proofUpgrades.findIndex(x=>x.id===u.id),missing:string[]=[];
 if(index===2)missing.push(...['proof-resonance','producer-synergy'].filter(id=>!has(s,id)).map(id=>proofUpgrades.find(x=>x.id===id)!.name));
 else if(index>2&&index<12&&!has(s,proofUpgrades[index-1].id))missing.push(`${proofUpgrades[index-1].name} purchased`);
 if(u.id==='induction'){if(!has(s,'optimization'))missing.push('Optimization discovered');if(!s.proof.discoveries.includes('weighted'))missing.push('Weighted Optimization unlocked');if(optimizationEffectiveOutput(s)<1e5)missing.push(`Effective Optimization output ≥ 1e5 (now ${optimizationEffectiveOutput(s).toExponential(2)})`);}
 if(u.id==='equivalence'){if(s.proof.induction.depth<15)missing.push(`Induction depth ≥ 15 (now ${s.proof.induction.depth})`);if(!s.proof.challenges.includes(2))missing.push('Challenge II completed');}
 if(u.id==='deduction'){if(!identitySpecs.every(x=>hasIdentity(s,x.id)))missing.push('All eight identities discovered');if(!s.proof.challenges.includes(3))missing.push('Challenge III completed');}
 if(u.challenge&&!s.proof.challenges.includes(u.challenge))missing.push(`Challenge ${u.challenge} completed`);
 return [...new Set(missing)];
}
export function buyProofUpgrade(s:State,id:string){const u=proofUpgrades.find(x=>x.id===id);if(!u||!canBuyProofUpgrade(s,u))return false;s.proofs-=u.cost;s.proof.spent+=u.cost;s.proof.upgrades.push(id);if(id==='automation')s.proof.automationUnlocked=true;if(['optimization','induction','equivalence','deduction'].includes(id))pushUnique(s.proof.discoveries,id);s.revision++;return true;}

const repeatCosts:Record<string,{currency:'P'|'K'|'I';base:number;scale:number;max?:number;gate?:string}>={
 capacity:{currency:'P',base:100,scale:1.8,max:199},strengthA:{currency:'P',base:150,scale:2},strengthB:{currency:'P',base:150,scale:2},mastery:{currency:'P',base:500,scale:2.5},m:{currency:'P',base:1e4,scale:4,gate:'weighted'},n:{currency:'P',base:1e4,scale:4,gate:'weighted'},optimizationProof:{currency:'P',base:1e5,scale:3},
 base:{currency:'K',base:10,scale:1.8},growth:{currency:'K',base:25,scale:2.5},depth:{currency:'K',base:50,scale:2},amplification:{currency:'K',base:100,scale:2.5},recursive:{currency:'K',base:250,scale:3},proofConnection:{currency:'K',base:500,scale:3},inductiveMastery:{currency:'K',base:1e6,scale:4},
 equivalenceMastery:{currency:'K',base:1e5,scale:3},logical:{currency:'I',base:10,scale:2},theorem:{currency:'I',base:50,scale:3},knowledge:{currency:'I',base:100,scale:3},proof:{currency:'I',base:250,scale:3},optimization:{currency:'I',base:500,scale:3},induction:{currency:'I',base:1e3,scale:4},equivalence:{currency:'I',base:1e4,scale:4},
};
function inductionLevel(s:State,id:'base'|'growth'|'depth'){const {start,baseMultiplier,growthStep}=PROOF_CONFIG.induction,value=s.proof.induction[id];if(id==='base'){const levels=Math.log(value/start.base)/Math.log(baseMultiplier);return Math.max(0,Math.floor(levels+1e-9));}if(id==='growth'){const levels=(value-start.growth)/growthStep;return Math.max(0,Math.floor(levels+1e-9));}return Math.max(0,Math.floor(value-start.depth));}
const repeatLevel=(s:State,id:string,spec:typeof repeatCosts[string])=>spec.currency==='I'?iLevel(s,id):id==='base'||id==='growth'||id==='depth'?inductionLevel(s,id):kLevel(s,id);
export function knowledgeUpgradeLevel(s:State,id:string){const spec=repeatCosts[id];return spec?repeatLevel(s,id,spec):0;}
export function knowledgeCost(s:State,id:string){const spec=repeatCosts[id];if(!spec)return Infinity;const level=repeatLevel(s,id,spec),raw=spec.base*spec.scale**level;return clamp(spec.currency==='K'?Math.ceil(raw):raw);}
export function canBuyKnowledge(s:State,id:string){const spec=repeatCosts[id];if(!spec)return false;if(spec.gate==='weighted'&&!s.proof.discoveries.includes('weighted'))return false;if(['base','growth','depth','amplification','recursive','proofConnection','inductiveMastery'].includes(id)&&!has(s,'induction'))return false;if(['logical','theorem','knowledge','proof','optimization','induction','equivalence'].includes(id)&&!s.proof.deduction.discoveries.length)return false;const level=repeatLevel(s,id,spec);if(spec.max!==undefined&&level>=spec.max)return false;const c=knowledgeCost(s,id);return spec.currency==='P'?s.proofs>=c:spec.currency==='K'?s.proof.knowledge>=c:s.proof.insight>=c;}
export function buyKnowledge(s:State,id:string){if(!canBuyKnowledge(s,id))return false;const spec=repeatCosts[id],cost=knowledgeCost(s,id);if(spec.currency==='P'){s.proofs-=cost;s.proof.spent+=cost;}else if(spec.currency==='K')s.proof.knowledge-=cost;else s.proof.insight-=cost;
 if(['capacity','strengthA','strengthB','mastery','m','n','optimizationProof'].includes(id))s.proof.knowledgeUpgrades[id]=(s.proof.knowledgeUpgrades[id]??0)+1;
 else if(['base','growth','depth','inductiveMastery'].includes(id)){if(id==='base')s.proof.induction.base*=PROOF_CONFIG.induction.baseMultiplier;if(id==='growth')s.proof.induction.growth+=PROOF_CONFIG.induction.growthStep;if(id==='depth')s.proof.induction.depth++;if(id==='inductiveMastery')s.proof.knowledgeUpgrades.inductiveMastery=(s.proof.knowledgeUpgrades.inductiveMastery??0)+1;}
 else if(id==='amplification'||id==='recursive'||id==='proofConnection')s.proof.knowledgeUpgrades[id]=(s.proof.knowledgeUpgrades[id]??0)+1;
 else s.proof.deduction.upgrades[id]=(s.proof.deduction.upgrades[id]??0)+1;
 s.revision++;return true;}

type SystemUpgrade={id:string;name:string;currency:'P'|'K'|'I';cost:number;scale?:number;gate?:string;once?:boolean;description:string};
export const systemUpgrades:SystemUpgrade[]=[
 {id:'capacity',name:'Constraint Expansion',currency:'P',cost:100,scale:1.8,description:'+5 Optimization capacity.'},
 {id:'strengthA',name:'Strengthen a',currency:'P',cost:150,scale:2,description:'×1.5 first variable strength.'},
 {id:'strengthB',name:'Strengthen b',currency:'P',cost:150,scale:2,description:'×1.5 second variable strength.'},
 {id:'mastery',name:'Product Mastery',currency:'P',cost:500,scale:2.5,description:'×2 effective Optimization output.'},
 {id:'weighted',name:'Weighted Optimization',currency:'P',cost:1e4,once:true,gate:'challenge-1',description:'Unlock weighted objective aᵐ × bⁿ.'},
 {id:'m',name:'Exponent m',currency:'P',cost:1e4,scale:4,gate:'weighted',description:'+0.25 to m.'},
 {id:'n',name:'Exponent n',currency:'P',cost:1e4,scale:4,gate:'weighted',description:'+0.25 to n.'},
 {id:'optimizationProof',name:'Proof Optimization',currency:'P',cost:1e5,scale:3,description:'Strengthen Proof rewards from Optimization.'},
 {id:'automaticAllocation',name:'Automatic Allocation',currency:'P',cost:1e6,once:true,gate:'challenge-1',description:'Maintain the optimal allocation.'},
 {id:'constraintReinforcement',name:'Constraint Reinforcement',currency:'K',cost:1e4,scale:3,gate:'induction',description:'Increase effective Optimization capacity ×1.5.'},
 {id:'strongInduction',name:'Strong Induction',currency:'K',cost:1e4,once:true,gate:'challenge-2',description:'Unlock the second-order recurrence.'},
 {id:'extendedDepth',name:'Extended Depth',currency:'K',cost:1e5,once:true,gate:'strongInduction',description:'Raise the Induction depth softcap from 20 to 40.'},
 {id:'automaticExtension',name:'Automatic Extension',currency:'K',cost:1e7,once:true,description:'Automatically buy Induction depth when affordable.'},
 {id:'advancedReasoning',name:'Advanced Reasoning',currency:'I',cost:1e6,once:true,gate:'challenge-4',description:'Unlock advanced theorem mastery.'},
 {id:'unifiedReasoning',name:'Unified Reasoning',currency:'I',cost:1e10,once:true,gate:'unification-challenge-6',description:'Unlock final Insight progression and remove the Insight storage cap.'},
];
function systemLevel(s:State,id:string){if(id==='strongInduction')return Number(s.proof.induction.strong);if(id==='extendedDepth')return Number(s.proof.induction.extended);if(id==='automaticExtension')return Number(Boolean(s.proof.knowledgeUpgrades.automaticExtension));if(id==='automaticAllocation')return Number(s.proof.optimizationAutoAllocation);if(id==='weighted')return Number(s.proof.discoveries.includes('weighted'));if(id==='advancedReasoning')return Number(Boolean(s.proof.deduction.upgrades.advanced));if(id==='unifiedReasoning')return Number(Boolean(s.proof.deduction.upgrades.unified));if(id==='equivalenceMastery')return s.proof.equivalence.mastery[s.proof.equivalence.active]??0;if(id==='constraintReinforcement')return s.proof.knowledgeUpgrades.constraintReinforcement??0;if(id==='base'||id==='growth'||id==='depth')return knowledgeUpgradeLevel(s,id);return s.proof.knowledgeUpgrades[id]??0;}
export function systemUpgradeCost(s:State,id:string){const spec=systemUpgrades.find(x=>x.id===id)|| (PROOF_CONFIG.induction.upgrades[id as keyof typeof PROOF_CONFIG.induction.upgrades]?{id,name:id,currency:'K' as const,...PROOF_CONFIG.induction.upgrades[id as keyof typeof PROOF_CONFIG.induction.upgrades],once:['strong','extended','auto'].includes(id),description:''}:undefined);if(!spec)return Infinity;const raw=spec.cost*(spec.scale??1)**systemLevel(s,id);return clamp(spec.currency==='K'?Math.ceil(raw):raw);}
function systemGate(s:State,gate?:string){if(!gate)return true;if(gate==='weighted')return s.proof.discoveries.includes('weighted');if(gate==='induction')return has(s,'induction');if(gate==='strongInduction')return s.proof.induction.strong;if(gate==='challenge-1')return s.proof.challenges.includes(1);if(gate==='challenge-2')return s.proof.challenges.includes(2);if(gate==='challenge-4')return s.proof.challenges.includes(4);if(gate==='unification-challenge-6')return s.proof.deduction.discoveries.includes('unification')&&s.proof.challenges.includes(6);return false;}
function systemCurrency(s:State,currency:'P'|'K'|'I'){return currency==='P'?s.proofs:currency==='K'?s.proof.knowledge:s.proof.insight;}
export function canBuySystemUpgrade(s:State,id:string){const spec=systemUpgrades.find(x=>x.id===id);if(!spec)return false;if(id!=='weighted'&&id!=='capacity'&&id!=='strengthA'&&id!=='strengthB'&&id!=='mastery'&&id!=='m'&&id!=='n'&&id!=='optimizationProof'&&id!=='automaticAllocation'&&id!=='constraintReinforcement'&&!has(s,'induction')&&spec.currency==='K')return false;if(spec.currency==='P'&&!has(s,'optimization'))return false;if(spec.currency==='I'&&!has(s,'deduction'))return false;if(!systemGate(s,spec.gate)||systemCurrency(s,spec.currency)<systemUpgradeCost(s,id))return false;if(spec.once&&systemLevel(s,id)>0)return false;return true;}
export function buySystemUpgrade(s:State,id:string){const spec=systemUpgrades.find(x=>x.id===id);if(!spec||!canBuySystemUpgrade(s,id))return false;const cost=systemUpgradeCost(s,id);if(spec.currency==='P'){s.proofs-=cost;s.proof.spent+=cost;}else if(spec.currency==='K')s.proof.knowledge-=cost;else s.proof.insight-=cost;
 if(id==='weighted')pushUnique(s.proof.discoveries,'weighted');else if(id==='automaticAllocation')s.proof.optimizationAutoAllocation=true;else if(id==='constraintReinforcement'){const level=systemLevel(s,id);s.proof.knowledgeUpgrades.constraintReinforcement=level+1;s.proof.sum=Math.floor(s.proof.sum*1.5);s.proof.weightedSum=Math.floor(s.proof.weightedSum*1.5);}else if(id==='strongInduction')s.proof.induction.strong=true;else if(id==='extendedDepth')s.proof.induction.extended=true;else if(id==='automaticExtension')s.proof.knowledgeUpgrades.automaticExtension=1;else if(id==='advancedReasoning')s.proof.deduction.upgrades.advanced=1;else if(id==='unifiedReasoning')s.proof.deduction.upgrades.unified=1;else if(id==='capacity'){s.proof.sum+=5;s.proof.weightedSum+=5;s.proof.knowledgeUpgrades.capacity=(s.proof.knowledgeUpgrades.capacity??0)+1;}else if(id==='m'||id==='n'){s.proof[id]+=.25;s.proof.knowledgeUpgrades[id]=(s.proof.knowledgeUpgrades[id]??0)+1;}else s.proof.knowledgeUpgrades[id]=(s.proof.knowledgeUpgrades[id]??0)+1;s.revision++;return true;}
export const BULK_UPGRADE_LIMIT=200;
const bulkOptimizationIds=new Set(['capacity','strengthA','strengthB','mastery','m','n','optimizationProof','constraintReinforcement']);
const bulkInsightIds=new Set(['logical','theorem','knowledge','proof','optimization','induction','equivalence']);
export type BulkUpgradePreview={count:number;totalCost:number;limit:number};
function bulkUpgradeRun(s:State,id:string,kind:'optimization'|'insight',limit:number,commit:boolean):BulkUpgradePreview{
 const allowed=kind==='optimization'?bulkOptimizationIds:bulkInsightIds;
 if(!s.proof.buyMaxUnlocked||!allowed.has(id)||!Number.isSafeInteger(limit)||limit<1)return {count:0,totalCost:0,limit};
 const target=commit?s:structuredClone(s) as State;
 const canBuy=kind==='optimization'?canBuySystemUpgrade:canBuyKnowledge;
 const buy=kind==='optimization'?buySystemUpgrade:buyKnowledge;
 const cost=kind==='optimization'?systemUpgradeCost:knowledgeCost;
 const optimizationCurrency=systemUpgrades.find(x=>x.id===id)?.currency;
 const currency=kind==='optimization'?()=>optimizationCurrency==='K'?target.proof.knowledge:optimizationCurrency==='I'?target.proof.insight:target.proofs:()=>target.proof.insight;
 let count=0,totalCost=0;
 while(count<Math.min(limit,BULK_UPGRADE_LIMIT)&&canBuy(target,id)){
  if(kind==='optimization'&&id==='capacity'&&systemLevel(target,id)>=199)break;
  const nextCost=cost(target,id),before=currency();
  // Avoid repeated purchases when floating-point subtraction cannot represent the cost.
  if(!Number.isFinite(nextCost)||nextCost<=0||before-nextCost>=before)break;
  if(!buy(target,id))break;
  const after=currency();
  if(!(after<before))break;
  count++;totalCost+=nextCost;
 }
 return {count,totalCost,limit:Math.min(limit,BULK_UPGRADE_LIMIT)};
}
export function previewBuyMaxUpgrade(s:State,id:string,kind:'optimization'|'insight'='optimization',limit=BULK_UPGRADE_LIMIT){return bulkUpgradeRun(s,id,kind,limit,false);}
export function buyMaxUpgrade(s:State,id:string,kind:'optimization'|'insight'='optimization',limit=BULK_UPGRADE_LIMIT){return bulkUpgradeRun(s,id,kind,limit,true);}
export const configurationNames:Record<string,string>={expanded:'Expanded Form',grouped:'Grouped Form',factored:'Factored Form',power:'Power Form',square:'Square Form',difference:'Difference Form'};
export const configurationExamples:Record<string,string>={expanded:'x² + 2x + 1',grouped:'(x² + 2x) + 1',factored:'x(x + 2) + 1',power:'(x + 1)²',square:'(x + 1)² = x² + 2x + 1',difference:'(x + 1)² − 1 = x(x + 2)'};
export function configurationMasteryCost(s:State,id=s.proof.equivalence.active){const level=s.proof.equivalence.mastery[id]??0;return clamp(1e5*3**level);}
export function buyConfigurationMastery(s:State,id=s.proof.equivalence.active){if(!has(s,'equivalence')||s.proof.knowledge<configurationMasteryCost(s,id)||!configurationNames[id])return false;s.proof.knowledge-=configurationMasteryCost(s,id);s.proof.equivalence.mastery[id]=(s.proof.equivalence.mastery[id]??0)+1;s.revision++;return true;}
export function setAllocation(s:State,a:number,weighted=false){const S=weighted?s.proof.weightedSum:s.proof.sum;if(!Number.isInteger(a)||a<0||a>S)return false;if(weighted)s.proof.weightedA=a;else s.proof.allocation=a;s.revision++;return true;}
export function setConfiguration(s:State,id:string){if(!PROOF_CONFIG.equivalence.configurations.includes(id as any))return false;if(id==='grouped'&&(!hasIdentity(s,'commutative')||!hasIdentity(s,'associative')))return false;if(id==='factored'&&!hasIdentity(s,'distributive'))return false;if(id==='power'&&(!hasIdentity(s,'product-powers')||!hasIdentity(s,'power-power')))return false;if(id==='square'&&(!hasIdentity(s,'binomial-square')||!hasIdentity(s,'completing-square')))return false;if(id==='difference'&&!hasIdentity(s,'difference-squares'))return false;s.proof.equivalence.active=id;s.revision++;return true;}
export function canBuyIdentity(s:State,id:string){const x=identitySpecs.find(i=>i.id===id);return Boolean(x&&has(s,'equivalence')&&s.proof.challenges.includes(2)&&!hasIdentity(s,id)&&s.proof.knowledge>=x.cost);}
export function buyIdentity(s:State,id:string){const x=identitySpecs.find(i=>i.id===id);if(!x||!canBuyIdentity(s,id))return false;s.proof.knowledge-=x.cost;s.proof.equivalence.identities.push(id);s.revision++;return true;}
function theoremRequirementMet(s:State,id:string){if(id==='deduction-unlocked')return has(s,'deduction');if(id==='induction-unlocked')return has(s,'induction');if(id==='square-of-binomial')return hasIdentity(s,'binomial-square');if(id==='distributive')return hasIdentity(s,'distributive');if(id==='synthesis-one')return s.proof.deduction.discoveries.includes('synthesis-one');if(id==='synthesis-two')return s.proof.deduction.discoveries.includes('synthesis-two');if(id==='unification')return s.proof.deduction.discoveries.includes('unification');if(id==='challenge-v')return s.proof.challenges.includes(5);return s.proof.deduction.discoveries.includes(id);}
export function theoremRequirements(s:State,id:string){const x=deductionSpecs.find(i=>i.id===id);if(!x)return ['Unknown theorem'];return x.requires.filter(req=>!theoremRequirementMet(s,req)).map(req=>req==='induction-unlocked'?'Induction discovered':req==='deduction-unlocked'?'Deduction unlocked':req==='square-of-binomial'?'Square of a Binomial identity':req==='distributive'?'Distributive Property identity':`Discover ${deductionSpecs.find(t=>t.id===req)?.name??req}`);}
export function canDiscoverTheorem(s:State,id:string){const x=deductionSpecs.find(i=>i.id===id);if(!x||!has(s,'deduction')||s.proof.deduction.discoveries.includes(id)||s.proof.knowledge<x.cost||theoremRequirements(s,id).length)return false;if(id==='unification'&&!s.proof.challenges.includes(5))return false;return true;}
export function discoverTheorem(s:State,id:string){const x=deductionSpecs.find(i=>i.id===id);if(!x||!canDiscoverTheorem(s,id))return false;s.proof.knowledge-=x.cost;s.proof.deduction.discoveries.push(id);s.proof.history.push(id);s.revision++;return true;}

export function automationBuyerCost(s:State,id:Producer){return producerAutomationCosts[id];}
export function canBuyAutomation(s:State,id:Producer){return has(s,'automation')&&!s.proof.automationPurchased[id]&&s.proofs>=producerAutomationCosts[id];}
export function buyAutomation(s:State,id:Producer){if(!canBuyAutomation(s,id))return false;s.proofs-=producerAutomationCosts[id];s.proof.spent+=producerAutomationCosts[id];s.proof.automationPurchased[id]=true;s.revision++;return true;}
export function toggleAutomation(s:State,id:Producer){if(!s.proof.automationPurchased[id])return false;s.proof.automation[id]=!s.proof.automation[id];s.revision++;return true;}
export function automationCycle(s:State){if(s.proof.optimizationAutoAllocation&&s.proof.challenges.includes(1)){s.proof.allocation=Math.floor(s.proof.sum/2);s.proof.weightedA=weightedOptimalAllocation(s);}if(s.proof.knowledgeUpgrades.automaticExtension&&has(s,'induction')){const c=knowledgeCost(s,'depth');if(s.proof.knowledge>=c){s.proof.knowledge-=c;s.proof.induction.depth++;}}if(s.proof.automationPaused||!has(s,'automation'))return 0;let bought=0;const eligible=producerIds.filter(id=>s.proof.automationPurchased[id]&&s.proof.automation[id]&&unlocked(s,id)&&(!s.proof.challenge||challengeAllows(s.proof.challenge.id,id)));const done=new Set<Producer>();for(let tries=0;tries<eligible.length;tries++){const rank=eligible.filter(id=>!done.has(id)).map(id=>({id,gain:marginal(s,id),cost:price(s,id)})).sort((a,b)=>b.gain/Math.max(1,units(b.cost))-a.gain/Math.max(1,units(a.cost)));if(!rank.length)break;const id=rank[0].id;done.add(id);if(buy(s,preview(s,id)))bought++;}return bought;}
function marginal(s:State,id:Producer){const d=derived(s),base=d.rate,cost=price(s,id);const copy={...s,balance:s.balance+cost,owned:{...s.owned},purchases:{...s.purchases}} as State;copy.owned[id]++;copy.purchases[id]++;return Math.max(0,derived(copy).rate-base);}
export function buyMax(s:State){if(!s.proof.buyMaxUnlocked)return 0;let n=0,guard=0;while(guard++<1000){const options=producerIds.filter(id=>unlocked(s,id)&&(!s.proof.challenge||challengeAllows(s.proof.challenge.id,id))).map(id=>({id,gain:marginal(s,id),cost:price(s,id)})).filter(x=>x.cost<=s.balance&&x.gain>0).sort((a,b)=>b.gain/Math.max(1,units(b.cost))-a.gain/Math.max(1,units(a.cost))||producerIds.indexOf(a.id)-producerIds.indexOf(b.id));if(!options.length)break;if(!buy(s,preview(s,options[0].id)))break;n++;}return n;}

export function challengeAllows(id:number,p:Producer){if(id===1)return p==='constant';if(id===2)return p==='constant'||p==='linear';if(id===3||id===4)return p!=='factor'&&p!=='exponent';if(id===5)return p!=='exponent';return p==='constant'||p==='linear'||p==='quadratic';}
export function challengeRequirements(s:State,id:number):string[]{
 if(id===1){const out=optimizationEffectiveOutput(s);return [!has(s,'optimization')?'Optimization discovered':'',out<1e3?`Effective Optimization output ≥ 1e3 (now ${out.toExponential(2)})`:'' ].filter(Boolean);}
 if(id===2)return [!has(s,'induction')?'Induction discovered':'',s.proof.induction.depth<10?`Induction depth ≥ 10 (now ${s.proof.induction.depth})`:'',!s.proof.challenges.includes(1)?'Challenge I completed':''].filter(Boolean);
 if(id===3)return [identitySpecs.some(x=>!hasIdentity(s,x.id))?'All eight identities discovered':'',!s.proof.challenges.includes(2)?'Challenge II completed':''].filter(Boolean);
 if(id===4)return [!s.proof.deduction.discoveries.includes('am-gm')?'AM–GM discovered':'',!s.proof.deduction.discoveries.includes('induction-principle')?'Induction Principle discovered':'',!s.proof.challenges.includes(3)?'Challenge III completed':''].filter(Boolean);
 if(id===5)return [!s.proof.deduction.discoveries.includes('synthesis-one')?'Mathematical Synthesis I discovered':'',!s.proof.deduction.discoveries.includes('synthesis-two')?'Mathematical Synthesis II discovered':'',!s.proof.challenges.includes(4)?'Challenge IV completed':''].filter(Boolean);
 if(id===6)return [!s.proof.deduction.discoveries.includes('unification')?'Mathematical Unification discovered':'',!s.proof.challenges.includes(5)?'Challenge V completed':'',s.proof.upgrades.filter(x=>proofUpgrades.some(u=>u.id===x)).length<16?'All 16 Proof Upgrades purchased':''].filter(Boolean);
 return ['Unknown Challenge'];
}
export function canStartChallenge(s:State,id:number){return id>=1&&id<=6&&!s.proof.challenge&&!s.proof.challenges.includes(id)&&challengeRequirements(s,id).length===0;}
export function canCompleteChallenge(s:State){const id=s.proof.challenge?.id;return Boolean(id&&s.balance>=amount(challengeSpecs[id-1].target));}
export function startChallenge(s:State,id:number){if(!canStartChallenge(s,id))return false;const snapshot={balance:String(s.balance),lifetime:String(s.lifetime),owned:{...s.owned},purchases:{...s.purchases},discoveries:[...s.discoveries],amplifications:{...s.amplifications},doublings:[...s.doublings],efficiencies:{...s.efficiencies}};s.proof.challenge={id,started:s.time};(s.proof as any).challengeBackup=snapshot;resetExpression(s);s.revision++;return true;}
function restoreChallengeRun(s:State){const b=(s.proof as any).challengeBackup;if(b){s.balance=BigInt(b.balance);s.lifetime=BigInt(b.lifetime);s.owned=b.owned;s.purchases=b.purchases;s.discoveries=new Set(b.discoveries);s.amplifications=b.amplifications;s.doublings=new Set(b.doublings);s.efficiencies=b.efficiencies;}delete (s.proof as any).challengeBackup;}
export function abandonChallenge(s:State){if(!s.proof.challenge)return false;restoreChallengeRun(s);s.proof.challenge=null;s.revision++;return true;}
export function completeChallenge(s:State){const id=s.proof.challenge?.id;if(!id||!canCompleteChallenge(s))return false;if(!s.proof.challenges.includes(id)){s.proof.challenges.push(id);s.proof.history.push(`Challenge ${id} completed`);if(id===6)s.proof.algebraEligible=true;}restoreChallengeRun(s);s.proof.challenge=null;s.revision++;return true;}

export function earnAlgebra(s:State){if(!canPrestigeAlgebra(s))return false;const algebra=s.proof.algebra+1,life=s.proof.lifetimeEarned,history=[...s.proof.history,`Algebra established · cycle ${algebra}`];const totalProofs=s.proof.totalProofs??s.proof.lifetimeEarned,algebraSession=s.algebraSession;
 resetExpression(s);s.proofs=0;s.proof={...fresh().proof,algebra,history,lifetimeEarned:life,totalProofs};s.algebraSession=algebraSession;s.proofUnlocked=s.proofAwarded=true;s.proof.buyMaxUnlocked=false;s.revision++;return true;}
export function canPrestigeAlgebra(s:State){return s.proof.algebraEligible&&s.proof.deduction.upgrades.unified>=1&&s.proofs>=PROOF_CONFIG.algebra.proofs&&s.proof.insight>=PROOF_CONFIG.algebra.insight;}
export function expressionReset(s:State){resetExpression(s);s.revision++;}
export function acquireProof(s:State){if(!canPrestige(s))return false;return buy(s,preview(s,'proof'));}

// Compatibility exports retained for save/test tooling; theorem identities are now bought directly.
export const proofChains:Record<string,string[]>={amgm:['For nonnegative a,b: ab ≤ ((a + b)/2)²'],differenceSquares:['For real a,b: a² − b² = (a + b)(a − b)']};
export function addProofStep(s:State,proofId:string,step:string){return false;}
export function resetProofWorkspace(s:State){s.proof.workspace=[];s.revision++;}
