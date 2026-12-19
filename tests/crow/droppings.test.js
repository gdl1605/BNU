import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { droppingModels } from '../../viewer/crow/graphics/droppings.js'
import { bombard, launch } from '../../viewer/crow/drops.js'
import { bird } from '../../viewer/crow/flight.js'
import { parasol } from '../../viewer/crow/props.js'

const V = T.Vector3
const up = new V(0, 1, 0)

function fixture() {
  const scene = new T.Scene()
  const fx = droppingModels(scene)
  const hit = (opts = {}) => {
    fx.impact({ point: new V(), normal: up, ...opts }, { o: fx.create(), v: new V(0, -9, 0) })
    return fx.marks.at(-1)
  }
  return { scene, fx, hit }
}

test('exported flight, bead and splash meshes have two intact pigments, real depth and no collapsed faces', () => {
  const { fx, hit } = fixture()
  const fall = fx.create()
  const forms = [fall, fall.children[0], hit(), hit()]
  assert.equal(new Set(forms.map((o) => o.geometry)).size, 4)
  for (const { geometry: g } of forms) {
    const { position: p, normal: n, color } = g.attributes
    const a = new V(),
      b = new V(),
      c = new V()
    const indices = g.index.array
    assert.ok(p.array.every(Number.isFinite))
    assert.ok(indices.every((i) => i < p.count))
    assert.ok(color.count === p.count && n.count === p.count)
    for (let i = 0; i < n.count; i++) assert.ok(Math.abs(a.fromBufferAttribute(n, i).length() - 1) < 0.0001)
    let light = 0,
      dark = 0
    for (let i = 0; i < indices.length; i += 3) {
      const [x, y, z] = indices.subarray(i, i + 3)
      const white = color.getX(x) > 0.5
      assert.equal(color.getX(y) > 0.5, white)
      assert.equal(color.getX(z) > 0.5, white)
      a.fromBufferAttribute(p, x)
      b.fromBufferAttribute(p, y)
      c.fromBufferAttribute(p, z)
      const area = b.sub(a).cross(c.sub(a)).length() * 0.5
      assert.ok(area > 1e-13, g.name + ' face ' + i / 3)
      if (white) light += area
      else dark += area
    }
    assert.ok(Math.min(light, dark) > 0.06 * (light + dark))
    g.computeBoundingBox()
    assert.ok(g.boundingBox.getSize(a).y > 0.01)
  }
})

test('the pose changes with velocity, while the projectile state and handedness stay intact', () => {
  const { fx } = fixture(),
    o = fx.create()
  const v = new V(9, -12, -3),
    p = new V(3, 2, 1)
  fx.pose({ o, v, p, age: 0.23 })
  assert.ok(o.children[0].visible)
  assert.ok(o.position.equals(p) && p.equals(new V(3, 2, 1)) && v.equals(new V(9, -12, -3)))
  assert.ok(o.scale.y > 1 && Math.abs(o.scale.x * o.scale.z * o.scale.y - 1) < 0.000001)
  assert.ok(up.clone().applyQuaternion(o.quaternion).dot(v) < 0)
  fx.pose({ o, v, p, age: 1 })
  assert.ok(!o.children[0].visible)
})

test('relief expands along a hit plane, spray is instanced, and old meshes stay bounded', () => {
  const { scene, fx, hit } = fixture()
  const n = new V(0.37, 0.63, -0.42).normalize(),
    first = hit({ normal: n })
  const size = first.scale.x
  assert.ok(up.clone().applyQuaternion(first.quaternion).distanceTo(n) < 0.0001)
  for (let i = 0; i < 7; i++) fx.tick(1 / 90)
  const burst = scene.children.find((o) => o.isInstancedMesh)
  assert.equal(burst.count, 17)
  assert.ok(first.scale.x > size * 3)
  for (let i = 0; i < 43; i++) fx.tick(1 / 90)
  assert.equal(burst.count, 0)
  assert.equal(burst.visible, false)
  for (let i = 0; i < 49; i++) hit()
  fx.tick(0.02)
  assert.ok(burst.count <= burst.instanceMatrix.count)
  assert.equal(first.parent, null)
  assert.equal(fx.marks.length, 45)
  assert.equal(new Set(fx.marks.map((m) => m.geometry)).size, 2)
  fx.clear()
  assert.equal(burst.count, 0)
})

test('a hit wraps onto a moving umbrella or a head joint and disposes only its own relief', () => {
  const { scene, fx, hit } = fixture()
  const root = new T.Group(),
    head = new T.Group()
  root.scale.setScalar(0.94)
  scene.add(root)
  root.add(head)
  head.position.y = 1.45
  const umbrella = parasol(root, 0x964832)
  umbrella.position.set(0.21, 1.8, 0.04)
  const crown = new T.Mesh(new T.SphereGeometry(0.109, 22, 12))
  head.add(crown)
  crown.position.set(0, 0.16, -0.018)
  const actor = { root, umbrella, crown, surfaces: [crown] }
  const a = hit({ kind: 'umbrella', actor, point: umbrella.localToWorld(new V(0.23, 0.245, 0.16)) })
  const b = hit({ actor, kind: 'walk', point: head.localToWorld(new V(0, 0.27, -0.01)) })
  assert.equal(a.parent, umbrella)
  assert.equal(b.parent, head)
  for (const m of [a, b]) {
    assert.ok(m.userData.conformed)
    const g = m.geometry
    assert.ok(g.index.count > 6000 && g.attributes.position.array.every(Number.isFinite))
    g.computeBoundingBox()
    assert.ok(g.boundingBox.getSize(new V()).y > 0.024)
  }
  const initial = b.getWorldPosition(new V())
  head.rotation.x = 0.65
  assert.ok(b.getWorldPosition(new V()).distanceTo(initial) > 0.1)
  const side = hit({
    kind: 'ride',
    actor,
    point: crown.localToWorld(new V(0.11, 0, 0)),
    normal: new V(1, 0, 0),
  })
  assert.equal(side.parent, crown)
  assert.ok(side.geometry.index.count > 0)
  let disposed = 0
  a.geometry.addEventListener('dispose', () => disposed++)
  for (let i = 0; i < 45; i++) hit()
  assert.equal(disposed, 1)
  assert.equal(a.parent, null)
  assert.equal(b.parent, null)
})

test('player and AI share the new model without changing launch, reload or match counts', () => {
  const b = bird(),
    scene = new T.Scene(),
    player = { shots: 0 },
    ai = { shots: 0 }
  const race = { player, active: true, count: 0 }
  const fx = bombard({ scene, b, world: { hit: () => null }, actors: [], race, sound() {} })
  const start = launch(b)
  assert.equal(fx.drop(), true)
  assert.equal(fx.drop(), undefined)
  assert.equal(fx.drop(bird(), ai), true)
  assert.deepEqual([b.ammo, player.shots, ai.shots], [4, 1, 1])
  assert.ok(fx.shots[0].p.equals(start.p) && fx.shots[0].v.equals(start.v))
  assert.equal(fx.shots[0].o.geometry, fx.shots[1].o.geometry)
  fx.clear()
  assert.equal(fx.shots.length, 0)
  race.count = 2
  assert.equal(fx.drop(), undefined)
  assert.equal(player.shots, 1)
})
