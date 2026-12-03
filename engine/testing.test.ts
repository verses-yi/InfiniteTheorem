import test from 'node:test';
import assert from 'node:assert/strict';
import {canPrestige,derived} from './game.ts';
import {testingLayers,createTestingCheckpoint,validateTestingState} from './testing.ts';
import {canPrestigeAlgebra,earnAlgebra,startChallenge,challengeSpecs} from './proof.ts';

test('testing registry has fresh, major system, six Challenge, and prestige checkpoints',()=>{
 assert.deepEqual(testingLayers.map(x=>x.id),['expression','proof','algebra','geometry','series','linear-algebra','unification']);
 const expression=testingLayers[0];assert.deepEqual(expression.checkpoints.map(x=>x.id),['fresh-expression','linear-unlocked','quadratic-unlocked','factor-unlocked','exponent-unlocked','ready-proof']);
 const proof=testingLayers[1];for(const id of ['fresh-proof','early-proof','automation-unlocked','maximum-product','weighted-optimization','induction','strong-induction','equivalence','deduction','challenge-1','challenge-2','challenge-3','challenge-4','challenge-5','challenge-6','mid-proof','late-proof','final-challenge','final-insight','ready-algebra'])assert(proof.checkpoints.some(x=>x.id===id),id);
 for(const point of expression.checkpoints)assert(validateTestingState('expression',createTestingCheckpoint('expression',point.id)),point.id);
 for(const point of proof.checkpoints)assert(validateTestingState('proof',createTestingCheckpoint('proof',point.id)),point.id);
 const algebra=testingLayers[2];assert.deepEqual(algebra.checkpoints.map(x=>x.id),['fresh-algebra','first-engine','first-upgrade','workshop-rack','roots-found','geometry-ready']);for(const point of algebra.checkpoints)assert(validateTestingState('algebra',createTestingCheckpoint('algebra',point.id)),point.id);
 const geometry=testingLayers[3];assert.deepEqual(geometry.checkpoints.map(x=>x.id),['fresh-geometry','first-studies','series-ready','atlas-study']);for(const point of geometry.checkpoints)assert(validateTestingState('geometry',createTestingCheckpoint('geometry',point.id)),point.id);
 const series=testingLayers[4];assert.deepEqual(series.checkpoints.map(x=>x.id),['fresh-series','burst-window','burst-complete','series-ready','forecast-six']);for(const point of series.checkpoints)assert(validateTestingState('series',createTestingCheckpoint('series',point.id)),point.id);
 const linear=testingLayers[5];assert.deepEqual(linear.checkpoints.map(x=>x.id),['fresh-linear','intro-focus','bottleneck','contract-open','capstone']);for(const point of linear.checkpoints)assert(validateTestingState('linear-algebra',createTestingCheckpoint('linear-algebra',point.id)),point.id);
 const finale=testingLayers[6];assert.deepEqual(finale.checkpoints.map(x=>x.id),['unification-intro','before-readout','post-ending']);for(const point of finale.checkpoints)assert(validateTestingState('unification',createTestingCheckpoint('unification',point.id)),point.id);
});

test('Fresh Proof reflects exactly the natural first prestige and its initial state',()=>{
 const s=createTestingCheckpoint('proof','fresh-proof');assert.equal(s.proofs,1);assert.equal(s.balance,0n);assert.equal(s.proof.buyMaxUnlocked,true);assert.deepEqual(s.proof.upgrades,[]);assert.deepEqual(s.proof.challenges,[]);assert.deepEqual(s.proof.discoveries,[]);assert.deepEqual(s.discoveries,new Set());assert.equal(s.proof.algebraEligible,false);assert.equal(s.proof.automationUnlocked,false);const early=createTestingCheckpoint('proof','early-proof');assert.equal(early.proof.upgrades.length,3);assert.equal(early.proof.automationUnlocked,false);const automation=createTestingCheckpoint('proof','automation-unlocked');assert.equal(automation.proof.upgrades.length,5);assert.equal(automation.proof.automationUnlocked,true);assert.equal(Object.values(automation.proof.automationPurchased).some(Boolean),false);
});

test('ready-for-Proof and ready-for-Algebra checkpoints meet the authoritative prestige gates',()=>{
 const expression=createTestingCheckpoint('expression','ready-proof');assert(canPrestige(expression));const algebra=createTestingCheckpoint('proof','ready-algebra');assert(algebra.proof.algebraEligible);assert.equal(canPrestigeAlgebra(algebra),true);assert.equal(earnAlgebra(algebra),true);assert.equal(algebra.proof.algebra,1);assert.equal(algebra.proofs,0);
});

test('Challenge fixtures enter each selected Challenge through normal prerequisites',()=>{
 for(let id=1;id<=6;id++){const s=createTestingCheckpoint('proof',`challenge-${id}`);assert.equal(s.proof.challenge?.id,id);assert.equal(startChallenge(s,id),false);assert.equal(s.proof.challenges.includes(id),false);}
});

test('all checkpoints have finite production and valid Unit ledgers',()=>{
 for(const layer of testingLayers)for(const point of layer.checkpoints){const s=createTestingCheckpoint(layer.id,point.id);assert(Number.isFinite(derived(s).rate),point.id);assert(s.lifetime>=s.balance,point.id);}
 assert.deepEqual(challengeSpecs.map(x=>x.target),[1e7,1e12,1e20,1e35,1e60,1e100]);
});
