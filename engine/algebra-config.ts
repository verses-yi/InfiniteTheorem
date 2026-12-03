/** Provisional Algebra balance. Mathematical answers are separate from game rewards. */
export const ALGEBRA_CONFIG = {
  equations: [
    { id:'balance-one', title:'Balance both sides', display:'2x + 3 = 11', a:2, b:3, c:11, unlock:'start', solveReward:12, engineRate:1, lemmaBonus:2, engineName:'Balance Engine', reasoning:['Subtract 3 from both sides: 2x = 8','Divide both sides by 2: x = 4'] },
    { id:'balance-two', title:'Combine like terms', display:'3x + 2x = 25', a:5, b:0, c:25, unlock:'balance-one', solveReward:8, engineRate:2, lemmaBonus:1, engineName:'Inverse Engine', reasoning:['Combine like terms: 5x = 25','Divide both sides by 5: x = 5'] },
  ],
  polynomial: { display:'x² − 5x + 6 = 0', roots:[2,3] as const, masteryReward:12 },
  mastery: { capstone:20, balanceInterpretation:8, inversePerSecond:1, proofRewardBoost:0.25 },
  upgrades: [
    { id:'exploration', name:'Exploration', cost:12, description:'Unlock an active derive action worth +5 Solutions each time.', kind:'active' },
    { id:'lemma-network', name:'Lemma Network', cost:12, description:'Production: +2/sec with Balance or +1/sec with Inverse.', kind:'passive' },
    { id:'engine-slot', name:'Workshop Rack', cost:12, description:'Unlock one Core engine and one Utility engine. Their roles give different benefits; production still comes from your Core.', kind:'slot' },
  ],
  activeDeriveGain:5,
} as const;

export type AlgebraEquationId=typeof ALGEBRA_CONFIG.equations[number]['id'];
export type AlgebraUpgradeId=typeof ALGEBRA_CONFIG.upgrades[number]['id'];
