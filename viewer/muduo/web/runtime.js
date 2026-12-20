import { glBridge } from './webgl-bridge.js';
const WIDTH=1280, HEIGHT=720, LEGACY='bnu.muduo-echo.case1.save.v1', SAVE='bnu.muduo-echo.seat.save.v5';
const NORTH='bnu.muduo-echo.north.save.v6';
const storageSlot=n=>n===96?NORTH:n===76?LEGACY:SAVE;
const $=id=>document.getElementById(id);
const dec=new TextDecoder();

function compositor(gl,worldTexture) {
  // The campus stays on the GPU. Only the premultiplied BGRA HUD is uploaded.
  const p=gl.createProgram();
  function stage(type,src){
    const s=gl.createShader(type);
    gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(p,s);gl.deleteShader(s);
  }
  stage(gl.VERTEX_SHADER,'out vec2 uv;void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0.,1.);}');
  stage(gl.FRAGMENT_SHADER,'in vec2 uv;uniform sampler2D hud,world;uniform float live;out vec4 outColor;void main(){vec4 t=texture(hud,uv).bgra;outColor=vec4(t.rgb+live*(1.-t.a)*texture(world,uv).rgb,1.);}');
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  gl.uniform1i(gl.getUniformLocation(p,'hud'),11);
  gl.uniform1i(gl.getUniformLocation(p,'world'),10);
  const live=gl.getUniformLocation(p,'live'),hud=gl.createTexture();
  gl.activeTexture(gl.TEXTURE0+10); gl.bindTexture(gl.TEXTURE_2D,worldTexture);
  gl.activeTexture(gl.TEXTURE0+11); gl.bindTexture(gl.TEXTURE_2D,hud);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,WIDTH,HEIGHT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  return (pixels,overlay)=>{
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,WIDTH,HEIGHT);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(p);
    gl.uniform1f(live,overlay?1:0);
    gl.activeTexture(gl.TEXTURE0+11);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,WIDTH,HEIGHT,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
function audioEngine(ctx){
  let music=null,grove=null;
  const cache=new Map(),live=new Set(),shots=new Set();
  // Like mixer.h, consume our fixed 44-byte PCM header directly. Grabbing the
  // samples synchronously also keeps an earlier decode from undoing a mute.
  function read(source,buffer,cacheable){
    if(cache.has(source))return cache.get(source);
    const header=new DataView(buffer,source,44);
    const rate=header.getUint32(24,true),frames=header.getUint32(40,true)/4;
    if(rate!==22050||header.getUint16(22,true)!==2||header.getUint16(34,true)!==16||
       !Number.isInteger(frames)||!frames||frames>rate*120||source+44+frames*4>buffer.byteLength)return;
    const pcm=new Int16Array(buffer,source+44,frames*2),wav=ctx.createBuffer(2,frames,rate);
    for(let c=0;c<2;c++){
      const out=wav.getChannelData(c);
      for(let i=0;i<frames;i++)out[i]=pcm[2*i+c]/32768;
    }
    // The short comparison tape changes on every edit.
    if(cacheable||frames>12*rate)cache.set(source,wav);
    return wav;
  }
  function stop(voice,fade=false){
    if(!voice||!live.has(voice))return;
    const {node,gain}=voice,t=ctx.currentTime;
    if(fade){
      const level=gain.gain.value;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(level,t);
      gain.gain.linearRampToValueAtTime(0,t+.37);
      node.stop(t+.38);
      return;
    }
    node.onended=null;
    node.stop();node.disconnect();gain.disconnect();
    live.delete(voice);shots.delete(voice);
  }
  function play(source,wav,loop){
    const node=ctx.createBufferSource(),gain=ctx.createGain(),start=ctx.currentTime;
    const voice={node,gain,source,start};
    node.buffer=wav;node.loop=loop;
    if(loop){
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(1,start+.37);
    }
    node.connect(gain);gain.connect(ctx.destination);
    node.onended=()=>{
      node.disconnect();gain.disconnect();
      live.delete(voice);shots.delete(voice);
    };
    live.add(voice);node.start();
    return voice;
  }
  return {
    score(source,buffer){
      if(!ctx)return;
      if(!source){
        for(const voice of live)stop(voice);
        music=grove=null;
        return;
      }
      const wav=read(source,buffer,false);
      if(!wav)return;
      stop(music,true);
      music=play(source,wav,wav.duration>12);
    },
    effect(source,loop,buffer){
      if(!ctx)return;
      if(loop){
        if((grove?.source??0)===source)return;
        stop(grove,true);
        grove=null;
      }else{
        if(!source)return;
        for(const shot of shots)if(shot.source===source&&ctx.currentTime-shot.start<.0625)return;
        if(shots.size>=4)stop(shots.values().next().value);
      }
      if(!source)return;
      const wav=read(source,buffer,true);
      if(!wav)return;
      const voice=play(source,wav,!!loop);
      if(loop)grove=voice;
      else shots.add(voice);
    }
  };
}

// Read older installations without replacing those checkpoints on first run.
function savedBytes(n){
  const slots=n===96?[NORTH]:n===76?[LEGACY]:[SAVE,'bnu.muduo-echo.seat.save.v4-trial','bnu.muduo-echo.seat.save.v2'];
  for(const slot of slots){
    try{
      const b=JSON.parse(localStorage.getItem(slot));
      if(!Array.isArray(b)||b.length!==n||!b.every(v=>Number.isInteger(v)&&v>=0&&v<=255))continue;
      const data=Uint8Array.from(b);
      if(new DataView(data.buffer).getUint32(0,true)===(n===96?0x4e4f5236:n===76?0x4e573301:0x53454132))return data;
    }catch{}
  }
  return null;
}
export function hasNorthSave(){return !!savedBytes(96);}
export function hasSave(){return !!savedBytes(48);}

function inflateAssets(archive,a){
  // Feed the inflater bounded views instead of copying the complete archive into a Blob.
  let cursor=a.offset;
  const end=cursor+a.compressed;
  return new ReadableStream({
    pull(controller){
      const start=cursor;
      cursor=Math.min(end,start+65536);
      controller.enqueue(archive.subarray(start,cursor));
      if(cursor===end)controller.close();
    }
  }).pipeThrough(new DecompressionStream('deflate-raw'));
}

export async function prepare(canvas,archive,meta,wasm,ctx,progress,onClose,onFail){
  const gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false,preserveDrawingBuffer:false});
  if(!gl)throw Error('浏览器未启用 WebGL 2，请开启硬件加速或下载桌面版。');
  const play=$('play'),touch=$('touch');
  let x,bytes,dx=0,dy=0,capture=false,playing=false,ending=false,roaming=false,revisit=false,replayBytes=null;
  // iPadOS may request a desktop site and report a Macintosh user agent.
  const mobile=/iPhone|iPad|iPod|Android/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && (navigator.maxTouchPoints>0 || 'ontouchstart' in window));
  const bridge=glBridge(gl,()=>x.memory,mobile),sound=audioEngine(ctx);
  const inputs={
    ...bridge,sinf:Math.sin,cosf:Math.cos,sqrtf:Math.sqrt,fabsf:Math.abs,floorf:Math.floor,atan2f:Math.atan2,
    host_dx:()=>dx,host_dy:()=>dy,
    host_assets:(ptr,n)=>Number(ptr===x.data()&&n===meta.assets.size),
    host_load(ptr,n){
      const data=revisit&&n===48?replayBytes:savedBytes(n);
      if(!data)return 0;
      bytes.set(data,ptr);return 1;
    },
    host_save(ptr,n){
      if(revisit&&n===48){
        replayBytes=bytes.slice(ptr,ptr+n);
        try{localStorage.setItem(SAVE+'.revisit',JSON.stringify(Array.from(replayBytes)));return 1;}catch{return 0;}
      }
      try{localStorage.setItem(storageSlot(n),JSON.stringify(Array.from(bytes.subarray(ptr,ptr+n))));return 1;}catch{return 0;}
    },
    host_quit:()=>{ending=true;},
    host_gl_error:ptr=>{throw Error('三维渲染初始化失败。'+dec.decode(bytes.subarray(ptr,bytes.indexOf(0,ptr))).slice(0,160));},
    host_capture(v){
      if((v===2)!==roaming){roaming=v===2;play.classList.toggle('roam',roaming);}
      if(!!v===capture)return;
      capture=!!v;touch.hidden=!capture;play.classList.toggle('explore',capture);
      if(!capture&&document.pointerLockElement===canvas)document.exitPointerLock();
    },
    host_sound:p=>sound.score(p,x.memory.buffer),
    host_fx:(p,loop)=>sound.effect(p,loop,x.memory.buffer),
  };
  const {instance}=await WebAssembly.instantiate(wasm,{env:inputs});
  x=instance.exports;
  bytes=new Uint8Array(x.memory.buffer);
  const a=meta.assets;
  if(a.size!==x.size())throw Error('场景和运行程序版本不一致，请刷新页面。');
  const stream=inflateAssets(archive,a);
  const reader=stream.getReader();
  let pos=0;
  while(true){
    const {value,done}=await reader.read();if(done)break;
    if(pos+value.length>a.size)throw Error('资源大小异常');
    bytes.set(value,x.data()+pos);pos+=value.length;
  }
  if(pos!==a.size)throw Error('资源未能完整读取，请重试。');
  progress(97,'正在布置光照和三维机位');
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  x.start();
  const present=compositor(gl,bridge.texture(10));
  const keys=bytes.subarray(x.keys(),x.keys()+512),pixels=bytes.subarray(x.pixels(),x.pixels()+WIDTH*HEIGHT*4);
  let mx=-1,my=-1,gameTime=0,last=0,requestId=0,drag=null;
  let dirty=true,seat=true;
  const down=k=>{if(!keys[k])keys[k+256]=1;keys[k]=1;dirty=true;};
  const up=k=>{keys[k]=0;dirty=true;};
  const tap=k=>{down(k);up(k);};
  function eventKey(e){
    if(/^Key[A-Z]$/.test(e.code))return e.code.charCodeAt(3);
    if(/^Digit[0-9]$/.test(e.code))return e.code.charCodeAt(5);
    return e.code?.startsWith('Numpad')?(e.code==='NumpadEnter'?13:+e.code.slice(6)+48):e.keyCode;
  }
  function reset(){keys.fill(0);dx=dy=0;drag=null;}
  function key(e){
    if(!playing||e.metaKey||e.ctrlKey||e.altKey||e.key==='F11'||e.key==='F5')return;
    const k=eventKey(e);
    if(!(k>0&&k<256))return;
    e.preventDefault();
    if(e.type==='keydown')down(k);else up(k);
  }
  function locate(e){
    const r=canvas.getBoundingClientRect();
    mx=Math.floor((e.clientX-r.left)*WIDTH/r.width);
    my=Math.floor((e.clientY-r.top)*HEIGHT/r.height);
    dirty=true;
  }
  function lockMouse(){
    if(!canvas.requestPointerLock)return;
    try{canvas.requestPointerLock()?.catch(()=>{});}catch{}
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!playing)return;
    canvas.focus({preventScroll:true});locate(e);
    if(e.button===2){tap(2);return;}
    if(e.button===1&&capture){e.preventDefault();lockMouse();return;}
    if(e.button!==0)return;
    if(capture&&document.pointerLockElement!==canvas){
      drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};
      canvas.setPointerCapture(e.pointerId);
      return;
    }
    if(!capture)canvas.setPointerCapture(e.pointerId);
    down(1);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!playing)return;
    if(!capture){locate(e);return;}
    if(document.pointerLockElement===canvas){
      dirty=true;
      dx+=e.movementX;dy+=e.movementY;
    }else if(drag&&drag.id===e.pointerId){
      dirty=true;
      const factor=e.pointerType==='touch'?3:1.4;
      dx+=factor*(e.clientX-drag.x);dy+=factor*(e.clientY-drag.y);
      drag.x=e.clientX;drag.y=e.clientY;
      if(Math.abs(dx)+Math.abs(dy)>1)drag.moved=true;
    }
  });
  function release(e){
    if(!playing)return;
    if(drag&&e.pointerId===drag.id){
      if(!drag.moved&&e.type==='pointerup'){
        if(e.pointerType==='mouse'&&!x.seatCase())lockMouse();
        else if(x.seatCase()&&e.pointerType==='mouse')tap(1);
        else tap(69);
      }
      drag=null;
    }
    up(1);
  }
  canvas.addEventListener('pointerup',release);
  canvas.addEventListener('pointercancel',release);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  for(const button of touch.querySelectorAll('[data-k]')){
    const k=+button.dataset.k;
    button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);down(k);e.preventDefault();};
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>up(k);
  }
  document.addEventListener('pointerlockchange',()=>{
    const locked=document.pointerLockElement===canvas;
    play.classList.toggle('lock',locked);
    if(locked&&!capture)document.exitPointerLock();
    if(!locked&&playing&&capture)tap(27);
  });
  window.addEventListener('keydown',key);window.addEventListener('keyup',key);
  window.addEventListener('blur',()=>{reset();if(playing&&capture)tap(27);});
  document.addEventListener('visibilitychange',()=>{last=0;if(playing){dirty=true;if(document.hidden)ctx?.suspend();else ctx?.resume();}});
  function close(){
    playing=false;ending=false;cancelAnimationFrame(requestId);reset();
    if(capture)inputs.host_capture(0);
    if(document.fullscreenElement===play)document.exitFullscreen()?.catch(()=>{});
    sound.score(0);ctx?.suspend();onClose();
  }
  function draw(ts){
    if(!playing)return;
    try{
      const mode=x.status();
      // Do not clear and upload a 3.5 MiB HUD when a line is fully revealed
      // or the investigator has stopped. Wake on input or a running animation.
      if(!dirty&&last&&x.seatCase()&&!x.awake()&&
          !(capture&&[87,65,83,68,37,38,39,40].some(k=>keys[k]))){
        last=ts;requestId=requestAnimationFrame(draw);return;
      }
      if(mode===0&&!dirty&&last&&ts-last<500){requestId=requestAnimationFrame(draw);return;}
      if(!dirty&&last&&ts-last<(mode===4||x.seatCase()?14:32)){requestId=requestAnimationFrame(draw);return;}
      gameTime+=last?Math.max(0,Math.min(200,ts-last)):16;last=ts;
      const overlay=x.frame(gameTime|0,mx,my);
      present(pixels,overlay);
      keys.fill(0,256);dx=dy=0;dirty=x.status()!==mode;
      if(seat!==!!x.seatCase()){
        seat=!!x.seatCase();$('journal').hidden=!seat;$('deduce').hidden=seat;
      }
      if(ending)return close();
      requestId=requestAnimationFrame(draw);
    }catch(err){close();onFail(err);}
  }
  $('back').onclick=close;
  $('fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else play.requestFullscreen?.()?.catch(()=>{});};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();close();onFail(Error('显卡连接中断，请刷新页面以恢复调查。'));});
  let first=true;
  return (tour,legacy=false,chapterOne=false,north=false)=>{
    // A return to the first chapter starts from the role selection screen
    // and owns a separate slot. Reentering normal play restores the case.
    revisit=chapterOne;replayBytes=null;
    if(!first||chapterOne)x.start();
    mx=my=-1;
    first=false;last=0;playing=true;dirty=true;seat=!legacy;
    play.hidden=false;canvas.focus({preventScroll:true});ctx?.resume();
    tap(north?74:tour?71:legacy?76:13);
    requestId=requestAnimationFrame(draw);
  };
}
