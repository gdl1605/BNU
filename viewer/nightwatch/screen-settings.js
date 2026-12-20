import {qualityNames} from './screen-quality.js';
import {moreHelp,nightName} from './reels.js';
import {echoHelp} from './night2.js';

const $=id=>document.getElementById(id);
const headings=['','木铎无声','四楼回声','画外人','最后一条'];
const qualityNote={
 auto:'画面持续掉帧时降低分辨率，稳定后逐步恢复。',
 clear:'优先保留远景、树叶和面部细节。',
 normal:'固定画面精度，适合常规屏幕。',
 fast:'减少绘制像素，保留人物和场景细节。'
};
const actionRow=(key,text)=>'<div><kbd>'+key+'</kbd><span>'+text+'</span></div>';
const paths=[
 [],
 [['WASD','走动'],['Shift','跑'],['F','手电'],['M','手机'],['E','看木铎'],['1 / 2','对准方向'],['R','手机里重听'],['Tab','翻页']],
 [['空格','对准'],['1 / 2','看门'],['E','回应 / 快门'],['Q','回头看'],['F','手电'],['M','手机'],['R','手机里重听'],['Tab','翻页']],
 [['空格','对准'],['M','举机 / 收机'],['E','快门 / 操作'],['F','放映'],['数字','选择'],['右键','按住举机']],
 [['WASD','走动'],['Shift','跑'],['空格','对准'],['M','举机 / 收机'],['E','快门 / 操作'],['F','手电']]
];
const gestures=[
 '',
 '拖动画面转头，左手控制方向，右手切换手电和手机。看清变化再走进光圈。手机里点「重听」核对敲门声，上下滑动翻聊天。',
 '拖动视角，点「对准」找蓝灯。靠近后看左右门，再点「回应」。点「重听」回放已录下的敲门声。',
 '拖动画面即可环顾座位。点「对准」转向线索，点「举机」查看另一层画面。',
 '左手移动，右手滑动视角。点「对准」找目标，在摄影机里点「快门」。'
];

// All mutable chapter text enters through textContent, including the save label.
export function settingsPanel({hold,night,goal,hint,retry,sens,phone,mobile,primary,overlay,info,rules,
 quality,save,switches,onSense,levelMain,levelScore,onMix,resume,done,history,restart,quit}){
 const head=hold?nightName(night)+'　/　'+headings[night]:'京师电影社　/　CAM 03';
 const primaryBtn=hold?primary('resume',night>2?'继续放映':'继续夜巡',true):primary('done','返回首页',true);
 const page=(id,text,selected=false)=>'<button id="'+id+'" type="button" aria-pressed="'+selected+'">'+text+'</button>';
 const options=Object.entries(qualityNames).map(([k,v])=>page('q-'+k,v,k===quality.mode)).join('');
 overlay(hold?'pause':'help',
  '<div id="desk">'+
   '<header class="deskMenu"><div class="cam">'+head+'</div><h2>'+(hold?'录像暂停':'操作与设置')+'</h2>'+
   (hold?'<div class="objective"><strong id="deskGoal"></strong><small id="deskHint"></small></div>':
    '<p class="deskIntro">如果听见室友在背后叫你，先确认镜头里有几个人。</p>')+
   primaryBtn+
   (hold?primary('history',night>2?'通讯与照片':'室友聊天'):'')+
   (retry?primary('restartHere','从最近保存处重试'):'')+
   (hold?primary('quit','结束本局，返回首页'):'')+
   '</header>'+
   '<section class="deskBody">'+
   '<div class="deskTabs" role="group" aria-label="菜单">'+page('tune','偏好设置',true)+page('readGuide','操作手册')+'</div>'+
   '<section id="tuning">'+
    '<div class="tuneCaption">画面精度 <output id="pixelCount"></output></div>'+
    '<div class="qBar" role="group" aria-label="画面精度">'+options+'</div><div class="qHelp" id="qualityNote"></div>'+
    '<label for="sense">'+(mobile?'转头灵敏度':'鼠标灵敏度')+'<input id="sense" type="range" min=".25" max="2.5" step=".05" value="'+sens+'"><output id="ratio" for="sense">'+sens.toFixed(2)+'</output></label>'+
    '<div class="mixLevels">'+
     '<label for="masterLevel">总音量<input id="masterLevel" type="range" min="0" max="100" step="1" value="'+levelMain+'"><output id="masterOut" for="masterLevel">'+levelMain+'%</output></label>'+
     '<label for="scoreLevel">配乐音量<input id="scoreLevel" type="range" min="0" max="100" step="1" value="'+levelScore+'"><output id="scoreOut" for="scoreLevel">'+levelScore+'%</output></label>'+
    '</div>'+
    '<div class="dialList">'+switches.map(([id])=>'<button id="'+id+'"></button>').join('')+'</div>'+
   '</section>'+
   '<section id="fieldGuide" hidden>'+
    '<div class="qBar" role="group" aria-label="分夜操作">'+[1,2,3,4].map(i=>page('ch'+i,nightName(i),i===night)).join('')+'</div>'+
    '<div tabindex="0" id="deskNotes"></div>'+
   '</section></section></div>');
 if(hold){
  $('deskGoal').textContent=goal||'回看通讯，整理手里的线索。';
  $('deskHint').textContent=hint||(phone?'手机仍然举着。':'');
  $('deskHint').hidden=!$('deskHint').textContent;
  $('resume').onclick=resume;$('history').onclick=history;$('quit').onclick=quit;
  if(retry)$('restartHere').onclick=restart
 }else $('done').onclick=done;
 function openGuide(i){
  const guide=[null,info+rules,echoHelp,moreHelp(3),moreHelp(4)][i];
  for(let n=1;n<5;n++)$('ch'+n).setAttribute('aria-pressed',String(i===n));
  $('deskNotes').innerHTML='<h3>'+headings[i]+'</h3>'+
   (mobile?'<p class="touchHint">'+gestures[i]+' 按住前进键往上滑就能跑，向侧边滑可斜移。松手即停。</p>':'<div class="keyMap">'+paths[i].map(a=>actionRow(...a)).join('')+'</div>')+
   (i>=3?'<p class="touchHint">暂停后打开「通讯与照片」，筛选「取景」。点开双重曝光，拖动分界，对照现实与录像。</p>':'')+
   guide.replace(/^<p>第[二三四]夜[^<]{0,27}<\/p>/,'');
  $('deskNotes').scrollTop=0
 }
 function flip(show){
  $('tuning').hidden=show;$('fieldGuide').hidden=!show;
  $('tune').setAttribute('aria-pressed',String(!show));
  $('readGuide').setAttribute('aria-pressed',String(show))
 }
 $('tune').onclick=()=>flip(false);$('readGuide').onclick=()=>flip(true);
 for(let n=1;n<5;n++)$('ch'+n).onclick=()=>openGuide(n);
 openGuide(night);
 function display(){
  for(const k in qualityNames)$('q-'+k).setAttribute('aria-pressed',String(k===quality.mode));
  $('pixelCount').textContent=quality.size();
  $('qualityNote').textContent=qualityNote[quality.mode]
 }
 for(const k in qualityNames)$('q-'+k).onclick=()=>{
  if(quality.mode!==k){quality.choose(k);save('quality',k);display()}
 };
 display();
 // Update the pending resolution on device rotation without retaining closed panels.
 const box=$('desk');
 const observer=new ResizeObserver(()=>{
  if(!box.isConnected){observer.disconnect();return}
  display()
 });
 observer.observe(box);
 $('sense').oninput=e=>{
  const value=Number(e.target.value);
  onSense(value);$('ratio').textContent=value.toFixed(2)
 };
 const changeLevels=()=>{
  const master=+$('masterLevel').value,music=+$('scoreLevel').value;
  $('masterOut').textContent=master+'%';$('scoreOut').textContent=music+'%';
  onMix(master,music)
 };
 $('masterLevel').oninput=$('scoreLevel').oninput=changeLevels;
 for(const [id,get,update] of switches){
  const b=$(id);
  const show=()=>{
   const [title,value,pressed]=get();
   b.setAttribute('aria-pressed',String(pressed));
   b.innerHTML='<span>'+title+'</span><b>'+value+'</b>'
  };
  b.onclick=()=>{update();show()};
  show()
 }
}
