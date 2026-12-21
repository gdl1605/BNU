// Public, anonymous scoreboard for the browser game. No secrets in a game bundle.
const MODES = new Set(['classic','angel','late','history']);
// The schema still recognizes existing v5-format scores from a self-hosted import.
const SEASON = 'v5';
const TTL_MS = 3*60*60*1000;
const BODY_LIMIT = 2048;
const HEADERS = {
 'Cache-Control':'no-store',
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'no-referrer'
};
const sqlOrder = {
 classic:'score DESC,hits ASC,elapsed_ms ASC,submitted_at ASC,id ASC',
 angel:'hits ASC,best_combo DESC,submitted_at ASC,id ASC',
 late:'remaining_ms DESC,elapsed_ms ASC,hits ASC,submitted_at ASC,id ASC',
 history:'pairs DESC,tokens DESC,hits ASC,elapsed_ms ASC,submitted_at ASC,id ASC'
};
class Bad extends Error {
 constructor(status, message) { super(message); this.status=status; }
}
function fail(status,reason) { throw new Bad(status,reason); }
function reply(obj,status=200) { return new Response(JSON.stringify(obj),{status,headers:{...HEADERS,'Content-Type':'application/json; charset=utf-8'}}); }
function secureHex(bytes=16) {
 return Array.from(crypto.getRandomValues(new Uint8Array(bytes)),v=>v.toString(16).padStart(2,'0')).join('');
}
async function hash(str) {
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str))),v=>v.toString(16).padStart(2,'0')).join('');
}
async function body(req) {
 const max = Number(req.headers.get('content-length') || '0');
 if(max > BODY_LIMIT) fail(413,'payload_too_large');
 if(!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) fail(415,'json_required');
 const reader=req.body?.getReader();
 if(!reader) fail(400,'invalid_payload');
 let n=0,parts=[];
 for(;;) {
  const {done,value}=await reader.read();
  if(done) break;
  n+=value.byteLength;
  if(n>BODY_LIMIT) { await reader.cancel(); fail(413,'payload_too_large'); }
  parts.push(value);
 }
 const all=new Uint8Array(n); let offset=0;
 for(const v of parts){all.set(v,offset);offset+=v.length;}
 let parsed;
 try { parsed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(all)); }
 catch { fail(400,'invalid_json'); }
 if(!parsed || typeof parsed!=='object' || Array.isArray(parsed)) fail(400,'invalid_payload');
 return parsed;
}
function mode(value) { if(!MODES.has(value)) fail(400,'invalid_mode'); return value; }
function nick(value) {
 if(typeof value!=='string') fail(400,'invalid_nickname');
 value=value.normalize('NFKC').trim().replace(/ +/g,' ');
 // No markup, links, invisible controls, or whitespace tricks. Chinese and other
 // alphabetic characters, digits, simple nick separators are supported.
 if(Array.from(value).length<2||Array.from(value).length>12||!/[\p{L}\p{N}]/u.test(value)||!(/^[\p{L}\p{N}· _.-]+$/u.test(value))) fail(400,'invalid_nickname');
 return value;
}
function integer(value,min,max,name) {
 if(!Number.isSafeInteger(value)||value<min||value>max) fail(422,'invalid_'+name);
 return value;
}
function ticket(data) {
 if(typeof data.id!=='string'||!/^[0-9a-f]{32}$/.test(data.id)||typeof data.token!=='string'||!/^[0-9a-f]{64}$/.test(data.token)) fail(400,'invalid_ticket');
 return data;
}

// Exact classic track pace, matching course.js. This independently detects
// implausible score/time claims. It does not authenticate input or collisions.
function expectedClassicDistance(t) {
 const ramps=[10,12,14,16,18,19,20,21], offsets=[0,2.4,4.2,-2.4];
 let prev=10;
 for(let i=0;i<=2500;i++){
  const lap=Math.floor((i-8)/4);
  const speed=i<8?ramps[i]:22+8*(1-Math.exp(-lap/11))+1.8*(1-Math.exp(-lap/78))+offsets[(i+(lap%3===2?1:0))%4];
  const rampEnd=.75*(prev+speed), duration=1.5+(100-rampEnd)/speed;
  if(t<=duration) return i*100 + (t<1.5 ? prev*t+(speed-prev)*t*t/3 : rampEnd+(t-1.5)*speed);
  t-=duration;prev=speed;
 }
 return Infinity;
}
function result(data, run, now) {
 const score=integer(data.score,1,260000,'score');
 const elapsedMs=integer(data.elapsedMs,1000,7200000,'elapsedMs');
 const hits=integer(data.hits??0,0,10000,'hits');
 const tokens=integer(data.tokens??0,0,10000,'tokens');
 const pairs=integer(data.pairs??0,0,10000,'pairs');
 const remainingMs=integer(data.remainingMs??0,0,165000,'remainingMs');
 const bestCombo=integer(data.bestCombo??0,0,10000,'bestCombo');
 if(data.completed!==true) fail(422,'run_not_completed');
 if(now-run.created_at+3500<elapsedMs) fail(422,'elapsed_too_fast');
 const near=(a,b,tol=2)=>Math.abs(a-b)<=tol;
 switch(run.mode) {
  case 'classic':
   if(!near(score,Math.floor(expectedClassicDistance(elapsedMs/1000)),2)) fail(422,'score_time_mismatch');
   if(hits>3||tokens||pairs||remainingMs||bestCombo) fail(422,'invalid_classic_metrics');
   break;
  case 'angel':
   if(!near(elapsedMs,72000,100)||!near(score,864,1)||hits>32||bestCombo+hits>50||tokens||pairs||remainingMs>100) fail(422,'invalid_angel_metrics');
   break;
  case 'history':
   if(!near(elapsedMs,90000,100)||!near(score,900,1)||bestCombo||pairs>5||tokens>15||tokens<2*pairs||hits>30||remainingMs>100) fail(422,'invalid_history_metrics');
   break;
  case 'late':
   if(bestCombo||score<1559||score>1560||elapsedMs<69000||elapsedMs>144000||hits>22||tokens>8||pairs||remainingMs<0||remainingMs>100000) fail(422,'invalid_late_metrics');
   // Time begins at two minutes; clocks +3s, hits -4s. Breakfast costs time.
   if(!near(remainingMs,120000-elapsedMs-4000*hits+3000*tokens,150)) fail(422,'invalid_late_clock');
   break;
 }
 return {score,elapsedMs,hits,tokens,pairs,remainingMs,bestCombo,completed:1};
}
function publicRow(row, index) {
 return {
  rank:index===undefined?undefined:index+1,
  nick:row.nickname,
  score:row.score,
  elapsedMs:row.elapsed_ms,
  hits:row.hits,
  tokens:row.tokens,
  pairs:row.pairs,
  remainingMs:row.remaining_ms,
  bestCombo:row.best_combo,
  completed:!!row.completed,
  createdAt:row.submitted_at
 };
}
// Only the trusted edge's connecting-IP header is considered. This bounded,
// minute-long map never persists network addresses in SQLite or logs.
// Scope and globalLimit apply per process. DB permits below separately
// enforce start quotas across restarts, even when a ticket is withdrawn.
const windows = new Map();
function throttle(req,db,scope,now,limit,globalLimit) {
 const minute=Math.floor(now/60000);
 let w=windows.get(scope);
 if(!w || w.minute!==minute) {
  w={minute,total:0,counts:new Map()};
  windows.set(scope,w);
 }
 const source=req.headers.get('cf-connecting-ip');
 const seen=source ? w.counts.get(source)||0 : 0;
 if(seen>=limit || w.total>=globalLimit) fail(429,'try_later');
 ++w.total;
 if(source) w.counts.set(source,seen+1);
}

async function isBlocked(db,name) {
 const row=await db.prepare("SELECT disabled FROM moderation WHERE target_type='nick' AND target=? ORDER BY seq DESC LIMIT 1").bind(name).first();
 return !!row?.disabled;
}
// The only substitutions here are constants defined by this module. Values
// from visitors are either bound parameters or selected from MODES above.
const decision=(type,column)=>`COALESCE((SELECT disabled FROM moderation WHERE target_type='${type}' AND target=${column} ORDER BY seq DESC LIMIT 1),0)`;
const boards=new WeakMap();
const cacheMs=12000;
async function fetchBoard(url,db){
 const m=mode(url.searchParams.get('mode')||'classic');
 const l=url.searchParams.get('limit')??'30';
 if(!/^[1-9]\d?$/.test(l)||Number(l)>50) fail(400,'invalid_limit');
 let cache=boards.get(db);
 if(!cache) { cache=new Map(); boards.set(db,cache); }
 const previous=cache.get(m);
 const now=Date.now();
 if(!previous || previous.expires<=now) {
  // An index supplies contenders in rank order. A second index chooses the
  // first visible run for that nickname, so repeat runs cannot fill a board.
  const sql=`SELECT r.nickname,r.score,r.elapsed_ms,r.hits,r.tokens,r.pairs,
    r.remaining_ms,r.best_combo,r.completed,r.submitted_at
   FROM runs r INDEXED BY ${m}_rank
   WHERE r.mode='${m}' AND r.season=? AND r.completed=1
     AND ${decision('nick','r.nickname')}=0
     AND r.id=(SELECT b.id FROM runs b INDEXED BY ${m}_best
       WHERE b.mode='${m}' AND b.season=r.season AND b.nickname=r.nickname AND b.completed=1
        AND ${decision('score','b.id')}=0
       ORDER BY ${sqlOrder[m]} LIMIT 1)
   ORDER BY ${sqlOrder[m]} LIMIT 50`;
  const records=(await db.prepare(sql).bind(SEASON).all()).results.map(publicRow);
  cache.set(m,{expires:now+cacheMs,records});
 }
 const entries=cache.get(m).records.slice(0,Number(l));
 return reply({mode:m,season:SEASON,entries});
}

async function administration(req,env,now) {
 // No token in query strings or browser forms. The CLI can use a private
 // secret binding or a preprovisioned high-entropy token's digest.
 const secret=env.ADMIN_TOKEN;
 const digest=typeof secret==='string' && secret.length>=32 ? await hash(secret) : env.ADMIN_TOKEN_SHA256;
 if(typeof digest!=='string' || !/^[a-f0-9]{64}$/.test(digest)) fail(404,'not_found');
 const auth=req.headers.get('authorization')||'';
 if(!auth.startsWith('Bearer ') || auth.length<39 || auth.length>520 || await hash(auth.slice(7))!==digest)
  fail(401,'unauthorized');
 const {action,nick:targetNick,id,mode:targetMode,reason,limit=30,offset=0,order}=await body(req);
 const db=env.DB;
 integer(limit,1,100,'limit');
 integer(offset,0,100000,'offset');
 if(action==='stats') {
  const rows=await db.prepare(`SELECT mode, count(*) AS submitted, count(DISTINCT nickname) AS nicknames
   FROM runs WHERE season=? AND completed=1 GROUP BY mode`).bind(SEASON).all();
  const activity=await db.prepare(`SELECT
    (SELECT count(*) FROM score_starts WHERE started_at>=?) AS startsHour,
    (SELECT count(*) FROM runs WHERE completed=1 AND submitted_at>=?) AS submittedHour,
    (SELECT count(*) FROM moderation) AS decisions`).bind(now-3600000,now-3600000).first();
  return reply({season:SEASON,totals:rows.results,activity});
 }
 if(action==='list') {
  let filters='r.completed=1 AND r.season=?';
  const args=[SEASON];
  if(targetMode!=null) { filters+=' AND r.mode=?'; args.push(mode(targetMode)); }
  if(targetNick!=null) { filters+=' AND r.nickname=?'; args.push(nick(targetNick)); }
  if(id!=null) { filters+=' AND r.id=?'; args.push(scoreID(id)); }
  const ordering=order==='best' ? sqlOrder[mode(targetMode)] : 'r.submitted_at DESC,r.id ASC';
  const rows=await db.prepare(`SELECT r.id,r.mode,r.nickname AS nick,r.score,r.elapsed_ms AS elapsedMs,
   r.hits,r.best_combo AS bestCombo,r.tokens,r.pairs,r.remaining_ms AS remainingMs,r.submitted_at AS submittedAt,
   ${decision('score','r.id')} AS hidden,${decision('nick','r.nickname')} AS blocked
   FROM runs r WHERE ${filters} ORDER BY ${ordering} LIMIT ? OFFSET ?`).bind(...args,limit,offset).all();
  return reply({entries:rows.results});
 }
 if(action==='blocked') {
  const name=targetNick==null ? null : nick(targetNick);
  const rows=await db.prepare(`SELECT m.seq,m.target AS nick,m.reason,m.changed_at AS changedAt
   FROM moderation m WHERE m.target_type='nick' AND m.disabled=1 AND (? IS NULL OR m.target=?)
   AND m.seq=(SELECT max(seq) FROM moderation WHERE target_type='nick' AND target=m.target)
   ORDER BY m.seq DESC LIMIT ? OFFSET ?`).bind(name,name,limit,offset).all();
  return reply({entries:rows.results});
 }
 if(action==='audit') {
  const rows=await db.prepare(`SELECT seq,target_type AS type,target,disabled,reason,changed_at AS changedAt
    FROM moderation ORDER BY seq DESC LIMIT ? OFFSET ?`).bind(limit,offset).all();
  return reply({events:rows.results});
 }
 if(!['hide','restore','block','unblock'].includes(action)) fail(400,'bad_action');
 if(typeof reason!=='string'||!reason.trim()||reason.length>100||/[\p{Cc}\p{Cf}]/u.test(reason)) fail(400,'bad_reason');
 const type=(action==='hide'||action==='restore')?'score':'nick';
 const target=type==='score' ? scoreID(id) : nick(targetNick);
 const off=Number(action==='hide'||action==='block');
 if(type==='score' && !await db.prepare('SELECT id FROM runs WHERE id=? AND completed=1 AND season=?').bind(target,SEASON).first()) fail(404,'unknown_score');
 await db.prepare('INSERT INTO moderation(target_type,target,disabled,reason,changed_at) VALUES(?,?,?,?,?)')
  .bind(type,target,off,reason.trim(),now).run();
 boards.delete(db);
 return reply({action,type,target,disabled:!!off,changedAt:now});
}
function scoreID(s) {
 if(typeof s!=='string' || !/^[a-f0-9]{32}$/.test(s)) fail(400,'invalid_score_id');
 return s;
}
async function startRun(req,db,now){
 const data=await body(req), m=mode(data.mode), name=nick(data.nick);
 const id=secureHex(), token=secureHex(32), digest=await hash(token);
 const seed=crypto.getRandomValues(new Uint32Array(1))[0];
 const expiresAt=now+TTL_MS;
 if(await isBlocked(db,name)) fail(403,'nickname_unavailable');
 if(seed%19===0) {
  await db.prepare('DELETE FROM runs WHERE expires_at<? AND submitted_at IS NULL').bind(now).run();
  await db.prepare('DELETE FROM score_starts WHERE started_at<?').bind(now-86400000).run();
 }
 // This statement allocates one rolling-window permit atomically. A withdrawn
 // run never refunds a permit. Restarting the process does not clear this limit.
 const r=await db.prepare(`INSERT INTO score_starts(id,nickname,started_at)
 SELECT ?,?,?
 WHERE (SELECT count(*) FROM score_starts WHERE started_at>=?)<300
 AND (SELECT count(*) FROM score_starts WHERE nickname=? AND started_at>=?)<8
 AND (SELECT count(*) FROM score_starts WHERE nickname=? AND started_at>=?)<100
 `).bind(id,name,now,now-60000,name,now-60000,name,now-86400000).run();
 if(!r.meta.changes) fail(429,'try_later');
 await db.prepare('INSERT INTO runs(id,token_hash,nickname,mode,season,seed,created_at,expires_at) VALUES(?,?,?,?,?,?,?,?)')
  .bind(id,digest,name,m,SEASON,seed,now,expiresAt).run();
 return reply({id,token,seed,expiresAt,nick:name,mode:m},201);
}
async function getTicket(req,db){
 const data=ticket(await body(req));
 const digest=await hash(data.token);
 const run=await db.prepare('SELECT * FROM runs WHERE id=? AND token_hash=? AND season=?').bind(data.id,digest,SEASON).first();
 if(!run) fail(404,'run_not_found');
 return {data,run,digest};
}
async function finishRun(req,db,now){
 const {data,run,digest}=await getTicket(req,db);
 if(run.submitted_at!==null) return reply({accepted:true,alreadyAccepted:true,entry:publicRow(run)});
 if(now>run.expires_at) fail(410,'run_expired');
 if(await isBlocked(db,run.nickname)) fail(403,'nickname_unavailable');
 const value=result(data,run,now);
 const q=await db.prepare(`UPDATE runs SET submitted_at=?,score=?,elapsed_ms=?,hits=?,tokens=?,pairs=?,remaining_ms=?,best_combo=?,completed=?
 WHERE id=? AND token_hash=? AND submitted_at IS NULL AND expires_at>=?`)
 .bind(now,value.score,value.elapsedMs,value.hits,value.tokens,value.pairs,value.remainingMs,value.bestCombo,value.completed,run.id,digest,now).run();
 if(!q.meta.changes) {
  const again=await db.prepare('SELECT * FROM runs WHERE id=? AND token_hash=?').bind(run.id,digest).first();
  if(again?.submitted_at!=null) return reply({accepted:true,alreadyAccepted:true,entry:publicRow(again)});
  fail(409,'finish_conflict');
 }
 boards.get(db)?.delete(run.mode);
 const saved=await db.prepare('SELECT * FROM runs WHERE id=? AND token_hash=?').bind(run.id,digest).first();
 return reply({accepted:true,entry:publicRow(saved)},201);
}
async function removeRun(req,db){
 const data=ticket(await body(req)),digest=await hash(data.token);
 const deleted=await db.prepare('DELETE FROM runs WHERE id=? AND token_hash=?').bind(data.id,digest).run();
 if(deleted.meta.changes) boards.delete(db);
 return reply({removed:true});
}
export default {
 async fetch(req,env) {
  const url=new URL(req.url), path=url.pathname;
  try {
   if(!env.DB) fail(503,'database_unavailable');
   if(req.method==="POST" && path==="/api/room") return await handleRoom(req,env.DB,Date.now());
   const now=Date.now();
   if(req.method==='POST'&&path==='/api/admin') {
    throttle(req,env.DB,'admin',now,30,300);
    return await administration(req,env,now);
   }
   if(req.method==='GET'&&path==='/api/board') {
    throttle(req,env.DB,'board',now,240,6000);
    return await fetchBoard(url,env.DB);
   }
   if(path==='/api/finish'||path==='/api/run') throttle(req,env.DB,'scores',now,120,1800);
   if(req.method==='POST'&&path==='/api/run') return await startRun(req,env.DB,Date.now());
   if(req.method==='POST'&&path==='/api/finish') return await finishRun(req,env.DB,Date.now());
   if(req.method==='DELETE'&&path==='/api/run') return await removeRun(req,env.DB);
   fail(404,'not_found');
  } catch(error) {
   if(error instanceof Bad) return reply({error:error.message,accepted:false},error.status);
   console.error('scoreboard storage error',error?.message);
   return reply({error:'storage_unavailable',accepted:false},503);
  }
 }
};
export {expectedClassicDistance,result};
// Invite-only 早八 rooms. Each small snapshot is committed with a compare-and-swap
// so that concurrent joins, starts and finishes cannot overwrite each other.
const ROOM_TTL = 20 * 60000, ROOM_AWAY = 25000, ROOM_HEARTBEAT = 8000;
const ROOM_ACTIONS = new Set(['create','join','sync','start','finish','rematch','leave']);
const roomRandom = () => crypto.getRandomValues(new Uint32Array(1))[0];
const roomOnline = (p, now) => !p.left && now - p.seen < ROOM_AWAY;
function roomStage(room, now) {
  if (!room.startAt) return 'lobby';
  if (now < room.startAt) return 'countdown';
  return now >= room.deadline || room.players.every(p => p.outcome || p.left)
    ? 'finished' : 'running';
}
function roomReset(room) {
  room.startAt = room.deadline = 0;
  room.round++;
  room.seed = roomRandom();
  room.players = room.players.map(({id, nick, digest, seen}) => ({id, nick, digest, seen, metres:0}));
}
function roomHost(room, now) {
  const active = room.players.filter(p => roomOnline(p,now));
  if (!active.some(p => p.id === room.hostId)) room.hostId = active[0]?.id || null;
}
function roomView(room, now, me, token) {
  const {code, round, seed, startAt, deadline, expiresAt, hostId} = room;
  const stage = roomStage(room, now);
  const top = room.players.filter(p => p.outcome === 'arrived').sort((a,b) =>
    b.remainingMs - a.remainingMs || a.elapsedMs - b.elapsedMs || a.hits - b.hits);
  const players = room.players.map(p => {
    const online = roomOnline(p,now);
    const status = p.outcome || (p.left ? 'left' : !online ? 'offline' : stage === 'finished' ? 'missed'
      : stage === 'running' ? 'racing' : 'waiting');
    const rank = status === 'arrived' ? 1 + top.findIndex(q =>
      q.remainingMs === p.remainingMs && q.elapsedMs === p.elapsedMs && q.hits === p.hits) : null;
    return {id:p.id, nick:p.nick, status, online, metres:p.metres, remainingMs:p.remainingMs ?? 0,
      elapsedMs:p.elapsedMs ?? 0, hits:p.hits ?? 0, tokens:p.tokens ?? 0, rank};
  });
  return reply({code, me, hostId, stage, round, seed, startAt, deadline, serverNow:now, expiresAt, players, token});
}
function roomFinish(data, room, p, now) {
  // Bound client reports with route physics, the shared clock and the game's bonus/penalty rule.
  // These friendly results are never written to the public leaderboard.
  const metres = integer(data.metres, 0, 1560, 'metres');
  const elapsedMs = integer(data.elapsedMs, 1000, 144000, 'elapsedMs');
  const hits = integer(data.hits, 0, 22, 'hits');
  const tokens = integer(data.tokens, 0, 8, 'tokens');
  const remainingMs = integer(data.remainingMs, 0, 144000, 'remainingMs');
  const clock = 120000 - elapsedMs - 4000 * hits + 3000 * tokens;
  if (typeof data.arrived !== 'boolean' || metres < p.metres ||
      elapsedMs > now - room.startAt + 2000 || metres > 1 + 27.3 * elapsedMs / 1000 ||
      Math.abs(remainingMs - Math.max(0,clock)) > 150 ||
      (data.arrived ? metres !== 1560 || elapsedMs < 70000 || clock < -1
                    : remainingMs !== 0 || clock > 150 || clock < -4150)) {
    fail(422,'invalid_room_result');
  }
  Object.assign(p,{metres, elapsedMs, remainingMs, hits, tokens, outcome:data.arrived ? 'arrived' : 'missed'});
}
async function handleRoom(req, db, now) {
  const data = await body(req), {action, code} = data;
  if (!ROOM_ACTIONS.has(action)) fail(400, 'invalid_room_action');
  const entering = action === 'create' || action === 'join';
  if (entering) await throttle(req, db, 'room-entry', now, 80, 900);
  else await throttle(req, db, 'room-play', now, 1200, 9000);
  if (action !== 'create' && (typeof code !== 'string' || !/^[0-9]{6}$/.test(code))) fail(400, 'invalid_code');
  let entrant, token, digest;
  if (entering) {
    const name = nick(data.nick);
    if (await isBlocked(db, name)) fail(403, 'nickname_unavailable');
    token = secureHex(32);
    entrant = {id:secureHex(8), nick:name, digest:await hash(token), seen:now, metres:0};
  } else {
    if (typeof data.token !== 'string' || !/^[a-f0-9]{64}$/.test(data.token)) fail(403,'room_denied');
    digest = await hash(data.token);
    if (action !== 'sync' && action !== 'leave') integer(data.round, 1, 1000000, 'round');
  }

  if (action === 'create') {
    // Bounded expiry sweep; stale entries are also inaccessible before collection.
    await db.prepare('DELETE FROM race_rooms WHERE code IN (SELECT code FROM race_rooms WHERE expires_at<=? ORDER BY expires_at LIMIT 16)').bind(now).run();
    for (let i=0; i<8; i++) {
      const key = String(roomRandom() % 1000000).padStart(6,'0');
      const room = {code:key, round:1, seed:roomRandom(), hostId:entrant.id, startAt:0, deadline:0,
        expiresAt:now+ROOM_TTL, players:[entrant]};
      const created = await db.prepare('INSERT OR IGNORE INTO race_rooms(code,revision,expires_at,snapshot) VALUES(?,?,?,?)')
        .bind(key, secureHex(), room.expiresAt, JSON.stringify(room)).run();
      if (created.meta.changes) return roomView(room, now, entrant.id, token);
    }
    fail(503, 'room_busy');
  }

  for (let retry=0; retry<10; retry++) {
    const row = await db.prepare('SELECT revision,snapshot FROM race_rooms WHERE code=? AND expires_at>?').bind(code,now).first();
    if (!row) fail(404,'room_missing');
    const room = JSON.parse(row.snapshot);
    const stage = roomStage(room, now);
    let me;
    if (action === 'join') {
      if (stage !== 'lobby') fail(409,'room_started');
      room.players = room.players.filter(p => roomOnline(p,now));
      if (!room.players.length) fail(404,'room_missing');
      if (room.players.some(p => p.nick.toLowerCase() === entrant.nick.toLowerCase())) fail(409,'nick_in_use');
      if (room.players.length >= 6) fail(409,'room_full');
      room.players.push(entrant);
      me = entrant;
    } else {
      me = room.players.find(p => p.digest === digest && !p.left);
      if (!me) fail(403,'room_denied');
      if (now-me.seen >= ROOM_HEARTBEAT) me.seen = now;
      if (stage === 'lobby') room.players = room.players.filter(p => roomOnline(p,now));
    }

    roomHost(room, now);
    if ((action === 'start' || action === 'rematch') && me.id !== room.hostId) fail(403,'host_only');
    if (!['join','sync','leave'].includes(action) && data.round !== room.round) fail(409,'room_state');
    if (action === 'start') {
      if (stage !== 'lobby') fail(409,'room_state');
      if (room.players.length < 2) fail(409,'need_players');
      room.startAt = now + 6000;
      room.deadline = room.startAt + 160000;
      room.expiresAt = now + ROOM_TTL;
    } else if (action === 'rematch') {
      if (stage !== 'finished') fail(409,'room_state');
      room.players = room.players.filter(p => roomOnline(p,now));
      roomReset(room);
      room.expiresAt = now + ROOM_TTL;
    } else if (action === 'leave') {
      if (stage === 'lobby' || stage === 'countdown') {
        room.players = room.players.filter(p => p !== me);
        if (stage === 'countdown' && room.players.length < 2) roomReset(room);
      } else {
        me.left = true;
      }
      roomHost(room, now);
    } else if (action === 'finish' && !me.outcome) {
      if (stage !== 'running') fail(409, 'room_state');
      roomFinish(data, room, me, now);
      me.seen = now;
    } else if (action === 'sync' && data.round === room.round && stage === 'running' && !me.outcome && data.metres !== undefined) {
      const metres = integer(data.metres, 0, 1560, 'metres');
      const possible = Math.floor((now - room.startAt + 2000) * 27.3 / 1000);
      if (metres > me.metres && metres <= possible) {
        me.metres = metres;
        me.seen = now;
      }
    }

    const snapshot = JSON.stringify(room);
    if (snapshot !== row.snapshot) {
      const remove = room.players.every(p => p.left);
      const saved = remove
        ? await db.prepare('DELETE FROM race_rooms WHERE code=? AND revision=?').bind(code,row.revision).run()
        : await db.prepare('UPDATE race_rooms SET snapshot=?,revision=?,expires_at=? WHERE code=? AND revision=?')
          .bind(snapshot,secureHex(),room.expiresAt,code,row.revision).run();
      if (!saved.meta.changes) continue;
    }
    return action === 'leave' ? reply({left:true}) : roomView(room, now, me.id, token);
  }
  fail(503,'room_busy');
}
