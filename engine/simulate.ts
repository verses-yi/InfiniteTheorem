import {mkdirSync,writeFileSync} from 'node:fs';
import {configs,variables,upgradeIds} from './content.ts';
import type {Config,Variable,Upgrade} from './content.ts';
import {fresh,advance,observe,preview,buy,derived,price,units,upgradeUnlocked} from './game.ts';
import type {State,Preview} from './game.ts';

const policies=['A','B','C','D','E'] as const;
type Policy=typeof policies[number];
const useful = (s:State,p:Preview) => p.count>0;
function decide(s:State,policy:Policy,visit:number) {
  const {levels:n,discovered:d,config:c}=s;
  const [aNeed,bNeed,cNeed,lastNeed]=c.required;
  const goals:[Variable|Upgrade,number][]=[
    ['a',aNeed],['b',bNeed],['b',cNeed],['a',10],['b',6],['c',lastNeed],['C05',1],
  ];
  const goal=goals.find(([id,target])=>
    variables.includes(id as Variable)
      ? (id==='a'||d.has(id==='b'?1:4))&&n[id as Variable]<target
      : upgradeUnlocked(s,id as Upgrade));
  const offers=[...variables,...upgradeIds].map(id=>preview(s,id)).filter(p=>useful(s,p));
  const baseline=derived(s).rate;
  const scored=offers.map(p=>{
    const sample={...s,levels:{...n},upgrades:new Set(s.upgrades),discovered:new Set(d),events:[],milestones:new Set(s.milestones),fragments:new Set(s.fragments),knowledge:new Set(s.knowledge)};
    buy(sample,p);
    return {p,score:(derived(sample).rate-baseline)/Math.max(1,units(p.cost))};
  }).sort((a,b)=>b.score-a.score);
  const choice=goal&&preview(s,goal[0]);
  const early=s.time<180000;
  if(policy==='E'&&n.a<18&&visit%3!==0)return preview(s,'a');
  if(policy==='E'&&d.has(4)&&!s.upgrades.has('C03')&&visit%3===0)return preview(s,'C03');
  if(policy==='C'&&visit%3!==0) {
    const v=variables[visit%3===1?0:1];
    const max=preview(s,v,'max');
    if(max.count)return max;
  }
  if(choice?.count&&(policy!=='A'||(scored[0]?.score??0)<.2||visit%2===0)) {
    return policy==='C'||policy==='D'?preview(s,choice.id,variables.includes(choice.id as Variable)?'max':'one'):choice;
  }
  if(goal&&!choice?.count&&!early) {
    const target=goal[0];
    const targetCost=variables.includes(target as Variable)?units(price(s,target as Variable)):c.costs[target as Upgrade];
    const saveTime=(targetCost-units(s.balance))/Math.max(1,baseline);
    if(policy!=='A'||saveTime<45||!scored[0]||scored[0].score<1/120)return;
  }
  const picked=policy==='B'||policy==='E'
    ? offers.find(p=>p.id==='A01')??scored.find(x=>x.score>0&&x.p.id.length>1)?.p??scored[0]?.p
    : scored[0]?.p;
  if(picked&&(policy==='D'||policy==='C'||(policy==='B'&&visit%5===0))&&variables.includes(picked.id as Variable))return preview(s,picked.id,'max');
  return picked;
}
export function simulate(config:Config,policy:Policy,variant=0) {
  const s=fresh(config);
  const history=[];
  for(let i=0;i<5;i++){advance(s,1200);observe(s);}
  buy(s,preview(s,'a'));
  let visit=0,forced=0,wait=0,voluntary=0,maxVoluntary=0,lastPurchase=s.time;
  while(!s.completion&&s.time<86_400_000) {
    const interval=policy==='A'?5000:policy==='C'?15000:policy==='D'&&s.time>=180000?480000:policy==='E'?30000:20000;
    const pre=s.time;
    const step=interval+(variant? (visit%2?2000:0):0);
    const any=[...variables,...upgradeIds].some(id=>preview(s,id).count>0);
    if(!any) {
      const needed=[
        ...variables.filter(id=>s.levels[id]<config.caps[id]&&(id==='a'||s.discovered.has(id==='b'?1:4))).map(id=>price(s,id)),
        ...upgradeIds.filter(id=>upgradeUnlocked(s,id)).map(id=>preview(s,id).cost||BigInt(config.costs[id])*1_000_000_000n),
      ].sort((a,b)=>a<b?-1:a>b?1:0)[0];
      const rate=derived(s).quantized;
      const until=needed&&rate>0n?Math.ceil(Number(needed-s.balance)/Number(rate)):step;
      wait+=Math.min(step,until);forced=Math.max(wait,forced);
      if(until<step)wait=0;
      voluntary=0;
    } else {wait=0;voluntary+=step;maxVoluntary=Math.max(voluntary,maxVoluntary);}
    advance(s,step);
    if(!s.completion) {
      for(let action=0;action<(policy==='A'?4:policy==='D'?12:2);action++) {
        const p=decide(s,policy,visit+action);
        if(!p?.count||!buy(s,p))break;
        lastPurchase=s.time;voluntary=0;wait=0;
        if(s.completion)break;
      }
    }
    history.push({from:pre,time:s.time,balance:units(s.balance),run:units(s.run),rate:derived(s).rate,levels:{...s.levels}});
    visit++;
  }
  return {config:config.id,parameters:config,policy,variant,completion:s.completion,elapsed:s.time,
    forcedMsEstimate:forced,voluntaryMsEstimate:maxVoluntary,msSinceLastPurchase:s.time-lastPurchase,
    ending:{levels:s.levels,upgrades:[...s.upgrades],laws:[...s.discovered],balance:units(s.balance),run:units(s.run)},
    history,events:s.events};
}
const args=process.argv.slice(2);
if(args.length) {
  const [mode,arg]=args;
  const list=mode==='compare'?Object.keys(configs).filter(id=>!id.startsWith('goal-')&&!id.startsWith('c-price-')):
    mode==='sensitivity'?['candidate',...Object.keys(configs).filter(id=>id.startsWith('goal-')||id.startsWith('c-price-'))]:[mode==='all'?(arg??'candidate'):mode];
  const strategies=mode==='all'?policies:mode==='compare'||mode==='sensitivity'?['B'] as const:[arg??'B'];
  mkdirSync('results',{recursive:true});
  for(const id of list)for(const p of strategies) {
    if(!configs[id]||!policies.includes(p as Policy))throw new Error('Unknown configuration or strategy');
    const run=simulate(configs[id],p as Policy,Number(args[2]??0));
    writeFileSync('results/'+id+'-'+p+'-'+run.variant+'.json',JSON.stringify(run));
    console.log(JSON.stringify({
      id,p,minutes:run.completion?+(Number((run.completion as {time:number}).time)/60000).toFixed(2):null,
      laws:run.events.filter(e=>e.kind==='theorem').map(e=>+(e.time/60000).toFixed(2)),
      levels:run.ending.levels,upgrades:run.ending.upgrades.length,forced:Math.round(run.forcedMsEstimate/1000),
    }));
  }
}
