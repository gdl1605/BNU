// Discovered outtakes survive changing seats and restarting a chapter.
// A subsequent run can still expose its own photographs.
export const bits=n=>Number.isInteger(n)&&n>=0&&n<4?n:0;
export const countBits=n=>(bits(n)&1)+(bits(n)>>1);
export const keyEndings=[0,3,3,3];
export function unlockedFrames(ends,fragments){
 const titles=keyEndings.map((id,i)=>!!ends[i]?.includes(id));
 const goals=[...titles,!!(bits(fragments)&1),!!(bits(fragments)&2)];
 return {goals,ready:goals.every(Boolean),total:goals.filter(Boolean).length}
}
export function evidenceBook(read,save){
 const legacy=read('take3',null);
 let fragments=bits(read('fragments3',0))|(legacy?.v===1?bits(legacy.fragments):0);
 let returns=bits(read('returns4',0))&fragments;
 // Migrate a discovered 1.0.x frame before a new take can overwrite it.
 if(fragments&&read('fragments3',0)!==fragments)save('fragments3',fragments);
 function record(n,g){
  const every=fragments|(n===3?bits(g.fragments):0);
  if(every!==fragments)save('fragments3',fragments=every);
  const held=returns|(n===4?(bits(g.returns)&fragments):0);
  if(held!==returns)save('returns4',returns=held)
 }
 function props(){return {fragments,previousProps:returns}}
 return {get fragments(){return fragments},get returns(){return returns},record,props}
}
// Original line drawings on the contact sheet. No snapshots or live user
// data are stored to fill the six archive windows.
const marks=[
 '<path d="M7 53h74M12 52Q13 8 44 7Q75 8 76 52M44 8v9M31 45q5-5 5-19q0-7 8-7q8 0 8 7q0 14 5 19zM34 40h20M41 46q3 7 6 0M39 16h10"/><circle cx="44" cy="8" r="3"/>',
 '<path d="M20 55V6h47v49M24 54V10h39v44M26 54h38M27 15h33v13H27zm7 2v6h6m-2-5v8m5-6l2-2v8m5-6q6-5 6 0l-6 5h7M54 36h7v4h-7zM7 55h74"/>',
 '<path d="M6 51h76M26 40v10m36-10v10M30 36V20q0-6 5-6h18q5 0 5 6v16M27 36h34v6H27zm-2 0v-8h5m30 0h4v8M7 23h10q4 0 4 4v15H6m76-19H71q-4 0-4 4v15h15M40 22l3-2v6m4-5q5-3 5 0l-5 5h5"/>',
 '<path d="M20 15h40v17H20zm40 4l13-5v20l-13-6M31 33h20l-3 5H34zM38 38 21 54M42 38v16m4-16 16 16M24 14l4-5h18l4 5M24 22h14M27 26h7"/><circle cx="52" cy="23" r="3"/>',
 '<path d="M14 12h60v36H14zM19 18h50v20H19zm10 29 3-6h24l3 6M37 25h14v6H37z"/><circle cx="27" cy="28" r="5"/><circle cx="61" cy="28" r="5"/>',
 '<path d="M25 9h38v45H25zM35 13V7h18v6zM31 20h26m-26 6h26M31 32h18m-18 6h11m-11 6h11M30 18v30M54 39l4 4-6 5-4-4z"/>'
];
function strip(goals){
 return '<div class="proofRoll" aria-hidden="true">'+marks.map((d,i)=>
  '<span class="'+(goals[i]?'exposed':'latent')+'"><svg viewBox="0 0 88 60" focusable="false" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg></span>'
 ).join('')+'</div>'
}
const details=[
 ['I','木铎无声','归寝','连对五次，在最后一扇门前按照 00:12 的置顶消息敲门。'],
 ['II','四楼回声','最后一张合影','查寝时藏好，顺着三段敲击进 412。最后一次别收手机，把镜头对准上铺。'],
 ['III','画外人','第六条','只交换空的安全门。走到出口前，在现实中回头，再举机拍下仍坐在第四排的你。'],
 ['IV','最后一条','收工','收机，去三脚架。按第二夜的三段录音回敲，走回空记号，等牛牛把手接稳。'],
 ['03 A','第三夜　/　被剪掉的声音','原声　00:12','刚开始找邻座时，先选第三个机位「银幕」。举机，等出现「原声」，按快门。'],
 ['03 B','第三夜　/　提前写好的日期','借用簿　06','准备交换出口时，先选第三个机位「监视器」。举机存证，再对准安全门。']
];
const $=id=>document.getElementById(id);
export function frameIndex(open,book,ends,exit,enter=null,zeroEnds=new Set()){
 const {goals,ready,total}=unlockedFrames(ends,book.fragments);
 const prop=countBits(book.returns);
 const cell=(i)=>{
  const [num,label,name,guide]=details[i],ok=goals[i];
  return '<details class="lostCell'+(ok?' found':'')+'"><summary><span>'+num+'</span><div>'+label+
   '<b>'+(ok?name:'查看线索')+'</b></div><i>'+(ok?'已显影':'未显影')+'</i></summary><p>'+guide+'</p></details>'
 };
 open('frames','<section class="caseFilm"><header><div class="cam">CAM 03　/　EXPOSED　'+total+' / 6</div>'+
  '<h2>开机以前</h2><p>五条原片之前，还有一格被剪掉的片头。找回四个结局和两段被删掉的画面。</p></header>'+strip(goals)+
  '<div id="caseCuts">'+details.map((_,i)=>cell(i)).join('')+'</div>'+
  '<details class="reverseFilm"><summary>第四夜　/　带回现实　'+prop+' / 2</summary>'+
  '<p>两件道具可以带回现实。收齐五条原片后，先选「牛牛」或「三脚架」，再举机，按快门。切回肉眼看一眼。这两件物品不影响六格片头和主线结局。</p>'+
  '<p>袖口的磁带　'+(book.returns&1?'已带回':goals[4]?'已显影':'缺原声')+'　　 归还单　'+(book.returns&2?'已带回':goals[5]?'已显影':'缺借用簿')+'</p></details>'+
  '<div class="lostStatus">'+(ready?'412 的台灯亮了。':'还缺 '+(6-total)+' 格。点开各格查看拍摄提示。')+'</div>'+
  (enter&&ready?'<button id="startZero" class="mainBtn">第零夜　·　开机之前　'+zeroEnds.size+' / 4</button>':'')+
  '<button id="done" class="other">返回</button></section>');
 if(enter&&ready)$('startZero').onclick=enter;
 $('done').onclick=exit
}
