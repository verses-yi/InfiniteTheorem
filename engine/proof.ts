import {producerIds,type Producer} from './content.ts';
import {UNIT,amount,canPrestige,derived,price,preview,buy,resetExpression,unlocked,type State,units} from './game.ts';

export type ProofUpgrade={id:string;name:string;cost:number;description:string;requires?:string;show?:(s:State)=>boolean};
export const proofUpgrades:ProofUpgrade[]=[
 {id:'initial',name:'Initial Foundation',cost:1,description:'Start each Expression run with 5 Units.'},
 {id:'constant-mastery',name:'Constant Mastery',cost:1,description:'Double Constant production.'},
 {id:'automation',name:'Automation Discovery',cost:1,description:'Unlock independent producer automation.'},
 {id:'linear-mastery',name:'Linear Mastery',cost:2,description:'Double Linear production.',requires:'reasoning'},
 {id:'simplification',name:'Simplification',cost:2,description:'Reduce producer prices by 15%.'},
 {id:'quadratic-mastery',name:'Quadratic Mastery',cost:3,description:'Double Quadratic production.',requires:'reasoning'},
 {id:'constant-foundation',name:'Constant Foundation',cost:3,description:'Start with 10 Constants.',requires:'initial'},
 {id:'auto-linear',name:'Auto Linear',cost:2,description:'Unlock Linear automation.',requires:'automation'},
 {id:'reasoning',name:'Mathematical Reasoning',cost:5,description:'Unlock Theorems and Knowledge.'},
 {id:'linear-foundation',name:'Linear Foundation',cost:5,description:'Start with 5 Linears and unlock Linear.',requires:'constant-foundation'},
 {id:'auto-quadratic',name:'Auto Quadratic',cost:3,description:'Unlock Quadratic automation.',requires:'auto-linear'},
 {id:'enhanced-distribution',name:'Enhanced Distribution',cost:5,description:'Factor production ×1.5.',requires:'challenge-1'},
 {id:'quadratic-foundation',name:'Quadratic Foundation',cost:10,description:'Start with 5 Quadratics and unlock them.',requires:'linear-foundation'},
 {id:'auto-factor',name:'Auto Factor',cost:5,description:'Unlock Factor automation.',requires:'auto-quadratic'},
 {id:'knowledge-foundation',name:'Knowledge Foundation',cost:8,description:'Knowledge generation ×1.5.',requires:'reasoning'},
 {id:'factor-foundation',name:'Factor Foundation',cost:15,description:'Start each run with Factor 2.',requires:'quadratic-foundation'},
 {id:'auto-exponent',name:'Auto Exponent',cost:8,description:'Unlock Exponent automation.',requires:'auto-factor'},
 {id:'advanced-distribution',name:'Advanced Distribution',cost:12,description:'Factor production ×2.',requires:'challenge-2'},
 {id:'exponent-foundation',name:'Exponent Foundation',cost:25,description:'Unlock Exponent and start at effective power 1.2.',requires:'factor-foundation'},
 {id:'mastery-constant-ii',name:'Constant Mastery II',cost:20,description:'Constant production ×2.',requires:'challenge-2'},
 {id:'mastery-linear-ii',name:'Linear Mastery II',cost:25,description:'Linear production ×2.',requires:'challenge-3'},
 {id:'mastery-quadratic-ii',name:'Quadratic Mastery II',cost:30,description:'Quadratic production ×2.',requires:'challenge-3'},
 {id:'efficient-amplification',name:'Efficient Amplification',cost:35,description:'Amplification costs ×0.8.',requires:'challenge-4'},
 {id:'efficient-discovery',name:'Efficient Discovery',cost:25,description:'Expression discovery costs ×0.8.',requires:'challenge-2'},
 {id:'advanced-simplification',name:'Advanced Simplification',cost:40,description:'Producer costs ×0.75.',requires:'challenge-3'},
 {id:'mathematical-optimization',name:'Mathematical Optimization',cost:40,description:'Weighted Optimization reward ×1.2.',requires:'weighted'},
 {id:'exponential-mastery',name:'Exponential Mastery',cost:50,description:'Increase Exponent effectiveness.',requires:'challenge-5'},
 {id:'unified-foundation',name:'Unified Foundation',cost:60,description:'Starting foundations are 25% stronger.',requires:'challenge-5'},
 {id:'complete-simplification',name:'Complete Simplification',cost:100,description:'Producer prices ×0.7.',requires:'challenge-6'},
 {id:'theorem-mastery',name:'Theorem Mastery',cost:30,description:'Strengthen theorem bonuses.',requires:'weighted'},
 {id:'mathematical-capacity',name:'Mathematical Capacity',cost:40,description:'Increase optimization capacity.',requires:'challenge-3'},
 {id:'advanced-deduction',name:'Advanced Deduction',cost:75,description:'Unlock advanced proof construction.',requires:'proof-amgm'},
 {id:'challenge-mastery',name:'Challenge Mastery',cost:80,description:'Completed challenge rewards ×1.25.',requires:'challenge-4'},
 {id:'proof-reinforcement',name:'Proof Reinforcement',cost:120,description:'Increase Proof income by 25%.',requires:'challenge-5'},
 {id:'final-reasoning',name:'Final Reasoning',cost:200,description:'Unlock the final Challenge.',requires:'challenge-5'}
];
export const challengeSpecs=[
 {name:'I — Pure Constant',restriction:'Constants only',target:100_000,reward:'Knowledge generation ×1.25'},
 {name:'II — First Degree',restriction:'Constants and Linears only',target:1_000_000,reward:'Linear production ×1.5'},
 {name:'III — Undistributed',restriction:'Factor and Exponent disabled',target:10_000_000,reward:'Factor production ×1.5'},
 {name:'IV — Unamplified',restriction:'Expression amplification disabled',target:25_000_000,reward:'Producer amplification ×1.25'},
 {name:'V — Limited Growth',restriction:'Exponent fixed at 1',target:100_000_000,reward:'Exponent production ×1.5'},
 {name:'VI — Final Proof',restriction:'No Factor, Exponent or amplifications',target:1_000_000_000,reward:'Algebra prestige eligibility'}
];
export function canBuyProofUpgrade(s:State,u:ProofUpgrade){return s.proofs>=u.cost&&(!u.requires||isUnlocked(s,u.requires))&&!s.proof.upgrades.includes(u.id);}
export function isUnlocked(s:State,requires:string){if(requires==='reasoning')return s.proof.upgrades.includes('reasoning');if(requires==='weighted')return s.proof.discoveries.includes('weighted');if(requires==='proof-amgm')return s.proof.discoveries.includes('amgm');const m=/^(challenge)-(\d)$/.exec(requires);if(m)return s.proof.challenges.includes(Number(m[2]));return true;}
export function buyProofUpgrade(s:State,id:string){const u=proofUpgrades.find(x=>x.id===id);if(!u||!canBuyProofUpgrade(s,u))return false;s.proofs-=u.cost;s.proof.spent-=u.cost;s.proof.upgrades.push(id);if(id==='mathematical-capacity')s.proof.sum+=5;s.revision++;return true;}
export function knowledgeCost(s:State,id:string){const level=s.proof.knowledgeUpgrades[id]??0;const cost:Record<string,number>={capacity:10*1.8**level,strengthA:15*1.8**level,strengthB:15*1.8**level,amplification:15*2**level,mastery:25*2.2**level,weightedCapacity:40*2**level,m:30*2**level,n:30*2**level,weightedPower:60*2**level,equivalence:50*2**level,distribution:50*2**level,exponentReasoning:75*2**level,proofReinforcement:100*2**level,theoremReinforcement:80*2**level,challengeReinforcement:150*2**level,deductionMastery:125*2**level};return cost[id]??Infinity;}
export function canBuyKnowledge(s:State,id:string){const level=s.proof.knowledgeUpgrades[id]??0;const cost=knowledgeCost(s,id);if(!Number.isFinite(cost)||level>=100||s.proof.knowledge<cost)return false;if(id==='capacity'&&s.proof.sum>=10000||id==='weightedCapacity'&&s.proof.weightedSum>=10000)return false;return true;}
export function buyKnowledge(s:State,id:string){if(!canBuyKnowledge(s,id))return false;const levels=s.proof.knowledgeUpgrades;const level=levels[id]??0;const c=knowledgeCost(s,id);s.proof.knowledge-=c;levels[id]=level+1;if(id==='capacity')s.proof.sum+=5;if(id==='weightedCapacity')s.proof.weightedSum+=5;if(id==='m')s.proof.m+=.25;if(id==='n')s.proof.n+=.25;s.revision++;return true;}
export function toggleAutomation(s:State,id:Producer){const gate:Record<Producer,string>={constant:'automation',linear:'auto-linear',quadratic:'auto-quadratic',factor:'auto-factor',exponent:'auto-exponent'};if(!s.proof.upgrades.includes(gate[id]))return false;s.proof.automation[id]=!s.proof.automation[id];s.revision++;return true;}
export function automationCycle(s:State){if(s.proof.automationPaused||!s.proof.upgrades.includes('automation'))return 0;let bought=0;const eligible=producerIds.filter(id=>s.proof.automation[id]&&unlocked(s,id)&&(!s.proof.challenge||challengeAllows(s.proof.challenge.id,id)));const done=new Set<Producer>();for(let tries=0;tries<eligible.length;tries++){const rank=eligible.filter(id=>!done.has(id)).map(id=>({id,gain:marginal(s,id),cost:price(s,id)})).sort((a,b)=>b.gain/units(b.cost)-a.gain/units(a.cost));if(!rank.length)break;const id=rank[0].id;done.add(id);if(buy(s,preview(s,id)))bought++;}return bought;}
function marginal(s:State,id:Producer){const d=derived(s),base=d.rate;const copy={...s,owned:{...s.owned},purchases:{...s.purchases}} as State;copy.balance+=price(s,id);copy.owned[id]++;copy.purchases[id]++;return derived(copy).rate-base;}
export function buyMax(s:State){if(!s.proof.upgrades.includes('buy-max'))return 0;let n=0,guard=0;while(guard++<1000){const options=producerIds.filter(id=>unlocked(s,id)&&(!s.proof.challenge||challengeAllows(s.proof.challenge.id,id))).map(id=>({id,gain:marginal(s,id),cost:price(s,id)})).filter(x=>x.cost<=s.balance&&x.gain>0).sort((a,b)=>b.gain/units(b.cost)-a.gain/units(a.cost)||producerIds.indexOf(a.id)-producerIds.indexOf(b.id));if(!options.length)break;if(!buy(s,preview(s,options[0].id)))break;n++;}return n;}
export function challengeAllows(id:number,p:Producer){if(id===1)return p==='constant';if(id===2)return p==='constant'||p==='linear';if(id===3||id===4)return p!=='factor'&&p!=='exponent';if(id===5)return p!=='exponent';return p==='constant'||p==='linear'||p==='quadratic';}
export function canStartChallenge(s:State,id:number){return id>=1&&id<=6&&!s.proof.challenge&&(id!==1||s.proof.discoveries.includes('amgm'))&&(id===1||s.proof.challenges.includes(id-1))&&(id!==6||s.proof.upgrades.includes('final-reasoning'));}
export function canCompleteChallenge(s:State){const id=s.proof.challenge?.id;return Boolean(id&&units(s.balance)>=challengeSpecs[id-1].target);}
export function startChallenge(s:State,id:number){if(!canStartChallenge(s,id))return false;const snapshot={balance:String(s.balance),lifetime:String(s.lifetime),owned:{...s.owned},purchases:{...s.purchases},discoveries:[...s.discoveries],amplifications:{...s.amplifications},doublings:[...s.doublings],efficiencies:{...s.efficiencies}};s.proof.challenge={id,started:s.time};(s.proof as any).challengeBackup=snapshot;resetExpression(s);s.revision++;return true;}
function restoreChallengeRun(s:State){const b=(s.proof as any).challengeBackup;if(b){s.balance=BigInt(b.balance);s.lifetime=BigInt(b.lifetime);s.owned=b.owned;s.purchases=b.purchases;s.discoveries=new Set(b.discoveries);s.amplifications=b.amplifications;s.doublings=new Set(b.doublings);s.efficiencies=b.efficiencies;}delete (s.proof as any).challengeBackup;}
export function abandonChallenge(s:State){if(!s.proof.challenge)return false;restoreChallengeRun(s);s.proof.challenge=null;s.revision++;return true;}
export function completeChallenge(s:State){const id=s.proof.challenge?.id;if(!id||!canCompleteChallenge(s))return false;if(!s.proof.challenges.includes(id)){s.proof.challenges.push(id);s.proof.history.push('Challenge '+id+' completed');if(id===2)s.proof.discoveries.push('weighted');if(id===6)s.proof.algebraEligible=true;}restoreChallengeRun(s);s.proof.challenge=null;s.revision++;return true;}
export const proofChains:Record<string,string[]>={amgm:['(a − b)² ≥ 0','a² − 2ab + b² ≥ 0','(a + b)² ≥ 4ab','ab ≤ ((a + b)/2)²'],differenceSquares:['(a + b)(a − b)','a² − ab + ab − b²','a² − b²'],distributive:['c(a + b)','ca + cb'],commutative:['a + b','b + a'],associative:['(a + b) + c','a + (b + c)'],powerProduct:['aᵐ · aⁿ','aᵐ⁺ⁿ'],zeroProduct:['ab = 0','a = 0 or b = 0']};
export function addProofStep(s:State,proofId:string,step:string){const chain=proofChains[proofId];if(!chain||!chain.includes(step)||proofId==='differenceSquares'&&!s.proof.upgrades.includes('advanced-deduction')&&!s.proof.challenges.includes(3))return false;const next=(s.proof.workspaces[proofId] as string[]);if(next.length>=chain.length||chain[next.length]!==step)return false;next.push(step);if(next.length===chain.length&&!s.proof.completedProofs.includes(proofId)){s.proof.completedProofs.push(proofId);if(!s.proof.history.includes(proofId))s.proof.history.push(proofId);if(proofId==='amgm')s.proof.discoveries.push('amgm');if(proofId==='differenceSquares')s.proof.discoveries.push('difference-squares');s.proof.knowledge=Math.min(Number.MAX_SAFE_INTEGER,s.proof.knowledge+25);}s.revision++;return true;}
export function resetProofWorkspace(s:State){s.proof.workspace=[];s.revision++;}
export function earnAlgebra(s:State){if(!s.proof.algebraEligible||s.proofs<1000)return false;s.proof.algebra++;s.proofs=0;s.proof.spent=0;s.proof.cycleEarned=0;s.proof.prestiges=0;s.proof.knowledge=0;s.proof.knowledgeUpgrades={};s.proof.upgrades=[];s.proof.automation={constant:false,linear:false,quadratic:false,factor:false,exponent:false};s.proof.challenges=[];s.proof.discoveries=[];s.proof.workspace=[];s.proof.workspaces={amgm:[],differenceSquares:[],distributive:[],commutative:[],associative:[],powerProduct:[],zeroProduct:[]};s.proof.completedProofs=[];s.proof.allocation=5;s.proof.sum=10;s.proof.weightedA=5;s.proof.weightedSum=10;s.proof.m=1;s.proof.n=1;s.proof.foundationExponent=0;s.proof.automationPaused=false;s.proof.challenge=null;s.proof.algebraEligible=false;resetExpression(s);s.proofAwarded=true;s.proofUnlocked=true;s.revision++;return true;}
export function expressionReset(s:State){resetExpression(s);s.revision++;}
export function acquireProof(s:State){if(!canPrestige(s))return false;return buy(s,preview(s,'proof'));}
export function evaluateAlgebraExpression(_s:State){return UNIT;}
