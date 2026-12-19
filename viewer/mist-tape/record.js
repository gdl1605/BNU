import {ping,fx} from './audio.js'
import {places} from './story.js'
const samples=[
 ['门帘摩擦','翻页声'],
 ['日光灯嗡鸣','喇叭试音'],
 ['自行车铃','空场回声']
]
export function record(world,day,place,ui,finish){
 const heading=places[place][3],angles=[heading-.54-day*.12,heading+.58+day*.1]
 let index=0,last=0,stopped=false,ready=false
 world.listen(true)
 ui.innerHTML=`<div id="monitor">
 <b>● REC　/　${places[place][0]}</b>
 <div class="head"><strong></strong><span>拖动环视或按 ← → 寻找声源</span></div>
 <div id="ring"></div>
 <div class="meter"><canvas width="600" height="80"></canvas><div class="channel"><i></i></div><div class="readout"></div></div>
 <div class="recordBtns"><button class="red">E　收录</button><button>自动采音</button></div>
 </div>`
 const m=ui.firstChild,ctx=m.querySelector('canvas').getContext('2d')
 const names=samples[day],dial=m.querySelector('i'),readout=m.querySelector('.readout')
 function done(manual){
 if(stopped)return
 stopped=true;world.listen(false);fx(3);finish(manual)
 }
 function take(){
 if(!ready||stopped)return
 fx(1);ready=false;m.classList.remove('tuned')
 if(++index===2)done(true)
 }
 m.querySelector('.red').onclick=take;m.querySelector('button:last-child').onclick=()=>done(false)
 function frame(t){
 if(stopped)return
 const delta=angles[index]-world.position().yaw,a=Math.atan2(Math.sin(delta),Math.cos(delta))
 const value=Math.max(0,1-Math.abs(a)/1.65)
 ready=Math.abs(a)<.17
 m.classList.toggle('tuned',ready)
 m.querySelector('strong').textContent='0'+(index+1)+' / 02　'+names[index]
 dial.style.left=(50+Math.max(-48,Math.min(48,a*46)))+'%'
 readout.textContent=ready?'已锁定　/　按 E 收录':(a<0?'◀ 向左转':'向右转 ▶')+'　'+Math.round(Math.abs(a)*57.296)+'°'
 ctx.clearRect(0,0,600,80);ctx.fillStyle=ready?'#53efd1':'#fff7db'
 for(let j=0;j<100;j++){
 const k=j-50,h=3+(8+value*25)*(.6+.4*Math.cos(k*.115))*(1+Math.sin(t*.012+k*.48)*Math.cos(t*.009+k*.12))
 ctx.fillRect(j*6,40-h*.59,4,h*1.18)
 }
 if(t-last>660-435*value){last=t;ping(Math.max(-1,Math.min(1,a)),[330,440,523][day]*(index?1.5:1))}
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 return {take,skip:()=>done(false)}
}
