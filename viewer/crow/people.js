import * as T from 'three'
import { group, mesh, oval } from './model.js'
import { parasol, bicycle, box } from './props.js'
import { facing } from './flight.js'
const V = T.Vector3,
  rand = (a, b) => a + Math.random() * (b - a)
const outfits = [0x235783, 0xe7d6b2, 0xc54a36, 0x397267, 0xffb62d, 0x864762, 0x33405a, 0xe7e5ec]
function limb(parent, x, y, z, length, radius, color) {
  const joint = group(parent, x, y, z)
  const bone = mesh(
    joint,
    new T.CapsuleGeometry(radius, length - 2 * radius, 4, 9),
    color,
    0,
    -length * 0.5,
    0,
  )
  bone.scale.y = 1.09
  return joint
}
function student(game, idx, mode, x, z, shield = false) {
  const root = group(game.scene, x, 0, z)
  const ride = mode === 'ride' || mode === 'special'
  const skin = idx % 3 === 0 ? 0xcb8e67 : 0xecaf85,
    top = mode === 'special' ? 0xff9417 : outfits[idx % outfits.length]
  const pants = idx % 3 === 1 ? 0x54637c : 0x252936
  const hip = group(root, 0, ride ? 0.94 : 0.88, 0)
  const torso = group(hip)
  const coat = mesh(torso, new T.CylinderGeometry(0.21, 0.174, 0.49, 14), top, 0, 0.274, 0)
  coat.scale.z = 0.72
  oval(torso, top, 0, 0.479, 0, 0.219, 0.092, 0.148)
  oval(torso, pants, 0, 0.04, 0, 0.177, 0.101, 0.119)
  const head = group(torso, 0, 0.598, 0)
  oval(head, skin, 0, 0, 0, 0.073, 0.119, 0.069)
  oval(head, skin, 0, 0.101, -0.024, 0.116, 0.152, 0.124)
  oval(head, 0x241e22, 0, 0.164, 0.003, 0.127, 0.119, 0.138)
  oval(head, 0x241e22, 0, 0.106, 0.057, 0.112, 0.128, 0.096)
  if (idx % 2 === 1) oval(head, 0x211e24, 0, 0.037, 0.166, 0.067, 0.149, 0.059).rotation.x = 0.36
  if (ride) oval(head, mode === 'special' ? 0xffa816 : 0xe9e8db, 0, 0.222, 0.003, 0.145, 0.101, 0.172)
  const arms = [],
    legs = []
  for (const s of [-1, 1]) {
    oval(head, 0x2f2220, s * 0.047, 0.106, -0.138, 0.011, 0.009, 0.009)
    oval(head, skin, s * 0.111, 0.092, -0.012, 0.019, 0.033, 0.02)
    const thigh = limb(hip, 0.094 * s, 0, 0, 0.444, 0.086, pants)
    const shin = limb(thigh, 0, -0.404, 0, 0.414, 0.073, pants)
    oval(shin, idx % 3 === 0 ? 0x332d29 : 0xfaf3e8, 0, -0.398, -0.044, 0.074, 0.063, 0.139)
    legs.push({ thigh, shin })
    const arm = limb(torso, s * 0.213, 0.462, 0, 0.306, 0.075, top)
    arm.rotation.z = 0.1 * s
    const fore = limb(arm, 0, -0.263, 0, 0.259, 0.055, idx % 2 ? top : skin)
    oval(fore, skin, 0, -0.26, 0, 0.048, 0.074, 0.047)
    arms.push({ arm, fore })
  }
  const pack =
    mode === 'special'
      ? box(torso, 0xfb8d19, 0, 0.285, 0.275, 0.47, 0.426, 0.36)
      : box(torso, idx % 2 ? 0x393642 : 0x605447, 0, 0.302, 0.18, 0.296, 0.375, 0.16)
  box(
    pack,
    mode === 'special' ? 0x22212a : 0xb69768,
    0,
    0.035,
    mode === 'special' ? 0.182 : 0.082,
    0.244,
    0.035,
    0.008,
  )
  const food = oval(arms[1].fore, 0xfdd284, 0, -0.3, 0, 0.081, 0.062, 0.071)
  const umbrella = parasol(root, [0x2c8f9a, 0xf15833, 0xd69b22, 0x74469c][idx % 4])
  umbrella.position.set(-0.18, 1.86, -0.22)
  if (ride) bicycle(root, game.world)
  const h = ride ? 1.72 : 1.745
  root.scale.setScalar(ride ? 1 : rand(0.94, 1.045))
  const a = {
    root,
    p: root.position,
    v: new V(),
    mode,
    shield,
    umbrella,
    height: h * root.scale.y,
    home: new V(x, 0, z),
    time: rand(2, 6),
    phase: rand(0, 6),
    plan: rand(0, 2),
    yaw: rand(-3, 3),
    state: 'idle',
    ride,
    react(kind) {
      this.state = 'shock'
      this.time = 0.8
      this.next =
        kind === 'umbrella'
          ? 'escape'
          : ride
            ? 'escape'
            : kind === 'eat'
              ? 'chase'
              : Math.random() < 0.58
                ? 'wipe'
                : 'defend'
      game.sound('yelp', idx)
    },
    chase(item) {
      this.lost = item
      this.time = 9
      this.state = 'chase'
      game.notify('快还我' + item.name + '！')
      game.sound('yelp', idx)
    },
    animate(dt) {
      const speed = this.v.length(),
        shock = this.state === 'shock',
        panic = /chase|escape/.test(this.state)
      this.phase += dt * (ride ? speed * 1.9 : speed * 3.9)
      const walk = Math.sin(this.phase) * Math.min(1, speed)
      hip.position.y =
        (ride ? 0.89 : 0.867) + 0.032 * Math.abs(walk) + (shock ? 0.16 * Math.sin(this.time * 3.88) : 0)
      torso.rotation.x = ride ? -0.38 : panic ? -0.24 : this.state === 'wipe' ? -0.29 : 0.02
      head.rotation.x =
        shock || this.state === 'chase' || this.state === 'look' ? 0.88 : this.mode === 'eat' ? -0.19 : 0.08
      head.rotation.y = shock ? Math.sin(this.time * 16) * 0.65 : Math.sin(game.t * 1.7 + idx) * 0.23
      food.visible = this.mode === 'eat' && !panic
      umbrella.visible = this.shield
      for (let j = 0; j < 2; j++) {
        const side = j ? 1 : -1,
          u = walk * side
        const { thigh, shin } = legs[j],
          { arm, fore } = arms[j]
        thigh.rotation.x = ride ? 1.19 + u * 0.32 : u * (panic ? 0.91 : 0.55) + 0.07
        shin.rotation.x = ride ? -1.52 + side * Math.cos(this.phase) * 0.45 : -0.13 - Math.max(0, -u) * 0.57
        arm.rotation.x = ride ? 1.26 : -u * 0.47
        fore.rotation.x = ride ? 0.34 : 0.21 + (panic ? 0.9 : 0)
        arm.rotation.z = side * 0.11
        if (shock || this.state === 'chase') {
          arm.rotation.z = side * (2.38 + Math.sin(this.phase * 2) * 0.49)
          fore.rotation.x = 0.39
        } else if (this.state === 'wipe') {
          arm.rotation.x = 1.37
          fore.rotation.x = 1.66
          arm.rotation.z = side * 0.35 * Math.sin(9 * game.t)
        } else if (this.shield && !j) {
          arm.rotation.x = 0.91
          fore.rotation.x = 2.12
        } else if (food.visible && j) {
          arm.rotation.x = 0.97 + Math.sin(4 * game.t) * 0.27
          fore.rotation.x = 1.85
        } else if (this.mode === 'talk' && j) {
          arm.rotation.x = 0.47
          fore.rotation.x = 1 + Math.sin(game.t * 4) * 0.51
        }
      }
    },
  }
  a.animate(0)
  game.actors.push(a)
  return a
}
export function population(game, places) {
  const { b, world, bag, actors } = game
  const roads = places.filter(([id]) => id.startsWith('road'))
  const spots = [
    ['eat', -3, 3.4],
    ['walk', 1, 1, true],
    ['ride', -6, -1],
    ['walk', -1, -3],
    ['special', 4, -3],
    ['talk', 2.8, 5],
    ['talk', 3.5, 5],
    ['walk', -7, 4, true],
    ['walk', 0, -8],
    ['eat', 5, -6],
    ['walk', -9, -4],
    ['walk', 7, 0],
  ]
  for (const [i, row] of spots.entries()) student(game, i, ...row)
  actors[5].friend = actors[6]
  actors[6].friend = actors[5]
  bag.spawn('card', 2.4, 5.4, actors[5])
  bag.spawn('paper', -2.35, 3.2, actors[0])
  for (const [x, z] of [
    [-4, 2],
    [6, 3],
    [-6.6, -3],
  ]) {
    bag.spawn('cycle', x, z)
    bag.spawn('can', x + 0.7, z)
    bag.spawn('can', x - 0.68, z + 0.23)
  }
  const ids = ['bread', 'bun', 'can', 'twig', 'ball', 'card', 'paper', 'umbrella']
  for (let i = 0; i < 16; i++) {
    const a = student(game, i + 12, ['walk', 'ride', 'special', 'eat'][i % 4], 0, -40, i % 5 === 0)
    a.mobile = true
    a.prop = bag.spawn(ids[i % 8], i - 8, -40, a)
  }
  let pulse = 0
  function moveToStreet(a) {
    // Prefer real roads ahead of the player, also populate the square's pedestrian axes.
    const paths = roads
      .map(([, name, x, y, w, h]) => {
        const px = T.MathUtils.clamp(b.p.x, x - w / 2, x + w / 2),
          pz = T.MathUtils.clamp(b.p.z, -y - h / 2, -y + h / 2)
        return { x: px, z: pz, axis: w > h, distance: Math.hypot(px - b.p.x, pz - b.p.z) + rand(0, 28) }
      })
      .sort((p, q) => p.distance - q.distance)
    const road = paths[0]
    const along = rand(-32, 32)
    a.home.set(road.x + (road.axis ? along : rand(-1, 1)), 0, road.z + (road.axis ? rand(-1, 1) : along))
    a.axis = road.axis
    a.p.copy(a.home)
    a.plan = 0
    if (a.prop !== b.held && !a.prop.timer && a.prop.asleep) {
      a.prop.home.copy(a.home)
      a.prop.home.x += 0.55
      a.prop.home.y = (world.floor(a.prop.home, 0.45, 1)?.point.y ?? 0.01) + a.prop.base
      a.prop.p.copy(a.prop.home)
    }
  }
  for (const a of actors.filter((a) => a.mobile)) moveToStreet(a)
  function steer(a, dt) {
    const toward = b.p.clone().sub(a.p)
    toward.y = 0
    const distance = toward.length()
    if ((a.time -= dt) <= 0) {
      if (a.state === 'shock') {
        a.state = a.next
        a.time = a.next === 'chase' ? 5 : 2.2
      } else if (a.state === 'wipe' || a.state === 'defend') {
        if (a.state === 'defend') a.shield = true
        a.state = 'escape'
        a.time = 3.5
      } else {
        a.state = 'idle'
        a.lost = null
        a.time = rand(3, 9)
        if (!a.ride) a.mode = ['walk', 'walk', 'eat', 'talk'][Math.floor(Math.random() * 4)]
      }
    }
    if (a.state === 'idle' && distance < 2 && b.p.y < 3 && b.call > 0.65) {
      a.state = 'look'
      a.time = 1.5
    }
    let speed = a.ride ? 4.4 : 1.17
    if (a.state === 'chase' || a.state === 'escape') {
      const dir = a.state === 'chase' ? toward : toward.negate()
      a.yaw = Math.atan2(-dir.x, -dir.z)
      speed = distance < 0.9 && a.state === 'chase' ? 0 : 4.7
    } else if (a.state !== 'idle') {
      a.yaw = Math.atan2(-toward.x, -toward.z)
      speed = 0
    } else if (!a.ride && a.mode !== 'walk') {
      speed = 0
      if (a.mode === 'talk') {
        if (!a.friend || a.friend.p.distanceTo(a.p) > 4)
          a.friend = actors.find((o) => o !== a && o.p.distanceTo(a.p) < 4)
        if (a.friend) a.yaw = Math.atan2(a.p.x - a.friend.p.x, a.p.z - a.friend.p.z)
        else a.mode = 'walk'
      }
    } else if ((a.plan -= dt) < 0) {
      a.plan = rand(1, 4)
      if (a.home.distanceTo(a.p) > (a.mobile ? 22 : 12))
        a.yaw = Math.atan2(a.p.x - a.home.x, a.p.z - a.home.z)
      else if (a.mobile)
        a.yaw = (a.axis ? Math.PI / 2 : 0) + (Math.random() < 0.5 ? 0 : Math.PI) + rand(-0.08, 0.08)
      else a.yaw += rand(-1.3, 1.3)
    }
    const dir = facing(a.yaw)
    if (speed) {
      for (const other of actors) {
        if (other === a || !other.root.visible) continue
        const d = other.p.distanceTo(a.p)
        if (d < 1.3 && d > 0.01) dir.addScaledVector(a.p.clone().sub(other.p), ((1.3 - d) * 1.25) / d)
      }
      dir.normalize()
      const h = world.hit(a.p.clone().add(new V(0, 0.61, 0)), dir, a.ride ? 1.4 : 0.73)
      if (h) {
        a.yaw += rand(1.2, 2.8)
        a.plan = 1
        speed = 0
        if (a.state === 'chase') {
          a.state = 'escape'
          a.time = 1
        }
      }
    }
    a.v.copy(dir).multiplyScalar(speed)
    a.root.rotation.y +=
      Math.atan2(Math.sin(a.yaw - a.root.rotation.y), Math.cos(a.yaw - a.root.rotation.y)) * 0.44
    const f = world.floor(a.p, 0.36, 1)
    if (f) a.p.y = f.point.y
    if (speed > 2.5)
      for (const i of bag.items) {
        if (i === b.held || i.timer || i.p.distanceTo(a.p) > 0.54) continue
        if (i.fixed || i.asleep) bag.push(i, a.v, 0.6)
      }
  }
  return function tick(dt) {
    pulse -= dt
    for (const a of actors) {
      const d = Math.hypot(b.p.x - a.p.x, b.p.z - a.p.z)
      if (pulse <= 0) {
        if (a.mobile && d > 85 && a.state !== 'chase' && a.prop !== b.held && game.t > (a.refresh || 0)) {
          moveToStreet(a)
          a.refresh = game.t + 2
        }
        a.root.visible = d < 56
        if (a.root.visible) steer(a, 0.1)
      }
      if (!a.root.visible) continue
      a.p.addScaledVector(a.v, dt)
      a.animate(dt)
    }
    if (pulse <= 0) pulse = 0.1
  }
}
