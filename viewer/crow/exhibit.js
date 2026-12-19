import * as T from 'three'
import { festive } from './wardrobe.js'
import { maps, random } from './character/maps.js'
import { part, surface, sweep, TAU } from './character/surface.js'
import { bird } from './flight.js'
import { trophy } from './race.js'
import { mesh, group } from './model.js'

const V = T.Vector3,
  { sin, cos, PI } = Math
function bough(parent) {
  const tree = group(parent)
  const material = new T.MeshStandardMaterial({
    ...maps('bark', 512, 1024, 2.8, (u, v, n) => {
      const grain = sin(TAU * 19 * u + sin(16 * v) * 0.8 + sin(80 * v + u * 55) * 0.34)
      const d = sin(u * 562 + 7 * sin(v * 13) + 2 * grain) + 0.44 * sin(576 * v + 156 * u)
      const cut = grain ** 10
      const l = 1 - 0.4 * cut + 0.22 * d + 0.48 * n
      return [87 * l, 63 * l, 49 * l, n * 0.12 + d * 0.064 - cut * 0.22, 0.84 + n * 0.17, 0.87 - 0.27 * cut]
    }),
    side: T.DoubleSide,
  })
  function limb(name, pts, radii) {
    const g = sweep(pts, radii, 44, 74)
    const p = g.attributes.position,
      uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i)
      const a = 0.00083 * (sin(59 * u + 15 * v) + sin(155 * u + 12 * v) + sin(u * 337 + v * 153))
      p.setY(i, p.getY(i) + a)
    }
    g.computeVertexNormals()
    return part(tree, name, g, material)
  }
  limb(
    '槐枝',
    [
      [-0.96, -0.32, 0.1],
      [-0.54, -0.225, 0.12],
      [-0.28, -0.099, 0.058],
      [-0.11, -0.052, 0.019],
      [0, -0.048, 0.004],
      [0.13, -0.035, 0.013],
      [0.31, 0.006, 0.14],
      [0.45, 0.109, 0.23],
    ],
    [0.126, 0.09, 0.07, 0.056, 0.047, 0.033, 0.018, 0.003],
  )
  limb(
    '梢',
    [
      [-0.26, -0.09, 0.06],
      [-0.31, -0.01, 0.14],
      [-0.32, 0.13, 0.25],
      [-0.41, 0.21, 0.35],
    ],
    [0.035, 0.018, 0.009, 0.001],
  )
  limb(
    '梢',
    [
      [0.16, -0.034, 0.04],
      [0.32, -0.065, 0.061],
      [0.47, -0.058, 0.043],
      [0.575, 0.017, 0.021],
    ],
    [0.019, 0.012, 0.006, 0.001],
  )
  const rnd = random(941)
  const leafMat = new T.MeshStandardMaterial({ color: 0x985425, side: T.DoubleSide })
  for (const [x, y, z] of [
    [0.464, -0.058, 0.044],
    [-0.322, 0.13, 0.25],
    [0.325, 0.026, 0.155],
    [-0.4, 0.205, 0.35],
  ]) {
    for (let i = 0; i < 7; i++) {
      const g = surface(5, 10, (u, t) => [
        (u - 0.5) * 0.043 * Math.sin(PI * t) ** 0.68,
        -t * 0.087,
        0.014 * sin(PI * t) + 0.01 * Math.abs(u - 0.5),
      ])
      const o = part(tree, '槐叶', g, leafMat)
      o.position.set(x, y, z)
      o.rotation.set(rnd() * 2 - 1, rnd() * 4, rnd() * 5)
    }
  }
  const snow = part(
    tree,
    '积雪',
    surface(110, 14, (t, u) => {
      const x = t * 0.465 - 0.281
      const a = TAU * (u - 0.5) * 0.31
      const radius = 0.045 - 0.079 * x
      return [
        x,
        -0.041 -
          0.13 * x * x -
          0.74 * Math.min(x + 0.1, 0) ** 2 -
          0.017 * (1 - Math.sin(PI * t)) ** 6 +
          radius * 1.066 * cos(a) +
          0.0019 * sin(55 * u + x * 112),
        0.012 + 0.53 * x * x + radius * sin(a),
      ]
    }),
    new T.MeshStandardMaterial({ color: 0xe6ecf1, roughness: 0.94, side: T.DoubleSide }),
  )
  return { tree, snow }
}

function particles(scene) {
  const rnd = random(6231),
    set = new T.InstancedMesh(
      new T.PlaneGeometry(0.009, 0.017),
      new T.MeshBasicMaterial({ side: T.DoubleSide }),
      118,
    )
  const dummy = new T.Object3D(),
    palette = [0xe8cb90, 0xf1ebdd, 0xb24a45, 0x78a48e]
  for (let i = 0; i < 118; i++) set.setColorAt(i, new T.Color(palette[i % 4]))
  set.frustumCulled = false
  scene.add(set)
  const g = new T.BufferGeometry()
  const positions = new Float32Array(270 * 3)
  const dust = new T.Points(
    g,
    new T.PointsMaterial({
      color: 0xfff8ee,
      transparent: true,
      opacity: 0.77,
      size: 0.0038,
      depthWrite: false,
    }),
  )
  g.setAttribute('position', new T.BufferAttribute(positions, 3))
  dust.frustumCulled = false
  scene.add(dust)
  const data = Array.from({ length: 270 }, () => [rnd() * 2 - 1, rnd(), rnd(), rnd()])
  return (t, winter, won) => {
    set.visible = won
    dust.visible = winter && !won
    if (!won && !winter) return
    data.forEach(([x, y, z, v], i) => {
      positions[3 * i] = x + 0.084 * sin(t * 0.56 + v * 5)
      positions[3 * i + 1] = 0.81 - ((y + t * 0.098 * (v + 0.44)) % 1.2)
      positions[3 * i + 2] = z * 1.2 - 0.48
      if (won && i < 118) {
        dummy.position.set(x + 0.1 * sin(t + z), 0.75 - ((y + t * (0.14 + 0.17 * z)) % 1.07), z - 0.41)
        dummy.rotation.set(x + t * 6, t * 3 + v, v * 28 + t * 2)
        dummy.updateMatrix()
        set.setMatrixAt(i, dummy.matrix)
      }
    })
    g.attributes.position.needsUpdate = true
    set.instanceMatrix.needsUpdate = true
  }
}
export function exhibit(game) {
  const { renderer, model, scene } = game
  const stage = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.009, 8),
    backCam = new T.PerspectiveCamera(49, 1, 0.1, 320)
  const backdrop = document.getElementById('campus')
  const sky = backdrop.getContext('2d', { alpha: false })
  const studio = new T.HemisphereLight(0xfff4e0, 0xbcc3dc, 1.16)
  const sun = new T.DirectionalLight(0xffe6c5, 2.04)
  sun.position.set(-0.48, 1.19, -0.89)
  sun.target.position.set(0, 0.17, 0)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -0.43, right: 0.43, top: 0.43, bottom: -0.43, near: 0.1, far: 4 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.00028
  sun.shadow.normalBias = 0.00038
  const rim = new T.DirectionalLight(0xffdfa7, 2.89)
  rim.position.set(0.64, 0.66, 0.41)
  stage.add(studio, sun, sun.target, rim)
  const { tree, snow } = bough(stage),
    fx = particles(stage)
  const plinth = mesh(
    stage,
    new T.CylinderGeometry(0.206, 0.181, 0.062, 80),
    new T.MeshStandardMaterial({ color: 0x43382c, roughness: 0.45 }),
    0,
    -0.032,
    0,
  )
  for (const y of [-0.009, -0.016])
    mesh(plinth, new T.TorusGeometry(0.204, 0.0014, 8, 96), 0xbca477, 0, y + 0.032, 0).rotation.x = -PI / 2
  const prize = trophy(stage)
  prize.position.set(-0.159, 0.014, -0.062)
  prize.scale.setScalar(0.49)
  const band = mesh(model.body, new T.TorusGeometry(9, 0.94, 8, 30), 0xffffff, 0, 7, -4)
  band.rotation.x = PI * 0.5
  band.scale.y = 1.17
  band.visible = false
  const avatar = bird()
  avatar.p.set(0, 0, 0)
  avatar.perched = true
  avatar.air = false
  const view = { angle: 0.84, zoom: 1, pitch: 0.12, fly: false, focus: 'full', time: 0, draw, enter, leave }
  let last = -1
  function enter() {
    if (game.b.held) game.b.held.o.visible = false
    stage.add(model.root)
    model.root.visible = true
    avatar.air = avatar.power = false
    avatar.perched = true
    view.fly = false
    view.focus = 'full'
    view.zoom = 1
    view.angle = 0.84
    view.pitch = 0.12
    const won = game.page === 'result'
    band.visible = won && game.race.winner !== game.race.player
    if (band.visible)
      band.material.color.setHex(
        [0xc84547, 0xe9b866, 0x518c8a][game.race.records.indexOf(game.race.winner) - 1],
      )
    model.setSkin(band.visible ? 'classic' : game.wardrobe.current)
    model.pose(avatar, 1, view.time)
    last = -1
  }
  function leave() {
    band.visible = false
    model.setSkin(game.wardrobe.current)
    if (model.dress) {
      model.dress.hat.scale.x = 1
      model.dress.hat.rotation.z = -0.12
    }
    if (game.b.held) game.b.held.o.visible = true
    scene.add(model.root)
    model.pose(game.b, 1, game.t)
    renderer.shadowMap.needsUpdate = true
  }
  function draw(dt) {
    const page = game.page,
      closet = page === 'closet',
      won = page === 'result'
    const winter = festive(model.look)
    const ratio = innerWidth / innerHeight
    view.time += dt
    const t = view.time
    if (scene.environment) {
      stage.environment = scene.environment
      stage.environmentIntensity = 0.48
      stage.environmentRotation.y = 0.42
    }
    // The campus and bird are rendered in different focal planes. The far plane is
    // refreshed on a slower cadence in the menu, including the animated pedestrians.
    if (
      !closet &&
      (t - last > 0.48 ||
        last < 0 ||
        backdrop.width !== renderer.domElement.width ||
        backdrop.height !== renderer.domElement.height)
    ) {
      backCam.aspect = ratio
      backCam.updateProjectionMatrix()
      backCam.position.set(10 + sin(t * 0.095) * 1.8, 8.65 + cos(t * 0.18) * 0.33, 18)
      backCam.lookAt(-7, 11, -88)
      game.sun.position.set(-35, 56, 24)
      game.sun.target.position.set(0, 0, 0)
      renderer.shadowMap.needsUpdate = true
      renderer.render(scene, backCam)
      if (backdrop.width !== renderer.domElement.width || backdrop.height !== renderer.domElement.height) {
        backdrop.width = renderer.domElement.width
        backdrop.height = renderer.domElement.height
      }
      sky.drawImage(renderer.domElement, 0, 0)
      last = t
    }
    avatar.air = closet && view.fly
    if (model.dress) {
      model.dress.hat.scale.x = closet ? 1 : -1
      model.dress.hat.rotation.z = closet ? -0.12 : 0.12
    }
    avatar.power = avatar.air
    avatar.perched = !avatar.air
    const yaw = closet ? view.angle : won ? -0.42 + sin(0.73 * t) * 0.16 : -0.92 + 0.043 * sin(t * 0.6)
    avatar.yaw = yaw
    avatar.call = won ? Math.max(0, 1 - (t % 4) * 2) : 0
    if (closet && view.callUntil > t) avatar.call = Math.min(1, (view.callUntil - t) * 2)
    avatar.perched = !avatar.air && !won && !closet
    avatar.p.y = avatar.air ? 0.055 : avatar.perched ? 0.009 : 0
    const h = { full: 0.193, face: 0.274, feet: 0.051, wing: 0.17 }[view.focus]
    const dist = { full: 1.125, face: 0.53, feet: 0.36, wing: 0.65 }[view.focus] / view.zoom
    const mobile = ratio < 1.24
    const stacked = closet && ratio < 0.94
    const center = closet ? (stacked ? 0.5 : 0.68) : won ? 0.694 : 0.707
    const extent = view.fly ? (stacked ? 0.94 : 1.77) : 1
    const fit = stacked ? Math.max(2.14, 1.2 / ratio) : Math.max(1, 1.56 / ratio)
    const d = closet ? dist * extent * fit : (won ? 1.25 : 1.195) * Math.max(1, 1.42 / ratio)
    const height = closet ? h : 0.177
    const pitch = closet ? view.pitch : 0.086
    const pivot =
      closet && view.focus === 'face'
        ? new V(0, h, -0.078).applyAxisAngle(new V(0, 1, 0), yaw)
        : new V(0, height, 0)
    camera.position.copy(pivot).add(new V(0, d * sin(pitch), -d * cos(pitch)))
    camera.lookAt(pivot)
    camera.setViewOffset(
      innerWidth,
      innerHeight,
      innerWidth * (0.5 - center),
      innerHeight * (stacked ? 0.245 : closet ? 0.032 : mobile ? -0.025 : 0),
      innerWidth,
      innerHeight,
    )
    camera.updateProjectionMatrix()
    tree.visible = !closet && !won
    snow.visible = winter
    plinth.visible = won || (closet && !view.fly)
    prize.visible = won
    if (won) prize.rotation.y = t * 0.71
    studio.intensity = closet ? 1.29 : 1.28
    rim.color.setHex(closet ? 0xc2d6ff : 0xffdfae)
    fx(t, !closet && winter && game.settings.snow, won)
    model.pose(avatar, dt, t)
    renderer.shadowMap.needsUpdate = true
    renderer.render(stage, camera)
  }
  return view
}
