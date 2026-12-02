import {writeFileSync,mkdirSync} from 'node:fs';
import {simulateBasicFirstProof} from './simulate.ts';
const result=simulateBasicFirstProof();mkdirSync('results',{recursive:true});writeFileSync('results/proof-initial-check.json',JSON.stringify(result,null,2));
console.log(JSON.stringify({scope:result.scope,completed:result.simulationModel.completed,minutes:result.simulationModel.completionMinutes,clicks:result.simulationModel.clicks,actions:result.simulationModel.actions,proofs:result.simulationModel.completedAtProof,discoveryMinutes:result.simulationModel.discoveryTimesMinutes,finalRate:result.simulationModel.finalRate},null,2));
