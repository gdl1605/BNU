import {sampleAt} from './walkback-core.js';
const $=id=>document.getElementById(id);
const fmt=ms=>{
 const stamp=Math.floor(ms/1000);
 return String(Math.floor(stamp/60)).padStart(2,'0')+':'+String(stamp%60).padStart(2,'0')+'.'+Math.floor(ms%1000/100)
};
export function rollViewer(overlay,memory,back){
 const tape=memory.last;
 if(!tape)return;
 let play=true,view=0,ms=0,speed=1,asking=false,heading=null;
 const ticks=[];
 tape.rows.forEach((r,i)=>{
  if(!i)return;
  const diff=r[5]^tape.rows[i-1][5];
  if(diff&3)ticks.push('<i class="'+(diff&2?'call':'')+'" style="left:'+100*r[0]/tape.duration+'%"></i>')
 });
 overlay('walkback','<div id="rollView">'+
  '<div class="rollHead"><div><small>CAM 02　/　旧带　·　机位不明</small><h2>上一次夜巡</h2></div><button id="done">返回图鉴</button></div>'+
  '<div id="rollTag"><i></i><span id="rollLamp"></span></div>'+
  '<div class="rollControls">'+
   '<div class="rollNotes"><span id="elapsed"></span><span>手电 '+tape.flips+' 次　手机 '+tape.phones+' 次　'+Math.round(tape.length)+' 米</span></div>'+
   '<div class="strip"><div>'+ticks.join('')+'</div><input aria-label="回放时间" id="playHead" min="0" step="1" max="'+tape.duration+'" value="0" type="range"></div>'+
   '<div class="rollBtns"><button id="rollPause">暂停</button><button id="rollViewpoint">机位 · 侧后</button><button id="rollSpeed">1 ×</button><button id="rollForget">抹去这卷</button></div>'+
   '<div id="eraseTape" hidden><span>只清除上趟轨迹。图鉴和结局会保留。</span><button id="keepTape">取消</button><button id="eraseNow">确定抹去</button></div>'+
  '</div></div>');
 const screen=$('rollView'),knob=$('playHead');
 function controls(){
  $('rollPause').textContent=play?'暂停':ms>=tape.duration?'重播':'继续';
  $('rollViewpoint').textContent=['机位 · 侧后','机位 · 正面','机位 · 俯视'][view];
  $('rollSpeed').textContent=speed+' ×';
  $('eraseTape').hidden=!asking;
  for(const node of [...screen.querySelectorAll('.rollBtns button'),knob])node.disabled=asking
 }
 function toggle(){if(ms>=tape.duration)ms=0;play=!play;controls()}
 function next(){view=(view+1)%3;controls()}
 function rate(){speed=speed===1?.5:speed===.5?2:1;controls()}
 function scrub(n){ms=Math.max(0,Math.min(tape.duration,n));play=false;heading=null;controls()}
 $('done').onclick=back;
 $('rollPause').onclick=toggle;$('rollViewpoint').onclick=next;$('rollSpeed').onclick=rate;
 knob.oninput=()=>scrub(+knob.value);
 $('rollForget').onclick=()=>{asking=true;play=false;controls();$('keepTape').focus()};
 $('keepTape').onclick=()=>{asking=false;controls();$('rollForget').focus()};
 $('eraseNow').onclick=()=>{memory.forget();back()};
 const tour={dawn:.24,ghost:null,roll:true,
  key(code){
   if(asking)return false;
   if(code==='Space')toggle();
   else if(code==='KeyC')next();
   else if(code==='ArrowLeft')scrub(ms-1000);
   else if(code==='ArrowRight')scrub(ms+1000);
   else return false;
   return true
  },
  tick(camera,dt){
   if(play){
    ms=Math.min(tape.duration,ms+1000*dt*speed);
    if(ms>=tape.duration){play=false;controls()}
   }
   const s=sampleAt(tape,ms);
   s.opacity=1;tour.ghost=s;
   knob.value=String(ms);
   const name=s.phone?'手机亮起':s.lamp?'手电开':'手电关';
   const clock=fmt(ms)+'　/　'+fmt(tape.duration);
   if($('elapsed').textContent!==clock)$('elapsed').textContent=clock;
   if($('rollLamp').textContent!==name)$('rollLamp').textContent=name;
   screen.dataset.device=s.phone?'phone':s.lamp?'lamp':'none';
   const tight=camera.aspect<.8;
   const target=s.heading-Math.PI;
   if(heading==null)heading=target;
   else if(play)heading+=Math.atan2(Math.sin(target-heading),Math.cos(target-heading))*(1-Math.exp(-dt*4.8));
   const angle=view===2?.03:heading+(view===0?.89:-2.45);
   const d=view===2?.32:tight?4.38:3.14;
   camera.position.set(s.x+Math.sin(angle)*d,view===2?9.24:1.77,s.z+Math.cos(angle)*d);
   camera.lookAt(s.x,view===2?0:.88,s.z);
   const lens=view===2?56:tight?43:53;
   if(camera.fov!==lens){camera.fov=lens;camera.updateProjectionMatrix()}
  }
 };
 controls();return tour
}
