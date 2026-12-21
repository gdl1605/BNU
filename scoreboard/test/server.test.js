import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { request as httpRequest } from 'node:http';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { startService } from '../server.mjs';

async function launch(t, custom={}) {
  const DATA_DIR=mkdtempSync(join(tmpdir(),'crow-dash-node-'));
  const options={DATA_DIR,PUBLIC_PORT:0,ADMIN_PORT:0,...custom};
  let service=await startService(options);
  t.after(async()=>{
    await service.close();
    rmSync(DATA_DIR,{recursive:true,force:true});
  });
  async function restart() {
    await service.close();
    service=await startService(options);
    return service;
  }
  return {...service,DATA_DIR,restart};
}
function post(url, data, headers={}) {
  return fetch(url,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(data)});
}
function withHeaders(url,headers) {
  return new Promise((accept,reject)=>{
    const req=httpRequest(url,{headers},res=>{
      res.resume();
      accept(res.statusCode);
    });
    req.on('error',reject);
    req.end();
  });
}

test('startup migrates exactly once, live room and submitted score survive restart',async t=>{
  const {publicURL,DATA_DIR,restart}=await launch(t);
  assert.deepEqual(await (await fetch(publicURL+'/api/health')).json(),
    {ok:true,version:6,rooms:true,leaderboard:true});
  const room=await (await post(publicURL+'/api/room',{action:'create',nick:'甲小鸦'})).json();
  const ticket=await (await post(publicURL+'/api/run',{nick:'甲小鸦',mode:'classic'})).json();
  const result=await post(publicURL+'/api/finish',{...ticket,score:10,elapsedMs:1000,completed:true});
  assert.equal(result.status,201);
  const after=await restart();
  const peer=await (await post(after.publicURL+'/api/room',{action:'join',code:room.code,nick:'乙小鸦'})).json();
  assert.equal(peer.hostId,room.me);
  assert.equal(peer.players.length,2);
  const board=await (await fetch(after.publicURL+'/api/board?mode=classic')).json();
  assert.equal(board.entries[0].score,10);
  const sql=new DatabaseSync(join(DATA_DIR,'crow-dash.sqlite'),{readOnly:true});
  assert.equal(sql.prepare('SELECT count(*) AS n FROM schema_migrations').get().n,3);
  sql.close();
});

test('public API isolates management, ignores spoofed forwarding headers and rejects oversized bodies',async t=>{
  const {publicURL}=await launch(t);
  for (const path of ['/api/admin','/manage','/admin.html','/','/api/board/../admin','/api/%61dmin'])
    assert.equal((await post(publicURL+path,{action:'stats'})).status,404);
  const tooLarge=await post(publicURL+'/api/room',{action:'join',junk:'A'.repeat(2049)});
  assert.equal(tooLarge.status,413);
  assert.equal((await post(publicURL+'/api/room',{action:'create',nick:'叁号鸦'},{Origin:'https://other.example'})).status,403);
  assert.equal((await fetch(publicURL+'/api/board?mode=late',{headers:{Origin:publicURL}})).status,200);
  const publicHealth=await fetch(publicURL+'/api/health');
  assert.equal(publicHealth.headers.has('access-control-allow-origin'),false);
  assert.equal(await withHeaders(publicURL+'/api/health',{Host:'snapulse.cn',Origin:'https://snapulse.cn','X-Forwarded-Proto':'https'}),200);
  // Exercise the per-source counter using only local mock clients.
  t.mock.method(Date,'now',()=>1810000000000);
  for (let i=0;i<80;i++) {
    const response=await post(publicURL+'/api/room',{action:'create',nick:'x'},
      {'cf-connecting-ip':'192.0.2.'+i,'x-real-ip':'192.0.2.100'});
    assert.equal(response.status,400);
  }
  assert.equal((await post(publicURL+'/api/room',{action:'create',nick:'x'},
    {'cf-connecting-ip':'192.0.2.254','x-real-ip':'192.0.2.100'})).status,429);
});

test('local UI rejects cross-origin writes, forged host and all commands on disabled admin CLI',async t=>{
  const {adminURL,publicURL}=await launch(t);
  const page=await fetch(adminURL+'/');
  assert.equal(page.status,200);
  assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);
  assert.equal(page.headers.has('access-control-allow-origin'),false);
  assert.match(await page.text(),/\/manage/);
  assert.equal(await withHeaders(adminURL+'/',{Host:'not-local.example'}),403);
  assert.equal(await withHeaders(adminURL+'/',{Host:'localhost:8234'}),200);
  assert.equal(await withHeaders(adminURL+'/',{'Sec-Fetch-Site':'cross-site'}),403);
  const stats={action:'stats'};
  const manage=adminURL+'/manage';
  for (const headers of [{},{Origin:'null'},{Origin:publicURL},{Origin:'https://other.example'},{Origin:adminURL,'Sec-Fetch-Site':'same-site'}])
    assert.equal((await post(manage,stats,headers)).status,403);
  assert.equal((await post(adminURL+'/api/admin',stats)).status,404);
  assert.equal((await post(adminURL+'/api/room',{})).status,404);
  const reply=await post(manage,stats,{Origin:adminURL});
  assert.equal(reply.status,200);
  assert.equal(reply.headers.has('access-control-allow-origin'),false);
  const data=await reply.json();
  assert(Array.isArray(data.totals));
  assert.equal((await post(manage,{action:'block',nick:'被屏蔽鸦',reason:'测试'},{Origin:adminURL})).status,200);
  assert.equal((await post(publicURL+'/api/room',{action:'create',nick:'被屏蔽鸦'})).status,403);
});

test('explicit CLI credential stays local, server refuses wrong token and browser requests',async t=>{
  const ADMIN_TOKEN=randomBytes(32).toString('hex');
  const auth={Authorization:'Bearer '+ADMIN_TOKEN};
  const {adminURL,publicURL}=await launch(t,{ADMIN_TOKEN});
  const stats={action:'stats'};
  assert.equal((await fetch(adminURL+'/').then(r=>r.text())).includes(ADMIN_TOKEN),false);
  assert.equal((await post(adminURL+'/api/admin',stats,auth)).status,200);
  assert.equal((await post(adminURL+'/api/admin',stats,{...auth,Origin:adminURL})).status,404);
  assert.equal((await post(adminURL+'/api/admin',stats)).status,401);
  assert.equal((await post(publicURL+'/api/admin',stats,auth)).status,404);
});
