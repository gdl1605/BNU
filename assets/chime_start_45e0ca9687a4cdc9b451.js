'use strict';
window.backToCampus=()=>location.assign(new URL('../../',document.baseURI));
(() => {
 const packs={"data": {"urls": ["assets/chime_data_b4ab30bb1e81d68abc15.js", "assets/chime_data_8eafd8340630a239ac0d.js", "assets/chime_data_ea42233a263ef5b25ffa.js", "assets/chime_data_06a7f32dcf0c6330a12a.js", "assets/chime_data_b8151d5dcf890ea43aa3.js", "assets/chime_data_3bdcc7309c7aee84e18d.js", "assets/chime_data_9b397c655cf6282005ef.js", "assets/chime_data_962b6a088af6e48bc596.js", "assets/chime_data_bce9834b21abee76a458.js", "assets/chime_data_4b47d17fc82820b0ba8e.js", "assets/chime_data_42e4273608624aee7174.js", "assets/chime_data_044e21d9238e1fb015b1.js", "assets/chime_data_46eadcdca672574a976f.js", "assets/chime_data_573b5948d75f487d1790.js", "assets/chime_data_86e38a9f394fb4462196.js", "assets/chime_data_cff67f6f32d0c4a9127e.js", "assets/chime_data_1f45e4b40894863a7c5b.js", "assets/chime_data_dce36d7e6613678553f8.js", "assets/chime_data_04e923b5b525e23f0bda.js", "assets/chime_data_a2bd62cadd597944bc78.js", "assets/chime_data_698a64cbf08c3748a631.js", "assets/chime_data_67e47c205f9de674b64f.js", "assets/chime_data_453e2472649ae902cd45.js", "assets/chime_data_6213516554aa17c4bdaf.js", "assets/chime_data_ed7bb80138696b357b21.js", "assets/chime_data_a52801b1a4aa4ec0e416.js"], "size": 39714058, "sha": "cc6f101dd69f4c0d5fb044f953809bc16024c62f190bfdabd1686f3869cbe78d"}, "wasm": {"urls": ["assets/chime_wasm_02c14660f0bd4f8b116a.js", "assets/chime_wasm_3a90cb209072e8e8234a.js", "assets/chime_wasm_7863b9e4c8b5b799e107.js", "assets/chime_wasm_5f5352aed89e04e804a9.js"], "size": 5281825, "sha": "7a77874616a2d59c39f964dcd9e15b96561511caad2fdc7714525aa2dfbfe40a"}, "framework": {"urls": ["assets/chime_framework_1cc88cf41fcf313d5fb1.js"], "size": 85852, "sha": "27196e06bcb11d4058dc72c904168ebad571a9665fb496aee6bf38e39a3301a3"}};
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
       progress(received/total*79,'载入七幕场景');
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
     const cfg={dataUrl,codeUrl,frameworkUrl,companyName:'Chime Studio',productName:'木铎回声 · 第零节课',productVersion:'0.15',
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
