import * as T from 'three'
import { mesh, group, oval, stroke } from './model.js'
import { facing } from './flight.js'
import { rules } from './rules.js'
import { batchRigid } from './graphics/rigid.js'

const V = T.Vector3
export const types = {
  bun: { name: '包子', mass: 0.1, radius: 0.093, restore: 2 },
  bread: { name: '面包', mass: 0.16, radius: 0.1, restore: 3 },
  card: { name: '校园卡', mass: 0.013, radius: 0.082, base: 0.008, owned: true },
  paper: { name: '期末试卷', mass: 0.008, radius: 0.16, base: 0.01, drag: 0.27, owned: true },
  twig: { name: '树枝', mass: 0.12, radius: 0.135, base: 0.03 },
  can: { name: '易拉罐', mass: 0.06, radius: 0.078, elasticity: 0.52 },
  ball: { name: '篮球', mass: 0.63, radius: 0.138, elasticity: 0.76 },
  umbrella: { name: '雨伞', mass: 0.52, radius: 0.48, drag: 1.2, base: 0.61 },
  cycle: { name: '自行车', mass: 13, radius: 0.47, base: 0, fixed: true },
  takeaway: { name: '外卖袋', mass: 0.32, radius: 0.14, base: 0.14, restore: 2, drag: 0.31 },
  notebook: { name: '课堂笔记', mass: 0.18, radius: 0.116, base: 0.016, drag: 0.11 },
}
export function box(parent, c, x, y, z, w, h, l) {
  return mesh(parent, new T.BoxGeometry(w, h, l), c, x, y, z)
}
export function parasol(parent, color = 0xe55a31) {
  const o = group(parent)
  const top = mesh(
    o,
    new T.SphereGeometry(0.64, 10, 6, 0, Math.PI * 2, 0, 1.38),
    new T.MeshStandardMaterial({ color, side: T.DoubleSide, roughness: 0.53 }),
  )
  top.scale.y = 0.4
  o.canopy = top
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI * 0.2
    stroke(
      o,
      0xffd5a2,
      [
        [0, 0.258, 0],
        [0.41 * Math.cos(a), 0.2, 0.41 * Math.sin(a)],
        [0.63 * Math.cos(a), 0.051, 0.63 * Math.sin(a)],
      ],
      0.005,
    )
  }
  stroke(
    o,
    0x352e32,
    [
      [0, 0.29, 0],
      [0, -0.51, 0],
      [0, -0.58, 0.05],
      [0, -0.51, 0.086],
    ],
    0.014,
  )
  return batchRigid(o)
}
export function bicycle(parent, world, style = '01 hire') {
  const prototype = world.parts.find((p) => p.name.includes('row_b • ' + style))
  const bike = mesh(parent, prototype.g, world.mat)
  bike.rotation.x = -Math.PI / 2
  return bike
}
function prop(scene, id, world, style) {
  const o = group(scene)
  switch (id) {
    case 'takeaway':
    case 'notebook':
      mesh(o, world.templates.get(id), world.mat)
      break
    case 'bun':
      oval(o, 0xffdfa3, 0, -0.017, 0, 0.106, 0.073, 0.106)
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5
        oval(o, 0xffebc5, 0.04 * Math.sin(a), 0.021, 0.04 * Math.cos(a), 0.033, 0.047, 0.045).rotation.y = a
      }
      break
    case 'bread':
      oval(o, 0xc97930, 0, 0, 0, 0.18, 0.091, 0.099)
      for (let i = -1; i <= 1; i++)
        oval(o, 0xffc771, i * 0.062, 0.079, 0, 0.011, 0.009, 0.052).rotation.y = 0.42
      break
    case 'paper':
    case 'card': {
      const paper = id === 'paper',
        s = paper ? 1 : 0.56
      box(o, paper ? 0xfff9ea : 0x2285be, 0, 0, 0, 0.32, 0.009, 0.203)
      box(o, paper ? 0x344552 : 0xfffaf2, -0.042, 0.006, -0.065, 0.18, 0.005, 0.016)
      if (!paper) box(o, 0xffe4b3, 0.094, 0.006, 0.009, 0.081, 0.005, 0.098)
      for (let j = 0; j < 6; j++)
        box(o, paper ? 0x666766 : 0xb0e9ff, -0.055, 0.006, j * 0.017 - 0.03, 0.148, 0.003, 0.005)
      o.scale.setScalar(s)
      break
    }
    case 'ball':
      oval(o, 0xd8641b, 0, 0, 0, 0.138, 0.138, 0.138)
      for (const [x, y] of [
        [Math.PI / 2, 0],
        [0, 0],
        [0, Math.PI / 2],
      ])
        mesh(o, new T.TorusGeometry(0.138, 0.003, 5, 44), 0x241a19).rotation.set(x, y, 0)
      break
    case 'twig':
      stroke(
        o,
        0x65402c,
        [
          [-0.27, 0, -0.03],
          [-0.08, 0.02, 0],
          [0.05, 0, 0],
          [0.27, 0, 0.072],
        ],
        0.016,
      )
      stroke(
        o,
        0x61432d,
        [
          [0.05, 0, 0],
          [0.15, 0.018, -0.048],
          [0.18, 0.008, -0.12],
        ],
        0.009,
      )
      break
    case 'can':
      mesh(o, new T.CylinderGeometry(0.052, 0.052, 0.156, 20), 0xb62719)
      for (const y of [-0.075, 0.075, 0.031])
        mesh(o, new T.CylinderGeometry(0.053, 0.053, 0.01, 20), 0xe6ebed, 0, y, 0)
      oval(o, 0xffc858, 0, -0.012, 0.051, 0.03, 0.03, 0.004)
      break
    case 'umbrella':
      parasol(o, 0x3b83a8)
      break
    case 'cycle':
      bicycle(o, world, style)
      break
  }
  return batchRigid(o)
}

export function inventory(game) {
  const { scene, b, world, model } = game
  const items = []
  const point = new V(),
    scale = new V(),
    rotation = new T.Quaternion(),
    tilt = new T.Euler()
  // The bag follows the beak by the front handle. Let it tip forward while
  // resting on a seat or the paving, and hang freely in flight. The bird's
  // animated neck continues to move independently of the rigid item.
  function align() {
    const item = b.held
    if (item?.id !== 'takeaway' && item?.id !== 'notebook') return
    const grip = model.grip,
      obj = item.o
    grip.updateWorldMatrix(true, false)
    grip.matrixWorld.decompose(point, rotation, scale)
    const bag = item.id === 'takeaway'
    let height = point.y - b.p.y
    if (b.air) {
      const below = world.floor(b.p, 0.018, 0.41)
      height = below ? point.y - below.point.y : 1
    }
    // Support function of the paper bag around the handle. The lower fold
    // is 33.6 cm below it and the widest corner projects 5 cm forward.
    const pitch = bag
      ? Math.min(1.57, 0.148 + Math.acos(T.MathUtils.clamp((height - 0.009) / 0.341, 0, 1)))
      : 0
    tilt.set(height > 0.36 && bag ? Math.sin((game.t || 0) * 4) * 0.047 : pitch, b.yaw, 0, 'YXZ')
    obj.quaternion.setFromEuler(tilt).premultiply(rotation.invert())
    obj.scale.set(1 / scale.x, 1 / scale.y, 1 / scale.z)
    obj.position.set(0, bag ? -0.2 : -0.015, bag ? -0.027 : -0.086)
    obj.position.multiply(obj.scale).applyQuaternion(obj.quaternion)
  }
  let candidate = null
  function spawn(id, x, z, owner, style) {
    const cfg = types[id],
      o = prop(scene, id, world, style)
    const p = o.position
    p.set(x, 0, z)
    const item = {
      ...cfg,
      id,
      o,
      p,
      owner,
      v: new V(),
      base: cfg.base ?? cfg.radius,
      asleep: true,
      spin: new V(),
      timer: 0,
    }
    p.y = (world.floor(p, 0.65, 2)?.point.y ?? 0.01) + item.base
    item.home = p.clone()
    items.push(item)
    return item
  }
  function scan() {
    candidate = null
    let nearest = rules.reach
    if (!b.held)
      for (const i of items) {
        if (i.timer || i.fixed) continue
        const d = i.p.distanceTo(b.p)
        if (d < nearest) {
          const start = b.p.clone()
          start.y += 0.18
          const path = i.p.clone().sub(start)
          if (world.hit(start, path.clone().normalize(), path.length() - 0.06)) continue
          nearest = d
          candidate = i
        }
      }
    return candidate
  }
  function use() {
    if (b.held) {
      const i = b.held
      scene.attach(i.o)
      if (i.id === 'takeaway' || i.id === 'notebook') i.o.scale.setScalar(1)
      i.v.copy(b.v).addScaledVector(facing(b.yaw), 1.55)
      i.v.y += 0.37
      i.asleep = false
      i.spin.set(0.5, 1, 1).multiplyScalar(3 / (1 + i.mass))
      b.held = null
      game.sound('throw')
    } else if (scan()) {
      const i = candidate
      b.held = i
      model.grip.add(i.o)
      if (i.id === 'takeaway') i.p.set(0, -0.198, -0.026)
      else if (i.id === 'notebook') i.p.set(0, -0.018, -0.086)
      else i.p.set(0, -i.radius * 0.55, -i.radius * 0.68)
      i.o.rotation.set(0, 0, i.id === 'umbrella' ? 1.4 : 0)
      if (i.owned) {
        i.owner?.chase(i)
        game.achieve?.('thief')
        game.chaos?.add(14)
      }
      game.sound('take')
      b.peck = 0.5
      candidate = null
    } else if (!b.air) {
      b.peck = 1
      game.sound('thud')
    }
  }
  function eat() {
    const item = b.held
    if (!item?.restore) return
    if (b.ammo >= rules.capacity) {
      game.notify('储备已满')
      return
    }
    b.held = null
    b.peck = 1
    item.o.removeFromParent()
    item.timer = rules.respawn
    const amount = Math.min(item.restore, rules.capacity - b.ammo)
    b.ammo += amount
    game.notify(item.name + '　储备 +' + amount)
    game.sound('eat')
    game.achieve?.('snack')
  }
  function push(i, v, scale = 1) {
    if (i.fixed) {
      if (i.fall == null) {
        i.fall = 0
        i.sign = v.x < 0 ? -1 : 1
        game.sound('clank')
      }
      return
    }
    i.asleep = false
    i.v.addScaledVector(v, scale)
    i.v.y = Math.max(0.5, i.v.y)
    i.spin.z += v.x * 3
  }
  function reset(i) {
    scene.add(i.o)
    i.o.scale.setScalar(1)
    i.p.copy(i.home)
    i.o.rotation.set(0, 0, 0)
    i.v.set(0, 0, 0)
    i.spin.set(0, 0, 0)
    i.asleep = true
    i.timer = 0
  }
  function tick(dt) {
    scan()
    for (const i of items) {
      if (i !== b.held) i.o.visible = i.p.distanceToSquared(b.p) < (i.fixed ? 46 : 29) ** 2
      if (i === b.held) continue
      if (i.timer) {
        i.timer -= dt
        if (i.timer <= 0) reset(i)
        continue
      }
      if (i.fixed) {
        if (i.fall != null && i.fall < 1) {
          i.fall = Math.min(1, i.fall + dt * 2.6)
          i.o.rotation.z = -i.sign * 1.43 * i.fall ** 2
          if (i.fall === 1)
            for (const j of items) {
              if (!j.timer && j !== i && j !== b.held && j.p.distanceTo(i.p) < 1.35)
                push(j, new V(3 * i.sign, 1.5, Math.random() * 2 - 1))
            }
        }
        continue
      }
      if (i.asleep) continue
      const { p, v, spin } = i
      v.y -= rules.gravity * dt
      v.multiplyScalar(1 - dt * (i.drag || 0.02))
      const delta = v.clone().multiplyScalar(dt)
      if (delta.y > 0 && world.hit(p, new V(0, 1, 0), delta.y + i.radius)) {
        v.y *= -0.32
        delta.y = 0
      }
      const horizontal = new V(delta.x, 0, delta.z),
        d = horizontal.length()
      if (d > 0.0001) {
        const h = world.hit(p, horizontal.normalize(), d + i.radius)
        if (h && Math.abs(h.normal.y) < 0.77) {
          v.reflect(h.normal).multiplyScalar(0.49)
          delta.x = delta.z = 0
        }
      }
      p.x += delta.x
      p.z += delta.z
      const floor = world.floor(p, 0.06, Math.abs(delta.y) + i.base + 0.07)
      p.y += delta.y
      i.o.rotateX(dt * spin.x)
      i.o.rotateY(dt * spin.y)
      i.o.rotateZ(dt * spin.z)
      if (floor && p.y <= floor.point.y + i.base && v.y < 0) {
        p.y = floor.point.y + i.base + 0.001
        if (v.y < -1.8) game.sound(i.id === 'can' ? 'clank' : 'thud')
        v.y *= -1 * (i.elasticity ?? 0.23)
        v.x *= 0.75
        v.z *= 0.75
        spin.multiplyScalar(0.67)
        if (v.lengthSq() < 0.06) {
          v.set(0, 0, 0)
          i.asleep = true
          if (i.id !== 'ball') i.o.rotation.set(0, i.o.rotation.y, 0)
        }
      }
      if (p.y < -3 || p.distanceTo(b.p) > 55) reset(i)
      if (v.lengthSq() > 5)
        for (const a of game.actors || []) {
          const y = p.y - a.p.y
          if (
            !a.root.visible ||
            y < 0 ||
            y > a.height + i.radius ||
            Math.hypot(a.p.x - p.x, a.p.z - p.z) > 0.27 + i.radius
          )
            continue
          if (a.state === 'idle') a.react(a.mode)
          v.multiplyScalar(-0.33)
          v.y = Math.abs(v.y) + 0.32
          break
        }
      for (const j of items) {
        if (j === i || j === b.held || j.timer || v.lengthSq() < 0.35) continue
        const diff = j.p.clone().sub(p),
          distance = diff.length()
        if (distance > i.radius + j.radius) continue
        diff.normalize()
        const speed = diff.dot(v.clone().sub(j.v))
        if (speed <= 0) continue
        const impulse = (1.38 * speed) / (1 / i.mass + 1 / j.mass)
        push(j, diff, impulse / j.mass)
        v.addScaledVector(diff, -impulse / i.mass)
      }
    }
  }
  return {
    align,
    spawn,
    items,
    use,
    eat,
    tick,
    scan,
    push,
    get candidate() {
      return candidate
    },
  }
}
