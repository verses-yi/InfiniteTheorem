import {PROOF_CONFIG} from './proof-config.ts';
import type {State} from './game.ts';

const cap=PROOF_CONFIG.maxResource;
const safe=(n:number)=>Number.isFinite(n)?Math.min(cap,Math.max(0,n)):cap;
const has=(s:State,id:string)=>s.proof.upgrades.includes(id);
const kl=(s:State,id:string)=>s.proof.knowledgeUpgrades[id]??0;
const il=(s:State,id:string)=>s.proof.deduction.upgrades[id]??0;
export function rawOptimizationOutput(s:State){return s.proof.discoveries.includes('weighted')?weightedOutput(s):Math.max(0,s.proof.allocation*(s.proof.sum-s.proof.allocation));}
export function weightedOutput(s:State){const a=s.proof.weightedA,b=s.proof.weightedSum-a;if(a<=0||b<=0)return 0;const log=s.proof.m*Math.log(a)+s.proof.n*Math.log(b);return log>=Math.log(cap)?cap:Math.exp(log);}
export function weightedOptimal(s:State){return Math.max(0,Math.min(s.proof.weightedSum,Math.round(s.proof.weightedSum*s.proof.m/(s.proof.m+s.proof.n))));}
export function optimizationOutput(s:State){const raw=rawOptimizationOutput(s);return safe(raw*1.5**kl(s,'strengthA')*1.5**kl(s,'strengthB')*2**kl(s,'mastery')*2**il(s,'optimization')*theoremEffectMultiplier(s,'square-inequality')*theoremEffectMultiplier(s,'am-gm')*theoremEffectMultiplier(s,'weighted-am-gm')*(s.proof.challenges.includes(1)?5:1));}
export function maximumOptimizationOutput(s:State){const copy={...s,proof:{...s.proof,allocation:Math.floor(s.proof.sum/2),weightedA:weightedOptimal(s)}} as State;return optimizationOutput(copy);}
export function optimizationEfficiency(s:State){const max=maximumOptimizationOutput(s);return max?Math.min(1,optimizationOutput(s)/max):0;}
export function effectiveDepth(s:State){const raw=Math.max(1,s.proof.induction.depth),threshold=s.proof.induction.extended?40:20,soft=raw<=threshold?raw:threshold+Math.sqrt(raw-threshold);return Math.min(200,soft*(1+.02*kl(s,'inductiveMastery'))*(1+.05*il(s,'induction')));}
export function knowledgeRate(s:State){if(!has(s,'induction'))return 0;const ind=s.proof.induction,D=effectiveDepth(s),M=2**kl(s,'amplification')*2**il(s,'knowledge')*(s.proof.deduction.discoveries.includes('induction-principle')?1.25:1)*(s.proof.deduction.discoveries.includes('strong-induction-principle')?1.5:1);let value:number;
 if(!ind.strong)value=ind.base*ind.growth**D;
 else {const max=Math.ceil(D),values=[ind.base,ind.base*ind.growth];for(let n=1;n<max;n++)values.push(safe(ind.growth*values[n]+values[n-1]));const lo=Math.floor(D),f=D-lo,a=values[lo],b=values[Math.min(max,lo+1)];value=a>0&&b>0?Math.exp(Math.log(a)*(1-f)+Math.log(b)*f):a*(1-f)+b*f;}
 const rec=kl(s,'recursive')?1+optimizationOutput(s)**PROOF_CONFIG.unspecified.recursiveOptimizationExponent/100*kl(s,'recursive'):1;
 let config=1;if(s.proof.equivalence.active==='square')config*=1+.1*(s.proof.equivalence.mastery.square??0)*(1+.1*il(s,'equivalence'));if(s.proof.deduction.discoveries.includes('geometric-sum'))config*=1.1;
 return safe(value*M*rec*config);
}
export function insightRate(s:State){const T=s.proof.deduction.discoveries.length;if(!T)return 0;const K=1+Math.max(0,s.proof.knowledge),M=2**il(s,'logical')*1.25**il(s,'theorem')*(1+.05*s.proof.equivalence.identities.length)*theoremEffectMultiplier(s,'synthesis-one')*(s.proof.deduction.upgrades.unified?2*K**PROOF_CONFIG.unspecified.unifiedInsightExponent:1);return safe((2**Math.min(100,T)-1)*K**.1*M);}
export function configurationMultiplier(s:State,system:'production'|'factor'|'exponent'|'proof'|'knowledge'){
 const id=s.proof.equivalence.active,level=s.proof.equivalence.mastery[id]??0;
 if(s.proof.challenge?.id===5&&system==='exponent')return 1;
 let bonus=0;if(id==='expanded'&&system==='production')bonus=.1*level;if(id==='grouped'&&system==='production')bonus=.08*level*Math.log10(1+s.owned.constant+s.owned.linear+s.owned.quadratic);if(id==='factored'&&system==='factor')bonus=.15*level;if(id==='power'&&system==='exponent')bonus=.02*level;if(id==='square'&&system==='knowledge')bonus=.1*level;if(id==='difference'&&system==='proof')bonus=.1*level;if(system==='production'&&s.proof.deduction.discoveries.includes('equality-rules'))bonus+=.05;if(system==='production'&&s.proof.deduction.discoveries.includes('binomial-theorem'))bonus+=.1;
 if(s.proof.challenges.includes(3))bonus*=3;bonus*=1.25**il(s,'theorem')*(1+.1*il(s,'equivalence'));if(has(s,'theorem-resonance'))bonus*=2;return (1+bonus)*theoremEffectMultiplier(s,'binomial-theorem');
}
export function theoremEffectMultiplier(s:State,id:string){
 const d=s.proof.deduction.discoveries;let bonus=0;
 const effect:Record<string,number>={'equality-rules':.05,transitivity:.05,'nonnegative-squares':.05,'square-inequality':.1,'am-gm':.1,'weighted-am-gm':.1,'induction-principle':.1,'strong-induction-principle':.15,'geometric-sum':.1,'binomial-theorem':.1,'synthesis-one':.2,'synthesis-two':.2,unification:.25};
 if(d.includes(id))bonus=effect[id]??0;
 bonus*=1.25**il(s,'theorem');if(has(s,'theorem-resonance'))bonus*=2;return 1+bonus;
}
export function proofRewardMultiplier(s:State){
 const opt=optimizationOutput(s),K=Math.max(0,s.proof.knowledge),I=Math.max(0,s.proof.insight);let multiplier=1;
 if(has(s,'optimization'))multiplier*=1+(Math.pow(1+opt,.15*(1+.25*kl(s,'optimizationProof')))-1)*(has(s,'theorem-resonance')?2:1);
 if(kl(s,'proofConnection'))multiplier*=1+(Math.pow(1+K,.1*kl(s,'proofConnection'))-1)*(has(s,'theorem-resonance')?2:1);
 multiplier*=2**il(s,'proof');if(I>0)multiplier*=1+Math.log10(1+I)/100;
 multiplier*=configurationMultiplier(s,'proof');
 if(s.proof.deduction.discoveries.includes('weighted-am-gm'))multiplier*=theoremEffectMultiplier(s,'weighted-am-gm');
 if(s.proof.deduction.discoveries.includes('synthesis-two'))multiplier*=theoremEffectMultiplier(s,'synthesis-two');
 if(has(s,'absolute-proof'))multiplier*=10**s.proof.challenges.length;
 if(has(s,'mathematical-unity')&&s.proof.challenge?.id!==5)multiplier*=1+PROOF_CONFIG.unspecified.unityPerSystem*(Number(has(s,'optimization'))+Number(has(s,'induction'))+Number(has(s,'equivalence'))+Number(has(s,'deduction')));
 return safe(multiplier);
}
export function proofRewardPower(s:State){return has(s,'higher-proof')?PROOF_CONFIG.prestige.higherExponent:PROOF_CONFIG.prestige.exponent;}
export function productionLayerMultiplier(s:State){
 let result=1;const C=s.owned.constant,L=s.owned.linear,Q=s.owned.quadratic,N=C+L+Q;
 if(has(s,'proof-resonance'))result*=5*(1+Math.max(0,s.proofs))**.25;
 if(has(s,'producer-synergy'))result*=2*(1+N/10)**.8;
 if(has(s,'collective-growth'))result*=((1+C)*(1+L)*(1+Q))**.4;
 if(has(s,'optimization'))result*=Math.sqrt(1+optimizationOutput(s));
 result*=configurationMultiplier(s,'production');
 const discoveries=s.proof.deduction.discoveries;
 if(discoveries.includes('transitivity'))result*=theoremEffectMultiplier(s,'transitivity');
 if(discoveries.includes('square-inequality'))result*=theoremEffectMultiplier(s,'square-inequality');
 if(discoveries.includes('am-gm'))result*=theoremEffectMultiplier(s,'am-gm');
 if(discoveries.includes('weighted-am-gm'))result*=theoremEffectMultiplier(s,'weighted-am-gm');
 if(discoveries.includes('synthesis-one'))result*=theoremEffectMultiplier(s,'synthesis-one');
 if(discoveries.includes('unification'))result*=theoremEffectMultiplier(s,'unification');
 if(has(s,'mathematical-unity')&&s.proof.challenge?.id!==5)result*=1+PROOF_CONFIG.unspecified.unityPerSystem*(Number(has(s,'optimization'))+Number(has(s,'induction'))+Number(has(s,'equivalence'))+Number(has(s,'deduction')));
 if(s.proof.challenge?.id===6)result*=.5;
 return safe(result);
}
