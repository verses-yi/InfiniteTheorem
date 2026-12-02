import test from 'node:test';
import assert from 'node:assert/strict';
import {canPrestige,derived} from './game.ts';
import {testingLayers,createTestingCheckpoint} from './testing.ts';
import {earnAlgebra,startChallenge} from './proof.ts';

test('testing registry defines Expression and Proof with fresh-to-prestige checkpoints',()=>{
 assert.deepEqual(testingLayers.map(x=>x.id),['expression','proof']);
 assert.deepEqual(testingLayers.map(x=>Object.keys(x.stages)),[['fresh','early','mid','late','prePrestige'],['fresh','early','mid','late','prePrestige']]);
 const expression=testingLayers[0];
 assert.deepEqual(expression.checkpoints.map(x=>x.id),['fresh-expression','linear-unlocked','quadratic-unlocked','factor-unlocked','exponent-unlocked','ready-proof']);
 for(const checkpoint of expression.checkpoints)assert.equal(expression.validate(createTestingCheckpoint('expression',checkpoint.id)),true,checkpoint.id);
 const proof=testingLayers[1];
 for(const checkpoint of proof.checkpoints)assert.equal(proof.validate(createTestingCheckpoint('proof',checkpoint.id)),true,checkpoint.id);
});

test('Fresh Proof is the natural first prestige reset, with no other Proof systems unlocked',()=>{
 const s=createTestingCheckpoint('proof','fresh-proof');
 assert.equal(s.proofs,1);
 assert.equal(s.balance,0n);
 assert.deepEqual(s.proof.upgrades,['buy-max']);
 assert.deepEqual(s.proof.challenges,[]);
 assert.deepEqual(s.proof.discoveries,[]);
 assert.deepEqual(s.discoveries,new Set());
 assert.equal(s.owned.constant,0);
 assert.equal(s.proof.algebraEligible,false);
});

test('ready-for-Proof and ready-for-Algebra checkpoints meet normal prestige gates',()=>{
 const expression=createTestingCheckpoint('expression','ready-proof');
 assert.equal(canPrestige(expression),true);
 const algebra=createTestingCheckpoint('proof','ready-algebra');
 assert.equal(algebra.proof.algebraEligible,true);
 assert.ok(algebra.proofs>=1000);
 assert.equal(earnAlgebra(algebra),true);
 assert.equal(algebra.proof.algebra,1);
 assert.equal(algebra.proofs,0);
});

test('Challenge checkpoints enter the selected Challenge through the normal challenge gate',()=>{
 for(let id=1;id<=6;id++){
  const s=createTestingCheckpoint('proof',`challenge-${id}`);
  assert.equal(s.proof.challenge?.id,id);
  assert.equal(startChallenge(s,id),false);
 }
});

test('checkpoint production stays finite and Expression prestige remains a normal purchase',()=>{
 for(const layer of testingLayers)for(const point of layer.checkpoints){
  const s=createTestingCheckpoint(layer.id,point.id);
  assert.ok(Number.isFinite(derived(s).rate));
  assert.ok(s.lifetime>=s.balance);
 }
 const ready=createTestingCheckpoint('expression','ready-proof');
 assert.equal(canPrestige(ready),true);
});
