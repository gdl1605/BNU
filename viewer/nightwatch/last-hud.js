import {angle,clamp,distance} from './engine.js';

const $=id=>document.getElementById(id);
function label(id,s){
 const node=$(id);s=String(s??'');
 if(node.textContent!==s)node.textContent=s
}
function button(id,key,act){
 return '<button tabindex="-1" id="'+id+'" data-action="'+act+'" hidden><kbd>'+key+'</kbd><span></span></button>'
}
function setButton(id,word){
 const b=$(id);
 if(b.hidden!==!word)b.hidden=!word;
 if(word&&b.lastChild.textContent!==word)b.lastChild.textContent=word
}
function percent(id,n){$(id).style.width=(100*clamp(n||0,0,1)).toFixed(1)+'%'}

export function initLastHUD(action){
 const root=$('reel');
 root.innerHTML=`
 <div id="rLeft"><b id="rNight"></b><div id="rChapter"></div><div class="mini" id="rProgress"></div></div>
 <div id="rRight"><div id="rTime"></div><div id="rSan"><span id="rValue"></span><div class="meterBar"><i id="rSanBar"></i></div></div></div>
 <div id="rGoalBlock"><div id="rGoal"></div><div id="rHint"></div><div id="rAlarm" hidden></div></div>
 <div id="rThreat" hidden><i></i><i></i><i></i><i></i></div>
 <div id="rGuide" hidden></div><div id="rCross"></div>
 <div id="rMeter" hidden><span id="rMeterName"></span><div class="meterBar"><i id="rFill"></i></div></div>
 <div id="rWords" aria-live="polite" hidden><small id="rFrom"></small><span id="rText"></span></div>
 <div id="rTip" role="status" hidden></div>
 <div id="rMove"><div class="mini"><span class="walkLabel">WASD 行走　</span>Shift 跑<div id="rRun"><i id="rEnergy"></i></div></div></div>
 <div id="rChoices">${[1,2,3,4].map(n=>button('rPick'+n,n,n)).join('')}</div>
 <div id="rQuick">${button('rTarget','空格','aim')}${button('rM','M','camera')}${button('rF','F','lamp')}${button('rDo','E','use')}${button('rBack','退格','back')}</div>
 <div id="rFeet" class="mini">P　暂停</div><button tabindex="-1" id="rMobilePause" data-action="pause">暂停</button>
 <div id="rNav" hidden><button data-code="KeyW" aria-label="前进">▲</button><button data-code="ShiftLeft">跑</button>
 <button data-code="KeyA" aria-label="左移">◀</button><button data-code="KeyS" aria-label="后退">▼</button><button data-code="KeyD" aria-label="右移">▶</button></div>
 <div id="rFlash"></div>`;
 for(const b of root.querySelectorAll('[data-action]')){
  b.addEventListener('click',e=>{e.preventDefault();b.blur();action(b.dataset.action)})
 }
 const flash=$('rFlash');
 function expose(color,soft){
  for(const a of flash.getAnimations())a.cancel();
  flash.className=soft?'':color;
  flash.animate([{opacity:0},{opacity:soft?.7:color==='white'?.42:.91,offset:.18},{opacity:0}],{duration:soft?410:300})
 }
 function update(v,camera,locked){
  const {game:g,card:h,showing,tip,night}=v;
  if(root.dataset.phase!==g.phase)root.dataset.phase=g.phase;
  if(root.dataset.night!==String(night))root.dataset.night=String(night);
  root.dataset.camera=g.film?'up':'down';
  root.classList.toggle('cinema',!!h.cinematic);
  root.classList.toggle('filming',!!g.film);
  root.classList.toggle('unlocked',!locked);
  label('rNight',night===3?'第三夜　/　画外人':'第四夜　/　最后一条');
  label('rChapter',h.chapter);label('rProgress',h.progress);
  label('rTime',h.clock||v.info.time);label('rValue','SAN  '+Math.round(g.san));
  $('rSan').classList.toggle('danger',g.san<40);percent('rSanBar',g.san/100);
  $('rCross').hidden=!!g.locked||!!h.cinematic||!!h.cleanAim||g.film&&h.ready;
  root.classList.toggle('haveLines',!!showing);
  $('rCross').classList.toggle('lit',!!h.ready);
  label('rGoal',h.goal);label('rHint',h.hint);
  label('rAlarm',h.warning);$('rAlarm').hidden=!h.warning;
  $('rMeter').hidden=!Number.isFinite(h.meter);
  if(!$('rMeter').hidden){label('rMeterName',h.meterLabel);percent('rFill',h.meter)}
  $('rThreat').hidden=!(h.reverse>0);
  if(h.reverse>0)$('rThreat').style.inset=(7.2+Math.min(1,h.reverse)*19)+'%';
  $('rMove').hidden=$('rNav').hidden=!h.walk;
  if(h.walk)percent('rEnergy',g.stamina/100);
  $('rWords').hidden=!showing;
  if(showing){
   label('rFrom',showing.who+(showing.type==='fake'?' · 其他设备':''));
   label('rText',showing.s);$('rWords').classList.toggle('warn',showing.type==='warn'||showing.type==='fake')
  }
  const nearTip=tip&&(!showing||tip.s!==showing.s);
  $('rTip').hidden=!nearTip;
  if(nearTip)label('rTip',tip.s);
  setButton('rF',h.lamp);setButton('rM',h.camera);setButton('rDo',h.use);
  setButton('rBack',h.back);setButton('rTarget',h.focus&&!g.locked?'对准':'');
  for(let i=0;i<4;i++)setButton('rPick'+(i+1),h.choices?.[i]);
  const target=h.focus,guide=$('rGuide');
  const pick=!h.hideMark&&target?.name?h.choices?.indexOf(target.name):-1;
  for(let i=0;i<4;i++)$('rPick'+(i+1)).classList.toggle('hot',i===pick);
  guide.hidden=!target||!!h.hideMark||!!g.locked||!!h.cinematic;
  if(guide.hidden)return;
  const a=g.yaw-angle(g.player,target),side=Math.sin(a),front=Math.cos(a),dist=distance(g.player,target);
  const fov=Math.tan(camera.fov*Math.PI/360),extent=fov*camera.aspect;
  const away=front<.16||Math.abs(side/front)>.81*extent;
  const x=away?(side<0?.117:.883):.5+.5*side/(extent*front);
  const pitch=target.pitch??Math.atan2((target.y??g.height)-g.height,Math.max(dist,.01));
  if(!h.walk&&pick>=0&&away){guide.hidden=true;return}
  const y=away&&side<0&&h.choices?.length?.28:away?.46:clamp(.5+.5*Math.tan(clamp(g.pitch-pitch,-1,1))/fov+.09,.31,.665);
  guide.style.left=clamp(x,Math.min(.29,82/innerWidth),1-Math.min(.29,82/innerWidth))*100+'%';
  guide.style.top=y*100+'%';
  label('rGuide',(away&&side<0?'◀ ':'')+(target.name||'目标')+(h.walk&&dist>1.5?' '+Math.ceil(dist)+' m':'')+(away&&side>=0?' ▶':''))
 }
 return {expose,update}
}
