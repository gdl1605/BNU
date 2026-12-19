import {strict as assert} from 'node:assert'
import {initial,resolve,formAt,intent} from './duel.js'
const data={day:2,bond:[2,2],perfect:1,bonus:2,studied:[0,1,2]}
const start=initial(data)
const check=structuredClone(start)
const first=resolve(data,start,2)
assert.equal(first.damage,66)
assert.equal(first.loss,0)
assert.equal(first.next.turn,1)
assert(first.next.extra)
assert.equal(first.next.resonance,100)
assert.deepEqual(start,check,'hovering must be pure')
assert.equal(resolve(data,first.next,2).brk,false)
assert.equal(resolve(data,first.next,5).damage,66)
assert.equal(resolve(data,first.next,5).next.resonance,0)
assert.equal(resolve(data,start,5),null)
assert.equal(resolve(data,{...start,sp:2},1),null)
assert.equal(resolve(data,{...start,sp:22},4).next.sp,24)
assert.equal(resolve(data,{...start,turn:3},4).loss,9)
assert.equal(resolve(data,{...start,turn:3,resonance:100},5).loss,0)
assert.equal(resolve(data,{...start,turn:3,hp:88},0).heal,12)
assert.equal(resolve(data,{...start,turn:3,hp:78,used:[0]},0).heal,0)
assert.equal(resolve(data,{...start,turn:2},1).next.sp,start.sp+2)
assert.equal(resolve(data,{...start,enemy:1},3).loss,0)
for(let day=0;day<3;day++) for(const bond of [[0,0],[0,3],[3,0],[2,2]])for(const studied of [[],[0,1,2]]){
 const s={day,bond,studied}
 let q=initial(s)
 for(let i=0;i<32&&q.hp&&q.enemy;i++){
  const id=q.resonance===100?5:!q.extra&&q.sp>=3?formAt(day,q.turn):intent(day,q.turn).heavy?4:3
  q=resolve(s,q,id).next
  assert(q.sp>=0&&q.sp<=24&&q.hp>=0&&q.hp<=100&&q.resonance<=100)
 }
 assert.equal(q.enemy,0,'unwinnable session '+JSON.stringify(s))
}
console.log('PASS: 24 story builds, preview purity, break, guard, duet, three electives and lethal hit')
