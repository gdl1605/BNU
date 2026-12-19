import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene, PerspectiveCamera } from 'three'
import { bird, action } from '../viewer/crow/flight.js'
import { cameraInput } from '../viewer/crow/camera-input.js'
import { vehicle } from '../viewer/crow/vehicle.js'

function setup() {
  const doc = new EventTarget()
  const canvas = new EventTarget()
  canvas.ownerDocument = doc
  const view = { angle: 0, pitch: 0, zoom: 1 }
  const game = {
    b: bird(),
    renderer: { domElement: canvas },
    page: 'play',
    settings: { mouse: 1 },
  }
  const controls = cameraInput(game, view)
  const send = (type, data = {}) => canvas.dispatchEvent(Object.assign(new Event(type), data))
  const move = (movementX, movementY) => send('mousemove', { movementX, movementY, buttons: 0 })
  return { doc, canvas, view, game, controls, send, move }
}

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} should be near ${b}`)

test('moving without buttons works across V, even when pointer lock is denied', () => {
  const { game, controls, canvas, move } = setup()
  canvas.requestPointerLock = () => Promise.reject(new Error('disabled'))
  controls.capture()
  move(50, 20)
  near(game.b.look, -0.15)
  near(game.b.pitch, -0.22)
  action(game.b, 'KeyV')
  game.settings.mouse = 2
  move(-25, -10)
  near(game.b.look, 0)
  near(game.b.pitch, -0.16)
  action(game.b, 'KeyV')
  assert.equal(game.b.first, false)
  game.aimMode = true
  move(5, 300)
  near(game.b.look, -0.03)
  near(game.b.pitch, -0.16)
  controls.release()
  assert.equal(game.aimMode, false)
  move(0, 500)
  near(game.b.pitch, -1.48)
  move(0, -500)
  near(game.b.pitch, 0.78)
})

test('menus, pause and background tabs suppress gameplay look and late capture', () => {
  const { doc, canvas, game, move } = setup()
  const initial = game.b.look
  game.paused = true
  move(40, 20)
  game.paused = false
  doc.hidden = true
  move(40, 20)
  doc.hidden = false
  game.page = 'home'
  move(40, 20)
  near(game.b.look, initial)
  doc.pointerLockElement = canvas
  doc.exitPointerLock = () => {
    doc.pointerLockElement = null
  }
  doc.dispatchEvent(new Event('pointerlockchange'))
  assert.equal(doc.pointerLockElement, null)
})

test('the exhibit rotates on hover, starts fresh after leaving, and still zooms', () => {
  const { game, view, send } = setup()
  game.page = 'closet'
  function pointer(type, clientX, clientY) {
    send(type, { clientX, clientY, pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons: 0 })
  }
  pointer('pointerenter', 700, 300)
  pointer('pointermove', 780, 325)
  near(view.angle, -0.8)
  near(view.pitch, 0.0875)
  pointer('pointerleave', 780, 325)
  pointer('pointerenter', 1000, 450)
  pointer('pointermove', 1000, 450)
  near(view.angle, -0.8)
  near(view.pitch, 0.0875)
  send('wheel', { deltaY: -120 })
  assert(view.zoom > 1)
  near(game.b.look, 0)
})

test('the scooter follows steering without cancelling mouse orbit or steering from it', () => {
  const { game, move } = setup()
  const noop = () => {}
  Object.assign(game, {
    scene: new Scene(),
    keys: new Set(),
    bag: { items: [] },
    model: { root: {} },
    world: { hit: () => null, floor: () => ({ point: { y: 0 } }) },
    chaos: { add: noop },
    sound: noop,
    notify: noop,
    achieve: noop,
  })
  const bike = vehicle(game)
  game.b.p.copy(bike.p)
  bike.toggle()
  const cam = new PerspectiveCamera()
  bike.follow(cam)
  near(cam.position.z - bike.p.z, 3.17)
  near(cam.position.y - bike.p.y, 2.06)
  move(250, -60)
  bike.tick(1 / 90)
  bike.follow(cam)
  near(game.b.look, -0.75)
  near(game.b.yaw, 0)
  assert(cam.position.x < bike.p.x && cam.position.y < bike.p.y + 2.06)
  game.keys.add('KeyW')
  game.keys.add('KeyD')
  for (let i = 0; i < 60; i++) bike.tick(1 / 90)
  assert(game.b.yaw < -0.1)
  near(game.b.look - game.b.yaw, -0.75)
  const look = game.b.look
  bike.leave()
  near(game.b.look, look)
})
