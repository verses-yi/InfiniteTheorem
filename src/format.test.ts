import assert from 'node:assert/strict';
import test from 'node:test';
import {formatUnits} from './format.ts';
import {UNIT} from '../engine/game.ts';

test('scientific notation starts at one million Units',()=>{
  assert.equal(formatUnits(999_999n*UNIT,'scientific'),'999,999');
  assert.equal(formatUnits(1_000_000n*UNIT,'scientific'),'1.00e6');
  assert.equal(formatUnits(12_345_678n*UNIT,'scientific'),'1.23e7');
});

test('other Unit notation modes retain their existing thresholds',()=>{
  assert.equal(formatUnits(1_000n*UNIT,'compact'),'1,000');
  assert.equal(formatUnits(10_000n*UNIT,'compact'),'10.00K');
  assert.equal(formatUnits(1_000n*UNIT,'standard'),'1,000');
});
