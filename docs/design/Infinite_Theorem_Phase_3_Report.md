# Infinite Theorem Phase 3 report

**Status:** Headless engine and simulation delivered for review. The **41.82-minute** regular candidate meets the proposed first-run target in simulation. Owner approval and human playtesting remain necessary.

The reusable TypeScript engine implements exact purchases, fixed point generation, permanent discovery events, bounded offline advancement and the dual Proof eligibility conditions. The same functions power each simulator strategy. There is an existing project checkpoint at `c2b16137b27d342457ce422a7d438b5504184516`. Reference material and previous specifications remain preserved.

## Recommendation

Use Model B with initial κ .50, c priced at 1,600 U and ratio 1.26, and the full candidate manifest. Require all six Theorems and 14 million Run U at the prototype boundary. Convergence adds .10 to κ and q. Retire Observe after a, teach formula breakdowns automatically, and keep Measured Reserve active for the run. A, B, C, D and E completed in 38.30, 41.82, 49.53, 83.47 and 50.76 minutes, respectively, on their default policies.

Original A under shared modeling assumptions took 22.87 minutes. Stronger B without pacing changes took 16.61. The cheapest c experiment took 12.66. Paced Model C took 20.70, substantially compressing the latter half. The final candidate keeps Model B and changes prices, discovery gates and the endpoint to meet the targets more closely.

## Readiness and review

Eight automated runtime tests passed. Candidate strategies all recovered and completed with all ordinary upgrades. The first useful upgrade arrives late compared with the one-minute target, the regular final stretch lasts about 16 minutes after Convergence, and the semi-idle schedule delays Convergence. Those are the priorities for owner review. Decide whether to approve the candidate as a first prototype, and whether the first upgrade and final stretch need a revised target before implementation. Phase 4 is awaiting approval.

- [Revised Expression design](Infinite_Theorem_Expression_Design_v0.2.md)
- [Revised balance specification](Infinite_Theorem_Expression_Balance_Spec_v0.2.md)
- [Simulation report and findings](../research/Infinite_Theorem_Expression_Simulation_Report_v0.1.md)
- [Developer commands](../../README.md)
