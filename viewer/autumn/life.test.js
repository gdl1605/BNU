import test from 'node:test'
import assert from 'node:assert/strict'
import {migrate,weather,sunrise,exchange,updateRewards,whereabouts,subjects,available} from './life.js'
import {newStudent} from './rules.js'
globalThis.window=globalThis
await import('./plan.js')
const init=()=>newStudent('小叶',1,0,'d8')

test('旧版进度兼容，已浇花苞隔夜开花，再读档不重复发放',()=>{
 const old={...init(),day:3,alarm:false,signed:['隐身入场'],charm:4,classes:5,flowers:2,leaves:9,stars:21,plot:{watered:true,color:2,stage:2},packed:true}
 const s=migrate(structuredClone(old))
 for(const [k,v] of Object.entries(old))assert.deepEqual(s[k],v)
 assert.deepEqual(s.bouquet,[2,0,0])
 s.coins=17;s.seeds=[1,1,1]
 sunrise(s)
 const back=migrate(JSON.parse(JSON.stringify(s)))
 assert.equal(back.beds[0].stage,3)
 assert.equal(back.beds[0].color,2)
 assert.equal(back.coins,17)
 assert.deepEqual(back.seeds,[1,1,1])
 assert.equal(back.plot,back.beds[0])
})
test('雨水浇花，干土停长，前一天有熬夜或洗澡会影响次日状态',()=>{
 const s=migrate(init())
 s.beds[2]={stage:1,watered:false,color:2}
 s.time=1400;sunrise(s);assert.equal(s.tired,true)
 let low=s.energy
 s.clean=true;sunrise(s)
 assert.equal(weather(s.day),'雨')
 assert.equal(s.beds[2].stage,1);assert.equal(s.beds[2].watered,true)
 assert(s.energy>low)
 assert(available(s,subjects.find(v=>v[0]==='rain')))
 sunrise(s);assert.equal(s.beds[2].stage,2)
})
test('好感每天限送一次，解锁水壶、展板仅一次',()=>{
 const s=migrate(init())
 s.bouquet=[0,3,0];s.classes=3;s.photos=[{},{},{}];s.flowers=3
 assert.equal(exchange(s,1),true)
 assert.equal(exchange(s,1),false)
 sunrise(s);assert.equal(exchange(s,1),true);assert.equal(s.canMax,5)
 sunrise(s);exchange(s,1);assert.equal(s.canMax,5)
 updateRewards(s);updateRewards(s)
 assert.equal(s.coins,24+27+30)
 assert.deepEqual(s.decor,['lamp','cat','press','fair'])
})
test('每天五个时段，三位同学所在位置可达',()=>{
 const s=migrate(init())
 for(s.time of [440,550,740,940,1200])for(let p of whereabouts(s)){
  assert(Campus.route(s.x,s.y,p.x,p.y).length,p.name+' '+p.id)
 }
})
