// Transfer locally earned progress between standalone builds and browser
// origins. Copy only game ids and the two compact checkpoints, never photos,
// conversation bodies, display preferences or unrelated browser keys.
const prefix='js.v2.';
const limits={found:8,ends:3,dormEnds:4,ends3:4,ends4:4};
const completed=['ends','dormEnds','ends3','ends4'];
const labels={
 take3:{screen:'试映开始',neighbour:'四排邻座',splice:'找回三段胶片',knock:'谁在门外',gate:'最后一张底片'},
 take4:{face:'木铎下的人',doors:'失声的门',seats:'留下的人',flats:'假布景',run:'沿灯架撤回',choice:'谁来喊停'}
};
import {endingCount,validDecision} from './zero-memory.js';
const allKeys=[...Object.keys(limits),'knocks','track','take3','take4','last1','last2','last3','last4','roommate','fragments3','returns4','zeroEnds','zeroLast'];
const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const rhythm=a=>Array.isArray(a)&&a.length===3&&a[0]!==1&&a.every(n=>integer(n-1,3)&&typeof n==='number')&&new Set(a).size===3;
const uniq=a=>[...new Set(a)];
const version='NightWatch/412/1';
const insist=ok=>{if(!ok)throw Error('存档内容不完整，当前进度没有修改。')};
function checkpoint(key,c){
 if(c==null)return;
 const third=key==='take3',phase=third?c.phase:c.part;
 insist(c.v===1&&typeof phase==='string'&&Object.hasOwn(labels[key],phase));
 insist(Number.isFinite(c.san)&&c.san>=0&&c.san<=100);
 const valid={v:1,phase,label:labels[key][phase],san:c.san};
 const fields=third?{guest:2,order:6,answered:2,cutCount:4,fragments:4}:{side:2,fake:2,sign:4,firstChair:3,wounds:4};
 for(const field in fields){
  insist(integer(c[field],fields[field]));
  valid[field]=c[field]
 }
 if(third&&[2,3].includes(c.knocks))valid.knocks=c.knocks;
 if(!third){
  insist(rhythm(c.track));valid.part=phase;valid.track=c.track.slice();valid.knocks=c.track[0]
 }
 return valid
}
function normalise(v,local){
 const data={};
 for(const [key,bound] of Object.entries(limits)){
  const items=v[key];
  if(!local)insist(Array.isArray(items)&&items.every(n=>integer(n,bound)));
  data[key]=uniq((Array.isArray(items)?items:[]).filter(n=>integer(n,bound)))
 }
 for(let i=1;i<=4;i++){
  const key='last'+i,set=data[completed[i-1]];
  if(set.includes(v[key]))data[key]=v[key];else if(set.length)data[key]=set.at(-1)
 }
 if(v.zeroEnds!=null){
  if(!local)insist(Array.isArray(v.zeroEnds)&&v.zeroEnds.every(n=>integer(n,endingCount)));
  const ids=uniq((Array.isArray(v.zeroEnds)?v.zeroEnds:[]).filter(n=>integer(n,endingCount)));
  if(ids.length)data.zeroEnds=ids
 }
 if(v.zeroLast!=null){
  if(validDecision(v.zeroLast)&&data.zeroEnds?.includes(v.zeroLast.id)){
   data.zeroLast={id:v.zeroLast.id,side:v.zeroLast.side}
  }else if(!local)insist(false)
 }
 if(integer(v.roommate,27)&&v.roommate%3&&
  (v.roommate<9||Math.floor(v.roommate/3)%3))data.roommate=v.roommate;
 else if(!local&&v.roommate!=null)insist(false);
 if(v.knocks===2||v.knocks===3)data.knocks=v.knocks;
 if(rhythm(v.track))data.track=v.track.slice();
 else if(!local&&v.track!=null)insist(false);
 for(const k of ['take3','take4']){
  try{const cp=checkpoint(k,v[k]);if(cp)data[k]=cp}
  catch(e){if(!local)throw e}
 }
 for(const k of ['fragments3','returns4']){
  if(!local&&v[k]!=null)insist(integer(v[k],4))
 }
 const fragments=(integer(v.fragments3,4)?v.fragments3:0)|(data.take3?.fragments||0);
 const returned=integer(v.returns4,4)?v.returns4:0;
 if(!local)insist((returned&fragments)===returned);
 if(fragments)data.fragments3=fragments;
 if(returned&fragments)data.returns4=returned&fragments;
 return data
}
export function currentProgress(storage){
 const record={};
 for(const key of allKeys){
  const raw=storage.getItem(prefix+key);
  if(raw!==null)try{record[key]=JSON.parse(raw)}catch{}
 }
 return normalise(record,true)
}
export function pack(data){
 return JSON.stringify({format:version,progress:normalise(data,true)},null,2)
}
export function unpack(text){
 if(typeof text!=='string'||text.length>24576)throw Error('请选择由本游戏导出的存档。');
 let parsed;
 try{parsed=JSON.parse(text.replace(/^\uFEFF/,''))}catch{}
 if(parsed?.format!==version||!parsed.progress)throw Error('请选择由本游戏导出的存档。');
 return normalise(parsed.progress,false)
}
function rank(key,cp){
 if(!cp)return -1;
 return Object.keys(labels[key]).indexOf(cp.phase)*10+(key==='take3'&&cp.phase==='splice'?cp.cutCount:0)
}
export function combine(local,incoming){
 const merged={...incoming,...local};
 if(local.zeroEnds||incoming.zeroEnds)merged.zeroEnds=uniq([...(local.zeroEnds||[]),...(incoming.zeroEnds||[])]);
 // An imported ending can be one already unlocked. Keep the latest choice
 // of the transfer, without inventing a side when importing an older tape.
 if(incoming.zeroLast)merged.zeroLast=incoming.zeroLast;
 if((incoming.roommate||0)>=(local.roommate>=9?27:local.roommate>=3?9:3))merged.roommate=incoming.roommate;
 for(const field of ['fragments3','returns4']){
  const both=(local[field]||0)|(incoming[field]||0);
  if(both)merged[field]=both
 }
 for(const k of Object.keys(limits))merged[k]=uniq([...local[k],...incoming[k]]);
 for(const k of Object.keys(labels))if(rank(k,incoming[k])>rank(k,local[k]))merged[k]=incoming[k];
 return merged
}
export function applyTransfer(storage,incoming){
 const local=currentProgress(storage),merged=combine(local,normalise(incoming,false)),entries=[];
 try{
  for(const k of allKeys){
   if(merged[k]===undefined||JSON.stringify(merged[k])===JSON.stringify(local[k]))continue;
   const key=prefix+k,old=storage.getItem(key);
   storage.setItem(key,JSON.stringify(merged[k]));
   entries.push([key,old])
  }
 }catch{
  for(const [key,old] of entries.reverse()){
   try{if(old===null)storage.removeItem(key);else storage.setItem(key,old)}catch{}
  }
  throw Error('当前浏览器无法保存进度。请检查网站存储权限和剩余空间。')
 }
 return entries.length
}
function summary(p){
 const endings=completed.reduce((n,key)=>n+p[key].length,0);
 return '异闻 '+p.found.length+'/8　结局 '+endings+'/15'+(p.zeroEnds?.length?'　片头 '+p.zeroEnds.length+'/4':'')+'　存点 '+(Number(!!p.take3)+Number(!!p.take4))+'/2'
}
export function carryPanel(overlay,back){
 const $=id=>document.getElementById(id);
 overlay('carry','<div class="cam">CAM 03　/　412</div><h2>转移存档</h2>'+
  '<p class="transferNote" id="localSummary"></p>'+
  '<p>下载后，可在另一个版本的「异闻图鉴」里导入。文件只含异闻、结局、暗号、录音顺序、室友选择、片头底片编号和后两夜存点。聊天和照片留在本局。</p>'+
  '<button id="saveOut" class="mainBtn">下载本机存档</button>'+
  '<input id="pickSave" type="file" accept=".json,application/json" hidden>'+
  '<button id="saveIn" class="other">选择要导入的存档</button>'+
  '<p id="reportSave" role="status" hidden></p><button id="applySave" class="mainBtn" hidden>合并进度并回到首页</button>'+
  '<button id="done" class="other">返回图鉴</button>');
 const report=$('reportSave'),apply=$('applySave'),picker=$('pickSave');
 let pending=null,seq=0;
 const tell=message=>{report.hidden=false;report.textContent=message};
 $('done').onclick=back;
 try{$('localSummary').textContent='本机　'+summary(currentProgress(localStorage))}
 catch{$('localSummary').textContent='浏览器已禁用本地存储。';$('saveOut').disabled=$('saveIn').disabled=true;return}
 $('saveOut').onclick=()=>{
  const file=new Blob([pack(currentProgress(localStorage))],{type:'application/json'});
  const a=document.createElement('a'),uri=URL.createObjectURL(file);
  a.href=uri;a.download='NightWatch-412.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(uri),3000)
 };
 $('saveIn').onclick=()=>{picker.value='';picker.click()};
 picker.onchange=async()=>{
  const file=picker.files[0],id=++seq;
  pending=null;apply.hidden=true;
  if(!file)return;
  try{
   if(file.size>24576)throw Error('请选择本游戏导出的 JSON 存档。');
   const candidate=unpack(await file.text());
   if(id!==seq||!apply.isConnected)return;
   const local=currentProgress(localStorage),both=combine(local,candidate);
   pending=candidate;
   tell('文件　'+summary(candidate)+'\n合并　'+summary(both)+'\n\n保留双方的收集，存点取更靠后的章节进度。进度相同时沿用本机，已有暗号和录音顺序优先，室友选择保留答得更多的一条。');
   apply.hidden=false
  }catch(e){if(id===seq)tell(e.message)}
 };
 apply.onclick=()=>{
  if(!pending)return;
  try{
   const changed=applyTransfer(localStorage,pending);
   pending=null;apply.hidden=true;
   if(changed)location.reload();
   else tell('本机已经包含这些进度。')
  }catch(e){tell(e.message)}
 }
}
