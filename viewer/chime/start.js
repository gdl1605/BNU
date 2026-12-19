'use strict';
window.backToCampus=()=>location.assign(new URL('../../',document.baseURI));
(() => {
 const packs=__PACKS__;
 const el=id=>document.getElementById(id);
 const gate=el('gate'), start=el('start'), canvas=el('game'), tip=el('tip'), help=el('help');
 const total=Object.values(packs).reduce((a,p)=>a+p.size,0);
 let received=0, started=false;
 const mobile=innerWidth<650||matchMedia('(pointer:coarse) and (hover:none)').matches;
 if(mobile)tip.textContent='本作需要键盘和鼠标。建议在电脑上打开本页，或连接键鼠后横屏试玩。';
 help.onclick=()=>document.querySelector('dialog').showModal();
 function progress(value,text){
   document.querySelector('progress').value=value;
   el('status').textContent=text+'　'+Math.floor(value)+'%';
 }
 function fail(reason){
   console.error(reason);
   gate.hidden=false;
   el('loading').hidden=true;
   start.hidden=false;
   start.textContent='重新加载';
   start.onclick=()=>location.reload();
   tip.textContent=reason.message||'未能加载，请刷新重试。';
 }
 async function piece(path){
   for(let attempt=0;attempt<3;attempt++){
     try{
       const response=await fetch(path,{signal:AbortSignal.timeout(100000),cache:attempt?'reload':'default'});
       if(!response.ok)throw new Error('HTTP '+response.status);
       const data=atob(await response.json()),out=new Uint8Array(data.length);
       for(let i=0;i<data.length;i++)out[i]=data.charCodeAt(i);
       received+=out.length;
       progress(received/total*79,'载入四幕场景');
       return out;
     }catch(e){if(attempt===2)throw new Error('网络中断，请检查连接后重试。');}
   }
 }
 async function unpack(name,mime){
   const p=packs[name],out=new Array(p.urls.length);
   let next=0;
   async function get(){
     while(next<out.length){const i=next++;out[i]=await piece(p.urls[i]);}
   }
   await Promise.all([get(),get(),get()]);
   const blob=new Blob(out);
   out.length=0;
   const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
   const hex=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
   if(hex!==p.sha)throw new Error('资源校验失败，请重新载入。');
   const stream=blob.stream().pipeThrough(new DecompressionStream('gzip'));
   return URL.createObjectURL(new Blob([await new Response(stream).blob()],{type:mime}));
 }
 async function play(){
   if(started)return;
   started=true;
   start.hidden=true;
   el('loading').hidden=false;
   progress(0,'连接夜巡档案');
   try{
     if(!window.DecompressionStream||!crypto.subtle||!window.createUnityInstance)throw new Error('请用新版 Chrome 或 Edge 打开，确认网络连接正常。');
     if(!document.createElement('canvas').getContext('webgl2'))throw new Error('浏览器未启用 WebGL 2，请开启硬件加速后重新载入。');
     const [frameworkUrl,codeUrl,dataUrl]=await Promise.all([
       unpack('framework','application/javascript'),unpack('wasm','application/wasm'),unpack('data','application/octet-stream')
     ]);
     const cfg={dataUrl,codeUrl,frameworkUrl,companyName:'Chime Studio',productName:'木铎回声 · 第零节课',productVersion:'0.11',
       devicePixelRatio:Math.min(1.5,window.devicePixelRatio,1600/Math.max(1,innerWidth)),
       showBanner:(message,type)=>{if(type==='error')fail(new Error('游戏启动失败，请检查浏览器 WebGL 设置。'));console.warn(message);}};
     await createUnityInstance(canvas,cfg,f=>progress(79+20*f,'准备京师广场'));
     [frameworkUrl,codeUrl,dataUrl].forEach(url=>URL.revokeObjectURL(url));
     gate.hidden=true;
     canvas.focus();
   }catch(e){fail(e);}
 }
 canvas.oncontextmenu=e=>e.preventDefault();
 start.onclick=play;
})();
