import './sky.js'
const $ = id => document.getElementById(id)
const paths = {
  game: 'M9 6h6c4-2 6 2 7 10 0 4-3 4-6 0H8c-3 4-6 4-6 0C3 8 5 4 9 6ZM6 11h4M8 9v4M15 12h.1M18 10h.1',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4 3l-1 2M12 17h.1',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2c0-6 16-6 16 0v2Z',
  hash: 'M5 9h16M3 15h16M10 3 6 21M18 3l-4 18',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  play: 'M5 3v18l16-9Z',
  copy: 'M9 9h12v12H9ZM15 6V3H3v12h3',
  on: 'M3 9h4l5-5v16l-5-5H3ZM16 9q3 3 0 6M19 6q6 6 0 12',
  off: 'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
}
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="' +
  (name === 'game' ? '#ffd452' : 'none') + '" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[name] + '"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon))
const rules = document.querySelector('dialog')
$('help').onclick = () => rules.showModal()
$('ok').onclick = () => rules.close()

let sound = localStorage.skySound !== 'off'
let audio
function beep(freq) {
  if (!sound || !audio) return
  const osc = audio.createOscillator()
  const volume = audio.createGain()
  volume.gain.value = .045
  volume.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + .14)
  osc.type = 'triangle'
  osc.frequency.value = freq
  osc.connect(volume).connect(audio.destination)
  osc.start()
  osc.stop(audio.currentTime + .15)
}
function showSound() {
  $('sound').innerHTML = icon(sound ? 'on' : 'off')
  $('sound').setAttribute('aria-pressed',sound)
}
document.addEventListener('pointerdown', () => { audio ??= new AudioContext() }, {once:true})
$('sound').onclick = () => {
  sound = !sound
  localStorage.skySound = sound ? 'on' : 'off'
  showSound()
  beep(550)
}
showSound()
let notice
function toast(message) {
  clearTimeout(notice)
  $('toast').textContent = message
  $('toast').hidden = false
  notice = setTimeout(() => $('toast').hidden = true, 3200)
}

let model, stream, offset = 0, duration = 3, joining = false
function tab(join) {
  joining = join
  $('create').classList.toggle('active',!join)
  $('join').classList.toggle('active',join)
  $('action').textContent = join ? '加入房间' : '创建房间'
  $('invite').hidden = !join
  $('code').disabled = !join
  $('code').required = join
  $('timing').hidden = join
  $('solo').hidden = join
}
$('create').onclick = () => tab(false)
$('join').onclick = () => tab(true)
$('name').value = localStorage.skyName || ''
$('code').value = new URLSearchParams(location.search).get('room') || ''
tab(!!$('code').value)
for (const el of $('durations').children) el.onclick = () => {
  $('durations').querySelector('.active').classList.remove('active')
  el.classList.add('active')
  duration = Number(el.dataset.min)
}
async function send(op, payload = {}) {
  try {
    const response = await fetch('api/' + op, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({token:sessionStorage.skyToken,...payload})
    })
    const data = await response.json()
    if (response.status === 401) reset()
    if (data.error) toast(data.error)
    else if (response.ok) return data
  } catch { toast('连接中断，请检查网络') }
}

function reset() {
  stream?.close()
  sessionStorage.removeItem('skyToken')
  model = null
  $('race').replaceChildren()
  $('home').hidden = false
  $('arena').hidden = $('leave').hidden = true
  document.body.classList.remove('inside')
  history.replaceState(null,'',location.pathname)
  tab(false)
}
function connect(token) {
  sessionStorage.skyToken = token
  stream = new EventSource('api/events?token=' + token)
  stream.onmessage = event => {
    const previous = model
    model = JSON.parse(event.data)
    offset = model.now - Date.now()
    render(previous)
  }
  stream.addEventListener('expired', () => {
    reset()
    toast('房间已关闭，请重新加入')
  })
  stream.onerror = () => toast('连接中断，正在重连')
}
async function enter(solo) {
  if ($('submit').disabled) return
  const name = $('name').value.trim() || (solo ? '练习生' : '')
  if (!name) return toast('请填写选手昵称')
  $('submit').disabled = $('solo').disabled = true
  const result = await send(joining ? 'join' : 'create', { name, duration, code:$('code').value, solo })
  $('submit').disabled = $('solo').disabled = false
  if (result) {
    if ($('name').value.trim()) localStorage.skyName = name
    connect(result.token)
  }
}
$('entry').onsubmit = e => { e.preventDefault(); enter(false) }
$('solo').onclick = () => enter(true)
$('leave').onclick = async () => {
  if (model?.phase === 'playing' && !confirm('离开将移除本局成绩。确认离开？')) return
  stream?.close()
  await send('leave')
  reset()
}
$('start').onclick = () => send('start')
$('copy').onclick = async () => {
  const invite = new URL('?room=' + model.code, location.href)
  if (model.lan && ['localhost','127.0.0.1'].includes(invite.hostname)) invite.hostname = model.lan
  const url = invite.href
  try { await navigator.clipboard.writeText(url); toast('邀请链接已复制') }
  catch { prompt('复制下方邀请链接', url) }
}

const courses = [
  '力学', '热学', '电磁学', '光学', '原子\n物理', '理论\n力学',
  '电动\n力学', '热力学与\n统计物理', '量子\n力学', '高等\n量子力学', '量子\n场论'
]
function course(value) {
  return courses[Math.log2(value)-1] ?? '量子场论\n×' + value / 2048
}
let physics = localStorage.skyPhysics === 'on'
const numberRules = $('controls').textContent
$('syllabus').textContent = courses.join(' → ').replaceAll('\n','')
function showTheme() {
  document.body.classList.toggle('physics',physics)
  $('physics').setAttribute('aria-pressed',physics)
  $('physics').title = physics ? '切回数字' : '切换到物理课程'
  $('subtitle').textContent = physics ? '物 理 系 练 级 赛' : '限 时 空 降 赛'
  $('bestLabel').textContent = physics ? '最高课程' : '最大数字'
  $('controls').textContent = physics
    ? '用方向键、WASD、屏幕箭头或滑动移动方块。两门相同的课合成下一门。力学从 2 分起，每升一级分值翻倍，合成量子场论得 2048 分。'
    : numberRules
  $('syllabus').hidden = !physics
  if (model?.cells) drawBoard(model)
}
$('physics').onclick = () => {
  physics = !physics
  localStorage.skyPhysics = physics ? 'on' : 'off'
  showTheme()
}
showTheme()

const palette = ['#fff7df','#ffe394','#ffb366','#ff8462','#fc6351','#d44557','#ffc92d','#ffc022','#fa931f','#82efcd','#66e2f6','#b9a2ff']
const cells = Array.from({length:16}, () => {
  const cell = document.createElement('div')
  cell.setAttribute('role','gridcell')
  $('board').append(cell)
  return cell
})
function drawBoard(previous) {
  model.cells.forEach((value,i) => {
    const cell = cells[i]
    cell.className = value ? 'cell tile' : 'cell'
    const label = physics && value ? course(value) : ''
    cell.textContent = label || value || ''
    cell.style.setProperty('--color',palette[Math.min(Math.log2(value)-1,palette.length-1)])
    cell.style.fontSize = label ? (label.length > 6 ? '5cqw' : label.length > 2 ? '6.3cqw' : '7.5cqw')
      : value >= 10000 ? '6cqw' : value >= 1000 ? '7.5cqw' : ''
    cell.style.color = value === 64 ? 'white' : ''
    if (i === model.last && previous?.moves !== model.moves) cell.classList.add('pop')
  })
  const self = model.players.find(p => p.id === model.me)
  if (previous && model.moves > previous.moves) beep(self.score > Number($('points').textContent) ? 710 : 300)
  $('points').textContent = self.score
  $('best').textContent = physics ? course(self.max) : self.max
  $('keys').hidden = model.phase === 'results'
}

function line(tag,text,cls) {
  const el = document.createElement(tag)
  el.textContent = text
  el.className = cls || ''
  return el
}
function standings(lobby) {
  const rows = [...model.players]
  if (!lobby) rows.sort((a,b) => b.score - a.score)
  $('players').replaceChildren()
  rows.forEach((p,i) => {
    const mine = p.id === model.me
    const item = line('li','',mine ? 'me' : '')
    const rank = lobby ? i+1 : rows.findIndex(r => r.score === p.score)+1
    const tag = !p.online ? '离线' : lobby ? (model.host === p.id ? '房主' : '已就位') : p.over ? '锁定' : ''
    item.append(line('b','#' + rank),line('span',p.name + (mine ? '（我）' : ''),'nick'),
      line('small',tag),line('b',lobby ? '' : p.score + ' 分'))
    $('players').append(item)
  })
  $('race').hidden = lobby
  if (lobby) return
  const track = $('race')
  if (track.children.length !== rows.length) {
    track.replaceChildren(...model.players.map((p,i) => {
      const lane = line('div','','lane')
      const flyer = line('div','','flyer' + (p.id === model.me ? ' mine' : ''))
      const img = new Image()
      img.src = document.querySelector('.mascot').src
      img.style.filter = 'hue-rotate(' + (i*55) + 'deg)'
      flyer.append(img,line('b',''))
      lane.append(flyer)
      return lane
    }))
  }
  model.players.forEach((p,i) => {
    const flyer = track.children[i].firstChild
    flyer.style.bottom = (5 + p.score / Math.max(64,rows[0].score) * (track.clientHeight - 68)) + 'px'
    flyer.lastChild.textContent = model.players.length > 4 ? '#' + (rows.findIndex(r=>r.score===p.score)+1) : p.score + 'm'
    flyer.title = p.name + ' · ' + p.score + ' 米'
  })
}

function render(previous) {
  const { solo, phase, players, me, host, code, duration } = model
  const lobby = phase === 'lobby', results = phase === 'results'
  $('home').hidden = true
  $('arena').hidden = $('leave').hidden = false
  document.body.classList.add('inside')
  $('play').hidden = lobby
  $('room').hidden = !lobby
  $('number').textContent = code
  $('title').textContent = lobby ? '等待起跳' : results ? '本局结算' : solo ? '单人练习' : '实时排名'
  $('mode').textContent = duration + ' 分钟' + (solo ? '' : ' · ' + code)
  $('roster').textContent = lobby ? '参赛选手  ' + players.length + ' / 8' : '合并总分'
  $('start').hidden = host !== me || phase === 'playing'
  $('start').disabled = !model.canStart
  $('start').textContent = lobby ? '开始比赛' : '再来一局'
  let info = '方向键移动 · 每得 1 分升高 1 米'
  if (lobby) info = me !== host ? '等待房主开始比赛' : players.length < 2 ? '邀请好友加入，至少 2 人开赛' : '开赛后全员倒数 3 秒'
  if (results) {
    const top = Math.max(...players.map(p => p.score))
    const winners = players.filter(p => p.score === top)
    info = solo ? '练习结束 · ' + top + ' 分' : winners.map(p=>p.name).join('、') + (winners.length > 1 ? ' 并列第一' : ' 获胜')
    if (previous?.phase !== phase) beep(900)
  }
  $('info').textContent = info
  standings(lobby)
  if (!lobby) {
    drawBoard(previous)
    tick()
  }
  if (previous?.phase !== phase) {
    document.activeElement?.blur()
    if (results && innerWidth <= 760) document.querySelector('aside').scrollIntoView()
    else window.scrollTo(0,0)
  }
}

function tick() {
  if (!model?.cells || model.phase === 'lobby') return
  const now = Date.now() + offset
  const left = Math.max(0,Math.ceil((model.end - Math.max(now,model.start))/1000))
  const count = Math.ceil((model.start - now)/1000)
  const over = model.players.find(p=>p.id===model.me).over
  $('clock').textContent = [Math.floor(left/60),left%60].map(n=>String(n).padStart(2,'0')).join(':')
  $('clock').classList.toggle('urgent',left <= 10)
  const mask = $('mask')
  mask.textContent = model.phase === 'results' ? '比赛结束' : count > 0 ? count : over ? '棋盘锁定' : ''
  mask.hidden = !mask.textContent
}
setInterval(tick,100)

let queue = Promise.resolve()
function steer(direction) {
  if (model?.phase !== 'playing' || !$('mask').hidden || rules.open) return
  const { round } = model
  const key = $(direction)
  key.classList.add('held')
  setTimeout(()=>key.classList.remove('held'),110)
  queue = queue.then(() => send('move',{ direction, round }))
}
const directions = ['left','up','down','right']
directions.forEach((d,i) => {
  const button = line('button','')
  button.id = d
  button.setAttribute('aria-label',['左','上','下','右'][i])
  button.innerHTML = icon('arrow')
  button.firstChild.style.transform = 'rotate(' + [180,-90,90,0][i] + 'deg)'
  button.onclick = () => steer(d)
  $('keys').append(button)
})
document.addEventListener('keydown',e => {
  if (e.ctrlKey || e.metaKey || e.altKey || rules.open || model?.phase !== 'playing') return
  const d = {arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down',a:'left',w:'up',s:'down',d:'right'}[e.key.toLowerCase()]
  if (d) { e.preventDefault(); steer(d) }
})
let origin
$('board').onpointerdown = e => {
  origin = e
  $('board').setPointerCapture(e.pointerId)
}
$('board').onpointerup = e => {
  if (origin?.pointerId !== e.pointerId) return
  const dx=e.clientX-origin.clientX, dy=e.clientY-origin.clientY
  if (Math.max(Math.abs(dx),Math.abs(dy)) >= 16) steer(Math.abs(dx)>Math.abs(dy) ? dx<0?'left':'right' : dy<0?'up':'down')
}
if (sessionStorage.skyToken) connect(sessionStorage.skyToken)
