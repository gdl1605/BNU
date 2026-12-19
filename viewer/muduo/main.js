import {prepare,hasSave} from './web/runtime.js';
const $=id=>document.getElementById(id);
const msg=$('msg'),progress=document.querySelector('progress'),enter=$('enter'),tour=$('tour'),download=$('download'),legacy=$('legacy');
const idle=msg.textContent;
let sceneTask,archiveTask,game,context,waiting=false;
function signal(value,str){
  msg.textContent=str;
  progress.hidden=value==null;
  if(value!=null)progress.value=value;
}
function busy(which){
  waiting=!!which;
  enter.disabled=tour.disabled=download.disabled=legacy.disabled=waiting;
  enter.textContent=which==='play'?'正在入场':hasSave()?'继续调查':'开始调查';
  $('inscription').hidden=which!=='play'||!!game||hasSave();
}
function fail(error){
  console.error(error);
  busy(false);signal(null,error.message||'加载中断，请重试。');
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
    const hero=scene.campus.shots[0].image;
    document.querySelector('.hero').style.backgroundImage='url("'+hero+'")';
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
      if(waiting)signal(86*loaded/meta.size,'读取京师校园　'+(loaded/1048576).toFixed(1)+' / '+(meta.size/1048576).toFixed(1)+' MiB');
    }
  }
  try{await Promise.all(Array.from({length:4},worker));}finally{stopped=true;}
  if(waiting)signal(88,'核对模型与案件版本');
  if(offset!==meta.size)throw Error('资源读取不完整，请重试。');
  return verify(archive,meta.sha256);
}
function archive(meta){
  return archiveTask??=(fetchArchive(meta).catch(e=>{archiveTask=null;throw e;}));
}
function closeGame(){
  $('home').hidden=false;$('play').hidden=true;busy(false);signal(null,idle);
}
async function action(which){
  if(waiting)return;
  busy(which);
  signal(1,which==='download'?'准备桌面版':'正在打开案卷');
  try{
    if(which!=='download'){
      try{context??=new AudioContext();context.resume().catch(()=>{});}catch{}
      if(!window.WebAssembly||!window.DecompressionStream||!$('world').getContext('webgl2',{alpha:false,depth:false,antialias:false})){
        throw Error('在线游玩需要 WebGL 2 和现代浏览器。可下载桌面版继续调查。');
      }
    }
    const meta=await getScene();
    if(which==='download'){
      const bytes=await archive(meta);
      const url=URL.createObjectURL(new Blob([bytes],{type:'application/zip'}));
      const link=document.createElement('a');
      link.download='木铎疑声-3D-Demo-v4-试玩.zip';link.href=url;
      document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),90000);
      busy(false);signal(null,'请完整解压。Windows 启动 Nightwalk.exe，Linux 启动 Nightwalk。');
      return;
    }
    if(!game){
      const [zip,wasm]=await Promise.all([archive(meta),data(meta.wasm).then(b=>verify(b,meta.wasmSha256))]);
      signal(91,'正在展开校园与案卷');
      game=await prepare($('world'),zip,meta,wasm,context,signal,closeGame,fail);
      archiveTask=null;
    }
    $('deduce').hidden=which!=='legacy';
    $('journal').hidden=which==='legacy';
    $('detail').close?.();
    busy(false);
    game(which==='tour',which==='legacy');
    $('home').hidden=true;
  }catch(e){fail(e);}
}
enter.onclick=()=>action('play');tour.onclick=()=>action('tour');download.onclick=()=>action('download');
legacy.onclick=()=>action('legacy');
window.addEventListener('keydown',e=>{
  if($('home').hidden||$('detail').open||e.repeat||e.target.tagName==='BUTTON'||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Enter'||e.key.toLowerCase()==='g'){e.preventDefault();action(e.key==='Enter'?'play':'tour');}
});
for(const b of ['help','credits'])$(b).onclick=()=>{
  $('how').hidden=b!=='help';$('about').hidden=b==='help';$('detail').showModal();
};
busy(false);
getScene().catch(fail);
