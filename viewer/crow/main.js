import places from '../../reference/v2/places.json'
import * as T from 'three'
import { SunLight } from 'three/addons/lights/SunLight.js'
import { crowdShadows, flightShadow, pavementContact } from './graphics/contact.js'
import { crowdBatches, localShadows, flightDetail } from './graphics/distance.js'
import { campusItems } from './graphics/plaza.js'
import { loadCampus } from './world.js'
import { crow } from './model.js'
import { bombard } from './drops.js'
import { inventory } from './props.js'
import { population } from './people.js'
import { hud } from './hud.js'
import { audio } from './audio.js'
import { journal, variables } from './theme.js'
import { vehicle } from './vehicle.js'
import { competition } from './race.js'
import { menu, settings } from './menu.js'
import { bird, fly, cameraFollow } from './flight.js'
import { controls } from './controls.js'
import { isTouchDevice } from './mobile.js'
import { wardrobe, presetId } from './wardrobe.js'

const boot = document.querySelector('#boot'),
  canvas = document.querySelector('#view')
const touch = isTouchDevice()
document.documentElement.classList.toggle('touch', touch)
async function start() {
  if (location.search === '?closed') {
    document.body.dataset.page = 'closed'
    boot.innerHTML =
      '<small>已退出游戏</small><h1>模拟乌鸦 <em>BNU</em></h1><button onclick="location.replace(location.pathname)">重新进入校园　→</button>'
    return
  }
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: !touch,
    reversedDepthBuffer: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.87
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(55, 1, 0.034, 1400)
  const sun = new SunLight(0xffecd3, 3.13)
  sun.position.set(-0.78, 1, 0.453)
  sun.castShadow = true
  sun.shadow.camera.far = 168
  sun.shadow.normalBias = 0.022
  sun.shadow.bias = -0.000098
  sun.shadow.radius = 1.13
  scene.add(sun, new T.HemisphereLight(0xd6e9ff, 0xc0aa88, 0.55))
  renderer.shadowMap.autoUpdate = false
  const prefs = settings(touch)
  const world = await loadCampus(
    scene,
    (name, t) => {
      boot.querySelector('span').textContent = '正在载入' + name
      boot.querySelector('i').style.width = 100 * t + '%'
    },
    renderer,
    prefs.quality,
    touch,
  )
  boot.querySelector('span').textContent = '正在准备角色与画面…'
  boot.querySelector('i').style.width = '96%'
  const b = bird(),
    model = crow(scene),
    keys = new Set()
  const effects = audio()
  const game = {
    world,
    scene,
    b,
    model,
    keys,
    renderer,
    camera,
    t: 0,
    quality: 1,
    paused: false,
    actors: [],
    sound: effects.sound,
    sun,
    settings: prefs,
    touch,
    stick: { x: 0, y: 0 },
  }
  variables()
  journal(game)
  game.wardrobe = wardrobe()
  game.skin = presetId(game.wardrobe.current) || 'custom'
  game.quality = game.settings.quality
  effects.setVolume(game.settings.volume / 100)
  model.setSkin(game.wardrobe.current)
  const bombs = (game.bombs = bombard(game))
  const bag = (game.bag = inventory(game))
  bag.spawn('bun', -3, 7.39)
  bag.spawn('bread', 2, 4)
  bag.spawn('ball', -1, 1)
  bag.spawn('can', -6, 2)
  bag.spawn('umbrella', 4, 1)
  bag.spawn('twig', -5, 6)
  const people = population(game, places)
  campusItems(game)
  const updateShadows = crowdShadows(game)
  const updateFlightShadow = flightShadow(game)
  const drawPeople = crowdBatches(game)
  const contour = flightDetail(model)
  game.vehicle = vehicle(game)
  const contact = pavementContact(game)
  const shadowProps = localShadows(game)
  game.race = competition(game)
  const overlay = hud(game, places)
  let frozen = false
  function resize() {
    frozen = false
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    const shadowSize = touch
      ? game.quality < 0.7
        ? 512
        : 768
      : game.quality < 0.7
        ? 896
        : game.quality < 0.9
          ? 1152
          : 1536
    sun.shadow.camera.far = game.quality < 0.7 ? 96 : game.quality < 0.9 ? 119 : 146
    world.materials.shadowEnd.value = sun.shadow.camera.far
    sun.shadow.mapSize.set(shadowSize, shadowSize)
    const ratio = touch
      ? Math.min(devicePixelRatio, 1.6, 1260 / innerWidth) * (0.46 + 0.54 * game.quality)
      : Math.min(devicePixelRatio, 1.35, 1650 / innerWidth) * (0.16 + 0.84 * game.quality)
    renderer.setPixelRatio(ratio)
    renderer.setSize(innerWidth, innerHeight, false)
  }
  resize()
  game.adjustQuality = (q, textureChange = false) => {
    game.quality = q
    resize()
    if (textureChange) return world.textureQuality(q)
  }
  const ui = menu(game, effects)
  game.ui = ui
  window.addEventListener('resize', resize)
  game.controls = controls(game, effects)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) effects.tick(b, true)
    else last = performance.now()
  })
  let last = performance.now(),
    update = 0,
    shadow = -1,
    shadowFrames = 0,
    sample = 0,
    frames = 0
  function tick(dt) {
    if (game.paused || game.page !== 'play') return
    game.t += dt
    game.chaos.tick(dt)
    const before = b.impact
    game.race.tick(dt)
    if (game.race.count > 0 || game.page === 'result') return
    game.vehicle.tick(dt)
    if (!b.driving) fly(b, keys, world, dt, game.stick)
    if (b.impact > before) game.sound('thud')
    people(dt)
    bombs.tick(dt)
    bag.tick(dt)
    if ((update -= dt) <= 0) {
      world.update(b.p, game.quality)
      world.stream(b.p)
      update = 0.21
    }
  }
  function render(dt) {
    contour(game.page === 'play' ? game.quality : 1)
    updateFlightShadow(dt, game.t, game.page === 'play')
    if (game.page !== 'play') {
      if (touch && game.page === 'home' && (update -= dt) <= 0) {
        update = 0.25
        world.stream(b.p, true)
      }
      effects.tick(b, false, true)
      if (game.page === 'closet') ui.fitting.draw()
      ui.view.draw(dt)
      overlay()
      shadow = -1
      return
    }
    model.pose(b, dt, game.t)
    bag.align()
    game.race.pose(dt)
    if (b.driving) game.vehicle.follow(camera)
    else cameraFollow(b, camera, model, world, game.aimMode)
    // Avoid Z fighting between the millimetre-spaced inlays when flying.
    const near = b.first || !model.root.visible ? 0.034 : b.p.y > 30 ? 0.22 : b.p.y > 12 ? 0.096 : 0.034
    if (camera.near !== near) {
      camera.near = near
      camera.updateProjectionMatrix()
    }
    effects.tick(b, game.paused)
    camera.updateMatrixWorld()
    world.cull(camera)
    drawPeople()
    world.wind.value = game.t
    world.birdPoint.value.copy(b.p)
    shadowFrames++
    const shadowHz = touch ? 9 : game.quality < 0.7 ? 12 : game.quality < 0.9 ? 16 : 21
    if (
      game.t - shadow > 1 / shadowHz &&
      (shadowFrames >= 2 || b.v.lengthSq() > 55 || game.t - shadow > 0.135)
    ) {
      shadow = game.t
      shadowFrames = 0
      updateShadows()
      shadowProps()
      contact()
      renderer.shadowMap.needsUpdate = true
    }
    renderer.render(scene, camera)
    overlay()
    game.controls.draw()
  }
  function frame(now) {
    if (document.hidden || (touch && innerHeight > innerWidth)) {
      last = now
      requestAnimationFrame(frame)
      return
    }
    if (touch && now - last < (game.page === 'play' ? 15 : 31)) {
      requestAnimationFrame(frame)
      return
    }
    const dt = T.MathUtils.clamp((now - last) / 1000, 0, 0.1)
    if (game.page === 'play' && !game.paused && game.t > 2) {
      sample += dt
      frames++
      if (sample > 2) {
        game.fps = frames / sample
        const quality = T.MathUtils.clamp(
          game.quality + (game.fps < 36 ? -0.14 : game.fps > 56 ? 0.07 : 0),
          0.56,
          1,
        )
        if (game.settings.auto && quality !== game.quality)
          game.adjustQuality(Math.min(game.settings.quality, quality))
        frames = sample = 0
      }
    }
    last = now
    // Keep the last campus frame behind the guide, redrawing only on resize.
    const freeze = game.paused && game.controls.guideOpen
    if (freeze && frozen) {
      requestAnimationFrame(frame)
      return
    }
    frozen = freeze
    for (let left = dt; left > 0; left -= 1 / 90) tick(Math.min(1 / 90, left))
    render(game.paused ? 0 : dt)
    requestAnimationFrame(frame)
  }
  render(0.01)
  boot.remove()
  if (location.hostname === '127.0.0.1' && new URLSearchParams(location.search).has('test'))
    window.game = Object.assign(game, { tick, render, drawPeople, updateShadows })
  requestAnimationFrame(frame)
}
start().catch((err) => {
  console.error(err)
  boot.querySelector('span').textContent = /webgl/i.test(err.message)
    ? '无法启动 3D 画面，请开启浏览器硬件加速后重试。'
    : '校园资源未能载入，请检查游戏服务后重试。'
  const retry = boot.querySelector('button')
  retry.hidden = false
  retry.onclick = () => location.reload()
})
