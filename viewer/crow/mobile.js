import { MathUtils } from 'three'

export function isTouchDevice() {
  return (
    matchMedia('(pointer: coarse)').matches ||
    (navigator.maxTouchPoints > 0 &&
      (matchMedia('(hover: none)').matches || Math.min(screen.width, screen.height) <= 600))
  )
}

// A radial dead zone prevents drift. Flatten either axis near the cardinal directions.
export function stickVector(x, y) {
  const distance = Math.hypot(x, y)
  if (distance <= 0.14) return { x: 0, y: 0 }
  const gain = Math.min(1, (distance - 0.14) / 0.81)
  const sx = Math.abs(x) < distance * 0.13 ? 0 : x
  const sy = Math.abs(y) < distance * 0.13 ? 0 : y
  const multiplier = gain / Math.hypot(sx, sy)
  return { x: sx * multiplier, y: sy * multiplier }
}

const icons = {
  lift: 'M3 17 12 8l9 9M3 11l9-9 9 9M12 9v13',
  drop: 'M12 2c-2 4-7 9-7 13a7 7 0 0 0 14 0c0-4-5-9-7-13ZM9 15q0 3 3 3',
  aim: 'M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 12h.1',
  land: 'M12 3v13M6 10l6 6 6-6M3 21h18',
  dive: 'm5 3 7 7 7-7M5 12l7 7 7-7',
  speed: 'm3 6 6 6-6 6M11 6l6 6-6 6',
  voice: 'M3 10h4l5-5v14l-5-5H3zM16 9q3 3 0 6m3-10q6 7 0 14',
  view: 'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  center: 'M5 8a8 8 0 1 1-1 6M5 3v5h5M12 9v6M9 12h6',
  pause: 'M8 5v14M16 5v14',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
}
function icon(name) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[name] +
    '"/></svg>'
  )
}
export function phoneGuide() {
  return `<section><h3>移动与视角</h3>
    <p>左手推摇杆移动，轻推慢行。右手滑动画面转向，双击空白处回正。</p>
    <p>按住起飞或爬升，轻点小跳。按住爬升或俯冲时也能滑动转向。点降落寻找栖点，再点取消。</p></section>
    <section><h3>互动与骑车</h3>
    <p>点俯视，准星变金色时点投放。靠近物品点叼起，食物可进食。靠近奖杯可以参赛。</p>
    <p>上车后向前推加速，后拉刹车或倒车，左右推转向。点漂移开关，再点下车离开。</p></section>`
}
export function touchControls(game, effects, { press, release, pause, suspend }) {
  const canvas = game.renderer.domElement
  const dock = document.createElement('div')
  dock.id = 'touch-controls'
  const button = (code, id, label) =>
    `<button class="touch-${id}" data-touch="${code}">${icons[id] ? icon(id) : ''}<span>${label}</span></button>`
  dock.innerHTML = `
    <div id="stick" aria-label="移动摇杆"><i></i><i></i><i></i><i></i><b></b></div>
    ${button('ShiftLeft', 'speed', '加速')}
    <div class="flight-pad">${button('Space', 'lift', '爬升')}${button('KeyQ', 'drop', '投放')}
      ${button('KeyZ', 'aim', '俯视')}${button('KeyF', 'land', '降落')}${button('KeyC', 'dive', '俯冲')}</div>
    <div class="touch-context">${button('KeyX', 'eat', '进食')}${button('KeyE', 'hold', '叼起')}${button('KeyG', 'ride', '上车')}${button('KeyB', 'join', '参赛')}</div>
    <div class="touch-strip">${button('KeyV', 'view', '视角')}${button('KeyT', 'center', '回正')}${button('KeyR', 'voice', '鸣叫')}</div>
    <button id="touch-pause" aria-label="暂停与操作指南">${icon('pause')}</button>
    <div class="touch-hint"></div>`
  document.body.append(dock)
  const stick = dock.querySelector('#stick'),
    thumb = stick.querySelector('b')
  const buttons = Object.fromEntries(
    [...dock.querySelectorAll('[data-touch]')].map((el) => [el.dataset.touch, el]),
  )
  const message = dock.querySelector('.touch-hint')
  const down = new Map()
  let move = null,
    look = null,
    lastTap = null,
    fast = false,
    wasDriving = false,
    flightDrag = null
  const canPlay = () => game.page === 'play' && !game.paused && !document.hidden && innerWidth > innerHeight
  function steer(e) {
    const dx = e.clientX - move.x,
      dy = e.clientY - move.y
    const v = stickVector(dx / move.radius, -dy / move.radius)
    Object.assign(game.stick, v)
    thumb.style.transform =
      'translate(' + Math.round(v.x * move.radius) + 'px,' + Math.round(-v.y * move.radius) + 'px)'
  }
  function releaseStick() {
    move = null
    thumb.style.transform = ''
    stick.classList.remove('on')
    game.stick.x = game.stick.y = 0
  }
  function stopFast() {
    fast = false
    release('touch-fast')
  }
  function clear() {
    stopFast()
    releaseStick()
    look = lastTap = flightDrag = null
    for (const [id, btn] of down) {
      release('finger-' + id)
      btn.classList.remove('on')
    }
    down.clear()
  }
  stick.onpointerdown = (e) => {
    if (move || !canPlay() || game.race.count > 0) return
    e.preventDefault()
    effects.unlock()
    const r = stick.getBoundingClientRect()
    move = { id: e.pointerId, x: r.left + r.width / 2, y: r.top + r.height / 2, radius: r.width * 0.345 }
    stick.setPointerCapture(e.pointerId)
    stick.classList.add('on')
    steer(e)
  }
  stick.onpointermove = (e) => {
    if (move?.id === e.pointerId) steer(e)
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (!canPlay() || e.pointerType === 'mouse' || look) return
    e.preventDefault()
    effects.unlock()
    canvas.setPointerCapture(e.pointerId)
    look = { id: e.pointerId, x: e.clientX, y: e.clientY, time: performance.now(), travel: 0 }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (look?.id !== e.pointerId || !canPlay()) return
    const dx = e.clientX - look.x,
      dy = e.clientY - look.y
    look.x = e.clientX
    look.y = e.clientY
    look.travel += Math.hypot(dx, dy)
    rotate(dx, dy)
  })
  function rotate(dx, dy) {
    const factor = MathUtils.clamp(4.6 / innerWidth, 0.004, 0.009) * game.settings.mouse
    game.b.look -= dx * factor
    if (!game.aimMode)
      game.b.pitch = MathUtils.clamp(game.b.pitch - dy * factor, -1.48, game.b.driving ? 0.18 : 0.78)
  }
  // Let the right thumb steer while it is already holding lift or dive.
  dock.addEventListener('pointermove', (e) => {
    if (!canPlay() || look || flightDrag?.id !== e.pointerId) return
    const dx = e.clientX - flightDrag.x,
      dy = e.clientY - flightDrag.y
    if (!flightDrag.active && Math.hypot(dx, dy) < 10) return
    if (flightDrag.active) rotate(dx, dy)
    else rotate(dx * 0.5, dy * 0.5)
    flightDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, active: true }
  })
  dock.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('[data-touch]')
    if (!btn || btn.disabled || !canPlay() || game.race.count > 0 || [...down.values()].includes(btn)) return
    e.preventDefault()
    effects.unlock()
    const code = btn.dataset.touch
    if (code === 'Space' || code === 'KeyC') {
      flightDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false }
    }
    btn.setPointerCapture(e.pointerId)
    down.set(e.pointerId, btn)
    btn.classList.add('on')
    if (code === 'ShiftLeft') {
      if (fast) stopFast()
      else {
        fast = true
        press('touch-fast', code)
      }
    } else press('finger-' + e.pointerId, code)
  })
  function up(e) {
    if (e.pointerId === flightDrag?.id) flightDrag = null
    if (move?.id === e.pointerId) releaseStick()
    if (look?.id === e.pointerId) {
      const now = performance.now()
      if (e.type === 'pointerup' && look.travel < 9 && now - look.time < 270) {
        if (lastTap && now - lastTap.time < 330 && Math.hypot(look.x - lastTap.x, look.y - lastTap.y) < 40) {
          press('reset-view', 'KeyT')
          release('reset-view')
          lastTap = null
        } else lastTap = { x: look.x, y: look.y, time: now }
      } else lastTap = null
      look = null
    }
    const btn = down.get(e.pointerId)
    if (btn) {
      btn.classList.remove('on')
      release('finger-' + e.pointerId)
      down.delete(e.pointerId)
    }
  }
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
    document.addEventListener(ev, up, true)
  dock.querySelector('#touch-pause').onclick = pause
  dock.oncontextmenu = (e) => e.preventDefault()
  window.addEventListener('resize', () => {
    if (innerHeight > innerWidth) suspend()
    else if (move) releaseStick()
  })
  window.addEventListener('pagehide', suspend)
  const full = document.createElement('button')
  full.id = 'touch-full'
  full.setAttribute('aria-label', '切换全屏')
  full.innerHTML = icon('full')
  if (document.fullscreenEnabled) {
    document.body.append(full)
    full.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else {
          await document.documentElement.requestFullscreen()
          await screen.orientation?.lock?.('landscape')
        }
      } catch {
        /* iOS and some embedded browsers only support manual rotation. */
      }
    }
  }
  function set(code, label, show = true, active = false) {
    const btn = buttons[code]
    if (btn.hidden === !!show) btn.hidden = !show
    if (!show) return
    if (btn.lastChild.textContent !== label) btn.lastChild.textContent = label
    btn.classList.toggle('active', !!active)
  }
  function draw() {
    const { b, bag, race, vehicle, aimMode, settings } = game
    const driving = !!b.driving
    if (wasDriving !== driving) {
      stopFast()
      wasDriving = driving
    }
    const countdown = race.count > 0
    if (countdown && (move || fast || down.size)) clear()
    dock.classList.toggle('countdown', countdown)
    dock.classList.toggle('riding', driving)
    set('ShiftLeft', driving ? '漂移' : '加速', true, fast)
    set('Space', driving ? '腾跃' : b.air ? '爬升' : '起飞')
    set('KeyF', b.land ? '取消' : '降落', !driving && b.air, b.land)
    set('KeyC', '俯冲', !driving && b.air)
    set('KeyZ', aimMode ? '还原' : '俯视', !driving && (b.air || aimMode), aimMode)
    set('KeyV', b.first ? '第三人称' : '视角', !driving, b.first)
    set('KeyQ', '投放', b.air && !driving)
    if (buttons.KeyQ.disabled !== !b.ammo) buttons.KeyQ.disabled = !b.ammo
    set('KeyX', '进食', !!b.held?.restore)
    set(
      'KeyE',
      b.held ? '放下' + b.held.name : '叼起' + (bag.candidate?.name || ''),
      !!(b.held || bag.candidate),
    )
    set('KeyG', driving ? '下车' : '上车', driving || vehicle.near)
    set('KeyB', '参赛', race.near && !race.active && !driving)
    let hint = ''
    if (settings.quick && !countdown) {
      if (driving) hint = '前推加速 · 后拉制动'
      else if (!b.ammo && !b.held?.restore) hint = '绿标处有食物，靠近后叼起'
      else if (b.land) hint = '松开摇杆寻找落脚点'
      else if (aimMode) hint = '准星变金时投放'
      else if (game.t < 8 && !race.active) hint = '左手移动 · 右手转向 · 长按爬升'
      else if (game.t < 13 && !race.active) hint = '按住爬升滑动，也能转向'
    }
    if (b.held || bag.candidate || vehicle.near || race.near) hint = ''
    if (message.textContent !== hint) message.textContent = hint
  }
  return { clear, draw }
}
