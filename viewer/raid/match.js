import {Vector3 as V, Box3, Ray, MathUtils} from 'three';

export const duration = 240;
export const guns = [
  {name:'逐光 · 脉冲步枪', size:24, damage:36, interval:.12, zoom:1.55, reload:1.45},
  {name:'远星 · 磁轨步枪', size:9, damage:85, interval:.44, zoom:2.6, reload:1.8}
];
export const upgrades = [
  {key:'pack', name:'扩容背包', effect:'容量从 5 格升至 8 格', price:900},
  {key:'armor', name:'防护内衬', effect:'生命上限从 100 升至 130', price:1500},
  {key:'med', name:'急救挂包', effect:'每局额外携带 2 支治疗剂', price:1200}
];
// X east, Z south, in metres. These same objects define cover, sight lines and the tactical map.
export const bounds = {left:-53, right:53, top:-87, bottom:36};
export const exits = [
  {name:'A · 广场东侧', position:new V(44,0,-17)},
  {name:'B · 主楼前庭', position:new V(-21,0,-81)}
];
const caches = [
  [-15,19], [15,20], [-38,6], [-32,-11,1], [19,-4], [37,-32,1],
  [-14,-39], [16,-47], [-44,-57,1], [28,-69], [4,-79,1], [-17,-63]
];
const patrols = [
  [-15,-4], [22,6], [-31,-18,1], [36,-26], [-13,-45], [15,-45],
  [-39,-62], [9,-75,1], [35,-67]
];
const objects = [];
function block(type, x,z,w,d,h) {
  const box = new Box3(new V(x-w/2,0,z-d/2),new V(x+w/2,h,z+d/2));
  objects.push({type,x,z,w,d,h,box});
}
block('bell', -44.4,-11.6,10.9,13.7,2.1);
block('base', 0,-29.45,6.6,6.6,1.95);
for (const sign of [-1,1]) {
  block('bench', sign*7.4,-8.1,3.2,2.5,1);
  for (let i=0;i<7;i++) {
    block('tree',sign*(48+Math.sin(i*13)*2),29-i*18,.62,.62,8);
    block('tree',sign*(26+Math.cos(i*3)*2),25-i*16,.58,.58,8);
  }
}
for (const [x,z,w,d,h=2.65] of [
  [-20,15,6,2.6],[-10,7,2.6,6],[-32,10,2.6,6],[2,17,6,2.6],
  [12,10,5,2.6],[34,13,2.6,7],[36,-7,6,2.6],[7,-14,2.6,6],
  [-24,-11,2.6,6],[-36,-28,7,2.6],[-15,-27,6,2.6],[22,-25,7,2.6],
  [29,-36,2.6,6],[-8,-43,2.6,6],[6,-51,6,2.6],[-29,-53,2.6,6],
  [-39,-65,6,2.6],[-12,-69,2.6,6],[20,-63,2.6,6],[37,-74,6,2.6],
  [1,-73,6,2.6],[15,-78,4,1.2,1.2],[-3,-23,4,1.2,1.2],[27,-9,4,1.2,1.2],
  [-29,-34,1.2,4,1.2],[35,-52,4,1.2,1.2],[-2,8,1.2,5,1.2]
]) block(h>2?'container':'barrier',x,z,w,d,h);
for (const [x,z] of caches) block('cache', x,z,1.65,1.06,.98);
export const cover = objects;

const common = [['光纤线束',180],['稳压模块',240],['巡检记录仪',310],['相位电池',420]];
const rare = [['木铎拓片',720],['光谱镜组',860],['星图底片',1050],['京师密钥',1320]];
function loot(pool) {
  const [name,value] = pool[Math.floor(Math.random()*pool.length)];
  return {name,value};
}
const distance = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp = MathUtils.clamp;
const ray = new Ray(), hit = new V();
function wallDistance(origin, direction, limit) {
  ray.set(origin,direction);
  for (const {box} of cover) {
    if (ray.intersectBox(box,hit)) limit = Math.min(limit,origin.distanceTo(hit));
  }
  return limit;
}
function move(p, dx, dz) {
  // Resolve each component separately so a diagonal walk slides along a wall.
  for (const axis of ['x','z']) {
    const before=p[axis];
    p[axis]+=axis==='x'?dx:dz;
    if (cover.some(({box:{min,max}})=>p.x>min.x-.37 && p.x<max.x+.37 &&
        p.z>min.z-.37 && p.z<max.z+.37)) p[axis]=before;
  }
  p.x=clamp(p.x,bounds.left,bounds.right);
  p.z=clamp(p.z,bounds.top,bounds.bottom);
}

export class Match {
  constructor(profile, emit) {
    this.emit=emit;
    this.position=new V(-15,1.68,27);
    this.yaw=0;
    this.pitch=.015;
    this.aiming=false;
    this.gun=guns[profile.gun];
    this.ammo=this.gun.size;
    this.reserve=this.gun.size*4;
    this.maxHp=profile.armor?130:100;
    this.hp=this.maxHp;
    this.kits=profile.med?4:2;
    this.capacity=profile.pack?8:5;
    this.bag=[];
    this.time=0;
    this.kills=0;
    this.steps=0;
    this.cooldown=0;
    this.reload=0;
    this.progress=0;
    this.recoil=0;
    this.damage=0;
    this.enemies=patrols.map(([x,z,heavy],i)=>({
      home:new V(x,3,z), position:new V(x,3,z), heavy, hp:heavy?165:100,
      phase:i===0?0:Math.random()*Math.PI*2, timer:2.3, alert:false, flash:0
    }));
    this.chests=caches.map(([x,z,gold])=>({
      position:new V(x,0,z), gold, item:loot(gold?rare:common)
    }));
    this.shots=[];
  }
  get value() { return this.bag.reduce((sum,item)=>sum+item.value,0); }
  look(x,y) {
    this.yaw+=x;
    this.pitch=clamp(this.pitch-y,-1.35,1.35);
  }
  startReload() {
    if (!this.reload && this.ammo<this.gun.size && this.reserve>0) {
      this.reload=this.gun.reload;
      this.emit('reload');
    }
  }
  heal() {
    if (this.hp>=this.maxHp || this.kits===0) return;
    this.kits--;
    const gain=Math.min(45,this.maxHp-this.hp);
    this.hp+=gain;
    this.emit('heal','治疗剂  +'+gain+' HP');
  }
  aim(touch) {
    const origin=this.position;
    const v=Math.cos(this.pitch);
    const dir=new V(Math.sin(this.yaw)*v,Math.sin(this.pitch),-Math.cos(this.yaw)*v);
    let limit=wallDistance(origin,dir,110);
    let target;
    for (const bot of this.enemies) {
      if (bot.hp<=0) continue;
      const to=bot.position.clone().sub(origin);
      const along=to.dot(dir);
      const radius=(bot.heavy?1.13:.93)+(touch?Math.min(1.6,along*.055):0);
      if (along<=0 || along>limit || to.lengthSq()-along*along>radius*radius) continue;
      if (wallDistance(origin,to.normalize(),along)<along) continue;
      target=bot;
      limit=along;
    }
    this.target=target;
    this.aimPoint=target?target.position.clone():origin.clone().addScaledVector(dir,limit);
  }
  fire() {
    if (!this.ammo) return this.startReload();
    if (this.reload || this.cooldown>0) return;
    this.cooldown=this.gun.interval;
    this.recoil=1;
    this.ammo--;
    const bot=this.target;
    this.emit('fire',this.aimPoint);
    if (bot) {
      bot.hp-=this.gun.damage;
      bot.flash=.1;
      bot.alert=true;
      if (bot.hp<=0) {
        this.kills++;
        this.chests.push({position:new V(bot.position.x,0,bot.position.z), drop:true,
          item:bot.heavy?loot(rare):{name:'巡逻机芯片',value:350}});
        this.emit('kill',bot);
        this.target=null;
      } else this.emit('hit',bot);
    }
    if (!this.ammo) this.startReload();
  }
  updateBot(bot,dt) {
    const pos=bot.position;
    bot.flash=Math.max(0,bot.flash-dt);
    const to=this.position.clone().sub(pos);
    const range=to.length();
    to.normalize();
    const sees=range<(bot.alert?35:23) && wallDistance(pos,to,range)>=range;
    if (sees && !bot.alert) this.emit('alert');
    bot.alert=sees;
    const phase=this.time*.68+bot.phase;
    pos.y=(bot.heavy?3.7:2.85)+.35*Math.sin(phase*1.8);
    if (sees) {
      if (range>12) move(pos,to.x*dt*2.3,to.z*dt*2.3);
      bot.timer-=dt;
      if (bot.timer<=0) {
        bot.timer=bot.heavy?1.7:2.55;
        this.shots.push({position:pos.clone(), velocity:to.multiplyScalar(bot.heavy?23:18),
          damage:bot.heavy?19:13, life:2.3});
        this.emit('shot',bot);
      }
    } else {
      bot.timer=1.9;
      const goal=bot.home.clone().add(new V(3.3*Math.sin(phase),0,1.8*Math.cos(phase))).sub(pos);
      goal.y=0;
      goal.clampLength(0,dt*2.5);
      move(pos,goal.x,goal.z);
    }
  }
  interact(dt,held) {
    const zone=exits.find(e=>distance(e.position,this.position)<4.5);
    const chest=this.chests.find(c=>!c.open && distance(c.position,this.position)<2.85);
    const action=zone||chest;
    if (action!==this.near || !held) this.progress=0;
    this.near=action;
    this.zone=zone;
    if (!action || !held || (zone && !this.bag.length)) return;
    this.progress+=dt/(zone?4:.85);
    if (this.progress<1) return;
    this.progress=0;
    if (zone) {this.result='撤离成功'; return;}
    chest.open=true;
    const {item}=chest;
    this.bag.push(item);
    this.bag.sort((a,b)=>b.value-a.value);
    const discarded=this.bag.length>this.capacity?this.bag.pop():null;
    const meds=chest.gold||chest.drop;
    if (meds) this.kits++;
    this.reserve+=this.gun.size;
    this.emit('loot',{chest,discarded,meds});
  }
  update(dt,input) {
    this.time+=dt;
    if (this.time>=duration) {this.result='信号中断';return;}
    this.recoil=Math.max(0,this.recoil-dt*7);
    this.damage=Math.max(0,this.damage-dt*1.65);
    this.cooldown-=dt;
    if (this.reload) {
      this.reload=Math.max(0,this.reload-dt);
      if (!this.reload) {
        const n=Math.min(this.reserve,this.gun.size-this.ammo);
        this.ammo+=n; this.reserve-=n;
      }
    }
    this.aiming=input.aim && !this.reload;
    this.look(input.turn*dt*1.8,input.tilt*dt*1.3);
    const stride=(input.sprint?9.2:this.aiming?3.7:5.8)*dt/Math.max(1,Math.hypot(input.x,input.y));
    const s=Math.sin(this.yaw), c=Math.cos(this.yaw);
    move(this.position,(input.x*c+input.y*s)*stride,(input.x*s-input.y*c)*stride);
    this.walking=!!(input.x || input.y);
    if (this.walking) this.steps+=stride*1.65;
    for (const bot of this.enemies) if (bot.hp>0) this.updateBot(bot,dt);
    this.aim(input.touch);
    if (input.fire) this.fire();
    this.shots=this.shots.filter(shot=>{
      const step=shot.velocity.length()*dt;
      if (wallDistance(shot.position,shot.velocity.clone().normalize(),step)<step) return false;
      shot.position.addScaledVector(shot.velocity,dt);
      if (shot.position.distanceTo(this.position)<.8) {
        this.hp=Math.max(0,this.hp-shot.damage);
        this.damage=1;
        this.emit('damage');
        return false;
      }
      shot.life-=dt;
      return shot.life>0;
    });
    if (this.hp===0) {this.result='行动失败';return;}
    this.interact(dt,input.use);
  }
}
