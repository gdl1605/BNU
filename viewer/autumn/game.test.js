import assert from 'node:assert/strict'
import test from 'node:test'
import {courseList,newStudent,lesson,bathWait,lunchRush,liftQueue,scoreDay,rate} from './rules.js'
globalThis.window=globalThis
await import('./plan.js')
const {buildings,byId:B,clear,route}=Campus
test('场景之间互不重叠，所有入口均在可行走区域并接通学八楼',()=>{
 for(let b of buildings){
 assert(clear(b.X,b.Y),b.name)
 assert(route(B.d8.X,B.d8.Y,b.X,b.Y).length,b.name)
 for(let q of buildings)if(b!==q)assert(!(q.x<b.x+b.w&&b.x<q.x+q.w&&q.y<b.y+b.h&&b.y<q.y+q.h),b.name+' '+q.name)
 }
})
test('每栋宿舍都能走到各院系的课室，周末没有必修课',()=>{
 for(let i=0;i<6;i++)for(let j=1;j<=16;j++){
 const s=newStudent('小叶',0,i,'d'+j)
 for(let d=1;d<=7;d++){
 s.day=d
 const list=courseList(s)
 assert.equal(list.length,d>=6?0:2)
 if(d<=2)for(let c of list){let b=B[c.id];assert(route(s.x,s.y,b.X,b.Y).length,c.name);assert.notEqual(c.right,c.wrong)}
 }
 }
})
test('经管院早八临课人数、六人一趟、爬楼和排队有不同结果',()=>{
 const s=newStudent('小叶',0,0,'d8'),l=lesson(s)
 assert.equal(l.id,'t9');assert.equal(l.start,480)
 assert.equal(liftQueue(s,l),0)
 let x=s.x,y=s.y,len=0
 for(let [X,Y] of route(x,y,B.t9.X,B.t9.Y)){len+=Math.hypot(x-X,y-Y);x=X;y=Y}
 s.time=470+len/rate.bike
 const n=liftQueue(s,l)
 assert(n>=6);assert.equal(liftQueue(s,{...l,n:28}),0)
 assert(Math.floor(s.time+4)<=480);assert(Math.floor(s.time+2*(1+Math.floor(n/6)))>480)
 assert(470+len/rate.walk>480)
 s.signed[0]='请假';assert.equal(scoreDay(s),0)
})
test('高峰时段的边界',()=>{
 let s={day:1,time:690}
 assert(lunchRush(s));s.day=6;assert(!lunchRush(s))
 s.time=899;assert.equal(bathWait(s),null)
 s.time=900;assert.equal(bathWait(s),3)
 s.time=1319;assert.equal(bathWait(s),3);s.time=1320;assert(bathWait(s)>20)
})
