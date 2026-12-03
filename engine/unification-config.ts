/** Discrete, exact binary-rational presets for the Unification finale. */
export const UNIFICATION_CONFIG={
 tolerance:1/8,
 consecutiveSteps:3,
 stepLimit:16,
 lensCost:8,
 footprints:[
  {id:'compact-basin',name:'Compact basin',target:2,description:'A tight Geometry footprint; settle at 2.'},
  {id:'open-basin',name:'Open basin',target:4,description:'A broader Geometry footprint; settle at 4.'},
 ],
 schedules:[
  {id:'measured',name:'Measured Series',pulse:0,tail:0.5,description:'A steady half-unit input.'},
  {id:'full-current',name:'Full current',pulse:0,tail:1,description:'A steady unit input.'},
    {id:'twin-current',name:'Twin current',pulse:0,tail:2,description:'A steady two-unit input; asks for less persistent feedback.'},
  {id:'echo',name:'Fading Echo',pulse:2,tail:0,description:'A one-step burst, then no input; a clean test of a one-time hit.'},
 ],
 feedback:[
  {id:'soft-return',name:'Soft return',r:0.5,description:'Half the previous state carries forward.'},
  {id:'slow-return',name:'Slow return',r:0.75,description:'Three quarters carry forward; slower, more persistent settling.'},
  {id:'open-loop',name:'Open loop',r:1,description:'Nothing is damped; the state does not settle.'},
 ],
 upgrades:[{id:'convergence-lens',name:'Convergence Lens',cost:8,description:'Show the exact limiting value and extend the live forecast from four to eight steps.'}],
 extensionHook:'Theorem Atlas',
} as const;
export type UnificationFootprint=typeof UNIFICATION_CONFIG.footprints[number]['id'];
export type UnificationSchedule=typeof UNIFICATION_CONFIG.schedules[number]['id'];
export type UnificationFeedback=typeof UNIFICATION_CONFIG.feedback[number]['id'];
