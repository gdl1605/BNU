import { walkFocus } from './routes.js'
import { sites, offset } from './game.js'
import { pieces } from './map.js'
import { die } from './icons.js'
import { chime } from './sound.js'

const $ = (id) => document.getElementById(id)
export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
let frame = 0,
  pendingFinish = null
document.addEventListener('visibilitychange', () => {
  if (document.hidden && pendingFinish) {
    const finish = pendingFinish
    cancelMotion()
    finish()
  }
})
export function follow(i, behavior = 'smooth') {
  const box = $('view')
  if (box.scrollWidth <= box.clientWidth + 1 && box.scrollHeight <= box.clientHeight + 1) return
  const s = sites[i]
  box.scrollTo({
    left: (box.scrollWidth * s.x) / 1280 - box.clientWidth / 2,
    top: (box.scrollHeight * s.y) / 864 - box.clientHeight / 2,
    behavior: prefersReduced() ? 'instant' : behavior,
  })
}
export function cancelMotion() {
  pendingFinish = null
  cancelAnimationFrame(frame)
  $('bubble').hidden = true
}
export function animate(g, settings, finish) {
  cancelMotion()
  const move = g.move?.seq === g.seq ? g.move : null
  const roll = g.phase === 'route'
  if (document.hidden || settings.reduced || prefersReduced() || (!move && !roll)) {
    finish()
    return
  }
  pendingFinish = finish
  const bubble = $('bubble')
  const duration = roll ? 365 : move.dir ? 100 * move.steps + 130 : 330
  let last = -1
  const start = performance.now()
  if (roll || !move.dir) bubble.hidden = false
  function draw(t) {
    const time = Math.max(0, t - start)
    if (time >= duration) {
      pendingFinish = null
      bubble.hidden = true
      if (move) follow(move.to)
      finish()
      return
    }
    if (roll) {
      const settled = time > duration - 160
      const next = settled ? g.die : 1 + (Math.floor(time / 36) % 6)
      const face = settled ? 0 : next
      if (last !== face) {
        bubble.innerHTML =
          die(next, 82) +
          '<strong>' +
          (settled ? (g.mode === 'bike' ? g.die + ' + 2 格' : g.die + ' 格') : '') +
          '</strong>'
        chime(276 + next * 20, settings.sound)
        last = face
      }
    } else if (move.dir) {
      const n = Math.min(move.steps, Math.floor(time / 100))
      const simple = $('view').hidden
      if (simple) walkFocus(move, time)
      if (n !== last) {
        last = n
        const pos = offset(move.from, n * move.dir)
        if (!simple) pieces(g, { i: move.i, pos })
        follow(pos)
        chime(330 + 45 * n, settings.sound)
      }
    } else if (last < 0) {
      bubble.innerHTML =
        '<strong>' +
        (move.mode === 'visit' ? '结伴访学' : move.mode === 'quest' ? '任务专车' : '校车到站') +
        ' · ' +
        sites[move.to].name +
        '</strong>'
      if (!$('view').hidden) pieces(g)
      follow(move.to)
      last = 1
      chime('choose', settings.sound)
    }
    frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
}

let meterFrame = 0,
  meterValue = null
export function stopMeter() {
  cancelAnimationFrame(meterFrame)
  meterValue = null
}
export function startMeter(reduced = false) {
  stopMeter()
  const el = $('needle')
  if (!el) return
  const start = performance.now()
  const speed = reduced || prefersReduced() ? 2450 : 1250
  function draw(now) {
    if (!el.isConnected) return
    meterValue = Math.round(100 * Math.abs((((now - start) / speed) % 2) - 1))
    el.style.left = meterValue + '%'
    meterFrame = requestAnimationFrame(draw)
  }
  draw(start)
}
export const hitPosition = () => meterValue
