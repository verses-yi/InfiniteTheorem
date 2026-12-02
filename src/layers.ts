export const implementedLayers = ['expression', 'proof', 'algebra'] as const;
export type Layer = typeof implementedLayers[number];

export const layerClass = (layer: Layer) => `layer-${layer}`;

export const knowledgeUpgradeNames: Record<string, string> = {
  capacity: 'Capacity', strengthA: 'First Strength', strengthB: 'Second Strength',
  amplification: 'Knowledge Amplification', mastery: 'Theorem Mastery',
  weightedCapacity: 'Weighted Capacity', m: 'Exponent m', n: 'Exponent n',
  equivalence: 'Equivalence', distribution: 'Distribution',
  exponentReasoning: 'Exponent Reasoning', proofReinforcement: 'Proof Reinforcement',
  theoremReinforcement: 'Theorem Reinforcement', challengeReinforcement: 'Challenge Reinforcement',
  deductionMastery: 'Deduction Mastery',
};

export const knowledgeUpgradeEffects: Record<string, (level: number) => string> = {
  capacity: level => `Optimization sum · ${10 + level * 5} → ${15 + level * 5}`,
  strengthA: level => `First factor · ×${(1 + .25 * level).toFixed(2)} → ×${(1 + .25 * (level + 1)).toFixed(2)}`,
  strengthB: level => `Second factor · ×${(1 + .25 * level).toFixed(2)} → ×${(1 + .25 * (level + 1)).toFixed(2)}`,
  amplification: level => `Knowledge generation · ×${(1.5 ** level).toFixed(2)} → ×${(1.5 ** (level + 1)).toFixed(2)}`,
  mastery: level => `Theorem multiplier · ×${(1.25 ** level).toFixed(2)} → ×${(1.25 ** (level + 1)).toFixed(2)}`,
  weightedCapacity: level => `Weighted sum · ${10 + level * 5} → ${15 + level * 5}`,
  m: level => `m exponent · ${(1 + level * .25).toFixed(2)} → ${(1 + (level + 1) * .25).toFixed(2)}`,
  n: level => `n exponent · ${(1 + level * .25).toFixed(2)} → ${(1 + (level + 1) * .25).toFixed(2)}`,
  equivalence: level => `Factor multiplier · ×${(1.05 ** level).toFixed(2)} → ×${(1.05 ** (level + 1)).toFixed(2)}`,
  distribution: level => `Factor multiplier · ×${(1.25 ** level).toFixed(2)} → ×${(1.25 ** (level + 1)).toFixed(2)}`,
  exponentReasoning: level => `Effective exponent bonus · +${(level * .02).toFixed(2)} → +${((level + 1) * .02).toFixed(2)}`,
  proofReinforcement: level => `Proof multiplier · ×${(1.1 ** level).toFixed(2)} → ×${(1.1 ** (level + 1)).toFixed(2)}`,
  theoremReinforcement: level => `Knowledge generation · ×${(1.25 ** level).toFixed(2)} → ×${(1.25 ** (level + 1)).toFixed(2)}`,
  challengeReinforcement: level => `Challenge reward strength · ${level} → ${level + 1}`,
  deductionMastery: level => `Prestige reward multiplier · ×${(1 + .25 * level).toFixed(2)} → ×${(1 + .25 * (level + 1)).toFixed(2)}`,
};
