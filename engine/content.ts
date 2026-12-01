export type Variable = 'a' | 'b' | 'c';
export const variables = ['a', 'b', 'c'] as const;
export const laws = ['The Origin', 'Additive Harmony', 'Multiplicative Synergy', 'Mathematical Preservation', 'Exponential Growth', 'Convergent Measure'];
export const opening = ['Before everything, there was nothing.', 'And then, there was one.'];
export const fragments = [
  ['The Beginning', 'Every infinity begins somewhere. Yours begins with one.'],
  ['Another Measure', 'A single quantity can grow. But what happens when another is introduced?'],
  ['The Relationship', 'The numbers themselves are not the answer. Look between them.'],
  ['The Forgotten', 'You are not creating the laws. You are remembering them.'],
  ['Beyond Growth', 'What if the rules governing growth could themselves grow?'],
  ['Convergence', 'They were never separate. You simply could not see the connection.'],
  ['The First Boundary', 'Let go of what you have accumulated. Keep what you have learned. The first Proof awaits.'],
];
export const knowledge = ['Units and variable levels', 'Addition and Buy Max', 'Product interaction', 'Permanent knowledge', 'Powers and effective values', 'Convergence', 'Proof preview'];
export const upgradeIds = ['A01','A02','A03','A04','A05','B01','B02','B03','B04','B05','C01','C02','C03','C04','C05','P01','P02','P03'] as const;
export type Upgrade = typeof upgradeIds[number];
export const names = ['Counted Once','Wider Measure','Steady Accumulation','Patient Pricing','Repeated Measure','Shared Scale','Open Interval','Lower Entry','Productive Contact','Balanced Pair','Third Coordinate','Curved Measure','Wider Exponent','Patient Curvature','Convergent Terms','Next Measure','Common Ground','Measured Reserve'];
export type Config = {
  id:string; power:'outer'|'expression'; k:number; prices:Record<Variable,number>;
  ratios:Record<Variable,number>; growth:Record<Variable,number>; caps:Record<Variable,number>;
  costs:Record<Upgrade,number>; effects:Record<Upgrade,number>;
  step:number; powerLevels:number; convergenceK:number; convergenceQ:number;
  gates:[number,number,number,number,number]; required:[number,number,number,number];
  goal:number; allLaws:boolean; historical:boolean; manualLimit:number;
};
const record = (values:number[]) => Object.fromEntries(upgradeIds.map((id,i)=>[id,values[i]])) as Record<Upgrade,number>;
const base:Config = {
  id:'B-original', power:'outer', k:.5, prices:{a:5,b:40,c:1200},
  ratios:{a:116,b:122,c:128}, growth:{a:.25,b:.20,c:.10}, caps:{a:500,b:300,c:150},
  costs:record([12,45,70,100,260,160,240,350,650,900,2500,4500,7500,10000,18000,1000,1000,12000]),
  effects:record([1.5,.05,1.4,3,1.6,1.5,.04,4,.05,1.25,1.25,.02,.1,5,0,1.35,1.2,1.15]),
  step:.1,powerLevels:10,convergenceK:.05,convergenceQ:.1,
  gates:[50,250,1000,2000,25000],required:[5,3,4,8],goal:1000000,allLaws:true,historical:false,manualLimit:5,
};
export const configs:Record<string,Config> = {};
function add(id:string, edits:Partial<Config>={}, from=base) { return configs[id]={...from,...edits,id}; }
add('A-historical',{k:.1,allLaws:false,historical:true,effects:{...base.effects,P03:1.3}});
add('A-control',{k:.1});
add('B-original');
add('B-600',{prices:{...base.prices,c:600}});
add('B-120',{ratios:{...base.ratios,c:120}});
const cheap = add('B-combined',{prices:{...base.prices,c:600},ratios:{...base.ratios,c:120}});
add('C-combined',{power:'expression',step:.05,powerLevels:20,caps:{...base.caps,c:20},effects:{...base.effects,C02:.05}},cheap);
const upgrades = add('B-upgrades',{costs:{...base.costs,C01:1100,C02:1900,C03:3200,C04:2000,C05:5400,P02:650,P03:3500,B03:220},effects:{...base.effects,B04:.1}},cheap);
const gates = add('B-gates',{gates:[150,500,1700,3000,18000],convergenceK:.1},upgrades);
const paced = add('B-paced',{
  prices:{a:5,b:85,c:1600}, ratios:{a:118,b:124,c:123},
  gates:[230,1900,4800,6800,115000],
  costs:{...gates.costs,A01:70,A03:180,A04:320,A05:650,B01:900,B03:850,B04:2100,B05:2500,C01:4400,C02:6800,C03:10000,C04:8200,C05:21000,P01:2300,P02:1900,P03:12000},
  effects:{...gates.effects,A01:1.35,A03:1.25,A05:1.35,B01:1.25,C01:1.2,P01:1.25},
},gates);
const longer = add('B-longer',{
  ratios:{a:126,b:129,c:126},gates:[360,2800,9000,13000,250000],
  costs:{...paced.costs,C05:42000},required:[5,3,4,10],
},paced);
const lateLaw = add('B-convergence',{gates:[360,2800,9000,13000,700000]},longer);
const candidate = add('candidate',{goal:14000000},lateLaw);
add('C-paced',{power:'expression',step:.05,powerLevels:20,caps:{...base.caps,c:20},
  effects:{...candidate.effects,C02:.05}},candidate);
for(const pct of [-20,-10,10,20]) {
  add('c-price-'+pct,{prices:{...candidate.prices,c:candidate.prices.c*(100+pct)/100}},candidate);
  add('goal-'+pct,{goal:candidate.goal*(100+pct)/100},candidate);
}
