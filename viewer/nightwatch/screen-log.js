// The player can move the split by dragging over the mounted photo, using
// its range input, or pressing the arrow keys. Both pictures share one lens.
function comparison(row,button,img,stamp,m,num){
 const pair=document.createElement('span'),eye=document.createElement('img');
 const range=document.createElement('input'),label=document.createElement('label');
 pair.className='pairedShot';eye.src=m.other;eye.alt='同一机位的现实';eye.draggable=false;
 label.className='filmSplit';label.hidden=true;
 range.type='range';range.min='0';range.max='100';range.step='1';range.value='50';
 range.setAttribute('aria-label','对照现实与录像');
 const set=n=>{
  const s=Math.max(0,Math.min(100,Math.round(n)));range.value=String(s);
  pair.style.setProperty('--split',s+'%');
  range.setAttribute('aria-valuetext','现实 '+s+'%，录像 '+(100-s)+'%')
 };
 range.oninput=()=>set(+range.value);
 label.append('现实',range,'录像');
 pair.append(img,eye);
 button.replaceChildren(pair,stamp);
 row.append(button,label);
 let start=null,moved=false;
 const dragging=e=>{
  const rect=pair.getBoundingClientRect();
  set((e.clientX-rect.left)/rect.width*100)
 };
 pair.onpointerdown=e=>{
  moved=false;
  if(label.hidden||!e.isPrimary||e.button!==0)return;
  pair.setPointerCapture(e.pointerId);start={id:e.pointerId,x:e.clientX}
 };
 pair.onpointermove=e=>{
  if(!start||start.id!==e.pointerId)return;
  if(Math.abs(e.clientX-start.x)>4)moved=true;
  if(moved)dragging(e)
 };
 pair.onpointerup=pair.onlostpointercapture=pair.onpointercancel=()=>{start=null};
 button.onclick=e=>{
  if(moved&&e.detail>0){moved=false;return}
  const zoom=label.hidden;
  label.hidden=!zoom;button.setAttribute('aria-expanded',String(zoom));
  stamp.textContent='CAM 03　/　'+num+(zoom?'　拖动分界　−':'　双重曝光　＋');
  if(zoom)set(50);
  button.scrollIntoView({block:'center'});
  if(zoom)label.scrollIntoView({block:'nearest'})
 };
 stamp.textContent='CAM 03　/　'+num+'　双重曝光　＋'
}

// The log is built from this run only. A duplicate message can carry a
// different timestamp, sender, record type or device, so never deduplicate.
export function logPanel(overlay,items,chapter,back){
 const picture=m=>!!m.still, signal=m=>m.old||['fake','edit','warn','pin','voice','blocked','system'].includes(m.type);
 const groups=[
  ['all','全部',()=>true],['frames','取景',picture] ,['marked','标记',signal]
 ].map(([id,label,check])=>({id,label,check,total:items.filter(check).length}));
 const $=id=>document.getElementById(id);
 const panel=items.map((m,i)=>{
  const info=m.type==='blocked'?'已拦截':m.type==='system'?'设备':m.type==='voice'?'声音留言':m.type==='fake'?'其他设备':m.old||m.type==='edit'?'已编辑':m.type==='pin'?'置顶':m.type==='warn'?'注意':'';
  const row=document.createElement('div');
  row.className='bubble'+(m.who==='我'?' sent':'')+(['fake','warn'].includes(m.type)?' alert':'')+(m.type==='pin'?' pinned':'');
  const meta=document.createElement('small'),body=document.createElement('div');
  const badge=document.createElement('em');
  badge.textContent=info;meta.textContent=m.who+'　'+m.time;
  if(info)meta.append(badge);
  body.textContent=m.s;row.append(meta,body);
  if(m.old){
   const revision=document.createElement('button');
   const note=document.createElement('p');note.hidden=true;
   note.id='oldMsg'+i;note.textContent='本机原文　'+m.old;
   revision.className='oldMsg';revision.textContent='查看修改前的消息';
   revision.setAttribute('aria-expanded','false');
   revision.setAttribute('aria-controls',note.id);
   revision.onclick=()=>{
    note.hidden=!note.hidden;
    revision.setAttribute('aria-expanded',String(!note.hidden));
    revision.textContent=note.hidden?'查看修改前的消息':'收起原文';
    if(!note.hidden)row.scrollIntoView({block:'nearest'})
   };
   row.append(revision,note)
  }
  if(picture(m)){
   const b=document.createElement('button'),img=document.createElement('img'),stamp=document.createElement('span');
   const num=String(m.number??1).padStart(2,'0');
   b.dataset.index=String(i);b.className='evidence';
   b.setAttribute('aria-expanded','false');
   img.src=m.still;img.alt='第 '+num+' 张取景';img.draggable=false;
   stamp.textContent='CAM 03　/　'+num+'　＋';b.append(img,stamp);
   b.onclick=()=>{
    const zoom=b.getAttribute('aria-expanded')!=='true';
    b.setAttribute('aria-expanded',String(zoom));
    stamp.textContent='CAM 03　/　'+num+(zoom?'　−':'　＋');
    b.scrollIntoView({block:'center'})
   };
   if(m.other)comparison(row,b,img,stamp,m,num);else row.append(b)
  }
  return row
 });
 const tabs=groups.filter(g=>g.total||g.id==='all').map(g=>
  '<button data-list="'+g.id+'" aria-pressed="'+(g.id==='all')+'">'+g.label+'<b>'+g.total+'</b></button>').join('');
 overlay('messages','<div id="logDesk" data-night="'+chapter+'">'+
   '<header><div class="cam">412　/　已恢复 '+items.length+' 条</div><h2>室友 · 牛牛</h2>'+
   '<div class="logTabs" role="group" aria-label="筛选记录">'+tabs+'</div>'+
   '<button class="mainBtn" id="done">返回</button></header>'+
   '<div id="logBook">'+
    '<div id="logFeed" tabindex="0" aria-label="本次通讯和取景"></div>'+
    '<div id="logFoot"><small id="logCursor"></small><button id="jumpLog">回到最新 ↓</button></div>'+
   '</div></div>');
 const feed=$('logFeed'),buttons=[...$('logDesk').querySelectorAll('button[data-list]')];
 let visible=panel;
 feed.append(...panel);
 function update(){
  const atEnd=feed.scrollHeight-feed.clientHeight-feed.scrollTop<4;
  $('jumpLog').textContent=atEnd?'最早消息 ↑':'回到最新 ↓';
  $('jumpLog').disabled=feed.scrollHeight<=feed.clientHeight+1;
  $('logCursor').textContent=visible.length?'CAM 03　/　'+String(visible.length).padStart(2,'0')+' 条':'还没有通讯记录'
 }
 function select(key){
  const group=groups.find(g=>g.id===key);
  visible=panel.filter((row,i)=>{row.hidden=!group.check(items[i]);return !row.hidden});
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.list===key));
  feed.scrollTop=key==='all'?feed.scrollHeight:0;update()
 }
 for(const b of buttons)b.onclick=()=>select(b.dataset.list);
 feed.onscroll=update;
 $('jumpLog').onclick=()=>{feed.scrollTop=feed.scrollHeight-feed.clientHeight-feed.scrollTop<4?0:feed.scrollHeight;update()};
 $('done').onclick=back;
 feed.addEventListener('click',update);
 const observer=new ResizeObserver(()=>{
  if(!feed.isConnected){observer.disconnect();return}
  update()
 });
 observer.observe(feed);select('all')
}
