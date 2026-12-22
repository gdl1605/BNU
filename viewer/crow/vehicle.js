import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mesh, group, stroke, oval } from './model.js'
import { facing, recoil } from './flight.js'
import { batchRigid } from './graphics/rigid.js'
const V = T.Vector3,
  { damp, clamp } = T.MathUtils
const rideRadius = Math.hypot(3.17, 1.12)
const ridePitch = -Math.atan2(1.12, 3.17)
function scooter(scene) {
  const root = group(scene),
    frame = group(root),
    fork = group(frame, 0, 0, -0.51),
    wheels = []
  const paint = new T.MeshPhysicalMaterial({ color: 0x609e92, clearcoat: 0.72, roughness: 0.34 })
  const tire = 0x232327,
    steel = new T.MeshStandardMaterial({ color: 0x94968d, metalness: 0.73, roughness: 0.33 })
  const leather = 0x4c3930
  function shell(o, c, x, y, z, w, h, d, r) {
    return mesh(o, new RoundedBoxGeometry(w, h, d, Math.max(w, h, d) < 0.12 ? 1 : 3, r), c, x, y, z)
  }
  for (const f of [false, true]) {
    const wheel = group(f ? fork : frame, 0, 0.217, f ? 0 : 0.52)
    wheels.push(wheel)
    for (const [r, k, c] of [
      [0.17, 0.047, tire],
      [0.125, 0.013, steel],
      [0.145, 0.007, 0x41494a],
    ])
      mesh(wheel, new T.TorusGeometry(r, k, 10, 40), c).rotation.y = Math.PI * 0.5
    mesh(wheel, new T.CylinderGeometry(0.074, 0.074, 0.112, 24), steel).rotation.z = Math.PI * 0.5
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI * 0.25
      shell(wheel, tire, 0, 0.095 * Math.sin(a), 0.095 * Math.cos(a), 0.038, 0.017, 0.083, 0.005).rotation.x =
        -a
    }
    const fender = mesh(
      f ? fork : frame,
      new T.TorusGeometry(0.24, 0.046, 12, 36, 2.32),
      paint,
      0,
      0.217,
      f ? 0 : 0.52,
    )
    fender.rotation.y = Math.PI * 0.5
    fender.rotateZ(0.36)
  }
  shell(frame, paint, 0, 0.235, 0.043, 0.375, 0.109, 1.18, 0.052)
  shell(frame, tire, 0, 0.299, -0.017, 0.345, 0.036, 0.71, 0.017)
  shell(frame, paint, 0, 0.505, 0.41, 0.416, 0.315, 0.58, 0.142)
  shell(frame, leather, 0, 0.69, 0.393, 0.445, 0.136, 0.694, 0.066)
  shell(frame, 0xf3e0ad, 0, 0.615, 0.4, 0.421, 0.026, 0.615, 0.01)
  shell(frame, 0xbd3828, 0, 0.534, 0.695, 0.284, 0.086, 0.058, 0.026)
  shell(frame, paint, 0, 0.559, -0.356, 0.388, 0.62, 0.148, 0.068).rotation.x = 0.155
  for (const x of [-0.078, 0.078])
    stroke(
      fork,
      steel,
      [
        [x, 0.217, 0],
        [x, 0.5, 0.064],
        [x * 0.24, 0.925, 0.163],
      ],
      0.024,
    )
  stroke(
    fork,
    tire,
    [
      [-0.334, 0.981, 0.22],
      [-0.195, 0.955, 0.157],
      [0, 0.962, 0.131],
      [0.195, 0.955, 0.157],
      [0.334, 0.981, 0.22],
    ],
    0.021,
  )
  for (const x of [-1, 1]) {
    stroke(
      fork,
      leather,
      [
        [0.213 * x, 0.963, 0.16],
        [0.28 * x, 0.98, 0.21],
        [0.36 * x, 0.98, 0.241],
      ],
      0.031,
    )
    stroke(
      fork,
      steel,
      [
        [x * 0.174, 0.96, 0.16],
        [x * 0.22, 1.089, 0.106],
        [x * 0.281, 1.132, 0.089],
      ],
      0.01,
    )
    oval(fork, steel, x * 0.285, 1.13, 0.095, 0.074, 0.051, 0.021)
    oval(frame, 0xffaf4b, 0.191 * x, 0.753, -0.46, 0.034, 0.037, 0.046)
  }
  oval(fork, paint, 0, 0.966, 0.118, 0.145, 0.114, 0.114)
  oval(
    fork,
    new T.MeshStandardMaterial({ color: 0xffefca, emissive: 0xeac590, emissiveIntensity: 0.61 }),
    0,
    0.968,
    0.05,
    0.107,
    0.088,
    0.061,
  )
  // Narrow rack above the headlight, sized for the bird's foot span.
  stroke(
    fork,
    steel,
    [
      [-0.185, 1.072, 0.13],
      [0, 1.075, 0.13],
      [0.185, 1.072, 0.13],
    ],
    0.014,
  )
  for (const group of [frame, fork, ...wheels]) batchRigid(group)
  return { root, frame, wheels, fork }
}
export function vehicle(game) {
  const { scene, b, world, keys } = game
  const { root, frame, wheels, fork } = scooter(scene),
    p = root.position,
    v = new V()
  p.set(-1.42, 0.015, 6.42)
  let yaw = 0,
    steer = 0,
    ground = true,
    sliding = false
  const state = { p, root, mounted: false, status: '驻车', kmh: 0, near: false, tick, toggle, leave, follow }
  function pose() {
    root.rotation.y = yaw
    b.p.copy(p).addScaledVector(facing(yaw), 0.381)
    b.p.y += 1.086
    b.v.copy(v)
    b.yaw = yaw
    b.bank = -steer * 0.46
    frame.rotation.z = b.bank * 0.32
    b.p.x -= Math.cos(yaw) * frame.rotation.z
    b.p.z += Math.sin(yaw) * frame.rotation.z
  }
  function toggle() {
    if (state.mounted) {
      leave()
      return
    }
    if (p.distanceTo(b.p) > 1.74 || game.race?.active) return
    b.air = b.land = b.first = false
    b.perched = b.driving = state.mounted = true
    b.goal = null
    b.look = yaw
    b.pitch = ridePitch
    game.aimMode = false
    pose()
    game.chaos.add(13)
    game.achieve('ride')
    game.notify('征用成功，鸦牌上路')
    game.sound('take')
  }
  function leave() {
    if (!state.mounted) return
    state.mounted = b.driving = b.perched = false
    b.air = true
    b.land = false
    b.v.y = 2.4
    b.bank = 0
    frame.rotation.z = 0
    v.set(0, 0, 0)
    steer = 0
    state.kmh = 0
    sliding = false
    const base = world.floor(p, 0.1, 30)
    if (base) p.y = base.point.y + 0.008
    ground = true
  }
  function tick(dt) {
    state.near = !game.race?.active && !state.mounted && p.distanceTo(b.p) < 1.74
    if (!state.mounted) return
    b.impact = Math.max(0, b.impact - dt * 1.65)
    b.call = Math.max(0, b.call - dt * 2.6)
    b.peck = Math.max(0, b.peck - dt * 2.4)
    const k = (x) => +keys.has(x),
      gas = k('KeyW') - k('KeyS') || game.stick?.y || 0,
      turn = k('KeyD') - k('KeyA') || game.stick?.x || 0
    const drift = (k('ShiftLeft') || k('ShiftRight')) && state.kmh > 11
    steer = damp(steer, turn, 7, dt)
    const old = v.dot(facing(yaw)),
      speed =
        clamp(old + gas * (gas > 0 ? 6.4 : old > 0 ? 11 : 4) * dt, -3.8, 13.45) *
        Math.exp(-dt * (gas ? 0.064 : 1.05))
    const previousYaw = yaw
    if (ground)
      yaw -= steer * Math.sign(speed) * Math.min(1, Math.abs(speed) / 2) * dt * (drift ? 2.47 : 1.58)
    // Follow each turn while keeping the rider's chosen viewing offset.
    b.look += yaw - previousYaw
    const dir = facing(yaw),
      side = facing(yaw - Math.PI / 2)
    if (ground) {
      const slip = v.dot(side) * Math.exp(-dt * (drift ? 1.95 : 15))
      v.copy(dir).multiplyScalar(speed).addScaledVector(side, slip)
      v.clampLength(0, 13.7)
      if (k('Space') && !state.jumped) {
        ground = false
        v.y = 3.64
        state.jumped = true
        game.notify('短暂恢复飞行资格')
        game.sound('throw')
      }
    }
    if (!k('Space')) state.jumped = false
    if (!sliding && drift && Math.abs(steer) > 0.42) {
      game.notify('侧滑过弯')
      game.chaos.add(6)
    }
    sliding = drift && Math.abs(steer) > 0.42
    const path = v.clone()
    path.y = 0
    const length = path.length() * dt
    path.normalize()
    if (length)
      for (const [height, side] of [
        [0.27, 0],
        [0.75, 0],
        [0.403, -0.217],
        [0.403, 0.217],
      ]) {
        const h = world.hit(p.clone().add(new V(-path.z * side, height, path.x * side)), path, 0.7 + length)
        if (!h || h.normal.y > 0.7) continue
        const impact = recoil(b, h.normal)
        v.reflect(h.normal).multiplyScalar(0.23)
        if (impact) {
          game.sound('clank')
          game.notify('车没事，鸦有点晕')
          game.chaos.add(12)
        }
        break
      }
    p.addScaledVector(v, dt)
    p.x = clamp(p.x, -730, 188)
    p.z = clamp(p.z, -820, 196)
    const floor = world.floor(p, 0.21, 0.43)
    if (floor && p.y <= floor.point.y + 0.04 && v.y <= 0) {
      p.y = floor.point.y + 0.008
      ground = true
      v.y = 0
    } else {
      v.y -= 9.81 * dt
      ground = false
    }
    if (p.y < -2) {
      p.set(-1.42, 0.015, 6.42)
      v.set(0, 0, 0)
      ground = true
    }
    for (const i of game.bag.items)
      if (i !== b.held && !i.timer && i.asleep && i.p.distanceTo(p) < 0.66 && Math.abs(speed) > 2)
        game.bag.push(i, v, 0.52)
    for (const w of wheels) w.rotation.x -= (speed * dt) / 0.217
    fork.rotation.y = -steer * 0.26
    state.kmh = Math.hypot(v.x, v.z) * 3.6
    state.status = !ground
      ? '腾空'
      : sliding
        ? '漂移'
        : speed < -0.1
          ? '倒车'
          : state.kmh < 0.7
            ? '驻车'
            : '骑行'
    pose()
  }
  function follow(camera) {
    const target = p.clone()
    target.y += 0.94
    const horizontal = rideRadius * Math.cos(b.pitch)
    const offset = facing(b.look).multiplyScalar(-horizontal)
    offset.y = -rideRadius * Math.sin(b.pitch)
    const h = world.hit(target, offset.clone().normalize(), offset.length())
    if (h) offset.setLength(Math.max(0.28, h.dist - 0.09))
    camera.position.copy(target).add(offset)
    camera.lookAt(target.addScaledVector(facing(b.look), (1.35 * horizontal) / 3.17))
    camera.updateMatrixWorld()
    game.model.root.visible = true
  }
  return state
}
