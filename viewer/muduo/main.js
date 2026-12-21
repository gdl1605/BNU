import {prepare} from './web/runtime.js';
import {record,exportRecords,importRecords} from './web/records.js';

const $=id=>document.getElementById(id);
const home=$('home'),play=$('play'),world=$('world'),detail=$('detail');
const msg=$('msg'),progress=document.querySelector('progress'),percent=$('percent');
const titles={seat:'第十三个座位',north:'没有北方的地图',tour:'自由漫游',revisit:'第十七格'};
const ids=['seat','north'];
const games={seat:$('seat'),north:$('north'),tour:$('tour'),revisit:$('chapterOne')};
let sceneTask,art={},game,context,waiting,active,origin,backup,noticeTimer;

function notify(message){
  clearTimeout(noticeTimer);
  $('notice').textContent=message;
  $('notice').hidden=!message;
  if(message)noticeTimer=setTimeout(()=>notify(''),8000);
}
function show(section,title){
  for(const el of detail.querySelectorAll('article'))el.hidden=el.id!==section;
  $('dialogTitle').textContent=title;
  if(!detail.open)detail.showModal();
  detail.scrollTop=0;
  detail.querySelector('.cross').focus({preventScroll:true});
}
function add(parent,tag,text){
  const el=document.createElement(tag);
  el.textContent=text;parent.append(el);return el;
}
function refreshSave(){
  const files=ids.map(record);
  const total=files.filter(f=>f.closed).length;
  for(const f of files){
    const button=games[f.id],done=f.status==='已结案';
    button.dataset.state=f.status;
    button.querySelector('.stamp').textContent=f.status;
    button.querySelector('.launch').textContent=done?'翻阅案卷':f.started?'继续调查':'开始调查';
    const q=button.querySelector('.question');
    if(!q.dataset.hook)q.dataset.hook=Array.from(q.childNodes).map(n=>n.textContent).filter(Boolean).join('\n');
    const [first,second]=f.started?[f.progress,done?'证物与调查记录已归档':'已保存至本浏览器']:q.dataset.hook.split('\n');
    q.replaceChildren(first,document.createElement('br'),second);
    button.nextElementSibling.hidden=!(f.closed&&!done);
  }
  $('count').textContent='已结案　'+total+' / '+files.length;
  $('inbox').hidden=!total;
  $('inbox').querySelector('span').textContent=total===2?'合卷附记':'下一份委托';
  $('chapterOne').hidden=location.hash!=='#chapter1';
  $('chapterOne').textContent=files[0].started?'重玩《第十七格》':'单独体验《第十七格》';
}
function correspondence(){
  const next=ids.map(record).find(f=>!f.closed);
  const sent=next?.id;
  const text={
    seat:'校史展开幕前，筹备组送来一张合影。十二张名签都写好了，信封里还多出一张空白的。\n\n劳驾你去一趟京师广场，找找拍照的人当时站在哪儿。',
    north:'陈遥的校园图册明天付印。主楼画了两遍，他想撤掉一张。可上个月第一次来师大的温老师说，两张她都用过。\n\n替我带上那几张写生卡，从广场的长椅边走一趟，好吗？'
  };
  $('message').textContent=next?text[sent]:'我把两份案卷摊在灯下。合影的信封内侧，写生卡的背面，各有一枚拾铎社的印章。\n\n两枚印章，偏偏都缺了铎舌。\n\n这两件东西，曾在谁的手里放到过一起？';
  $('accept').hidden=!next;
  if(next){
    $('accept').textContent=(next.started?'继续调查':'接下委托')+' · '+titles[sent];
    $('accept').onclick=()=>action(sent);
  }
  show('letter',next?'下一份委托':'合卷附记 · 缺了铎舌的印章');
}
function review(id){
  const f=record(id),r=f.review;
  if(!r){refreshSave();return;}
  $('role').textContent=r.role+'　/　'+r.ending;
  $('outcome').textContent=r.summary;
  $('proof').replaceChildren();
  for(const key of id==='seat'?['print']:['plaza','plaza-2']){
    const img=new Image();
    img.alt=key==='print'?'第十九格合影':key==='plaza'?'长椅边的写生卡':'车位旁的写生卡';
    img.dataset.art=key;
    if(art[key])img.src=art[key];
    $('proof').append(img);
  }
  $('entries').replaceChildren();
  for(const item of r.entries){
    const entry=add($('entries'),'details','');
    const label=add(entry,'summary',item.title);
    add(label,'small',item.place);add(entry,'p',item.text);
  }
  $('entries').firstElementChild.open=true;
  $('resume').textContent=f.status==='已结案'?'回到尾声':'继续当前调查';
  $('resume').onclick=()=>action(id);
  show('history',titles[id]+' · 结案卷宗');
}
function updateSlots(){
  $('slots').replaceChildren();
  for(const f of ids.map(record)){
    const row=add($('slots'),'div',titles[f.id]+'　'+f.status);
    if(f.progress)add(row,'span',f.progress);
  }
  $('export').disabled=!ids.some(id=>record(id).started);
}
function pending(text){
  backup=text;
  $('confirm').hidden=!text;
  $('import').disabled=!!text;
  $('feedback').textContent='';
}
$('saves').onclick=()=>{updateSlots();pending(null);show('storage','存档管理');};
$('export').onclick=()=>{
  try{
    const url=URL.createObjectURL(new Blob([exportRecords()],{type:'application/json'}));
    const link=document.createElement('a');
    link.download='木铎疑声-调查存档.json';link.href=url;
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    $('feedback').textContent='请妥善保存下载的 JSON 文件。';
  }catch(e){$('feedback').textContent=e.message;}
};
$('import').onclick=()=>$('backup').click();
$('backup').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file)return;
  try{
    if(file.size>16384)throw Error();
    const text=await file.text();
    const saved=JSON.parse(text);
    const names=ids.filter(id=>saved?.saves?.[id]).map(id=>'《'+titles[id]+'》');
    if(saved.format!=='bnu.muduo-echo.archive.v1'||!names.length)throw Error();
    pending(text);
    $('warning').textContent='将替换'+names.join('、')+'的本机进度，建议先导出当前存档。';
    $('apply').focus();
  }catch{$('feedback').textContent='请选择从《木铎疑声》导出的 JSON 存档。';}
};
$('apply').onclick=()=>{
  const text=backup;pending(null);
  try{
    const count=importRecords(text);
    refreshSave();updateSlots();$('feedback').textContent='已恢复 '+count+' 份案卷。';
  }catch(e){$('feedback').textContent=e.message;}
};
$('discard').onclick=()=>pending(null);
$('inbox').onclick=correspondence;
for(const b of detail.querySelectorAll('.dismiss'))b.onclick=()=>detail.close();
$('help').onclick=()=>show('how','操作说明');
$('credits').onclick=()=>show('about','制作与来源');
$('trial').onclick=()=>action('revisit');
function signal(value,str){
  if(msg.textContent!==str)msg.textContent=str;
  progress.value=value;
  percent.textContent=Math.floor(value)+'%';
}
function ready(){
  $('loading').hidden=true;
  for(const el of home.children)el.inert=false;
  waiting=null;refreshSave();
  if(!home.hidden)(origin?.hidden?$('help'):origin)?.focus({preventScroll:true});
}
function fail(error){
  console.error(error);
  ready();notify(error.message||'读取中断，请重试。');
}
async function fetchJSON(url,policy='default'){
  let error;
  for(let i=0;i<3;i++){
    try{
      const res=await fetch(url,{cache:i?'reload':policy,signal:AbortSignal.timeout(60000)});
      if(res.ok)return await res.json();
      error=Error(String(res.status));
    }catch(e){error=e;}
    if(i<2)await new Promise(r=>setTimeout(r,(i+1)*500));
  }
  throw Error('资源读取失败，请稍后重试。'+String(error.message).slice(0,48));
}
function getScene(){
  return sceneTask??=fetchJSON('scene.json','no-cache').then(scene=>{
    if(!scene.game?.art)throw Error('档案室正在更新，请稍后刷新。');
    art=scene.game.art;
    for(const key of ['desk','paper'])document.documentElement.style.setProperty('--'+key,'url("'+art[key]+'")');
    for(const img of document.querySelectorAll('img[data-art]'))img.src=art[img.dataset.art];
    return scene.game;
  }).catch(e=>{sceneTask=null;throw e;});
}
async function data(url){
  const text=await fetchJSON(url,'force-cache');
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text);
  const s=atob(text),bytes=new Uint8Array(s.length);
  for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i);
  return bytes;
}
async function verify(bytes,want){
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const actual=Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('');
  if(actual!==want)throw Error('校验失败，请刷新并重试。');
  return bytes;
}
async function fetchArchive(meta,task){
  let i=0,loaded=0,next=0,offset=0,stopped=false;
  const archive=new Uint8Array(meta.size), pending=new Map();
  async function worker(){
    while(!stopped&&task===waiting&&i<meta.parts.length){
      const n=i++;
      const piece=await data(meta.parts[n]);
      if(stopped||task!==waiting)return;
      loaded+=piece.length;
      pending.set(n,piece);
      // Release decoded chunks as soon as the contiguous prefix is ready.
      while(pending.has(next)){
        const block=pending.get(next);
        archive.set(block,offset);
        offset+=block.length;
        pending.delete(next++);
      }
      if(waiting)signal(86*loaded/meta.size,'载入海淀校园');
    }
  }
  try{await Promise.all(Array.from({length:4},worker));}finally{stopped=true;}
  if(task!==waiting)return;
  if(waiting)signal(88,'校验文件');
  if(offset!==meta.size)throw Error('资源读取不完整，请重试。');
  return verify(archive,meta.sha256);
}
function closeGame(saveFailed){
  const last=active;active=null;
  home.hidden=false;play.hidden=true;
  document.title='木铎疑声 · 拾铎社档案室 | BNU';
  ready();
  if(saveFailed){notify('本次进度保存失败，请检查浏览器的存储权限。');return;}
  if(last?.file && last.file.status!=='已结案' && record(last.file.id).status==='已结案')correspondence();
}
async function action(which){
  if(waiting||home.hidden)return;
  detail.close();
  notify('');
  origin=games[which];
  const task={file:ids.includes(which)?record(which):null};
  waiting=task;
  for(const el of home.children)el.inert=el!==$('loading');
  $('loadingTitle').textContent=titles[which];
  $('loading').hidden=false;$('cancel').hidden=false;$('cancel').focus({preventScroll:true});
  signal(0,'调取档案');
  try{
    if(!window.crypto?.subtle)throw Error('请通过 HTTPS 或 localhost 打开游戏。');
    try{context??=new AudioContext();context.resume().catch(()=>{});}catch{}
    if(!window.WebAssembly||!window.DecompressionStream||!world.getContext('webgl2',{alpha:false,depth:false,antialias:false})){
      throw Error('在线游玩需要 WebGL 2 和现代浏览器，请开启硬件加速。');
    }
    if(!game){
      const meta=await getScene();
      if(waiting!==task)return;
      const [zip,wasm]=await Promise.all([fetchArchive(meta,task),data(meta.wasm).then(b=>verify(b,meta.wasmSha256))]);
      if(waiting!==task)return;
      $('cancel').hidden=true;
      signal(91,'展开场景');
      game=await prepare(world,zip,meta,wasm,context,signal,closeGame,fail);
    }
    active=task;
    game(which);
    document.title=titles[which]+' · 木铎疑声';
    home.hidden=true;
    ready();
  }catch(e){if(task===waiting)fail(e);}
}
$('cancel').onclick=()=>{context?.suspend();ready();};
for(const [which,button] of Object.entries(games)){
  button.onclick=()=>ids.includes(which)&&record(which).status==='已结案'?review(which):action(which);
  if(ids.includes(which))button.nextElementSibling.onclick=()=>review(which);
}
window.addEventListener('keydown',e=>{
  if(home.hidden||detail.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(waiting){
    if(e.key==='Escape'&&!$('cancel').hidden)$('cancel').click();
    return;
  }
  const key=e.key.toLowerCase();
  const target=({'1':'seat','2':'north',g:'tour',h:'help'})[key];
  if(target){e.preventDefault();$(target).click();}
  if(key==='enter'&&e.target===document.body&&location.hash==='#chapter1')$('chapterOne').click();
});
// Tab belongs to the game's archive. Shift+Tab reaches the browser controls.
play.addEventListener('keydown',e=>{
  const back=$('back'),full=$('fullscreen');
  if(e.target===world&&e.key==='Tab'&&e.shiftKey){
    e.preventDefault();e.stopPropagation();back.focus();return;
  }
  if(e.target!==back&&e.target!==full)return;
  e.stopPropagation();
  if(e.key==='Escape'||e.key==='Tab'){
    e.preventDefault();
    if(e.key==='Escape'||full.hidden||e.target===(e.shiftKey?back:full))world.focus();
    else (e.shiftKey?back:full).focus();
  }
});
document.addEventListener('fullscreenchange',()=>{
  $('fullscreen').textContent=document.fullscreenElement===play?'退出全屏':'全屏';
});
if(!play.requestFullscreen)$('fullscreen').hidden=true;
for(const event of ['storage','pageshow','hashchange']){
  window.addEventListener(event,()=>{if(!waiting&&!home.hidden)refreshSave();});
}
refreshSave();
getScene().catch(error=>{if(!waiting)notify(error.message);});
