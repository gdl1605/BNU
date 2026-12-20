// These are authored epilogues. No camera data, phone data or extra save
// slot is needed. Only the ending ids already earned by this player are read.
const letters=[
 [
  [
   "归寝",
   "06:03",
   "宿管让我把昨晚的出入登记撕走。",
   "进门时间那一格写着 00:12。签字是我的笔迹。可我一晚上都在给你留门。"
  ],
  [
   "第十四人",
   "06:14",
   "楼层群里忽然多了个同学。",
   "头像是你从来没发过的那张证件照。点开资料，显示的是我的手机号码。"
  ],
  [
   "断电逃生",
   "06:21",
   "你跑出校门的时候，楼下的灯也亮了。",
   "视频里最后一个跑过去的人，手里举着你的影子。你自己反倒一点影子都没有。"
  ]
 ],
 [
  [
   "下铺的呼吸",
   "06:10",
   "你早上问我睡得好不好，我说挺好。",
   "我听了一夜。每次上铺的你屏住呼吸，枕头里那个你就开始喘气。"
  ],
  [
   "借宿",
   "06:18",
   "我翻到上学期买床帘的订单了。",
   "两根杆，三套帘。我记得当时还特意量过尺寸。你说第三套挂哪儿了？"
  ],
  [
   "空床登记",
   "06:32",
   "查寝的大姐问我，一个人住是不是太冷清。",
   "我说还行。上铺那本书下礼拜到期了，我每天都把它往梯子边挪一点。"
  ],
  [
   "最后一张合影",
   "06:47",
   "我把照片背面那层白纸揭下来了。",
   "里面夹着一张取景票。四排十二座。检票口那道小缺口，正好卡在你名字上。"
  ]
 ],
 [
  [
   "带出一人",
   "02:07",
   "借用簿上两个人的名字挤在一起。",
   "第一个写得很急，第二个一笔一画在描。最后一笔没描好，两个人的手都蹭蓝了。"
  ],
  [
   "空座位",
   "02:12",
   "送你下楼后，我听见有人在放映厅鼓掌。",
   "只有一双手。等掌声停了，门底下慢慢推出来一张退票单。观众人数填了零。"
  ],
  [
   "留在底片",
   "02:16",
   "那个出来的人没问我要钥匙。",
   "他把镜头盖留在门外。我翻过来一看，里头贴着你那张放映票。"
  ],
  [
   "第六条",
   "02:26",
   "片尾那段黑场我提亮看了。",
   "你从第四排起身后，座椅一直没弹回去。等你回头的那一刻，它才轻轻动了一下。"
  ]
 ],
 [
  [
   "杀青",
   "06:06",
   "电影社说补拍只缺一个人。",
   "招募表上有六个勾。把纸举到灯下，背面还有第七个方框。"
  ],
  [
   "替身",
   "06:09",
   "他把饭卡放回了第二个抽屉。",
   "蓝色那张，位置一点没错。可是他吃馄饨的时候，没把香菜挑给我。"
  ],
  [
   "留校",
   "06:12",
   "阿姨问我粥还要不要热一下。",
   "我说等等吧。他就从广场过来。她看了看墙上的表，又把火拧小了一点。"
  ],
  [
   "收工",
   "06:17",
   "今天的合照洗出来了。",
   "就咱俩，拍得有点糊。你正好在笑。我想了想，还是不补拍了。"
  ]
 ]
];
const names=['木铎无声','四楼回声','画外人','最后一条'];
const pad=n=>String(n).padStart(2,'0');
const $=id=>document.getElementById(id);
export function inbox(saved){
 return letters.flatMap((group,night)=>group.map(([name,time,line,rest],id)=>({
  night,id,name,time,line,rest,seen:!!saved[night]?.includes(id)
 })))
}
export function lostMessages(overlay,saved,back){
 const pool=inbox(saved),visible=pool.filter(m=>m.seen);
 let selected=visible.at(-1);
 const picker=names.map((_,i)=>'<button data-group="'+i+'">第'+['一','二','三','四'][i]+'夜</button>').join('');
 const choices=letters.map((group,n)=>
  '<section data-section="'+n+'"><span>0'+(n+1)+'　'+names[n]+'</span><div>'+pool.filter(m=>m.night===n).map(m=>{
    if(!m.seen)return '<i aria-label="未恢复">—</i>';
    return '<button data-letter="'+pool.indexOf(m)+'">'+m.name+'</button>'
  }).join('')+'</div></section>').join('');
 overlay('drafts','<section id="letterCase"><header>'+
  '<div class="cam">412　/　草稿箱　'+pad(visible.length)+' / 15</div>'+
  '<h2>牛牛的草稿箱</h2><button id="done">返回图鉴</button></header>'+
  '<div id="letterSide"><div id="draftPicker">'+picker+'</div>'+choices+'</div>'+
  '<section id="letterFace"><div class="letterLine">收件人　林砚 <span id="draftWhen"></span></div>'+
  '<h3 id="draftTitle"></h3><p id="draftStart"></p><p id="draftEnd" hidden></p>'+
  '<button id="readMore" aria-expanded="false" aria-controls="draftEnd" hidden>继续读</button>'+
  '<footer><button id="letterPrev">← 上一封</button><span id="draftCount"></span><button id="letterNext">下一封 →</button></footer></section>'+
  '<div class="letterNote">每找到一种新结局，就能恢复一封没发出去的草稿。</div></section>');
 const collection=$('letterCase');
 const tabs=[...collection.querySelectorAll('button[data-letter]')];
 const expand=$('readMore'),content=$('draftEnd');
 function reveal(v){
  content.hidden=!v;expand.setAttribute('aria-expanded',String(v));
  expand.textContent=v?'折起草稿':'展开后半段'
 }
 function choose(m,night=m?.night??0){
  selected=m;
  for(const b of collection.querySelectorAll('[data-group]'))b.setAttribute('aria-pressed',String(+b.dataset.group===night));
  for(const page of collection.querySelectorAll('[data-section]'))page.classList.toggle('openGroup',+page.dataset.section===night);
  for(const b of tabs)b.setAttribute('aria-pressed',String(pool[+b.dataset.letter]===m));
  $('draftTitle').textContent=m?m.name:visible.length?'这夜还没来信':'暂无草稿';
  $('draftWhen').textContent=m?m.time:'';
  $('draftStart').textContent=m?m.line:'先去看完一夜的录像。等天亮，回来查查这部没信号的手机。';
  content.textContent=m?m.rest:'';
  expand.hidden=!m;reveal(false);
  $('draftCount').textContent=m?pad(visible.indexOf(m)+1)+' / '+pad(visible.length):'未恢复';
  $('letterFace').dataset.night=m?String(m.night+1):'0';
  $('letterNext').disabled=$('letterPrev').disabled=visible.length<2
 }
 for(const b of tabs)b.onclick=()=>choose(pool[+b.dataset.letter]);
 for(const b of collection.querySelectorAll('[data-group]'))b.onclick=()=>{
  const n=+b.dataset.group;
  choose(visible.find(m=>m.night===n),n)
 };
 const move=d=>{if(visible.length>1)choose(visible[selected?(visible.indexOf(selected)+d+visible.length)%visible.length:d===1?0:visible.length-1])};
 $('letterPrev').onclick=()=>move(-1);
 $('letterNext').onclick=()=>move(1);
 expand.onclick=()=>reveal(content.hidden);
 $('done').onclick=back;
 choose(selected)
}
