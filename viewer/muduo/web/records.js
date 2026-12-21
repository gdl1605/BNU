// The engine owns the binary format. Only the two main investigations belong
// here. The old recording and the chapter replay keep their original slots.
const seat = {size:48, key:'bnu.muduo-echo.seat.save.v5',
  older:['bnu.muduo-echo.seat.save.v4-trial','bnu.muduo-echo.seat.save.v2']};
const north = {size:96, key:'bnu.muduo-echo.north.save.v6', older:[]};
const cases = {seat,north};
const slot = n => n===48 ? seat : n===96 ? north : null;
const archived = c => c.key+'.closed';
const roles = ['校史调查员','摄影社成员','物理系学生','校友后代'];
const format = 'bnu.muduo-echo.archive.v1';

function words(bytes) {
  const view = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  return Array.from({length:bytes.length/4},(_,i)=>view.getInt32(i*4,true));
}

// Keep these checks in step with Seat::valid and North::valid. A backup must
// also be safe to open directly on the specified page (dialogue array bounds).
function validSeat([magic,role,station,page,beat,ending,muted,quick,seen,done,used,choice]) {
  if(magic!==0x53454132 || role>>>2 || station<0 || station>5 || page<2 || page>10 ||
     beat<0 || (ending|muted|quick)>>>1 || used<0 || (!(used&(1<<30)) && used>63) ||
     (choice&~(4096|2047)) || ((choice&2047)>>6)>24) return false;
  if(page===6) {
    if(beat>[6,15,3,0,7,0][station]) return false;
    if(station===1 && beat && (beat%4===0 || beat%4===(beat>>2))) return false;
  } else if(beat>=[0,0,3,2,1,3,0,2,1,4,1][page]) return false;
  const prior=(1<<station)-1;
  return (page<8 || station===5) && (page!==2 || !station) &&
    seen===prior+(page>=5 ? 1<<station : 0) && done===prior+(page>=7 ? 1<<station : 0);
}
function validNorth(w) {
  const [magic,page,role,letter,beat,site,visited,done,muted,rotation,trace,notes,answer,choice]=w;
  const [count,special,first,marked,seal]=w.slice(18);
  if(magic!==0x4e4f5236 || page<4 || page>18 || site<0 || site>4 ||
     (role|rotation|answer|first|marked)>>>2 || (letter|muted|choice|seal)>>>1 ||
     (visited|notes|special)>>>4 || (trace|done)>>>3 || count<0 || count>4 ||
     beat<0 || beat>({4:1,6:2,13:1,16:7}[page]??0)) return false;
  if((page===4 && site>1) || ((page===6 || page===13) && site>3) ||
     (page===18 && !seal)) return false;
  const deck=w.slice(14,14+count), limit=page===10 ? 3 : 4;
  return new Set(deck).size===count && deck.every(v=>v>=0 && v<limit);
}
function decode(c,raw) {
  if(!Array.isArray(raw) || raw.length!==c.size ||
     !raw.every(v=>Number.isInteger(v) && v>=0 && v<=255)) return null;
  const bytes=Uint8Array.from(raw), w=words(bytes);
  return (c===seat ? validSeat(w) : validNorth(w)) ? bytes : null;
}
function complete(c,bytes) {
  if(!bytes) return false;
  const w=words(bytes);
  return c===seat ? w[3]===10 : w[1]===18 && w[22]===1;
}
function read(c,keys) {
  for(const key of keys) {
    try {
      const bytes=decode(c,JSON.parse(localStorage.getItem(key)));
      if(bytes) return bytes;
    } catch { /* A damaged slot must not hide a valid earlier checkpoint. */ }
  }
  return null;
}
export function loadRecord(n) {
  const c=slot(n);
  return c ? read(c,[c.key,...c.older]) : null;
}
function completedSnapshot(c,active) {
  if(complete(c,active)) return active;
  const prior=read(c,[archived(c)]);
  return complete(c,prior) ? prior : null;
}
export function loadArchive(n) {
  const c=slot(n);
  return c ? completedSnapshot(c,loadRecord(n)) : null;
}
const encode = bytes => JSON.stringify(Array.from(bytes));

// Copy on first overwrite also covers v7 and earlier players who finished
// before the archive existed. Keep the old checkpoint if the copy fails.
export function saveRecord(n,bytes) {
  const c=slot(n);
  if(!c || bytes?.length!==n) return 0;
  try {
    const prior=loadRecord(n);
    if(complete(c,prior) && !complete(c,bytes)) localStorage.setItem(archived(c),encode(prior));
    localStorage.setItem(c.key,encode(bytes));
    return 1;
  } catch { return 0; }
}

const seatPlaces=['京师广场','老校钟','一二·九纪念碑','图书馆','敬文讲堂旁','木铎西面'];
const mapPlaces=['长椅边','车位旁','曦园月洞门','露天课堂','最后几步'];
function progress(c,active) {
  if(!active) return '';
  const w=words(active);
  if(c===seat) {
    const [, ,station,page]=w;
    if(page===2) return '序章 · 旧合影';
    if(page>=8) return page===8?'校对展签':'尾声 · 校史展';
    return '第 '+(station+1)+' 站 · '+seatPlaces[station];
  }
  const page=w[1];
  if(page===4) return w[3]?'寻路委托':'校图委托';
  if(page===8) return '第二章 · 折页的两面';
  if(page===14) return '第三章 · 把路接起来';
  if(page===15 || page===16) return '讲台旁的纸袋';
  if(page>=17) return '尾声 · 换你带路';
  return mapPlaces[w[5]];
}

const entry=(title,place,text)=>({title,place,text});
function seatReview(w) {
  const role=w[1], ending=w[5], used=w[10];
  const entries=[
    entry('合影与第十七格','京师广场 · 木铎','相纸背面写着“一九五五”。第十七格里的铜钉、顶圈和横箍却和眼前的木铎严丝合缝。这一格最早拍于 2002 年。合影在第十九格，中间还缺一格。'),
    entry('第十八格与接触样','海棠园旁 · 老校钟','原钟建于 1906 年，底片上的校钟重建于 2002 年。木铎、校钟、合影，一道细划痕穿过两条格缝，把三个画面连在了同一卷底片上。'),
    entry('冲印袋与复拍场记','教七东侧 · 一二·九纪念碑','合影右缘，碑额后露出教七的两扇窗。碑于 2005 年在此复建，冲印袋盖着同年十二月的店章。场记写道，“重拍一九五五年的最后一课。”'),
    entry('教案原稿与整理记录','图书馆 · 研习班资料','“让最矮的孩子坐前排。”旁边却多了一句，“要是他还说看不见呢？”一大一小两道弧，也出现在赵秋禾签名的整理记录里。'),
    entry('试讲座图与椅背夹条','敬文讲堂旁 · 课堂复原展','“抬眼要能看见十二张脸。”转过空椅，十二位学员正对着你。来旁听的小学教员赵秋禾，曾在这里试讲《谁坐前排》。'),
    entry('展平的封面与课堂手记','京师广场 · 木铎西面','折缝里藏着“审阅”二字，方敬山的签名就在旁边。试讲登记上写着赵秋禾自编。她曾挪到孩子的座位上，才发现窗光把黑板上的月亮照白了。')
  ];
  // Six optional role clues unlock one extra line in the credits.
  if((used&63)===63) entries.push(entry('身份摘记',roles[role],[
    '借展簿的骑缝里，多了一份给你的入社申请。','冲洗余下的半格，背后有人写着你的社员编号。',
    '缺了铎舌的印章，影子里多了一颗移动的星。','信封里的印章，和奶奶笔记本第一页那枚一模一样。'
  ][role]));
  return {role:roles[role], ending:ending?'第二排的来电':'补上的名字',
    summary:ending?'你保留了教案原貌，另附试讲记录，征集当年的口述。开展才五分钟，坐在第二排的学员就打来了电话，想画给你看那轮月亮。':
      '你在展签上补回了赵秋禾的名字。俯身放平名签时，展柜玻璃映出了你的身影，正坐在那把空椅子里。',entries};
}
function northReview(w) {
  const role=w[2], letter=w[3], notes=w[11], choice=w[13], first=w[20];
  const entries=[
    letter ? entry('温岚的来信','拾铎社 · 寻路委托','温老师第一次来京，在一排汽车旁收起了手机。图上画着一颗星。她想知道，画图的人究竟约她在门口见，还是在讲台旁见。')
      : entry('陈遥的校样','拾铎社 · 校图委托','付印前一天，编辑让你从两张主楼图里撤下一张。你把校样带到长椅边，去找画图的人当时站的位置。'),
    entry('长椅边与车位旁','京师广场 · 两张主楼图',
      (letter ? '从车位走向长椅，木铎从门厅右侧移到了左侧。' : '从长椅走向车位，木铎从门厅左侧移到了右侧。')+
      '两幅图各记下了一处机位，少一张，就少了一个认路的记号。'),
    entry('写生卡上的半片竹叶','曦园 · 月洞门','走进园子，回头看。从左到右，竹丛、奇石、月洞门。每转一次身，再翻开一折，才读得懂画里说的“左边”。'),
    entry('领用簿上的压痕','敬文讲堂旁 · 露天课堂','侧光照出三行压痕。四年二班的周梨领了四张卡，来访教师温岚收图一份。“试走人”一栏也签着温岚的名字。'),
    entry('实心星与扁纸袋','露天讲台 · 后排椅子下','车轮、竹叶、粉笔，把四张卡接到讲台旁。温老师原本要考孩子们怎么标北，后来却向周梨借了四张卡。那天下午，学生出题，老师走。')
  ];
  // Preserve the route chosen by the player, including optional versos.
  if(first===3) [entries[2],entries[3]]=[entries[3],entries[2]];
  if(notes===15) entries.push(entry('纸背暗记','拾铎社 · 下一件藏品','四张卡的背面各显出一个字，连起来是“第九只箱”。装箱簿上，只有八个编号。'));
  return {role:roles[role],ending:choice?'下一堂课':'明天还在吗',
    summary:choice?'你把卡送给了温老师。她寄回来的试卷上，第一题只印着一个小方框。画一段你最熟悉的路，交给同桌，请他带你走一遍。':
      '你把卡留给下一位问路的小朋友。她在竹子旁添了只猫。你问她，猫明天要是不在这里呢？她说，那我就再来画一次。',entries};
}

export function record(id) {
  const c=cases[id], active=loadRecord(c.size), archivedBytes=completedSnapshot(c,active);
  const review=archivedBytes ? (c===seat ? seatReview : northReview)(words(archivedBytes)) : null;
  const status=complete(c,active) ? '已结案' : active ? '调查中' : '待调查';
  return {id,status,started:!!active,closed:!!review,progress:status==='已结案' ? '尾声 · '+review.ending : progress(c,active),review};
}

export function exportRecords() {
  const saves={};
  for(const [id,c] of Object.entries(cases)) {
    const active=loadRecord(c.size);
    if(!active) continue;
    const prior=completedSnapshot(c,active);
    saves[id]={current:Array.from(active)};
    if(prior && !complete(c,active)) saves[id].archive=Array.from(prior);
  }
  if(!Object.keys(saves).length) throw Error('尚无可导出的调查进度。');
  return JSON.stringify({format,saves});
}

export function importRecords(text) {
  const invalid=()=>{throw Error('备份内容不完整或版本不匹配，请选择《木铎疑声》导出的存档。');};
  if(typeof text!=='string' || text.length>16384) invalid();
  let backup;
  try { backup=JSON.parse(text); } catch { invalid(); }
  const saves=backup?.saves;
  if(backup?.format!==format || !saves || typeof saves!=='object' || Array.isArray(saves)) invalid();
  const ids=Object.keys(saves);
  if(!ids.length) invalid();
  const changes=new Map();
  for(const id of ids) {
    if(!Object.hasOwn(cases,id)) invalid();
    const c=cases[id], item=saves[id], current=decode(c,item?.current);
    if(!current) invalid();
    const prior=item.archive!==undefined ? decode(c,item.archive) : loadArchive(c.size);
    if(item.archive!==undefined && !complete(c,prior)) invalid();
    if(prior && !complete(c,current)) changes.set(archived(c),encode(prior));
    changes.set(c.key,encode(current));
  }
  // Validate the whole file before writing. Only touch the two known keys and
  // their archived copies. A one-case backup leaves the other case untouched.
  const undo=[];
  try {
    for(const [key,value] of changes) {
      const old=localStorage.getItem(key);
      localStorage.setItem(key,value);
      undo.push([key,old]);
    }
  } catch {
    for(const [key,old] of undo.reverse()) {
      try { if(old===null) localStorage.removeItem(key); else localStorage.setItem(key,old); } catch {}
    }
    throw Error('导入失败，请检查浏览器的网站存储权限与剩余空间。');
  }
  return ids.length;
}
