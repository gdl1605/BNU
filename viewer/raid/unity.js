const $=id=>document.getElementById(id);

async function unpack(content, type) {
  const compressed=atob(content);
  const bytes=new Uint8Array(compressed.length);
  for(let i=0;i<compressed.length;i++) bytes[i]=compressed.charCodeAt(i);
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const blob=await new Response(stream,{headers:{'Content-Type':type}}).blob();
  return URL.createObjectURL(blob);
}

// Show bytes received while the largest asset downloads, before Unity starts reporting progress.
async function fetchPlayer(url,onProgress) {
  const res=await fetch(url);
  if(!res.ok) throw Error('Unity 模块 HTTP '+res.status);
  const reader=res.body.getReader(), buffers=[];
  const size=Number(res.headers.get('Content-Length'));
  let bytes=0;
  for (;;) {
    const {done,value}=await reader.read();
    if(done) break;
    buffers.push(value);
    bytes+=value.byteLength;
    onProgress(bytes,size);
  }
  const bundle=URL.createObjectURL(new Blob(buffers,{type:'text/javascript'}));
  try {return await import(bundle);} finally {URL.revokeObjectURL(bundle);}
}

export async function unityPlayer(url,mode) {
  const arena=mode==='arena';
  document.title=arena?'木铎竞技场 · BNU':'京师回收线 · Unity';
  const lobby=$('lobby'), field=$('field');
  $('deploy').disabled=true;
  $('armory').hidden=true;
  $('load').hidden=false;
  const progress=$('load').querySelector('div'), status=$('load').querySelector('span');
  const percent=n=>progress.style.setProperty('--loaded',Math.min(n*100,100)+'%');
  status.textContent='Unity 版  ·  电脑键鼠操作';
  if(arena) {
    lobby.querySelector('h1').textContent='木铎竞技场';
    lobby.querySelector('.mission').textContent='人机挑战　 /　 同屏双人　 /　 三局两胜';
  }
  $('deploy').textContent='载入 Unity…';
  const player=await fetchPlayer(url,(bytes,total)=>{
    status.textContent=(bytes/1e6).toFixed(1)+' MB'+(total?' / '+(total/1e6).toFixed(1)+' MB':'')+'　·　正在下载对局资源';
    if(total) percent(.78*bytes/total);
  });
  status.textContent='正在还原场景和音效';percent(.8);
  const [codeUrl,frameworkUrl,dataUrl]=await Promise.all([
    unpack(player.code,'application/wasm'),
    unpack(player.framework,'application/javascript'),
    unpack(player.data,'application/octet-stream')
  ]);
  field.tabIndex=0;
  field.width=innerWidth;field.height=innerHeight;
  field.style.cursor='default';
  await player.createUnityInstance(field,{
    codeUrl,frameworkUrl,dataUrl,companyName:'BNU Parallel',productName:'Jingshi',
    productVersion:'1.0',autoSyncPersistentDataPath:true,devicePixelRatio:Math.min(devicePixelRatio,1.5)
  },fraction=>{
    percent(.8+.2*fraction);
    $('deploy').textContent='启动中  '+Math.round(80+fraction*20)+'%';
    status.textContent=arena?'蓝方 WASD + F / G　·　橙方方向键 + K / L':'空格跳跃　·　1 主武器　·　3 切刀　·　按住 E 搜箱';
  });
  lobby.hidden=true;
  field.focus();
  for(const resource of [codeUrl,frameworkUrl,dataUrl]) URL.revokeObjectURL(resource);
}
