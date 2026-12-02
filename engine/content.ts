export type Variable = 'a'|'b'|'c';
export const variables:Variable[]=['a','b','c'];
export const upgradeIds=['beta','kappa','q','effA','effB','effC','batch','autoA','speedA','autoB','speedB','autoBulk'] as const;
export type Upgrade=typeof upgradeIds[number];
export const laws=['Foundation','Addition','Coefficients','Summation','Multiplication','Repeated Operations','Distribution','Advanced Repeated Operations','Exponentiation','Expression Mastery'];
export const classifications=['Variable and definition','Arithmetic operation','Algebraic notation','Summation notation','Arithmetic operation','Gameplay discovery','Algebraic property','Gameplay discovery','Arithmetic operation','Layer milestone'];
export const discoveryCopy=[
  ['Foundation','Every infinity begins somewhere. Yours begins with one.'],['Addition','A single quantity can grow. What happens when another is introduced?'],
  ['Coefficients','A number can change how strongly another contributes.'],['Summation','Many individual costs can be considered together.'],
  ['Multiplication','Two quantities can interact and amplify one another.'],['Repeated Operations','A repeated action can continue without your attention.'],
  ['Distribution','A change can affect every term in an expression.'],['Advanced Repeated Operations','Older parts of the expression can now grow on their own.'],
  ['Exponentiation','The rules governing growth can themselves grow.'],['Expression Mastery','The expression is complete. What remains is beyond this boundary.']
];
export const knowledge=['Units and variable levels','Addition combines quantities','A coefficient multiplies a variable','Buy Max sums individually rounded costs','Multiplication creates an interaction term','Automation repeats purchases under game rules','Distribution applies a factor to every term','Independent automation buyers','A power changes the full expression','Expression completion'];
export const opening=['Before everything, there was nothing.','And then, there was one.'];
export type Milestone={id:string;name:string;threshold:number;reward:string};
export const milestones:Milestone[]=[
  {id:'foundation',name:'Foundation',threshold:0,reward:'Start with variable a.'},
  {id:'effA',name:'Foundation Efficiency',threshold:25,reward:'Unlock Foundation Efficiency.'},
  {id:'addition',name:'Addition',threshold:400,reward:'Unlock variable b.'},
  {id:'coefficients',name:'Coefficients',threshold:600,reward:'Set β = 5 and unlock Beta Refinement.'},
  {id:'effB',name:'Secondary Efficiency',threshold:2500,reward:'Unlock Secondary Efficiency.'},
  {id:'summation',name:'Summation',threshold:8000,reward:'Unlock Batch Acquisition; purchase it to enable Buy Max.'},
  {id:'multiplication',name:'Multiplication',threshold:20000,reward:'Add κab and unlock Interaction Refinement.'},
  {id:'autoA',name:'Repeated Operations',threshold:50000,reward:'Unlock Foundation Automation.'},
  {id:'distribution',name:'Distribution',threshold:150000,reward:'Unlock c and expression-wide amplification.'},
  {id:'effC',name:'Dimensional Efficiency',threshold:400000,reward:'Unlock Dimensional Efficiency.'},
  {id:'autoB',name:'Advanced Repeated Operations',threshold:1000000,reward:'Unlock Secondary Automation.'},
  {id:'exponentiation',name:'Exponentiation',threshold:2000000,reward:'Set q = 1 and unlock Exponent Refinement.'},
  {id:'autoBulk',name:'Advanced Automation',threshold:4000000,reward:'Unlock Buy 1 or Buy Max automation modes.'},
  {id:'mastery',name:'Expression Mastery',threshold:7000000,reward:'Record Expression completion.'},
];
export const upgradeSpecs:Record<Upgrade,{name:string;base:number;growth:number;limit:number;gate:string;effect:string;oneTime?:boolean}>={
  beta:{name:'Beta Refinement',base:75,growth:1.55,limit:30,gate:'coefficients',effect:'β + 0.5'},
  kappa:{name:'Interaction Refinement',base:5000,growth:1.7,limit:25,gate:'multiplication',effect:'κ + 0.05'},
  q:{name:'Exponent Refinement',base:250000,growth:2,limit:20,gate:'exponentiation',effect:'q + 0.05'},
  effA:{name:'Foundation Efficiency',base:20,growth:1.8,limit:10,gate:'effA',effect:'Future a cost × 0.95'},
  effB:{name:'Secondary Efficiency',base:250,growth:1.8,limit:10,gate:'effB',effect:'Future b cost × 0.95'},
  effC:{name:'Dimensional Efficiency',base:75000,growth:2,limit:10,gate:'effC',effect:'Future c cost × 0.95'},
  batch:{name:'Batch Acquisition',base:1500,growth:1,limit:1,gate:'summation',effect:'Unlock Buy Max',oneTime:true},
  autoA:{name:'Foundation Automation',base:15000,growth:1,limit:1,gate:'autoA',effect:'Automatically buys a every 10 seconds',oneTime:true},
  speedA:{name:'Foundation Automation Speed',base:5000,growth:2.5,limit:5,gate:'autoA',effect:'Shorten a automation interval',oneTime:false},
  autoB:{name:'Secondary Automation',base:250000,growth:1,limit:1,gate:'autoB',effect:'Automatically buys b every 10 seconds',oneTime:true},
  speedB:{name:'Secondary Automation Speed',base:100000,growth:2.5,limit:5,gate:'autoB',effect:'Shorten b automation interval',oneTime:false},
  autoBulk:{name:'Advanced Automation',base:1000000,growth:1,limit:1,gate:'autoBulk',effect:'Choose Buy 1 or Buy Max for each automated buyer',oneTime:true},
};
export const config={id:'expression-v2.1',caps:{a:500,b:300,c:150},prices:{a:3,b:40,c:50000},growth:{a:1.12,b:1.15,c:1.4},goal:7000000};
