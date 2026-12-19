import { createServer } from 'node:http'
import { randomInt, randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { networkInterfaces } from 'node:os'
import { move, newBoard } from './game.mjs'

const rooms = new Map()
const sessions = new Map()
const types = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml' }
const files = new Set(['index.html','style.css','app.js','sky.js','fox.svg','chute.svg'])
const minutes = [1, 3, 5, 10]

function scores(players) {
  return players.map(({ id, name, board, stream }) => ({
    id, name, online: Boolean(stream), score: board?.score ?? 0,
    max: board ? Math.max(...board.cells) : 0, over: !!board?.over
  }))
}

function state(room, self) {
  const { code, phase, duration, start, end, round, solo, players } = room
  const { cells, moves, last } = self.board || {}
  return {
    now: Date.now(), code, phase, duration, start, end, round, solo,
    me: self.id, host: players[0].id, cells, moves, last,
    players: phase === 'results' ? room.results : scores(players),
    canStart: (solo || players.length >= 2) && players.every(p => p.stream),
    lan: self.local ? lan : undefined,
  }
}

function publish(room) {
  for (const p of room.players) {
    if (p.stream) p.stream.write('data: ' + JSON.stringify(state(room, p)) + '\n\n')
  }
}

function closeRound(room) {
  clearTimeout(room.timer)
  room.results = scores(room.players)
  room.phase = 'results'
  publish(room)
}

function launch(room) {
  const seed = randomInt(2 ** 32)
  room.phase = 'playing'
  room.round++
  room.start = Date.now() + (room.solo ? 0 : 3000)
  room.end = room.start + room.duration * 60000
  for (const p of room.players) p.board = newBoard(seed)
  room.timer = setTimeout(() => closeRound(room), room.end - Date.now())
  publish(room)
}

function remove(room, p) {
  sessions.delete(p.token)
  p.stream?.end()
  room.players.splice(room.players.indexOf(p), 1)
  if (!room.players.length) {
    clearTimeout(room.timer)
    rooms.delete(room.code)
    return
  }
  if (room.phase === 'playing' && room.players.every(p => p.board.over)) closeRound(room)
  else publish(room)
}

function answer(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}

function command(op, data, res, local) {
  const fail = error => answer(res, 400, { error })
  if (op === 'create' || op === 'join') {
    const name = String(data.name ?? '').trim().slice(0, 16)
    if (!name) return fail('请填写选手名')
    let room
    if (op === 'create') {
      if (!minutes.includes(data.duration)) return fail('请选择比赛时长')
      let code
      do { code = String(randomInt(100000, 1000000)) } while (rooms.has(code))
      room = { code, duration: data.duration, solo: !!data.solo, players: [], round: 0, phase: 'lobby' }
      rooms.set(code, room)
    } else {
      room = rooms.get(data.code)
      if (!room || room.solo) return fail('请核对六位房间号')
      if (room.phase === 'playing') return fail('比赛进行中，请在本轮结束后加入')
      if (room.players.length >= 8) return fail('房间已满')
      if (room.players.some(p => p.name === name)) return fail('同名选手已入场，请换个名字')
      if (room.phase === 'results') room.phase = 'lobby'
    }
    const player = { token: randomUUID(), id: randomUUID(), name, local, seen: Date.now() }
    room.players.push(player)
    sessions.set(player.token, { room, player })
    if (room.solo) launch(room)
    else publish(room)
    return answer(res, 200, { token: player.token })
  }

  const session = sessions.get(data.token)
  if (!session) return answer(res, 401, { error: '房间已关闭，请重新加入' })
  const { room, player } = session
  if (op === 'start') {
    if (player !== room.players[0] || room.phase === 'playing') return fail('由房主在准备区开赛')
    if (!room.solo && room.players.length < 2) return fail('等待其他选手加入')
    if (room.players.some(p => !p.stream)) return fail('等待选手连接')
    launch(room)
  } else if (op === 'move') {
    const now = Date.now()
    if (room.phase === 'playing' && room.round === data.round && now >= room.start && now < room.end &&
        typeof data.direction === 'string' && move(player.board, data.direction)) {
      if (room.players.every(p => p.board.over)) closeRound(room)
      else publish(room)
    }
  } else if (op === 'leave') remove(room, player)
  else return fail('操作有误')
  answer(res, 200, {})
}

function subscribe(token, res) {
  const session = sessions.get(token)
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'X-Accel-Buffering': 'no' })
  if (!session) return res.end('event: expired\ndata: {}\n\n')
  const { room, player } = session
  player.stream?.end()
  player.stream = res
  res.on('close', () => {
    if (player.stream !== res) return
    player.stream = null
    player.seen = Date.now()
    publish(room)
  })
  publish(room)
}

// Keep a disconnected player's seat and final score through the current round.
setInterval(() => {
  for (const { room, player } of sessions.values()) {
    if (player.stream) player.stream.write(': pulse\n\n')
    else if (room.phase !== 'playing' && Date.now() - player.seen > 120000) remove(room, player)
  }
}, 15000).unref()

const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  try {
    const url = new URL(req.url, 'http://localhost')
    const path = url.pathname.slice(1) || 'index.html'
    if (req.method === 'GET' && files.has(path)) {
      res.setHeader('Content-Type', types[path.split('.').pop()] + '; charset=utf-8')
      return res.end(await readFile(new URL('./public/' + path, import.meta.url)))
    }
    if (!path.startsWith('api/')) return answer(res, 404, {})
    const op = path.slice(4)
    if (req.method === 'GET' && op === 'events') return subscribe(url.searchParams.get('token'), res)
    if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') return answer(res, 404, {})
    let body = ''
    req.setEncoding('utf8')
    for await (const part of req) {
      body += part
      if (body.length > 4096) return answer(res, 413, { error: '请求过长' })
    }
    command(op, JSON.parse(body), res, req.socket.remoteAddress === '127.0.0.1')
  } catch {
    answer(res, 400, { error: '请求有误' })
  }
})
const port = Number(process.env.PORT || 2048)
const host = process.env.HOST || '0.0.0.0'
const lan = host === '0.0.0.0' && Object.values(networkInterfaces()).flat()
  .find(n => n.family === 'IPv4' && !n.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address))?.address
server.listen(port, host, () => {
  console.log('Skydive 2048 · http://' + (host === '0.0.0.0' ? 'localhost' : host) + ':' + port)
  if (lan) console.log('局域网 · http://' + lan + ':' + port)
})
