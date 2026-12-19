import places from '../../reference/v2/places.json'
import * as T from 'three'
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
import { wardrobe, presetId } from './wardrobe.js'
import { bird, action, fly, cameraFollow } from './flight.js'

const boot = document.querySelector('#boot'),
  canvas = document.querySelector('#view')
async function start() {
  if (location.search === '?closed') {
    document.body.dataset.page = 'closed'
    boot.innerHTML =
      '<small>已退出游戏</small><h1>模拟乌鸦 <em>BNU</em></h1><button onclick="location.replace(location.pathname)">重新进入校园　→</button>'
    return
  }
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.87
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(55, 1, 0.034, 370)
  const sun = new T.DirectionalLight(0xffe2bf, 2.3)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -20, right: 20, bottom: -20, top: 20, near: 1, far: 105 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1536,1536)
  sun.shadow.normalBias=.022
  sun.shadow.bias=-.00028
  scene.add(sun, sun.target, new T.HemisphereLight(0xd5e6ff, 0xc5b49a, 1.03))
  renderer.shadowMap.autoUpdate = false
  const world = await loadCampus(scene, (name, t) => {
    boot.querySelector('span').textContent = '飞往京师广场　·　' + name
    boot.querySelector('i').style.width = 100 * t + '%'
  })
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
    settings: settings(),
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
  game.vehicle = vehicle(game)
  game.race = competition(game)
  const overlay = hud(game, places)
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35, 1650 / innerWidth) * Math.sqrt(game.quality))
    renderer.setSize(innerWidth, innerHeight, false)
  }
  resize()
  game.adjustQuality = (q) => {
    game.quality = q
    resize()
  }
  const ui = menu(game, effects)
  game.ui = ui
  window.addEventListener('resize', resize)
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return
    effects.unlock()
    if (ui.key(e.code)) {
      if (e.code === 'Space' || e.code === 'Enter') e.preventDefault()
      return
    }
    if (e.code === 'KeyP' || e.code === 'KeyH') {
      game.paused = !game.paused
      keys.clear()
      return
    }
    if (game.paused) return
    keys.add(e.code)
    if (e.code === 'KeyB' && game.race.near) {
      game.race.start()
      return
    }
    if (game.race.count > 0) return
    if (e.code === 'KeyG') game.vehicle.toggle()
    if (b.driving && !['KeyR', 'KeyX', 'KeyE', 'KeyQ'].includes(e.code)) return
    if (e.code === 'KeyR') game.sound('caw')
    action(b, e.code, world)
    if (e.code === 'KeyQ') bombs.drop()
    if (e.code === 'KeyE') bag.use()
    if (e.code === 'KeyX') bag.eat()
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('blur', () => {
    keys.clear()
    game.aimMode = false
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      keys.clear()
      game.aimMode = false
      effects.tick(b, true)
    } else last = performance.now()
  })
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onmousedown = (e) => {
    effects.unlock()
    if (e.button === 2 && game.page === 'play') game.aimMode = true
  }
  window.addEventListener('mouseup', (e) => {
    if (e.button === 2) game.aimMode = false
  })
  canvas.onclick = () => {
    if (game.page === 'play') canvas.requestPointerLock?.()?.catch(() => {})
  }
  window.addEventListener('mousemove', (e) => {
    if (game.page !== 'play' || b.driving || game.paused || (!document.pointerLockElement && !e.buttons))
      return
    b.look -= e.movementX * 0.003 * game.settings.mouse
    b.pitch = T.MathUtils.clamp(b.pitch - e.movementY * 0.003 * game.settings.mouse, -1.48, 0.78)
  })
  let last = performance.now(),
    update = 0,
    shadow = -1,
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
    if (!b.driving) fly(b, keys, world, dt)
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
    if (game.page !== 'play') {
      effects.tick(b, false, true)
      if (game.page === 'closet') ui.fitting.draw()
      ui.view.draw(dt)
      overlay()
      shadow = -1
      return
    }
    model.pose(b, dt, game.t)
    game.race.pose(dt)
    if (b.driving) game.vehicle.follow(camera)
    else cameraFollow(b, camera, model, world, game.aimMode)
    effects.tick(b, game.paused)
    if (game.t - shadow > 1 / 26) {
      shadow = game.t
      sun.target.position.copy(b.p)
      sun.position.copy(b.p).add(new T.Vector3(-31,40,23))
      renderer.shadowMap.needsUpdate = true
    }
    renderer.render(scene, camera)
    overlay()
  }
  function frame(now) {
    if (document.hidden) {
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
    for (let left = dt; left > 0; left -= 1 / 90) tick(Math.min(1 / 90, left))
    render(game.paused ? 0 : dt)
    requestAnimationFrame(frame)
  }
  render(0.01)
  boot.remove()
  if (location.hostname==='127.0.0.1' && new URLSearchParams(location.search).has('test')) window.game = Object.assign(game, { tick, render })
  requestAnimationFrame(frame)
}
start().catch((err) => {
  console.error(err)
  boot.querySelector('span').textContent = err.message
})
