import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {advance, amount, buy, observe, preview, resume} from '../engine/game.ts';
import {decode, defaults, encode, newGame} from './save.ts';

test('BigInt ledgers and collections survive round trips exactly', () => {
  const state = newGame();
  state.run = state.lifetime = state.balance = 123456789123456789123456789n;
  const raw = encode(state,defaults,true);
  assert.equal(encode(decode(raw).state,defaults,true),raw);
});
test('malformed, unsupported, negative and inconsistent saves are rejected', () => {
  const raw = encode(newGame(),defaults,true);
  for (const change of [
    (s:any) => s.version = 2, (s:any) => s.configuration = 'B-original',
    (s:any) => s.state.balance = '-1', (s:any) => s.state.balance = 1,
    (s:any) => s.state.levels.c = 1, (s:any) => s.state.discovered = [0],
    (s:any) => s.state.completion = {}, (s:any) => s.settings.notation = 'unknown',
  ]) {
    const data = JSON.parse(raw);
    change(data);
    assert.throws(()=>decode(JSON.stringify(data)));
  }
  assert.throws(()=>decode('{'));
});
test('offline resume caps elapsed production and never recredits a saved cursor or backward clock', () => {
  const state = newGame();
  for(let i=0;i<5;i++) observe(state);
  buy(state,preview(state,'a'));
  resume(state,1000);
  assert.equal(resume(state,90_001_000),86_400_000);
  const restored = decode(encode(state,defaults,true)).state;
  assert.equal(resume(restored,90_001_000),0);
  assert.equal(resume(restored,10),0);
  assert.equal(restored.run,state.run);
  assert.equal(restored.levels.a,1);
});
test('all ten checkpoints load and completion keeps producing after a round trip', () => {
  const checkpoints = JSON.parse(readFileSync(new URL('./checkpoints.json',import.meta.url),'utf8'));
  assert.equal(Object.keys(checkpoints).length,10);
  for(const raw of Object.values(checkpoints)) decode(raw as string);
  const before = decode(checkpoints['Before first Proof eligibility']).state;
  assert.equal(before.completion,null);
  advance(before,1);
  const after = decode(encode(before,defaults,true)).state;
  assert.ok(after.completion);
  assert.ok(after.run>=amount(14_000_000));
  const snapshot = JSON.stringify(after.completion);
  const balance = after.balance;
  advance(after,2000);
  assert.ok(after.balance > balance);
  assert.equal(JSON.stringify(after.completion),snapshot);
  assert.equal(after.events.filter(e=>e.kind==='completion').length,1);
  assert.equal(after.upgrades.size,18);
  assert.equal(after.fragments.size,7);
});
test('test grants are rejected by normal save validation', () => {
  const state = newGame();
  state.balance += amount(1000);
  const raw = encode(state,defaults,true);
  assert.throws(()=>decode(raw));
  assert.equal(decode(raw,true).state.run,0n);
});
