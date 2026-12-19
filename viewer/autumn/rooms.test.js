import assert from 'node:assert/strict'
import test from 'node:test'
import {webcrypto} from 'node:crypto'
import {indoorPath} from './interior.js'
import {lesson,lunchRush,liftQueue} from './rules.js'
import {migrate,sunrise,weather} from './life.js'
import {dormScene} from './dorm.js'
import {gardenScene} from './garden.js'
import {liftScene} from './lift.js'
import {diningScene} from './dining.js'
import {bathScene} from './bath.js'
import {classScene} from './classroom.js'

globalThis.window=globalThis
globalThis.crypto??=webcrypto
await import('./sync.js')
await import('./sprites.js')

// Drive the room clock with explicit timestamps. Drawing can run without a DOM.
const noop=()=>{}
const ctx={fillRect:noop,fillText:noop,save:noop,restore:noop,scale:noop,translate:noop,
 beginPath:noop,rect:noop,clip:noop,createRadialGradient:()=>({addColorStop:noop})}
function fixture(time=478){
 const s=migrate({nick:'小叶',home:'d8',day:1,major:0,style:0,time,energy:60,signed:[],
  classes:0,flowers:0,leaves:0,charm:2,meal:false,packed:false,clean:false})
 const opened=[]
 return {s,opened,lesson:lesson(s),peak:lunchRush(s),online:false,say:noop,sound:noop,
  get weather(){return weather(s.day)},changed:noop,open:key=>opened.push(key),exit:()=>opened.push('exit'),
  advance:(minutes,gain=0)=>{s.time+=minutes;s.energy=Math.min(100,Math.max(0,s.energy+gain))}}
}
function action(room,id){
 const spot=room.spots().find(o=>o.id===id)
 assert.ok(spot,room.title+' '+id)
 return spot.run()
}
function key(room,k){
 const tool=room.tools().find(tool=>tool.key===String(k))
 assert.ok(tool&&!tool.disabled,room.title+' key '+k)
 return tool.run()
}
function reachable(room,spot){
 const [x,y]=room.spawn
 const tag=room.title+' '+spot.id
 assert.ok(!room.solid(x,y),tag+' spawn')
 assert.ok(!room.solid(spot.x,spot.y),tag+' destination')
 let last=[x,y]
 for(const [u,v] of indoorPath({x,y},spot.x,spot.y,room.solid)){
  assert.ok(!room.solid(u,v),tag+' blocked')
  assert.ok(Math.max(Math.abs(u-last[0]),Math.abs(v-last[1]))<=2,tag+' jump')
  assert.ok(!room.solid(last[0],v)&&!room.solid(u,last[1]),tag+' corner')
  last=[u,v]
 }
 assert.ok(Math.hypot(last[0]-spot.x,last[1]-spot.y)<2,tag+' path')
}
for(const [name,build,time] of [
 ['寝室',dormScene,440],['教学楼',classScene,480],['教九电梯',liftScene,478],
 ['食堂',diningScene,720],['浴室',bathScene,1320],['花圃',gardenScene,1010]
])test(name+'的所有初始互动点均可由出生点步行到达',()=>{
 const api=fixture(time)
 if(build===liftScene)api.s.queue={n:liftQueue(api.s,api.lesson),i:0}
 const room=build(api),spots=room.spots()
 assert.ok(spots.length)
 for(const spot of spots)reachable(room,spot)
})

test('六格花地松土、播种、装水、浇水，两次过夜后按花色采摘',async()=>{
 const api=fixture(),s=api.s,room=gardenScene(api)
 for(let i=0;i<6;i++){
  const id='bed'+i
  key(room,1);await action(room,id)
  assert.ok(s.tilled[i])
  key(room,2+i%3);await action(room,id)
  assert.equal(s.beds[i].color,i%3)
  assert.equal(s.beds[i].stage,1)
  key(room,5)
  if(i===3){
   await action(room,id);assert.equal(s.beds[i].watered,false)
   await action(room,'pump');assert.equal(s.can,s.canMax)
  }
  await action(room,id);assert.ok(s.beds[i].watered)
  const before=s.can
  await action(room,id);assert.equal(s.can,before)
 }
 assert.equal(s.plot,s.beds[0])
 assert.deepEqual(s.seeds,[1,0,0])
 assert.equal(s.can,0)
 sunrise(s)
 assert.ok(s.beds.every(p=>p.stage===2&&!p.watered))
 for(let i=0;i<6;i++){
  if(!s.can)await action(room,'pump')
  await action(room,'bed'+i)
 }
 sunrise(s)
 assert.ok(s.beds.every(p=>p.stage===3))
 for(let i=0;i<6;i++)await action(room,'bed'+i)
 assert.equal(s.flowers,6);assert.deepEqual(s.bouquet,[2,2,2]);assert.equal(s.charm,8)
 assert.ok(s.beds.every(p=>p===null));assert.equal(s.plot,null)
 key(room,4);await action(room,'seeds');await action(room,'seeds')
 assert.equal(s.seeds[2],1)
 assert.equal(api.weather,'雨')
 key(room,1);await action(room,'bed0')
 key(room,4);await action(room,'bed0')
 assert.ok(s.plot.watered);assert.equal(s.can,0)
})

test('联机花圃跨页互浇，每人只能收自己的花',async()=>{
 const api=fixture(),host=window.createRoom()
 let nonce=0
 function visit(n,type,data={}){
  const req={uid:String(n).padStart(32,'0'),room:'FARM',nick:'小叶'+n}
  if(type)req.action={type,...data,nonce:String(++nonce)}
  const res=host(req);assert.ifError(res.error);return res
 }
 for(let n=2;n<=8;n++)visit(n,'plant',{color:n%3})
 let snap=visit(1)
 Object.assign(api,{online:true,me:()=>snap.you,plots:()=>snap.plots,
  act:async(type,data)=>{snap=visit(1,type,data);return true}})
 const room=gardenScene(api)
 await action(room,'bed0');key(room,3);await action(room,'bed0')
 assert.equal(snap.plots.length,8)
 key(room,5);await action(room,'bed1');await action(room,'sign');await action(room,'bed1')
 assert.ok(snap.plots[0].watered&&snap.plots[5].watered)
 assert.equal(api.s.can,1)
 visit(7,'next');visit(7,'water',{target:snap.plots[5].owner});visit(7,'next')
 snap=visit(1);await action(room,'bed1')
 assert.equal(api.s.flowers,0);assert.equal(snap.plots.length,8)
 await action(room,'bed0');snap=visit(1,'next');await action(room,'pump')
 await action(room,'bed0');snap=visit(1,'next');await action(room,'bed0')
 assert.equal(snap.plots.length,7);assert.deepEqual(api.s.bouquet,[0,1,0])
})

test('经管课两轮定价小游戏，错误报价可以重试，奖励只结算一次',()=>{
 const api=fixture(480),room=classScene(api),s=api.s
 action(room,'card')
 assert.equal(s.signed[0],'已签到');assert.equal(s.charm,2)
 assert.equal(s.time,api.lesson.end);assert.equal(s.classes,1)
 const coins=s.coins
 key(room,3);assert.equal(s.coins,coins)
 // First morning: raise from 3 to 6, then lower from 7 to 2.
 for(const k of [2,2,2,3])key(room,k)
 assert.equal(s.coins,coins)
 const submit=room.tools().find(t=>t.key==='3')
 for(const k of [1,1,1,1,1,3])key(room,k)
 submit.run()
 assert.equal(s.coins,coins+4);assert.equal(s.leaves,1)
 key(room,4);assert.deepEqual(api.opened,['exit'])
})
test('迟到必须持有隐身符，成功入场后扣一张',()=>{
 const api=fixture(481),room=classScene(api),s=api.s
 s.charm=0;action(room,'card');assert.equal(s.classes,0);assert.deepEqual(api.opened,['bag'])
 s.charm=1;action(room,'card');assert.equal(s.charm,0);assert.equal(s.signed[0],'隐身入场')
})
test('教九电梯以前方第六人为分界，每趟两分钟',()=>{
 for(const n of [0,5,6,11,12]){
  const api=fixture(),s=api.s;s.queue={n,i:0}
  const room=liftScene(api),p={x:181,y:139,dir:'up',frame:0}
  action(room,'line')
  for(let i=0;i<=Math.floor(n/6);i++){
   assert.equal(api.opened.length,0)
   room.render(ctx,2.6*(i+1),p)
   assert.equal(s.time,478+2*(i+1))
  }
  assert.deepEqual(api.opened,['class']);assert.equal(s.upstairs,0);assert.equal(s.queue,null)
 }
})
test('调温小游戏检查开放时间，手动调到合适区间并保持水温',()=>{
 const api=fixture(899),room=bathScene(api),s=api.s,p={x:50,y:134,dir:'up',frame:0}
 action(room,'door0');assert.equal(room.locked(),false)
 s.time=900;action(room,'door0')
 room.render(ctx,3,p);assert.ok(room.locked())
 for(let i=0;i<4;i++)key(room,1)
 room.render(ctx,4,p);assert.ok(!s.clean)
 room.render(ctx,4.6,p);assert.ok(s.clean);assert.equal(s.energy,85)
 assert.ok(!room.locked());assert.ok(s.time>=915)
})
