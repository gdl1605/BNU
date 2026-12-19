import test from 'node:test';
import assert from 'node:assert/strict';
import {ROUTE,ROUTE_NODES,LANES,TIME_LIMIT,MODES,PARK,parkingReward,buildRoute,sampleRoute,createState,makeCourse,advance,changeLane,jump,slide,impact,createCar,stepCar,formatClock} from './core.mjs';
import { courseFor, distanceAt, newMatch, resolveGate, select, FINISH } from './duel.mjs';
const running=()=>Object.assign(createState(),{phase:'running'});
test('route follows named campus streets and has a continuous unit tangent',()=>{assert.ok(ROUTE.length>680&&ROUTE.length<800);assert.deepEqual(ROUTE.points[0],ROUTE_NODES[0]);assert.deepEqual(ROUTE.points.at(-1),ROUTE_NODES.at(-1));for(let d=0;d<ROUTE.length;d+=.5){const p=sampleRoute(d),q=sampleRoute(d+.1);assert.ok(Math.abs(Math.hypot(p.dx,p.dy)-1)<1e-7);assert.ok(Math.hypot(p.x-q.x,p.y-q.y)<.101);}assert.equal(sampleRoute(-5).x,ROUTE_NODES[0][0]);assert.equal(sampleRoute(10000).y,356);});
test('generation is deterministic, bounded, and includes each requested mechanic',()=>{const a=makeCourse(),b=makeCourse();assert.deepEqual(a,b);assert.ok(a.every(x=>x.d>=0&&x.d<ROUTE.length&&Math.abs(x.lane)<=1));assert.equal(new Set(a.map(x=>x.id)).size,a.length);for(const type of ['coin','crow','hurdle','bar','magnet','shield','coffee'])assert.ok(a.some(x=>x.type===type));assert.notDeepEqual(makeCourse(12),makeCourse(13));});
test('lane changes are bounded and movement uses elapsed time',()=>{const s=running();changeLane(s,-5);assert.equal(s.lane,-1);for(let i=0;i<60;i++)advance(s,1/60,[]);assert.ok(Math.abs(s.offset+LANES)<.001);assert.ok(s.distance>11&&s.distance<12);assert.ok(Math.abs(s.elapsed-1)<1e-8);});
test('jump lands and cannot be spammed in the air',()=>{const s=running();assert.equal(jump(s),true);advance(s,.05,[]);const vy=s.vy;assert.equal(jump(s),false);assert.equal(s.vy,vy);let high=0;for(let i=0;i<100;i++){advance(s,.016,[]);high=Math.max(high,s.height);}assert.ok(high>.9);assert.equal(s.height,0);assert.equal(s.vy,0);});
test('slide expires, and jumping cancels a slide',()=>{const s=running();slide(s);assert.ok(s.sliding>0);jump(s);assert.equal(s.sliding,0);for(let i=0;i<100;i++)advance(s,.016,[]);slide(s);for(let i=0;i<60;i++)advance(s,.016,[]);assert.equal(s.sliding,0);});
test('coins count once and respect lane position',()=>{const s=running();const a={id:1,d:.4,type:'coin',lane:0,height:1},b={id:2,d:.4,type:'coin',lane:1,height:1};for(let i=0;i<8;i++)advance(s,.016,[a,b]);assert.equal(s.coins,1);assert.ok(s.collected.has(1));assert.ok(!s.collected.has(2));});
test('collision, shield, and invulnerability protect lives correctly',()=>{const s=running();s.shield=1;assert.equal(impact(s,'crow'),'shield');assert.equal(s.lives,3);assert.equal(s.shield,0);assert.equal(impact(s,'crow'),false);s.invulnerable=0;impact(s,'crow');assert.equal(s.lives,2);assert.equal(s.combo,0);s.invulnerable=0;impact(s,'bar');s.invulnerable=0;impact(s,'hurdle');assert.equal(s.phase,'lost');});
test('hurdles and crow droppings require a jump, and bars require a slide',()=>{for(const type of ['hurdle','crow','bar']){const a=running(),b=running(),item={id:0,d:.3,type,lane:0};if(type==='bar')slide(b);else b.height=1;advance(a,.03,[item]);advance(b,.03,[item]);assert.equal(a.lives,2);assert.equal(b.lives,3);}});
test('magnet, shield, and coffee pickups activate only on contact',()=>{for(const [type,key] of [['magnet','magnet'],['shield','shield'],['coffee','boost']]){const s=running();advance(s,.03,[{id:2,d:.3,type,lane:0}]);assert.ok(s[key]>0);assert.ok(s.collected.has(2));}});
test('clock pauses outside running phase and reaches an explicit fail state',()=>{const s=running();s.phase='paused';advance(s,1,[]);assert.equal(s.elapsed,0);s.phase='running';s.elapsed=TIME_LIMIT-.01;const events=advance(s,.02,[]);assert.equal(s.phase,'lost');assert.equal(s.cause,'late');assert.ok(events.some(e=>e.type==='lost'));assert.equal(formatClock(0),'07:58:30');assert.equal(formatClock(90),'08:00:00');});
test('route completion ends the run with a win',()=>{const s=running();s.distance=ROUTE.length-.1;const events=advance(s,.02,[]);assert.equal(s.phase,'won');assert.ok(events.some(e=>e.type==='won'));});
test('car accelerates, reverses, steers left, and the handbrake slows it',()=>{const car=createCar();for(let i=0;i<12;i++)stepCar(car,{forward:true},.05);assert.ok(car.speed>0);const speed=car.speed;stepCar(car,{left:true},.05);assert.ok(car.yaw<0);stepCar(car,{brake:true},.05);assert.ok(car.speed<speed);const reverse=createCar();for(let i=0;i<20;i++)stepCar(reverse,{reverse:true},.05);assert.ok(reverse.speed<0);});
test('parking perimeter prevents escaping into buildings',()=>{const c=createCar();c.y=PARK.y+PARK.depth/2-2.01;c.speed=25;assert.ok(stepCar(c,{},.05));assert.ok(c.y<=PARK.y+PARK.depth/2-2);assert.ok(c.speed<0);});
test('restarts have independent collected sets and no shared simulation state',()=>{const a=running(),b=running();a.collected.add(1);a.coins=9;assert.equal(b.coins,0);assert.equal(b.collected.size,0);});
test('a full playable route can be completed using lane changes with no hidden invincibility',()=>{
 const s=running(),course=makeCourse();
 for(let frame=0;frame<12000&&s.phase==='running';frame++){
   const upcoming=course.filter(i=>!['coin','coffee','shield','magnet'].includes(i.type)&&i.d>s.distance-1&&i.d<s.distance+10);
   const safe=[-1,0,1].filter(l=>!upcoming.some(i=>i.lane===l));
   if(safe.length&&!safe.includes(s.lane))changeLane(s,safe[0]-s.lane);
   advance(s,1/60,course);
 }
 assert.equal(s.phase,'won');assert.ok(s.lives>0);assert.ok(s.elapsed<TIME_LIMIT);assert.ok(s.coins>0);
});

const rush=()=>Object.assign(createState('rush'),{phase:'running'});
test('rush clock, shield, single impact penalty and timeout',()=>{
  const s=rush();
  assert.equal(formatClock(0,MODES.rush.limit),'07:59:10');
  assert.equal(formatClock(50,MODES.rush.limit),'08:00:00');
  s.shield=1;impact(s,'crow');assert.equal(s.elapsed,0);
  s.invulnerable=0;impact(s,'bar');impact(s,'bar');
  assert.equal(s.elapsed,1.5);assert.equal(s.lives,2);
  s.elapsed=49.99;advance(s,.02,[]);assert.equal(s.phase,'lost');assert.equal(s.cause,'late');
  const easy=running();impact(easy,'bar');assert.equal(easy.elapsed,0);
});
test('no squeezing between adjacent gates; a whole row costs at most one heart',()=>{
  for(const offset of [-LANES/2,0,LANES/2]){
    const s=rush();s.offset=offset;
    const row=[-1,0,1].map(lane=>({id:lane,lane,type:'bar',d:.5}));
    advance(s,0,row);assert.equal(s.lives,2);assert.equal(s.elapsed,1.5);
  }
});
test('challenging course has consistent rows, clear bends and cannot be idled through',()=>{
  const course=makeCourse(83,'rush');
  const obstacles=course.filter(i=>i.full!==undefined);
  const rows=Map.groupBy(obstacles,i=>i.d);
  assert.ok([...rows.values()].filter(r=>r.length===2).length>=12);
  for(const [d,row] of rows){
    assert.ok([68,121,276,401,529,676].every(turn=>Math.abs(turn-d)>10));
    if(row.length===3)assert.equal(new Set(row.map(i=>i.type)).size,1);
    else assert.ok(course.some(i=>i.type==='coin'&&i.d===d&&!row.some(o=>o.lane===i.lane)));
  }
  const s=rush();while(s.phase==='running')advance(s,.05,course);
  assert.equal(s.phase,'lost');assert.equal(s.lives,0);
});
test('rush is winnable without a shield or coffee at 20, 30 and 60 fps, and with boosts',()=>{
  for(const fps of [20,30,60])for(const boosts of [false,true]){
    const course=makeCourse(83,'rush').filter(i=>i.type!=='shield'&&(boosts||i.type!=='coffee'));
    const rows=Map.groupBy(course.filter(i=>i.full!==undefined),i=>i.d);
    const s=rush();let dodges=0;
    while(s.phase==='running'){
      const row=[...rows.values()].find(r=>!s.resolved.has(r[0].id));
      if(row&&row[0].d-s.distance<12){
        const safe=[-1,0,1].filter(l=>!row.some(i=>i.lane===l));
        if(safe.length&&!safe.includes(s.lane))changeLane(s,Math.sign(safe[0]-s.lane));
        if(!safe.length&&row[0].d-s.distance<s.speed*.37){
          if(row[0].type==='bar')slide(s);else jump(s);
        }
      }else if(boosts){
        const coffee=course.find(i=>i.type==='coffee'&&i.d>s.distance&&i.d-s.distance<10);
        if(coffee)changeLane(s,Math.sign(coffee.lane-s.lane));
      }
      for(const e of advance(s,1/fps,course))if(e.type==='dodge')dodges++;
    }
    assert.equal(s.phase,'won');assert.equal(s.lives,3);assert.ok(s.elapsed<50);
    assert.ok(dodges>=8);assert.ok(s.coins>50);
    if(boosts)assert.ok(course.some(i=>i.type==='coffee'&&s.collected.has(i.id)));
  }
});
test('only rush pays double for parking within 40 seconds',()=>{
  assert.equal(parkingReward(40,'rush'),50);assert.equal(parkingReward(40.01,'rush'),25);
  assert.equal(parkingReward(20,'normal'),25);
});


test('PK: each gate is reachable from the previous lane, including the sealed section', () => {
  const rows = courseFor(501);
  assert.equal(rows.length, 18);
  for (const r of rows) {
    assert.equal(distanceAt(rows, r.time), r.d);
    for (let from = 0; from < 3; from++) {
      assert.ok(r.lanes.some((l, i) => Math.abs(i - from) <= 1 && l.action !== 'blocked'));
    }
  }
  assert.equal(distanceAt(rows, rows.at(-1).time + FINISH), ROUTE.length);
  const match = newMatch(501);
  const p = match.players[0];
  select(match, 0, 'left');
  resolveGate(match, rows[0]);
  select(match, 0, 'right');
  select(match, 0, 'right');
  assert.equal(p.lane, 1);
});

test('PK: contested lane, split rewards, collision and recovery score independently', () => {
  const match = newMatch(19);
  const [a,b] = match.players;
  const gate = {lanes:[{action:'slide',value:3},{action:'jump',value:5},{action:'blocked',value:0}]};
  select(match,0, 'jump'); select(match,1, 'jump');
  resolveGate(match,gate);
  assert.deepEqual([a.score,b.score], [7,5]);
  select(match,0,'left'); select(match,0,'slide'); select(match,1,'jump');
  resolveGate(match,gate);
  assert.deepEqual([a.score,b.score], [13,13]);
  select(match,0,'slide'); select(match,1,'right'); select(match,1,'jump');
  resolveGate(match,gate);
  assert.deepEqual([a.score,b.score,b.combo,b.misses], [20,13,0,1]);
  select(match,1,'left'); select(match,1,'jump');
  resolveGate(match,gate);
  assert.deepEqual([a.score,b.score,a.misses], [20,20,1]);
});
