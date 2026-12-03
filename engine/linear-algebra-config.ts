/** Provisional Linear Algebra balance. Splitter weights stay within explicit source capacity. */
export const LINEAR_ALGEBRA_CONFIG={
 initialCharge:2,
 sourceCapacity:4,
 horizon:1,
 adapterCost:8,
 surgeReward:5,
 balanceReward:7,
 capstone:{redMinimum:2,blueMinimum:2,redMaximum:3,blueMaximum:3,totalMinimum:5,focusMinimum:5,focusOtherMaximum:1.5},
 streams:[{id:'north',name:'North Stream',rate:4},{id:'south',name:'South Stream',rate:2}],
 adapters:[
  {id:'series-north',name:'North proof adapter',proofId:'geometric-growth',description:'Reuse a saved Doubling plan to double North input.',source:'north'},
  {id:'series-south',name:'South proof adapter',proofId:'geometric-decay',description:'Reuse a saved Fading Echo plan to double South input.',source:'south'},
 ],
 upgrades:[{id:'wide-manifold',name:'Wide Manifold',cost:8,description:'Increase each source from four to six splitter points. The extra points make finer splits available.'},{id:'series-adapter',name:'Series Adapter Kit',cost:8,description:'Reuse a saved Series plan to change one input profile after the first routes are recorded.'}],
} as const;
export type LinearAdapterId=typeof LINEAR_ALGEBRA_CONFIG.adapters[number]['id'];
export type LinearUpgradeId=typeof LINEAR_ALGEBRA_CONFIG.upgrades[number]['id'];
