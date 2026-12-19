import map from './map.json' with {type:'json'};
import rules from './rules.json' with {type:'json'};
import {advance, clamp, distance, dot, exits, length, move, spawn, subtract, unit, wallDistance} from './geometry.js';

const {guns,duration}=rules;

function chest(id,position,pool,drop=false) {
  const items=rules.items.filter(item=>item.pool===pool);
  const item=items[Math.floor(Math.random()*items.length)];
  return {id,position,drop,gold:pool==='rare',item,supplies:rules.pools.find(p=>p.id===pool)};
}

export class Match {
  constructor(profile, emit) {
    this.emit=emit;
    this.position={...spawn.position};
    this.yaw=spawn.yaw;
    this.pitch=spawn.pitch;
    this.aiming=false;
    this.gun=guns.find(gun=>gun.id===profile.gun);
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
    this.enemies=map.patrols.map(({id,position,type},i)=>{
      const stats=rules.drones.find(d=>d.id===type);
      return {id,home:position,position:{...position},heavy:type==='heavy',stats,hp:stats.hp,
        phase:i===0?0:Math.random()*Math.PI*2,timer:2.3,alert:false,flash:0};
    });
    this.chests=map.caches.map(c=>chest(c.id,c.position,c.pool));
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
    const gain=Math.min(rules.healAmount,this.maxHp-this.hp);
    this.hp+=gain;
    this.emit('heal',gain);
  }
  aim(touch) {
    const origin=this.position;
    const v=Math.cos(this.pitch);
    const dir={x:Math.sin(this.yaw)*v,y:Math.sin(this.pitch),z:-Math.cos(this.yaw)*v};
    let limit=wallDistance(origin,dir,110);
    let target;
    for (const bot of this.enemies) {
      if (bot.hp<=0) continue;
      const to=subtract(bot.position,origin);
      const along=dot(to,dir);
      const radius=bot.stats.radius+(touch?Math.min(1.6,along*.055):0);
      if (along<=0 || along>limit || dot(to,to)-along*along>radius*radius) continue;
      if (wallDistance(origin,unit(to),along)<along) continue;
      target=bot;
      limit=along;
    }
    this.target=target;
    this.aimPoint=target?{...target.position}:advance({...origin},dir,limit);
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
        this.chests.push(chest(bot.id+'-drop',{...bot.position,y:0},bot.stats.pool,true));
        this.emit('kill',bot);
        this.target=null;
      } else this.emit('hit',bot);
    }
    if (!this.ammo) this.startReload();
  }
  updateBot(bot,dt) {
    const pos=bot.position;
    bot.flash=Math.max(0,bot.flash-dt);
    const diff=subtract(this.position,pos);
    const range=length(diff), to=unit(diff,range);
    const sees=range<(bot.alert?35:23) && wallDistance(pos,to,range)>=range;
    if (sees && !bot.alert) this.emit('alert');
    bot.alert=sees;
    const phase=this.time*.68+bot.phase;
    pos.y=bot.stats.altitude+.35*Math.sin(phase*1.8);
    if (sees) {
      if (range>12) move(pos,to.x*dt*2.3,to.z*dt*2.3);
      bot.timer-=dt;
      if (bot.timer<=0) {
        bot.timer=bot.stats.interval;
        this.shots.push({position:{...pos},direction:to,speed:bot.stats.speed,damage:bot.stats.damage,life:2.3});
        this.emit('shot',bot);
      }
    } else {
      bot.timer=1.9;
      const dx=bot.home.x+3.3*Math.sin(phase)-pos.x;
      const dz=bot.home.z+1.8*Math.cos(phase)-pos.z;
      const span=Math.hypot(dx,dz);
      const scale=span>0?Math.min(1,dt*2.5/span):0;
      move(pos,dx*scale,dz*scale);
    }
  }
  interact(dt,held) {
    const zone=exits.find(e=>distance(e.position,this.position)<rules.exitRadius);
    const chest=this.chests.find(c=>!c.open && distance(c.position,this.position)<rules.searchRadius);
    const action=zone||chest;
    if (action!==this.near || !held) this.progress=0;
    this.near=action;
    this.zone=zone;
    if (!action || !held || (zone && !this.bag.length)) return;
    this.progress+=dt/(zone?rules.exitSeconds:rules.searchSeconds);
    if (this.progress<1) return;
    this.progress=0;
    if (zone) {this.result='撤离成功'; return;}
    chest.open=true;
    const {item}=chest;
    this.bag.push(item);
    this.bag.sort((a,b)=>b.value-a.value);
    const discarded=this.bag.length>this.capacity?this.bag.pop():null;
    const ammo=chest.supplies.magazines*this.gun.size;
    this.kits+=chest.supplies.kits;
    this.reserve+=ammo;
    this.emit('loot',{chest,discarded,ammo});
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
      const step=shot.speed*dt;
      if (wallDistance(shot.position,shot.direction,step)<step) return false;
      advance(shot.position,shot.direction,step);
      if (length(subtract(shot.position,this.position))<.8) {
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
