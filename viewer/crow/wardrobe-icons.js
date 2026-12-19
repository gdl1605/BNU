import * as T from 'three'
import { signature } from './wardrobe.js'

// Render one miniature per frame, using the same meshes and materials as the
// player. Copy the image before the main scene clears the canvas. No image URLs.
export function thumbnails(game) {
  const { model, renderer } = game
  const studio = new T.Scene(),
    camera = new T.PerspectiveCamera(31, 1, 0.01, 180)
  const key = new T.DirectionalLight(0xffeed5, 2.5)
  const rim = new T.DirectionalLight(0xffe2af, 3.7)
  key.position.set(-0.12, 1, -0.91)
  rim.position.set(-1, 0.5, 0.3)
  studio.add(key, rim, new T.HemisphereLight(0xe3edff, 0x867062, 1.75))
  const cache = new Map()
  let pending = []
  function queue(host, choices) {
    pending = []
    for (const target of host.querySelectorAll('.specimen canvas')) {
      const { look, slot } = choices[Number(target.dataset.index)]
      const name = slot + signature(look)
      if (cache.has(name)) target.getContext('2d').drawImage(cache.get(name), 0, 0)
      else pending.push({ target, look, slot, name })
    }
  }
  function draw() {
    if (!pending.length) return
    const { target, look, slot, name } = pending.shift()
    if (!target.isConnected) return
    const previous = model.look
    const old = renderer.getViewport(new T.Vector4())
    const size = Math.min(224, renderer.domElement.width, renderer.domElement.height)
    const unit = size / renderer.getPixelRatio()
    const bust = slot === 'sets' || slot === 'plumage'
    model.setSkin(look)
    const part = bust ? model.root : model.worn[slot]
    const parent = part.parent
    const saved = bust
      ? [part, model.body, model.head, ...model.eyes].map((node) => [
          node,
          node.position.clone(),
          node.quaternion.clone(),
          node.scale.clone(),
        ])
      : []
    try {
      studio.environment = game.scene.environment
      studio.environmentIntensity = 0.56
      studio.add(part)
      if (bust) {
        // Stable framing even if the player is currently previewing flight.
        part.position.set(0, 0, 0)
        part.rotation.set(0, 0.79, 0)
        model.body.position.set(0, 16, 0)
        model.body.rotation.set(0, 0, 0)
        model.head.position.set(0, 11, -6.7)
        model.head.rotation.set(0.03, 0, 0)
        for (const eye of model.eyes) eye.scale.y = 1
        const aim = new T.Vector3(-0.065, look.hat !== 'none' ? 0.264 : 0.249, -0.047)
        camera.position.copy(aim).add(new T.Vector3(0, 0.058, look.hat === 'none' ? -0.55 : -0.612))
        camera.lookAt(aim)
      } else {
        const box = new T.Box3().setFromObject(part, true)
        const center = box.getCenter(new T.Vector3())
        const ext = box.getSize(new T.Vector3())
        const distance = Math.max(ext.x, ext.y, ext.z) * 2.24
        const direction = new T.Vector3(
          slot === 'glasses' ? 0.33 : 0.55,
          slot === 'glasses' ? 0.23 : 0.51,
          -1,
        )
        camera.position.copy(center).addScaledVector(direction.normalize(), distance)
        camera.lookAt(center)
      }
      renderer.setViewport(0, 0, unit, unit)
      renderer.render(studio, camera)
      // Keep detached canvases so cached icons don't retain whole menu pages.
      const image = document.createElement('canvas')
      image.width = image.height = target.width
      image
        .getContext('2d')
        .drawImage(
          renderer.domElement,
          0,
          renderer.domElement.height - size,
          size,
          size,
          0,
          0,
          target.width,
          target.height,
        )
      target.getContext('2d').drawImage(image, 0, 0)
      if (cache.size >= 36) cache.delete(cache.keys().next().value)
      cache.set(name, image)
    } finally {
      renderer.setViewport(old)
      parent.add(part)
      for (const [node, pos, q, s] of saved) {
        node.position.copy(pos)
        node.quaternion.copy(q)
        node.scale.copy(s)
      }
      model.setSkin(previous)
    }
  }
  return { queue, draw }
}
