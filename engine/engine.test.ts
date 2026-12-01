import test from 'node:test';
import assert from 'node:assert/strict';
import {configs} from './content.ts';
import {fresh,advance,observe,preview,buy,derived,price,amount,resume} from './game.ts';
import {simulate} from './simulate.ts';

const start=(config=configs.candidate)=>{
  const s=fresh(config);
  for(let i=0;i<5;i++)observe(s);
  assert(buy(s,preview(s,'a')));
  return s;
};
const rich=()=>{
  const s=start();
  s.balance=s.run=s.lifetime=amount(1e8);
  advance(s,5000);
  return s;
};
test('opening and permanent journal events',()=>{
  const s=fresh(configs.candidate);
  assert.equal(derived(s).rate,0);
  assert.equal(preview(s,'b','max').count,0);
  assert.equal(preview(s,'a').count,0);
  const a=start();
  assert.equal(derived(a).rate,1.25);
  assert.equal(observe(a),false);
  assert.equal(price(a,'a'),amount(6.30));
  assert.equal(a.fragments.size,1);
  advance(a,5000);
  assert(a.milestones.has('stream'));
  assert.equal(a.events.filter(e=>e.kind==='theorem').length,1);
});
test('rounded Buy Max equals sequential purchases and rejects stale commands',()=>{
  for (const discount of [false,true])for(const budget of [5.89,5.90,12.87,51,5000]) {
    const a=start(),b=start();
    a.balance=b.balance=amount(budget);
    if(discount){a.upgrades.add('A04');b.upgrades.add('A04');}
    const p=preview(a,'a','max');
    buy(a,p);
    while(buy(b,preview(b,'a'))) {}
    assert.equal(a.levels.a,b.levels.a);
    assert.equal(a.balance,b.balance);
    assert.equal(a.run,b.run);
    assert.equal(a.lifetime,b.lifetime);
    assert.equal(buy(a,p),false);
  }
  const s=rich();
  s.levels.a=s.config.caps.a;
  assert.equal(preview(s,'a','max').count,0);
});
test('bulk vs fine stepping across chained events and offline resume',()=>{
  const a=start(),b=start();
  for(const s of [a,b]){s.balance=amount(100);for(let i=0;i<4;i++)buy(s,preview(s,'a'));}
  advance(a,600000);
  for(let i=0;i<6000;i++)advance(b,100);
  for(const key of ['balance','run','lifetime','events','discovered'] as const)assert.deepEqual(a[key],b[key]);
  assert.equal(resume(a,100),0);
  assert.equal(resume(a,100000000),86400000);
  assert.equal(resume(a,100000000),0);
  assert.equal(resume(a,1),0);
  assert.throws(()=>advance(a,-1));
  assert.throws(()=>advance(a,NaN));
  assert.throws(()=>advance(a,Infinity));
});
function completeLaws(s:ReturnType<typeof start>){
  advance(s,5000);
  for(const [id,target] of [['a',10],['b',6],['c',10]] as const)
    while(s.levels[id]<target)assert(buy(s,preview(s,id)));
  for(const id of ['A01','A03','C05'] as const)assert(buy(s,preview(s,id)));
}
test('both Proof gates required, endpoint is idempotent and leaves progress intact',()=>{
  const s=rich();
  assert.equal(s.completion,null);
  completeLaws(s);
  assert.equal(s.discovered.size,6);
  assert.equal(s.fragments.size,7);
  const money=s.balance;
  advance(s,1000);
  assert(s.balance>money);
  assert.equal(s.events.filter(e=>e.kind==='completion').length,1);
  const t=rich();
  t.config={...t.config,goal:1e9};
  completeLaws(t);
  assert.equal(t.discovered.size,6);
  assert.equal(t.completion,null);
});
test('formula stages, exponent and modifier application',()=>{
  const s=rich();
  completeLaws(s);
  const d=derived(s);
  assert.equal(d.stage,5);
  assert.equal(d.k,.6);
  assert.equal(d.q,1.6);
  assert.equal(d.a,3.5);
  assert.equal(d.b,2.2);
  assert.equal(d.c,2);
  assert(Math.abs(d.rate-(3.5+2.2+.6*3.5*2.2)*2**1.6*1.35*1.25)<1e-9);
});
test('candidate policies recover and no traced purchase lowers production',()=>{
  for(const policy of ['A','B','C','D','E'] as const) {
    const run=simulate(configs.candidate,policy);
    assert(run.completion);
    for(const event of run.events.filter(e=>e.kind==='purchase')){
      const {before,after}=event.data as {before:number;after:number};
      assert(after>=before);
    }
  }
});
test('all variable price schedules agree with sequential buying after discounts',()=>{
  for(const id of ['a','b','c'] as const) {
    const a=rich(),b=rich();
    for(const s of [a,b]){
      completeLaws(s);
      assert(buy(s,preview(s,({a:'A04',b:'B03',c:'C04'} as const)[id])));
      s.balance=amount(500000.01);
    }
    const p=preview(a,id,'max');
    assert(buy(a,p));
    while(buy(b,preview(b,id))) {}
    assert.equal(a.levels[id],b.levels[id]);
    assert.equal(a.balance,b.balance);
    assert(a.balance>=0n);
  }
});
test('historical expiry can lower production and corrected effect does not',()=>{
  for(const config of [configs['A-historical'],configs.candidate]){
    const s=start(config);
    s.balance=s.run=s.lifetime=amount(800000);
    advance(s,5000);
    for(const [id,level] of [['a',10],['b',6],['c',7]] as const)
      while(s.levels[id]<level)assert(buy(s,preview(s,id)));
    assert(buy(s,preview(s,'P03')));
    const before=derived(s).rate;
    assert(buy(s,preview(s,'c')));
    assert.equal(derived(s).rate<before,config.historical);
  }
});
