import {
  game,
  sites,
  player,
  names,
  colors,
  rent,
  options,
  play,
  score,
  auto,
  effect,
  validState,
} from './dice/game.js'
import { board, pieces } from './dice/map.js'
import { Room, clean } from './dice/room.js'
const $ = (id) => document.getElementById(id)
const panel = $('panel'),
  detail = $('detail')
let g = null,
  mode = 'home',
  roster = [],
  my = 0,
  nickname = '',
  rounds = 12,
  sound = true,
  busy = false,
  timer,
  toastTimer,
  anim = 0,
  channel = null,
  ac
const dice = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅']
let invite = location.hash.startsWith('#join=') ? location.hash.slice(6) : ''
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const button = (key, text, cls = '', disabled = false) =>
  '<button class="' +
  cls +
  '" data-action="' +
  key +
  '" ' +
  (disabled ? 'disabled' : '') +
  '>' +
  text +
  '</button>'
const title = (k, h) => '<span class="eyebrow">' + k + '</span><h2>' + h + '</h2>'
const hint = (t) => '<p>' + t + '</p>'
function toast(t) {
  $('toast').textContent = t
  $('toast').hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => ($('toast').hidden = true), 3600)
}
function beep(hz = 450) {
  if (!sound || !ac) return
  const o = ac.createOscillator(),
    gain = ac.createGain()
  o.type = 'sine'
  o.frequency.value = hz
  gain.gain.setValueAtTime(0.06, ac.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.18)
  o.connect(gain).connect(ac.destination)
  o.start()
  o.stop(ac.currentTime + 0.2)
}
function modal(html) {
  detail.innerHTML = '<button id="close" class="close" aria-label="关闭">×</button>' + html
  $('close').onclick = () => detail.close()
  detail.showModal()
}
function showSite(i) {
  const s = sites[i],
    c = g?.clubs[i]
  modal(
    title('校园散步 · ' + (i + 1) + ' / ' + sites.length, s.name) +
      '<h3>' +
      s.title +
      '</h3>' +
      hint(s.story) +
      s.options
        .map((o) => '<div class="option">' + o.label + '<small>' + effect(o) + '</small></div>')
        .join('') +
      hint(
        s.cost
          ? '创办社团需 ' + s.cost + ' 经费，每次来访收入 ' + rent(s, 1) + '。扩建后收入翻倍。'
          : '公共地点，可自由停留。',
      ) +
      (c ? hint('社团归属 · ' + esc(g.players[c.owner].name) + ' / ' + c.level + ' 级') : ''),
  )
}
$('board').innerHTML = board()
$('help').onclick = () =>
  modal(
    title('游戏指南', '怎样成为学期之星？') +
      hint(
        '每人带着 560 经费和 1 张单车券出发。掷骰走格，骑车可在掷骰前决定多走 2 格。绕校一圈领 180 经费。',
      ) +
      hint(
        '停在楼前，先参加该楼的专属剧情，再决定是否创办社团。其他玩家来访会给你活动费，扩建后翻倍。经费不足只付现有余额，仍可继续游戏。',
      ) +
      hint('所有人完成约定轮数后，总分最高者获胜。总分 = 余额 + 社团投入 + 学分 × 35。相同分数并列。') +
      hint(
        '联机由房主的浏览器主持，邀请链接每人一条，双方保持页面打开。网络不支持直连时可以选择同屏对局。',
      ) +
      '<small>校园布局改编自 Xiang-Sanshan 的 <a target="_blank" rel="noopener" href="https://github.com/Xiang-Sanshan/bnu-jingshi-blender">《风过木铎》v2</a> · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>。地点间距与路线为棋盘玩法调整，剧情虚构。</small>',
  )
$('sound').onclick = () => {
  sound = !sound
  $('sound').textContent = '音效 ' + (sound ? '开' : '关')
  beep()
}
$('zoom').onclick = () => {
  const z = $('map').classList.toggle('zoom')
  $('zoom').textContent = z ? '还原地图' : '放大地图'
}
$('home').onclick = () =>
  modal(
    title('退出本局', '要返回首页吗？') +
      hint(mode === 'host' ? '房主离开后联机对局将结束。' : '本局进度将不会保存。') +
      button('quit', '确认退出', 'primary'),
  )
function home() {
  clearTimeout(timer)
  anim++
  busy = false
  g = null
  my = 0
  mode = 'home'
  roster = []
  const old = channel
  channel = null
  if (old) old.destroy()
  $('meta').textContent = '北京师范大学 · 海淀校园'
  $('home').hidden = true
  $('bubble').hidden = true
  pieces({ clubs: {}, players: [] })
  panel.innerHTML =
    '<div class="entry">' +
    title('新学期 · 海淀校园', '今天，去哪栋楼？') +
    hint('掷骰环游校园，经营你的社团。和同学一起争当学期之星。') +
    '<label>你的昵称<input id="nick" maxlength="9" placeholder="小满" autocomplete="nickname" value="' +
    esc(nickname) +
    '"></label><div class="row"><label>轮数<select id="limit"><option value="6">6 轮 · 速玩</option><option selected value="12">12 轮 · 标准</option><option value="20">20 轮 · 长局</option></select></label><label>同屏人数<select id="count"><option>2</option><option>3</option><option>4</option></select></label></div>' +
    (invite ? button('answer', '接受好友邀请', 'primary') : '') +
    button('host', '创建联机房间', 'primary') +
    '<div class="row">' +
    button('solo', '单人练习') +
    button('local', '同屏对战') +
    '</div>' +
    button('guest', '已有邀请？加入房间', 'link') +
    '<small>2–4 人联机 · 点击地图上的建筑看剧情</small></div>'
}
function list() {
  return (
    '<div class="roster">' +
    (g ? g.players : roster)
      .map(
        (p, i) =>
          '<div class="person ' +
          (g?.turn === i ? 'active' : '') +
          '" style="--color:' +
          colors[i] +
          '"><b>' +
          (i + 1) +
          '</b><strong>' +
          esc(p.name) +
          (p.bot ? ' · 电脑' : my === i && mode !== 'local' ? ' · 我' : '') +
          '</strong>' +
          (g
            ? '<span>' + p.cash + ' 经费　' + p.star + ' 学分</span>'
            : '<span>' + (i ? '已加入' : '房主') + '</span>') +
          '</div>',
      )
      .join('') +
    '</div>'
  )
}
function action(key) {
  if (!g || busy || g.phase === 'end' || g.players[g.turn].bot || (mode !== 'local' && g.turn !== my))
    return
  if (mode === 'guest') channel.send({ type: 'action', seq: g.seq, key })
  else act(g.turn, g.seq, key)
}
function broadcast() {
  if (mode === 'host')
    for (const l of channel.links)
      if (Number.isInteger(l.seat)) channel.send({ type: 'state', g, roster, my: l.seat, rounds }, l)
}
function act(i, seq, key) {
  // Peers may have reduced motion enabled. Only the acting client waits for animation.
  if (!g || !play(g, i, seq, key)) return
  broadcast()
  paint(true)
}
function start() {
  if (mode === 'host' && channel.pending && channel.pending.seat == null) {
    channel.close(channel.pending)
    channel.pending = null
  }
  g = game(roster, rounds)
  $('home').hidden = false
  broadcast()
  paint()
}
function paint(changed = false) {
  clearTimeout(timer)
  if (!g) return
  const stamp = ++anim
  const m = g.move
  if (changed && m && m.seq === g.seq && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    busy = true
    panel.innerHTML =
      list() +
      '<div class="wait"><div class="rolling">' +
      dice[g.die - 1] +
      '</div>' +
      esc(g.players[m.i].name) +
      ' 前进 ' +
      m.steps +
      ' 格</div>'
    $('bubble').hidden = false
    $('bubble').textContent = dice[g.die - 1] + '　' + m.steps + ' 格'
    let step = 0
    function tick() {
      if (stamp !== anim) return
      pieces(g, { i: m.i, pos: (m.from + step) % sites.length })
      beep(330 + step * 53)
      if (step++ < m.steps) timer = setTimeout(tick, 145)
      else
        timer = setTimeout(() => {
          busy = false
          paint()
        }, 190)
    }
    tick()
    return
  }
  busy = false
  $('bubble').hidden = true
  pieces(g)
  $('meta').textContent =
    '第 ' +
    g.round +
    ' / ' +
    g.limit +
    ' 轮　·　' +
    { host: '联机房主', guest: '联机对战', solo: '单人练习', local: '同屏对战' }[mode]
  if (g.phase === 'end') {
    const rank = g.players
      .map((p, i) => ({ ...p, total: score(g, i) }))
      .sort((a, b) => b.total - a.total)
    panel.innerHTML =
      title(
        '学期结算',
        '学期之星 · ' +
          rank
            .filter((p) => p.total === rank[0].total)
            .map((p) => esc(p.name))
            .join('、'),
      ) +
      rank
        .map(
          (p) =>
            '<div class="option">' +
            esc(p.name) +
            '　' +
            p.total +
            ' 分<small>经费 ' +
            p.cash +
            ' · 学分 ' +
            p.star +
            ' · 社团投入 ' +
            (p.total - p.cash - 35 * p.star) +
            '</small></div>',
        )
        .join('') +
      (mode === 'guest' ? hint('等待房主开始下一局') : button('again', '再来一局', 'primary')) +
      button('quit', '返回首页')
    beep(880)
    return
  }
  const p = g.players[g.turn],
    s = sites[p.pos],
    c = g.clubs[p.pos]
  const mine = !p.bot && (mode === 'local' || my === g.turn)
  let html =
    list() +
    '<section class="turn" style="--color:' +
    colors[g.turn] +
    '">' +
    title(
      '轮到 ' + esc(p.name) + '　·　' + s.name,
      g.phase === 'roll'
        ? '下一站，出发！'
        : g.phase === 'story'
          ? s.title
          : c
            ? '扩建社团？'
            : '在这里创办社团？',
    )
  html += hint(
    g.phase === 'roll'
      ? '单车券 × ' + p.bike + '　·　当前总分 ' + score(g, g.turn)
      : g.phase === 'story'
        ? s.story
        : '有同学来访时收取 ' + rent(s, c ? 2 : 1) + ' 经费。投入将计入期末总分。',
  )
  if (mine)
    html += options(g)
      .map((o, i) =>
        button(
          o.key,
          (o.key === 'roll' ? '⚄　' : '') +
            o.label +
            (effect(o) ? '<small>' + effect(o) + '</small>' : ''),
          i ? '' : 'primary',
          o.disabled,
        ),
      )
      .join('')
  else html += hint(p.bot ? '电脑正在思考…' : '等待 ' + esc(p.name) + ' 操作…')
  html +=
    '</section><div class="log"><h3>校园动态</h3>' +
    g.log
      .slice(0, 3)
      .map((v) => '<p>' + esc(v) + '</p>')
      .join('') +
    '</div>'
  panel.innerHTML = html
  if (p.bot && mode !== 'guest') timer = setTimeout(() => act(g.turn, g.seq, auto(g)), 720)
}
const field = (id, txt, val = '', readonly = false) =>
  '<label>' +
  txt +
  '<textarea id="' +
  id +
  '" rows="2" spellcheck="false" ' +
  (readonly ? 'readonly' : '') +
  '>' +
  esc(val) +
  '</textarea></label>'
function lobby() {
  $('home').hidden = false
  $('meta').textContent = '联机大厅　·　' + rounds + ' 轮'
  panel.innerHTML =
    title('好友对战 · ' + roster.length + ' / 4', '课前集合') +
    list() +
    (mode === 'host'
      ? button('start', '开始游戏', 'primary', roster.length < 2) +
        (roster.length < 4 ? button('offer', '邀请一位同学') : '') +
        hint('每人一条专属邀请。开局后离线的同学由电脑接管。')
      : hint('已连接，等待房主开局。'))
}
function setupNetwork(host) {
  mode = host ? 'host' : 'guest'
  $('home').hidden = false
  const room = new Room(
    (link, msg) => {
      if (channel !== room) return
      if (host) {
        if (msg.type === 'hello' && link.seat == null && !g && roster.length < 4) {
          link.seat = roster.length
          const name = clean(msg.name)
          const duplicate = roster.some((p) => p.name === name)
          roster.push(player(duplicate ? name + '·' + (link.seat + 1) : name))
          broadcast()
          lobby()
          toast('同学已加入')
        } else if (msg.type === 'action' && link.seat != null && typeof msg.key === 'string')
          act(link.seat, msg.seq, msg.key)
      } else if (msg.type === 'state') {
        if (!validState(msg)) {
          room.close(link)
          return
        }
        my = msg.my
        roster = msg.roster
        rounds = msg.rounds
        const changed = !!g && msg.g?.seq !== g.seq
        g = msg.g
        g ? paint(changed) : lobby()
      }
    },
    (link, open) => {
      if (room !== channel) return
      if (open) {
        if (!host) room.send({ type: 'hello', name: nickname }, link)
        return
      }
      if (!host) {
        home()
        toast('连接已断开，请重新获取邀请')
        return
      }
      if (link.seat == null) return
      if (g) {
        roster[link.seat].bot = g.players[link.seat].bot = true
        broadcast()
        paint()
        toast('一位同学掉线，电脑已接管')
      } else {
        roster.splice(link.seat, 1)
        for (const l of room.links) if (l.seat > link.seat) l.seat--
        broadcast()
        lobby()
      }
    },
  )
  channel = room
}
async function offer() {
  const room = channel
  panel.innerHTML = title('联机邀请', '正在准备邀请…') + hint('正在收集直连地址，请稍候。')
  const url = await room.offer()
  if (channel !== room) return
  panel.innerHTML =
    title('邀请一位同学', '发送邀请，粘贴回执') +
    field('copy', '① 将链接单独发给好友', url, true) +
    button('copy', '复制邀请链接') +
    field('reply', '② 粘贴好友返回的回执码') +
    button('accept', '连接好友', 'primary') +
    button('lobby', '返回大厅', 'link') +
    '<small>双方保持页面打开。邀请中含网络连接信息，请仅发给信任的人。</small>'
}
async function command(key) {
  if (!ac && window.AudioContext) ac = new AudioContext()
  if (ac?.state === 'suspended') ac.resume().catch(() => {})
  beep()
  if ($('nick')) {
    nickname = clean($('nick').value.trim() || names[0])
    rounds = Number($('limit').value)
  }
  if (key === 'quit') {
    detail.close()
    invite = ''
    if (location.hash) history.replaceState(null, '', location.pathname)
    home()
    return
  }
  if (key === 'solo' || key === 'local') {
    mode = key
    roster = names
      .slice(0, key === 'solo' ? 2 : Number($('count').value))
      .map((n, i) => player(i ? n : nickname, !!i && key === 'solo'))
    start()
    return
  }
  if (key === 'host') {
    roster = [player(nickname)]
    setupNetwork(true)
    lobby()
    return
  }
  if (key === 'offer') return offer()
  if (key === 'lobby') {
    if (channel.pending?.seat == null && channel.pending) {
      channel.close(channel.pending)
      channel.pending = null
    }
    lobby()
    return
  }
  if (key === 'guest') {
    $('home').hidden = false
    panel.innerHTML =
      title('好友邀请', '加入房间') +
      field('code', '粘贴房主发来的邀请链接', invite) +
      button('answer', '生成回执码', 'primary') +
      button('quit', '返回首页')
    return
  }
  if (key === 'answer') {
    const code = $('code')?.value || invite
    if (!code) throw Error('请先粘贴邀请链接')
    setupNetwork(false)
    const room = channel
    panel.innerHTML = title('联机邀请', '正在生成回执…')
    const reply = await room.answer(code)
    if (room !== channel) return
    panel.innerHTML =
      title('最后一步', '把回执发给房主') +
      field('copy', '回执码', reply, true) +
      button('copy', '复制回执码', 'primary') +
      hint('等待房主粘贴回执并连接。请保持页面打开。') +
      button('quit', '取消')
    return
  }
  if (key === 'accept') {
    await channel.accept($('reply').value)
    toast('正在直连，请保持双方页面打开')
    return
  }
  if (key === 'copy') {
    const input = $('copy')
    input.select()
    try {
      await navigator.clipboard.writeText(input.value)
      toast('已复制')
    } catch {
      toast(document.execCommand('copy') ? '已复制' : '请手动复制已选中的内容')
    }
    return
  }
  if (key === 'start' || key === 'again') {
    if (mode !== 'guest' && roster.length >= 2) start()
    return
  }
  action(key)
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action],[data-site]')
  if (!el) return
  if (el.dataset.site != null) showSite(Number(el.dataset.site))
  else
    command(el.dataset.action).catch((err) => {
      if (['offer', 'answer'].includes(el.dataset.action)) {
        if (mode === 'host') lobby()
        else home()
      }
      toast('操作失败 · ' + (err.message || '请重新连接'))
    })
})
window.addEventListener('pagehide', () => channel?.send({ type: 'leave' }))
document.addEventListener('keydown', (e) => {
  if (e.target.matches('[data-site]') && ['Enter', ' '].includes(e.key)) {
    e.preventDefault()
    showSite(Number(e.target.dataset.site))
  }
})
home()
