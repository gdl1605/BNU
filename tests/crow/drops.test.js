import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 as V } from 'three'
import { advance, launch, predict, score } from '../../viewer/crow/drops.js'
import { bird } from '../../viewer/crow/flight.js'
const world = {
  hit(p, d, len) {
    return p.y + d.y * len <= 0 ? { point: p.clone().addScaledVector(d, -p.y / d.y), dist: -p.y / d.y } : null
  },
}
test('ballistic lead and forecast against moving umbrella', () => {
  const b = bird()
  b.v.set(3, 0, 0)
  const h = predict(b, world, [])
  assert.ok(h.point.x > -1 && h.point.y === 0)
  const a = { height: 1.65, p: new V(-1.8, 0, 8.16), v: new V(0.7, 0, 0), shield: true, mode: 'walk' }
  assert.equal(predict(b, world, [a]).kind, 'umbrella')
  const s = launch(b)
  let actual
  for (let i = 0; i < 200 && !actual; i++) {
    actual = advance(s, 1 / 90, world, [a])
    a.p.addScaledVector(a.v, 1 / 90)
  }
  assert.equal(actual.kind, 'umbrella')
  assert.ok(actual.point.y > a.height + 0.09 && actual.point.y <= a.height + 0.3461)
})
test('score values and combo expiry', () => {
  const s = { points: 0 }
  for (const k of ['walk', 'ride', 'eat', 'special', 'umbrella']) score(s, k)
  assert.deepEqual([s.points, s.combo], [270, 5])
  s.remaining = -1
  score(s, 'walk')
  assert.equal(s.combo, 1)
})
