import {Vector3, MathUtils} from 'three';
import {bounds, cover, exits, distance as horizontalDistance} from './geometry.js';
import rules from '../../unity/Assets/Resources/rules.json' with {type:'json'};

const {duration,exitSeconds}=rules;

export const $=id=>document.getElementById(id);
export function clock(t) {
  const seconds=Math.ceil(Math.max(t,0));
  return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
}
const gold='#ffcb56', amber='#ff872b', red='#ff604c', green='#64ffcb';
const {left,right,top,bottom}=bounds;

export function drawMap(canvas,m) {
  const g=canvas.getContext('2d');
  g.save();
  g.fillStyle='#0b1e27';
  g.fillRect(0,0,canvas.width,canvas.height);
  g.scale(canvas.width/120,canvas.height/136);
  g.translate(60,93.5);
  g.strokeStyle='#718a9236';g.lineWidth=.5;
  for(let i=-90;i<=53;i+=10) {
    g.beginPath();
    g.moveTo(i,top);g.lineTo(i,bottom);
    g.moveTo(left,i);g.lineTo(right,i);g.stroke();
  }
  g.strokeStyle='#93a8ae86';
  g.strokeRect(left,top,right-left,bottom-top);
  g.fillStyle='#233842';
  g.fillRect(-9,top,18,123);
  g.fillRect(left,-48,106,11);
  g.fillRect(left,-7,106,14);
  for (const {x,z,w,d,type} of cover) {
    if (type==='tree'||type==='cache') continue;
    g.fillStyle=type==='bell'?'#879ba0':'#4f626c';g.fillRect(x-w/2,z-d/2,w,d);
  }
  for(const {position:p,gold:rare,open} of m.chests) {
    if (open) continue;
    g.fillStyle=rare?gold:amber;
    g.fillRect(p.x-1.8,p.z-1.8,3.6,3.6);
  }
  g.font='bold 7px Arial';g.textAlign='center';
  for(const {position:p,id} of exits) {
    g.beginPath();g.arc(p.x,p.z,6.2,0,Math.PI*2);
    g.fillStyle='#245951';g.fill();g.strokeStyle=green;g.lineWidth=.8;g.stroke();
    g.fillStyle=green;g.fillText(id,p.x,p.z+2.5);
  }
  for(const bot of m.enemies) if(bot.alert && bot.hp>0) {
    g.beginPath();g.arc(bot.position.x,bot.position.z,2.3,0,Math.PI*2);
    g.fillStyle=red;g.fill();
  }
  g.fillStyle='#cbdee3'; g.font='bold 5px Arial';
  g.fillText('N ↑',-43,-80);
  g.fillText('前主楼',4,-83);
  g.translate(m.position.x,m.position.z);g.rotate(m.yaw);
  g.fillStyle='#95e6ff36';g.beginPath();g.moveTo(0,0);g.arc(0,0,22,-2.38,-.76);g.fill();
  g.beginPath();g.moveTo(0,-5.6);g.lineTo(-4,4);g.lineTo(0,2.2);g.lineTo(4,4);g.closePath();
  g.fillStyle='white';g.strokeStyle='#08121c';g.stroke();g.fill();
  g.restore();
}

export function createHud() {
  const canvas=$('marks'), g=canvas.getContext('2d');
  const point=new Vector3();
  const field=id=>$(id).querySelector('span');
  let lastMap=-1, toastUntil=0, flashUntil=0;
  function toast(text,seconds=2.4) {
    $('toast').textContent=text;
    toastUntil=performance.now()+seconds*1000;
  }
  function mark(p,height,color,label='',hp=0) {
    point.copy(p);point.y+=height;
    point.project(camera);
    if (point.z<0 || point.z>1 || Math.abs(point.x)>1 || Math.abs(point.y)>1) return;
    const x=(point.x+1)*innerWidth/2;
    let y=(1-point.y)*innerHeight/2;
    if (color===green) y=Math.min(y,innerHeight*.5-72);
    g.save();
    g.translate(x,y);
    g.shadowColor='#061016';g.shadowBlur=4;
    g.strokeStyle=color;g.fillStyle=color;g.lineWidth=2;
    if (hp) {
      g.fillStyle='#07141a';g.fillRect(-20,-4,40,5);
      g.fillStyle=color;g.fillRect(-20,-4,hp*40,5);
      if(label) g.fillText(label,0,-10);
    } else {
      if(label) {
        const w=g.measureText(label).width+16;
        const dx=MathUtils.clamp(x,w/2+4,innerWidth-w/2-4)-x;
        g.fillStyle='#041521df';g.fillRect(dx-w/2,-34,w,22);
        g.fillStyle=color;g.fillText(label,dx,-18);
      }
      g.rotate(Math.PI/4);g.strokeRect(-4,-4,8,8);
    }
    g.restore();
  }
  let camera;
  function draw(m,eye,mobile) {
    camera=eye;
    if (canvas.width!==innerWidth || canvas.height!==innerHeight) {
      canvas.width=innerWidth;canvas.height=innerHeight;
    }
    const now=performance.now(), w=innerWidth,h=innerHeight;
    g.clearRect(0,0,w,h);
    g.textAlign='center';g.font='bold 13px system-ui';
    const distance=p=>Math.round(horizontalDistance(p,m.position));
    if (now>lastMap+80) {
      drawMap($('mini'),m);
      lastMap=now;
    }
    for (const bot of m.enemies) {
      if (!bot.alert || bot.hp<=0) continue;
      mark(bot.position,1,bot.timer<.65?'#ffbb55':red,
        bot.timer<.65?'⚠ 锁定':bot.heavy?'重型机':'',bot.hp/bot.stats.hp);
      let angle=Math.atan2(bot.position.x-m.position.x,m.position.z-bot.position.z)-m.yaw;
      if (Math.cos(angle)<.58) {
        g.save();
        g.translate(w/2,h/2);g.rotate(angle);g.translate(0,-Math.min(w,h)*.24);
        g.fillStyle=red;g.beginPath();g.moveTo(0,-7);g.lineTo(7,6);g.lineTo(-7,6);g.fill();g.restore();
      }
    }
    for (const c of m.chests) {
      if (c.open) continue;
      const d=distance(c.position);
      if (d>39 || d<3) continue;
      mark(c.position,2.08,c.gold?gold:amber,d<17||c.gold?(c.drop?'残骸':c.gold?'稀有箱':'物资箱')+'  '+d+' m':'');
    }
    const carrying=!!m.bag.length;
    if (carrying && !m.zone) for (const e of exits) {
      mark(e.position,4,green,e.name+'  '+distance(e.position)+' m');
    }
    const closest=distance(exits[0].position)<distance(exits[1].position)?exits[0]:exits[1];
    const bearing=Math.atan2(closest.position.x-m.position.x,m.position.z-closest.position.z)-m.yaw;
    const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(bearing*4/Math.PI)%8+8)%8];
    const goal=$('objective');
    goal.textContent=m.zone && carrying?'已进入 '+m.zone.name:carrying?'撤离 '+closest.id+'　'+distance(closest.position)+' m  '+arrow:'搜寻橙色物资箱';
    goal.style.borderColor=carrying?green:amber;
    field('clock').textContent=clock(duration-m.time);
    $('clock').style.color=duration-m.time<30?red:'';
    $('hp').textContent=m.hp;
    const bar=$('vitals').querySelector('.gauge b');
    bar.style.width=m.hp/m.maxHp*100+'%';bar.style.background=m.hp<40?red:green;
    $('kits').textContent=m.role.name+' · 治疗剂 × '+m.kits;
    $('bag').textContent='背包  '+m.bag.length+' / '+m.capacity+'　◈ '+m.value;
    $('gun').textContent=m.gun.name;
    $('ammo').querySelector('strong').textContent=String(m.ammo).padStart(2,'0');
    $('reserve').textContent='/ '+m.reserve;
    $('ammo').querySelector('small').textContent=m.reload?'换弹中 '+m.reload.toFixed(1)+'s':
      !m.ammo && !m.reserve?'开箱补弹':mobile?'': 'R 换弹  ·  右键瞄准';
    $('crosshair').style.color=m.target?red:'white';
    $('hitmark').hidden=now>flashUntil;
    if (now>toastUntil) $('toast').textContent='';
    $('vignette').style.setProperty('--hurt',(.7*m.damage).toFixed(2));
    $('context').hidden=!m.near;
    if (m.near) {
      const key=mobile?'交互':'E';
      field('context').textContent=m.zone?(carrying?'按住 '+key+' 撤离 · '+Math.ceil((1-m.progress)*exitSeconds)+' 秒':'携带物资后撤离'):
        '按住 '+key+' 搜索'+(m.near.drop?'残骸':m.near.gold?'稀有箱':'物资箱');
      $('context').querySelector('b').style.width=m.progress*100+'%';
    }
  }
  return {draw,toast,hit(){flashUntil=performance.now()+130;}};
}
