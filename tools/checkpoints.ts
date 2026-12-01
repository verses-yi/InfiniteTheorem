import {writeFileSync} from 'node:fs';
import {configs, variables} from '../engine/content.ts';
import {advance, buy, observe, preview} from '../engine/game.ts';
import type {Preview} from '../engine/game.ts';
import {simulate} from '../engine/simulate.ts';
import {defaults, encode, newGame} from '../src/save.ts';

const result = simulate(configs.candidate, 'B');
const state = newGame();
const snapshots: Record<string,string> = {'Brand-new game': encode(state,defaults,true)};
const targets = ['First automatic production','Additive Harmony','Multiplicative Synergy','Mathematical Preservation','Exponential Growth','Convergent Measure'];
function capture() {
  for (const id of state.discovered) snapshots[targets[id]] ??= encode(state,defaults,true);
  if (state.milestones.has('stream')) snapshots['Initial upgrades'] ??= encode(state,defaults,true);
}
for (const event of result.events.filter(e => e.kind === 'purchase')) {
  if (!state.levels.a) while (state.observed < 5) {advance(state,1200); observe(state);}
  advance(state,event.time-state.time);
  capture();
  const id = event.id as Preview['id'];
  const count = (event.data as {count:number}).count;
  const quote = preview(state,id,count > 1 ? 'max' : 'one');
  if (quote.count !== count || !buy(state,quote)) throw new Error('Checkpoint replay diverged at ' + id);
  capture();
}
const completion = result.completion as {time:number};
advance(state,completion.time-state.time-1);
snapshots['Before first Proof eligibility'] = encode(state,defaults,true);
advance(state,1);
if (!state.completion || Object.keys(snapshots).length !== 9) throw new Error('Missing checkpoint');
snapshots['Expression completed'] = encode(state,defaults,true);
writeFileSync('src/checkpoints.json',JSON.stringify(snapshots,null,2)+'\n');
