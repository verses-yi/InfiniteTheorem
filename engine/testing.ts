import {config,discoveryIds,type Discovery} from './content.ts';
import {amount,buy,canPrestige,derived,fresh,preview,type State} from './game.ts';
import {assignAlgebraUtility,buyAlgebraUpgrade,claimEngineInterpretation,claimGeometryReadiness,submitAlgebraAnswer,submitPolynomialRoots} from './algebra.ts';
import type {AlgebraUpgradeId} from './algebra-config.ts';
import {buyGeometryUpgrade,claimGeometryCapstone,claimGeometryStudy,toggleGeometryCell,validateGeometrySession} from './geometry.ts';
import {advanceSeriesPlanStep,buySeriesUpgrade,commitSeriesWindow,setSeriesHorizon,setSeriesRecipe,validateSeriesSession} from './series.ts';
import {SERIES_CONFIG} from './series-config.ts';
import {claimLinearContract,chooseLinearContractMode,configureLinearMatrix,runLinearPlan,selectLinearAdapter,validateLinearSession,buyLinearUpgrade} from './linear-algebra.ts';
import {advanceUnification,claimUnificationEnding,chooseUnification,validateUnificationSession} from './unification.ts';
import {UNIFICATION_CONFIG} from './unification-config.ts';
import {buyIdentity,buyProofUpgrade,buySystemUpgrade,canPrestigeAlgebra,challengeRequirements,challengeSpecs,completeChallenge,deductionSpecs,discoverTheorem,earnAlgebra,identitySpecs,optimizationEffectiveOutput,proofUpgrades,startChallenge,systemUpgradeCost,knowledgeCost,buyKnowledge} from './proof.ts';

export type TestingLayerId=string;
export type TestingCheckpoint={id:string;name:string;summary:string;create:()=>State};
export type TestingLayerDefinition={id:TestingLayerId;name:string;currencies:string[];systems:string[];controls:string[];fresh:()=>State;stages:{fresh:string;early:string;mid:string;late:string;prePrestige:string};checkpoints:TestingCheckpoint[];validate:(state:State)=>boolean};

function setUnits(s:State,n:number){s.balance=amount(n);if(s.lifetime<s.balance)s.lifetime=s.balance;s.revision++;}
function setProofs(s:State,n:number){const amount=Math.ceil(n);s.proofs=amount;s.proof.spent=Math.max(s.proof.spent,amount);s.proof.cycleEarned=Math.max(s.proof.cycleEarned,amount);s.proof.lifetimeEarned=Math.max(s.proof.lifetimeEarned,amount);s.proof.totalProofs=Math.max(s.proof.totalProofs,amount);if(n>0)s.proofUnlocked=s.proofAwarded=true;s.revision++;}
function setKnowledge(s:State,n:number){s.proof.knowledge=n;s.revision++;}
function setInsight(s:State,n:number){s.proof.insight=n;s.revision++;}
function purchaseDiscovery(s:State,id:Discovery){const p=preview(s,id);if(!p.count){setUnits(s,Number(p.cost)/1e9);const refreshed=preview(s,id);if(!refreshed.count||!buy(s,refreshed))throw new Error(`Could not construct valid ${id} checkpoint.`);return;}if(!buy(s,p))throw new Error(`Could not purchase ${id}.`);}
function expressionReady():State{const s=fresh();for(const id of discoveryIds)purchaseDiscovery(s,id);setUnits(s,config.prestige.cost);if(!canPrestige(s))throw new Error('Expression prestige checkpoint is not eligible.');return s;}
function freshProof():State{const s=expressionReady();if(!buy(s,preview(s,'proof'))||s.proofs!==1||!s.proof.buyMaxUnlocked)throw new Error('Fresh Proof checkpoint did not match the first natural prestige.');return s;}
function ensureP(s:State,n:number){if(s.proofs<n)setProofs(s,n);}
function ensureK(s:State,n:number){if(s.proof.knowledge<n)setKnowledge(s,n);}
function ensureI(s:State,n:number){if(s.proof.insight<n)setInsight(s,n);}
function buyUpgrade(s:State,id:string){const u=proofUpgrades.find(x=>x.id===id);if(!u)throw new Error(`Unknown Proof upgrade ${id}`);ensureP(s,u.cost);if(!buyProofUpgrade(s,id))throw new Error(`Proof upgrade ${id} prerequisites were not satisfied.`);}
function buySys(s:State,id:string,currency:'P'|'K'|'I'='K'){const cost=systemUpgradeCost(s,id);if(!Number.isFinite(cost))throw new Error(`Unknown system upgrade ${id}`);if(currency==='P')ensureP(s,cost);else if(currency==='K')ensureK(s,cost);else ensureI(s,cost);if(!buySystemUpgrade(s,id))throw new Error(`System upgrade ${id} prerequisites were not satisfied.`);}
function buyRepeat(s:State,id:string){const cost=knowledgeCost(s,id);if(!Number.isFinite(cost))throw new Error(`Unknown repeatable upgrade ${id}`);if(['capacity','strengthA','strengthB','mastery','m','n','optimizationProof'].includes(id))ensureP(s,cost);else if(['logical','theorem','knowledge','proof','optimization','induction','equivalence'].includes(id))ensureI(s,cost);else ensureK(s,cost);if(!buyKnowledge(s,id))throw new Error(`Repeatable upgrade ${id} prerequisites were not satisfied.`);}
function setupProof(s:State,count=9){for(const upgrade of proofUpgrades.slice(0,count))buyUpgrade(s,upgrade.id);}
function prepareOptimization(s:State){if(!s.proof.upgrades.includes('optimization'))setupProof(s);for(const [id,target] of [['strengthA',5],['strengthB',5],['mastery',10]] as const){while((s.proof.knowledgeUpgrades[id]??0)<target)buyRepeat(s,id);}s.proof.weightedA=5;s.proof.weightedSum=10;}
function meetOptimizationGate(s:State){prepareOptimization(s);if(!s.proof.challenges.includes(1))completeChallengeFixture(s,1);if(!s.proof.discoveries.includes('weighted'))buySys(s,'weighted','P');if(optimizationOutputFor(s)<1e5)throw new Error(`Fixture Optimization output too low: ${optimizationOutputFor(s)}`);}
function completeChallengeFixture(s:State,id:number){if(s.proof.challenge)throw new Error('Challenge already active.');if(!startChallenge(s,id))throw new Error(`Challenge ${id} requirements incomplete: unsupported checkpoint setup.`);setUnits(s,challengeSpecs[id-1].target);if(!completeChallenge(s))throw new Error(`Could not complete Challenge ${id}.`);}
function reachInduction(s:State,depth=15){if(!s.proof.upgrades.includes('induction')){meetOptimizationGate(s);buyUpgrade(s,'induction');}ensureK(s,1e8);while(s.proof.induction.depth<depth)buyRepeat(s,'depth');}
function reachEquivalence(s:State){reachInduction(s,15);if(!s.proof.challenges.includes(1))completeChallengeFixture(s,1);if(!s.proof.challenges.includes(2))completeChallengeFixture(s,2);if(!s.proof.upgrades.includes('equivalence'))buyUpgrade(s,'equivalence');for(const identity of ['commutative','associative','distributive','product-powers','power-power','binomial-square','difference-squares','completing-square']){const spec=awaitlessIdentity(identity);if(!s.proof.equivalence.identities.includes(identity)){ensureK(s,spec.cost);if(!buyIdentity(s,identity))throw new Error(`Could not buy identity ${identity}`);}}}
function awaitlessIdentity(id:string){return identitySpecs.find(x=>x.id===id)!;}
function reachDeduction(s:State){reachEquivalence(s);if(!s.proof.challenges.includes(3))completeChallengeFixture(s,3);if(!s.proof.upgrades.includes('deduction'))buyUpgrade(s,'deduction');ensureK(s,1e100);for(const id of ['equality-rules','transitivity','nonnegative-squares','square-inequality','am-gm','weighted-am-gm','induction-principle','strong-induction-principle','geometric-sum','binomial-theorem']){if(!s.proof.deduction.discoveries.includes(id)){const spec=deductionSpecs.find(x=>x.id===id)!;ensureK(s,spec.cost);if(!discoverTheorem(s,id))throw new Error(`Could not discover theorem ${id}: ${JSON.stringify(spec.requires)}`);}}}
function reachSynthesis(s:State){reachDeduction(s);for(const id of ['synthesis-one','synthesis-two']){const spec=deductionSpecs.find(x=>x.id===id)!;for(const req of spec.requires){if(req==='strong-induction-principle'&&!s.proof.deduction.discoveries.includes(req)){buySys(s,'strongInduction');const principle=deductionSpecs.find(x=>x.id==='strong-induction-principle')!;ensureK(s,principle.cost);discoverTheorem(s,'strong-induction-principle');}if(req==='weighted-am-gm'||req==='geometric-sum'||req==='binomial-theorem'){if(!s.proof.deduction.discoveries.includes(req))throw new Error(`Missing synthesis prerequisite ${req}`);}}ensureK(s,spec.cost);if(!s.proof.deduction.discoveries.includes(id)&&!discoverTheorem(s,id))throw new Error(`Could not discover ${id}`);}}
function prepareThroughChallenge(s:State,lastCompleted:number){
 prepareOptimization(s);
 if(lastCompleted>=1&&!s.proof.challenges.includes(1))completeChallengeFixture(s,1);
 if(lastCompleted>=1&&!s.proof.discoveries.includes('weighted'))buySys(s,'weighted','P');
 if(lastCompleted>=2){reachInduction(s,15);if(!s.proof.challenges.includes(2))completeChallengeFixture(s,2);}
 if(lastCompleted>=3){reachEquivalence(s);if(!s.proof.challenges.includes(3))completeChallengeFixture(s,3);}
 if(lastCompleted>=4){reachDeduction(s);for(const id of ['theorem-resonance','higher-proof']){const u=proofUpgrades.find(x=>x.id===id)!;ensureP(s,u.cost);if(!s.proof.upgrades.includes(id)&&!buyProofUpgrade(s,id))throw new Error(`Could not purchase ${id}`);}if(!s.proof.deduction.discoveries.includes('induction-principle'))throw new Error('Induction Principle missing');if(!s.proof.deduction.discoveries.includes('am-gm'))throw new Error('AM–GM missing');if(!s.proof.challenges.includes(4))completeChallengeFixture(s,4);const u=proofUpgrades.find(x=>x.id==='mathematical-unity')!;ensureP(s,u.cost);if(!s.proof.upgrades.includes(u.id)&&!buyProofUpgrade(s,u.id))throw new Error('Could not purchase Mathematical Unity');}
 if(lastCompleted>=5){reachSynthesis(s);ensureK(s,1e18);for(const id of ['synthesis-one','synthesis-two'])if(!s.proof.deduction.discoveries.includes(id)&&!discoverTheorem(s,id))throw new Error(`Could not discover ${id}`);if(!s.proof.challenges.includes(5))completeChallengeFixture(s,5);}
 if(lastCompleted>=6){const u=proofUpgrades.find(x=>x.id==='absolute-proof')!;ensureP(s,u.cost);if(!s.proof.upgrades.includes(u.id)&&!buyProofUpgrade(s,u.id))throw new Error('Could not purchase Absolute Proof');ensureK(s,1e25);if(!s.proof.deduction.discoveries.includes('unification')&&!discoverTheorem(s,'unification'))throw new Error('Could not discover Mathematical Unification');if(!s.proof.challenges.includes(6))completeChallengeFixture(s,6);}
}
function prepareChallenge(s:State,id:number){if(id===1)prepareOptimization(s);else prepareThroughChallenge(s,id-1);if(id>=2)reachInduction(s,15);if(id>=3)reachEquivalence(s);if(id>=4){reachDeduction(s);for(const u of ['theorem-resonance','higher-proof']){const spec=proofUpgrades.find(x=>x.id===u)!;ensureP(s,spec.cost);if(!s.proof.upgrades.includes(u)&&!buyProofUpgrade(s,u))throw new Error(`Could not purchase ${u}`);}}
 if(id>=5){reachSynthesis(s);if(!s.proof.challenges.includes(4))completeChallengeFixture(s,4);const unity=proofUpgrades.find(x=>x.id==='mathematical-unity')!;ensureP(s,unity.cost);if(!s.proof.upgrades.includes(unity.id)&&!buyProofUpgrade(s,unity.id))throw new Error('Could not purchase Mathematical Unity');ensureK(s,1e18);for(const node of ['synthesis-one','synthesis-two'])if(!s.proof.deduction.discoveries.includes(node)&&!discoverTheorem(s,node))throw new Error(`Could not discover ${node}`);}
 if(id===6){if(!s.proof.challenges.includes(5))completeChallengeFixture(s,5);const last=proofUpgrades.find(x=>x.id==='absolute-proof')!;ensureP(s,last.cost);if(!s.proof.upgrades.includes(last.id)&&!buyProofUpgrade(s,last.id))throw new Error('Could not purchase Absolute Proof');ensureK(s,1e25);if(!s.proof.deduction.discoveries.includes('unification')&&!discoverTheorem(s,'unification'))throw new Error('Could not discover Mathematical Unification');}
}
const optimizationOutputFor=optimizationEffectiveOutput;
function createProofCheckpoint(id:string):State{
 const s=freshProof();if(id==='fresh-proof')return s;
 if(id==='early-proof'){setupProof(s,3);return s;}
 if(id==='automation-unlocked'){setupProof(s,5);return s;}
 if(id==='maximum-product'){setupProof(s);return s;}
 if(id==='weighted-optimization'){meetOptimizationGate(s);return s;}
 if(id==='induction'){meetOptimizationGate(s);buyUpgrade(s,'induction');return s;}
 if(id==='equivalence'||id==='mathematical-equivalence'){reachEquivalence(s);return s;}
 if(id==='deduction'||id==='logical-deduction'){reachDeduction(s);return s;}
 const match=/^challenge-(\d)$/.exec(id);if(match){const n=Number(match[1]);prepareChallenge(s,n);if(!startChallenge(s,n))throw new Error(`Could not enter Challenge ${n}: ${JSON.stringify(challengeRequirementsLookup(s,n))}`);return s;}
 if(id==='mid-proof'){reachEquivalence(s);return s;}
 if(id==='late-proof'){prepareThroughChallenge(s,5);return s;}
 if(id==='final-challenge'){prepareChallenge(s,6);if(!startChallenge(s,6))throw new Error('Could not enter final Challenge.');return s;}
 if(id==='strong-induction'){prepareThroughChallenge(s,2);buySys(s,'strongInduction');return s;}
 if(id==='final-insight'){prepareThroughChallenge(s,6);ensureI(s,1e20);buySys(s,'unifiedReasoning','I');return s;}
 if(id==='ready-algebra'){prepareThroughChallenge(s,6);ensureI(s,1e50);buySys(s,'unifiedReasoning','I');setProofs(s,1e100);s.proof.algebraEligible=true;if(!canPrestigeAlgebra(s))throw new Error('Ready Algebra checkpoint does not satisfy prestige.');return s;}
 throw new Error(`Unknown Proof checkpoint ${id}`);
}
const challengeRequirementsLookup=challengeRequirements;
function expressionCheckpoint(id:string){const s=fresh();if(id==='fresh-expression')return s;const steps:Record<string,number>={'linear-unlocked':1,'quadratic-unlocked':2,'factor-unlocked':3,'exponent-unlocked':4};if(id==='ready-proof'){for(const d of discoveryIds)purchaseDiscovery(s,d);setUnits(s,config.prestige.cost);return s;}const count=steps[id];if(count===undefined)throw new Error(`Unknown Expression checkpoint ${id}`);for(const d of discoveryIds.slice(0,count))purchaseDiscovery(s,d);return s;}
const expressionCheckpoints:TestingCheckpoint[]=[
 {id:'fresh-expression',name:'Fresh Expression',summary:'New save state: 0 Units and no producers or discoveries.',create:()=>expressionCheckpoint('fresh-expression')},
 {id:'linear-unlocked',name:'Linear unlocked',summary:'Linear is unlocked; later producers remain locked.',create:()=>expressionCheckpoint('linear-unlocked')},
 {id:'quadratic-unlocked',name:'Quadratic unlocked',summary:'Linear and Quadratic discoveries are purchased.',create:()=>expressionCheckpoint('quadratic-unlocked')},
 {id:'factor-unlocked',name:'Factor unlocked',summary:'Expression progression through Distribution is purchased.',create:()=>expressionCheckpoint('factor-unlocked')},
 {id:'exponent-unlocked',name:'Exponent unlocked',summary:'All four Expression discoveries are purchased.',create:()=>expressionCheckpoint('exponent-unlocked')},
 {id:'ready-proof',name:'Ready for first Proof',summary:`All discoveries are purchased and ${config.prestige.cost.toLocaleString()} Units are available.`,create:()=>expressionCheckpoint('ready-proof')},
];
const proofMeta:Record<string,[string,string]>={
 'fresh-proof':['Fresh Proof','Exactly one Proof after natural first prestige; Buy Max unlocked and other systems untouched.'],
 'early-proof':['Early Proof','The first three Proof upgrades are purchased.'],
 'automation-unlocked':['Automation unlocked','Automation is unlocked; autobuyers remain unpurchased and off.'],
 'maximum-product':['Maximum Product unlocked','Optimization is unlocked with the unweighted product objective.'],
 'weighted-optimization':['Weighted Optimization unlocked','Weighted objective, exponents, and eligible Optimization output are available.'],
 'induction':['Induction unlocked','Induction is unlocked at its starting depth and Knowledge production is active.'],
 'strong-induction':['Strong Induction','Challenge II and the second-order Induction recurrence are unlocked.'],
 'equivalence':['Mathematical Equivalence unlocked','Challenge II and the required Induction progression are complete.'],
 'deduction':['Logical Deduction unlocked','All eight identities and Challenge III are complete.'],
 'mid-proof':['Mid Proof','Equivalence systems are established for exercising mid-layer progression.'],
 'late-proof':['Late Proof','Proof upgrade and theorem prerequisites through Challenge V are prepared.'],
 'final-challenge':['Final Challenge','All sixteen Proof upgrades and prerequisite systems are prepared.'],
 'final-insight':['Final Insight progression','Challenge VI and Unified Reasoning are complete; the final Knowledge-based Insight scaling is active.'],
 'ready-algebra':['Ready for Algebra prestige','Unified Reasoning and exact spendable Proof/Insight thresholds are present.'],
};
const proofCheckpoints:TestingCheckpoint[]=[...Object.entries(proofMeta).map(([id,[name,summary]])=>({id,name,summary,create:()=>createProofCheckpoint(id)})),...challengeSpecs.map((x,i)=>({id:`challenge-${i+1}`,name:`Challenge ${i+1} · ${x.name}`,summary:`Valid progression through Challenge ${i} with the selected Challenge active.`,create:()=>createProofCheckpoint(`challenge-${i+1}`)}))];
const validateExpression=(s:State)=>s.config===config.id&&!s.proof.challenge&&Number.isFinite(derived(s).rate);
const validateProof=(s:State)=>s.config===config.id&&s.proofAwarded&&Number.isFinite(derived(s).rate);
function algebraCheckpoint(id:string){const s=fresh();s.proof.algebra=1;s.proofUnlocked=s.proofAwarded=true;s.proof.lifetimeEarned=s.proof.totalProofs=1;s.proof.prestiges=1;if(id==='fresh-algebra')return s;if(['first-engine','first-upgrade','workshop-rack','roots-found','geometry-ready'].includes(id)){submitAlgebraAnswer(s.algebraSession,'balance-one',4);if(id==='first-upgrade')buyAlgebraUpgrade(s.algebraSession,'lemma-network');if(['workshop-rack','roots-found','geometry-ready'].includes(id)){submitAlgebraAnswer(s.algebraSession,'balance-two',5);s.algebraSession.solutions=20;buyAlgebraUpgrade(s.algebraSession,'engine-slot');}if(id==='roots-found'||id==='geometry-ready'){assignAlgebraUtility(s.algebraSession,'balance-two');submitPolynomialRoots(s.algebraSession,3,2);}if(id==='geometry-ready'){s.algebraSession.equipped=['balance-two'];s.algebraSession.utilityEngine='balance-one';claimEngineInterpretation(s.algebraSession);claimGeometryReadiness(s.algebraSession,s.proof.algebra);}return s;}throw new Error(`Unknown Algebra checkpoint ${id}`);}
const algebraCheckpoints:TestingCheckpoint[]=[
 {id:'fresh-algebra',name:'Fresh Algebra · first equation',summary:'Algebra is open, the first equation is ready, and no Solutions or solve claims are granted.',create:()=>algebraCheckpoint('fresh-algebra')},
 {id:'first-engine',name:'First engine equipped',summary:'The first equation has been correctly solved once; 12 Solutions and the 1/sec Balance Engine are available.',create:()=>algebraCheckpoint('first-engine')},
 {id:'first-upgrade',name:'First upgrade · steady route',summary:'The first equation is solved and Lemma Network adds +2 Solutions/sec with the Balance Engine.',create:()=>algebraCheckpoint('first-upgrade')},
 {id:'workshop-rack',name:'Workshop Rack · engine roles',summary:'Both engines are solved and the Core/Utility loadout is available.',create:()=>algebraCheckpoint('workshop-rack')},
 {id:'roots-found',name:'Roots found · Geometry path',summary:'The polynomial has been factored once; Inverse Utility can now build Mastery steadily.',create:()=>algebraCheckpoint('roots-found')},
 {id:'geometry-ready',name:'Algebra capstone · Geometry ready',summary:'The prior Proof achievement is recorded and Algebra chapter readiness is saved.',create:()=>algebraCheckpoint('geometry-ready')},
];
const validateAlgebra=(s:State)=>s.config===config.id&&s.proof.algebra>0&&s.proofUnlocked&&s.proofAwarded&&s.proof.lifetimeEarned>0&&Number.isFinite(s.algebraSession.solutions)&&Number.isFinite(derived(s).rate);
export const testingLayers:TestingLayerDefinition[]=[];
export function registerTestingLayer(layer:TestingLayerDefinition){const index=testingLayers.findIndex(x=>x.id===layer.id);if(index<0)testingLayers.push(layer);else testingLayers[index]=layer;return layer;}
registerTestingLayer({id:'expression',name:'Expression',currencies:['Units'],systems:['linearDiscovery','quadraticDiscovery','distribution','exponentiation'],controls:['currency','producer quantities','upgrades','systems','prestige','production inspection','time simulation','custom checkpoints'],fresh:()=>expressionCheckpoint('fresh-expression'),stages:{fresh:'fresh-expression',early:'linear-unlocked',mid:'quadratic-unlocked',late:'exponent-unlocked',prePrestige:'ready-proof'},checkpoints:expressionCheckpoints,validate:validateExpression});
registerTestingLayer({id:'proof',name:'Proof',currencies:['Units','Proofs','Knowledge','Insight'],systems:['optimization','weighted','induction','equivalence','deduction','challenges','algebra'],controls:['currency','producer quantities','upgrades','systems','variables','challenges','prestige','automation','production inspection','time simulation','custom checkpoints'],fresh:()=>createProofCheckpoint('fresh-proof'),stages:{fresh:'fresh-proof',early:'early-proof',mid:'mid-proof',late:'late-proof',prePrestige:'ready-algebra'},checkpoints:proofCheckpoints,validate:validateProof});
registerTestingLayer({id:'algebra',name:'Algebra',currencies:['Solutions'],systems:['balance-one','balance-two','exploration','lemma-network','engine-slot'],controls:['currency','upgrades','equations','engines','time simulation','custom checkpoints'],fresh:()=>algebraCheckpoint('fresh-algebra'),stages:{fresh:'fresh-algebra',early:'first-engine',mid:'first-upgrade',late:'first-upgrade',prePrestige:'fresh-algebra'},checkpoints:algebraCheckpoints,validate:validateAlgebra});
function geometryCheckpoint(id:string){const s=algebraCheckpoint('geometry-ready'),g=s.geometrySession;if(id==='fresh-geometry')return s;if(id==='first-studies'||id==='series-ready'||id==='atlas-study'){toggleGeometryCell(g,5);claimGeometryStudy(g,'area');claimGeometryStudy(g,'boundary');if(id==='first-studies')return s;buyGeometryUpgrade(g,'survey-plot');toggleGeometryCell(g,1);claimGeometryCapstone(g);if(id==='series-ready')return s;buyGeometryUpgrade(g,'survey-atlas');g.cells=[1,4,5,6,9];claimGeometryStudy(g,'atlas');return s;}throw new Error(`Unknown Geometry checkpoint ${id}`);}
const geometryCheckpoints:TestingCheckpoint[]=[
 {id:'fresh-geometry',name:'Fresh Geometry · connected seed',summary:'Algebra is complete; the starter domino is connected, editable and producing Tesserae.',create:()=>geometryCheckpoint('fresh-geometry')},
 {id:'first-studies',name:'Area and boundary studies',summary:'The three-tile L arrangement demonstrates area and perimeter claims with no currency wall.',create:()=>geometryCheckpoint('first-studies')},
 {id:'series-ready',name:'Geometry capstone · Series ready',summary:'A connected four-tile T shape meets area 4 and perimeter 10 in one layout.',create:()=>geometryCheckpoint('series-ready')},
 {id:'atlas-study',name:'Survey Atlas · plus study',summary:'The expanded board records the five-tile plus shape with area 5 and perimeter 12.',create:()=>geometryCheckpoint('atlas-study')},
];
const validateGeometryLayer=(s:State)=>s.config===config.id&&s.algebraSession.geometryReady&&validateGeometrySession(s.geometrySession)&&Number.isFinite(derived(s).rate);
registerTestingLayer({id:'geometry',name:'Geometry',currencies:['Tesserae'],systems:['spatial-layout','area','boundary','algebra-affinity','series-preview'],controls:['currency','tile placement','layout metrics','affinity','studies','upgrades','undo/reset','time simulation','custom checkpoints'],fresh:()=>geometryCheckpoint('fresh-geometry'),stages:{fresh:'fresh-geometry',early:'first-studies',mid:'series-ready',late:'atlas-study',prePrestige:'series-ready'},checkpoints:geometryCheckpoints,validate:validateGeometryLayer});
function seriesCheckpoint(id:string){const s=geometryCheckpoint('series-ready'),x=s.seriesSession;if(id==='fresh-series')return s;const finish=()=>{let n=0;while(x.activePlan&&n++<SERIES_CONFIG.forecastHorizon)advanceSeriesPlanStep(x);};if(id==='burst-window'||id==='burst-complete'||id==='series-ready'||id==='forecast-six'){setSeriesRecipe(x,'geometric-decay');setSeriesHorizon(x,2);commitSeriesWindow(x);if(id==='burst-window'){advanceSeriesPlanStep(x);return s;}finish();if(id==='burst-complete')return s;}if(id==='series-ready'||id==='forecast-six'){setSeriesRecipe(x,'geometric-growth');setSeriesHorizon(x,3);commitSeriesWindow(x);finish();if(id==='series-ready')return s;buySeriesUpgrade(x,'forecast-ledger');buySeriesUpgrade(x,'recovery-reserve');setSeriesHorizon(x,6);return s;}throw new Error(`Unknown Series checkpoint ${id}`);}
const seriesCheckpoints:TestingCheckpoint[]=[
 {id:'fresh-series',name:'Fresh Series · choose a plan',summary:'The Geometry capstone is saved; 20 Marks and three exact recipe forecasts are ready.',create:()=>seriesCheckpoint('fresh-series')},
 {id:'burst-window',name:'Burst window · one term committed',summary:'The short Fading Echo plan is committed; its first discrete term has paid out.',create:()=>seriesCheckpoint('burst-window')},
 {id:'burst-complete',name:'Burst recorded · accumulation next',summary:'The two-term Fading Echo plan is complete and its one-time surge objective is recorded.',create:()=>seriesCheckpoint('burst-complete')},
 {id:'series-ready',name:'Series capstone · Linear Algebra ready',summary:'Distinct decay and doubling plans have completed both burst and accumulation objectives.',create:()=>seriesCheckpoint('series-ready')},
 {id:'forecast-six',name:'Extended forecast · six-step plan',summary:'Forecast Ledger and Recovery Reserve are active; the six-step horizon is selectable.',create:()=>seriesCheckpoint('forecast-six')},
];
const validateSeriesLayer=(s:State)=>s.config===config.id&&s.geometrySession.seriesReady&&validateSeriesSession(s.seriesSession)&&Number.isFinite(derived(s).rate);
registerTestingLayer({id:'series',name:'Series',currencies:['Marks'],systems:['arithmetic','geometric-growth','geometric-decay','forecast-ledger','recovery-reserve'],controls:['recipe selection','horizon planning','forecast','window commitment','discrete steps','recovery','time simulation','custom checkpoints'],fresh:()=>seriesCheckpoint('fresh-series'),stages:{fresh:'fresh-series',early:'burst-complete',mid:'series-ready',late:'forecast-six',prePrestige:'series-ready'},checkpoints:seriesCheckpoints,validate:validateSeriesLayer});

function linearAlgebraCheckpoint(id:string){const s=seriesCheckpoint('series-ready'),x=s.linearAlgebraSession;if(id==='fresh-linear')return s;if(id==='intro-focus'){configureLinearMatrix(x,[4,0,4,0]);runLinearPlan(x);return s;}if(id==='bottleneck'||id==='contract-open'||id==='capstone'){configureLinearMatrix(x,[4,0,4,0]);runLinearPlan(x);configureLinearMatrix(x,[2,2,2,2]);runLinearPlan(x);if(id==='bottleneck'||id==='contract-open')return s;buyLinearUpgrade(x,'wide-manifold');chooseLinearContractMode(x,'wide-manifold');configureLinearMatrix(x,[4,2,2,4]);runLinearPlan(x);if(!claimLinearContract(x))throw new Error('Could not fulfill the authored Adapter Contract fixture.');return s;}throw new Error(`Unknown Linear Algebra checkpoint ${id}`);}
const linearCheckpoints:TestingCheckpoint[]=[
 {id:'fresh-linear',name:'Fresh Linear Algebra · route streams',summary:'Series is complete; six charge and a four-point-per-source routing matrix are ready.',create:()=>linearAlgebraCheckpoint('fresh-linear')},
 {id:'intro-focus',name:'Focused route · North surge',summary:'North is concentrated using one valid splitter transform.',create:()=>linearAlgebraCheckpoint('intro-focus')},
 {id:'bottleneck',name:'Bottleneck · meet both ports',summary:'A deliberately uneven route shows the two-port bottleneck.',create:()=>linearAlgebraCheckpoint('bottleneck')},
 {id:'contract-open',name:'Adapter Contract · route choice',summary:'Focused and Balanced receipts are complete; 26 Charge is available to buy a route upgrade.',create:()=>linearAlgebraCheckpoint('contract-open')},
 {id:'capstone',name:'Capstone · Adapter Contract complete',summary:'The Wide Manifold route fulfills the two-port contract and prepares Unification.',create:()=>linearAlgebraCheckpoint('capstone')},
];
const validateLinearLayer=(s:State)=>s.config===config.id&&s.seriesSession.linearAlgebraReady&&validateLinearSession(s.linearAlgebraSession)&&Number.isFinite(derived(s).rate);
registerTestingLayer({id:'linear-algebra',name:'Linear Algebra',currencies:['Charge'],systems:['two-port-routing','series-adapters','wide-manifold','adapter-contract'],controls:['allocation matrix','source adapter','preview calculation','routing action','upgrades','contract mode','contract receipt','time simulation','custom checkpoints'],fresh:()=>linearAlgebraCheckpoint('fresh-linear'),stages:{fresh:'fresh-linear',early:'intro-focus',mid:'contract-open',late:'capstone',prePrestige:'capstone'},checkpoints:linearCheckpoints,validate:validateLinearLayer});
function unificationCheckpoint(id:string){const s=linearAlgebraCheckpoint('capstone'),u=s.unificationSession;if(id==='unification-intro')return s;if(id==='before-readout'){chooseUnification(u,'schedule','echo');chooseUnification(u,'feedback','soft-return');advanceUnification(u);return s;}if(id==='post-ending'){while(!s.unificationSession.endingClaimed&&s.unificationSession.steps<UNIFICATION_CONFIG.stepLimit){advanceUnification(u);claimUnificationEnding(u,s.linearAlgebraSession);}if(!s.unificationSession.endingClaimed)throw new Error('Could not claim the Unification ending fixture.');return s;}throw new Error(`Unknown Unification checkpoint ${id}`);}
const unificationCheckpoints:TestingCheckpoint[]=[
 {id:'unification-intro',name:'Unification · choose the convergence',summary:'All earlier receipts are saved; choose a Geometry target, Series schedule and Linear feedback preset.',create:()=>unificationCheckpoint('unification-intro')},
 {id:'before-readout',name:'Before the readout · one-time hit',summary:'The Echo briefly reaches the compact target but its true limit is zero.',create:()=>unificationCheckpoint('before-readout')},
 {id:'post-ending',name:'After the ending · replay or return',summary:'A stable plan has earned the ending title. Earlier chapter receipts remain saved.',create:()=>unificationCheckpoint('post-ending')},
];
const validateUnificationLayer=(s:State)=>s.config===config.id&&s.seriesSession.linearAlgebraReady&&s.linearAlgebraSession.unificationReady&&validateUnificationSession(s.unificationSession)&&Number.isFinite(derived(s).rate);
registerTestingLayer({id:'unification',name:'Unification',currencies:['Charge'],systems:['geometry-footprint','series-schedule','linear-feedback','convergence-lens'],controls:['choose a target','choose a sequence','choose feedback','step recurrence','live convergence forecast','ending and replay','custom checkpoints'],fresh:()=>unificationCheckpoint('unification-intro'),stages:{fresh:'unification-intro',early:'before-readout',mid:'before-readout',late:'post-ending',prePrestige:'post-ending'},checkpoints:unificationCheckpoints,validate:validateUnificationLayer});

export function getTestingLayer(id:TestingLayerId){const found=testingLayers.find(x=>x.id===id);if(!found)throw new Error(`Testing layer is not registered: ${id}`);return found;}
export function createTestingCheckpoint(layer:TestingLayerId,id:string){const def=getTestingLayer(layer),point=def.checkpoints.find(x=>x.id===id);if(!point)throw new Error(`Unknown ${def.name} checkpoint: ${id}`);const s=point.create();if(!def.validate(s))throw new Error(`Generated checkpoint failed ${def.name} validation: ${point.name}`);return s;}
export function validateTestingState(layer:TestingLayerId,s:State){return getTestingLayer(layer).validate(s);}
