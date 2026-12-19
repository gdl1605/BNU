import * as T from 'three'
import { rules } from './rules.js'
import { facing } from './flight.js'
const V = T.Vector3,
  up = new V(0, 1, 0)
const labels = {
  walk: '头顶开花',
  talk: '话题终结者',
  ride: '骑行截击',
  eat: '加了一道菜',
  special: '移动靶心',
  umbrella: '伞面全中',
}
export function launch(b) {
  const p = b.p.clone().addScaledVector(facing(b.yaw), -0.164)
  p.y += 0.104
  const v = b.v.clone().multiplyScalar(rules.inherit)
  v.y -= 0.7
  return { p, v, age: 0 }
}
// Sweep the segment relative to moving targets. Future offsets are only used by the sight.
export function advance(shot, dt, world, actors, forecast = false) {
  const { v, p } = shot
  const displacement = v.clone().multiplyScalar(dt)
  displacement.y -= (rules.gravity * dt * dt) / 2
  const len = displacement.length()
  const hit = world.hit(p, displacement.clone().normalize(), len)
  let best = hit,
    first = hit ? hit.dist / len : 1.001
  for (const a of actors) {
    if (a.root?.visible === false) continue
    const rel = p.clone().sub(a.p)
    if (forecast) rel.addScaledVector(a.v, -shot.age)
    const delta = displacement.clone().addScaledVector(a.v, -dt)
    if (Math.hypot(rel.x, rel.z) > 3 + delta.length()) continue
    function contact(t, kind, normal = up) {
      if (t >= 0 && t <= 1 && t < first) {
        first = t
        best = { point: p.clone().addScaledVector(displacement, t), normal, actor: a, kind }
      }
    }
    if (a.shield && delta.y < 0) {
      const center = a.umbrella
        ? a.umbrella.position.clone().multiplyScalar(a.root.scale.y).applyQuaternion(a.root.quaternion)
        : new V(0, a.height + 0.09, 0)
      const radius = 0.64 * (a.root?.scale.y || 1)
      const local = rel.clone().sub(center),
        line = delta.clone()
      local.y /= 0.4
      line.y /= 0.4
      const d = line.lengthSq(),
        k = local.dot(line),
        disc = k * k - d * (local.lengthSq() - radius * radius)
      if (disc >= 0) {
        const t = (-k - Math.sqrt(disc)) / d
        if (local.y + t * line.y >= 0) contact(t, 'umbrella')
      }
    }
    const radius = a.mode === 'ride' ? 0.43 : a.mode === 'special' ? 0.51 : 0.325
    if (delta.y < 0) {
      const t = (a.height - rel.y) / delta.y
      if (Math.hypot(rel.x + delta.x * t, rel.z + delta.z * t) < radius) contact(t, a.mode)
    }
    const A = delta.x ** 2 + delta.z ** 2,
      B = rel.x * delta.x + rel.z * delta.z,
      C = rel.x ** 2 + rel.z ** 2 - radius ** 2
    const disc = B * B - A * C
    if (A && disc >= 0) {
      const t = (-B - Math.sqrt(disc)) / A,
        y = rel.y + delta.y * t
      if (y > 0 && y <= a.height)
        contact(t, a.mode, new V(rel.x + t * delta.x, 0, rel.z + t * delta.z).normalize())
    }
  }
  p.addScaledVector(displacement, Math.min(first, 1))
  v.y -= rules.gravity * dt
  shot.age += dt
  return best
}
export function predict(b, world, actors) {
  const shot = launch(b)
  for (let i = 0; i < 90; i++) {
    const h = advance(shot, 0.075, world, actors, true)
    if (h) return { ...h, eta: shot.age }
  }
  return null
}
export function score(s, kind) {
  const base = rules.scores[kind]
  if (!base) return
  s.combo = s.remaining > 0 ? s.combo + 1 : 1
  s.remaining = rules.comboTime
  s.points += base
  return {
    amount: base,
    title: labels[kind],
    badge:
      s.points === base ? '初次作案' : s.combo === 3 ? '三连鸦杀' : s.combo === 5 ? '京师上空的传说' : null,
  }
}
function stain() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')
  for (let i = 0; i < 57; i++) {
    const a = Math.random() * 6.28,
      r = Math.random() * 55
    ctx.fillStyle = i % 6 ? '#eeeada' : '#777762'
    ctx.beginPath()
    ctx.ellipse(
      64 + r * Math.cos(a),
      64 + r * Math.sin(a),
      1 + 18 * (1 - r / 56) ** 2,
      1 + 9 * (1 - r / 56) ** 2,
      a,
      0,
      Math.PI * 2,
    )
    ctx.fill()
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  })
}
export function bombard(game) {
  const { b, scene, world, actors } = game
  const state = { points: 0, combo: 0, remaining: 0 }
  const shots = [],
    marks = [],
    spray = []
  const shape = new T.IcosahedronGeometry(0.052, 1),
    pos = shape.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i),
      s = 0.81 + Math.sin(x * 91 + y * 48 + z * 28) * 0.16 - y * 4
    pos.setXYZ(i, x * s, y * 1.44, z * s)
  }
  shape.computeVertexNormals()
  const chalk = new T.MeshStandardMaterial({ color: 0xefeadd, roughness: 0.46 })
  const decal = new T.PlaneGeometry(0.54, 0.54),
    paint = stain()
  let cooldown = 0,
    refresh = 0
  function drop(source = b, entrant = game.race?.active ? game.race.player : null) {
    const local = source === b
    if ((local && cooldown > 0) || game.race?.count > 0 || game.page === 'result') return
    if (!source.ammo) {
      if (!local) return
      game.notify('储备空了　寻找食物')
      return
    }
    source.ammo--
    if (entrant) entrant.shots++
    if (local) cooldown = rules.delay
    const o = new T.Mesh(shape, chalk)
    scene.add(o)
    const shot = launch(source)
    o.position.copy(shot.p)
    shots.push({ ...shot, o, entrant, local })
    if (local) game.sound('drop')
    return true
  }
  function splash(h, shot) {
    if (shot.local) game.sound('splat')
    const mark = new T.Mesh(decal, paint)
    mark.position.copy(h.point).addScaledVector(h.normal, 0.014)
    mark.quaternion.setFromUnitVectors(new V(0, 0, 1), h.normal)
    mark.rotateZ(Math.random() * 6.28)
    scene.add(mark)
    if (h.actor) {
      const a = h.actor
      if (shot.entrant && game.race.active) game.race.hit(shot.entrant, h)
      if (shot.local) {
        const award = score(state, h.kind)
        game.chaos?.add(10 + award.amount * 0.15)
        game.achieve?.('first')
        if (h.kind === 'umbrella') game.achieve?.('umbrella')
        if (state.combo >= 3) game.achieve?.('combo')
        game.notify(award.title + '   +' + award.amount, award.badge)
        game.sound('score', state.combo)
      }
      if (h.kind === 'umbrella') {
        a.umbrella.attach(mark)
        const r = Math.min(0.6, Math.hypot(mark.position.x, mark.position.z))
        mark.position.y = 0.26 * Math.sqrt(1 - (r / 0.64) ** 2) + 0.008
        mark.quaternion.setFromUnitVectors(
          new V(0, 0, 1),
          new V(mark.position.x, 0.95, mark.position.z).normalize(),
        )
      } else {
        mark.scale.setScalar(0.55)
        a.root.attach(mark)
        mark.position.y = Math.min(a.height, mark.position.y)
      }
      a.react(h.kind)
    }
    marks.push(mark)
    if (marks.length > 45) marks.shift().removeFromParent()
    for (let i = 0; i < 17; i++) {
      const o = new T.Mesh(shape, chalk)
      o.scale.setScalar(0.13 + Math.random() * 0.4)
      o.position.copy(h.point)
      const v = new V()
        .randomDirection()
        .multiplyScalar(1 + Math.random() * 2)
        .addScaledVector(h.normal, 2.5)
      scene.add(o)
      spray.push({ o, v, age: 0 })
    }
  }
  function tick(dt) {
    cooldown -= dt
    if ((state.remaining -= dt) <= 0) state.combo = 0
    if ((refresh -= dt) <= 0) {
      state.aim = b.ammo ? predict(b, world, actors) : null
      refresh = 0.055
    }
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i],
        h = advance(s, dt, world, actors)
      s.o.position.copy(s.p)
      if (h || s.age > 8) {
        if (h) splash(h, s)
        scene.remove(s.o)
        shots.splice(i, 1)
      }
    }
    for (let i = spray.length - 1; i >= 0; i--) {
      const s = spray[i]
      s.v.y -= rules.gravity * dt
      s.o.position.addScaledVector(s.v, dt)
      if ((s.age += dt) > 0.45) {
        scene.remove(s.o)
        spray.splice(i, 1)
      }
    }
  }
  function clear() {
    for (const shot of shots) shot.o.removeFromParent()
    shots.length = 0
    cooldown = 0
  }
  return { state, drop, tick, shots, marks, clear }
}
