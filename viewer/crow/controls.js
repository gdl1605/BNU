import { action } from './flight.js'
import { phoneGuide, touchControls } from './mobile.js'
import { svg } from './theme.js'

const movement = { ArrowUp: 'KeyW', ArrowDown: 'KeyS', ArrowLeft: 'KeyA', ArrowRight: 'KeyD' }
const commands = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ShiftLeft',
  'ShiftRight',
  'KeyC',
  'KeyZ',
  'KeyQ',
  'KeyE',
  'KeyX',
  'KeyB',
  'KeyG',
  'KeyR',
  'KeyV',
  'KeyT',
  'KeyF',
  'Space',
])

const reference = [
  [
    'bird',
    '移动与视角',
    [
      ['WASD / 方向键', '移动'],
      ['移动鼠标', '环顾校园，骑行时独立观察'],
      ['单击画面', '锁定鼠标'],
      ['空格', '轻点小跳，按住起飞或爬升'],
      ['F', '降落或栖息，再按取消'],
      ['Shift / C', '加速 / 俯冲'],
      ['V', '切换第一、第三人称'],
      ['T', '回正镜头，退出俯视'],
    ],
  ],
  [
    'feather',
    '互动与补给',
    [
      ['右键 / Z', '按住右键俯视，或用 Z 切换'],
      ['Q', '投放，金色准星表示可命中'],
      ['E', '叼起或放下附近物品'],
      ['X', '吃掉叼着的食物'],
      ['R', '鸣叫'],
      ['B', '靠近奖杯后参赛'],
      ['J', '查看捣乱手册'],
    ],
  ],
  [
    'scooter',
    '电瓶车',
    [
      ['G', '靠近后上车，再按下车'],
      ['W / S', '前进 / 刹车或倒车'],
      ['A / D', '左转 / 右转'],
      ['Shift', '转弯时按住漂移'],
      ['空格', '腾跃'],
    ],
  ],
]

function guide() {
  return reference
    .map(
      ([icon, title, rows]) => `
    <section><h3>${svg(icon, 21)}${title}</h3>
    <dl>${rows.map(([key, desc]) => `<div><dt><kbd>${key}</kbd></dt><dd>${desc}</dd></div>`).join('')}</dl></section>
  `,
    )
    .join('')
}

// Only offer actions already supported by the current character and surroundings.
export function shortcuts({ b, bag, race, vehicle, aimMode, landing }) {
  if (race.count > 0) return []
  const list = []
  if (b.driving)
    return [
      ['ShiftLeft', '漂移'],
      ['Space', '腾跃'],
      ['KeyG', '下车'],
    ]
  if (b.held) {
    if (b.held.restore) list.push(['KeyX', '吃掉' + b.held.name])
    list.push(['KeyE', '放下' + b.held.name])
  } else if (bag.candidate) list.push(['KeyE', '叼起' + bag.candidate.name])
  if (vehicle.near) list.push(['KeyG', '上车'])
  if (race.near && !race.active) list.push(['KeyB', '参赛'])
  if (!b.air) {
    list.length = Math.min(list.length, aimMode ? 2 : 3)
    list.push(['Space', '按住起飞'])
    if (aimMode) list.push(['KeyZ', '还原视角'])
  } else {
    if (!list.length) list.push(['Space', '按住爬升'])
    // Leave room to finish aiming even when flying past several interactable objects.
    if (aimMode) list.length = Math.min(list.length, b.ammo ? 1 : 2)
    list.push(['KeyF', b.land ? '取消降落' : landing ? '降至' + landing : '降落'])
    list.push(['KeyZ', aimMode ? '还原视角' : '俯视'])
    if (b.ammo) list.push(['KeyQ', '投放'])
  }
  return list.slice(0, 4)
}

function currentTip({ b, race, aimMode, t }, locked) {
  if (race.count > 0) return ''
  if (b.driving) return 'W 前进　S 刹车 / 倒车　A D 转向'
  if (!b.air && aimMode) return '按 Z 恢复视角'
  if (!b.air && b.stamina <= 4) return '体力恢复后，按住空格起飞'
  if (b.land) return '松开方向键，自动寻找落脚点'
  if (!b.ammo) return b.held?.restore ? '按 X 进食，补充储备' : '在小地图找绿色食物标记，靠近后按 E 叼起'
  if (aimMode) return '准星变金色时按 Q 投放'
  if (t >= 10 || race.active || b.held) return ''
  return locked ? 'WASD 或方向键移动　按住右键俯视' : 'WASD 或方向键移动　移动鼠标环顾　单击画面锁定鼠标'
}

export function controls(game, effects) {
  const { b, keys, world, ui, renderer } = game,
    canvas = renderer.domElement
  const bar = document.createElement('div')
  bar.id = 'play-tools'
  bar.innerHTML = `
    <div class="quick-actions">
      <div class="quick-tip"></div>
      <div class="quick-row" role="group" aria-label="当前可用操作"></div>
    </div>
    <button class="pause-key" aria-label="暂停与操作指南" aria-keyshortcuts="Escape h p"><span aria-hidden="true"></span>暂停与按键 <kbd>Esc</kbd></button>`
  const panel = document.createElement('dialog')
  panel.id = 'guide'
  panel.setAttribute('aria-labelledby', 'guide-title')
  panel.innerHTML = `
    <header><div><small>北京师范大学　/　海淀校园</small><h2 id="guide-title"></h2></div>
      <button data-guide="close" aria-label="关闭指南">×</button></header>
    <div class="guide-body">${game.touch ? phoneGuide() : guide()}</div>
    <p class="guide-tip"></p>
    <div class="guide-actions">
      <button data-guide="resume" autofocus></button>
      <button data-guide="closet">乌鸦衣帽间</button>
      <button data-guide="settings">游戏设置</button>
      <button data-guide="book">捣乱手册 <kbd>J</kbd></button>
      <button data-guide="home">主菜单 <kbd>M</kbd></button>
    </div>
    <small class="credits">校园原作　Xiang-Sanshan · 风过木铎 v2.0.0 · CC BY 4.0 · 游戏版网格与光照调整</small>`
  document.body.append(bar, panel)
  const quick = bar.querySelector('.quick-actions')
  const row = bar.querySelector('.quick-row'),
    tip = bar.querySelector('.quick-tip')
  const pressed = new Map()
  const phone = game.touch ? touchControls(game, effects, { press, release, pause: show, suspend }) : null
  let click = null,
    locked = false,
    aiming = false,
    heldButton = null,
    lastLayout = ''
  function clear() {
    phone?.clear()
    keys.clear()
    pressed.clear()
    heldButton = click = null
    aiming = game.aimMode = false
  }
  function close() {
    if (panel.open) panel.close()
    game.paused = false
    clear()
    if (game.page === 'play') document.activeElement?.blur()
  }
  function show() {
    if (panel.open) return
    const play = game.page === 'play'
    clear()
    game.paused = play
    if (document.pointerLockElement === canvas) document.exitPointerLock()
    panel.querySelector('h2').textContent = play
      ? game.race.active
        ? '比赛已暂停'
        : '游戏已暂停'
      : '操作指南'
    panel.querySelector('.guide-tip').textContent = game.touch
      ? '切到后台或转回竖屏会暂停。横屏后点继续游戏。'
      : play
        ? 'Esc、H 或 P 继续游戏。单击画面可重新锁定鼠标。'
        : '进入校园后，按 Esc、H 或 P 可暂停并查看按键。'
    panel.querySelector('[data-guide="resume"]').innerHTML =
      svg('feather', 20) + (play ? '继续游戏' : '返回主菜单') + ' <kbd>Esc</kbd>'
    for (const btn of panel.querySelectorAll('.guide-actions button:not([autofocus])')) btn.hidden = !play
    panel.showModal()
    panel.scrollTop = 0
    panel.querySelector('[autofocus]').focus({ preventScroll: true })
    effects.tick(b, true)
  }
  function navigate(page) {
    close()
    ui.open(page)
  }
  panel.addEventListener('cancel', (e) => {
    e.preventDefault()
    close()
  })
  panel.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.dataset.guide
    if (!id) return
    effects.unlock()
    if (id === 'resume' || id === 'close') close()
    else navigate(id)
  })
  bar.querySelector('.pause-key').onclick = show

  function press(source, code) {
    if (game.page !== 'play' || game.paused || game.race.count > 0 || pressed.has(source)) return
    pressed.set(source, code)
    keys.add(code)
    if (code === 'KeyB' && game.race.near && !game.race.active) {
      clear()
      game.race.start()
      return
    }
    if (code === 'KeyG') game.vehicle.toggle()
    if (code === 'KeyT') {
      b.look = b.yaw
      b.pitch = b.driving ? -0.34 : -0.16
      aiming = game.aimMode = false
      return
    }
    if (b.driving && !['KeyR', 'KeyX', 'KeyE', 'KeyQ'].includes(code)) return
    if (code === 'KeyR') game.sound('caw')
    if (code === 'KeyZ') {
      aiming = false
      game.aimMode = !game.aimMode
    }
    action(b, code, world)
    if (code === 'KeyQ') game.bombs.drop()
    if (code === 'KeyE') game.bag.use()
    if (code === 'KeyX') game.bag.eat()
  }
  function release(source) {
    const code = pressed.get(source)
    pressed.delete(source)
    if (code && ![...pressed.values()].includes(code)) keys.delete(code)
  }
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return
    const code = e.code
    if (e.repeat) {
      if (game.page === 'play' && !panel.open && (commands.has(code) || movement[code])) e.preventDefault()
      return
    }
    effects.unlock()
    if (panel.open) {
      if (code === 'Escape' || code === 'KeyH' || code === 'KeyP') {
        e.preventDefault()
        close()
      } else if (game.paused && (code === 'KeyM' || code === 'KeyJ'))
        navigate(code === 'KeyM' ? 'home' : 'book')
      return
    }
    if (
      (code === 'KeyH' && game.page === 'home') ||
      (game.page === 'play' && ['KeyP', 'KeyH', 'Escape'].includes(code))
    ) {
      e.preventDefault()
      show()
      return
    }
    if ((code === 'Enter' || code === 'Space') && e.target.closest?.('button,input')) {
      const button = e.target.closest('[data-code]')
      if (button && (button.dataset.code === 'Space' || button.dataset.code === 'ShiftLeft')) {
        e.preventDefault()
        press(code, button.dataset.code)
      }
      return
    }
    if (ui.key(code)) {
      if (code === 'Space' || code === 'Enter' || movement[code]) e.preventDefault()
      return
    }
    if (game.page !== 'play') return
    const logical = movement[code] || code
    if (commands.has(logical)) {
      e.preventDefault()
      press(code, logical)
    }
  })
  window.addEventListener('keyup', (e) => release(e.code))
  function suspend() {
    clear()
    if (game.page === 'play' && !game.paused) show()
  }
  window.addEventListener('blur', suspend)
  canvas.addEventListener('webglcontextlost', suspend)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend()
  })
  document.addEventListener('pointerlockchange', () => {
    const wasLocked = locked
    locked = document.pointerLockElement === canvas
    click = null
    if (locked && (panel.open || game.page !== 'play')) document.exitPointerLock()
    if (wasLocked && !locked && game.page === 'play' && !game.paused) show()
  })
  document.addEventListener('pointerlockerror', () => {
    if (game.page === 'play' && !game.paused) game.notify('移动鼠标仍可转动视角')
  })
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onmousedown = (e) => {
    if (game.touch && e.sourceCapabilities?.firesTouchEvents) return
    if (game.page !== 'play' || game.paused) return
    effects.unlock()
    if (e.button === 2 && !b.driving) {
      aiming = game.aimMode = true
      click = null
    } else if (e.button === 0 && !locked) click = { x: e.clientX, y: e.clientY, dragged: false }
  }
  window.addEventListener('mouseup', (e) => {
    if (e.button === 2 && aiming) aiming = game.aimMode = false
    if (e.button === 0 && e.target !== canvas) click = null
  })
  canvas.onclick = () => {
    if (click && !click.dragged) ui.camera.capture()
    click = null
  }
  window.addEventListener('mousemove', (e) => {
    if (!click || click.dragged || !(e.buttons & 1)) return
    click.dragged = Math.hypot(e.clientX - click.x, e.clientY - click.y) > 4
  })

  // Capture long presses so moving off the button cannot leave lift or drift stuck.
  row.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('button')
    if (!btn || e.button !== 0 || heldButton) return
    e.preventDefault()
    effects.unlock()
    btn.setPointerCapture(e.pointerId)
    heldButton = btn
    press('pointer', btn.dataset.code)
  })
  row.addEventListener('lostpointercapture', () => {
    release('pointer')
    heldButton = null
  })
  row.addEventListener('click', (e) => {
    const btn = e.target.closest('button')
    if (!btn || e.detail !== 0) return
    press('keyboardButton', btn.dataset.code)
    release('keyboardButton')
  })
  function draw() {
    if (phone) return phone.draw()
    if (quick.hidden !== !game.settings.quick) quick.hidden = !game.settings.quick
    if (!game.settings.quick) return
    const actions = shortcuts(game)
    const layout = actions.map((a) => a.join(':')).join(';')
    if (!heldButton && layout !== lastLayout) {
      lastLayout = layout
      // Keep the focused button and pointer target when a neighbouring action changes.
      for (const child of [...row.children]) {
        if (!actions.some(([code]) => code === child.dataset.code)) child.remove()
      }
      actions.forEach(([code, label], index) => {
        let button = row.querySelector('[data-code="' + code + '"]')
        if (!button) {
          button = document.createElement('button')
          const key = document.createElement('kbd')
          key.textContent = code === 'Space' ? '空格' : code === 'ShiftLeft' ? 'Shift' : code.slice(3)
          button.dataset.code = code
          button.append(key, label)
        } else button.lastChild.textContent = label
        if (row.children[index] !== button) row.insertBefore(button, row.children[index] ?? null)
      })
    }
    for (const btn of row.children) btn.classList.toggle('pressed', keys.has(btn.dataset.code))
    const text = currentTip(game, locked)
    if (tip.textContent !== text) tip.textContent = text
  }
  return {
    draw,
    clear,
    show,
    get usingShortcut() {
      return !!heldButton
    },
    get guideOpen() {
      return panel.open
    },
  }
}
