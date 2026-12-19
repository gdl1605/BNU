import * as T from 'three';
import {createAudio} from './bath/audio.js';
import {createRoom, lights, mid, tilt} from './bath/room.js';
import {createFrog} from './bath/frog.js';
import {laughDuration} from './bath/yellow/laugh.js';
import {createDog} from './bath/dog.js';
import {createMouse} from './bath/mouse.js';
import {createToiletries} from './bath/toiletries.js';
import {sprayTool} from './bath/spray.js';
import {createEffects} from './bath/effects.js';

const $=id=>document.getElementById(id);
const {damp,clamp}=T.MathUtils;
function start() {
  const stage=$('stage'),renderer=new T.WebGLRenderer({canvas:stage,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setClearColor(0xc6f4e8);
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-5,5,4,-4,.05,45);
  camera.rotation.x=-tilt;
  scene.add(camera);
  lights(scene);
  const room=createRoom(scene),audio=createAudio();
  const home={dog:-.60,mouse:-.025,pink:-.14,frog:-.061};
  const makePet={dog:createDog,mouse:createMouse,pink:()=>createFrog(true),frog:createFrog};
  const pets=new Map();
  let id='dog',frog=createDog(),bath=frog.bath,tool='water',preview=false,motion=0;
  pets.set(id,frog);
  const petButtons=[...document.querySelectorAll('[data-pet]')];
  const toolButtons=[...document.querySelectorAll('[data-tool]')];
  const fx=createEffects($('foam'));
  scene.add(frog.root);
  const shower=sprayTool(scene,camera),toiletries=createToiletries(scene,camera);
  const pointers=new Map(),raycaster=new T.Raycaster(),aim=new T.Vector2(),look=new T.Vector2();
  const v=new T.Vector3(),focus=new T.Vector2(),cursor=new T.Vector2();
  const offset=new T.Vector3(0,Math.sin(tilt)*14,Math.cos(tilt)*14);
  let w,h,worldW,worldH,H,W,zoom=1,goal=1,offsetX=0,offsetY=0;
  let time=0,last=performance.now(),yaw=home[id],targetYaw=yaw,velocity=0;
  let sound=true,mode='idle',started=false,won=false,pinch=0,contact=null;
  let lastClean=0,tipped=0,hintPoint=null,celebrate=-Infinity,score=-1,lastMove=-10;
  // The frog first gets a clean, still pose. Only a completed rinse can
  // arm this one-shot transition, never the gallery or a restored score.
  let laughDue=null,laughStarted=null;
  const hitAt=new T.Vector3();
  const previous=new T.Vector2();
  let first=true, snap=false, closeup=false;
  const threshold=.979; // Rinse off tiny remnants between the toes at the end.
  function view() {
    W=worldW/zoom;H=worldH/zoom;
    camera.left=-W/2;camera.right=W/2;camera.top=H/2;camera.bottom=-H/2;
    camera.position.copy(offset);
    camera.position.x+=offsetX;
    camera.position.y+=mid+offsetY*Math.cos(tilt);camera.position.z-=offsetY*Math.sin(tilt);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function resize(){
    w=stage.clientWidth;h=stage.clientHeight;
    if(w<=0||h<=0)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.max(1,Math.sqrt(2400000/(w*h)))));
    renderer.setSize(w,h,false);
    fx.resize(w,h);
    const tall=w/h<.85;
    worldH=tall?Math.max(7.84,3.85*h/w):7.02;
    if(!tall&&(w<=1060||w/h<=1.3)&&h>600)worldH=7.48;
    worldW=worldH*w/h;
    room.resize(worldW,worldH);
    fit();
    view();
  }
  function fit(){
    const size=id==='dog'?Math.min(1.076,worldW/4.29):id==='mouse'?Math.min(1.02,worldW/4.31):id==='pink'?Math.min(1,worldW/4.04):1;
    frog.root.scale.setScalar(size);
  }
  resize();window.addEventListener('resize',resize);
  function pick(p) {
    raycaster.setFromCamera(p,camera);
    return raycaster.intersectObject(frog.root,true)[0];
  }
  function point(e){
    return new T.Vector2(e.clientX/w*2-1,1-e.clientY/h*2);
  }
  function dist(){
    const [a,b]=pointers.values();return Math.max(5,Math.hypot((a.x-b.x)*w,(a.y-b.y)*h));
  }
  function setZoom(to,p) {
    goal=clamp(to,.8,1.86);
    focus.x=clamp(offsetX+p.x*W*.5,-1.32,1.32);
    focus.y=clamp(offsetY+p.y*H*.5,-2.36,2.36);
  }
  function stop() {
    mode='idle';pointers.clear();audio.spray(false);audio.scrub('water',false,0);contact=null;stage.className='';
  }
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    e.preventDefault();audio.unlock();
    stage.setPointerCapture(e.pointerId);
    const p=point(e);pointers.set(e.pointerId,p);
    aim.copy(p);
    velocity=0;snap=false;
    if(pointers.size>=2) {mode='pinch';pinch=dist();audio.spray(false);audio.scrub('water',false,0);return;}
    if(!won&&!preview&&pick(p)) {
      mode='wash';stage.className='aim';first=true;
      if(!started)lastClean=time;
      started=true;targetYaw=yaw;
    } else {
      mode='drag';stage.className='turn';lastMove=time;
      fx.pop(e.clientX,e.clientY)&&audio.pop();
    }
  });
  stage.addEventListener('pointermove',e=>{
    const p=point(e);
    const old=pointers.get(e.pointerId);
    if(!old&&pointers.size)return;
    aim.copy(p);look.set(p.x,p.y);
    if(!old){
      if(e.pointerType==='mouse'&&!won&&!preview)stage.className=pick(p)?'aim':'';
      return;
    }
    pointers.set(e.pointerId,p);
    if(mode==='pinch'&&pointers.size>=2){
      const d=dist(), [a,b]=pointers.values();
      setZoom(goal*d/pinch,cursor.copy(a).lerp(b,.5));
      pinch=d;
    }
    if(mode==='drag') {
      const delta=(p.x-old.x)*Math.min(w/h*2.73,4.5)*Math.max(1,1.03*h/w);
      velocity=clamp(delta/Math.max(.021,time-lastMove),-5.5,5.5);
      lastMove=time;targetYaw+=delta;
      if(zoom>1.02)focus.y=clamp(focus.y-(p.y-old.y)*H*1.35,-2.35,2.35);
    }
  });
  function release(e){
    if(!pointers.delete(e.pointerId))return;
    if(!pointers.size){
      if(time-lastMove>.12)velocity=0;
      stop();
    }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,release);
  window.addEventListener('blur',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  stage.addEventListener('wheel',e=>{
    e.preventDefault();
    setZoom(goal*Math.exp(-clamp(e.deltaY*(e.deltaMode?14:1),-250,250)*.00156),point(e));
  },{passive:false});
  function turn(angle) {
    stop();velocity=0;targetYaw=yaw+angle;snap=true;
    goal=1;lastClean=time;hintPoint=null;$('locate').hidden=true;
  }
  $('locate').onclick=()=>{
    audio.unlock();audio.pop();
    if(tool!=='water'&&bath.suds>.01){ chooseTool('water'); return; }
    const p=bath.remaining();
    if(!p||bath.fraction<.40)turn(Math.PI);
    else {
      const delta=-Math.atan2(p.x,p.z);
      turn(Math.abs(delta)>.36?delta:0);
      hintPoint=frog.root.worldToLocal(p);
      tipped=time+2.85;
    }
  };
  function note(msg) {
    $('tip').textContent=msg;$('tip').className='show';
    tipped=time+1.3;
  }
  function hud(){
    $('game').classList.toggle('preview',preview);
    $('game').classList.toggle('complete',won&&!preview);
    $('inspect').setAttribute('aria-pressed',String(preview));
    $('inspect').setAttribute('aria-label',preview?'返回洗澡':'看模型');
    $('inspect').title=preview?'返回洗澡':'查看干净的模型';
    $('inspect').querySelector('span').textContent=preview?'返回洗澡':'看模型';
    $('won').hidden=!won||preview;
    document.querySelector('footer').hidden=won&&!preview;
    $('locate').hidden=true;
    $('tip').className='';
    bath.inspect(preview);
    for(const btn of petButtons){
      const key=btn.dataset.pet;
      btn.setAttribute('aria-pressed',String(key===id));
      btn.classList.toggle('bathed',!!pets.get(key)?.done);
    }
    for(const btn of toolButtons)btn.setAttribute('aria-pressed',String(btn.dataset.tool===tool));
    $('action').textContent={water:'按住喷水',soap:'来回搓洗',gel:'按住起泡'}[tool];
    meter();
  }
  function chooseTool(next){
    stop();tool=next;motion=0;lastClean=time;
    audio.unlock();audio.pop();hud();
    note({water:'按住冲洗，把泥点和泡沫一起冲掉',soap:'按住来回搓，再用花洒冲净',gel:'按住挤出沐浴露，再用花洒冲净'}[tool]);
  }
  function resetView(){
    velocity=0;zoom=goal=1;offsetX=offsetY=0;focus.set(0,0);
    aim.set(0,0);look.set(0,0);contact=hintPoint=null;
    tipped=0;lastClean=time;motion=0;celebrate=-Infinity;
    laughDue=laughStarted=null;
    $('game').classList.remove('closeup');closeup=false;
    fx.reset();fit();view();
  }
  function choosePet(next){
    if(next===id){turn(home[id]-yaw);return;}
    stop();audio.unlock();audio.reset();audio.select(next);
    if(!preview)frog.angle=yaw;
    frog.started=started;
    scene.remove(frog.root);
    id=next;
    if(!pets.has(id))pets.set(id,makePet[id]());
    frog=pets.get(id);bath=frog.bath;
    scene.add(frog.root);
    won=!!frog.done;started=!!frog.started;
    targetYaw=preview?home[id]:frog.angle??home[id];
    yaw=targetYaw-.22;snap=true;
    resetView();hud();
  }
  for(const btn of petButtons)btn.onclick=()=>choosePet(btn.dataset.pet);
  for(const btn of toolButtons)btn.onclick=()=>chooseTool(btn.dataset.tool);
  $('inspect').onclick=()=>{
    stop();audio.unlock();if(won)audio.reset();audio.pop();
    if(!preview)frog.angle=yaw;
    preview=!preview;resetView();hud();
    targetYaw=preview?home[id]:frog.angle??home[id];
    yaw=targetYaw;
    if(preview)note('拖动旋转模型，清洗进度已保留');
  };
  function meter(){
    const n=won?100:Math.min(99,Math.floor(100*bath.fraction/threshold));
    if(score===n)return;
    score=n;
    $('amount').style.width=n+'%';$('score').textContent=n+'%';
    $('meter').setAttribute('aria-valuenow',n);
  }
  function finish(){
    won=frog.done=true;
    turn(Math.atan2(Math.sin(home[id]-yaw),Math.cos(home[id]-yaw)));
    bath.finish();
    hud();
    audio.finish(id==='frog');
    fx.win();
    if(id==='frog'){
      frog.settle();
      laughDue=performance.now()+720;
    }else celebrate=time;
  }
  function victoryPose(){
    if(!won||preview)return -1;
    if(id!=='frog')return time-celebrate;
    const now=performance.now();
    if(laughDue!==null && now>=laughDue && bath.fraction===1 && bath.suds===0){
      laughDue=null;
      laughStarted=now;
      audio.laugh();
    }
    return laughStarted===null?-1:(now-laughStarted)/1000;
  }
  function restart(){
    stop();audio.unlock();audio.reset();audio.pop();frog.reset();fx.reset();
    targetYaw=home[id];yaw=targetYaw-.27;
    preview=started=won=frog.done=false;
    tool='water';
    resetView();hud();
  }
  $('again').onclick=$('reset').onclick=restart;
  $('audio').onclick=()=>{
    sound=!sound;
    audio.setEnabled(sound);
    const msg=sound?'关闭音效':'开启音效';
    $('audio').title=msg;$('audio').setAttribute('aria-label',msg);
    $('audio').setAttribute('aria-pressed',sound);
    if(sound)audio.pop();
    note(sound?'音效已开启':'音效已关闭');
  };
  window.addEventListener('keydown',e=>{
    if(e.repeat)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn((e.key==='ArrowLeft'?-1:1)*Math.PI*.5);
    if(e.key==='0'){goal=1;targetYaw=home[id];}
    if(e.key==='Escape'&&preview)$('inspect').click();
  });
  function rinse(dt){
    if(mode!=='wash') {motion=0;contact=null;return;}
    motion=first?0:clamp(Math.hypot((aim.x-previous.x)*W,(aim.y-previous.y)*H)/Math.max(.001,dt*9),0,1);
    const n=first?1:Math.min(8,Math.max(1,Math.ceil(Math.hypot((aim.x-previous.x)*W,(aim.y-previous.y)*H)/.5)));
    let delta=0;
    for(let i=1;i<=n;i++){
      cursor.copy(previous).lerp(aim,i/n);
      const hit=pick(cursor);
      aim.depth=hit?hit.distance:14;
      if(hit){
        contact=frog.root.worldToLocal(hitAt.copy(hit.point));
        delta+=bath.wash(raycaster.ray,hit.distance,dt/n,tool,motion);
      } else contact=null;
    }
    first=false;previous.copy(aim);
    if(delta>.00002) {lastClean=time;hintPoint=null;}
    if(contact){
      const x=(aim.x+1)*w*.5,y=(1-aim.y)*h*.5;
      if(tool==='water')fx.splash(x,y,delta>.00002,dt,zoom);
      else fx.lather(x,y,tool,dt,zoom);
    }
    if(tool==='water'&&bath.fraction>=threshold&&bath.suds<.27)finish();
  }
  function frame(now) {
    const dt=clamp((now-last)/1000,0,.09);last=now;time+=dt;
    if(mode==='idle') { targetYaw+=velocity*dt;velocity*=Math.exp(-8.6*dt);}
    yaw=damp(yaw,targetYaw,snap?7:19,dt);
    zoom=damp(zoom,goal,13,dt);
    if(closeup!==(zoom>1.16)){
      closeup=zoom>1.16;
      $('game').classList.toggle('closeup',closeup);
    }
    offsetX=damp(offsetX,focus.x*Math.max(0,1-1/zoom),17,dt);
    offsetY=damp(offsetY,focus.y*Math.max(0,1-1/zoom),17,dt);
    view();
    frog.root.rotation.y=yaw;
    const elapsed=victoryPose();
    const happy=elapsed>=0&&elapsed<(id==='frog'?laughDuration:3.6);
    frog.animate(time,dt,contact,happy,look,elapsed);
    frog.root.updateMatrixWorld(true);
    room.animate(time,frog.contact);
    rinse(dt);meter();
    bath.updateFoam(time);
    const active=mode==='wash'&&!won&&!preview;
    audio.spray(active&&tool==='water');audio.hit(contact?1:0);audio.scrub(tool,active,motion);
    shower.update(time,dt,W,H,aim,active,won||preview||tool!=='water');
    toiletries.update(time,dt,W,H,aim,active,won||preview,tool);
    renderer.render(scene,camera);
    if(tipped<time&&$('tip').className)$('tip').className='';
    const foamTip=tool!=='water'&&bath.suds>.01;
    const canHint=started&&!preview&&!won&&mode==='idle'&&time-lastClean>(foamTip?.55:2.6)&&time>tipped;
    if($('locate').hidden===canHint){
      $('locate').hidden=!canHint;
      if(canHint)$('locate').lastElementChild.textContent=foamTip?'换花洒冲净':score>74?'找找剩下的泥点':'转身冲一冲';
    }
    const hint=hintPoint&&time<tipped&&Math.abs(targetYaw-yaw)<.24?frog.root.localToWorld(v.copy(hintPoint)).project(camera):null;
    fx.draw(time,dt,hint);
    if(!$('loading').hidden)$('loading').hidden=true;
    requestAnimationFrame(frame);
  }
  hud();requestAnimationFrame(frame);
}
try{start()}catch(e){
  console.error(e);
  $('loading').textContent='无法启动 3D 游戏，请使用开启了硬件加速的新版 Chrome 或 Edge 浏览器打开。';
}
