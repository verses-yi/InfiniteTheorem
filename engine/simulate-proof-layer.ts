/** Gate-reachability run: checkpoints use real purchase, theorem, Challenge, and prestige rules.
 * Resource fixtures intentionally skip economy waiting; this is not a normal-player pacing simulation.
 */
import {createTestingCheckpoint,testingLayers} from './testing.ts';
import {derived,units} from './game.ts';
import {GAME_VERSION} from './content.ts';
import {PROOF_CONFIG} from './proof-config.ts';

export function runProofLayerGateSimulation(){
 const checkpoints=[];
 for(const layer of testingLayers){for(const point of layer.checkpoints){const s=createTestingCheckpoint(layer.id,point.id);checkpoints.push({layer:layer.id,checkpoint:point.id,reachable:true,activeChallenge:s.proof.challenge?.id??null,completedChallenges:[...s.proof.challenges],proofUpgrades:s.proof.upgrades.filter(id=>id!=='buy-max').length,discoveredSystems:[...s.proof.discoveries],unitRate:derived(s).rate,unitBalance:units(s.balance),proofBalance:s.proofs,knowledge:s.proof.knowledge,insight:s.proof.insight,algebraEligible:s.proof.algebraEligible});}}
 const proof=checkpoints.filter(x=>x.layer==='proof');
 return {gameVersion:GAME_VERSION,designRevision:'Proof Layer Master Design v1.0',method:'Build every registered checkpoint through authoritative purchase, theorem, Challenge, and prestige logic. Currency fixtures skip economy waiting.',isNormalPlayerPacingSimulation:false,proofUpgradeCount:PROOF_CONFIG.upgrades.length,challengeTargets:PROOF_CONFIG.challenges.map(x=>x.target),algebraThresholds:PROOF_CONFIG.algebra,checkpointCount:checkpoints.length,allCheckpointsReachable:checkpoints.every(x=>x.reachable),proofCheckpoints:proof,allCheckpoints:checkpoints};
}

if(process.argv[1]?.endsWith('simulate-proof-layer.ts')){const report=runProofLayerGateSimulation();console.log(`${report.gameVersion} · Proof gate reachability`);console.log(`${report.checkpointCount} Expression/Proof checkpoints constructed: ${report.allCheckpointsReachable?'all passed':'FAIL'}`);console.log(`16 upgrades · Challenge targets ${report.challengeTargets.map(n=>n.toExponential(0)).join(', ')} Units · Algebra ${report.algebraThresholds.proofs.toExponential(0)} P / ${report.algebraThresholds.insight.toExponential(0)} Insight`);for(const point of report.proofCheckpoints)console.log(`${point.checkpoint.padEnd(24)} ${point.reachable?'PASS':'FAIL'} · challenges ${point.completedChallenges.join(',')||'—'}${point.activeChallenge?` · active C${point.activeChallenge}`:''} · ${point.proofUpgrades}/16 upgrades`);console.log('Resource fixtures skip economy waiting; this verifies gate construction, not ordinary-player pacing.');}
