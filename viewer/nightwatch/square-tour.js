import {clamp} from './engine.js';

// Original survey camera positions in the game's metre coordinate system.
// The same campus geometry, lighting and fog are used for the playable nights.
const sites=[
 {title:'木铎金声',note:'第一夜的起点。沿着环带向上看，顶钮下还有一排小铎。',pos:[-27.67,1.695,.42],at:[-44.4,5.83,-11.6],lens:55},
 {title:'百年铭文',note:'铁灰色的铎身下，碑记和金色题字留在原地。',pos:[-33.04,1.68,-11.48],at:[-44.4,5.92,-11.6],lens:64},
 {title:'西廊树影',note:'两棵树，是夜里惊起乌鸦的地方。看路缘的草叶和新刷的白灰。',pos:[-25.91,1.69,-6.82],at:[-31.32,1.39,-3.9],lens:66},
 {title:'前主楼',note:'从草坪西侧看过去，正门上方是层叠的挑檐和采光顶。',pos:[-22.4,1.68,-47.86],at:[0,16.71,-95.47],lens:62},
 {title:'京师大厦',note:'从东侧教学楼的树下仰望，楼顶的字藏在树梢后面。',pos:[39.26,1.76,-23.2],at:[74,24.56,-16.68],lens:67},
 {north:true,title:'沿路向北',note:'把镜头放回最后一条片子的机位。天快亮的时候，会有人从身边骑过去。',pos:[-25.97,1.7,-7.88],at:[-25.31,4.1,-61.61],lens:54},
 {ride:true,title:'去上课',note:'车铃还没响，人已经从木铎前骑过去了。',pos:[-20.73,1.285,-16.77],at:[-24.8,1.03,-14.78],lens:41},
 {classroom:true,title:'赶早八',note:'两个人背着书包去赶早八。我们以前也走这条路。',pos:[-27.35,1.61,-43.97],at:[-18.65,1.02,-43.95],lens:46},
 {night:true,title:'最后一盏灯',note:'慢慢拉向破晓。西楼最后一个人几点关灯？',pos:[-51.5,1.735,-10.27],at:[-68.22,8.5,-10.45],lens:37},
 {title:'替你带的早饭',note:'两杯豆浆，一杯已经拿走了。青色车筐里，还留着另一份。',pos:[-51.14,1.735,-28.66],at:[-52.34,.874,-29.05],lens:45},
 {title:'露天放映',note:'西侧双头灯上贴的招募海报。那天晚上，我就是在这里遇见牛牛的。',pos:[-23.33,1.715,-18.41],at:[-23,1.545,-19.8],lens:43}
];
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
export function locationPanel(open,exit){
 const v={i:0,look:0,step:0,dx:0,dy:0,zoom:1,dawn:.62,to:.62,pure:false,hold:false,mark:0};
 open('tour',`<div id="tour">
  <div id="lookHere" aria-label="拖动取景"></div>
  <div class="tourHead"><div><div class="cam">电影社　/　京师广场勘景</div><strong id="tourTitle"></strong></div>
  <div class="tourBack"><button id="clearPlate">纯画面</button><button id="done">返回图鉴</button></div></div>
  <div class="grade">
   <button id="goDark">夜深</button><input id="tourLight" type="range" min="0" max="100" value="62" aria-label="天光"><button id="goLight">破晓</button>
  </div>
  <div class="shotAction" hidden><button id="holdSpot" aria-pressed="false">定格</button><button id="newWalk">重放</button></div>
  <div class="tourControls">
   <div id="lensInfo"><small id="lensNo"></small><span id="tourDetail"></span></div>
   <div class="tourPicker"><button id="previousSpot" aria-label="上一处">‹</button>
   <div id="shotNumbers">${sites.map((s,i)=>'<button id="spot'+i+'" aria-label="'+s.title+'">'+pad(i+1)+'</button>').join('')}</div>
   <button id="nextSpot" aria-label="下一处">›</button></div>
   <div class="tourFocal"><button id="narrowView" aria-label="拉近">＋</button><button id="homeView">复位</button><button id="wideView" aria-label="拉远">－</button></div>
  </div></div>`);
 const still=p=>{
  v.hold=p;$('holdSpot').setAttribute('aria-pressed',String(p));$('holdSpot').textContent=p?'继续':'定格'
 };
 const resetWalk=()=>{still(false);v.mark++};
 $('holdSpot').onclick=()=>still(!v.hold);$('newWalk').onclick=resetWalk;
 const aim=()=>{
  v.zoom=1;v.dx=v.dy=0;const p=sites[v.i];
  const x=p.at[0]-p.pos[0],z=p.at[2]-p.pos[2],h=p.at[1]-p.pos[1];
  v.look=Math.atan2(-x,-z);v.step=Math.atan2(h,Math.hypot(x,z))
 };
 function select(i){
  v.i=(i+sites.length)%sites.length;aim();
  const entry=sites[v.i];v.ride=!!entry.ride;v.north=!!entry.north;v.classroom=!!entry.classroom;
  v.morning=v.ride||v.north||v.classroom||v.i===3;
  $('holdSpot').parentElement.hidden=!v.morning;
  if(entry.night&&v.to>.24)light(.085);
  else if(!entry.night&&v.to<.54&&(v.morning||v.i>=9))light(.89);
  resetWalk();
  const bar=$('shotNumbers'),spot=$('spot'+v.i);
  bar.scrollLeft=spot.offsetLeft-(bar.clientWidth-spot.clientWidth)/2;
  $('tourTitle').textContent=entry.title;$('tourDetail').textContent=entry.note;
  $('lensNo').textContent='CAM 03　　'+pad(v.i+1)+' / '+pad(sites.length);
  sites.forEach((_,j)=>$('spot'+j).setAttribute('aria-pressed',String(j===v.i)))
 }
 function plate(state){
  v.pure=state;$('tour').classList.toggle('noFilm',state);
  $('clearPlate').textContent=state?'显示操作':'纯画面'
 }
 const light=n=>{v.to=n;$('tourLight').value=n*100};
 const zoom=factor=>{v.zoom=clamp(v.zoom*factor,.84,2.6)};
 sites.forEach((_,j)=>$('spot'+j).onclick=()=>select(j));
 $('previousSpot').onclick=()=>select(v.i-1);$('nextSpot').onclick=()=>select(v.i+1);
 $('tourLight').oninput=e=>{v.to=+e.target.value/100};
 $('goDark').onclick=()=>light(0);$('goLight').onclick=()=>light(1);
 $('clearPlate').onclick=()=>plate(!v.pure);
 $('homeView').onclick=aim;$('narrowView').onclick=()=>zoom(1.25);$('wideView').onclick=()=>zoom(.8);
 const drag=$('lookHere');
 let a=null;
 drag.onpointerdown=e=>{drag.setPointerCapture(e.pointerId);a=[e.pointerId,e.clientX,e.clientY,v.dx,v.dy]};
 drag.onpointermove=e=>{
  if(!a||e.pointerId!==a[0])return;
  const k=1.86/Math.min(920,innerHeight)/v.zoom;
  v.dx=a[3]+(e.clientX-a[1])*k;v.dy=clamp(a[4]+(e.clientY-a[2])*k,-.93-v.step,1.32-v.step)
 };
 drag.onpointerup=e=>{if(a&&e.pointerId===a[0]&&Math.hypot(e.clientX-a[1],e.clientY-a[2])<6)plate(!v.pure);a=null};
 drag.onlostpointercapture=()=>a=null;
 drag.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.1:.91)};
 v.key=k=>{
  if(k==='ArrowRight')select(v.i+1);
  else if(k==='ArrowLeft')select(v.i-1);
  else if(/^Digit[0-9]$/.test(k))select((+k.at(-1)||10)-1);
  else if(v.morning&&k==='Space')still(!v.hold);
  else if(v.morning&&k==='KeyR')resetWalk();
  else if(k==='KeyH')plate(!v.pure);
  else return false;
  return true
 };
 v.tick=(camera,dt)=>{
  v.dawn+=(v.to-v.dawn)*(1-Math.exp(-dt*5.45));
  if(Math.abs(v.to-v.dawn)<.0007)v.dawn=v.to;
  const spot=sites[v.i],a=camera.aspect;
  const f=clamp((spot.lens+39*Math.max(0,(1.17-a)/.71))/v.zoom,22,110);
  if(Math.abs(f-camera.fov)>.001){camera.fov=f;camera.updateProjectionMatrix()}
  camera.position.fromArray(spot.pos);
  camera.rotation.set(v.step+v.dy,v.look+v.dx,0,'YXZ')
 };
 $('done').onclick=exit;select(0);return v
}
