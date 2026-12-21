import { strict as assert } from 'node:assert';
import { createBonus } from '../viewer/crow-dash/bonus.js';
function itinerary(seed){
 let s=(seed|0)^1932;
 const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);
 const events=[];
 const list=[
 ['foreign','bar','case','crowd','bar','case'],
 ['crowd','nameplate','case','bar','crowd','bar'],
 ['bar','sign','sign','sign','crowd','case'],
 ['case','bar','rabbit','crowd','case','bar'],
 ['bike','bar','crowd','bike','bar','crowd']
 ];
 for(let i=0;i<5;i++){
 const a=list[i];
 if(i!==2&&rand()<.5)a.reverse();
 let n=0;
 const plan=['seal',a[0],a[1],a[2],a[3],'seal',a[4],a[5],'seal'];
 for(let j=0;j<9;j++){
  const k=plan[j], t=18*i+2.2+j*1.7+(rand()-.5)*.16;
  const type=k==='seal'?(n++%2?'duck':'double'):k==='bar'||k==='nameplate'?'duck':'jump';
  events.push({k,t,type});
 }
 }
 return events;
}
function run(seed,hz,perfect){
 const c=createBonus('history',seed);
 const course=itinerary(seed);
 const seen=new Set();
 const phases=new Set();
 const venues=new Set();
 let alt=0,vel=0,duck=false,jumps=0;
 const actions=course.flatMap(e=>e.type==='double'?[{t:e.t-.59,a:'jump'},{t:e.t-.245,a:'jump'}]:e.type==='jump'?[{t:e.t-.355,a:'jump'}]:[{t:e.t-.22,a:'down'},{t:e.t+.22,a:'up'}]).sort((a,b)=>a.t-b.t);
 let idx=0;
 for(let frame=0;frame<90*hz&&!c.info().finished;frame++){
  const t=(frame+1)/hz,dt=1/hz;
  if(perfect){
   while(idx<actions.length&&actions[idx].t<=t){
    const {a}=actions[idx++];
    if(a==='down')duck=true;
    else if(a==='up')duck=false;
    else if(jumps<2){
     jumps++;
     if(jumps===1){alt=4;vel=430;}
     else{alt+=4;vel=Math.max(415,Math.sqrt(2400*Math.max(0,130-alt)));}
     duck=false;
    }
   }
  }
  if(alt>0||vel>0){alt+=vel*dt-600*dt*dt;vel-=1200*dt;if(alt<=0){alt=0;vel=0;jumps=0;}}
  for(const e of c.step(dt,{alt,duck,jumps,velocity:vel})) if(e.type==='story') seen.add(e.id);
  phases.add(c.info().phase); if(c.info().phase==='1932')venues.add(c.info().phaseLabel);
 }
 const info=c.info();
 assert.equal(info.finished,true); assert.equal(info.elapsed,90);assert.equal(info.arrived,true);assert.equal(info.metres,900);
 assert.equal(phases.size,5);assert.equal(venues.size,3);
 if(perfect){
  assert.equal(info.hits,0,JSON.stringify({seed,hz,info}));
  assert.equal(info.tokens,15,JSON.stringify({seed,hz,info}));
  assert.equal(info.pairs,5);
  assert.deepEqual([...seen].sort((a,b)=>a-b),[18,19,20,29,30,31,32]);
 }else{
  assert.equal(info.tokens,0);assert.equal(info.pairs,0);assert.equal(info.hits,30);
  assert.deepEqual([...seen],[20]);
 }
}
for(let s=0;s<180;s++)for(const hz of [30,60,120])run(s,hz,true);
run(12,60,false);
console.log('540 perfect physics simulations (30/60/120Hz,180 seeds), 1 idle; verified 900m, 5 era labels, 3 venue changes, 15 seals, 5 pairs, 7 story IDs; idle collision bounds');
