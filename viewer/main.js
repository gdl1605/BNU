import {
  catalogPage,
  stopList,
  activityPreview,
  travelActions,
  albumPage,
  pairPage,
} from './dice/itinerary.js'
import { guideFor, journey } from './dice/guide.js'
import { talentPage, rehearsal, rehearsalMenu, rehearsalResult } from './dice/talent-cards.js'
import { talents, available, talentAt, talentOptions } from './dice/talents.js'
import { areaPage, focusedMap, updateFocus } from './dice/routes.js'
import { selectVenue } from './dice/workshop.js'
import {
  game,
  version,
  player,
  names,
  active,
  options,
  play,
  auto,
  validState,
  sites,
  isDorm,
  cardKeys,
  cards,
  freeSkin,
  routeTo,
  steps,
  offset,
  destination,
  festival,
} from './dice/game.js'
import { sellPrice } from './dice/dorms.js'
import { board, refreshBoard } from './dice/map.js'
import { icon, die } from './dice/icons.js'
import {
  btn,
  esc,
  toolBtn,
  label,
  note,
  sidebar,
  roster,
  startMenu,
  profilePage,
  estateDetails,
  propertyCard,
  districtLine,
  logBook,
  intro,
} from './dice/ui.js'
import { eventPage } from './dice/classroom.js'
import { Room, clean, isCode, normalizeCode, roomErrors } from './dice/room.js'
import { loadSettings, saveSettings, getSave, saveTable } from './dice/storage.js'
import { chime, unlock } from './dice/sound.js'
import { animate, follow, cancelMotion, startMeter, stopMeter, hitPosition } from './dice/animation.js'

const $ = (id) => document.getElementById(id)
const panel = $('panel'),
  dialog = $('detail'),
  settings = loadSettings()
let marks = [],
  catalog = null,
  areaIndex = 0,
  albumTab = 'schools',
  pairIndex = 0,
  sample = null,
  reading = null,
  returnTo = null
let g = null,
  mode = 'home',
  seats = [],
  my = 0,
  channel = null,
  timer = null,
  busy = false,
  toastTimer,
  requested = false,
  trial = null
if (location.hash.startsWith('#join=')) history.replaceState(null, '', location.pathname)
let zoom = 1,
  detailed = false
const mine = () => !!g && g.phase !== 'end' && !active(g).bot && (mode === 'local' || my === g.turn)
const seat = () => (mode === 'local' ? g.turn : my)
const plan = () => (g ? guideFor(g, seat(), marks[seat()]) : null)
function clearArrived() {
  if (g)
    g.players.forEach((p, i) => {
      if (marks[i] === p.pos) marks[i] = -1
    })
}
const sound = (cue) => chime(cue, settings.sound)
const eventOpen = () => dialog.open && dialog.dataset.view === 'event'
const isEvent = () => g && !['roll', 'route', 'end'].includes(g.phase)
const modeName = { host: '联机房主', guest: '联机对战', local: '同屏对战', solo: '单人练习' }
const playerName = () => clean(settings.name || names[settings.skin])

$('brand').innerHTML =
  '<svg class="ginkgo" viewBox="0 0 80 70" height="47" width="55" aria-hidden="true"><path d="M37 48Q10 42 2 25Q4 12 16 10Q19 2 34 4L39 23Q46 6 48 6Q63 7 74 23Q78 36 64 40Q51 44 37 48Z" fill="#f3b338"/><path d="M37 48Q20 33 13 15Q17 5 34 4L39 23L48 6Q63 8 69 18Q53 39 37 48" fill="#ffde78"/><path fill="none" stroke="#d7942a" stroke-width="1.7" d="M37 48Q21 21 24 9M38 46Q32 29 31 9M38 46Q49 31 54 12M39 46Q64 29 70 25M37 48Q10 27 8 21M38 46Q40 58 53 66"/><path d="M37 45Q42 63 54 65" fill="none" stroke="#ffd667" stroke-width="3"/></svg>' +
  '<div><h1>京师大富翁</h1><span>BNU · 银杏季</span></div>'
$('focus-map').innerHTML = focusedMap()
function header() {
  $('tools').innerHTML =
    toolBtn('sound', settings.sound ? 'sound' : 'muted', '音效' + (settings.sound ? '开' : '关')) +
    toolBtn('rules', 'book', '玩法') +
    (mode === 'home' ? '' : toolBtn('home', 'home', '退出'))
  $('meta').textContent = g
    ? modeName[mode] + ' · ' + festival(g).title
    : mode === 'home'
      ? '北京师范大学 · 金秋海淀'
      : '好友对战 · 联机大厅'
}
function mapTools() {
  const route = g?.phase === 'route'
  const target = route && mine() ? plan() : null
  const back = route ? '回到选路' : '简图'
  $('map-tools').innerHTML =
    btn(
      'directory',
      icon('compass', 19) + '<span>查楼</span>',
      'glass',
      false,
      'aria-label="查找全部楼栋"',
    ) +
    '<div class="map-caption">' +
    (detailed
      ? '完整校园 · 36 站'
      : route
        ? mine()
          ? target
            ? '目标 · ' + sites[target.i].name
            : '点左右楼牌，直接出发'
          : '正在选择路线'
        : g && g.phase !== 'end'
          ? (mine() ? '当前位置 · ' : '我在 · ') + sites[g.players[seat()].pos].name
          : '点片区查看楼栋') +
    '</div>' +
    '<div class="map-btns">' +
    (detailed
      ? (g
          ? btn('center', icon('location'), 'glass extra-map-tool', false, 'aria-label="定位棋子"')
          : '') +
        btn('zoom', icon(zoom === 1 ? 'zoom' : 'minus'), 'glass', false, 'aria-label="缩放地图"')
      : '') +
    btn(
      'switch-map',
      icon(detailed ? 'rewind' : 'menu') + '<span>' + (detailed ? back : '全图 36 站') + '</span>',
      'glass map-switch',
    ) +
    '</div>'
}
function refreshMap() {
  $('view').hidden = !detailed
  $('focus-map').hidden = detailed
  if (detailed) {
    if (!$('board').firstChild) $('board').innerHTML = board()
    refreshBoard(g, g ? seat() : 0, plan())
  } else updateFocus(g, g ? seat() : 0, mine(), plan())
}
function mapMode(all) {
  detailed = all
  setZoom(1)
  refreshMap()
}
function setZoom(next, center) {
  zoom = next
  $('map').classList.toggle('zoom', zoom > 1)
  mapTools()
  if (zoom === 1) $('view').scrollTo(0, 0)
  else requestAnimationFrame(() => follow(center ?? (g ? active(g).pos : 0), 'instant'))
}
function toast(message) {
  $('toast').textContent = message
  $('toast').hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => ($('toast').hidden = true), 3200)
}
function dismiss() {
  stopMeter()
  trial = null
  sample = null
  reading = null
  if (dialog.open) dialog.close()
}
function modal(html, view = 'info', refresh = null) {
  stopMeter()
  const oldTop = dialog.scrollTop
  const focusAction = document.activeElement?.dataset?.action
  const matching = dialog.open && dialog.dataset.view === view
  // Keep browsing while another player acts. Only read-only pages opt in.
  const updating = matching && !!reading && reading.match === g?.match && !mine()
  if (updating && reading.html === html) return
  reading = refresh && g && !mine() && g.phase !== 'end' ? { match: g.match, refresh, html } : null
  dialog.dataset.view = view
  dialog.innerHTML = btn('close', icon('close', 21), 'close', false, 'aria-label="关闭"') + html
  const head = dialog.querySelector('h2') || dialog.querySelector('h3')
  if (head) head.id = 'dialog-title'
  if (!dialog.open) dialog.showModal()
  const stable =
    updating || (matching && (view === 'catalog' || dialog.querySelector('.puzzle, .tiles, .dice-lab')))
  if (stable && focusAction) {
    const same = [...dialog.querySelectorAll('button:enabled')].find(
      (button) => button.dataset.action === focusAction,
    )
    same?.focus({ preventScroll: true })
  }
  dialog.scrollTop = stable ? oldTop : 0
}
function displayEvent(force = false) {
  if (!isEvent() || (!force && !mine())) return
  const html = eventPage(g, mine())
  modal(html, 'event')
  if (mine()) {
    if ($('needle')) startMeter(settings.reduced)
    if (g.phase === 'report') sound(g.result.pass ? 'win' : 'miss')
    if (g.phase === 'repair' && dialog.querySelector('.solved')) sound('win')
  }
}
function showRules() {
  const event = g ? festival(g) : null
  modal(
    label('玩法手册 · 36 站', '走出你的校园路线') +
      (event
        ? '<div class="mission">' + icon('flag') + event.title + ' · ' + event.text + '</div>'
        : '') +
      '<h3>九个片区，两条路线</h3>' +
      note(
        '点校园片区找楼，或用「全图 36 站」查看完整环线。掷骰后左边逆行、右边顺行，点一栋楼直接出发。',
      ) +
      note(
        '点「查楼」搜楼号或玩法，打开地点可以标记目标。每人只显示一处，抵达后标记自动消失。小绿旗是你的宿舍，星号表示设施开放，红旗提醒停租。',
      ) +
      '<h3>掷骰、选方向</h3>' +
      note(
        '从京师广场领 780 经费出发。步行每次 1–6 格，骑车多走 2 格。选点券可以走 1–6 格。掷骰后可顺行或逆行。累计走满 36 格奖励 180 经费，乘车不计步。与同学相遇时可组队或比点。',
      ) +
      '<h3>18 栋宿舍是地产</h3>' +
      note(
        '买楼后能立即修缮或升级，其他玩家入住要付租金。每轮另有经营收入。同组每多持有一栋在营宿舍，租金加 25%，最多加 50%。',
      ) +
      note(
        '付租来访及每 4 轮巡检会消耗耐久，归零后停租。掷骰前点「我的宿舍」可远程管理一次，修好后可建自习室和共享书吧。',
      ) +
      note(
        '耐久不足时，可以付费、用维修券或参加后勤免单挑战。选择亲手维修后，在 7 步内旋转线路接通楼灯即可免费修好。放弃也会用掉这次管理机会。',
      ) +
      '<h3>18 处专属事件</h3>' +
      note(
        '教学楼落地直接开课。答对得学分、道具和印章，集 3 枚不同印章再得选点券。留意跨楼任务专车，成功续篇额外奖励 90 经费和维修奖励。',
      ) +
      '<h3>七栋教学楼，七种技能</h3>' +
      note(
        '每栋教学楼第一次挑战成功后，可使用一次对应技能。掷骰前能结伴访学、寄诗笺或加固宿舍。掷骰后能改点或重掷，选点券不能改。失手时能倒带重试，付租时还能谈判。打开「背包与任务」查技能。',
      ) +
      '<h3>印章能给宿舍加收入</h3>' +
      note(
        '18 枚印章各自对应一栋宿舍。楼主拿到对应印章，设施自动开放，每轮多收 12 经费。停租暂停加成，出售后印章归原玩家。点轮数旁的「印章」查配对。',
      ) +
      '<h3>带着课程去宿舍开夜校</h3>' +
      note(
        '挑战成功后，可花 1 张本课道具到其他玩家的在营宿舍开夜校。讲师得 1 学分和 30 / 42 / 54 经费，楼主得半额场租，楼栋耐久 −1。费用由学校承担。每栋每轮限接一次，棋子留在原站。',
      ) +
      '<h3>谁是学期之星？</h3>' +
      note(
        '每人完成相同轮数后，比较经费 + 宿舍估值 + 学分 × 35。损坏会降低房产估值，出售按估值的 80% 回款。总分相同则并列。',
      ) +
      '<h3>联机与保存</h3>' +
      note(
        '房主点「创建房间」，其他人点「加入房间」，输入相同的 6 位数字房间码。房主需保持页面打开。好友离开后电脑接管。严格网络环境可能无法直连。单人、同屏对局自动在本机保存最近一局。',
      ) +
      btn('motion', '减少动画 · ' + (settings.reduced ? '开' : '关'), 'slim') +
      '<small>地图改编自 Xiang-Sanshan 的 <a href="https://github.com/Xiang-Sanshan/bnu-jingshi-blender" target="_blank" rel="noopener">《风过木铎》v2</a>，按 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> 署名。位置与间距为棋盘玩法调整，剧情和楼宇交易均属虚构。</small>',
    'rules',
    showRules,
  )
}

function showSite(i, updating = false) {
  const s = sites[i],
    b = g?.dorms[i],
    me = g ? seat() : 0
  if (!s) return
  const source = updating ? returnTo?.view : dialog.open ? dialog.dataset.view : ''
  if (!updating)
    returnTo =
      source === 'catalog' || source === 'area' || source === 'pair' || source === 'skills'
        ? { view: source, top: dialog.scrollTop }
        : null
  const about = isDorm(i)
    ? b
      ? intro(s, '宿舍地产', s.name, '', 'house') +
        districtLine(g, i) +
        propertyCard(g, i, mine() && g.turn === b.owner && g.phase === 'roll' && !g.managed)
      : estateDetails(g, i, me)
    : activityPreview(g, me, i)
  let controls = ''
  if (!g && mode === 'home')
    controls =
      btn('try' + i, '试玩' + s.name, 'primary') + trialButton(i) + note('独立体验，不计入存档。')
  if (g && g.phase !== 'end' && !(mode === 'local' && active(g).bot))
    controls = travelActions(g, i, me, marks[me], mine())
  if (mine() && g.phase === 'route') {
    if (i === offset(active(g).pos, steps(g))) controls = btn('forward', '顺行前往', 'primary')
    if (i === offset(active(g).pos, -steps(g))) controls = btn('reverse', '逆行前往', 'primary')
  }
  if (mine() && isEvent() && i === active(g).pos) controls = btn('view-event', '继续本站事件', 'primary')
  if (returnTo)
    controls += btn(
      'site-back',
      icon('rewind', 16) +
        { catalog: '返回查楼', area: '返回片区', pair: '返回配对', skills: '返回技能册' }[source],
      'slim',
    )
  modal(about + controls, 'site', () => showSite(i, true))
}
function showDirectory(bus = false, tab = 'special', query = '') {
  catalog = { bus: !!bus && mine() && g.phase === 'roll' && !!active(g).bus, tab, query }
  modal(catalogPage(g, g ? seat() : 0, catalog), 'catalog', refreshStops)
  dialog.scrollTop = 0
}
function refreshStops() {
  const results = $('search-results')
  const html = stopList(g, g ? seat() : 0, catalog.tab, catalog.query, catalog.bus)
  if (results.innerHTML !== html) results.innerHTML = html
}
function showArea(index) {
  areaIndex = index
  modal(areaPage(g, index, g ? seat() : 0, plan()), 'area', () => showArea(index))
}
function showAlbum(tab = 'schools') {
  if (!g) return
  albumTab = tab
  modal(albumPage(g, seat(), tab), 'album', () => showAlbum(tab))
}
function showPair(i) {
  if (!g) return
  pairIndex = i
  modal(pairPage(g, seat(), i), 'pair', () => showPair(i))
}
function showProfile(i) {
  const album = i === seat() ? btn('album-mine', icon('badge') + '查看我的宿舍设施', 'slim') : ''
  modal(profilePage(g, i, mine()) + album, 'profile', () => showProfile(i))
}
function backToSource() {
  const prev = returnTo
  if (!prev) return dismiss()
  if (prev.view === 'catalog') showDirectory(catalog.bus, catalog.tab, catalog.query)
  if (prev.view === 'area') showArea(areaIndex)
  if (prev.view === 'pair') showPair(pairIndex)
  if (prev.view === 'skills') showSkills(true)
  dialog.scrollTop = prev.top
}
function updateMark(index) {
  if (!g || g.phase === 'end' || (busy && mine()) || requested) return
  const who = seat()
  marks[who] = index
  persist()
  dismiss()
  if (!busy) {
    mapTools()
    refreshMap()
    panel.innerHTML = sidebar(g, mode, my, mine(), plan())
  }
  if (index < 0) toast('已取消手动标记')
  else toast('已标记' + sites[index].name + ' · 到达后自动取消')
}
function showBag() {
  const p = g.players[seat()]
  const target = destination(p)
  const mission =
    target < 0
      ? note('完成带有后续线索的挑战，可以解锁跨楼任务。')
      : '<div class="mission">' +
        icon('flag') +
        sites[p.quest].quest +
        '</div>' +
        (p.ride && mine() && g.phase === 'roll'
          ? btn('quest', '乘任务专车去' + sites[target].name, 'primary')
          : '')
  modal(
    label('随身物品', '背包与任务') +
      mission +
      btn(
        'all-skills',
        icon('caps') + '课堂技能 · 剩余 ' + talents.filter((t) => available(p, t)).length + ' 项',
        'skill-strip',
      ) +
      cardKeys
        .map(
          (k) =>
            `<div class="bag-row">${icon(cards[k].icon, 24)}<div><b>${cards[k].name} × ${p[k]}</b><small>${cards[k].use}</small></div></div>`,
        )
        .join('') +
      note('同种道具最多 3 张。满额后每张折算 25 经费。') +
      btn('album', icon('badge') + '打开校园印章册', 'slim'),
  )
}
function showSkills(all) {
  if (!g) return
  modal(talentPage(g, seat(), mine(), all), 'skills', () => showSkills(all))
}
function trialButton(i) {
  const t = talentAt(i)
  return t ? btn('try-skill' + i, icon('caps') + '试用技能 · ' + t.title, 'slim') : ''
}
function trySite(i) {
  const aim = game([player(playerName(), false, settings.skin), player('练习搭档', true)], 6)
  if (!i) {
    aim.players[0].pos = 2
    aim.players[1].pos = 3
  }
  // In a standalone demo a class needs a real host for the optional night session.
  if (!isDorm(i)) {
    aim.dorms[35] = { owner: 1, level: 1, condition: 2 }
    aim.dorms[34] = { owner: 1, level: 2, condition: 3 }
  }
  play(aim, 0, 0, 'bus' + i)
  trial = aim
  renderTrial()
}
function renderTrial() {
  const html =
    trial.turn === 1
      ? label('独立体验', '体验完成') +
        note('正式对局中的经费和道具会保留到下一回合。') +
        btn('close', '回到校园', 'primary')
      : '<span class="trial-tag">独立体验 · 不计分</span>' + eventPage(trial, true)
  const ability =
    trial.phase === 'report' && trial.result.pass && !trial.result.venue
      ? trialButton(active(trial).pos)
      : ''
  modal(html + ability, 'trial')
  if ($('needle')) startMeter(settings.reduced)
}
function profileInputs() {
  if (!$('nick')) return
  settings.name = $('nick').value.trim().slice(0, 9)
  if ($('limit')) settings.rounds = Number($('limit').value)
  if ($('count')) settings.count = Number($('count').value)
  saveSettings(settings)
}
function home() {
  clearTimeout(timer)
  cancelMotion()
  dismiss()
  g = null
  my = 0
  mode = 'home'
  busy = false
  seats = []
  marks = []
  requested = false
  const old = channel
  channel = null
  old?.destroy()
  header()
  mapMode(false)
  panel.innerHTML = startMenu(settings, getSave())
  panel.scrollTop = 0
}
function persist() {
  if (!g) return
  if (mode === 'solo' || mode === 'local') saveTable(mode, g, marks)
}
function paint(changed = false) {
  clearTimeout(timer)
  cancelMotion()
  if (!g) return
  const wasViewing = eventOpen()
  const keepBoard =
    wasViewing &&
    isEvent() &&
    ((g.phase === 'repair' && dialog.querySelector('.puzzle')) ||
      (g.phase === 'lesson' && dialog.querySelector('.prompt')))
  if (dialog.open && reading?.match === g.match && !mine() && g.phase !== 'end') reading.refresh()
  else if (dialog.open && !keepBoard) dismiss()
  requested = false
  busy = true
  header()
  mapTools()
  const finish = () => {
    if (!g) return
    busy = false
    refreshMap()
    if (mine() && g.phase === 'route' && !detailed && $('map').getBoundingClientRect().top < 0)
      $('map').scrollIntoView({ block: 'start', behavior: 'instant' })
    panel.innerHTML = sidebar(g, mode, my, mine(), plan())
    panel.scrollTop = 0
    if (g.phase === 'end') {
      sound('win')
      return
    }
    if (mine() && isEvent()) {
      if (g.move?.seq === g.seq) sound(isDorm(active(g).pos) ? 'house' : 'lesson')
      displayEvent()
    } else if (wasViewing && isEvent() && !mine()) displayEvent(true)
    if (active(g).bot && mode !== 'guest') {
      timer = setTimeout(
        () => act(g.turn, g.seq, auto(g)),
        settings.reduced ? 140 : g.phase === 'lesson' ? 340 : 560,
      )
    }
  }
  if (changed && (g.move?.seq === g.seq || g.phase === 'route')) {
    panel.innerHTML =
      roster(g.players, seat(), mode, g) +
      '<div class="motion-wait">' +
      esc(active(g).name) +
      (g.phase === 'route' ? ' 正在掷骰…' : ' 出发了…') +
      '</div>'
    animate(g, settings, finish)
  } else finish()
}
function broadcast() {
  if (mode !== 'host') return
  for (const l of channel.links)
    if (Number.isInteger(l.seat))
      channel.send({ type: 'state', g, roster: seats, my: l.seat, rounds: settings.rounds }, l)
}
function act(i, seq, key) {
  if (!g || !play(g, i, seq, key)) return
  clearArrived()
  broadcast()
  persist()
  paint(true)
}
function doMove(key) {
  if (sample) {
    const { table } = sample
    const choice = talentOptions(table).find((o) => o.key === key)
    if (!choice) return
    const before = structuredClone(table)
    if (!play(table, 0, table.seq, key)) return
    if (['visit', 'replay'].includes(choice.talent.key)) {
      trial = table
      sample = null
      renderTrial()
    } else {
      modal(rehearsalResult(sample, before, choice), 'skill-result')
      sample = null
    }
    return
  }
  if (trial) {
    if (play(trial, 0, trial.seq, key)) renderTrial()
    return
  }
  if (!g || busy || requested || !mine()) return
  if (!options(g).some((o) => o.key === key && !o.disabled)) {
    toast('当前回合不能执行此操作')
    return
  }
  if (mode === 'guest') {
    requested = true
    channel.send({ type: 'action', key, seq: g.seq, match: g.match })
  } else act(g.turn, g.seq, key)
}
function start() {
  detailed = false
  setZoom(1)
  marks = []
  g = game(seats, settings.rounds)
  persist()
  broadcast()
  paint()
}
function lobby() {
  if (!channel?.ready || !seats.length) return
  header()
  const host = mode === 'host'
  const tip = !host
    ? '已加入房间，等待房主开始游戏。'
    : !channel.online
      ? '正在恢复房间连接，已加入的同学可以继续。'
      : seats.length === 4
        ? '房间已满，可以开始游戏。'
        : '把同一个房间码告诉同学，最多再加入 ' + (4 - seats.length) + ' 人。'
  panel.innerHTML =
    label('好友联机 · ' + settings.rounds + ' 轮', host ? '等待同学加入' : '已加入房间') +
    `<div class="code-pass">
      <div class="pass-heading">${icon('ticket', 21)} <b>房间码</b><small>${host ? '我是房主' : '我是成员'}</small></div>
      <div class="code-line"><input aria-label="房间码" id="room-code" readonly value="${channel.code}" />${btn('copy', icon('copy', 17) + '复制', 'slim')}</div>
      <p>${tip}</p>
    </div>` +
    '<div class="turn-head"><b>房间成员</b><span>' +
    seats.length +
    ' / 4 人</span></div>' +
    roster(seats, my, mode, null) +
    (host
      ? btn(
          'start',
          seats.length < 2 ? '等待至少 1 位同学' : '开始游戏 · ' + seats.length + ' 人',
          'primary',
          seats.length < 2,
        ) + '<small>请保持房主页面打开。开局后停止加入，离线的同学由电脑接管。</small>'
      : '') +
    btn(host ? 'home' : 'quit', host ? '解散房间' : '退出房间', 'link')
  panel.scrollTop = 0
}
function joinPage(code = '', error = '') {
  mode = 'guest'
  header()
  panel.innerHTML =
    label('好友联机 · 2–4 人', '加入房间') +
    '<p>输入房主提供的 6 位数字房间码。</p>' +
    `<div class="code-pass join-pass">
 <label for="code" class="pass-heading">${icon('ticket', 21)} 房间码</label>
 <input id="code" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="join-message" placeholder="000000" value="${esc(code)}" />
 <p role="alert" id="join-message">${esc(error)}</p></div>` +
    btn('join', icon('friends') + '加入房间', 'primary') +
    btn('quit', '返回首页', 'link') +
    '<small>只加入信任的房间，连接时双方可能获知对方的网络地址。</small>'
  panel.scrollTop = 0
  $('code').focus()
  $('code').select()
}
function failedRoom(host, code, message) {
  const old = channel
  channel = null
  old?.destroy()
  dismiss()
  if (!host) {
    joinPage(code, message)
    return
  }
  panel.innerHTML =
    label('好友联机', '创建房间失败') +
    note(esc(message)) +
    btn('host', '重新创建', 'primary') +
    btn('quit', '返回首页', 'link')
}
async function network(host, code = '') {
  mode = host ? 'host' : 'guest'
  header()
  panel.innerHTML =
    label('好友联机', host ? '正在创建房间…' : '正在加入房间…') +
    note(host ? '正在分配 6 位房间码。' : '正在连接房主，请稍候。') +
    btn('quit', '取消', 'link')
  const room = new Room(
    (link, msg) => {
      if (channel !== room) return
      if (host) {
        if (msg.type === 'hello' && link.seat == null) {
          if (msg.version !== version) return room.reject(link, 'version')
          if (g) return room.reject(link, 'started')
          if (seats.length >= 4) return room.reject(link, 'full')
          if (typeof msg.name !== 'string' || msg.name.length > 32) return room.reject(link, 'invalid')
          link.seat = seats.length
          const base = clean(msg.name)
          let name = base,
            n = 2
          while (seats.some((p) => p.name === name)) name = base + '·' + n++
          seats.push(player(name, false, freeSkin(seats, msg.skin)))
          broadcast()
          lobby()
          toast(name + ' 已加入')
        } else if (
          msg.type === 'action' &&
          link.seat != null &&
          g &&
          msg.match === g.match &&
          typeof msg.key === 'string' &&
          msg.key.length < 32
        ) {
          act(link.seat, msg.seq, msg.key)
        }
      } else if (msg.type === 'state') {
        if (!validState(msg) || msg.my === 0) return room.close(link, 'invalid')
        my = msg.my
        seats = msg.roster
        settings.rounds = msg.rounds
        if (msg.g && (!g || g.match !== msg.g.match)) {
          marks = []
          detailed = false
          setZoom(1)
        }
        const changed = !!g && g.match === msg.g?.match && msg.g.seq !== g.seq
        g = msg.g
        clearArrived()
        g ? paint(changed) : lobby()
      }
    },
    (link, open, reason) => {
      if (channel !== room) return
      if (open) {
        if (!host) room.send({ type: 'hello', version, name: playerName(), skin: settings.skin }, link)
        return
      }
      if (!host) {
        const why = roomErrors[reason] || roomErrors.closed
        if (!g) {
          failedRoom(false, code, why)
          return
        }
        home()
        toast(why)
        return
      }
      if (link.seat == null) return
      if (g) {
        seats[link.seat].bot = g.players[link.seat].bot = true
        broadcast()
        paint()
        toast('一位同学离线，电脑已接管')
      } else {
        seats.splice(link.seat, 1)
        for (const l of room.links) if (l.seat > link.seat) l.seat--
        broadcast()
        lobby()
      }
    },
    () => {
      if (host && channel === room && !g) lobby()
    },
  )
  channel = room
  try {
    await room.open(code)
    if (host && channel === room) lobby()
  } catch (err) {
    if (channel === room) failedRoom(host, code, err.message || roomErrors.offline)
  }
}

async function command(key) {
  if (key !== 'strike') sound('tap')
  if (key === 'close') {
    dismiss()
    return
  }
  if (key === 'quit') {
    home()
    return
  }
  if (key === 'home') {
    if (!g && (!channel?.ready || mode === 'guest')) return home()
    modal(
      label('返回校园', !g ? '要解散这个房间吗？' : '要退出当前对局吗？') +
        note(
          mode === 'host'
            ? '房主离开后联机对局会结束。'
            : mode === 'guest'
              ? '退出后将由电脑接管。'
              : '本机自动保留最近一局单人或同屏进度。',
        ) +
        btn('quit', '确认退出', 'primary') +
        btn('close', '继续游戏'),
    )
    return
  }
  if (key === 'sound') {
    settings.sound = !settings.sound
    saveSettings(settings)
    header()
    sound('choose')
    return
  }
  if (key === 'motion') {
    settings.reduced = !settings.reduced
    saveSettings(settings)
    showRules()
    return
  }
  if (key === 'switch-map') {
    if (!busy) mapMode(!detailed)
    return
  }
  if (/^area\d+$/.test(key)) {
    if (!busy) showArea(Number(key.slice(4)))
    return
  }
  if (key === 'go-forward' || key === 'go-reverse') {
    if (mine() && g.phase === 'route') doMove(key.slice(3))
    return
  }
  if (key === 'zoom') {
    setZoom(zoom > 1 ? 1 : 2)
    return
  }
  if (key === 'center') {
    setZoom(2)
    return
  }
  if (key === 'rules') {
    showRules()
    return
  }
  if (key === 'site-back') return backToSource()
  if (key === 'album' || key === 'album-return') return showAlbum(key === 'album' ? 'schools' : albumTab)
  if (/^album-(schools|other|mine)$/.test(key)) return showAlbum(key.slice(6))
  if (/^pair\d+$/.test(key)) return showPair(+key.slice(4))
  if (key === 'unmark') return updateMark(-1)
  if (/^mark\d+$/.test(key)) return updateMark(+key.slice(4))
  if (/^guided\d+$/.test(key) && mine() && g.phase === 'roll' && !busy && !requested) {
    const i = +key.slice(6),
      j = journey(active(g), i)
    if (!j.ticket) return
    marks[seat()] = i
    doMove('step' + j.distance)
    return
  }
  if (key === 'directory') {
    showDirectory()
    return
  }
  if (key.startsWith('busTab-')) {
    showDirectory(true, key.slice(7))
    return
  }
  if (key.startsWith('tab-')) {
    showDirectory(false, key.slice(4))
    return
  }
  if (/^site\d+$/.test(key)) {
    showSite(+key.slice(4))
    return
  }
  if (/^try-skill\d+$/.test(key) && !g && mode === 'home') {
    trial = null
    sample = rehearsal(+key.slice(9), playerName(), settings.skin)
    modal(rehearsalMenu(sample), 'skill-practice')
    return
  }
  if (/^try\d+$/.test(key)) {
    trySite(+key.slice(3))
    return
  }
  if (key === 'log') {
    modal(label('学期记录', '校园动态') + logBook(g, true))
    return
  }
  if (key === 'venues') {
    const state = trial || g
    if (state?.phase === 'report' && (trial || mine())) modal(selectVenue(state), 'venues')
    return
  }
  if (key === 'return-report') {
    trial ? renderTrial() : displayEvent()
    return
  }
  if (key === 'view-event') {
    displayEvent(true)
    return
  }
  if (/^player\d$/.test(key)) {
    showProfile(+key.slice(6))
    return
  }
  if (key === 'bag') {
    showBag()
    return
  }
  if (key === 'abilities' || key === 'all-skills') return showSkills(key === 'all-skills')
  if (key === 'choose') {
    modal(
      label('选点券 · 选定步数后再选方向', '今天想走几格？') +
        '<div class="pick-steps">' +
        [1, 2, 3, 4, 5, 6]
          .map((n) =>
            btn(
              'step' + n,
              die(n, 34) +
                '<span>' +
                routeTo(g, n).site.name +
                ' / ' +
                routeTo(g, -n).site.name +
                '</span>',
            ),
          )
          .join('') +
        '</div>',
    )
    return
  }
  if (key === 'bus') {
    showDirectory(true)
    return
  }
  if (/^confirm\d+$/.test(key)) {
    const i = Number(key.slice(7)),
      state = trial || g
    modal(
      label('出售宿舍', '确认出售' + sites[i].name + '？') +
        note('可获得 ' + sellPrice(state, i) + ' 经费，出售后会失去租金和连片加成。') +
        btn('sell' + i, '确认出售', 'primary') +
        btn(trial ? 'restore-trial' : 'close', '取消'),
      'sell',
    )
    return
  }
  if (key === 'restore-trial') {
    renderTrial()
    return
  }
  if (key === 'strike') {
    const value = hitPosition()
    if (value != null) doMove('hit' + value)
    return
  }
  profileInputs()
  if (/^skin\d$/.test(key)) {
    settings.skin = Number(key.slice(4))
    saveSettings(settings)
    document
      .querySelectorAll('.skin')
      .forEach((el) => el.setAttribute('aria-pressed', el.dataset.action === key))
    $('nick').placeholder = names[settings.skin]
    return
  }
  if (key === 'resume') {
    const save = getSave()
    if (!save) {
      home()
      toast('这局已经结束')
      return
    }
    detailed = false
    setZoom(1)
    mode = save.mode
    g = save.g
    marks = save.marks
    seats = g.players.map((p) => player(p.name, p.bot, p.skin))
    settings.rounds = g.limit
    paint()
    return
  }
  if (key === 'solo' || key === 'local' || key === 'host') {
    mode = key
    seats = [player(playerName(), false, settings.skin)]
    if (key === 'host') {
      return network(true)
    }
    for (let i = 1; i < (key === 'solo' ? 2 : settings.count); i++) {
      const skin = freeSkin(seats, (settings.skin + i) % 4)
      seats.push(player(names[skin], key === 'solo', skin))
    }
    start()
    return
  }
  if (key === 'guest') return joinPage()
  if (key === 'join' && $('code')) {
    const code = normalizeCode($('code').value)
    if (!isCode(code)) {
      $('join-message').textContent = '请输入完整的 6 位数字房间码。'
      $('code').focus()
      return
    }
    return network(false, code)
  }
  if (key === 'copy') {
    const input = $('room-code')
    if (!input) return
    try {
      await navigator.clipboard.writeText(input.value)
      toast('房间码已复制')
    } catch {
      input.select()
      toast(document.execCommand('copy') ? '房间码已复制' : '已选中房间码，请手动复制')
    }
    return
  }
  if (key === 'start' || key === 'again') {
    if (mode !== 'guest' && seats.length >= 2) start()
    return
  }
  doMove(key)
}
panel.addEventListener('input', (e) => {
  if (e.target.id !== 'code') return
  const compact = normalizeCode(e.target.value)
  if (compact !== e.target.value) e.target.value = compact
  $('join-message').textContent = /^\d*$/.test(compact) ? '' : '房间码只能包含数字。'
})
panel.addEventListener('paste', (e) => {
  if (e.target.id !== 'code') return
  const value = normalizeCode(e.clipboardData.getData('text'))
  e.preventDefault()
  if (!isCode(value)) {
    $('join-message').textContent = '请粘贴 6 位数字房间码。'
    return
  }
  e.target.value = value
  $('join-message').textContent = ''
})
panel.addEventListener('keydown', (e) => {
  if (e.target.id === 'code' && e.key === 'Enter' && !e.isComposing) {
    e.preventDefault()
    panel.querySelector('[data-action="join"]')?.click()
  }
})
dialog.addEventListener('input', (e) => {
  if (e.target.id !== 'search-stops' || !catalog) return
  catalog.query = e.target.value
  dialog.querySelector('.search-tabs').hidden = !!catalog.query.trim()
  refreshStops()
  dialog.scrollTop = 0
})
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action],[data-site]')
  if (!el) return
  unlock()
  if (el.dataset.site != null) showSite(+el.dataset.site)
  else
    command(el.dataset.action).catch((err) => {
      toast('操作失败 · ' + (err.message || '请重新连接'))
    })
})
dialog.addEventListener('cancel', () => {
  trial = null
  sample = null
  reading = null
  stopMeter()
})
window.addEventListener('pagehide', () => channel?.send({ type: 'leave' }))
document.addEventListener('keydown', (e) => {
  if (e.repeat) return
  if (e.target.matches('g[data-action]') && ['Enter', ' '].includes(e.key)) {
    e.preventDefault()
    unlock()
    command(e.target.dataset.action).catch(() => toast('当前无法执行，请重新选择'))
  } else if (e.target.matches('[data-site]') && ['Enter', ' '].includes(e.key)) {
    e.preventDefault()
    showSite(+e.target.dataset.site)
  } else if (e.key === ' ' && $('needle') && dialog.open) {
    e.preventDefault()
    command('strike')
  }
})
home()
