import {amplificationIds,config,discoveryIds,doublingIds,producerIds} from '../engine/content.ts';
import {derived,fresh} from '../engine/game.ts';
import type {State} from '../engine/game.ts';
import {PROOF_CONFIG} from '../engine/proof-config.ts';
import {configurationNames,proofUpgrades} from '../engine/proof.ts';
import {migrateAlgebraSession,validateAlgebraSession} from '../engine/algebra.ts';
import {freshGeometrySession,validateGeometrySession} from '../engine/geometry.ts';
import {freshSeriesSession,validateSeriesSession} from '../engine/series.ts';
import {freshLinearSession,validateLinearSession} from '../engine/linear-algebra.ts';
import {freshUnificationSession,validateUnificationSession} from '../engine/unification.ts';

export type Settings={notation:'compact'|'standard'|'scientific';reducedMotion:boolean};
export const defaults:Settings={notation:'compact',reducedMotion:false};
export const newGame=()=>fresh();
export function encode(state:State,settings:Settings,started:boolean,developer=false,statistics={activeMs:0,offlineMs:0,clicks:0}){return JSON.stringify({version:13,configuration:config.id,started,settings,developer,statistics,state:{...state,balance:String(state.balance),lifetime:String(state.lifetime),discoveries:[...state.discoveries],doublings:[...state.doublings]}});}
const integer=(n:unknown,min=0,max=1e300):n is number=>typeof n==='number'&&Number.isFinite(n)&&Number.isInteger(n)&&n>=min&&n<=max;
const resource=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=1e300;
const ledger=(n:unknown)=>{if(typeof n!=='string'||!/^(0|[1-9]\d{0,199})$/.test(n))throw new Error('Invalid Units ledger');return BigInt(n);};
const knownUpgradeIds=new Set<string>(proofUpgrades.map(x=>x.id));

function migrateLegacy(s:any,version:number){
 const base=newGame();
 if(version===4){Object.assign(base,{...s,balance:ledger(s.balance),lifetime:ledger(s.lifetime),discoveries:new Set(s.discoveries),doublings:new Set(s.doublings)});base.proofs=s.proofs;base.proofUnlocked=s.proofUnlocked;base.proofAwarded=s.proofAwarded;if(base.proofs){base.proof.prestiges=1;base.proof.lifetimeEarned=base.proofs;base.proof.totalProofs=base.proofs;base.proof.cycleEarned=base.proofs;base.proof.spent=0;base.proof.buyMaxUnlocked=true;}}
 else Object.assign(base,{...s,balance:ledger(s.balance),lifetime:ledger(s.lifetime),discoveries:new Set(s.discoveries),doublings:new Set(s.doublings)});
 const old=version===4?{}:(s.proof??{}),defaultsProof=newGame().proof as any,proof={...defaultsProof,...old,upgrades:[],automation:{...defaultsProof.automation,...old.automation},automationPurchased:{...defaultsProof.automationPurchased},knowledgeUpgrades:{},induction:{...defaultsProof.induction},equivalence:{...defaultsProof.equivalence,identities:[],mastery:{}},deduction:{...defaultsProof.deduction,discoveries:[],upgrades:{}}};
 proof.spent=0;proof.cycleEarned=Math.min(1e100,old.cycleEarned??base.proofs);proof.lifetimeEarned=Math.max(base.proofs,old.lifetimeEarned??base.proofs);proof.totalProofs=Math.max(proof.lifetimeEarned,old.totalProofs??proof.lifetimeEarned);proof.prestiges=old.prestiges??(base.proofs?1:0);
 proof.buyMaxUnlocked=Boolean(old.buyMaxUnlocked||old.upgrades?.includes('buy-max')||base.proofs>0);proof.knowledge=Number.isFinite(old.knowledge)?Math.max(0,old.knowledge):0;proof.insight=0;
 proof.automationUnlocked=Boolean(old.automationUnlocked||old.upgrades?.includes('automation'));proof.automation={...proof.automation,...old.automation};for(const [producer,legacyId] of Object.entries({linear:'auto-linear',quadratic:'auto-quadratic',factor:'auto-factor',exponent:'auto-exponent'})){if(old.upgrades?.includes(legacyId)){proof.automationPurchased[producer]=true;}}
 proof.history=Array.isArray(old.history)?[...old.history]:[];proof.challenges=[];proof.deduction.discoveries=[];proof.equivalence.identities=[];proof.algebra=old.algebra??0;proof.algebraEligible=false;
 base.proof=proof;
 if(Array.isArray(old.upgrades)&&old.upgrades.length)proof.history.push(`Archived prior Proof upgrade set (save schema ${version}); current Proof rules start with no new upgrades.`);
 if(Array.isArray(old.challenges)&&old.challenges.length)proof.history.push(`Archived prior Challenge completions: ${old.challenges.join(', ')}. New Challenge prerequisites use the v1 progression.`);
 return base;
}

function hydrateV6(s:any):State{
 const state=newGame();
 if(!integer(s.time)||!integer(s.revision)||!(s.wallCursor===null||integer(s.wallCursor))||!s.owned||!producerIds.every(id=>integer(s.owned[id],id==='factor'||id==='exponent'?1:0))||!s.purchases||!producerIds.every(id=>integer(s.purchases[id]))||!s.efficiencies||!producerIds.every(id=>integer(s.efficiencies[id],0,config.efficiency[`${id}Efficiency` as keyof typeof config.efficiency].limit))||!s.amplifications||!amplificationIds.every(id=>integer(s.amplifications[id],0,1e6))||!Array.isArray(s.discoveries)||!s.discoveries.every((id:unknown)=>discoveryIds.includes(id as any))||!Array.isArray(s.doublings)||!s.doublings.every((id:unknown)=>doublingIds.includes(id as any)))throw new Error('Invalid game state');
 const proof={...state.proof,...(s.proof??{})};
 if(!resource(proof.spent)||!integer(proof.cycleEarned)||!integer(proof.lifetimeEarned)||!integer(proof.totalProofs)||!integer(proof.prestiges)||!Array.isArray(proof.upgrades)||proof.upgrades.some((id:string)=>!knownUpgradeIds.has(id))||!resource(proof.knowledge)||!resource(proof.insight)||!Number.isInteger(proof.allocation)||!Number.isInteger(proof.sum)||!Number.isFinite(proof.m)||!Number.isFinite(proof.n)||proof.m<=0||proof.n<=0||proof.allocation<0||proof.allocation>proof.sum||!Array.isArray(proof.history)||!Array.isArray(proof.challenges)||proof.challenges.some((n:number)=>!integer(n,1,6)))throw new Error('Invalid Proof progression');
 if(!proof.automation||!producerIds.every(id=>typeof proof.automation[id]==='boolean')||!proof.automationPurchased||!producerIds.every(id=>typeof proof.automationPurchased[id]==='boolean')||!proof.induction||!Number.isFinite(proof.induction.base)||proof.induction.base<=0||!Number.isFinite(proof.induction.growth)||proof.induction.growth<1||!integer(proof.induction.depth,1)||!proof.equivalence||!Array.isArray(proof.equivalence.identities)||!Object.hasOwn(configurationNames,proof.equivalence.active)||!proof.equivalence.mastery||!proof.deduction||!Array.isArray(proof.deduction.discoveries)||!proof.deduction.upgrades)throw new Error('Invalid mathematical systems');
 Object.assign(state,{...s,balance:ledger(s.balance),lifetime:ledger(s.lifetime),discoveries:new Set(s.discoveries),doublings:new Set(s.doublings),proof});
 return state;
}
export function decode(raw:string,developer=false){
 const data=JSON.parse(raw);if(data?.version===1||data?.version===2||data?.version===3||data?.configuration==='expression-v3')throw new Error('This older Expression save was preserved as a backup. Start a fresh run for the updated playtest configuration.');
 if(![4,5,6,7,8,9,10,11,12,13].includes(data?.version)||data.configuration!==config.id)throw new Error('Unsupported save version or configuration');if(data.developer&&!developer)throw new Error('Developer saves must stay in Developer Mode');const s=data.state;if(!s||typeof data.started!=='boolean')throw new Error('Invalid game state');const state=data.version>=6?hydrateV6(s):migrateLegacy(s,data.version);if(data.version<8)state.algebraSession=migrateAlgebraSession(state.algebraSession);if(data.version<9)state.geometrySession=freshGeometrySession();if(data.version<10)state.seriesSession=freshSeriesSession();if(data.version<11)state.linearAlgebraSession=freshLinearSession();if(data.version<12)state.unificationSession=freshUnificationSession();if(data.version<13){const linear=state.linearAlgebraSession as any;if(typeof linear.contractClaimed!=='boolean'||typeof linear.contractGrandfathered!=='boolean'||!Object.hasOwn(linear,'contractReceipt')){const previouslyReady=linear.unificationReady===true;linear.contractMode=null;linear.contractClaimed=false;linear.contractGrandfathered=previouslyReady;linear.contractReceipt=null;linear.unificationReady=previouslyReady;}}
 if(!validateAlgebraSession(state.algebraSession))throw new Error('Invalid Algebra session');
 if(!validateGeometrySession(state.geometrySession))throw new Error('Invalid Geometry session');
 if(!validateSeriesSession(state.seriesSession))throw new Error('Invalid Series session');
 if(!validateLinearSession(state.linearAlgebraSession))throw new Error('Invalid Linear Algebra session');
 if(!validateUnificationSession(state.unificationSession))throw new Error('Invalid Unification session');
 if(!state.linearAlgebraSession.unificationReady&&(state.unificationSession.lens||state.unificationSession.steps||state.unificationSession.endingClaimed||state.unificationSession.replays||state.unificationSession.footprint!=='compact-basin'||state.unificationSession.schedule!=='full-current'||state.unificationSession.feedback!=='soft-return'))throw new Error('Unification progress requires the saved Linear Algebra contract.');
 if(state.algebraSession.geometryReady&&state.proof.algebra<=0)throw new Error('Geometry readiness requires an earned Algebra prestige.');
 if(state.geometrySession.affinity&&!state.algebraSession.solved.includes(state.geometrySession.affinity))throw new Error('Geometry affinity requires its solved Algebra engine.');
 if(!state.algebraSession.geometryReady&&(state.geometrySession.tesserae>0||state.geometrySession.upgrades.length||state.geometrySession.affinity||state.geometrySession.cells.join(',')!==freshGeometrySession().cells.join(',')||state.geometrySession.areaStudyClaimed||state.geometrySession.boundaryStudyClaimed||state.geometrySession.capstoneClaimed||state.geometrySession.atlasStudyClaimed||state.geometrySession.seriesReady))throw new Error('Geometry progress requires the Algebra chapter capstone.');
 const series=state.seriesSession,blankSeries=freshSeriesSession();if(!state.geometrySession.seriesReady&&(series.marks!==blankSeries.marks||series.recipe!==blankSeries.recipe||series.horizon!==blankSeries.horizon||series.upgrades.length||series.nextPlanId!==blankSeries.nextPlanId||series.activePlan||series.stepElapsedMs||series.lastWindow||series.completedWindows||series.burstPlanId!==null||series.accumulationPlanId!==null||series.burstComplete||series.accumulationComplete||series.seriesReady||series.linearAlgebraReady))throw new Error('Series progress requires the saved Geometry capstone.');
 if(!state.seriesSession.linearAlgebraReady&&(state.linearAlgebraSession.charge!==freshLinearSession().charge||state.linearAlgebraSession.matrix.some((n,i)=>n!==freshLinearSession().matrix[i])||state.linearAlgebraSession.adapter!==null||state.linearAlgebraSession.upgrades.length||state.linearAlgebraSession.surgeClaimed||state.linearAlgebraSession.balanceClaimed||state.linearAlgebraSession.capstoneClaimed||state.linearAlgebraSession.unificationReady||state.linearAlgebraSession.lastPlan))throw new Error('Linear Algebra progress requires the saved Series objectives.');
 if(state.linearAlgebraSession.adapter==='series-north'&&!(state.seriesSession.burstPlanId||state.seriesSession.accumulationPlanId)||state.linearAlgebraSession.adapter==='series-south'&&!state.seriesSession.burstPlanId)throw new Error('Linear Algebra adapter requires its saved Series plan.');
 const contractAdapter=state.linearAlgebraSession.contractReceipt?.adapter;if(contractAdapter==='series-north'&&!(state.seriesSession.burstPlanId||state.seriesSession.accumulationPlanId)||contractAdapter==='series-south'&&!state.seriesSession.burstPlanId)throw new Error('Linear Algebra contract adapter requires its saved Series plan.');
 if(state.balance<0n||state.lifetime<state.balance||!resource(state.proofs)||state.proofs>1e100||state.proofUnlocked!==state.proofAwarded||(state.proofAwarded&&state.proof.lifetimeEarned<1))throw new Error('Inconsistent progression');if(!producerIds.slice(0,3).every(id=>state.purchases[id]===state.owned[id])||state.purchases.factor!==state.owned.factor-1||state.purchases.exponent!==state.owned.exponent-1)throw new Error('Inconsistent producer ownership');
 const settings=data.settings;if(!settings||!['compact','standard','scientific'].includes(settings.notation)||typeof settings.reducedMotion!=='boolean')throw new Error('Invalid settings');derived(state);return {state,settings:settings as Settings,started:data.started,statistics:data.statistics??{activeMs:0,offlineMs:0,clicks:0}};
}
