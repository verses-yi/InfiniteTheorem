/** Provisional Series balance; each recipe is an exact sequence over a finite plan window. */
export const SERIES_CONFIG={
  initialMarks:20,
  baseHorizon:3,
  forecastHorizon:6,
  commitCostPerTerm:2,
  stepMilliseconds:1000,
  recipes:[
    {id:'arithmetic',name:'Arithmetic Ladder',description:'2, 4, 6, 8… adds 2 each step; steady growth favors longer windows.',kind:'arithmetic'},
    {id:'geometric-growth',name:'Doubling Sequence',description:'1, 2, 4, 8… grows quickly; a later term can exceed the sum before it.',kind:'growth'},
    {id:'geometric-decay',name:'Fading Echo',description:'8, 4, 2, 1… starts with a strong burst, then approaches a bounded total.',kind:'decay'},
  ],
  objectives:{burst:{maxHorizon:2,firstTerm:8,reward:4},accumulation:{minHorizon:3,minSum:7,reward:6}},
  upgrades:[
    {id:'forecast-ledger',name:'Forecast Ledger',cost:14,description:'Extend planning horizons from 3 to 6 steps and compare longer windows.'},
    {id:'recovery-reserve',name:'Recovery Reserve',cost:18,description:'Recover 75% of a window commitment if you cancel it (up from 25%).'},
  ],
  recovery:{base:0.25,withReserve:0.75},
} as const;
export type SeriesRecipeId=typeof SERIES_CONFIG.recipes[number]['id'];
export type SeriesUpgradeId=typeof SERIES_CONFIG.upgrades[number]['id'];
