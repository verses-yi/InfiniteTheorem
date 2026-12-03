/** Provisional Algebra playtest balance. Math answers live separately from rewards. */
export const ALGEBRA_CONFIG = {
  equations: [
    {
      id: 'balance-one',
      title: 'Balance both sides',
      a: 2,
      b: 3,
      c: 11,
      unlock: 'start',
      solveReward: 12,
      engineRate: 1,
      lemmaBonus: 2,
      engineName: 'Balance Engine',
      reasoning: ['Subtract 3 from both sides: 2x = 8', 'Divide both sides by 2: x = 4'],
    },
    {
      id: 'balance-two',
      title: 'Undo subtraction, then scale',
      a: 5,
      b: -4,
      c: 11,
      unlock: 'balance-one',
      solveReward: 8,
      engineRate: 2,
      lemmaBonus: 1,
      engineName: 'Inverse Engine',
      reasoning: ['Add 4 to both sides: 5x = 15', 'Divide both sides by 5: x = 3'],
    },
  ],
  upgrades: [
    { id: 'exploration', name: 'Exploration', cost: 12, description: 'Unlock an active derive action worth +5 Solutions each time.', kind: 'active' },
    { id: 'lemma-network', name: 'Lemma Network', cost: 12, description: 'Stable output: +2/sec with the Balance Engine or +1/sec with the Inverse Engine.', kind: 'passive' },
    { id: 'engine-slot', name: 'Second Engine Slot', cost: 50, description: 'Run both solved engines together; their rates add.', kind: 'slot' },
  ],
  activeDeriveGain: 5,
} as const;

export type AlgebraEquationId = typeof ALGEBRA_CONFIG.equations[number]['id'];
export type AlgebraUpgradeId = typeof ALGEBRA_CONFIG.upgrades[number]['id'];
