import { MathUtils } from 'three'

// Pointer lock lets the user keep turning at the screen edge. It is optional:
// movement over the game still works after Esc or in an embedded browser.
export function cameraInput(game, view) {
  const { renderer, b } = game
  const canvas = renderer.domElement
  const doc = canvas.ownerDocument
  const playing = () => game.page === 'play' && !game.paused && !doc.hidden
  let last = null
  const fingers = new Map()
  const span = () => {
    const [a, b] = fingers.values()
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
  }

  function capture() {
    if (!playing() || doc.pointerLockElement) return
    try {
      canvas.requestPointerLock?.()?.catch(() => {})
    } catch {
      // Some browsers reject the request synchronously.
    }
  }

  function release() {
    last = null
    fingers.clear()
    game.aimMode = false
    if (doc.pointerLockElement === canvas) doc.exitPointerLock?.()
  }

  doc.addEventListener('pointerlockchange', () => {
    if (!playing() && doc.pointerLockElement === canvas) release()
  })
  canvas.addEventListener('mousemove', (e) => {
    if (!playing() || game.controls?.usingShortcut || e.sourceCapabilities?.firesTouchEvents) return
    const scale = 0.003 * game.settings.mouse
    b.look -= e.movementX * scale
    // Right-click holds a fixed top-down pitch. Preserve the angle to return to.
    if (!game.aimMode) {
      b.pitch = MathUtils.clamp(b.pitch - e.movementY * scale, -1.48, b.driving ? 0.18 : 0.78)
    }
  })

  // Only the model viewport rotates the exhibit. Start a new motion sample on
  // entry so crossing from a button or another window never spins the bird.
  function begin(e) {
    if (game.page === 'closet' && e.isPrimary) last = { id: e.pointerId, x: e.clientX, y: e.clientY }
  }
  canvas.addEventListener('pointerenter', begin)
  canvas.addEventListener('pointerdown', (e) => {
    if (game.page !== 'closet') return
    if (e.pointerType === 'touch') {
      if (fingers.size >= 2) return
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      canvas.setPointerCapture(e.pointerId)
      return
    }
    if (!e.isPrimary) return
    begin(e)
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointerleave', (e) => {
    if (e.pointerId === last?.id) last = null
  })
  canvas.addEventListener('pointermove', (e) => {
    if (game.page === 'closet' && e.pointerType === 'touch') {
      const point = fingers.get(e.pointerId)
      if (!point) return
      const oldSpan = fingers.size === 2 ? span() : 0
      const dx = e.clientX - point.x,
        dy = e.clientY - point.y
      point.x = e.clientX
      point.y = e.clientY
      if (oldSpan) view.zoom = MathUtils.clamp((view.zoom * span()) / oldSpan, 0.69, 2.7)
      else {
        view.angle -= dx * 0.013
        view.pitch = MathUtils.clamp(view.pitch + dy * 0.009, -0.37, 1.3)
      }
      return
    }
    if (game.page !== 'closet' || !e.isPrimary) return
    const mouse = e.pointerType === 'mouse'
    if (!mouse && !canvas.hasPointerCapture(e.pointerId)) return
    if (last?.id !== e.pointerId) return begin(e)
    const dx = e.clientX - last.x
    const dy = e.clientY - last.y
    last.x = e.clientX
    last.y = e.clientY
    const speed = mouse ? game.settings.mouse : 1
    view.angle -= dx * (mouse ? 0.01 : 0.013) * speed
    view.pitch = MathUtils.clamp(view.pitch + dy * (mouse ? 0.0035 : 0.009) * speed, -0.37, 1.3)
  })
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(event, (e) => fingers.delete(e.pointerId))
  canvas.addEventListener('wheel', (e) => {
    if (game.page === 'closet')
      view.zoom = MathUtils.clamp(view.zoom * Math.exp(-e.deltaY * 0.001), 0.69, 2.7)
  })
  return { capture, release }
}
