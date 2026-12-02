import {config,discoveryIds,type Discovery,type Producer} from './content.ts';
import {amount,buy,canPrestige,derived,fresh,preview,type State} from './game.ts';
import {addProofStep,buyProofUpgrade,challengeSpecs,completeChallenge,earnAlgebra,proofChains,proofUpgrades,startChallenge} from './proof.ts';

export type TestingLayerId=string;
export type TestingCheckpoint={id:string;name:string;summary:string;create:()=>State};
export type TestingLayerDefinition={id:TestingLayerId;name:string;currencies:string[];systems:string[];controls:string[];fresh:()=>State;stages:{fresh:string;early:string;mid:string;late:string;prePrestige:string};checkpoints:TestingCheckpoint[];validate:(state:State)=>boolean};

function giveUnits(s:State,value:number){const next=amount(value);if(next>s.balance)s.lifetime+=next-s.balance;s.balance=next;s.revision++;}
function grantProofs(s:State,value:number){const next=Math.max(0,Math.floor(value)),delta=next-s.proofs;if(delta>0){s.proof.spent+=delta;s.proof.cycleEarned+=delta;s.proof.lifetimeEarned+=delta;}else if(delta<0)s.proof.spent=Math.max(0,s.proof.spent+delta);s.proofs=next;s.revision++;}
function purchaseDiscovery(s:State,id:Discovery){const p=preview(s,id);if(!p.count){giveUnits(s,Number(p.cost)/1e9);const refreshed=preview(s,id);if(!refreshed.count||!buy(s,refreshed))throw new Error(`Could not construct valid ${id} checkpoint.`);return;}if(!buy(s,p))throw new Error(`Could not purchase ${id}.`);}
function createExpressionReady():State{const s=fresh();for(const id of discoveryIds)purchaseDiscovery(s,id);giveUnits(s,config.prestige.cost);if(!canPrestige(s))throw new Error('Expression prestige checkpoint is not eligible.');return s;}
function createFreshProof():State{const s=createExpressionReady();if(!buy(s,preview(s,'proof'))||s.proofs!==1||!s.proof.upgrades.includes('buy-max'))throw new Error('Fresh Proof checkpoint did not match the first natural prestige.');return s;}
function addProofCurrency(s:State,value:number){if(s.proofs<value)grantProofs(s,value);}
function buyProofUpgradeAt(s:State,id:string){const upgrade=proofUpgrades.find(item=>item.id===id);if(!upgrade)throw new Error(`Unknown Proof upgrade: ${id}`);addProofCurrency(s,upgrade.cost);if(!buyProofUpgrade(s,id))throw new Error(`Could not construct valid Proof upgrade ${id}.`);}
function establishAmgm(s:State){if(!s.proof.upgrades.includes('reasoning'))buyProofUpgradeAt(s,'reasoning');for(const step of proofChains.amgm)if(!addProofStep(s,'amgm',step))throw new Error('Could not establish the AM–GM theorem checkpoint.');}
function completeChallengeForCheckpoint(s:State,id:number){if(s.proof.challenge)throw new Error('A Challenge is already active.');if(!startChallenge(s,id))throw new Error(`Challenge ${id} prerequisites are incomplete.`);const target=challengeSpecs[id-1].target;giveUnits(s,target);if(!completeChallenge(s)||!s.proof.challenges.includes(id))throw new Error(`Could not complete Challenge ${id}.`);}
function reachChallenges(s:State,last:number){establishAmgm(s);for(let id=1;id<=last;id++){if(id===6&&!s.proof.upgrades.includes('final-reasoning'))buyProofUpgradeAt(s,'final-reasoning');completeChallengeForCheckpoint(s,id);}}
function createProofCheckpoint(id:string):State{
  const s=createFreshProof();
  if(id==='fresh-proof')return s;
  if(id==='early-proof'){establishAmgm(s);grantProofs(s,5);return s;}
  if(id==='automation-unlocked'){buyProofUpgradeAt(s,'automation');return s;}
  if(id==='maximum-product'){establishAmgm(s);return s;}
  if(id==='weighted-optimization'){reachChallenges(s,2);return s;}
  if(id==='mathematical-equivalence'){reachChallenges(s,3);buyProofUpgradeAt(s,'advanced-deduction');for(const step of proofChains.differenceSquares)addProofStep(s,'differenceSquares',step);return s;}
  if(id==='logical-deduction'){establishAmgm(s);buyProofUpgradeAt(s,'advanced-deduction');return s;}
  const challengeMatch=/^challenge-(\d)$/.exec(id);
  if(challengeMatch){const n=Number(challengeMatch[1]);reachChallenges(s,n-1);if(n===6)buyProofUpgradeAt(s,'final-reasoning');if(!startChallenge(s,n))throw new Error(`Could not enter Challenge ${n} checkpoint.`);return s;}
  if(id==='mid-proof'){reachChallenges(s,3);buyProofUpgradeAt(s,'advanced-deduction');return s;}
  if(id==='late-proof'){reachChallenges(s,5);return s;}
  if(id==='final-challenge'){reachChallenges(s,5);buyProofUpgradeAt(s,'final-reasoning');if(!startChallenge(s,6))throw new Error('Could not enter final Challenge checkpoint.');return s;}
  if(id==='ready-algebra'){reachChallenges(s,6);grantProofs(s,1000);if(!s.proof.algebraEligible||s.proofs<1000)throw new Error('Algebra prestige checkpoint is not eligible.');return s;}
  throw new Error(`Unknown Proof checkpoint: ${id}`);
}
function expressionCheckpoint(id:string):State{
  const s=fresh();if(id==='fresh-expression')return s;
  const last:Record<string,number>={'linear-unlocked':1,'quadratic-unlocked':2,'factor-unlocked':3,'exponent-unlocked':4};
  if(id==='ready-proof'){for(const discovery of discoveryIds)purchaseDiscovery(s,discovery);giveUnits(s,config.prestige.cost);if(!canPrestige(s))throw new Error('First Proof checkpoint is not eligible.');return s;}
  const count=last[id];if(count===undefined)throw new Error(`Unknown Expression checkpoint: ${id}`);
  for(const discovery of discoveryIds.slice(0,count))purchaseDiscovery(s,discovery);
  return s;
}
const expressionCheckpoints:TestingCheckpoint[]=[
  {id:'fresh-expression',name:'Fresh Expression',summary:'New save state: 0 Units, no producers or discoveries.',create:()=>expressionCheckpoint('fresh-expression')},
  {id:'linear-unlocked',name:'Linear unlocked',summary:'Linear Discovery purchased; later producers remain locked.',create:()=>expressionCheckpoint('linear-unlocked')},
  {id:'quadratic-unlocked',name:'Quadratic unlocked',summary:'Linear and Quadratic discoveries purchased.',create:()=>expressionCheckpoint('quadratic-unlocked')},
  {id:'factor-unlocked',name:'Factor unlocked',summary:'Expression discoveries through Distribution purchased.',create:()=>expressionCheckpoint('factor-unlocked')},
  {id:'exponent-unlocked',name:'Exponent unlocked',summary:'All four Expression discoveries purchased.',create:()=>expressionCheckpoint('exponent-unlocked')},
  {id:'ready-proof',name:'Ready for first Proof',summary:`All discoveries are purchased and ${config.prestige.cost.toLocaleString()} Units are available for the normal prestige action.`,create:()=>expressionCheckpoint('ready-proof')},
];
const proofCheckpointNames:Record<string,[string,string]>={
  'fresh-proof':['Fresh Proof','Exactly one Proof after the first prestige; Buy Max is unlocked and other systems remain untouched.'],
  'early-proof':['Early Proof','Mathematical Reasoning and AM–GM theorem are established.'],
  'automation-unlocked':['Automation unlocked','The automation purchase is owned; producer toggles remain off.'],
  'maximum-product':['Maximum Product unlocked','Mathematical Reasoning and the AM–GM theorem are established.'],
  'weighted-optimization':['Weighted Optimization unlocked','Challenges I and II are complete and the weighted system is discovered.'],
  'mathematical-equivalence':['Mathematical Equivalence unlocked','Challenges I–III are complete; Difference of Squares is proved.'],
  'logical-deduction':['Logical Deduction unlocked','AM–GM is proved and Advanced Deduction is purchased.'],
  'mid-proof':['Mid Proof','Challenges I–III and the logical deduction upgrade are complete.'],
  'late-proof':['Late Proof','Challenges I–V and their natural prerequisites are complete.'],
  'final-challenge':['Final Challenge','Final Reasoning is purchased and Challenge VI is active.'],
  'ready-algebra':['Ready for Algebra prestige','All six Challenges are complete; Algebra eligibility and 1,000 spendable Proofs are present.'],
};
const proofCheckpoints:TestingCheckpoint[]=[...Object.entries(proofCheckpointNames).map(([id,[name,summary]])=>({id,name,summary,create:()=>createProofCheckpoint(id)})),...challengeSpecs.map((challenge,index)=>{const id=`challenge-${index+1}`;return {id,name:`Challenge ${index+1} · ${challenge.name}`,summary:`Prerequisites through Challenge ${index} are complete; this checkpoint enters the selected Challenge.`,create:()=>createProofCheckpoint(id)};})];
const validateExpression=(s:State)=>s.config===config.id&&!s.proof.challenge&&Number.isFinite(derived(s).rate);
const validateProof=(s:State)=>s.config===config.id&&s.proofAwarded&&Number.isFinite(derived(s).rate);
export const testingLayers:TestingLayerDefinition[]=[];
export function registerTestingLayer(layer:TestingLayerDefinition){const index=testingLayers.findIndex(existing=>existing.id===layer.id);if(index<0)testingLayers.push(layer);else testingLayers[index]=layer;return layer;}
registerTestingLayer({id:'expression',name:'Expression',currencies:['Units'],systems:['linearDiscovery','quadraticDiscovery','distribution','exponentiation'],controls:['currency','producer quantities','upgrades','systems','prestige','production inspection','time simulation','custom checkpoints'],fresh:()=>expressionCheckpoint('fresh-expression'),stages:{fresh:'fresh-expression',early:'linear-unlocked',mid:'quadratic-unlocked',late:'exponent-unlocked',prePrestige:'ready-proof'},checkpoints:expressionCheckpoints,validate:validateExpression});
registerTestingLayer({id:'proof',name:'Proof',currencies:['Proofs','Knowledge','Units'],systems:['amgm','weighted','difference-squares'],controls:['currency','producer quantities','upgrades','systems','variables','challenges','prestige','automation','production inspection','time simulation','custom checkpoints'],fresh:()=>createProofCheckpoint('fresh-proof'),stages:{fresh:'fresh-proof',early:'early-proof',mid:'mid-proof',late:'late-proof',prePrestige:'ready-algebra'},checkpoints:proofCheckpoints,validate:validateProof});
export function getTestingLayer(id:TestingLayerId){const layer=testingLayers.find(item=>item.id===id);if(!layer)throw new Error(`Testing layer is not registered: ${id}`);return layer;}
export function createTestingCheckpoint(layer:TestingLayerId,checkpoint:string){const def=getTestingLayer(layer),entry=def.checkpoints.find(item=>item.id===checkpoint);if(!entry)throw new Error(`Unknown ${def.name} checkpoint: ${checkpoint}`);const state=entry.create();if(!def.validate(state))throw new Error(`Generated checkpoint failed ${def.name} validation: ${entry.name}`);return state;}
export function validateTestingState(layer:TestingLayerId,state:State){return getTestingLayer(layer).validate(state);}
