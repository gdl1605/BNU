import * as T from 'three'
import { svg, missions } from './theme.js'
import { exhibit } from './exhibit.js'
import { portrait } from './portrait.js'

const listing = [
  ['play', '开始游戏'],
  ['closet', '乌鸦衣帽间'],
  ['arena', '校园竞技'],
  ['book', '捣乱手册'],
  ['settings', '游戏设置'],
  ['exit', '退出游戏'],
]
const back = '<button class="back" data-to="home"><kbd>Esc</kbd>返回主菜单</button>'
const action = (id, text) => `<button data-to="${id}" class="action">${svg('feather')}${text}</button>`
const grades = [
  [0.56, '低'],
  [0.78, '中'],
  [1, '高'],
]
const defaults = { volume: 72, mouse: 1, snow: true, auto: true, quality: 1, quick: true }
function displayValue(key, value) {
  if (key === 'mouse') return value.toFixed(2) + '×'
  return Math.round(key === 'volume' ? value : value * 100) + '%'
}
function sign() {
  return `<svg viewBox="0 0 420 198" class="illustration" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round">
 <path d="M4 184h412M22 188h370M30 181V83h104V49h45V21h63v28h46v34h100v98M21 82h119M282 82h114M125 49h171M175 20h71M197 20V7h26v13"/>
 <path d="M93 182V66h232v116M117 182V79h186v103M152 83v95h116V83M171 182v-55h78v55M194 181v-46h32v46M117 92h186M118 110h185M209 66V36"/>
 ${Array.from({ length: 7 }, (_, i) => `<path d="M33 ${91 + i * 12}h56m239 0h56M123 ${97 + i * 11}h23m128 0h23" stroke-dasharray="5 4" stroke-width="4"/>`).join('')}
 <path d="M175 98h70M175 105h70M175 112h70M175 119h70M184 95v25m10 0V95m11 0v25m11 0V95m11 0v25m11 0V95M147 187l-31 10m151-10 30 10"/>
 <path d="M42 36q15-10 21 5 9-17 22-13m249 18q10-5 16 3 2-13 16-11"/>
 </svg>`
}
export function settings() {
  let saved = {}
  try {
    saved = JSON.parse(localStorage.getItem('bnu.settings')) || {}
  } catch {}
  const prefs = { ...defaults, ...saved }
  for (const [key, min, max] of [
    ['quality', 0.56, 1],
    ['volume', 0, 100],
    ['mouse', 0.3, 2],
  ]) {
    prefs[key] = Number.isFinite(prefs[key]) ? T.MathUtils.clamp(prefs[key], min, max) : defaults[key]
  }
  for (const key of ['snow', 'auto', 'quick']) {
    if (typeof prefs[key] !== 'boolean') prefs[key] = defaults[key]
  }
  return prefs
}
export function menu(game, effects) {
  const host = document.getElementById('menus'),
    view = exhibit(game),
    canvas = game.renderer.domElement
  let started = false,
    chosen = 0,
    lastX,
    lastY,
    drag = false,
    previous = 'home'
  function saveSettings(message = '已自动保存到此浏览器') {
    try {
      localStorage.setItem('bnu.settings', JSON.stringify(game.settings))
    } catch {
      message = '浏览器限制存储，设置仅本次有效'
    }
    host.querySelector('[data-save]').textContent = message
  }
  function draw() {
    const { page, race, skin, settings: s } = game
    document.body.dataset.page = page
    document.body.dataset.skin = skin
    if (page === 'play') {
      host.replaceChildren()
      return
    }
    const season = skin === 'winter' ? '冬青与初雪' : '墨羽常服'
    let body = ''
    const foot = (left, right = '') =>
      `<footer class="bottom"><div class="keys">${left}</div>${right}</footer>`
    if (page === 'home') {
      body =
        `<section class="panel">
    <div class="kicker">北京师范大学　·　海淀校园</div>
    <h1>模拟乌鸦<span class="seal">BNU</span></h1>
    <div class="engrave">CROW SIMULATOR　/　校园博物志</div>
    <nav>${listing.map(([id, text], i) => `<button data-to="${id}" class="${i === chosen ? 'active' : ''}">${svg('feather', 25)}${i === 0 && started ? '继续游戏' : text}</button>`).join('')}</nav>
   </section>` +
        foot(
          '<span><kbd>↑ ↓</kbd>选择</span><span><kbd>Enter</kbd>确认</span><button data-to="guide"><kbd>H</kbd>操作指南</button>',
          `<button class="season" data-to="closet">${svg('feather', 19)}${season}</button>`,
        )
    }
    if (page === 'closet') {
      body =
        back +
        `<section class="panel wardrobe">
    <div class="kicker">羽 色 图 鉴</div><h2>乌鸦衣帽间</h2>
    ${['classic', 'winter'].map((k, i) => `<button class="choice ${skin === k ? 'active' : ''}" data-skin="${k}">${svg('feather')}${i ? '圣诞限定' : '墨羽常服'}</button>`).join('')}
    <div class="look">${Object.entries({ full: '全身', face: '眼喙', wing: '飞羽', feet: '脚爪' })
      .map(([k, v]) => `<button data-focus="${k}" class="${view.focus === k ? 'chosen' : ''}">${v}</button>`)
      .join('')}</div>
    <button class="anim" data-to="motion">${svg('bird')}${view.fly ? '收翼栖息' : '展翅预览'}</button>
    <button class="anim" data-to="caw">　鸣叫</button>
    </section>
    <div class="label">当前装扮<span>№ 0${skin === 'winter' ? 2 : 1}</span></div>` +
        foot(
          '<span>拖动旋转</span><span>滚轮缩放</span><span><kbd>空格</kbd>切换动作</span>',
          `<button class="season" data-to="play">穿戴并进入校园　→</button>`,
        )
    }
    if (page === 'arena') {
      body =
        back +
        `<section class="panel"><div class="kicker">京师广场　 /　校 园 竞 技</div><h2>鸟屎轰炸大赛</h2>
   <p class="desc">和三只乌鸦同场竞技，限时 60 秒。<br>命中学生和伞面得分，分数最高者捧杯。</p>
   <div class="details">普通学生　10　 骑车　30　 用餐　50<br>外卖骑手　80　 伞面　100</div>
   <p class="desc">按住右键或按 Z 俯视，按 Q 投放。<br>靠近食物按 E 叼起，再按 X 进食。</p>
   ${action('join', '进入赛场')}</section>`
    }
    if (page === 'result') {
      const tied = race.tied.length > 1
      body =
        `<section class="panel"><div class="kicker">鸟屎轰炸大赛　·　终 场</div>
   <h2>${tied ? '并列第一' : race.winner === race.player ? '京师鸦王' : '冠军　' + race.winner.name}</h2>
   <div class="row head"><span>名次</span><span>积分</span><span>命中人数</span><span>命中率</span><span>最高连击</span></div>
   ${race.ranks.map((r, i) => `<div class="row ${r === race.player ? 'me' : ''}"><span>0${race.tied.includes(r) ? 1 : i + 1}　${r.name}</span><span>${r.points}</span><span>${r.people.size}</span><span>${r.shots ? Math.round((100 * r.hits) / r.shots) + '%' : '—'}</span><span>× ${r.peak}</span></div>`).join('')}
   <p class="desc">你的投放　${race.player.shots} 次　 /　命中　${race.player.hits} 次</p>
   ${action('join', '再赛一场')}${action('play', '回到校园')}</section>` +
        foot('<button data-to="home"><kbd>Esc</kbd>主菜单</button>')
    }
    if (page === 'settings') {
      const range = (id, name, min, max, step) =>
        `<label><span>${name}</span><output data-value="${id}">${displayValue(id, s[id])}</output><input aria-label="${name}" type="range" data-setting="${id}" value="${s[id]}" min="${min}" max="${max}" step="${step}"></label>`
      const check = (id, name) =>
        `<label>${name}<input type="checkbox" data-setting="${id}" ${s[id] ? 'checked' : ''}></label>`
      body =
        (previous === 'play' ? '<button class="back" data-to="back"><kbd>Esc</kbd>返回游戏</button>' : back) +
        `<section class="panel"><div class="kicker">校园漫游</div><h2>游戏设置</h2><div class="settings">
   ${range('volume', '音量', 0, 100, 1)}${range('mouse', '鼠标灵敏度', 0.3, 2, 0.05)}
   <div class="grades">场景画质<div role="group" aria-label="场景画质">${grades
     .map(([q, name]) => `<button data-grade="${q}" aria-pressed="${q === s.quality}">${name}</button>`)
     .join('')}</div></div>
   ${range('quality', '渲染精度', 0.56, 1, 0.01)}${check('auto', '低帧率时自动降档')}${check('quick', '显示快捷操作')}${check('snow', '圣诞菜单飘雪')}
   </div></section>` +
        foot(
          '<span role="status" data-save>设置自动保存到此浏览器</span>',
          '<button data-to="defaults">恢复默认设置</button>',
        )
    }
    if (page === 'book') {
      body =
        `<section class="book"><div class="leaf"><div>海淀校园　 /　田野记录</div><h2>捣乱手册</h2>${sign()}
    <p>京师广场，今天也很适合低空飞行。</p><p style="margin-top:1em">已记录　${game.book.size} / ${missions.length}　${svg('feather', 18)}</p></div>
    <div class="leaf">${missions.map(([key, label, goal]) => `<div class="entry ${game.book.has(key) ? 'done' : ''}"><strong>${label}</strong><small>${goal}</small></div>`).join('')}</div></section>` +
        foot('<button data-to="back"><kbd>Esc</kbd>收起手册</button>')
    }
    if (page === 'exit')
      body =
        back +
        `<section class="panel"><div class="kicker">今天就飞到这里</div><h2>退出游戏？</h2><p class="desc">保留装扮、设置和手册记录，结束本局。</p>${action('quit', '退出游戏')}${action('home', '再逛一会')}</section>`
    host.innerHTML = '<div class="screen">' + body + '</div>'
  }
  function open(page) {
    if (page === 'guide') return game.controls.show()
    if (page === 'defaults') {
      Object.assign(game.settings, defaults)
      effects.setVolume(game.settings.volume / 100)
      game.adjustQuality(game.settings.quality, true)
      draw()
      saveSettings('已恢复默认设置')
      host.querySelector('[data-to="defaults"]').focus({ preventScroll: true })
      return
    }
    if (page === 'back') page = previous
    if (page === 'join') {
      game.race.start()
      page = 'play'
    }
    if (page === 'motion') {
      view.fly = !view.fly
      view.zoom = 1
      view.focus = 'full'
      draw()
      return
    }
    if (page === 'caw') {
      view.callUntil = view.time + 0.41
      game.sound('caw')
      return
    }
    if (page === 'quit') {
      location.replace('?closed')
      return
    }
    if (page === 'book' || page === 'settings') previous = game.page
    if (page === 'home' && started) chosen = 0
    game.controls?.clear()
    game.keys.clear()
    game.paused = false
    game.aimMode = false
    game.page = page
    if (page === 'play') {
      started = true
      view.leave()
      game.world.update(game.b.p, game.quality)
      portrait(game)
    } else {
      document.exitPointerLock?.()
      game.world.update(new T.Vector3(0, 6, 9), game.quality)
      view.enter()
    }
    draw()
  }
  function highlight(i) {
    chosen = (i + listing.length) % listing.length
    host.querySelectorAll('nav button').forEach((b, j) => b.classList.toggle('active', j === chosen))
  }
  host.addEventListener('focusin', (e) => {
    if (e.target.matches('nav button')) highlight(listing.findIndex((row) => row[0] === e.target.dataset.to))
  })
  host.addEventListener('pointerover', (e) => {
    const b = e.target.closest('nav button')
    if (!b) return
    // Enter follows the highlighted choice when switching from keys to the mouse.
    if (document.activeElement.matches('nav button') && document.activeElement !== b)
      document.activeElement.blur()
    highlight(listing.findIndex((row) => row[0] === b.dataset.to))
  })
  host.addEventListener('click', (e) => {
    const btn = e.target.closest('button')
    if (!btn) return
    effects.unlock()
    const { to, skin, focus, grade } = btn.dataset
    if (grade) {
      game.settings.quality = Number(grade)
      game.settings.auto = false
      game.adjustQuality(game.settings.quality, true)
      draw()
      saveSettings()
      host.querySelector('[data-grade="' + grade + '"]').focus({ preventScroll: true })
    }
    if (to) open(to)
    if (skin) {
      game.skin = skin
      game.model.setSkin(skin)
      try {
        localStorage.setItem('bnu.skin', skin)
      } catch {}
      game.sound('take')
      draw()
      if (e.detail === 0) host.querySelector('[data-skin="' + skin + '"]').focus({ preventScroll: true })
    }
    if (focus) {
      view.focus = focus
      view.zoom = 1
      view.fly = false
      view.angle = { face: 0.73, feet: 0.44, wing: 1.49, full: 0.91 }[focus]
      view.pitch = focus === 'feet' ? 0.24 : 0.08
      draw()
      if (e.detail === 0) host.querySelector('[data-focus="' + focus + '"]').focus({ preventScroll: true })
    }
  })
  host.addEventListener('input', (e) => {
    const key = e.target.dataset.setting
    if (!key) return
    game.settings[key] = e.target.type === 'checkbox' ? e.target.checked : Number(e.target.value)
    const value = host.querySelector('[data-value="' + key + '"]')
    if (value) value.textContent = displayValue(key, game.settings[key])
    effects.unlock()
    if (key === 'volume') effects.setVolume(game.settings.volume / 100)
    if (key === 'quality') {
      host
        .querySelectorAll('[data-grade]')
        .forEach((btn) =>
          btn.setAttribute('aria-pressed', Number(btn.dataset.grade) === game.settings.quality),
        )
    }
  })
  // Don't reallocate the renderer and texture maps on every pixel of a slider drag.
  host.addEventListener('change', (e) => {
    const key = e.target.dataset.setting
    if (!key) return
    if (key === 'quality' || key === 'auto') game.adjustQuality(game.settings.quality, true)
    saveSettings()
  })
  canvas.addEventListener('pointerdown', (e) => {
    if (game.page !== 'closet') return
    canvas.setPointerCapture(e.pointerId)
    drag = true
    lastX = e.clientX
    lastY = e.clientY
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return
    view.angle -= (e.clientX - lastX) * 0.013
    view.pitch = T.MathUtils.clamp(view.pitch + (e.clientY - lastY) * 0.009, -0.37, 1.3)
    lastX = e.clientX
    lastY = e.clientY
  })
  canvas.onlostpointercapture = () => (drag = false)
  canvas.onwheel = (e) => {
    if (game.page === 'closet')
      view.zoom = Math.max(0.69, Math.min(2.7, view.zoom * Math.exp(-e.deltaY * 0.001)))
  }
  function key(code) {
    if (game.page === 'settings' && !['Escape', 'KeyM'].includes(code)) return false
    if (game.page === 'play') {
      if (code === 'KeyM') {
        open('home')
        return true
      }
      if (code === 'KeyJ') {
        open('book')
        return true
      }
      return false
    }
    if (code === 'Escape' || code === 'KeyM' || (code === 'KeyJ' && game.page === 'book')) {
      if ((game.page === 'book' || game.page === 'settings') && code !== 'KeyM') open('back')
      else if (game.page !== 'home') open('home')
      else if (started) open('play')
    } else if (game.page === 'home') {
      if (['ArrowDown', 'KeyS', 'ArrowUp', 'KeyW'].includes(code)) {
        highlight(chosen + (code === 'ArrowDown' || code === 'KeyS' ? 1 : -1))
        host.querySelector('nav button.active')?.focus({ preventScroll: true })
      }
      if (code === 'Enter' || code === 'Space') open(listing[chosen][0])
    } else if (game.page === 'closet' && code === 'Space') open('motion')
    else if (game.page === 'arena' && code === 'Enter') open('join')
    return true
  }
  game.finish = () => open('result')
  open('home')
  return { open, key, view }
}
