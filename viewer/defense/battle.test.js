import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, place, upgrade, remove, tick, ring, total } from './battle.js';

test('部署位、费用与战前撤回', () => {
  const s = fresh();
  assert.equal(place(s, 0, 1), false);
  assert.equal(place(s, 4, 0), false);
  assert.ok(place(s, 0, 0));
  assert.equal(place(s, 0, 0), false);
  assert.equal(s.points, 14);
  assert.ok(upgrade(s, s.units[0]));
  assert.equal(upgrade(s, s.units[0]), false);
  remove(s, s.units[0]);
  assert.equal(s.points, 22);
  assert.equal(s.units.length, 0);
});
test('东路设障、下课让行、共鸣定身与四波胜利', () => {
  const s = fresh();
  s.mode = 'run';
  s.gate = true;
  const plan = [0, 1, 4, 5];
  let diverted = false,
    students = false,
    frozen = false;
  for (let i = 0; i < 45 * 160 && s.mode === 'run'; i++) {
    const idx = plan[0];
    if (idx !== undefined && place(s, idx, idx < 4 ? 0 : 1)) plan.shift();
    if (!plan.length) for (const u of s.units) if (u.type === 1) upgrade(s, u);
    if (s.time > 92 && !frozen && ring(s)) {
      const boss = s.mobs.find((m) => m.boss);
      const pos = [boss.x, boss.y];
      tick(s, 1 / 45);
      assert.deepEqual([boss.x, boss.y], pos);
      assert.equal(s.charge, 0);
      frozen = true;
    }
    tick(s, 1 / 45);
    if (s.mobs.some((m) => m.leg === 1 && m.x < 31)) diverted = true;
    if (s.students) {
      students = true;
      assert.equal(s.gate, false);
    }
  }
  assert.ok(diverted && students && frozen);
  assert.equal(s.mode, 'won');
  assert.equal(s.kills, total);
  assert.equal(s.life, 5);
});
test('无防守时失败，结束后不继续刷怪', () => {
  const s = fresh();
  s.mode = 'run';
  for (let i = 0; i < 5000; i++) tick(s, 1 / 45);
  assert.equal(s.mode, 'lost');
  assert.equal(s.life, 0);
  assert.ok(s.time < 35);
});
