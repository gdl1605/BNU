import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTE, ROUTE_NODES, sampleRoute } from './core.mjs';
import { courseFor, distanceAt, newMatch, resolveGate, select, FINISH, advanceRace, raceTime, COUNTDOWN } from './duel.mjs';

test('route follows named campus streets and has a continuous unit tangent',()=>{assert.ok(ROUTE.length>680&&ROUTE.length<800);assert.deepEqual(ROUTE.points[0],ROUTE_NODES[0]);assert.deepEqual(ROUTE.points.at(-1),ROUTE_NODES.at(-1));for(let d=0;d<ROUTE.length;d+=.5){const p=sampleRoute(d),q=sampleRoute(d+.1);assert.ok(Math.abs(Math.hypot(p.dx,p.dy)-1)<1e-7);assert.ok(Math.hypot(p.x-q.x,p.y-q.y)<.101);}assert.equal(sampleRoute(-5).x,ROUTE_NODES[0][0]);assert.equal(sampleRoute(10000).y,356);});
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

test('PK: same 3s countdown, accelerated gate deadlines and finish on both lanes', () => {
  for (const [speed,first,finish] of [[1,5,74],[1.5,10/3,148/3],[2,2.5,37]]) {
    const match = newMatch(21);
    const rows = courseFor(match.seed);
    assert.equal(raceTime(-COUNTDOWN,speed), -3);
    advanceRace(match, rows, raceTime(first-.01,speed));
    assert.equal(match.gate,0);
    advanceRace(match, rows, raceTime(first,speed));
    assert.equal(match.gate,1);
    advanceRace(match, rows, raceTime(finish,speed));
    assert.deepEqual(match.players.map(p=>p.misses),[18,18]);
    assert.equal(distanceAt(rows,raceTime(finish,speed)),ROUTE.length);
    assert.ok(distanceAt(rows,raceTime(finish-.1,speed)) < ROUTE.length);
  }
});
