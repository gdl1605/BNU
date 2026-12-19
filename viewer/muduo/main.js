import {prepare,hasSave,hasNorthSave} from './web/runtime.js';
const $=id=>document.getElementById(id);
const msg=$('msg'),progress=document.querySelector('progress'),enter=$('enter'),tour=$('tour'),download=$('download'),legacy=$('legacy');
const home=$('home'),play=$('play'),world=$('world'),detail=$('detail'),percent=$('percent');
const chapterOne=$('chapterOne'),north=$('north');
const buttons={north,play:enter,tour,legacy,download,revisit:chapterOne};
let sceneTask,archiveTask,game,context,waiting=false,origin;
function signal(value,str){
  if(msg.textContent!==str)msg.textContent=str;
  progress.hidden=percent.hidden=value==null;
  if(value!=null){
    progress.value=value;
    percent.textContent=Math.floor(value)+'%';
  }
}
let seatCover,archiveCover,campusCover,currentArt;
const hero=document.querySelector('.hero');
function setBackground(){
  const url=seatCover?campusCover:archiveCover;
  if(!url||url===currentArt)return;
  currentArt=url;
  const show=path=>{
    if(currentArt!==url)return;
    hero.style.backgroundImage='url("'+path+'")';
    hero.classList.toggle('ready',true);
  };
  // Reveal the cover only when decoded, even on slow connections.
  if(!window.Image)return show(url);
  const img=new Image();
  img.onload=()=>show(url);
  img.onerror=()=>show(campusCover);
  img.src=url;
}
function updateTitle(saved){
  // The cover remains visible while a different file loads.
  const seat=waiting==='revisit'||(waiting==='play'&&!saved);
  const view=waiting&&waiting!=='download'?waiting:seatCover?'revisit':'north';
  const covers={
    north:['北京师范大学','海淀校园','没有北方<span>的</span>地图','这张图上，主楼画了两遍。<br>她却说，照着走，从没迷过路。'],
    play:['海淀校园','校史展前夜','第十三个座位','合影里有十二个人，十三把椅子。<br>空着的那一把，留给了谁？'],
    legacy:['海淀校园','声音展','新馆门口见','一声点名，一声答到。<br>中间的八秒，是谁留下的？'],
    tour:['海淀校园','自由漫游','木铎疑声','从京师广场出发。<br>按数字键，切换校园机位。']
  };
  covers.revisit=['第一章','第十七格',...covers.play.slice(2)];
  const [chapter,label,title,hook]=covers[view];
  $('chapter').textContent=chapter;
  $('chapterTitle').textContent=label;
  $('title').innerHTML=title;
  if(!home.hidden)document.title='木铎疑声 · '+(view==='tour'?'自由漫游':$('title').textContent)+' | BNU';
  $('hook').innerHTML=hook;
  $('inscription').hidden=!seat;
  $('hook').hidden=seat;
}
// Keep old bookmarks on the isolated V5 replay, including after a hash change.
function refreshSave(){
  const saved=hasSave(),linked=window.location?.hash==='#chapter1';
  if(seatCover!==linked){
    seatCover=linked;
    const primary=linked?chapterOne:north;
    const secondary=linked?north:chapterOne;
    $('actions').append?.(primary);
    $(linked?'alternate':'seatLink').append?.(secondary);
    primary.setAttribute?.('aria-keyshortcuts','Enter');
    secondary.removeAttribute?.('aria-keyshortcuts');
    setBackground();
  }
  $('resume').hidden=!saved;
  north.textContent=linked?'没有北方的地图':hasNorthSave()?'回到档案室':'走进档案室';
  chapterOne.hidden=!saved&&!linked;
  chapterOne.textContent=saved?'重玩第一章':'单独体验第一章';
  updateTitle(saved);
}
function busy(which){
  waiting=which;
  for(const button of Object.values(buttons))button.disabled=!!waiting;
  $('actions').hidden=!!waiting;
  refreshSave();
}
function ready(message=''){
  busy(false);signal(null,message);
  if(!detail.open)(origin?.hidden?enter:origin)?.focus({preventScroll:true});
}
function fail(error){
  console.error(error);
  ready(error.message||'加载中断，请重试。');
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
    if(!scene.game)throw Error('新版本正在同步，请稍后刷新页面。');
    campusCover=scene.campus.shots[0].image;
    archiveCover=scene.game.cover||campusCover;
    setBackground();
    $('size').textContent=(scene.game.size/1048576).toFixed(1)+' MiB';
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
async function fetchArchive(meta){
  let i=0,loaded=0,next=0,offset=0,stopped=false;
  const archive=new Uint8Array(meta.size), pending=new Map();
  async function worker(){
    while(!stopped&&i<meta.parts.length){
      const n=i++;
      const piece=await data(meta.parts[n]);
      if(stopped)return;
      loaded+=piece.length;
      pending.set(n,piece);
      // Release decoded chunks as soon as the contiguous prefix is ready.
      while(pending.has(next)){
        const block=pending.get(next);
        archive.set(block,offset);
        offset+=block.length;
        pending.delete(next++);
      }
      if(waiting)signal(86*loaded/meta.size,waiting==='download'?'下载桌面版':'载入海淀校园');
    }
  }
  try{await Promise.all(Array.from({length:4},worker));}finally{stopped=true;}
  if(waiting)signal(88,'校验文件');
  if(offset!==meta.size)throw Error('资源读取不完整，请重试。');
  return verify(archive,meta.sha256);
}
function archive(meta){
  return archiveTask??=(fetchArchive(meta).catch(e=>{archiveTask=null;throw e;}));
}
function closeGame(){
  home.hidden=false;play.hidden=true;ready();
}
async function action(which){
  if(waiting)return;
  origin=buttons[which];
  busy(which);
  const loading={north:'打开拾铎社档案室',download:'准备桌面版',tour:'前往京师广场',legacy:'打开旧案',revisit:'展开第十七格',play:hasSave()?'读取调查进度':'打开信封'};
  signal(0,loading[which]);
  try{
    if(!window.crypto?.subtle)throw Error('请通过 HTTPS 或 localhost 打开游戏，以便校验文件。');
    if(which!=='download'){
      try{context??=new AudioContext();context.resume().catch(()=>{});}catch{}
      if(!window.WebAssembly||!window.DecompressionStream||!world.getContext('webgl2',{alpha:false,depth:false,antialias:false})){
        throw Error('在线游玩需要 WebGL 2 和现代浏览器。可下载桌面版继续调查。');
      }
    }
    const meta=await getScene();
    if(which==='download'){
      const bytes=await archive(meta);
      const url=URL.createObjectURL(new Blob([bytes],{type:'application/zip'}));
      const link=document.createElement('a');
      link.download='木铎疑声-3D-Demo-v6.zip';link.href=url;
      document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),90000);
      ready('完整解压后，Windows 启动 Nightwalk.exe，Linux 启动 Nightwalk。');
      return;
    }
    if(!game){
      const [zip,wasm]=await Promise.all([archive(meta),data(meta.wasm).then(b=>verify(b,meta.wasmSha256))]);
      signal(91,'展开场景');
      game=await prepare(world,zip,meta,wasm,context,signal,closeGame,fail);
      archiveTask=null;
    }
    $('deduce').hidden=which!=='legacy';
    $('journal').hidden=which==='legacy';
    detail.close?.();
    game(which==='tour',which==='legacy',which==='revisit',which==='north');
    home.hidden=true;
    busy(false);signal(null,'');
  }catch(e){fail(e);}
}
for(const [which,button] of Object.entries(buttons))button.onclick=()=>action(which);
for(const b of ['help','credits'])$(b).onclick=()=>{
  $('how').hidden=b!=='help';$('about').hidden=b==='help';detail.showModal();
};
window.addEventListener('keydown',e=>{
  if(home.hidden||detail.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  const key=e.key.toLowerCase();
  if(key==='enter'&&e.target.tagName==='BUTTON')return;
  if(key==='h'){$('help').click();return;}
  const which={enter:seatCover?'revisit':'north',g:'tour',l:'legacy'}[key];
  if(which){e.preventDefault();action(which);}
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
busy(false);
getScene().catch(error=>{if(!waiting)fail(error);});
