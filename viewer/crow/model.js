import * as T from 'three'
import { anatomy } from './character/anatomy.js'
import { winter } from './character/winter.js'
import { makeHat } from './character/hats.js'
import { makeNeck, makeGlasses } from './character/trimmings.js'
import { plumage } from './character/plumage.js'
import { outfit, presetId, festive } from './wardrobe.js'
const V = T.Vector3
export function group(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group()
  parent.add(o)
  o.position.set(x, y, z)
  return o
}
export function mesh(parent, g, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(g, m.isMaterial ? m : new T.MeshStandardMaterial({ color: m }))
  o.castShadow = o.receiveShadow = true
  parent.add(o)
  o.position.set(x, y, z)
  return o
}
export function oval(parent, c, x, y, z, w, h, l) {
  const o = mesh(parent, new T.SphereGeometry(1, 16, 12), c, x, y, z)
  o.scale.set(w, h, l)
  return o
}
export function stroke(parent, c, pts, r) {
  return mesh(
    parent,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((p) => new V(...p))),
      Math.max(5, pts.length * 3),
      r,
      6,
    ),
    c,
  )
}

// Keep the bird's physical origin at its toes. Feet are planted independently of
// the breathing and pitching spine. Blends evolve in seconds, never per frame.
export function crow(scene, { lite = false } = {}) {
  const rig = anatomy(scene, lite)
  const { base, body, head, jaw, eyes, fan, feet, wings, root } = rig
  const { sin, cos, abs, atan2, min, max, hypot, PI } = Math
  const { damp, clamp } = T.MathUtils
  const fitted = new Map()
  const parts = { hat: [head, makeHat], glasses: [head, makeGlasses], neck: [body, makeNeck] }
  rig.worn = {}
  let air = 0,
    drive = 0,
    phase = 0,
    stride = 0,
    flap = 0,
    dive = 0,
    walk = 0,
    tilt = 0,
    lash = 0,
    first = true
  function pose(b, dt, t) {
    const speed = hypot(b.v.x, b.v.z),
      boost = b.air && !b.land && (b.power || b.v.y > 0.3)
    const fall = b.air && !b.land && b.v.y < -5,
      crash = b.impact || 0
    const blend = (from, to, rate) => (first ? to : damp(from, to, rate, dt))
    air = blend(air, +b.air, 11)
    drive = blend(drive, b.driving ? 1 : 0, 12)
    flap = blend(flap, boost ? 1 : 0, 7)
    dive = blend(dive, fall ? 1 : 0, 7)
    walk = blend(walk, !b.air && !b.driving ? min(1, speed * 0.68) : 0, 15)
    phase += dt * (5.6 + flap * 18.5)
    stride += dt * (5 + speed * 5.5)
    const breath = sin(3.2 * t),
      step = sin(stride),
      land = b.land ? air : 0
    const peck = sin(PI * min(1, b.peck * 0.73)),
      call = sin(b.call * PI * 0.91)
    const turn = sin(t * 0.82) * sin(t * 2.21) * 0.28
    const blink = clamp((0.093 - abs(((t + 0.19 * sin(t * 1.7)) % 3.72) - 2.32)) * 13, 0, 0.978)
    const roll = (b.impactSign || 1) * Math.sin(PI * (1 - crash)) * crash
    tilt = blend(
      tilt,
      air * (-0.27 + 0.54 * atan2(b.v.y, max(5, speed)) + 0.32 * land) -
        0.12 * walk -
        0.18 * drive -
        0.41 * peck,
      11,
    )
    root.position.copy(b.p)
    root.rotation.y = b.yaw
    base.rotation.z = roll * 2.8
    base.position.y = 0.091 * roll * roll
    body.position.y =
      16 +
      0.265 * breath +
      0.39 * walk * abs(step) +
      0.64 * air * cos(phase) * flap -
      0.96 * drive +
      drive * 0.24 * sin(t * 18) -
      peck * 1.6
    body.scale.set(1 + 0.011 * breath, 1 + 0.007 * breath, 1 + 0.009 * breath)
    body.rotation.set(tilt, 0, b.bank * (air + drive) * 0.82 + step * walk * 0.046, 'YXZ')
    head.position.set(
      0,
      10.95 + 0.26 * breath + call * 0.87 - peck * 1.35 - air * 1.3,
      -6.72 - walk * 0.89 * step - peck * 1.36 - air * 1.08,
    )
    head.rotation.set(
      -tilt * 0.59 - air * 0.035 - 0.98 * peck + 0.29 * call + (1 - air) * 0.055 * sin(t * 2),
      turn * (1 - 0.68 * air) - b.bank * 0.45,
      turn * 0.68 * (1 - air) - b.bank * 0.26,
      'YXZ',
    )
    jaw.rotation.x = -(0.008 + call * 0.66 + (b.held ? 0.17 : 0) + peck * 0.12)
    for (const eye of eyes) eye.scale.y = 1 - blink
    fan.rotation.set(
      0.55 + 0.22 * air + 0.22 * land + 0.07 * walk * step + 0.092 * air * cos(phase + 0.67),
      b.bank * 0.47,
      b.bank * 0.16,
    )
    fan.scale.x = 0.63 + air * (0.47 + land * 0.29 - dive * 0.31 + abs(b.bank) * 0.32)
    const spread = clamp(air * (1 - 0.54 * dive) + 0.97 * abs(roll) + drive * abs(b.bank) * 0.69, 0, 1)
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1
      const w = wings[i],
        foot = feet[i]
      w.o.morphTargetInfluences[0] = 1 - spread
      w.arm.rotation.z = spread * (0.1 + flap * 0.62 * sin(phase) + s * b.bank * 0.24 + 0.35 * land)
      w.elbow.rotation.z = spread * (0.13 + flap * 0.38 * sin(phase - 0.85) - 0.22 * land)
      w.wrist.rotation.z = spread * (-0.2 + flap * 0.44 * sin(phase - 1.29) - 0.28 * dive)
      w.wrist.rotation.y = -spread * (0.07 + flap * 0.15 * cos(phase) - 0.25 * dive)
      w.wrist.rotation.x = spread * (0.06 + flap * 0.23 * cos(phase - 0.4) + 0.13 * s * b.bank)
      w.shoulder.position.y = 3.3 + 0.136 * breath
      const lift = walk * max(0, s * cos(stride))
      const tuck = air * (1 - land)
      foot.hock.position.y = 10.8 + lift * 2.3 + 5.6 * tuck
      foot.hock.position.z = 1 + s * step * walk * 2.23 + 3 * tuck
      foot.hock.rotation.x = -2.1 * tuck + 0.12 * lift
      for (const [j, toe] of foot.toes.entries()) {
        toe.rotation.order = 'YXZ'
        toe.rotation.x = -0.27 * tuck - 0.35 * lift - 0.54 * drive - (b.perched ? 0.38 : 0) * (1 - air)
        toe.rotation.z = 0.045 * (j - 1) * lift
      }
    }
    lash = blend(lash, abs(b.bank) + 0.4 * drive, 7)
    rig.state = crash
      ? 'recover'
      : b.driving
        ? 'drive'
        : b.hop
          ? 'hop'
          : b.air
            ? b.land
              ? 'land'
              : fall
                ? 'dive'
                : boost
                  ? 'flap'
                  : 'glide'
            : b.peck
              ? 'peck'
              : b.call
                ? 'call'
                : walk > 0.15
                  ? 'walk'
                  : b.perched
                    ? 'perch'
                    : 'idle'
    rig.dress?.tick(b, dt, t, air, flap, phase, lash)
    for (const item of fitted.values()) {
      if (item.root.visible) item.tick?.(b, dt, t, air, flap, phase, lash)
    }
    root.updateMatrixWorld()
    first = false
  }
  function setSkin(value) {
    const next = outfit(value)
    if (rig.look?.plumage !== next.plumage) plumage(rig, next.plumage)
    if (festive(next) && !rig.dress) rig.dress = winter(rig)
    rig.dress?.show(next.hat === 'winter', next.neck === 'winter')
    for (const [slot, [parent, make]] of Object.entries(parts)) {
      const id = next[slot]
      if (id === rig.look?.[slot]) continue
      const previous = rig.worn[slot]
      if (previous) previous.visible = false
      let root = null
      if (id === 'winter') root = slot === 'hat' ? rig.dress.hat : rig.dress.collar
      else if (id !== 'none') {
        const key = slot + '/' + id
        if (!fitted.has(key)) fitted.set(key, make(parent, id))
        root = fitted.get(key).root
      }
      if (root) root.visible = true
      rig.worn[slot] = root
    }
    rig.look = next
    rig.skin = presetId(next) || 'custom'
  }
  return Object.assign(rig, { pose, setSkin, skin: 'classic' })
}
