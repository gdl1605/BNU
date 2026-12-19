'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
global.window = {};
if (!global.crypto) global.crypto = require('node:crypto').webcrypto;
require('./sync.js');

function setup() {
  let now = 0, seq = 0;
  const sync = window.createRoom(() => now);
  function send(n, type, extras = {}, changes = {}) {
    const uid = n.toString(16).padStart(32,'0');
    const payload = {room:'Bnu123',uid,nick:'同学'+n,x:506,y:1104,dir:'left',day:2,
      time:562.5,ride:'bike',place:'学9楼',style:1,...changes};
    if (type) payload.action = {type, nonce:'n'+(++seq), ...extras};
    const reply = sync(payload);
    assert(!JSON.stringify(reply).includes(uid));
    return reply;
  }
  return {send, advance:ms=>{now+=ms}};
}
test('players share the same map, identities stay scoped, snapshots are immutable', () => {
  const {send} = setup();
  const a = send(1), b = send(2,null,{}, {room:'BNU123'});
  assert.notEqual(a.you, b.you);
  assert.equal(a.players.length,1);
  assert.deepEqual(b.players[0],a.players[0]);
  assert.equal(b.players[0].ride,'bike');
  assert.equal(send(2,null,{}, {room:'room2'}).players.length,1);
  a.events[0].text = 'changed';
  assert.notEqual(send(1).events[0].text,'changed');
});
test('garden needs two watered nights of its owner, harvest is protected', () => {
  const {send} = setup();
  const a = send(1,'plant',{color:2, nonce:'seed'});
  assert.deepEqual(send(1,'plant',{color:2, nonce:'seed'}),a);
  assert.equal(send(1,'next').plots[0].stage,1);
  assert(send(1,'harvest').error);
  const b = send(2,'water',{target:a.you});
  assert.deepEqual(b.plots[0].helpers,[b.you]);
  assert.equal(send(2,'next').plots[0].stage,1);
  assert.equal(send(1,'next',{nonce:'night1'}).plots[0].stage,2);
  send(1,'water',{target:a.you});
  assert.equal(send(1,'next',{nonce:'night1'}).plots[0].stage,2);
  assert.equal(send(1,'next').plots[0].stage,3);
  assert(send(2,'harvest').error);
  assert.equal(send(1,'harvest').plots.length,0);
});
test('one helper, one claim, cancellation only before delivery, nonce replay', () => {
  const {send} = setup();
  const target = send(1,'request',{nonce:'lunch1'}).orders[0].id;
  assert(send(1,'request').error);
  assert(send(1,'fulfill',{target}).error);
  const replies = [2,3,4,5].map(k=>send(k,'fulfill',{target}));
  assert.equal(replies.filter(x=>!x.error).length,1);
  assert.equal(new Set(replies.map(x=>x.orders[0].helper)).size,1);
  assert(send(2,'claim',{target}).error);
  assert(send(1,'cancel').error);
  assert.equal(send(1,'claim',{target}).orders.length,0);
  assert.equal(send(1,'request',{nonce:'lunch1'}).orders.length,0);
  send(1,'request');
  assert.equal(send(1,'cancel').orders.length,0);
});
test('host stays responsive after peers time out, reconnect restores plots', () => {
  const {send,advance} = setup();
  const a = send(1,'plant');
  for(let i=2;i<=8;i++) send(i);
  advance(7900);
  assert(send(9).error);
  assert.equal(send(2).players.length,8);
  advance(100);
  assert.equal(send(2).players.length,1);
  assert.equal(send(9).players.length,2);
  const back = send(1);
  assert.equal(back.you,a.you);
  assert.deepEqual(back.plots,a.plots);
});
test('room validation, safe text, recent eight events', () => {
  const {send} = setup();
  assert(send(1,null,{}, {uid:'abc'}).error);
  assert(send(1,null,{}, {room:'?!'}).error);
  assert(send(1,'plant',{color:5}).error);
  const p = send(1,null,{}, {nick:'<BNU>',x:NaN,dir:{}}).players[0];
  assert.equal(p.nick,'BNU');
  assert.equal(p.x,584);
  for(let i=0;i<30;i++) send(1,'say',{text:'早上好！'});
  const a = send(1,'say',{nonce:'once',text:'你好'});
  assert.equal(a.events.length,8);
  assert.deepEqual(send(1,'say',{nonce:'once',text:'你好'}),a);
  assert.equal(send(2,'say',{nonce:'once',text:'你好'}).events.at(-1).text,'同学2 · 你好');
});
test('室内位置跟随本人，携带外观、方向和步行动画，出门清空', () => {
 const {send}=setup();
 const indoor={name:'dorm',zone:'d8',x:80,y:110,dir:'right',frame:3};
 send(1,null,{}, {style:143,indoor});
 const peer=send(2).players[0];
 assert.equal(peer.style,143);
 assert.deepEqual(peer.indoor,indoor);
 assert.equal(send(1).players[0].indoor,null);
 assert.equal(send(1,null,{}, {indoor:{name:'x'}}).players[0].indoor,null);
 const bad=send(1,null,{}, {indoor:{...indoor,x:Infinity,zone:'<d8>',frame:100}}).players[0].indoor;
 assert.deepEqual(bad,{...indoor,x:184,zone:'d8',frame:0});
});
