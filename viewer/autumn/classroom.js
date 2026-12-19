// 京师秋日 · 阶梯教室。真实入场位置决定签到，小游戏奖励只在本次课堂内结算。
const ink='#493040',bark='#79443b',cedar='#ba6840',ochre='#ec9b50',butter='#ffd274',white='#fff6da',
      mint='#a3e4b7',sea='#375b5e',blue='#86dbe7',pink='#ff987f',chalk='#fff6cf',board='#245451',night='#193f42'
const R=Math.round
const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0')
function pens(c){
 const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(R(x),R(y),R(w),R(h))}
 const box=(x,y,w,h,k,o=ink)=>{r(x,y,w,h,o);r(x+1,y+1,w-2,h-2,k)}
 function line(x,y,u,v,k,h=1){const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,h,h,k)}
 function oval(x,y,a,b,k){for(let i=-b;i<=b;i++){let w=R(Math.sqrt(1-(i/b)**2)*a);r(x-w,y+i,2*w+1,1,k)}}
 function word(x,y,str,size=11,k=chalk,align='center'){
   c.textBaseline='middle';c.textAlign=align;c.fillStyle=k;c.font='bold '+size+'px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';c.fillText(str,x,y)
 }
 function glint(x,y,k=white){r(x-2,y,5,1,k);r(x,y-2,1,5,k)}
 function black(x,y,w,h){
  box(x,y,w,h,bark);box(x+2,y+2,w-4,h-4,ochre,cedar);box(x+4,y+4,w-8,h-8,board,ink)
  r(x+5,y+5,w-10,2,night);r(x+6,y+h-7,w-12,1,'#57867c')
  for(let i=1;i<38;i++)r(x+7+i*131%(w-27),y+8+i*29%(h-16),i%17+3,1,'#c1efbd0a')
  box(x-2,y+h-2,w+4,5,ochre);r(x-1,y+h-1,w+2,1,butter)
  box(x+w-50,y+h-7,16,6,sea);r(x+w-49,y+h-6,14,2,blue)
  r(x+w-30,y+h-5,8,3,white);r(x+w-20,y+h-4,6,2,pink)
 }
 return {r,box,oval,line,word,glint,black}
}
function room(c,l,s,weather){
 const {r,box,oval,line,word,glint,black}=pens(c)
 let seed=81;const rand=n=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296*n)|0
 r(0,0,368,240,'#f6d49e')
 for(let i=0;i<390;i++)r(rand(368),rand(77),1+rand(5),1,'#ad65361a')
 for(let y=74;y<241;y+=10){
  r(0,y,368,10,'#e7ab6d');r(0,y,368,1,'#bb7756');r(0,y+1,368,1,'#ffcd86')
  for(let x=(y%30)*2-30;x<368;x+=53){
   r(x,y,1,10,'#b47755');r(x+1,y+1,1,9,'#ffcb82');r(x+1,y+1,52,9,['#ffefad25','#e8815027','#a95e2817'][rand(3)])
   for(let j=0;j<4;j++)r(x+rand(30),y+2+rand(7),rand(13)+2,1,'#ae643426')
  }
 }
 for(let y of [119,166,212]){r(0,y,368,3,bark);r(0,y+1,368,1,white);r(0,y+3,368,1,'#ba6840aa')}
 box(0,66,368,12,cedar,bark);r(0,67,368,2,ochre);r(0,77,368,4,'#99504459')
 box(0,-2,368,8,bark);r(0,4,368,2,ochre);r(0,6,368,3,'#c8966c')
 for(let x of [7,303]){
  box(x,11,58,55,white,bark);box(x+3,14,52,48,weather==='雨'?'#8cbfc9':'#95daec',bark)
  c.save();c.beginPath();c.rect(x+4,15,50,46);c.clip()
  r(x,27,58,30,'#c3ebeb');r(x,35,58,30,'#f5cea2');r(x+13,29,29,9,'#f5cea2');r(x+12,29,30,2,'#338a89');r(x,34,58,2,'#747e82')
  for(let j=0;j<5;j++)for(let k=0;k<2;k++)box(x+j*11+3,38+k*9,8,7,'#598495','#eab883')
  for(let u of [3,43,54,20]){
    let v=rand(27)+35;r(x+u,v,2,29,bark)
    for(let z=0;z<12;z++){let a=x+u+rand(17)-8,b=v+rand(15)-8
     oval(a,b,5,5,'#ad652b');oval(a,b-2,5,4,u===43?'#db782d':'#edab25');oval(a-1,b-3,4,2,u===43?'#ffb139':'#ffdc45')
     r(a-3,b-5,2,2,'#ffed8b')}
  }
  if(weather==='雨')r(x,12,58,55,'#748cab60')
  for(let i=0;i<34;i++)r(x+43-i*.5,14+i,6,1,'#fffcdf50')
  c.restore()
  for(let y of [27,46]){r(x+2,y,54,3,bark);r(x+3,y,52,2,white)}
  for(let k of [18,36]){r(x+k,13,3,50,bark);r(x+k,14,2,48,white)}
  box(x-2,62,62,4,ochre,bark);r(x-1,63,60,1,white)
  for(let j=0;j<51;j++){let w=R(Math.abs(32-j)*.28)+4
   r(x,11+j,w,1,sea);r(x+2,11+j,w-3,1,'#57958b');r(x+2,11+j,2,1,'#88bba4')}
  box(x,41,8,4,butter,bark)
 }
 if(weather!=='雨')for(let y=80;y<231;y++)for(let x of [8,35,303,329])r(x+(y-80)*.53,y,19,1,'#fff4aa3d')
 black(73,14,196,48)
 word(170,30,l.name,13);word(170,47,'随堂练习  ·  '+clock(l.start),10,mint)
 for(let i=0;i<4;i++){line(86+i*4,43-i*3,95+i*4,50-i*3,['#eee9ae',mint,blue,pink][i]);glint(235+i*5,28+i*4)}
 oval(286,26,13,13,ink);oval(286,26,11,11,white)
 for(let j=0;j<12;j++)r(286+9*Math.cos(j*Math.PI/6),26+9*Math.sin(j*Math.PI/6),1,1,bark)
 for(let [turn,d,k] of [[60,8,cedar],[720,6,ink]])line(286,26,286+Math.sin(s.time*2*Math.PI/turn)*d,26-Math.cos(s.time*2*Math.PI/turn)*d,k)
 box(275,47,21,11,ink,bark);for(let i=0;i<3;i++)r(278,49+i*3,15,1,'#ac7460')
 function fern(x,y){
  oval(x+1,y,14,3,'#89422e60')
  for(let j=0;j<11;j++){let dx=rand(22)-11,dy=rand(15)+11;line(x,y-3,x+dx,y-dy,sea,2);oval(x+dx,y-dy,4,5,'#377358');oval(x+dx,y-dy-2,4,3,'#76ac4a');r(x+dx-2,y-dy-4,3,2,'#cddd65')}
  box(x-6,y-10,13,11,cedar);box(x-8,y-12,17,4,ochre);r(x-4,y-8,2,6,butter)
 }
 fern(26,87);fern(338,86)
 box(74,80,214,20,cedar,bark);r(75,81,212,14,'#f2be78');r(74,96,214,1,ink);r(74,97,214,1,ochre)
 for(let x=79;x<285;x+=15)r(x,81,1,14,'#dd8849')
 window.paintHero(c,236,93,5)
 box(134,77,88,23,bark);box(135,80,86,17,cedar);box(131,75,94,8,'#e39149')
 r(132,76,92,2,butter);r(137,84,4,12,ochre);r(215,84,4,12,ochre)
 box(158,85,41,10,bark);r(161,88,35,1,ochre);r(169,91,19,1,ochre)
 for(let i=0;i<3;i++){box(138+i,72-i*3,18,4,[sea,'#c24d3e',blue][i]);r(140+i,73-i*3,11,1,white)}
 box(164,62,23,14,'#5c7792');r(174,68,4,3,white);box(162,75,27,3,sea)
 function desk(x,y,j){
  r(x+1,y+7,135,15,'#69354140')
  for(let u of [9,120])box(x+u,y+3,6,19,sea)
  box(x+2,y,129,17,cedar);box(x,y-3,133,12,'#f0a953');r(x+1,y-2,131,2,'#ffda8a');r(x+3,y+9,127,2,bark)
  for(let i=0;i<4;i++){
   let u=x+16+i*33
   if(rand(5)){box(u-9,y-4,17,10,'#fff3bf',bark);r(u-1,y-3,1,9,'#ecad6c');for(let h=0;h<3;h++)r(u+1,y-2+h*2,5,1,'#a99580')}
   else{box(u-5,y-6,10,12,sea);r(u-4,y-5,7,4,blue)}
   if(rand(3)===0){box(u+9,y-10,4,13,pink);r(u+10,y-10,2,2,ink)}
   if(i!==2||j!==3){
    const k=(j*3+i*7+rand(3))%6
    c.save();c.translate(u,y+25);c.scale(.85,.85);window.paintHero(c,0,0,k,'up',0);c.restore()
   }
   box(u-9,y+16,19,10,'#8a523e');r(u-8,y+17,17,2,'#eca653');r(u-8,y+20,17,1,cedar)
  }
 }
 for(let j=0;j<3;j++){desk(13,128+47*j,j*2);desk(222,128+47*j,j*2+1)}
 box(299,170,22,16,butter);r(301,172,18,11,white);r(309,171,1,13,ochre)
 for(let i=0;i<3;i++){r(302,174+3*i,6,1,bark);r(312,174+3*i,5,1,cedar)}
 box(74,170,19,13,'#87c3c0');r(76,172,15,7,sea);r(81,179,5,3,butter)
 oval(84,170,7,4,white);r(79,168,9,2,ochre)
 // 门口读卡机和银杏地贴。
 for(let x of [151,214]){r(x,104,2,125,'#fff0ac');r(x,104,1,125,'#a65634')}
 box(158,194,52,44,'#527876',bark);box(160,196,48,40,'#3f736d','#e7c17a')
 for(let k=0;k<2;k++)for(let i=0;i<8;i++)r(174+i,202+k*10-i*.65,3,2,'#fad87d')
 for(let k=0;k<2;k++)for(let i=0;i<8;i++)r(182+i,197+k*10+i*.65,3,2,'#fad87d')
 for(let k=0;k<2;k++){let x=147+62*k;box(x,161,11,15,sea);r(x+1,162,2,12,blue);box(x-3,140,17,25,'#6c8389');r(x-2,141,15,2,'#adcbbb');box(x-1,144,13,14,night)}
}
const poems=[['银杏','落进','借来的','书里'],['秋风','吹皱','操场的','影子'],['下课铃','摇醒','窗边的','猫'],['晚霞','染红','回寝的','路']]
const challenges=['食堂定价','抛物线投篮','秋日拼诗','课堂回声','读图寻路','飞鸟抓拍']
const controls=[
 [['降价','food'],['涨价','food'],['开摊','star']],
 [['降角','book'],['抬角','book'],['投球','run']],
 [['左选','leaf'],['右选','leaf'],['落笔','book']],
 [['左排','group'],['中排','group'],['右排','group']],
 [['左转','walk'],['右转','walk'],['前进','map']],
 [['左移','leaf'],['右移','leaf'],['快门','phone']]
]
const hints=['调到想买的人数与供应的份数相等，再开摊。','调节仰角，让白色轨迹落入筐中。','左右选词，按样句顺序把四张词条写下来。','看清举手顺序，再依次点名。','按朝向转弯，一次前进一格，走到红旗。','左右移取景框，鸟入框时按快门。']
const dirs=[[0,-1],[1,0],[0,1],[-1,0]]
const ponds=[[0,1],[1,1],[1,2],[2,1],[2,2],[4,0],[4,2],[5,2],[6,2]]
const goalX=deg=>70+R(208*Math.sin(deg*Math.PI/90))
export function classScene(api){
 const {s,lesson:l}=api,major=s.major,late=Math.floor(s.time)>l.start
 let at=0,step='gate',round=0,score=0,t0=0,info='',infoUntil=0,base=null,flight=-1,xc=0,flash=-1
 let n,x,y,dir,seq,words,target
 const seed=(s.day-1)*3+l.i*5
 const rounds=[2,2,1,2,1,2][major]
 const signal=(text,sec=1.3)=>{info=text;infoUntil=at+sec}
 function begin(){
  score=0;t0=at;flight=-1;info='';flash=-1
  const m=seed+round*3
  switch(major){
   case 0:target=2+(m+4)%7;n=target>=5?3:7;break
   case 1:target=goalX([25,40,35,20,30][m%5]);n=15;break
   case 2:target=poems[seed%4];words=[2,0,3,1].map(i=>target[(i+seed)%4]);n=0;break
   case 3:seq=Array.from({length:3+round},(_,i)=>(m+round+[1,0,2,0][i])%3);break
   case 4:x=3;y=3;dir=0;target=seed%2?[0,0]:[5,1];break
   case 5:xc=round?238:120;break
  }
 }
 function card(){
  if(step!=='gate'||s.signed[l.i])return
  if(late&&!s.charm){api.say('迟到了。用 3 片银杏叶换一张隐身符再来。');api.open('bag');return}
  if(late)s.charm--
  s.signed[l.i]=late?'隐身入场':'已签到';s.classes++;s.upstairs=s.queue=null
  api.advance(l.end-s.time,-8);api.sound()
  step='study';begin()
 }
 function complete(){
  if(step!=='study')return
  api.sound()
  if(++round<rounds){begin();signal('漂亮！再试一次',.85);return}
  step='won';t0=at;s.coins+=4;s.leaves++;api.changed()
 }
 function bird(){return R(184+107*Math.sin((at-t0)*(round?1.94:1.35)-.5))}
 function demoTime(){return (seq.length+1)*.74}
 function press(i){
  if(i===3){api.exit();return}
  if(step!=='study')return
  const d=i?1:-1
  if(major!==3)info=''
  if(major===0){
   if(i===2){if(n===target)complete();else signal(n<target?'买的人多了，试试涨价':'餐盘剩下了，试试降价')}
   else n=Math.min(9,Math.max(1,n+d))
  }
  if(major===1&&flight<0){
   if(i===2)flight=at
   else n=Math.min(45,Math.max(15,n+d*5))
  }
  if(major===2){
   if(i===2){
    if(words[n]!==target[score])return signal('再看看上一行的顺序')
    words.splice(n,1);if(++score===4)return complete();n=Math.min(n,words.length-1)
   }else n=(n+words.length+d)%words.length
  }
  if(major===3){
   if(at-t0<demoTime())return
   if(i!==seq[score]){t0=at;score=0;signal('仔细看，重新举手啦',.72)}
   else if(++score===seq.length)complete()
  }
  if(major===4){
   if(i===2){
    let u=x+dirs[dir][0],v=y+dirs[dir][1]
    if(u<0||u>6||v<0||v>3||ponds.some(([a,b])=>a===u&&b===v))return signal('前方不通，转个弯')
    x=u;y=v
    if(x===target[0]&&y===target[1])complete()
   }else dir=(4+dir+d)%4
  }
  if(major===5){
   if(i===2){if(Math.abs(bird()-xc)<=22){complete()}else{flash=at;signal('差一点，等鸟飞进取景框')}}
   else xc=Math.min(284,Math.max(84,xc+20*d))
  }
 }
 function exercise(c){
  const {r,box,oval,line,word,glint,black}=pens(c)
  r(0,0,368,240,'#2a222752')
  black(13,6,342,177)
  word(29,26,challenges[major],14,butter,'left')
  word(336,26,(late?'隐身入场':'已签到')+'   '+Math.min(round+1,rounds)+' / '+rounds,11,mint,'right')
  r(28,39,312,1,'#649789')
  if(step==='won'){
   for(let i=0;i<36;i++)glint(33+i*271%295,52+((i*7+R((at-t0)*13))%106),[pink,blue,mint,butter][i%4])
   word(184,75,'课 堂 完 成',20,white)
   window.paintIcon(c,'star',98,96)
   word(153,106,'校园币 +4',12,butter)
   window.paintIcon(c,'leaf',200,96)
   word(254,106,'银杏叶 +1',12,mint)
   word(184,149,'下课啦，下一站去哪儿？',12)
   return
  }
  if(major===0){
   let want=12+target-n,have=12+n-target
   word(184,55,(round?'冰糖葫芦':'红豆小圆子')+'   每份 '+n+' 元',13)
   for(let i=0;i<2;i++){
    let y=73+i*33,k=i?pink:blue,m=i?have:want
    word(61,y+9,i?'供餐':'需求',12,k)
    for(let j=0;j<20;j++){box(90+j*10,y,9,19,j<m?k:board,'#497b72');if(j<m)r(92+j*10,y+1,5,2,white)}
    word(311,y+9,m+' 份',11,k)
   }
   word(184,139,want===have?'刚好卖完！可以开摊了':want>have?'还缺 '+(want-have)+' 份':'还剩 '+(have-want)+' 份',11,want===have?butter:mint)
  }else if(major===1){
   word(184,54,'仰角 '+n+'°   ·   你的投篮点',12)
   for(let u=53;u<310;u+=20)for(let v=68;v<140;v+=17)r(u,v,2,2,'#63998c')
   r(47,137,274,2,mint);r(47,65,1,74,mint)
   const end=goalX(n),phase=flight<0?0:Math.min(1,(at-flight)/.85),peak=104*Math.sin(n*Math.PI/180)**2
   const coord=q=>[70+(end-70)*q,130-4*peak*q*(1-q)]
   for(let j=0;j<32;j++)r(...coord(j/32),2,2,white)
   for(let i=0;i<5;i++)r(target-11+i,130+i,22-2*i,2,pink)
   r(target-12,127,24,3,butter);r(target-8,131,1,4,white)
   oval(...coord(phase),5,5,night);oval(...coord(phase),4,4,butter);r(coord(phase)[0]-2,coord(phase)[1]-2,3,2,white)
  }else if(major===2){
   word(184,59,target.join(' · '),14,white)
   for(let i=0;i<4;i++){
    const x=82+68*i
    r(x-30,101,59,1,i===score?butter:mint)
    if(i<score)word(x,88,target[i],13,butter)
   }
   for(let i=0;i<words.length;i++){
    const x=184+(i-(words.length-1)/2)*68
    box(x-30,113,60,28,n===i?butter:board,n===i?white:'#69a58e')
    word(x,127,words[i],13,n===i?night:white)
   }
  }else if(major===3){
   const elapsed=at-t0,idx=Math.floor(elapsed/.74)-1,watching=elapsed<demoTime()
   word(184,55,watching?'先看同学举手':'轮到你点名了！',13,watching?white:butter)
   for(let i=0;i<3;i++){
    const x=108+i*76,lit=watching&&i===seq[idx]&&elapsed%.74<.61
    if(lit){oval(x,93,27,24,'#729770');glint(x-22,79,butter);glint(x+16,73,white)}
    window.paintHero(c,x,111-lit*6,[2,0,1][i])
    if(lit){r(x+9,78,4,19,white);oval(x+11,77,3,4,'#f9cb97')}
    box(x-31,104,62,18,lit?butter:cedar);r(x-29,105,58,2,lit?white:ochre)
    word(x,113,(i+1)+'  '+'左中右'[i],10,lit?ink:white)
   }
   for(let j=0;j<seq.length;j++)oval(184+(j-(seq.length-1)*.5)*20,137,5,5,j<score?butter:watching&&j===idx?white:'#558779')
  }else if(major===4){
   for(let j=0;j<4;j++)for(let i=0;i<7;i++){
    let u=54+i*29,v=59+j*25,water=ponds.some(([a,b])=>a===i&&b===j)
    box(u-14,v-12,29,25,water?'#42879e':'#b8cd86',night)
    if(water){r(u-8,v,10,1,blue);r(u,v+4,8,1,white)}
    else{r(u-13,v-10,26,2,'#dfdfa7');r(u+5,v+5,4,2,'#9cb36a')}
    if(target[0]===i&&target[1]===j){r(u-5,v-8,2,17,ink);r(u-3,v-8,10,7,'#ce4745');r(u-3,v-8,10,2,pink)}
    if(x===i&&y===j){
     let [dx,dy]=dirs[dir]
     oval(u,v,9,9,night)
     for(let h=-4;h<=4;h++)line(u-4*dx+h*dy,v-4*dy-h*dx,u+6*dx,v+6*dy,butter,1)
    }
   }
   word(292,66,'上 北',11,mint);word(292,94,'面朝'+'北东南西'[dir],14,white)
   word(292,121,'绕过水池',11,blue)
  }else{
   r(39,49,290,96,'#85d9e7');r(39,94,290,51,'#bbebdc')
   for(let j=0;j<5;j++){let x=57+j*51,y=56+j%3*6;r(x,y,33,4,white);r(x+8,y-3,18,3,white)}
   for(let i=-2;i<3;i++){
    let h=26-Math.abs(i)*5,u=184+i*44
    box(u-22,145-h,45,h,'#ffc88a');r(u-21,146-h,43,3,sea)
    for(let j=0;j<5;j++)r(u-18+j*8,151-h,5,h-8,'#6b899a')
   }
   for(let j=0;j<11;j++){
    let u=53+j*26,v=125+R(Math.cos(j*2)*6);r(u-1,v,3,144-v,bark)
    oval(u,v-6,14,12,j%3?ochre:'#b8b451');oval(u-2,v-11,10,8,j%3?butter:'#dede84')
   }
   const x=bird(),v=88+Math.sin(at*3)*6
   for(let d of [-1,1])line(x,v,x+9*d,v+R(Math.sin(at*11)*6),ink,3)
   oval(x,v,4,3,ink);r(x+3,v-1,1,1,white)
   for(let i of [-1,1])for(let j of [-1,1]){r(xc+23*i,88+19*j,2,-9*j,ink);r(xc+23*i,88+19*j,-9*i,2,ink)}
   if(flash>=0&&at-flash<.13)r(39,49,290,96,white)
  }
  const ready=info&&at<infoUntil
  word(184,162,ready?info:hints[major],11,ready?butter:chalk)
 }
 function render(c,t,p){
  at=t
  if(!base&&typeof document!=='undefined'){
   base=document.createElement('canvas');base.width=368;base.height=240
   room(base.getContext('2d'),l,s,api.weather)
  }
  if(base)c.drawImage(base,0,0);else room(c,l,s,api.weather)
  const {r,word,glint,box}=pens(c)
  if(step==='study'&&flight>=0&&at-flight>=.85){
   flight=-1
   if(Math.abs(goalX(n)-target)<=11)complete()
   else signal(goalX(n)<target?'差了一点，再抬高些':'越过篮筐了，稍微压低')
  }
  for(let j=0;j<13;j++){
   let x=(j%2?13:309)+R((j*41+t*5)%44),y=18+R((j*43+t*(api.weather==='雨'?33:9))%40)
   if(api.weather==='雨')r(x,y,1,4,white)
   else{r(x,y,3,2,butter);r(x+1,y+1,2,1,ochre)}
  }
  if(step==='gate'){
   const lit=Math.sin(t*5)>0,k=late?pink:mint
   for(let u of [146,208]){r(u,146,12,9,k);r(u+2,149,8,2,ink);r(u+3,151,4,1,white);glint(u+3,142+R(Math.sin(t*4)*2),lit?white:butter)}
   for(let j=0;j<48;j++)r(160+j,160+Math.sin(j/47*Math.PI)*5,1,3,Math.floor(j/4)%2===0?'#c6483d':white)
   box(148,111,72,20,late?'#803c44':night,butter);word(184,121,late?'隐身符 ×'+s.charm:'刷卡签到',11,white)
   window.paintHero(c,p.x,p.y,s.style,p.dir,p.frame)
  }else{
   window.paintHero(c,184,225,s.style,'up',0)
   exercise(c)
  }
 }
 return {
  title:l.name+' · '+clock(l.start),spawn:[184,222],
  solid:(x,y)=>x<11||x>357||y>234||y<172||((x<157||x>211)&&((y>174&&y<201)||y>213))||((x<164&&x>136||x>205&&x<230)&&y<178),
  locked:()=>step!=='gate',
  spots:()=>step==='gate'?[
   {id:'card',x:184,y:174,range:17,label:late?s.charm?'用隐身符':'兑换隐身符':'刷卡签到',box:[137,108,94,79],run:card,hideDot:true},
   {id:'tea',x:84,y:207,range:14,label:'同桌的热茶',box:[70,163,27,22],run:()=>{
     if(s.teaDay===s.day)return api.say('今天的茶已经喝完了，同桌把杯子收好了。')
     s.teaDay=s.day;api.advance(0,5);api.sound();api.say('同桌给你倒了半杯桂花茶，体力 +5。')
   }},
   {id:'handout',x:310,y:207,range:14,label:'翻翻预习笔记',box:[292,164,35,25],run:()=>api.say('今天练「'+challenges[major]+'」。'+hints[major])}
  ]:[],
  tools(){
   if(step==='gate')return []
   let tool=step==='won'?[{label:'课表',key:'1',icon:'book',run:()=>api.open('schedule')}]:controls[major].map(([label,icon],i)=>({key:String(i+1),label,icon,run:()=>press(i),disabled:major===1&&flight>=0||major===3&&at-t0<demoTime()}))
   tool.push({label:'下课',key:'4',icon:'walk',run:()=>press(3)})
   return tool
  },
  help:()=>step==='gate'?late?'已迟到，靠近读卡器使用一张隐身符。':'往上走到读卡器旁签到，或直接点读卡器。':step==='won'?'已拿到奖励。按 4 下课，回校园继续探索。':'用下方 1、2、3 操作，完成得 4 校园币和 1 片叶。按 4 可提前下课。',
  render
 }
}
