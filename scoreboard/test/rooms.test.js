import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/index.js';

function race(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  const migrations = new URL('../drizzle/',import.meta.url);
  for (const file of readdirSync(migrations).filter(f => f.endsWith('.sql')).sort())
    sqlite.exec(readFileSync(new URL(file,migrations),'utf8'));
  const tick = () => new Promise(done => setImmediate(done));
  const db = {prepare(query) {
    const stmt = sqlite.prepare(query);
    return {bind(...args) {
      return {
        async first() { await tick(); return stmt.get(...args) || null; },
        async run() { await tick(); return {meta:{changes:Number(stmt.run(...args).changes)}}; }
      };
    }};
  }};
  let clock = 1800000000000;
  t.mock.method(Date,'now', () => clock);
  const advance = n => {clock += n;};
  const request = async (action, session={}, fields={}) => {
    const {code,token,round} = session;
    const req = new Request('https://scores.example.test/api/room', {
      method:'POST', headers:{'Content-Type':'application/json','Origin':'https://snapulse.cn'},
      body:JSON.stringify({action,code,token,round,...fields})
    });
    const response = await worker.fetch(req,{DB:db});
    const payload = await response.json();
    assert.equal(response.status >= 400,!!payload.error,JSON.stringify(payload));
    return payload;
  };
  const create = (nick='房主鸦') => request('create',{}, {nick});
  const join = (session,nick='赶课鸦') => request('join',{code:session.code},{nick});
  return {sqlite,request,advance,create,join};
}
const arrived = {metres:1560,elapsedMs:96000,hits:2,tokens:6,remainingMs:34000,arrived:true};

test('room admission, restricted start, common seed, progress and departure',async t => {
  const {sqlite,request,advance,create,join} = race(t);
  assert.equal((await create('<script>')).error,'invalid_nickname');
  const a = await create();
  assert.match(a.code,/^\d{6}$/);
  assert.equal(a.round,1);
  assert.equal(a.stage,'lobby');
  assert.equal(a.me,a.hostId);
  assert.equal((await request('start',a)).error,'need_players');
  assert.equal((await request('join',{code:'123'},{nick:'同学'})).error,'invalid_code');
  assert.equal((await join(a,'房主鸦')).error,'nick_in_use');
  const b = await join(a);
  assert.notEqual(a.token,b.token);
  assert.equal(JSON.stringify(b).includes(a.token),false);
  assert.equal(sqlite.prepare('SELECT snapshot FROM race_rooms').get().snapshot.includes(a.token),false);
  assert.equal((await request('start',b)).error,'host_only');
  assert.equal((await request('sync',{...b,token:'f'.repeat(64)})).error,'room_denied');
  const start = await request('start',a);
  assert.equal(start.stage,'countdown');
  assert.equal(start.startAt-start.serverNow,6000);
  assert.equal(start.deadline-start.startAt,160000);
  const peer = await request('sync',b);
  assert.equal(peer.startAt,start.startAt);
  assert.equal(peer.seed,start.seed);
  assert(!('token' in peer));
  assert.equal((await join(a,'第三位')).error,'room_started');
  assert.equal((await request('finish',a,arrived)).error,'room_state');
  advance(6000);
  assert.equal((await request('sync',b)).stage,'running');
  advance(9000);
  await request('sync',b,{metres:100});
  await request('sync',b,{metres:50});
  const observed = await request('sync',a);
  assert.equal(observed.players[1].metres,100);
  assert(!('digest' in observed.players[1]));
  assert.equal((await request('leave',a)).left,true);
  assert.equal((await request('sync',b)).hostId,b.me);
  assert.equal((await request('sync',a)).error,'room_denied');
  await request('leave',b);
  assert.equal((await request('sync',a)).error,'room_missing');
});

test('concurrent joins are capped at six with no duplicate names or lost writes',async t => {
  const {request,create,join} = race(t);
  const a = await create();
  const pair = await Promise.all([join(a,'Runner'),join(a,'rUnner')]);
  assert.equal(pair.filter(x => x.error === 'nick_in_use').length,1);
  const joins = await Promise.all(Array.from({length:12},(_,i)=>join(a,'学友'+i)));
  assert.equal(joins.filter(x => !x.error).length,4);
  assert.equal(joins.filter(x => x.error === 'room_full').length,8);
  const lobby = await request('sync',a);
  assert.equal(lobby.players.length,6);
  assert.equal(new Set(lobby.players.map(p=>p.id)).size,6);
  const starts = await Promise.all([request('start',a),request('start',a)]);
  assert.equal(starts.filter(x => x.error === 'room_state').length,1);
  assert.equal(starts.filter(x=>x.stage==='countdown').length,1);
});

test('room finish validates the clock, isolates friends, ranks, handles retries and resets',async t => {
  const {sqlite,request,advance,create,join} = race(t);
  const a = await create(), b = await join(a), c = await join(a,'投奔早餐');
  await request('start',a);
  advance(22000);
  await request('sync',a); // Keep the original host present before racing the next concurrent heartbeats.
  assert.equal((await request('finish',b,arrived)).error,'invalid_room_result');
  for (let i=0; i<5; i++) {
    advance(18000);
    await Promise.all([a,b,c].map(p=>request('sync',p)));
  }
  assert.equal((await request('finish',b,{...arrived,remainingMs:96000})).error,'invalid_room_result');
  const finish = await Promise.all([
    request('finish',a,arrived),
    request('finish',b,{...arrived,hits:0,remainingMs:42000}),
    request('finish',c,{metres:1140,elapsedMs:80000,hits:10,tokens:0,remainingMs:0,arrived:false})
  ]);
  for (const f of finish) assert(!f.error);
  const done = await request('finish',a,{...arrived,hits:0,remainingMs:42000});
  assert.equal(done.stage,'finished');
  assert.deepEqual(done.players.map(p=>p.rank),[2,1,null]);
  assert.deepEqual(done.players.map(p=>p.status),['arrived','arrived','missed']);
  assert.equal(done.players[0].remainingMs,34000);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM runs').get().n,0);
  assert.equal((await request('rematch',b)).error,'host_only');
  const lobby = await request('rematch',a);
  assert.equal(lobby.stage,'lobby');
  assert.equal(lobby.round,2);
  assert(lobby.players.every(p=>p.status==='waiting' && p.rank===null && p.metres===0));
  assert.equal((await request('finish',b,arrived)).error,'room_state');
  await request('start',{...a,round:2});
  advance(16000);
  assert.equal((await request('sync',b,{metres:52})).players[1].metres,0);
  assert.equal((await request('sync',{...b,round:2},{metres:52})).players[1].metres,52);
});

test('host transfer, countdown cancellation, reconnect, timeout, expiry and stale cleanup',async t => {
  const {sqlite,request,advance,create,join} = race(t);
  const a=await create(), b=await join(a);
  advance(15000);
  await request('sync',b);
  advance(11000);
  const next = await request('sync',b);
  assert.equal(next.hostId,b.me);
  assert.equal(next.players.length,1);
  const c=await join(b,'暑假鸦');
  await request('start',b);
  await request('leave',b);
  const lobby = await request('sync',c);
  assert.equal(lobby.hostId,c.me);
  assert.equal(lobby.stage,'lobby');
  const d=await join(c,'雨天鸦');
  await request('start',{...c,round:lobby.round});
  advance(26000);
  const away=await request('sync',d);
  assert.equal(away.hostId,d.me);
  assert.equal(away.players[0].status,'offline');
  const back=await request('sync',c);
  assert.equal(back.players[0].status,'racing');
  assert.equal(back.hostId,d.me);
  advance(141000);
  const done=await request('sync',d);
  assert.equal(done.stage,'finished');
  assert.equal(done.players[1].status,'missed');
  assert.equal((await request('finish',d,arrived)).error,'room_state');
  advance(1200000);
  assert.equal((await request('sync',d)).error,'room_missing');
  await create();
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM race_rooms').get().n,1);
});

test('blocked nicknames cannot enter rooms',async t => {
  const {sqlite,create,join} = race(t);
  sqlite.prepare("INSERT INTO moderation(target_type,target,disabled,reason,changed_at) VALUES ('nick',?,1,'test',?)").run('违规昵称',Date.now());
  assert.equal((await create('违规昵称')).error,'nickname_unavailable');
  assert.equal((await join(await create(),'违规昵称')).error,'nickname_unavailable');
});

test('six digits are preserved including leading zeroes; collisions are retried', async t => {
  const {create,join,request} = race(t);
  const original = crypto.getRandomValues.bind(crypto);
  const randomInts = [19, 23, 19, 86, 71, 33]; // room, seed, collision, discarded seed, room, seed
  t.mock.method(crypto, 'getRandomValues', view => {
    if (view instanceof Uint32Array && randomInts.length) { view[0] = randomInts.shift(); return view; }
    return original(view);
  });
  const a = await create();
  const b = await create();
  assert.equal(a.code,'000019');
  assert.equal(b.code,'000071');
  assert.equal((await join(a)).code,a.code);
  assert.equal((await join({code:'000009'})).error,'room_missing');
  assert.equal((await join({code:19})).error,'invalid_code');
  assert.equal((await request('sync',b)).players.length,1);
});
