'use strict';
window.backToCampus=()=>location.assign(new URL('../../',document.baseURI));
(() => {
 const packs={"data": {"urls": ["assets/chime_data_07ac7d5f372391b78daf.js", "assets/chime_data_efcb4ad88ac69bdb990a.js", "assets/chime_data_00fc8e4289618931dd00.js", "assets/chime_data_3f0fb27be91d961f78d3.js", "assets/chime_data_e7343acb27f3b713dc10.js", "assets/chime_data_abcc2752eb6fcf78dab0.js", "assets/chime_data_44d5cff6f7a72f3f811e.js", "assets/chime_data_e6a3166a530381a582e5.js", "assets/chime_data_2698521ff9dd11acd680.js", "assets/chime_data_f22ff7bb58ad4f3835ee.js", "assets/chime_data_144491aa8a5f92e71db5.js", "assets/chime_data_81f54c1be2b4859a6859.js", "assets/chime_data_0b2806e43ad4c68cc30a.js", "assets/chime_data_a2d66e4d3ffb7b6e7ac7.js", "assets/chime_data_5f61ffb7c1744ca8025c.js", "assets/chime_data_1d6f7faa4fb6c5b0d390.js", "assets/chime_data_51de90fb03cb1256d04f.js", "assets/chime_data_7a46fd4888a2da5917bf.js", "assets/chime_data_f82ce3500c23b5b55f55.js", "assets/chime_data_fea842e3925393f15955.js", "assets/chime_data_cb0fdb3fc57b2df0e69f.js", "assets/chime_data_b5fac1416b4256016221.js", "assets/chime_data_cb97e7f45c711be1c7a9.js", "assets/chime_data_2d13a9c852fad8613a16.js", "assets/chime_data_c57b2a284620b3cb7995.js", "assets/chime_data_17f96ea94149e9b690f1.js"], "size": 39634672, "sha": "9a2b68da329facb8f34c27a7e4b29bc40db98d228f88beb74c5126123430eb28"}, "wasm": {"urls": ["assets/chime_wasm_f32ac72b7d030de6ee3e.js", "assets/chime_wasm_7fd0178bac2afd84a989.js", "assets/chime_wasm_6189494e1199ec8f3d4f.js", "assets/chime_wasm_6811b63af6bf43489984.js"], "size": 5108398, "sha": "4ef174221899f34bc8f1178149590944453a82ab7a3744ca2c6c587b03e14248"}, "framework": {"urls": ["assets/chime_framework_b9773ab7e44fa58919dd.js"], "size": 85766, "sha": "f2d72ef2fdce82fc1f52159d114b1d825493363d1c603025d766cfc3277f8a36"}};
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
