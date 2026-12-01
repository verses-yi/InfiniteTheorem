import {variables,upgradeIds,laws,fragments,knowledge} from './content.ts';
import type {Variable,Upgrade,Config} from './content.ts';

export const UNIT = 1_000_000_000n;
const CENT = UNIT / 100n;
export const amount = (units:number) => BigInt(Math.round(units*100))*CENT;
export const units = (value:bigint) => Number(value)/Number(UNIT);
const thresholds = (c:Config) => [...c.gates, c.goal,30,100,250,10000];
export type GameEvent = {time:number; kind:string; id:string; data?:object};
export type State = ReturnType<typeof fresh>;
export function fresh(config:Config) {
  return {
    config,time:0,balance:0n,run:0n,lifetime:0n,levels:{a:0,b:0,c:0},
    upgrades:new Set<Upgrade>(), discovered:new Set<number>(), milestones:new Set<string>(),
    fragments:new Set<number>(), knowledge:new Set<number>(), events:[] as GameEvent[],
    observed:0,firstAt:null as number|null,completion:null as object|null,
    revision:0, wallCursor:null as number|null,
  };
}
function emit(s:State,kind:string,id:string,data?:object) { s.events.push({time:s.time,kind,id,data}); }
export function derived(s:State) {
  const {config:c,levels:n,discovered:d,upgrades:u}=s;
  const effect=(id:Upgrade, fallback=0)=>u.has(id)?c.effects[id]:fallback;
  const a=1+n.a*(c.growth.a+effect('A02'));
  const b=1+n.b*(c.growth.b+effect('B02'));
  const value=1+n.c*(c.growth.c+(c.power==='outer'?effect('C02'):0));
  const k=c.k+effect('B04')+(d.has(5)?c.convergenceK:0);
  const q=(c.power==='outer'?.5:1)+c.step*Math.min(n.c,c.powerLevels)+effect('C03')+
    (d.has(5)?c.convergenceQ:0)+(c.power==='expression'?effect('C02'):0);
  const stage=!n.a?0:d.has(5)?5:d.has(4)?4:d.has(2)?3:d.has(1)?2:1;
  let raw=stage===0?0:a;
  if(stage>=2) raw+=b;
  if(stage>=3) raw+=k*a*b;
  if(stage>=4) raw=c.power==='outer'?raw*value**q:raw**q;
  const multiplier=effect('A01',1)*effect('A03',1)*effect('A05',1)*effect('B01',1)*
    (Math.min(a,b)>=2?effect('B05',1)*effect('P02',1):1)*
    (stage>=4?effect('C01',1):1)*effect('P01',1)*
    (c.historical&&n.c>=8?1:effect('P03',1));
  const rate=raw*multiplier;
  if(!Number.isFinite(rate)||rate<0||rate>1e9) throw new RangeError('Unsupported production rate');
  return {a,b,c:value,k,q,stage,raw,multiplier,rate,quantized:BigInt(Math.round(rate*1e6))};
}
export function unlocked(s:State,id:Variable) {return id==='a'||s.discovered.has(id==='b'?1:4);}
export function upgradeUnlocked(s:State,id:Upgrade) {
  const {levels:n,discovered:d}=s;
  if(!s.milestones.has('stream')) return false;
  const r=s.run;
  return ({
    A01:n.a>=1,A02:n.a>=3,A03:r>=amount(30),A04:n.a>=5,A05:n.a>=8,
    B01:d.has(1),B02:n.b>=2,B03:d.has(1),B04:d.has(2),B05:n.a>=8&&n.b>=4,
    C01:d.has(4),C02:n.c>=3,C03:d.has(4),C04:n.c>=4,C05:n.a>=10&&n.b>=6&&n.c>=5,
    P01:r>=amount(250),P02:d.has(2),P03:r>=amount(10000)&&(s.config.historical||d.has(4)),
  })[id]&&!s.upgrades.has(id);
}
function milestone(s:State,id:string) {
  if(!s.milestones.has(id)) {s.milestones.add(id);emit(s,'milestone',id);}
}
function discover(s:State,i:number) {
  s.fragments.add(i);s.knowledge.add(i);
  emit(s,'fragment','FRAG-0'+(i+1),{title:fragments[i][0]});
  emit(s,'knowledge','KNOW-0'+(i+1),{title:knowledge[i]});
}
function evaluate(s:State) {
  const {config:c,levels:n,discovered:d}=s;
  const [bGate,product,preserve,cGate,converge]=c.gates.map(amount);
  const [aNeed,bNeed,cNeed,lastNeed]=c.required;
  const checks=[
    ()=>n.a>=1,()=>d.has(0)&&n.a>=aNeed&&s.run>=bGate,
    ()=>d.has(1)&&n.b>=bNeed&&s.run>=product,
    ()=>d.has(0)&&s.lifetime>=preserve&&s.upgrades.size>=2,
    ()=>d.has(2)&&n.b>=cNeed&&s.run>=cGate,
    ()=>d.has(4)&&n.c>=lastNeed&&s.run>=converge&&s.upgrades.has('C05'),
  ];
  for(let i=0;i<checks.length;i++) if(!d.has(i)&&checks[i]()) {
    const before=i===0?0:derived(s).rate;
    d.add(i);
    emit(s,'theorem','THM-00'+(i+1),{name:laws[i],before,after:derived(s).rate,levels:{...n}});
    discover(s,i);
    if(i===0||i===1||i===4)emit(s,'variable',(['a','b','c'])[i===4?2:i]);
    milestone(s,'law-'+(i+1));
  }
  if(s.firstAt!==null&&s.time>=s.firstAt+5000) milestone(s,'stream');
  if(!s.completion&&s.run>=amount(c.goal)&&(!c.allLaws||d.size===6)) {
    s.completion={time:s.time,balance:s.balance.toString(),run:s.run.toString(),levels:{...n},rate:derived(s).rate,upgrades:[...s.upgrades]};
    milestone(s,'proof-eligible');discover(s,6);emit(s,'completion','expression',s.completion);
  }
}
export function observe(s:State) {
  if((s.levels.a>0||s.observed>=s.config.manualLimit)&&!s.config.historical)return false;
  s.observed++;s.revision++;s.balance+=UNIT;s.run+=UNIT;s.lifetime+=UNIT;evaluate(s);return true;
}
const schedules = new Map<string,bigint[]>();
export function price(s:State,id:Variable,n=s.levels[id]) {
  const c=s.config;
  const discount=({a:'A04',b:'B03',c:'C04'} as const)[id];
  const ratio=Math.max(101,c.ratios[id]-(s.upgrades.has(discount)?c.effects[discount]:0));
  if(!Number.isInteger(ratio)||!Number.isSafeInteger(n)||n<0||n>1000)throw new RangeError('Unsupported price domain');
  const start=amount(c.prices[id])/CENT;
  const key=start+':'+ratio;
  let costs=schedules.get(key);
  if(!costs) schedules.set(key,costs=[]);
  while(costs.length<=n) {
    const exponent=BigInt(costs.length), denominator=100n**exponent;
    costs.push((start*BigInt(ratio)**exponent+denominator-1n)/denominator*CENT);
  }
  return costs[n];
}
export type Preview={id:Variable|Upgrade;mode:'one'|'max';count:number;cost:bigint;revision:number;resultingLevel:number|null;remaining:bigint};
export function preview(s:State,id:Variable|Upgrade,mode:'one'|'max'='one'):Preview {
  let cost=0n,count=0;
  const isVariable=variables.includes(id as Variable), v=id as Variable;
  if(isVariable&&unlocked(s,v)) {
    const n=s.levels[v],limit=Math.min(mode==='one'?1:1000,s.config.caps[v]-n);
    while(count<limit) {
      const next=price(s,v,n+count);
      if(cost+next>s.balance)break;
      cost+=next;count++;
    }
  } else if(!isVariable&&mode==='one'&&upgradeUnlocked(s,id as Upgrade)) {
    const next=amount(s.config.costs[id as Upgrade]);
    if(next<=s.balance){cost=next;count=1;}
  }
  return {id,mode,count,cost,revision:s.revision,resultingLevel:isVariable?s.levels[v]+count:null,remaining:s.balance-cost};
}
export function buy(s:State,p:Preview) {
  if(p.revision!==s.revision)return false;
  const current=preview(s,p.id,p.mode);
  if(!current.count||current.count!==p.count||current.cost!==p.cost)return false;
  const prior=derived(s).rate;
  s.balance-=current.cost;s.revision++;
  if(current.resultingLevel!==null) {
    s.levels[p.id as Variable]=current.resultingLevel;
    if(p.id==='a'&&s.firstAt===null)s.firstAt=s.time;
  } else s.upgrades.add(p.id as Upgrade);
  evaluate(s);
  const rate=derived(s).rate;
  emit(s,'purchase',p.id,{count:current.count,cost:units(current.cost),before:prior,after:rate,
    payback:rate>prior?units(current.cost)/(rate-prior):null,levels:{...s.levels},balance:units(s.balance),run:units(s.run)});
  return true;
}
export function nextBoundary(s:State,max:number) {
  let step=max;
  const rate=derived(s).quantized;
  if(s.firstAt!==null&&!s.milestones.has('stream'))step=Math.min(step,s.firstAt+5000-s.time);
  if(rate>0) for(const target of thresholds(s.config)) {
    const gap=amount(target)-s.run;
    if(gap>0n)step=Math.min(step,Number((gap+rate-1n)/rate));
  }
  return step;
}
export function advance(s:State,ms:number) {
  if(!Number.isSafeInteger(ms)||ms<0||ms>31_536_000_000||!Number.isSafeInteger(s.time+ms))throw new RangeError('Unsupported elapsed milliseconds');
  while(ms>0) {
    const step=nextBoundary(s,ms), gain=derived(s).quantized*BigInt(step);
    s.balance+=gain;s.run+=gain;s.lifetime+=gain;s.time+=step;ms-=step;s.revision++;
    evaluate(s);
  }
}
export function resume(s:State,wallTime:number,cap=86400000) {
  if(!Number.isSafeInteger(wallTime)||wallTime<0||!Number.isSafeInteger(cap)||cap<0||cap>31_536_000_000)throw new RangeError('Invalid clock or cap');
  const prior=s.wallCursor;
  if(prior===null){s.wallCursor=wallTime;return 0;}
  if(wallTime<=prior)return 0;
  const elapsed=Math.min(cap,wallTime-prior);
  advance(s,elapsed);s.wallCursor=wallTime;return elapsed;
}
export function affordable(s:State) {return [...variables,...upgradeIds].filter(id=>preview(s,id).count>0);}
