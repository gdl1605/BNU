'use strict';
window.backToCampus=()=>location.assign(new URL('../../',document.baseURI));
(() => {
 const packs={"data": {"urls": ["assets/chime_data_a1717ca5d413b0099528.js", "assets/chime_data_8dba63dcbf3b2c6be7d5.js", "assets/chime_data_51f4e5f4b012af859caa.js", "assets/chime_data_0627a5905b94e0a4502f.js", "assets/chime_data_73864e8763b91d7cf1cd.js", "assets/chime_data_6f80e40950a4e0979561.js", "assets/chime_data_6af20b1fb66c129a3077.js", "assets/chime_data_1ec20968ecc0c840a374.js", "assets/chime_data_3781edf8e32adf32be17.js", "assets/chime_data_8932e314a45600b4e00a.js", "assets/chime_data_07d627d419bf4e79883b.js", "assets/chime_data_361d0ad104cfb8f8148a.js", "assets/chime_data_6d46258d48a1da3f3b3a.js", "assets/chime_data_1fcc2d6718b0e1735e5b.js", "assets/chime_data_c3034590d6211fe838d3.js", "assets/chime_data_0658f798a949d3c35e62.js", "assets/chime_data_9924a15c43e7eb9ee40f.js", "assets/chime_data_08e06c88e6d15e3f2326.js", "assets/chime_data_e9114227ced73b07706b.js", "assets/chime_data_c6116028f9caaeadd9a5.js", "assets/chime_data_028234f85a83fd1490b1.js", "assets/chime_data_6b1d5a305a7619fac76a.js", "assets/chime_data_4b54a3dbe3f9b589f2e1.js", "assets/chime_data_9006c449b3fb494aabdb.js", "assets/chime_data_29214b2f0fd948dc7516.js", "assets/chime_data_25841fff748362112d69.js"], "size": 39614830, "sha": "c34162932e81dfcf9af9e45f6322357b989a1f9dd202b5c01a0e3312b7fa1842"}, "wasm": {"urls": ["assets/chime_wasm_6ab1c7e3e871b1594578.js", "assets/chime_wasm_5f90a2a969ece33f941a.js", "assets/chime_wasm_4de58d1adf47256b2adc.js", "assets/chime_wasm_ae3fb8625f4327caaf71.js"], "size": 5052977, "sha": "6b331bc8b0a0ce055a5ba80b44837b5beb6d466007a584c50fdecf66ac3b9cc0"}, "framework": {"urls": ["assets/chime_framework_4d6d67e3b7e5f769ec78.js"], "size": 85685, "sha": "f2ca32134f074da9f752b87a718db0823046d88e0de509d9687e62c6b444fb5d"}};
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
       progress(received/total*79,'载入三幕场景');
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
     const cfg={dataUrl,codeUrl,frameworkUrl,companyName:'Chime Studio',productName:'木铎回声 · 第零节课',productVersion:'0.8',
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
