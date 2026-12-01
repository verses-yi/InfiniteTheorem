import {configs, upgradeIds, variables} from '../engine/content.ts';
import {amount, derived, fresh} from '../engine/game.ts';
import type {State} from '../engine/game.ts';

export type Settings = {notation: 'compact' | 'standard' | 'scientific'; reducedMotion: boolean};
export const defaults: Settings = {notation: 'compact', reducedMotion: false};
export const newGame = () => fresh(configs.candidate);

export function encode(state: State, settings: Settings, started: boolean, developer = false, statistics = {activeMs:0, offlineMs:0, buyOne:0, buyMax:0}) {
  const {config, balance, run, lifetime, upgrades, discovered, milestones, fragments, knowledge, ...rest} = state;
  return JSON.stringify({version: 1, configuration: config.id, started, settings, developer, statistics, state: {
    ...rest, balance: String(balance), run: String(run), lifetime: String(lifetime),
    upgrades: [...upgrades], discovered: [...discovered], milestones: [...milestones],
    fragments: [...fragments], knowledge: [...knowledge],
  }});
}

const integer = (value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
function ledger(value: unknown) {
  if (typeof value !== 'string' || !/^\d{1,200}$/.test(value)) throw new Error('Invalid Units ledger');
  return BigInt(value);
}
function validatedSet<T>(value: unknown, valid: (entry: T) => boolean): Set<T> {
  if (!Array.isArray(value) || !value.every(valid) || new Set(value).size !== value.length) throw new Error('Invalid discovery or upgrade list');
  return new Set(value);
}
export function decode(raw: string, developer = false) {
  const data = JSON.parse(raw);
  if (data?.version !== 1 || data.configuration !== 'candidate') throw new Error('Unsupported save version or configuration');
  if (data.developer && !developer) throw new Error('Developer saves must stay in Developer Mode');
  const statistics = data.statistics ?? {activeMs:0, offlineMs:0, buyOne:0, buyMax:0};
  if (!['activeMs','offlineMs','buyOne','buyMax'].every(key => integer(statistics[key]))) throw new Error('Invalid playtest statistics');
  const s = data.state;
  const state = newGame();
  if (!s || typeof data.started !== 'boolean' || !integer(s.time) || !integer(s.revision) ||
      !(s.wallCursor === null || integer(s.wallCursor)) ||
      !(s.firstAt === null || integer(s.firstAt, 0, s.time)) ||
      !integer(s.observed, 0, state.config.manualLimit) ||
      !variables.every(id => integer(s.levels?.[id], 0, state.config.caps[id])) ||
      !Array.isArray(s.events) || !s.events.every((e: any) => e && integer(e.time, 0, s.time) && typeof e.kind === 'string' && typeof e.id === 'string')) {
    throw new Error('Invalid game state');
  }
  Object.assign(state, {
    time: s.time, revision: s.revision, wallCursor: s.wallCursor, firstAt: s.firstAt,
    observed: s.observed, events: s.events, levels: Object.fromEntries(variables.map(id => [id, s.levels[id]])),
    balance: ledger(s.balance), run: ledger(s.run), lifetime: ledger(s.lifetime),
    upgrades: validatedSet(s.upgrades, id => upgradeIds.includes(id)),
    discovered: validatedSet(s.discovered, id => integer(id, 0, 5)),
    milestones: validatedSet(s.milestones, id => typeof id === 'string' && /^(stream|law-[1-6]|proof-eligible)$/.test(id)),
    fragments: validatedSet(s.fragments, id => integer(id, 0, 6)),
    knowledge: validatedSet(s.knowledge, id => integer(id, 0, 6)),
  });
  const d = state.discovered;
  const completed = d.size === 6 && state.run >= amount(state.config.goal);
  if ((!developer && state.balance > state.run) || state.run > state.lifetime ||
      Boolean(state.levels.a) !== d.has(0) || (s.firstAt !== null) !== d.has(0) ||
      (state.levels.b > 0 && !d.has(1)) || (state.levels.c > 0 && !d.has(4)) ||
      (d.has(2) && !d.has(1)) || (d.has(4) && !d.has(2)) || (d.has(5) && !d.has(4)) ||
      completed !== Boolean(s.completion) || completed !== state.milestones.has('proof-eligible') ||
      ![0,1,2,3,4,5,6].every(i => state.fragments.has(i) === (i === 6 ? completed : d.has(i)) && state.knowledge.has(i) === state.fragments.has(i))) {
    throw new Error('Inconsistent progression');
  }
  if (completed) {
    if (!integer(s.completion.time, 0, s.time) || ledger(s.completion.run) < amount(state.config.goal) ||
        ledger(s.completion.run) > state.run || !Number.isFinite(s.completion.rate)) throw new Error('Invalid completion snapshot');
    state.completion = s.completion;
  }
  const settings = data.settings;
  if (!settings || !['compact','standard','scientific'].includes(settings.notation) ||
      typeof settings.reducedMotion !== 'boolean') throw new Error('Invalid settings');
  derived(state);
  return {state, statistics, settings: settings as Settings, started: data.started as boolean};
}
