import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const source=readFileSync(new URL('../viewer/crow-dash/late.js',import.meta.url),'utf8').replace('return { step, draw, info };','return { step, draw, info, itinerary, position:()=>pos, event:()=>itinerary[index] };')
const { createLate }=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
function play(seed,hz,settings={}) {
 const {bike=true,food=false,clock=true,idle=false}=settings;
 const game=createLate(seed);
 let jumpCount=0,alt=0,velocity=0,duck=false,secondAt=-1,jumpEvent;
 let time=0, seen=new Set(), prev, elapsedStopped=0, brakeMetres=0;
 const events=[];
 const dt=1/hz;
 function jump() {
   if(jumpCount>=2)return;
   jumpCount++;
   if(jumpCount===1){alt=4;velocity=430}
   else{alt+=4;velocity=Math.max(415,Math.sqrt(2400*Math.max(0,130-alt)))}
 }
 for(let i=0;i<200*hz&&!game.info().finished;i++){
   const st=game.info(),event=game.event();
   duck=false;
   if(st.eating>0 && prev?.eating>0){
     elapsedStopped+=dt;
     brakeMetres+=game.position()-prev.position;
   }
   if(event&&!idle&&st.eating<=0){
     const d=event.at-game.position();
     const v=Math.max(st.speed,15.8), lead=d/v;
     if(['crowd','crossing'].includes(event.kind)||event.kind==='clock'&&clock) {
       if(!event.foul&&!event.taken&&lead<(event.kind==='clock'?.58:.33)&&d>0&&!jumpCount&&jumpEvent!==event){
          jump();jumpEvent=event;
          if(event.kind==='clock')secondAt=time+.27;
       }
       if(secondAt>=0&&time>=secondAt&&jumpCount===1){jump();secondAt=-1}
     }else if(event.kind==='bar'||(event.kind==='borrow'&&bike)||(event.kind==='breakfast'&&food)){
       if(d<Math.max(4,v*.33)&&d>-4)duck=true;
     }
   }
   if(alt>0||velocity>0){
     alt+=velocity*dt-600*dt*dt;velocity-=1200*dt;
     if(alt<=0){alt=0;velocity=0;jumpCount=0;secondAt=-1}
   }
   prev={...st,position:game.position()};
   const evs=game.step(dt,{alt,duck,jumps:jumpCount,velocity})
   events.push(...evs);
   if(game.info().hits!==prev.hits)seen.add(event?.kind);
   time+=dt;
 }
 return { ...game.info(), events:events.filter(e=>e.type!=='sound').map(e=>e.id??e.reason), elapsedStopped, brakeMetres, hitKinds:[...seen] };
}
let rows=[];
for(const hz of [30,60,120])for(let i=0;i<40;i++){
 let result=play(i,hz);
 assert.ok(result.arrived,JSON.stringify(result));
 assert.equal(result.hits,0,JSON.stringify([i,hz,result]));
 assert.equal(result.bikes,4,JSON.stringify([i,hz,result]));
 assert.equal(result.tokens,8,JSON.stringify([i,hz,result]));
 assert.equal(result.metres,1560);
 let alternate=play(i,hz,{food:true});
 assert.ok(alternate.arrived,JSON.stringify(alternate));
 assert.equal(alternate.hits,0,JSON.stringify([i,hz,alternate]));
 assert.equal(alternate.breakfast,2);
 assert(alternate.elapsedStopped>9.7&&alternate.elapsedStopped<10.1);
 assert(alternate.brakeMetres<0.01);
 assert(alternate.remaining<result.remaining-6);
 let noBike=play(i,hz,{bike:false});
 assert(noBike.arrived&&noBike.bikes===0);
 assert(result.elapsed<noBike.elapsed-7);
 if(i===0)rows.push([hz,result,alternate,noBike]);
}
for(let i=0;i<30;i++){
 const idle=play(i,60,{idle:true});
 assert(idle.finished&&!idle.arrived,JSON.stringify(idle));
}
console.log(JSON.stringify(rows,null,2));
console.log('390 deterministic successful/failed route simulations passed');
