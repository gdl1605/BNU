import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTE, ROUTE_NODES, sampleRoute, paceAt } from './core.mjs';
import { newMatch, advanceRace, raceTime, control, finished, winner, snapshotRace, restoreRace } from './duel.mjs';

test('route follows named campus streets and has a continuous unit tangent',()=>{assert.ok(ROUTE.length>680&&ROUTE.length<800);assert.deepEqual(ROUTE.points[0],ROUTE_NODES[0]);assert.deepEqual(ROUTE.points.at(-1),ROUTE_NODES.at(-1));for(let d=0;d<ROUTE.length;d+=.5){const p=sampleRoute(d),q=sampleRoute(d+.1);assert.ok(Math.abs(Math.hypot(p.dx,p.dy)-1)<1e-7);assert.ok(Math.hypot(p.x-q.x,p.y-q.y)<.101);}assert.equal(sampleRoute(-5).x,ROUTE_NODES[0][0]);assert.equal(sampleRoute(10000).y,356);});

test('coin run: first collision stops only that runner and coins alone decide',()=>{
  const m=newMatch();
  advanceRace(m,2);
  control(m.players[1],'left');
  advanceRace(m,3);
  const [a,b]=m.players;
  assert.equal(a.phase,'lost');
  assert.equal(a.coins,5);
  assert.equal(b.phase,'running');
  assert.equal(b.coins,10);
  assert.equal(finished(m),false);
  const distance=a.distance;
  advanceRace(m,5);
  assert.equal(a.distance,distance);
  assert.equal(finished(m),true);
  assert.equal(winner(m.players),1);
  assert.equal(winner([a,{...b,coins:a.coins}]),0);
});

test('jump is immediate, expires before a distant hurdle, and clears it if timed',()=>{
  const m=newMatch();
  control(m.players[0],'jump');
  advanceRace(m,.2);
  assert.ok(m.players[0].height>0);
  advanceRace(m,2.2);
  control(m.players[1],'jump');
  const peer=restoreRace(JSON.parse(JSON.stringify(snapshotRace(m))));
  for (const run of [m,peer]){
    advanceRace(run,3);
    assert.deepEqual(run.players.map(p=>p.phase),['lost','running']);
    control(run.players[1],'slide');
    advanceRace(run,3.1);
    assert.ok(run.players[1].sliding>0);
  }
});

test('speed starts at 13.2 m/s and doubles continuously every 30 real seconds',()=>{
  for(const t of [0,7,15,30])assert.equal(paceAt(t+30),2*paceAt(t));
  assert.equal(paceAt(0),13.2);
  for(const speed of [1,1.5,2]){
    const m=newMatch(speed);
    advanceRace(m,raceTime(1,speed));
    assert.ok(Math.abs(m.players[0].speed-paceAt(1))<1e-6);
  }
});
