import test from 'node:test';
import assert from 'node:assert/strict';
import {ALGEBRA_CONFIG} from './algebra-config.ts';
import {advanceAlgebra,algebraRate,buyAlgebraUpgrade,canAttemptEquation,deriveAlgebra,equipAlgebraEngine,freshAlgebraSession,solveLinearEquation,submitAlgebraAnswer} from './algebra.ts';
import {advance,fresh} from './game.ts';
import {createTestingCheckpoint} from './testing.ts';
import {decode,defaults,encode} from '../src/save.ts';

test('starter and follow-up equations have exact integer solutions, with equality isolated from rewards',()=>{
 assert.equal(solveLinearEquation(2,3,11),4);assert.equal(solveLinearEquation(5,-4,11),3);assert.equal(solveLinearEquation(0,3,11),null);
 const s=freshAlgebraSession();assert.equal(submitAlgebraAnswer(s,'balance-one',3).correct,false);assert.equal(s.solutions,0);assert(canAttemptEquation(s,'balance-one'));assert.equal(canAttemptEquation(s,'balance-two'),false);
 const solved=submitAlgebraAnswer(s,'balance-one',4);assert.equal(solved.correct,true);assert.equal(s.solutions,ALGEBRA_CONFIG.equations[0].solveReward);assert.deepEqual(s.equipped,['balance-one']);assert.equal(algebraRate(s),1);
 assert.equal(submitAlgebraAnswer(s,'balance-one',4).accepted,false);assert.equal(s.solutions,12);assert(canAttemptEquation(s,'balance-two'));
});

test('active and steady upgrades offer distinct value; engine slot adds both positive rates',()=>{
 const active=freshAlgebraSession();submitAlgebraAnswer(active,'balance-one',4);assert(buyAlgebraUpgrade(active,'exploration'));assert(deriveAlgebra(active));assert.equal(active.solutions,5);submitAlgebraAnswer(active,'balance-two',3);assert.equal(active.solutions,13);assert(buyAlgebraUpgrade(active,'lemma-network'));assert.equal(algebraRate(active),3);
 const steady=freshAlgebraSession();submitAlgebraAnswer(steady,'balance-one',4);assert(buyAlgebraUpgrade(steady,'lemma-network'));advanceAlgebra(steady,5_000);assert.equal(steady.solutions,15);assert.equal(algebraRate(steady),3);
 assert.equal(buyAlgebraUpgrade(active,'engine-slot'),false);active.solutions=50;assert(buyAlgebraUpgrade(active,'engine-slot'));assert(equipAlgebraEngine(active,'balance-two'));assert.equal(algebraRate(active),6);
});

test('game clock produces no Algebra resource before prestige and positive Solutions afterward',()=>{
 const s=fresh();advance(s,60_000);assert.equal(s.algebraSession.solutions,0);s.proof.algebra=1;submitAlgebraAnswer(s.algebraSession,'balance-one',4);advance(s,10_000);assert.equal(s.algebraSession.solutions,22);
});

test('Algebra save reload preserves exact-once solve claim, engine and upgrades',()=>{
 const s=fresh();s.proof.algebra=1;s.proofUnlocked=s.proofAwarded=true;s.proof.lifetimeEarned=1;submitAlgebraAnswer(s.algebraSession,'balance-one',4);buyAlgebraUpgrade(s.algebraSession,'lemma-network');advance(s,2500);
 const loaded=decode(encode(s,defaults,true)).state;assert.deepEqual(loaded.algebraSession,s.algebraSession);assert.equal(algebraRate(loaded.algebraSession),3);assert.equal(submitAlgebraAnswer(loaded.algebraSession,'balance-one',4).accepted,false);
});

test('legacy Algebra saves open a new session without another prestige or retroactive solve reward',()=>{
 const s=fresh();s.proof.algebra=2;s.proofUnlocked=s.proofAwarded=true;s.proof.lifetimeEarned=1;const old=JSON.parse(encode(s,defaults,true));old.version=6;delete old.state.algebraSession;
 const loaded=decode(JSON.stringify(old)).state;assert.equal(loaded.proof.algebra,2);assert(canAttemptEquation(loaded.algebraSession,'balance-one'));assert.equal(loaded.algebraSession.solutions,0);assert.deepEqual(loaded.algebraSession.claimed,[]);
});

test('schema v6 pre-Algebra saves retain their existing Proof progress while receiving an empty Algebra session',()=>{
 const s=fresh();s.proofs=9;s.proofUnlocked=s.proofAwarded=true;s.proof.lifetimeEarned=s.proof.totalProofs=9;s.proof.upgrades=['proof-resonance'];s.owned.constant=3;s.purchases.constant=3;
 const old=JSON.parse(encode(s,defaults,true));old.version=6;delete old.state.algebraSession;const loaded=decode(JSON.stringify(old)).state;
 assert.equal(loaded.proofs,9);assert.deepEqual(loaded.proof.upgrades,['proof-resonance']);assert.equal(loaded.owned.constant,3);assert.equal(loaded.proof.algebra,0);assert.equal(loaded.algebraSession.solutions,0);
});

test('isolated Developer Testing registers fresh Algebra, first-engine and first-upgrade checkpoints',()=>{
 const freshAlgebra=createTestingCheckpoint('algebra','fresh-algebra');assert.equal(freshAlgebra.proof.algebra,1);assert.equal(freshAlgebra.algebraSession.solutions,0);assert(canAttemptEquation(freshAlgebra.algebraSession,'balance-one'));
 const firstEngine=createTestingCheckpoint('algebra','first-engine');assert.equal(algebraRate(firstEngine.algebraSession),1);assert.deepEqual(firstEngine.algebraSession.solved,['balance-one']);
 const upgraded=createTestingCheckpoint('algebra','first-upgrade');assert.equal(algebraRate(upgraded.algebraSession),3);assert(upgraded.algebraSession.upgrades.includes('lemma-network'));
});
