// 教九楼 · 排队的时间和走楼梯的节奏
const W=368,H=240,round=Math.round,clamp=n=>Math.min(1,Math.max(0,n))
const ink='#472d35', wood='#925036', edge='#673a33', gilt='#efad54', paper='#fff1be', mint='#9dd9ba', fir='#245352', cherry='#a74332'
const hhmm=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>('0'+n).slice(-2)).join(':')
function palette(c){
 const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(round(x),round(y),round(w),round(h))}
 const b=(x,y,w,h,k,outline=ink)=>{r(x,y,w,h,outline);r(x+1,y+1,w-2,h-2,k)}
 function line(x,y,X,Y,k,width=1){let n=Math.max(1,Math.abs(x-X),Math.abs(y-Y));for(let j=0;j<=n;j++)r(x+(X-x)*j/n,y+(Y-y)*j/n,width,width,k)}
 function disk(x,y,R,k){for(let j=-R;j<=R;j++){let u=round(Math.sqrt(R*R-j*j));r(x-u,y+j,2*u+1,1,k)}}
 function txt(s,x,y,size=10,k=paper){c.fillStyle=k;c.font='bold '+size+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,round(x),round(y))}
 function board(x,y,w,h,text,fill=fir,col=paper,size=10){b(x-1,y-1,w+2,h+3,wood);b(x,y,w,h,fill,gilt);txt(text,x+w/2,y+h/2-1,size,col)}
 function shade(x,y,w,h){r(x+3,y+1,w,h,'#8e563635');r(x+1,y,w,h-1,'#653a3128')}
 return {r,b,line,disk,txt,board,shade}
}
function arrow(d,x,y,color){
 d.r(x-2,y,5,5,color);for(let i=0;i<5;i++)d.r(x-i,y-5+i,2*i+1,1,color)
}
function lamp({r,b},x,y){
 r(x-3,y+1,7,16,'#8e563960');b(x-3,y+4,7,10,wood);b(x-4,y,9,10,gilt);r(x-2,y+1,5,7,'#fffac9')
 r(x-5,y-1,11,2,edge);r(x-2,y-3,5,2,wood);r(x-1,y+14,3,2,gilt)
}
function leaves(d,x,y){
 const {r,b,line,shade}=d
 shade(x-10,y-2,23,5)
 b(x-8,y-14,17,14,'#ae523b');r(x-6,y-10,3,8,'#f19a54');r(x+4,y-12,2,11,'#823d32');b(x-10,y-16,21,5,'#e68744');r(x-8,y-15,14,1,paper)
 for(let j=0;j<13;j++){
  let a=-1.2+j*.205,u=round(x+Math.sin(a)*(9+j%4*2.5)),v=round(y-20-Math.cos(a)*(8+j%3*7))
  line(x,y-16,u,v,'#23534a',2)
  for(let i=0;i<7;i++){
   let t=round(Math.sin(i*.5)*3.4),X=u+round((3-i)*a*.8)
   r(X-t-1,v+i-4,3+t*2,2,'#254b41');r(X-t,v+i-4,1+t*2,1,['#477b3d','#609e55','#7ca548'][j%3])
   r(X-t,v+i-4,2,1,'#b9cc63')
  }
 }
}
function windowBay(d,x,y,w,h,weather){
 const {r,b}=d
 b(x-3,y-3,w+6,h+6,'#c48a50',edge);b(x-1,y-1,w+2,h+2,weather==='雨'?'#71a1b4':'#8ecfdb')
 for(let j=0;j<12;j++){
  let X=x+2+round((w-8)*j/12),v=round(h*(.25+Math.sin(j*.7)*.08+.16*(j%2))),Y=y+v
  r(X,Y,7,h-v,'#c77326');r(X,Y,7,5,'#f4ad32');r(X+2,Y-3,3,4,'#ffde63')
  r(X+1,Y+10,4,4,'#e89d2c');r(X,Y+7,3,3,'#ffe76b')
  if(j%3===0)r(X+2,Y+17,2,Math.max(0,h-v-17),'#975839')
 }
 for(let j=0;j<3;j++){
  let X=x+j*w/3
  for(let a=0;a<round(w/3)-3;a++)r(X+a,y+3+round((w/3-a)*.92),1,8,'#fffbe049')
  if(j>0){r(X-2,y,4,h,'#704637');r(X-1,y,2,h,'#dba368')}
 }
 r(x,y+h*.28,w,4,edge);r(x,y+h*.28+1,w,1,'#ffd395');b(x-6,y+h+2,w+12,5,'#b87643');r(x-5,y+h+3,w+9,1,'#ffdb87')
}
function lobby(c,weather){
 const d=palette(c),{r,b,line,disk,txt,board,shade}=d
 // Inlaid tiles and a broad stripe of reflected window light.
 r(0,0,W,H,'#d7a877')
 for(let j=0;j<10;j++)for(let i=0;i<13;i++){
  let x=i*32-8,y=92+j*16
  r(x,y,31,15,['#f6d89e','#f1d09a','#edc98b','#f4d49a'][(i+3*j)%4])
  r(x,y,31,1,'#ffe6b3');r(x,y+1,1,14,'#ffe0a9')
  if((i+j)%3===0){r(x+5,y+2,10,1,'#ffdda3');r(x+18,y+11,4,1,'#eab47e')}
 }
 for(let x of [6,356]){r(x,97,6,143,'#ad6440');r(x+1,97,4,143,'#d29257')}
 for(let y of [104,229]){r(0,y,W,4,'#a26244');r(0,y+1,W,2,'#d29156')}
 for(let j=0;j<58;j++){
  if(j%29>25)continue
  for(let i=0;i<3;i++)r(9+i*22+j*.9,114+j,17,1,weather==='雨'?'#fffad620':'#fff5bba6')
 }
 r(0,94,W,7,'#79453142');r(0,98,W,3,'#79453124')
 // Pine-green panels with dark uprights and brass edging.
 r(0,0,W,95,'#e9b877');r(0,9,W,48,'#f8d697');r(0,10,W,4,'#f0c381');r(0,14,W,4,'#f5cb8a')
 for(let x=3;x<W;x+=19){r(x,12,1,48,'#e6b978');r(x+1,12,1,48,'#ffdf9f')}
 r(0,56,W,37,fir)
 for(let i=0;i<20;i++){let x=i*19-4;b(x,64,17,25,'#477b70','#305253');b(x+2,67,13,20,'#518775','#79a080');r(x+3,68,11,2,'#3b685f')}
 for(let y of [0,56,90]){r(0,y,W,7,edge);r(0,y+1,W,4,wood);r(0,y+1,W,1,'#ffcf79');r(0,y+5,W,1,'#c5753d')}
 r(0,7,W,1,gilt);r(0,8,W,2,'#c78c56')
 windowBay(d,14,20,60,49,weather)
 lamp(d,89,24);lamp(d,205,24)
 // One split-door lift with an actual six-place cab.
 shade(101,94,89,10);b(97,18,96,80,'#785049')
 b(99,19,92,80,'#b88049');r(100,20,90,2,'#ffd589');b(103,22,84,76,'#567576');b(105,24,80,73,'#b2ad8d')
 r(105,25,2,72,'#fff3c2');r(183,26,2,71,'#63645c');r(108,27,74,70,'#3e4445');b(94,96,102,6,'#7d7970');r(96,97,98,1,paper)
 b(123,6,44,16,'#bb793d');b(125,8,40,12,'#2c3035')
 b(197,51,14,23,'#c08b54');r(199,53,10,18,'#f7c582');b(200,55,8,8,'#458073');r(203,57,2,4,paper);r(202,58,4,1,paper);r(201,65,6,4,'#b57047')
 // Noticeboard with an analogue clock and overlapping club flyers.
 shade(219,31,51,40);b(216,31,56,40,wood);b(219,34,50,34,'#b7734d','#694438')
 for(let j=0;j<5;j++){let x=221+j*9,y=37+(j%2)*12;b(x,y,11,16,[paper,'#c6e9dd','#e98459','#ffe29a','#9bd8cf'][j],'#8f553a');r(x+4,y,3,2,cherry);r(x+2,y+4,7,2,'#c48a60');for(let k=0;k<3;k++)r(x+2,y+8+k*2,5+k,1,'#925a43')}
 disk(244,19,11,edge);disk(244,19,9,'#e6a048');disk(244,19,8,paper)
 for(let i=0;i<12;i++)r(244+7*Math.sin(i*Math.PI/6),19+7*Math.cos(i*Math.PI/6),1,1,wood)
 // Staircase, with balusters and a switchback among the upper landing windows.
 b(278,13,81,89,'#a16343');b(281,16,75,82,'#80453b')
 windowBay(d,288,22,61,29,weather)
 for(let j=0;j<9;j++){
  let x=294-j,y=51+j*5.5
  b(x,y,49+2*j,7,'#c58965',edge);r(x+1,y+1,47+2*j,2,'#fadd99');r(x+3,y+3,43+2*j,1,'#e6a36b')
  if(j%2===0){r(x-1,y-5,3,10,ink);r(x+47+2*j,y-5,3,10,ink)}
 }
 for(let side of [-1,1]){let x=318+side*24,X=318+side*34;line(x-1,39,X-1,92,ink,4);line(x-1,38,X-1,90,gilt,2);b(X-3,86,7,18,wood);b(X-4,85,9,6,'#f2b958')}
 board(295,7,46,16,'楼梯',fir)
 for(let i=0;i<3;i++){let x=318,y=62+11*i;line(x-6,y,x,y-4,paper,2);line(x,y-4,x+6,y,paper,2)}
 leaves(d,84,105);leaves(d,264,106)
 // Bench and a lost umbrella.
 shade(275,190,77,8)
 for(let x of [282,334]){b(x,161,6,36,'#633d36');r(x+1,166,2,25,gilt)}
 for(let i=0;i<4;i++){let y=159+i*7;b(276,y,71,7,i===3?'#ca7740':'#b2603b');r(277,y+1,68,2,i===3?'#ffd089':'#ef9f58');for(let x of [281,341])r(x,y+3,2,2,edge)}
 b(274,185,75,6,wood);r(275,186,72,1,'#f8b85f')
 line(317,183,337,177,'#65334a',3);line(313,182,333,177,'#754352',3);line(314,181,333,175,'#d4604b',3);r(332,173,4,7,cherry);r(309,183,6,2,wood);r(337,173,3,7,ink)
 leaves(d,352,191)
 // Exit rug.
 b(181,209,82,31,'#a44534',edge);b(184,211,76,26,'#b84e37','#f7b758')
 for(let i=0;i<8;i++){r(186+i*10,213,5,1,gilt);r(186+i*10,234,5,1,gilt)}txt('出  口',222,223,11)
 // Tactile queue lane, brass posts and brass stair marker.
 for(let j=0;j<4;j++){r(18,117+j*26,142,2,'#b7714554');for(let i=0;i<12;i++)r(20+i*12,117+j*26,8,1,'#fff2be')}
 for(let y of [120,146,172]){
  let x0=y===146?21:48
  for(let x=x0;x<x0+104;x+=8)r(x,y,6,1,'#c0834a')
 }
 for(let x of [181,318]){let y=x===318?124:139;shade(x-17,y,32,5);b(x-18,y-5,37,10,'#d99e5d','#ae704c');r(x-15,y-3,31,6,'#f7c664')}
}
function point(n){
 const slot=i=>[i%12<6?145-i%6*23:30+i%6*23,117+Math.floor(i/6)*26]
 let i=Math.max(0,Math.floor(n)),f=n-i,A=slot(i),B=slot(i+1)
 return [A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]
}
function climbCost(hits){return hits>=4?2:hits===3?3:hits>=2?4:5}
function stairArt(c){
 const d=palette(c),{r,b,txt,line,board}=d
 r(0,0,W,H,'#d69259');r(5,4,W-10,H-8,'#5f3933');r(9,7,222,224,'#f7c985')
 for(let i=0;i<6;i++){
  let y=214-34*i
  r(9,y-17,222,18,'#d6ab73')
  for(let j=0;j<13;j++)b(12+j*17,y-14,15,14,'#71917b','#516851')
  r(9,y-18,222,3,edge);r(9,y-18,222,1,gilt)
  for(let x of [69,114,159]){b(x,y-29,20,23,'#457376');r(x+2,y-27,16,19,'#95ccca');r(x+3,y-26,9,6,'#b8e2d0');r(x+3,y-14,14,5,'#cf8a43');r(x+7,y-16,8,6,'#ffce56');r(x+9,y-27,2,20,'#64584d')}
 }
 for(let i=0;i<5;i++){
  let sign=i%2?-1:1,start=i%2?193:46,Y=214-i*34
  for(let j=0;j<17;j++){
   let x=start+sign*j*8.6,y=Y-j*2
   b(x-(sign===1?0:9),y,12,6,'#af6247');r(x-(sign===1?0:9),y,12,2,'#ffdf90')
   if(j%3===0)r(x,y-11,2,11,'#734034')
  }
  line(start,Y-12,start+sign*147,Y-46,'#633532',3);line(start,Y-12,start+sign*147,Y-46,'#fbad62',1)
 }
 for(let i=0;i<6;i++){
  let x=i%2?193:46,y=214-i*34
  b(x-31,y,62,8,wood);r(x-30,y+1,60,2,'#fcdd9b')
  let X=i%2?208:13
  board(X,y-25,18,17,String(i+1),fir,paper,11)
 }
 b(234,7,128,224,'#824331');b(237,10,122,218,'#fff1c8',gilt)
 txt('教九 · 踏阶',298,25,14,ink)
 txt('踩中绿区更快',298,86,11,wood)
 txt('滑块移入绿色时',298,175,11,ink)
 txt('按互动键跨一步',298,190,11,ink)
}
export function liftScene(api){
 const s=api.s,l=api.lesson
 let mode='lobby',t=0,began=0,cycle=0,front=Math.max(0,s.queue?.n||0),processed=0
 let stairStart=0,hitAt=-1,flights=0,hits=0,perfect=false,pos={x:222,y:192},base,stairBase
 const steps=[]
 // Local static art is cached once per room; tests can also draw without a DOM.
 function background(c,steps){
  const draw=steps?stairArt:lobby
  if(typeof document==='undefined')return draw(c,api.weather)
  let a=steps?stairBase:base
  if(!a){
   a=document.createElement('canvas');a.width=W;a.height=H
   draw(a.getContext('2d'),api.weather)
   if(steps)stairBase=a;else base=a
  }
  c.drawImage(a,0,0)
 }
 function arrive(minutes,energy=0){
  if(mode==='done')return
  mode='done';s.upstairs=l.i;s.queue=null
  api.advance(minutes,energy);api.sound();api.open('class')
 }
 function leaveLine(){
  if(mode!=='queue')return
  mode='lobby';cycle=0;api.say('已让出位置，可以改走楼梯。')
 }
 function join(){
  if(mode!=='lobby')return
  api.sound();mode='queue';began=t;cycle=0
 }
 function climb(){
  if(mode!=='lobby')return
  if(s.energy<12){api.say('爬楼需要 12 点体力，试试电梯吧。');return}
  mode='stairs';stairStart=t;flights=hits=0;steps.length=0;hitAt=-1;api.sound()
 }
 const zone=()=>[.57,.35,.69,.42,.6][Math.min(4,flights)]
 function cursor(){
  let a=((t-stairStart)*.67)%1
  return 1-Math.abs(2*a-1)
 }
 function stride(){
  if(mode!=='stairs'||flights>=5||t-hitAt<.34)return
  perfect=Math.abs(cursor()-zone())<=.155
  steps.push(perfect);hitAt=t;flights++;if(perfect){hits++;api.sound()}
 }
 function estimate(){
  const cost=2*(1+Math.floor(front/6))
  return '前面 '+front+' 人 · 电梯 '+cost+' 分钟 · 楼梯 2–5 分钟，消耗 12 体力'
 }
 function spots(){
  if(mode==='stairs')return [{id:'stride',x:pos.x,y:pos.y,range:1000,noTag:true,box:[0,0,W,H],label:'跨一步',run:stride}]
  if(mode==='done')return []
  if(mode==='queue')return [{id:'leave',x:182,y:139,range:24,box:[163,106,42,48],label:'让出位置',run:leaveLine}]
  return [
   {id:'line',x:181,y:139,range:22,hideDot:true,box:[14,16,196,183],label:'排电梯',run:join},
   {id:'stairs',x:318,y:124,range:23,hideDot:true,box:[275,10,84,131],label:'跑楼梯',run:climb},
   {id:'board',x:240,y:116,range:16,box:[214,26,58,48],label:'公告栏',run:()=>api.say(l.name+' · 六楼 · '+l.n+' 人，'+hhmm(l.start)+' 上课。')},
   {id:'exit',x:222,y:221,range:17,box:[181,208,82,32],label:'出门',run:api.exit}
  ]
 }
 function tools(){
  if(mode==='queue')return [{label:'让出位置',icon:'walk',key:'1',active:false,run:leaveLine}]
  if(mode==='stairs')return [{label:'跨一步',icon:'run',key:'1',active:true,run:stride}]
  return []
 }
 function help(){
  if(mode==='queue')return '前面 '+front+' 人 · 每趟 6 人 · 预计 '+hhmm(s.time+2*(Math.floor(front/6)+1))+' 到六楼'
  if(mode==='stairs')return '按 E 或「跨一步」踩中绿区 · 已命中 '+hits+' / 5'
  return estimate()
 }
 function runStairs(c){
  const d=palette(c),{r,b,txt,board}=d
  background(c,true)
  let f=flights,duration=.34,k=clamp((t-hitAt)/duration),g=f>0?f-1+k:0
  let start=Math.floor(g),part=g-start,x=(start%2?193:46)+(start%2?-1:1)*147*part,y=214-34*g-Math.sin(part*Math.PI)*5
  window.paintHero(c,x,y,s.style,k<1?f%2?'right':'left':'down',k<1?1+Math.floor(t*15)%4:0,k<1?'run':'walk')
  if(f&&t-hitAt<.6){let v=perfect?'轻快！':'慢半拍';board(Math.max(15,Math.min(177,round(x)-20)),Math.max(10,round(y-51-k*6)),40,16,v,perfect?fir:cherry)}
  board(251,39,94,29,(f+1)+' / 6 楼',fir,paper,15)
  const left=248,len=100,v=cursor(),z=zone()
  b(left-2,102,len+5,22,'#c77249');r(left,104,len+1,18,'#edb366')
  r(left+(z-.155)*len,104,31,18,'#4a9260');r(left+(z-.12)*len,104,24,18,'#72bf6c')
  let X=left+v*len;r(X-2,98,5,30,ink);r(X-1,99,3,28,'#fff8db');r(X-3,97,7,4,ink)
  for(let i=0;i<5;i++){b(252+i*19,139,15,9,'#d7a965',wood);if(i<f)r(254+i*19,141,11,5,steps[i]?'#378558':'#bf5b3c')}
  txt('命中 '+hits+' 次',298,158,10,wood)
  board(251,204,94,16,'预计 '+climbCost(hits)+' 分钟',cherry,paper)
  if(f===5&&k===1)arrive(climbCost(hits),-12)
 }
 function render(c,seconds,p){
  if(mode==='done')return
  t=seconds;pos=p
  if(mode==='stairs'){runStairs(c);return}
  if(mode==='queue'&&Math.hypot(p.x-181,p.y-139)>34)leaveLine()
  if(mode==='queue'){
   cycle=clamp((t-began)/2.55)
   if(cycle>=1){
    if(front<6){arrive(2);return}
    front-=6;processed+=6;s.queue={n:front,i:l.i,at:Math.min(1439,s.time+2)}
    api.advance(2,0);began=t;cycle=0
   }
  }
  const d=palette(c),{r,b,txt,line,disk,board}=d
  background(c,false)
  for(let m of [60,720]){
   let a=s.time/m*Math.PI*2,length=m===60?6:4
   line(244,19,244+round(Math.sin(a)*length),19-round(Math.cos(a)*length),ink)
  }
  disk(244,19,1,cherry)
  const entered=mode==='queue',open=entered?clamp(Math.min(cycle/.16,(1-cycle)/.16)):0
  const movers=[],waiting=[],mask=round(35*open)
  r(110,28,70,68,'#3a3c48');r(114,32,62,60,'#7c9693');r(115,33,60,2,paper);r(115,36,60,3,'#ccdfb5');r(117,53,56,2,'#617675')
  r(120,57,50,2,'#efd59d');r(117,81,56,13,'#b48865')
  const N=front+Number(entered)
  for(let j=0;j<Math.min(24,N);j++){
   let own=j===front,[x,y]=own?[p.x,p.y]:point(j)
   let style=own?s.style:([4,0,3,5,1,2,1,0,5,4,3,2,5,3,2,0,1,4,3,1,0,4,5,2])[(processed+j)%24]
   let dir=j===0?'up':j%12<6?'right':'left',frame=0
   let progress=entered?clamp((cycle-.16-.046*j)/.405):0
   if(entered&&j<6&&progress>0){
    let dt=progress*progress*(3-2*progress),X=124+j%3*21,Y=j<3?69:89
    x+=dt*(X-x);y+=dt*(Y-y)
    dir=progress<1?'up':'down';frame=progress<1?1+Math.floor(t*9)%4:0
    movers.push({x,y,style,dir,frame});continue
   }
   if(own)continue
   if(entered&&j>=6&&cycle>.33){
    let target=j-6,f=clamp((cycle-.33)/.6);[x,y]=point(j-6*f)
    if(f<1)frame=1+Math.floor(t*8)%4
    dir=target%12<6?'right':'left'
   }
   waiting.push({x,y:y+Math.sin(t*2+j*4)*.6,style,dir,frame})
  }
  const people=list=>list.sort((a,b)=>a.y-b.y).forEach(a=>window.paintHero(c,a.x,a.y,a.style,a.dir,a.frame))
  people(movers)
  for(let j=0;j<2;j++){
   c.save();c.beginPath();c.rect(110,28,70,68);c.clip()
   let x=110+35*j+(j?mask:-mask)
   b(x,28,35,68,'#768f92','#354751');r(x+2,30,30,63,'#92aba8');r(x+3,30,2,61,'#aec5b5')
   for(let i=0;i<22;i++){r(x+5+i,51-i*.74,1,13,'#aec7bf');r(x+5+i,66-i*.74,1,4,'#a3bcb7')}
   r(x+29,29,2,65,'#d9d8b2');r(x+32,29,1,65,'#4e646a')
   c.restore()
  }
  if(!entered||front>=6||cycle<.16+.046*front){
   waiting.push({x:p.x,y:p.y,style:s.style,dir:entered?'up':p.dir,frame:p.frame})
  }
  people(waiting)
  let signal=entered?mint:'#ffc768'
  arrow(d,134,14,signal);txt(entered&&cycle>.87?'6F':'1F',152,13,10,signal)
  if(entered){r(201,56,6,6,'#fff484');r(203,57,2,4,cherry)}
  for(let [x,y,k,z] of [[181,139,'排队',fir],[318,124,'上楼',cherry]]){
   if(Math.abs(p.x-x)>25||Math.abs(p.y-y)>17){
    let a=y-12+round(Math.sin(t*3)*1.7);board(x-16,a-9,32,15,k,z)
    for(let j=0;j<4;j++)r(x-3+j,a+7+j,7-j*2,1,gilt)
   }
  }
  board(18,204,142,23,entered?(front<6?'这趟可以上楼':'本趟 6 人 · 前面 '+front+' 人'):'电梯限乘 6 人 · 前面 '+front+' 人',fir,paper,10)
  if(entered){r(22,222,134,3,ink);r(22,222,134*cycle,3,gilt)}
 }
 return {title:'教九楼 · 一层',spawn:[222,188],render,spots,tools,help,locked:()=>mode==='stairs',
  solid:(x,y)=>x<11||x>357||y<108||y>232||(x<160&&y<201&&front>0)||(x>269&&y>159&&y<199)}
}
