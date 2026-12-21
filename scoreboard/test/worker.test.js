import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker, { expectedClassicDistance } from '../worker/index.js';


function fixture(){
 const sql=new DatabaseSync(':memory:');
 sql.exec(readFileSync(new URL('../drizzle/0000_runs.sql',import.meta.url),'utf8'));
 sql.exec(readFileSync(new URL('../drizzle/0001_score_maintenance.sql',import.meta.url),'utf8'));
 const db={prepare(query){
  const statement=sql.prepare(query);
  return {bind(...p){
   return {first:async()=>statement.get(...p)||null,
    all:async()=>({results:statement.all(...p)}),
    run:async()=>({meta:{changes:Number(statement.run(...p).changes)}})};
  }};
 }};
 const headers={'Content-Type':'application/json','Origin':'https://snapulse.cn'};
 const client=async(path,method='GET',data,headersExtra={},envExtra={})=>{
  const r=await worker.fetch(new Request('https://scores.example.test'+path,{method,headers:{...headers,...headersExtra},body:data===undefined?undefined:JSON.stringify(data)}),{DB:db,...envExtra});
  assert.equal(r.headers.get('Access-Control-Allow-Origin'),null);
  return {status:r.status,data:r.status===204?null:await r.json()};
 };
 const start=async(mode,nick)=>{const r=await client('/api/run','POST',{mode,nick});assert.equal(r.status,201);return r.data;};
 const shift=(id,ms)=>sql.prepare('UPDATE runs SET created_at=created_at-? WHERE id=?').run(ms,id);
 const classic=(ticket,elapsedMs=10000)=>({...ticket,score:Math.floor(expectedClassicDistance(elapsedMs/1000)),elapsedMs,completed:true});
 return {sql,db,client,start,shift,classic};
}
test('classic distance mirrors actual course',()=>{
 // Recorded independently from the published game's course.js.
 for(const [t,d] of [[0,0],[1,10],[10,100],[50,740.5968201754387],[72,1236.322886378827],[90,1665.5271322584576],[100,1909.7257417742228],[500,13423.10645169405],[1000,29238.78872468467],[7200,231396.70832206513]]) assert.ok(Math.abs(d-expectedClassicDistance(t))<1e-5,t);
});
test('Same-origin, anonymous validation and leaderboard result',async ()=>{
 const {start,client,shift,classic}=fixture();
 assert.equal((await client('/api/run','OPTIONS')).status,404);
 assert.equal((await client('/api/run','POST',{mode:'classic',nick:'<img>'})).status,400);
 assert.equal((await client('/api/run','POST',{mode:'bogus',nick:'北师鸦'})).status,400);
 const a=await start('classic','北师鸦');
 const early=await client('/api/finish','POST',classic(a));
 assert.equal(early.data.error,'elapsed_too_fast');
 shift(a.id,12000);
 const spoof=await client('/api/finish','POST',{...classic(a),score:234567});
 assert.equal(spoof.data.error,'score_time_mismatch');
 const unauth=await client('/api/finish','POST',{...classic(a),token:'0'.repeat(64)});
 assert.equal(unauth.status,404);
 const good=await client('/api/finish','POST',classic(a));
 assert.equal(good.status,201);
 assert.equal(good.data.entry.nick,'北师鸦');
 const replay=await client('/api/finish','POST',{...classic(a),score:999});
 assert.equal(replay.status,200);
 assert.equal(replay.data.entry.score,good.data.entry.score);
 const board=await client('/api/board?mode=classic');
 assert.equal(board.data.entries[0].rank,1);
 assert.equal(board.data.entries[0].score,good.data.entry.score);
 assert.equal('token_hash' in board.data.entries[0],false);
 await client('/api/run','DELETE',{id:a.id,token:a.token});
 assert.equal((await client('/api/board?mode=classic')).data.entries.length,0);
});
test('challenge ordering, bounds, completion and dedup',async ()=>{
 const {client,start,shift}=fixture();
 const runs=[
  ['angel','菜鸦',864,72000,4,0,0,0,2],
  ['angel','菜鸦',864,72000,2,0,0,0,5],
  ['angel','小黑',864,72000,0,0,0,0,7],
  ['late','超人鸦',1560,95000,1,7,0,42000,0],
  ['history','集章鸦',900,90000,1,13,5,0,0],
  ['history','另一鸦',900,90000,0,14,4,0,0]
 ];
 for(const [mode,nickname,score,elapsedMs,hits,tokens,pairs,remainingMs,bestCombo] of runs){
  const a=await start(mode,nickname);
  shift(a.id,elapsedMs+1000);
  const r=await client('/api/finish','POST',{...a,score,elapsedMs,hits,tokens,pairs,remainingMs,bestCombo,completed:true});
  assert.equal(r.status,201,JSON.stringify(r.data));
 }
 const angel=(await client('/api/board?mode=angel')).data.entries;
 assert.equal(angel.length,2); assert.equal(angel[0].nick,'小黑');assert.equal(angel[1].hits,2);
 const history=(await client('/api/board?mode=history')).data.entries;
 assert.equal(history[0].nick,'集章鸦');assert.equal(history[1].nick,'另一鸦');
 const late=(await client('/api/board?mode=late')).data.entries;
 assert.equal(late[0].remainingMs,42000);
 const b=await start('history','作弊鸦');shift(b.id,92000);
 assert.equal((await client('/api/finish','POST',{...b,score:900,elapsedMs:90000,tokens:8,pairs:5,completed:true})).status,422);
 assert.equal((await client('/api/finish','POST',{...b,score:900,elapsedMs:90000,tokens:8,pairs:4,completed:false})).status,422);
});
test('rate-limit, body bounds and expiration',async ()=>{
 const {client,start,sql,classic}=fixture();
 for(let i=0;i<8;i++) await start('classic','鸦群鸦');
 assert.equal((await client('/api/run','POST',{mode:'classic',nick:'鸦群鸦'})).status,429);
 assert.equal((await client('/api/run','POST',{mode:'classic',nick:'x'.repeat(2200)})).status,413);
 const a=await start('classic','过期鸦');
 sql.prepare('UPDATE runs SET expires_at=? WHERE id=?').run(Date.now()-1,a.id);
 assert.equal((await client('/api/finish','POST',classic(a))).status,410);
});

test('V5 records survive migration, permissions, moderation, audit and rollback', async ()=>{
 const {sql,client,start,shift,classic}=fixture();
 const key='t'.repeat(64);
 const invoke=(payload,token=key)=>client('/api/admin','POST',payload,{Authorization:'Bearer '+token},{ADMIN_TOKEN:key});
 assert.equal((await client('/api/admin','POST',{action:'stats'})).status,404);
 assert.equal((await invoke({action:'stats'},'u'.repeat(64))).status,401);
 const a=await start('classic','测试一号'), b=await start('classic','测试一号'), c=await start('classic','测试二号');
 for(const [ticket,t] of [[a,16000],[b,10000],[c,12000]]) {
  shift(ticket.id,t);
  assert.equal((await client('/api/finish','POST',classic(ticket,t))).status,201);
 }
 const board=async()=> (await client('/api/board?mode=classic')).data.entries;
 assert.equal((await board())[0].score,classic(a,16000).score);
 assert.equal((await invoke({action:'list',mode:'classic',order:'best',limit:1,offset:1})).data.entries[0].id,c.id);
 const listing=await invoke({action:'list',nick:'测试一号'});
 assert.equal(listing.data.entries.length,2);
 assert.ok(listing.data.entries.every(row=>!('token' in row)&&!('token_hash' in row)));
 assert.equal((await invoke({action:'hide',id:a.id})).status,400);
 const moderate=(action,options)=>invoke({action,...options,reason:'自动测试'});
 assert.equal((await moderate('hide',{id:a.id})).status,200);
 assert.equal((await board())[0].nick,'测试二号');
 assert.equal((await board())[1].score,100);
 assert.equal((await moderate('restore',{id:a.id})).status,200);
 assert.equal((await board())[0].nick,'测试一号');
 const open=await start('classic','测试一号');shift(open.id,10000);
 assert.equal((await moderate('block',{nick:'测试一号'})).status,200);
 assert.equal((await board()).length,1);
 assert.equal((await client('/api/finish','POST',classic(open))).status,403);
 assert.equal((await client('/api/run','POST',{mode:'classic',nick:'测试一号'})).status,403);
 assert.equal((await invoke({action:'blocked'})).data.entries[0].nick,'测试一号');
 assert.equal((await invoke({action:'blocked',nick:'测试二号'})).data.entries.length,0);
 assert.equal((await moderate('unblock',{nick:'测试一号'})).status,200);
 assert.equal((await invoke({action:'blocked'})).data.entries.length,0);
 assert.equal((await board()).length,2);
 const stats=(await invoke({action:'stats'})).data;
 assert.equal(stats.totals[0].submitted,3);
 assert.equal(stats.totals[0].nicknames,2);
 assert.equal(stats.activity.decisions,4);
 assert.equal((await invoke({action:'audit',limit:1,offset:1})).data.events[0].disabled,1);
 assert.equal((await invoke({action:'audit',limit:101})).status,422);
 assert.equal(sql.prepare('SELECT count(*) AS n FROM runs').get().n,4);
});
test('score quota remains effective after deletion and isolated IP requests are capped',async()=>{
 const {start,client}=fixture();
 for(let i=0;i<8;i++){
  const t=await start('classic','原地跑步');
  await client('/api/run','DELETE',{id:t.id,token:t.token});
 }
 assert.equal((await client('/api/run','POST',{mode:'classic',nick:'原地跑步'})).status,429);
 const headers={'cf-connecting-ip':'192.0.2.10'};
 let status;
 for(let i=0;i<121;++i) status=(await client('/api/finish','POST',{},headers)).status;
 assert.equal(status,429);
 assert.equal((await client('/api/finish','POST',{}, {'cf-connecting-ip':'192.0.2.11'})).status,400);
});
test('impossible combinations are rejected, original version entries are retained',async()=>{
 const {start,shift,client,classic}=fixture();
 const a=await start('classic','越界一号');shift(a.id,10000);
 assert.equal((await client('/api/finish','POST',{...classic(a),hits:4})).status,422);
 const angel=await start('angel','越界二号');shift(angel.id,72000);
 assert.equal((await client('/api/finish','POST',{...angel,score:864,elapsedMs:72000,hits:1,bestCombo:50,completed:true})).status,422);
 const late=await start('late','越界三号');shift(late.id,66000);
 assert.equal((await client('/api/finish','POST',{...late,score:1560,elapsedMs:66000,remainingMs:54000,completed:true})).status,422);
});
test('non-destructive migration accepts an existing V5 table and retains prior scores',()=>{
 const sql=new DatabaseSync(':memory:');
 sql.exec(readFileSync(new URL('../drizzle/0000_runs.sql',import.meta.url),'utf8'));
 sql.exec("INSERT INTO runs(id,token_hash,nickname,mode,seed,created_at,expires_at,submitted_at,score,completed) VALUES('x','y','旧鸦','classic',0,10,20,15,123,1)");
 for(const statement of readFileSync(new URL('../drizzle/0001_score_maintenance.sql',import.meta.url),'utf8').split('--> statement-breakpoint')) sql.exec(statement);
 assert.equal(sql.prepare("SELECT score FROM runs WHERE id='x'").get().score,123);
});

test('maintenance CLI rejects non-loopback endpoints before opening an HTTP connection',async()=>{
 const {spawnSync}=await import('node:child_process');
 const {fileURLToPath}=await import('node:url');
 const script=fileURLToPath(new URL('../scripts/admin.mjs',import.meta.url));
 for(const invalid of ['https://example.invalid','http://127.0.0.1.example.invalid','http://localhost@other.invalid','http://127.1','http://[::2]']){
  const r=spawnSync(process.execPath,[script,'stats'],{env:{SCORE_URL:invalid,ADMIN_TOKEN:'a'.repeat(32)},encoding:'utf8'});
  assert.equal(r.status,1);assert.match(r.stderr,/仅接受本机管理地址/);
  assert.ok(!r.stderr.includes('a'.repeat(32)));
 }
});
