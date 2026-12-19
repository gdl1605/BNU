import {$} from './hud.js';

async function unpack(content, type) {
  const compressed=atob(content);
  const bytes=new Uint8Array(compressed.length);
  for(let i=0;i<compressed.length;i++) bytes[i]=compressed.charCodeAt(i);
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const blob=await new Response(stream,{headers:{'Content-Type':type}}).blob();
  return URL.createObjectURL(blob);
}

export async function unityPlayer(url) {
  document.title='京师回收线 · Unity';
  const lobby=$('lobby'), field=$('field');
  $('unity-entry').hidden=true;
  $('deploy').disabled=true;
  $('armory').hidden=true;
  $('load').hidden=false;
  $('load').querySelector('span').textContent='Unity 版  ·  电脑键鼠操作';
  $('deploy').textContent='载入 Unity…';
  lobby.classList.add('booting');
  const player=await import(new URL(url,document.baseURI).href);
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
  },fraction=>{$('deploy').textContent='启动中  '+Math.round(fraction*100)+'%';});
  lobby.hidden=true;
  field.focus();
  for(const resource of [codeUrl,frameworkUrl,dataUrl]) URL.revokeObjectURL(resource);
}
