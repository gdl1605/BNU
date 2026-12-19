import {Match} from './match.js';
import {newProfile, buy, settle} from './progress.js';
import rules from '../../unity/Assets/Resources/rules.json' with {type:'json'};
import {createScene} from './scene.js';
import {audio} from './sound.js';
import {$, createHud, drawMap, clock} from './hud.js';

const {guns,duration,upgrades,exitSeconds}=rules;
const saveKey='bnu.extraction.profile.v1';
const money=n=>n.toLocaleString('zh-CN');

export function launch(assets) {
  document.title='京师回收线 · BNU';
  const profile=newProfile();
  let canSave=true;
  try {Object.assign(profile,JSON.parse(localStorage.getItem(saveKey)));}
  catch {canSave=false;}
  const hud=createHud(), audioEngine=audio();
  const canvas=$('field'), keys=new Set();
  const stick={x:0,y:0};
  let scene,ready,m,phase='home',last,frame,drag,mobile=matchMedia('(pointer:coarse)').matches;
  const play=type=>{if(profile.sound) audioEngine.play(type);};
  function save() {
    $('balance').textContent=money(profile.credits);
    if (!canSave) return;
    try {localStorage.setItem(saveKey,JSON.stringify(profile));}
    catch {canSave=false;}
  }
  const soundIcon=()=>{
    $('sound').querySelector('use').setAttribute('href',profile.sound?'#i-sound':'#i-mute');
    $('sound').setAttribute('aria-label',profile.sound?'关闭音效':'开启音效');
  };
  function toggleSound() {
    profile.sound=!profile.sound;
    if (profile.sound) audioEngine.start();
    play('tap');soundIcon();save();
  }
  $('sound').onclick=toggleSound;
  soundIcon();
  $('balance').textContent=money(profile.credits);
  $('limit').textContent=clock(duration);
  $('expand').hidden=!document.fullscreenEnabled;
  $('expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  function panel(title,kicker,body,actions=[],map=false) {
    $('sheet-title').textContent=title;
    $('sheet-kicker').textContent=kicker;
    $('bodycopy').innerHTML=body;
    $('sheet').classList.toggle('tactical',map);
    $('choices').replaceChildren();
    actions.forEach(([label,click],i)=>{
      const button=document.createElement('button');
      button.textContent=label;
      button.className=i?'secondary':'cta';
      button.onclick=click;
      $('choices').append(button);
    });
    $('modal').hidden=false;
    $('sheet').scrollTop=0;
    $('dismiss').focus({preventScroll:true});
    $('lobby').inert=true;
    $('hud').inert=true;
  }
  function hidePanel() {
    $('modal').hidden=true;
    $('lobby').inert=$('hud').inert=false;
  }
  function close() {
    if (phase==='pause') return resume();
    if (phase==='end') return home();
    hidePanel();
  }
  $('dismiss').onclick=close;
  $('modal').onclick=e=>{if(e.target===$('modal'))close();};
  function home() {
    phase='home';
    hidePanel(); release();
    $('hud').hidden=true;$('lobby').hidden=false;$('deploy').disabled=false;
  }
  const selected=()=>rules.operators.find(o=>o.id===profile.operatorId);
  const equipped=()=>guns.find(g=>g.id===profile.gun);
  const showKit=()=>{$('kit').textContent=selected().name+'　 /　 '+equipped().name;};
  showKit();
  function armory(section='角色') {
    const tabs=['角色','武器','升级'].map(tab=>`<button data-tab="${tab}" aria-pressed="${section===tab}">${tab}</button>`).join('');
    const rows=section==='角色'?rules.operators.map(o=>`<div class="row">
      <div><strong style="color:${o.color}">${o.name} · ${o.role}</strong>
      <small>${o.hp} HP　${o.trait}</small></div>
      <button data-role="${o.id}" ${profile.operatorId===o.id?'class="selected" disabled':''}>${profile.operatorId===o.id?'已选择':'选择'}</button></div>`):
      section==='武器'?guns.map(g=>`<div class="row"><div><strong>${g.name}</strong>
      <small>伤害 ${g.damage}${g.pellets>1?'×'+g.pellets:''}　${g.size} 发　${g.zoom}× 瞄准</small></div>
      <button data-gun="${g.id}" ${profile.gun===g.id?'class="selected" disabled':''}>${profile.gun===g.id?'已装备':'装备'}</button></div>`):
      upgrades.map(u=>`<div class="row"><div><strong>${u.name}</strong><small>${u.effect}</small></div>
      <button data-buy="${u.id}" ${profile[u.id]||profile.credits<u.price?'disabled':''}>${profile[u.id]?'已装配':'◈ '+money(u.price)}</button></div>`);
    panel('战备仓库','LOADOUT',`<div id="loadout-tabs">${tabs}<span>◈ ${money(profile.credits)}</span></div>
      ${rows.join('')}
      <p>${canSave?selected().role+' · '+selected().name+'　/　'+equipped().name:'当前浏览器限制存储，进度仅在本次打开期间有效。'}</p>`,[['完成整备',close]]);
    for (const b of $('bodycopy').querySelectorAll('button')) b.onclick=()=>{
      if (b.dataset.tab) return armory(b.dataset.tab);
      if (b.dataset.role) profile.operatorId=b.dataset.role;
      if (b.dataset.gun) profile.gun=Number(b.dataset.gun);
      if (b.dataset.buy) buy(profile,upgrades.find(u=>u.id===b.dataset.buy));
      save();showKit();armory(section);play(b.dataset.buy?'loot':'tap');
    };
  }
  $('armory').onclick=()=>armory();
  $('funds').onclick=()=>armory('升级');
  $('history').onclick=()=>{
    const records=profile.history.map(r=>`<div class="row"><strong>${r.result}</strong><span>${clock(r.time)}　击落 ${r.kills}</span><b>+ ${money(r.earned)}</b></div>`).join('');
    panel('行动记录','FIELD LOG',`<div class="report"><div>累计撤离<strong>${profile.escapes} / ${profile.runs}</strong></div>
      <div>击落总数<strong>${profile.kills}</strong></div><div>最高收益<strong>${money(profile.best)}</strong></div></div>
      <div class="subhead">最近行动</div>${records || '<p>完成首局行动后，这里会显示战绩。</p>'}`,[['返回大厅',close]]);
  };
  function controls() {
    return mobile?'<p>左侧摇杆移动，右侧拖动瞄准。长按开火或交互，轻触小地图查看背包。横屏视野更宽。</p>':
      '<p><kbd>WASD</kbd>移动　<kbd>Shift</kbd>冲刺　<kbd>E</kbd>长按交互</p>'+
      '<p>鼠标转向，左键连射，右键瞄准。方向键也可以转向，空格开火。</p>'+
      '<p><kbd>R</kbd>换弹　<kbd>Q</kbd>治疗　<kbd>M</kbd>地图与背包　<kbd>Esc</kbd>暂停</p>';
  }
  $('guide').onclick=()=>panel('行动指南','FIELD MANUAL',
    `<p><em>01　搜集</em>　靠近橙色物资箱，长按交互。金色箱装有稀有物资。满包时自动保留高价值物品。</p>
    <p><em>02　交战</em>　巡逻机锁定时，横移躲开能量弹或退到集装箱后。击落后搜残骸可以补弹和治疗。</p>
    <p><em>03　撤离</em>　带上物资，在 ${clock(duration)} 内进入绿色 A 或 B 区，长按交互 ${exitSeconds} 秒。倒地或超时会丢失本局物资。</p>
    <div class="subhead">操作</div>${controls()}`,[['开始行动',deploy],['返回大厅',close]]);
  $('attribution').onclick=()=>panel('制作信息','CREDITS',
    `<p><strong>京师回收线</strong> 是基于 BNU 海淀校园的虚构单人模拟行动。</p>
    <p>三维场景改编自 Xiang-Sanshan 的 <a href="https://github.com/Xiang-Sanshan/bnu-jingshi-blender" target="_blank" rel="noopener">《风过木铎》与《木铎金声 · 京师广场》v2.0.0</a>，按 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> 许可范围使用。场景经过分区、减面、重设光照与游戏化改造。</p>
    <p>封面由 OpenAI 图像生成工具参考原景创作。局内使用 Three.js 实时绘制。</p>
    <p><a href="?mode=places">校园原景与许可详情 ↗</a></p>`,[['返回大厅',close]]);
  function inventory() {
    return m.bag.map(item=>`<div class="row"><span>${item.name}</span><strong>◈ ${item.value}</strong></div>`).join('')||'<p>靠近橙色物资箱搜集物资。</p>';
  }
  function pause(map=false) {
    if(phase!=='run')return;
    phase='pause';release();
    if(map) {
      panel('地图与背包','TACTICAL MAP',`<div class="map-layout"><div><canvas id="tactical" width="600" height="680"></canvas>
        <small>白色箭头为当前位置。红点为警戒中的巡逻机。<br>橙色为物资箱，金色为稀有箱，绿色为撤离区。</small></div>
        <div><em>背包 ${m.bag.length} / ${m.capacity}　◈ ${money(m.value)}</em>${inventory()}</div></div>`,
        [['继续行动',resume]],true);
      drawMap($('tactical'),m);
    } else {
      panel('行动暂停','PAUSED',`<p>携带物资前往绿色撤离区，长按交互 ${exitSeconds} 秒。</p>${controls()}
        <div class="row">游戏音效<button id="pause-audio">${profile.sound?'开启':'关闭'}</button></div>
        <small>放弃行动会丢失本局物资。</small>`,[['继续行动',resume],['放弃行动',()=>{m.result='放弃行动';finish();}]]);
      $('pause-audio').onclick=()=>{toggleSound();$('pause-audio').textContent=profile.sound?'开启':'关闭';};
    }
  }
  function finish() {
    phase='end';release();
    const {win,earned}=settle(profile,m);
    save();play(win?'win':'lose');
    panel(m.result,win?'EXTRACTED':'MISSION ENDED',`
      <div class="report"><div>行动用时<strong>${clock(m.time)}</strong></div>
      <div>击落巡逻机<strong>${m.kills}</strong></div><div>回收币<strong>+${money(earned)}</strong></div></div>
      <p>${win?m.zone.name+' · 物资已折算入账':m.hp===0?'防护耗尽，本局物资遗失。':m.time>=duration?'撤离窗口已关闭，本局物资遗失。':'已结束本局，物资遗失。'}</p>
      ${m.bag.length?inventory():''}<p>仓库余额　◈ ${money(profile.credits)}</p>`,[['再次行动',deploy],['返回大厅',home]]);
  }
  function event(type,item) {
    scene.event(type,item);play(type);
    if (type==='hit' || type==='kill') hud.hit();
    if (type==='kill') hud.toast('击落'+(item.heavy?'重型':'')+'巡逻机　·　残骸可搜索',1.5);
    if (type==='heal') hud.toast('治疗剂  +'+item+' HP',1.5);
    if (type==='loot') {
      const loot=item.chest.item;
      const note=item.discarded===loot?'背包已满，保留原物资':loot.name+'  +'+loot.value+(item.discarded?'　替换 '+item.discarded.name:'');
      const kits=item.chest.supplies.kits;
      hud.toast(note+'　弹药 +'+item.ammo+(kits?'　治疗剂 +'+kits:''));
    }
  }
  function lock() {
    if (!mobile && canvas.requestPointerLock && !document.pointerLockElement) {
      canvas.requestPointerLock()?.catch(()=>{hud.toast('拖动鼠标或使用方向键瞄准，空格开火');});
    }
  }
  function release() {
    cancelAnimationFrame(frame);
    if(document.pointerLockElement===canvas) document.exitPointerLock();
    keys.clear();drag=null;resetStick();
    $('touch').querySelector('[data-key=aim]').setAttribute('aria-pressed','false');
  }
  function resume() {
    hidePanel();lock();phase='run';last=performance.now();
    frame=requestAnimationFrame(tick);
  }
  function prepare() {
    ready=createScene(canvas,assets.map).then(s=>{scene=s;}).catch(error=>{
      console.error(error);
      $('load').hidden=false;
      $('load').querySelector('div').hidden=true;
      $('load').querySelector('span').textContent='场景加载失败 · '+error.message;
      $('deploy').textContent='重新加载';
    });
  }
  async function deploy() {
    if (phase==='loading'||phase==='run') return;
    phase='loading';hidePanel();audioEngine.start();play('tap');
    $('deploy').disabled=true;
    $('lobby').hidden=false;$('hud').hidden=true;
    if (!$('load').querySelector('div').hidden) {
      $('load').hidden=false;
      $('load').querySelector('span').textContent='正在接入京师广场…';
    } else {location.reload();return;}
    lock();
    await ready;
    if (!scene) {home();return;}
    scene.reset();
    m=new Match(profile,event);
    $('load').hidden=$('lobby').hidden=true;
    $('hud').hidden=false;
    $('hud').classList.toggle('mobile',mobile);
    hud.toast(mobile?'左侧移动 · 右侧拖动瞄准 · 长按交互':'靠近前方物资箱，按住 E 搜索',4);
    phase='run';last=performance.now();
    if(document.hidden) pause();
    else frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    if(phase!=='run')return;
    const delta=Math.max(0,(now-last)/1000);
    last=now;
    const key=k=>Number(keys.has(k));
    const input={
      x:key('KeyD')-key('KeyA')+stick.x, y:key('KeyW')-key('KeyS')+stick.y,
      turn:key('ArrowRight')-key('ArrowLeft'),tilt:key('ArrowDown')-key('ArrowUp'),
      sprint:key('ShiftLeft')||key('ShiftRight')||Math.hypot(stick.x,stick.y)>.93,
      aim:key('aim'),fire:key('fire')||key('Space'),use:key('KeyE'),touch:mobile
    };
    // Short simulation steps preserve projectile hits and wall contact at low frame rates.
    let left=delta;
    while (left>0 && !m.result) {
      const step=Math.min(left,1/60);
      m.update(step,input);left-=step;
    }
    scene.render(m,delta);hud.draw(m,scene.camera,mobile);
    if (m.result) finish();
    else frame=requestAnimationFrame(tick);
  }
  function press(code) {
    keys.add(code);
    // A brief tap can begin and end between two animation frames.
    if (code==='fire'||code==='Space') {m.aim(mobile);m.fire();}
    if(code==='KeyR')m.startReload();
    if(code==='KeyQ')m.heal();
  }
  $('radar').onclick=()=>pause(true);
  $('stop').onclick=()=>pause();
  document.addEventListener('keydown',e=>{
    if (e.metaKey||e.ctrlKey||e.altKey||e.repeat) return;
    const k=e.code;
    if (k==='Escape' || k==='KeyP' || ((k==='KeyM'||k==='Tab') && (phase==='run'||phase==='pause'))) {
      e.preventDefault();
      if (phase==='run') pause(k==='KeyM'||k==='Tab');
      else if (!$('modal').hidden) close();
      return;
    }
    if (phase!=='run')return;
    e.preventDefault();press(k);
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  document.addEventListener('contextmenu',e=>{if(phase==='run')e.preventDefault();});
  document.addEventListener('pointerlockchange',()=>{
    if (!document.pointerLockElement && phase==='run') pause();
  });
  window.addEventListener('blur',()=>pause());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  canvas.onpointerdown=e=>{
    if(phase!=='run')return;
    if (e.pointerType==='touch') {
      mobile=true;$('hud').classList.add('mobile');
    } else {
      press(e.button===2?'aim':'fire');
      lock();
    }
    if(!document.pointerLockElement) {
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};
      canvas.setPointerCapture(e.pointerId);
    }
  };
  function look(x,y) {
    const scale=(mobile?.0048:.0023)/(m.aiming?m.gun.zoom:1);
    m.look(x*scale,y*scale);
  }
  document.addEventListener('mousemove',e=>{
    if(phase==='run' && document.pointerLockElement===canvas) look(e.movementX,e.movementY);
  });
  canvas.onpointermove=e=>{
    if(phase!=='run'||drag?.id!==e.pointerId||document.pointerLockElement)return;
    look(e.clientX-drag.x,e.clientY-drag.y);
    drag.x=e.clientX;drag.y=e.clientY;
  };
  canvas.onpointerup=canvas.onpointercancel=e=>{
    if (e.pointerType!=='touch')keys.delete(e.button===2?'aim':'fire');
    if (drag?.id===e.pointerId)drag=null;
  };
  document.addEventListener('mouseup',e=>{if(!mobile)keys.delete(e.button===2?'aim':'fire');});
  const pad=$('stick');
  function resetStick() {stick.x=stick.y=0;pad.firstElementChild.style.transform='';}
  function moveStick(e) {
    const box=pad.getBoundingClientRect();
    const x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2;
    const scale=Math.max(box.width*.32,Math.hypot(x,y));
    stick.x=x/scale;stick.y=-y/scale;
    pad.firstElementChild.style.transform='translate('+stick.x*31+'px,'+(-stick.y*31)+'px)';
  }
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);moveStick(e);};
  pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))moveStick(e);};
  pad.onlostpointercapture=resetStick;
  for(const button of document.querySelectorAll('#touch button')) {
    if (button.dataset.key==='aim') {
      button.onclick=()=>{
        if (keys.has('aim')) keys.delete('aim'); else keys.add('aim');
        button.setAttribute('aria-pressed',String(keys.has('aim')));
      };
      continue;
    }
    button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);press(button.dataset.key);};
    button.onlostpointercapture=()=>keys.delete(button.dataset.key);
  }
  $('deploy').onclick=deploy;
  $('deploy').disabled=false;
  prepare();
}
