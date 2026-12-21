// Exercise the same line-of-sight tests used by the player and each follower.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8');
const fair=read('fair.js');
const core=read('core.js');
const start=core.indexOf('function hidden(p,a)'), end=core.indexOf('function particle(x,y,type)');
assert(start>=0 && end>start);
const sight=core.slice(start,end);
const no=()=>{};
const sandbox={window:{}, Foley:{play:no},dist:(p,a)=>Math.hypot(p.x-a.x,p.y-a.y),clamp:(v,min=0,max=1)=>Math.max(min,Math.min(v,max))};
vm.runInNewContext(fair+sight,sandbox);
const {Fair}=sandbox.window;
function reset(){
 const g=sandbox.g={time:0,p:{x:870,y:400},items:Fair.levels[5].items.map(([x,y])=>({x,y,done:false})),obstacles:[],people:[],end:{x:720,y:627}};
 Fair.init(g,14);
 g.items.forEach(o=>o.awake=true);
 return g
}
function tick(moving=false,dt=.06){
 const g=sandbox.g;
 Fair.interact(g,14,dt,moving,{goal(){g.ready=g.items.every(o=>o.done)},particle:no,setupTip:no,inSight:sandbox.inSight});
}
const point=(a,x,y)=>Object.assign(a,{x,y});
const line=(state='watch',x=400,y=400,angle=0,radius=525)=>({x,y,state,angle,radius});
for(const state of ['warn','watch']){
 const g=reset(),[a,b,c]=g.items;
 point(a,532,400);point(b,320,610);point(c,318,280);
 g.people=[line('clear'),line(state)];
 tick();
 assert(a.frozen&&a.waiting&&!a.walk&&a.x===532);
 assert(b.walk&&c.walk,'outside companions must continue');
 g.people[1].state='clear';tick();
 assert(a.walk&&!a.waiting&&!a.frozen&&a.x>532,'resume automatically');
 const x=g.items.map(a=>a.x);tick(true);assert.deepEqual(g.items.map(a=>a.x),x);
 assert(g.items.every(o=>!o.walk&&!o.waiting));
}
{
 const g=reset(),a=g.items[0];point(a,900,400);point(g.p,600,400);
 g.people=[line('watch',385,400,0,508)];
 assert(!sandbox.inSight(a));assert(sandbox.inSight({x:890,y:400}));
 tick();assert(a.waiting&&!a.walk&&a.x===900,'stop before stepping across the radius');
 g.people=[line('bell')];tick();assert(!a.waiting&&a.walk&&a.x<900);
}
{
 const g=reset(),a=g.items[0];point(a,625,400);point(g.p,835,400);g.people=[line()];
 g.obstacles=[{kind:'bench',x:520,y:400,rx:40,ry:14}];
 tick();assert(a.walk&&a.x>625,'use same cover behind bench');
 g.obstacles[0].kind='drift';tick();assert(!a.walk&&a.waiting,'snow drifts are not cover');
 g.people.push(line('warn',720,400,Math.PI));g.people[0].state='clear';tick();assert(!a.walk&&a.waiting);
}
{
 const g=reset(),[a,b,c]=g.items;point(g.p,720,627);point(a,615,623);point(b,813,631);point(c,732,701);
 g.people=[line('watch',507,623,0,145)];tick();
 assert(a.waiting&&!a.done&&b.done&&c.done&&!g.ready,'waiting must not give an arrival through the cone');
 g.people[0].state='clear';tick();assert(g.ready&&a.done,'all three arrived after safe resumption');
}
console.log('PASS independent ally stop, warning and watch, predicted step, bell, resumption, player movement, cover, second observer, gathering');
