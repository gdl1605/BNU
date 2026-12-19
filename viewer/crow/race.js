import * as T from 'three'
import { crow, group, mesh } from './model.js'
import { bird } from './flight.js'
import { rules } from './rules.js'
import { score, predict } from './drops.js'
import { gold } from './character/winter.js'
import { box } from './props.js'

const V = T.Vector3
const entries = ['你', '松针', '小满', '墨点']
export function record(name) {
  return { name, points: 0, hits: 0, shots: 0, combo: 0, remaining: 0, peak: 0, people: new Set() }
}
export function hit(entry, h) {
  score(entry, h.kind)
  entry.hits++
  entry.people.add(h.actor)
  entry.peak = Math.max(entry.peak, entry.combo)
}
export function ranks(list) {
  return [...list].sort(
    (a, b) => b.points - a.points || b.people.size - a.people.size || b.hits - a.hits || a.shots - b.shots,
  )
}
export function trophy(parent) {
  const obj = group(parent)
  const metal = gold()
  const outline = [
    [0, 0.011],
    [0.083, 0.011],
    [0.085, 0.032],
    [0.072, 0.046],
    [0.044, 0.051],
    [0.022, 0.084],
    [0.022, 0.141],
    [0.05, 0.156],
    [0.088, 0.201],
    [0.102, 0.31],
    [0.11, 0.315],
    [0.109, 0.323],
    [0.092, 0.32],
    [0.081, 0.216],
    [0.044, 0.175],
    [0.001, 0.172],
  ]
  mesh(
    obj,
    new T.LatheGeometry(
      outline.map((x) => new T.Vector2(...x)),
      48,
    ),
    metal,
  )
  box(obj, 0x28211e, 0, 0, 0, 0.19, 0.044, 0.19)
  for (const s of [-1, 1]) {
    const curve = new T.CatmullRomCurve3(
      [
        [0.086, 0.289],
        [0.148, 0.311],
        [0.156, 0.248],
        [0.089, 0.194],
      ].map(([x, y]) => new V(s * x, y, 0)),
    )
    mesh(obj, new T.TubeGeometry(curve, 24, 0.009, 9), metal)
  }
  return obj
}
export function competition(game) {
  const { b, scene, world, bag, actors, bombs } = game
  const marker = group(scene, 4.8, 0.01, 6.7)
  const cup = trophy(marker)
  cup.scale.setScalar(1.85)
  mesh(
    marker,
    new T.RingGeometry(0.85, 0.91, 64),
    new T.MeshBasicMaterial({ color: 0xe3c28b, side: T.DoubleSide }),
    0,
    0.025,
    0,
  ).rotation.x = -Math.PI / 2
  const state = {
    gate: marker.position,
    near: false,
    active: false,
    count: 0,
    bots: [],
    start,
    tick,
    pose,
    hit,
    stop,
  }
  const food = []
  function stop() {
    for (const bot of state.bots) bot.model.root.visible = false
    if (state.active) bombs.clear()
    state.active = false
    state.count = 0
    marker.visible = true
  }
  function start() {
    stop()
    game.vehicle.leave()
    if (b.held) bag.use()
    Object.assign(b, bird())
    world.update(b.p, game.quality)
    bombs.clear()
    const records = entries.map(record)
    Object.assign(state, {
      active: true,
      time: rules.matchSeconds,
      count: 3,
      player: records[0],
      records,
      ranks: records,
    })
    marker.visible = false
    if (!state.bots.length) {
      for (let i = 0; i < 3; i++) {
        const model = crow(scene, { lite: true })
        const band = mesh(
          model.body,
          new T.TorusGeometry(9, 0.94, 6, 22),
          [0xc84547, 0xe9b866, 0x518c8a][i],
          0,
          7,
          -4,
        )
        band.rotation.x = Math.PI * 0.5
        band.scale.y = 1.17
        state.bots.push({ model })
      }
      for (const [x, z] of [
        [-7, 5],
        [5, 3],
        [0, -4],
        [7, -2],
        [-4, -6],
        [-7, 0],
      ])
        food.push(bag.spawn('bread', x, z))
    }
    for (const i of food) if (!i.timer && i !== b.held) i.p.copy(i.home)
    state.bots.forEach((a, i) => {
      a.b = bird()
      a.b.p.set(i * 3, 4 + i * 0.55, 8)
      a.entry = records[i + 1]
      a.cooldown = 0.55 + i * 0.75
      a.think = 0
      a.target = null
      a.model.root.visible = true
    })
    game.aimMode = false
    game.paused = false
    game.keys.clear()
    game.sound('take')
  }
  // Birds physically pursue actors and food. Aim errors come from reaction delay and flight inertia.
  function ai(bot, i, dt) {
    const unit = bot.b,
      p = unit.p
    bot.cooldown -= dt
    bot.think -= dt
    const hungry = unit.ammo === 0
    const range = (o) => Math.hypot(o.p.x, o.p.z)
    if (bot.think <= 0 || !bot.target || bot.target.timer || bot.target === b.held || bot.hungry !== hungry) {
      bot.hungry = hungry
      bot.think = 0.68 + i * 0.26
      const list = hungry
        ? bag.items.filter((o) => o.restore && !o.timer && o !== b.held && range(o) < 20)
        : actors.filter((a) => a.root.visible && range(a) < 22)
      const weight = (o) =>
        o.p.distanceTo(p) +
        state.bots.filter((f) => f !== bot && f.target === o).length * 5 -
        (!hungry && i === 1 && o.shield ? 2 : 0)
      bot.target = list.sort((a, b) => weight(a) - weight(b))[0]
    }
    const target = bot.target
    const aim = target ? target.p.clone() : new V(0, 0, 0)
    const altitude = hungry && target?.restore ? 0.21 : 4.25 + i * 0.89
    if (!hungry && target) aim.addScaledVector(target.v, 0.58 + i * 0.075)
    aim.y += altitude
    const dir = aim.sub(p)
    const distance = dir.length()
    dir.multiplyScalar(2.16 - i * 0.12).clampLength(0, 6.1 + i * 0.26)
    unit.v.lerp(dir, 1 - Math.exp(-dt * 4))
    const desired = Math.atan2(-unit.v.x, -unit.v.z)
    const turn = Math.sin(desired - unit.yaw)
    unit.yaw += Math.atan2(turn, Math.cos(desired - unit.yaw)) * dt * 4
    unit.bank = turn * 0.52
    unit.power = unit.v.y > 0.2 || distance < 3
    const wall = world.hit(p, unit.v.clone().normalize(), unit.v.length() * dt + 0.17)
    if (wall && wall.normal.y < 0.55) unit.v.y = 3
    p.addScaledVector(unit.v, dt)
    const floor = world.floor(p, 0.17, 1)
    if (floor) p.y = Math.max(floor.point.y + 0.05, p.y)
    if (hungry && target && p.distanceTo(target.p) < 0.76) {
      target.o.removeFromParent()
      target.timer = rules.respawn
      unit.ammo = Math.min(rules.capacity, target.restore)
      bot.target = null
      bot.think = 0
    } else if (!hungry && target && bot.cooldown <= 0 && distance < 1.7) {
      const forecast = predict(unit, world, actors)
      if (forecast?.actor || distance < 0.65) {
        bombs.drop(unit, bot.entry)
        bot.cooldown = 2.25 + i * 0.57
        bot.target = null
      } else bot.cooldown = 0.15
    }
  }
  function tick(dt) {
    state.near = !state.active && !b.driving && state.gate.distanceTo(b.p) < 2.25
    if (!state.active) {
      cup.position.y = 0.34 + 0.076 * Math.sin(game.t * 2.1)
      cup.rotation.y = game.t
      return
    }
    if (state.count > 0) {
      const prev = Math.ceil(state.count)
      state.count -= dt
      if (Math.ceil(state.count) !== prev) game.sound(state.count <= 0 ? 'score' : 'take')
      return
    }
    state.count -= dt
    state.time = Math.max(0, state.time - dt)
    for (const r of state.records) if ((r.remaining -= dt) <= 0) r.combo = 0
    state.ranks = ranks(state.records)
    if (!state.time) {
      state.winner = state.ranks[0]
      state.tied = state.ranks.filter(
        (r) =>
          r.points === state.winner.points &&
          r.people.size === state.winner.people.size &&
          r.hits === state.winner.hits &&
          r.shots === state.winner.shots,
      )
      if (state.tied.includes(state.player)) game.achieve('gold')
      stop()
      game.sound('score', 5)
      game.finish?.()
      return
    }
    state.bots.forEach((a, i) => ai(a, i, dt))
  }
  function pose(dt) {
    if (state.active) for (const bot of state.bots) bot.model.pose(bot.b, dt, game.t)
  }
  return state
}
