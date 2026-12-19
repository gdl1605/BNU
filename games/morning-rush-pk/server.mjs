import { createServer } from 'node:http';
import { randomInt, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { COUNTDOWN, FINISH, WINDUP, speeds, raceTime, courseFor, newMatch, advanceRace, select } from './duel.mjs';

const rooms = new Map();
const seats = new Map();
const now = () => performance.now() / 1000;

function snapshot(room) {
  const {code, speed, phase, round, match, players} = room;
  return {code, speed, phase, round, match, online:players.map(p => !!p.stream),
    seconds:room.phase === 'lobby' ? 0 : now() - room.start};
}

function broadcast(room) {
  const update = 'data: ' + JSON.stringify(snapshot(room)) + '\n\n';
  for (const p of room.players) p.stream?.write(update);
}

// Both clients submit actions. Only this clock can close a gate or award points.
function advance(room) {
  const t = raceTime(now() - room.start, room.speed);
  const changed = advanceRace(room.match, room.rows, t);
  if (t >= room.rows.at(-1).time + FINISH) {
    room.phase = 'results';
    clearTimeout(room.timer);
    broadcast(room);
  } else if (changed) broadcast(room);
  return t;
}

function schedule(room) {
  if (room.phase !== 'playing') return;
  advance(room);
  if (room.phase !== 'playing') return;
  const next = room.rows[room.match.gate]?.time ?? room.rows.at(-1).time + FINISH;
  room.timer = setTimeout(() => schedule(room), Math.ceil((room.start + next/room.speed - now()) * 1000));
}

function leave(seat) {
  const {room} = seat;
  if (!seats.has(seat.token)) return;
  clearTimeout(room.timer);
  if (seat === room.players[0]) {
    rooms.delete(room.code);
    for (const p of room.players) {
      seats.delete(p.token);
      p.stream?.end('event: closed\ndata: {}\n\n');
    }
  } else {
    room.players.pop();
    seats.delete(seat.token);
    seat.stream?.end();
    room.phase = 'lobby';
    room.match = null;
    broadcast(room);
  }
}

function stream(token, res) {
  res.writeHead(200, {'Content-Type':'text/event-stream', 'X-Accel-Buffering':'no'});
  const seat = seats.get(token);
  if (!seat) return res.end('event: closed\ndata: {}\n\n');
  seat.stream?.end('event: replaced\ndata: {}\n\n');
  seat.stream = res;
  res.on('close', () => {
    if (seat.stream !== res || !seats.has(token)) return;
    seat.stream = null;
    seat.seen = now();
    broadcast(seat.room);
  });
  broadcast(seat.room);
}

// Keep a dropped browser's seat for the same two-minute window as Skydive 2048.
setInterval(() => {
  for (const seat of seats.values()) {
    if (seat.stream) seat.stream.write(': ping\n\n');
    else if (now() - seat.seen > 120) leave(seat);
  }
}, 15000).unref();

function api(op, data, res) {
  const reply = (obj = {}, code = 200) => {
    res.writeHead(code, {'Content-Type':'application/json; charset=utf-8'});
    res.end(JSON.stringify(obj));
  };
  const fail = error => reply({error}, 400);
  if (op === 'create' || op === 'join') {
    let room;
    if (op === 'create') {
      if (!speeds.includes(data.speed)) return fail('请选择比赛倍速');
      let code;
      do { code = String(randomInt(100000,1000000)); } while (rooms.has(code));
      room = {code, speed:data.speed, players:[], phase:'lobby', round:0, match:null};
      rooms.set(code,room);
    } else {
      room = rooms.get(data.code);
      if (!room) return fail('请核对六位邀请码');
      if (room.players.length === 2) return fail('房间已满，两位选手已就位');
    }
    const seat = {token:randomUUID(), room, seen:now()};
    seats.set(seat.token,seat);
    room.players.push(seat);
    return reply({token:seat.token, me:room.players.length-1, code:room.code});
  }
  const seat = seats.get(data.token);
  if (!seat) return reply({error:'房间已关闭，请重新加入'}, 401);
  const {room} = seat;
  const me = room.players.indexOf(seat);
  if (op === 'leave') leave(seat);
  else if (op === 'speed') {
    if (me !== 0 || room.phase === 'playing' || !speeds.includes(data.speed)) return fail('房主可在开赛前设置倍速');
    room.speed = data.speed;
    broadcast(room);
  } else if (op === 'start') {
    if (me !== 0 || room.phase === 'playing') return fail('由房主在准备区开赛');
    if (room.players.length !== 2 || !room.players.every(p => p.stream)) return fail('等待两位选手连接');
    if (!speeds.includes(data.speed)) return fail('请选择比赛倍速');
    room.speed = data.speed;
    room.round++;
    room.phase = 'playing';
    room.match = newMatch(randomInt(2**32));
    room.rows = courseFor(room.match.seed);
    room.start = now() + COUNTDOWN;
    schedule(room);
    broadcast(room);
  } else if (op === 'move') {
    if (room.phase !== 'playing' || data.round !== room.round) return reply();
    const t = advance(room);
    const row = room.rows[room.match.gate];
    if (row && data.gate === room.match.gate && t >= 0 && t < row.time - WINDUP) {
      const before = room.match.sequence;
      select(room.match,me,data.key);
      if (before !== room.match.sequence) broadcast(room);
    }
  } else return fail('未知操作');
  reply();
}

const files = {html:'text/html', js:'text/javascript', json:'application/json', jpg:'image/jpeg',
  glb:'model/gltf-binary', hdr:'application/octet-stream'};
const server = createServer(async (req,res) => {
  res.setHeader('Cache-Control','no-store');
  const url = new URL(req.url,'http://localhost');
  const path = url.pathname;
  if (req.method === 'GET' && path === '/api/events') return stream(url.searchParams.get('token'),res);
  if (req.method === 'POST' && path.startsWith('/api/') && req.headers['content-type'] === 'application/json') {
    let body = '';
    req.setEncoding('utf8');
    for await (const part of req) {
      body += part;
      if (body.length > 4096) return res.writeHead(413).end();
    }
    let data;
    try { data = JSON.parse(body); } catch { return res.writeHead(400).end(); }
    if (!data || typeof data !== 'object') return res.writeHead(400).end();
    return api(path.slice(5), data, res);
  }
  // Local preview; production serves the static bundle via Nginx.
  const file = path === '/' ? 'index.html' : path.slice(1);
  if (req.method === 'GET' && /^(index\.html|scene\.json|assets\/[a-zA-Z0-9_-]+\.(js|glb|jpg|hdr))$/.test(file)) {
    try {
      const bytes = await readFile(new URL('../../dist/'+file, import.meta.url));
      res.setHeader('Content-Type',files[file.split('.').pop()]);
      return res.end(bytes);
    } catch { /* /dist exists only on a preview machine. */ }
  }
  res.writeHead(404).end();
});
const port = Number(process.env.PORT || 2078);
server.listen(port, process.env.HOST || '127.0.0.1', () => console.log('早八双人 PK · http://127.0.0.1:'+port+'/'));