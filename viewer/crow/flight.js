import { Vector3 as V, MathUtils as M } from 'three'
import { rules } from './rules.js'
const up = new V(0, 1, 0)
export function bird() {
  return {
    p: new V(...rules.spawn),
    v: new V(),
    yaw: 0,
    look: 0,
    pitch: -0.16,
    air: true,
    land: false,
    first: false,
    bank: 0,
    stamina: rules.stamina.max,
    ammo: rules.capacity,
    call: 0,
    peck: 0,
    held: null,
    hop: 0,
    impact: 0,
    perched: false,
  }
}
export function action(b, code, world) {
  if (code === 'KeyV') b.first = !b.first
  if (code === 'KeyR') b.call = 1
  if (code === 'Space') {
    b.land = false
    b.goal = null
    if (!b.air && b.stamina > 4) {
      b.air = true
      b.hop = 0.18
      b.v.y = 3.2 / (1 + (b.held?.mass || 0))
    }
  }
  if (code === 'KeyF' && b.air) {
    b.land = !b.land
    b.goal = b.land ? world.perch(b.p) : null
  }
}
export const facing = (yaw) => new V(-Math.sin(yaw), 0, -Math.cos(yaw))
export function recoil(b, normal) {
  const force = -b.v.dot(normal)
  if (force < 6 || b.impact > 0) return false
  b.impact = 1
  b.impactSign = normal.x * Math.cos(b.yaw) - normal.z * Math.sin(b.yaw) > 0 ? 1 : -1
  b.v.addScaledVector(normal, 1.23 * force)
  return true
}
export function fly(b, keys, world, dt, stick) {
  const k = (s) => +keys.has(s),
    m = b.held?.mass || 0,
    drag = b.held?.drag || 0
  b.peck = Math.max(0, b.peck - dt * 2.4)
  b.call = Math.max(0, b.call - dt * 2.6)
  b.hop = Math.max(0, b.hop - dt)
  b.impact = Math.max(0, (b.impact || 0) - dt * 1.7)
  if (b.air) b.perched = false
  const climb = k('Space') && b.stamina > 0,
    fast = (k('ShiftLeft') || k('ShiftRight')) && b.stamina > 0,
    dive = k('KeyC')
  const z = k('KeyW') - k('KeyS') || stick?.y || 0,
    x = k('KeyD') - k('KeyA') || stick?.x || 0
  const dir = facing(b.look)
    .multiplyScalar(z)
    .addScaledVector(facing(b.look - Math.PI / 2), x)
    .clampLength(0, 1)
  const moving = !!(z || x)
  if (!b.air && climb && b.stamina > 4) action(b, 'Space', world)
  const delta = Math.atan2(Math.sin(b.look - b.yaw), Math.cos(b.look - b.yaw))
  const steering = moving || b.first || climb || dive
  if (steering) b.yaw += delta * (1 - Math.exp((-dt * 9) / (1 + m)))
  b.bank = M.damp(b.bank, b.air && steering ? M.clamp(delta * 0.94 - x * 0.38, -0.73, 0.73) : 0, 6, dt)
  const { flight: f, stamina: s } = rules
  const speed =
    (b.air ? (fast ? f.boost : dive ? f.dive : f.cruise) : fast ? f.run : f.walk) / (1 + m * 0.8 + drag)
  const power = climb || fast || (!moving && !dive && !b.land)
  b.power = power && b.stamina > 0
  const drain = climb ? s.climb : fast ? s.boost : !moving ? s.hover : -s.glide
  b.stamina = M.clamp(b.stamina + dt * (b.air ? -drain * (1 + m) : s.rest), 0, s.max)
  if (!b.stamina) b.land = true
  if (moving) b.goal = null
  if (b.land && !b.goal && !moving && b.p.y > 1 && b.p.y < 18) {
    b.scan = (b.scan || 0) - dt
    if (b.scan <= 0) {
      b.scan = 0.24
      b.goal = world.perch(b.p)
    }
  }
  dir.multiplyScalar(speed)
  if (b.goal) {
    dir.copy(b.goal).sub(b.p)
    dir.y = 0
    dir.multiplyScalar(5).clampLength(0, 3.8)
    if (Number.isFinite(b.goal.bearing)) {
      const d = b.goal.bearing - b.yaw
      b.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-6 * dt))
    }
  }
  const response = b.air ? (b.land ? 10 : moving ? 3.5 : 4.8) / (1 + m) : 17
  for (const a of ['x', 'z']) b.v[a] = M.damp(b.v[a], dir[a], response, dt)
  if (b.air) {
    const vy = b.goal
      ? -M.clamp((b.p.y - b.goal.y) * 3, 0.37, 5)
      : b.land
        ? -4
        : dive
          ? -f.dive
          : climb
            ? f.climb / (1 + m * 1.5 + drag)
            : moving
              ? fast
                ? 0.04
                : -f.glide
              : 0
    const liningUp =
      Number.isFinite(b.goal?.bearing) &&
      Math.hypot(b.p.x - b.goal.x, b.p.z - b.goal.z) > 0.085 &&
      b.p.y - b.goal.y < 0.39
    if (!b.hop || climb) b.v.y = M.damp(b.v.y, liningUp ? 0.06 : vy, liningUp ? 17 : 4.7, dt)
    if (b.hop && !climb) b.land = true
  }
  const step = b.v.clone().multiplyScalar(dt)
  const foot = b.p
  if (
    b.land &&
    !moving &&
    Number.isFinite(b.goal?.bearing) &&
    Math.hypot(foot.x - b.goal.x, foot.z - b.goal.z) < 0.033
  ) {
    // Settle over the chosen branch before lowering the feet. Do not let
    // residual glide carry the toes across a narrow bough.
    step.x = step.z = b.v.x = b.v.z = 0
    foot.x = b.goal.x
    foot.z = b.goal.z
  }
  // Sweep in substeps. The lateral whiskers keep shoulders off corners.
  const horizontal = new V(step.x, 0, step.z),
    len = horizontal.length()
  if (len) {
    horizontal.normalize()
    const side = new V(-horizontal.z, 0, horizontal.x)
    for (const dx of [0, 0.118, -0.118]) {
      const hit = world.hit(
        foot.clone().addScaledVector(up, 0.185).addScaledVector(side, dx),
        horizontal,
        len + (Number.isFinite(b.goal?.bearing) ? 0.106 : 0.21),
      )
      if (!hit || hit.normal.y > 0.7) continue
      hit.normal.y = 0
      hit.normal.normalize()
      recoil(b, hit.normal)
      step.addScaledVector(hit.normal, -Math.min(0, step.dot(hit.normal)))
      b.v.addScaledVector(hit.normal, -Math.min(0, b.v.dot(hit.normal)))
      b.goal = null
      break
    }
  }
  foot.x = M.clamp(foot.x + step.x, -730, 188)
  foot.z = M.clamp(foot.z + step.z, -820, 196)
  if (step.y > 0) {
    const ceiling = world.hit(foot.clone().addScaledVector(up, 0.13), up, step.y + 0.2)
    if (ceiling) {
      step.y = 0
      b.v.y = 0
    }
  }
  // A resting bird must keep the same twig. A walking step can otherwise
  // pull the toes up to a crossing branch above the contact point.
  const onBough = b.perched && !b.air && !moving
  let floor = world.floor(
    foot,
    onBough ? 0.014 : b.air ? 0.055 : 0.16,
    onBough ? 0.044 : Math.max(0.26, -step.y + 0.04),
  )
  // A fine branch may fall between the feet. Probe the grip span only during
  // an intentional descent, then settle on the real branch, not its bounding box.
  if (b.land && !moving && step.y < 0 && foot.y > 0.4 && (!floor || floor.normal.y < 0.25)) {
    for (const [x, z] of [
      [0.043, 0],
      [-0.043, 0],
      [0, 0.043],
      [0, -0.043],
    ]) {
      const support = world.floor(new V(foot.x + x, foot.y, foot.z + z), 0.025, -step.y + 0.007)
      if (!support?.part.wood || support.normal.y < 0.48) continue
      floor = support
      foot.x = support.point.x
      foot.z = support.point.z
      b.v.x = b.v.z = 0
      break
    }
  }
  if (
    floor &&
    floor.normal.y > 0.25 &&
    (!b.air || (step.y <= 0 && foot.y + step.y <= floor.point.y + 0.007))
  ) {
    foot.y = floor.point.y + 0.006
    b.perched = !!floor.part?.wood || floor.part?.name?.includes('路灯') || false
    if (b.perched && b.land && !moving) b.v.x = b.v.z = 0
    b.v.y = 0
    b.air = b.land = false
    b.goal = null
  } else {
    if (!b.air) {
      b.air = true
      b.land = true
    }
    foot.y = Math.min(f.ceiling, foot.y + step.y)
    if (foot.y === f.ceiling) b.v.y = Math.min(0, b.v.y)
    if (foot.y < -1.2) {
      foot.y = 2
      b.land = false
      b.v.y = 0
    }
  }
}
export function cameraFollow(b, cam, model, world, aim = false) {
  const pitch = aim ? -1.32 : b.pitch
  const dir = facing(b.look).multiplyScalar(Math.cos(pitch))
  dir.y = Math.sin(pitch)
  const focus = b.p.clone().addScaledVector(up, 0.216)
  const distance = aim ? 2.08 : b.air ? 1.17 : 1.03
  if (b.first) {
    cam.position.copy(model.head.localToWorld(new V(0, 1.9, -7.7)))
    cam.lookAt(cam.position.clone().add(dir))
    model.root.visible = false
  } else {
    const offset = dir.clone().multiplyScalar(-distance)
    offset.y = Math.max(b.air ? -1.65 : 0.13, offset.y + (b.air && !aim ? 0.29 : 0.15))
    if (aim) offset.addScaledVector(facing(b.look - Math.PI / 2), 0.88)
    const length = offset.length()
    const obstruction = world.hit(focus, offset.normalize(), length)
    const behind = obstruction ? Math.max(0.06, obstruction.dist - 0.09) : length
    cam.position.copy(focus).addScaledVector(offset, behind)
    cam.lookAt(
      aim
        ? focus
            .clone()
            .addScaledVector(facing(b.look - Math.PI / 2), 0.88)
            .addScaledVector(dir, 0.62)
        : focus.clone().addScaledVector(up, 0.11).addScaledVector(dir, 0.62),
    )
    model.root.visible = behind > 0.37
  }
  cam.updateMatrixWorld()
}
