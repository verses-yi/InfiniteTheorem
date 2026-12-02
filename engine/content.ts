export type Producer = 'constant' | 'linear' | 'quadratic' | 'factor' | 'exponent';
export type Discovery = 'linearDiscovery' | 'quadraticDiscovery' | 'distribution' | 'exponentiation';
export type Upgrade = 'constantAmplification' | 'constantDoubling' | 'linearAmplification' | 'linearDoubling' | 'quadraticAmplification' | 'quadraticDoubling' | 'constantEfficiency' | 'linearEfficiency' | 'quadraticEfficiency' | 'factorEfficiency' | 'exponentEfficiency';

// Single source of truth for the playable Expression economy.
export const config = {
  gameVersion: 'v0.01 (Pre-Alpha)',
  id: 'expression-v3',
  producers: {
    constant: { name: 'Constant', baseCost: 5, growth: 1.18, contribution: 1 },
    linear: { name: 'Linear', baseCost: 180, growth: 1.25, contribution: 10 },
    quadratic: { name: 'Quadratic', baseCost: 6_500, growth: 1.32, contribution: 100 },
    factor: { name: 'Factor', baseCost: 200_000, growth: 4, contribution: 1 },
    exponent: { name: 'Exponent', baseCost: 500_000, growth: 2.5, contribution: 1 },
  } satisfies Record<Producer, {name:string;baseCost:number;growth:number;contribution:number}>,
  discoveries: {
    linearDiscovery: { name: 'Linear Discovery', cost: 250, description: 'Unlock the Linear producer.', prerequisite: null, producer: 'linear' },
    quadraticDiscovery: { name: 'Quadratic Discovery', cost: 15_000, description: 'Unlock the Quadratic producer.', prerequisite: 'linearDiscovery', producer: 'quadratic' },
    distribution: { name: 'Distribution', cost: 350_000, description: 'Unlock the Factor producer.', prerequisite: 'quadraticDiscovery', producer: 'factor' },
    exponentiation: { name: 'Exponentiation', cost: 500_000, description: 'Unlock the Exponent producer.', prerequisite: 'distribution', producer: 'exponent' },
  } satisfies Record<Discovery, {name:string;cost:number;description:string;prerequisite:Discovery|null;producer:Producer}>,
  amplification: {
    constantAmplification: { name: 'Constant Amplification', cost: 50, producer: 'constant', multiplier: 1.5, prerequisite: null },
    constantDoubling: { name: 'Constant Doubling', cost: 500, producer: 'constant', multiplier: 2, prerequisite: 'constantAmplification' },
    linearAmplification: { name: 'Linear Amplification', cost: 1_000, producer: 'linear', multiplier: 1.5, prerequisite: null },
    linearDoubling: { name: 'Linear Doubling', cost: 10_000, producer: 'linear', multiplier: 2, prerequisite: 'linearAmplification' },
    quadraticAmplification: { name: 'Quadratic Amplification', cost: 25_000, producer: 'quadratic', multiplier: 1.5, prerequisite: null },
    quadraticDoubling: { name: 'Quadratic Doubling', cost: 250_000, producer: 'quadratic', multiplier: 2, prerequisite: 'quadraticAmplification' },
  } satisfies Record<Extract<Upgrade, `${string}Amplification`|`${string}Doubling`>, {name:string;cost:number;producer:Producer;multiplier:number;prerequisite:string|null}>,
  efficiency: {
    constantEfficiency: { name: 'Constant Efficiency', baseCost: 150, growth: 2, discount: .1, limit: 5, producer: 'constant' },
    linearEfficiency: { name: 'Linear Efficiency', baseCost: 2_500, growth: 2, discount: .1, limit: 5, producer: 'linear' },
    quadraticEfficiency: { name: 'Quadratic Efficiency', baseCost: 50_000, growth: 2, discount: .1, limit: 5, producer: 'quadratic' },
    factorEfficiency: { name: 'Factor Efficiency', baseCost: 500_000, growth: 3, discount: .1, limit: 5, producer: 'factor' },
    exponentEfficiency: { name: 'Exponent Efficiency', baseCost: 1_000_000, growth: 3, discount: .1, limit: 5, producer: 'exponent' },
  } satisfies Record<Extract<Upgrade, `${string}Efficiency`>, {name:string;baseCost:number;growth:number;discount:number;limit:number;producer:Producer}>,
  exponent: { start: 1, ceiling: 2, groupSize: 5, firstIncrease: .1, decay: .5 },
  prestige: { cost: 25_000_000, reward: 1 },
  offlineCapMs: 86_400_000,
} as const;

export const producerIds: Producer[] = ['constant','linear','quadratic','factor','exponent'];
export const discoveryIds: Discovery[] = ['linearDiscovery','quadraticDiscovery','distribution','exponentiation'];
export const amplificationIds: Upgrade[] = ['constantAmplification','constantDoubling','linearAmplification','linearDoubling','quadraticAmplification','quadraticDoubling'];
export const efficiencyIds: Upgrade[] = ['constantEfficiency','linearEfficiency','quadraticEfficiency','factorEfficiency','exponentEfficiency'];
export const upgradeIds: Upgrade[] = [...amplificationIds,...efficiencyIds];
export const discoveryCopy = Object.fromEntries(discoveryIds.map(id => [id, config.discoveries[id]])) as typeof config.discoveries;
