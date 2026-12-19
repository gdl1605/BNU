import * as T from 'three'
import { bird } from './flight.js'
// Use the current rig and the game HDR instead of a painted character substitute.
export function portrait(game) {
  const { renderer, scene, model } = game
  const preview = new T.Scene(),
    camera = new T.PerspectiveCamera(31, 1, 0.01, 4)
  preview.environment = scene.environment
  preview.background = new T.Color(0x465147)
  const light = new T.DirectionalLight(0xffebc7, 2.1),
    rim = new T.DirectionalLight(0xffdca6, 2.4)
  light.position.set(0.4, 1, -0.4)
  rim.position.set(-0.8, 0.35, 0.7)
  preview.add(light, rim, new T.HemisphereLight(0xe2ecff, 0x8b7966, 1.1))
  const saved = model.root.parent,
    visible = model.root.visible
  preview.add(model.root)
  model.root.visible = true
  const b = bird()
  b.p.set(0, 0, 0)
  b.air = false
  model.pose(b, 1, 0)
  camera.position.set(0.423, 0.31, -0.266)
  camera.lookAt(0, 0.258, -0.083)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 192
  const rect = renderer.getViewport(new T.Vector4())
  renderer.setViewport(0, 0, 192 / renderer.getPixelRatio(), 192 / renderer.getPixelRatio())
  renderer.render(preview, camera)
  canvas
    .getContext('2d')
    .drawImage(renderer.domElement, 0, renderer.domElement.height - 192, 192, 192, 0, 0, 192, 192)
  renderer.setViewport(rect)
  saved.add(model.root)
  model.root.visible = visible
  model.pose(game.b, 1, game.t)
  game.portrait = canvas
}
