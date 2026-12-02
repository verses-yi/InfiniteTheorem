import {fresh,type State} from './game.ts';
export type TestingLayerId=string;
export type TestingCheckpoint={id:string;name:string;summary:string;create:()=>State};
export type TestingLayerDefinition={id:TestingLayerId;name:string;currencies:string[];systems:string[];controls:string[];fresh:()=>State;stages:{fresh:string;early:string;mid:string;late:string;prePrestige:string};checkpoints:TestingCheckpoint[];validate:(state:State)=>boolean};
export const testingLayers:TestingLayerDefinition[]=[];
export function getTestingLayer(_id:TestingLayerId):TestingLayerDefinition{throw new Error('Developer Testing is not available in this build.');}
export function createTestingCheckpoint(_layer:TestingLayerId,_checkpoint:string):State{return fresh();}
export function validateTestingState(_layer:TestingLayerId,_state:State){return false;}
