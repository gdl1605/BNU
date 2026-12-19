// Include inside Seat. The camera, cards and tabletop clues share one world.
static S const tools[]={"调借展簿","查看底片","分析视线","打开家书"};
static S const extra[6][4]={
 {"展品编号 17。年代栏分作两列。左列填的是故事年份，右列空着。","相纸上的铜钉在底片上也有。它们跟顶圈一样清楚，和照片一起曝光。","顶圈是椭圆，两侧向内收。遮掉题字也能认出这座百年纪念碑。","请柬正面画着铜铎。内页写着，二〇〇二年，母校百年。"},
 {"冲印簿按底片号归档。钟座在中间，前一格有铜钉，后一格是十二张脸。","底片边缘的细划痕穿过两个接缝。顺着号码递增的方向读。","三格的齿孔等距，通透划痕能连成一条直线。试着把最小号放左边。","“我把钟圈了起来。旁边那格就是我们班，可照片上的人全比我们年轻。”"},
 {"碑曾立在亭中。教七东侧的新址见二〇〇五年复建记录。","先看楼窗。照片里碑额中点正好压在两扇窗之间，碑的长边几乎水平。","教七在碑西边。取景器应在碑东边，视线穿过碑正中。","“新碑立好那年冬天，十二个小同学来问我，旧照片里的人该怎么坐。”"},
 {"整理人只签了右页。左页有三处校改，认真核对哪一种也出现在右页。","两页都有一道折痕。把折痕放平，能看见内侧还藏着一小钩。","比较两道弧共用的圆心。它们朝同一个方向弯，张口向右。","“秋禾教我画过这个记号。一个月亮，里面还抱着一个小月亮。”"},
 {"十二张听课证，一张讲台借用单。第十三个位置在黑板和第一排之间。","你手中的合影是复拍时另排的一行。相机能看见讲台椅背，能看见其他人的脸。","黑板在北，第一排在南。坐下后视线要由讲台投向座位。","“她坐下来，冲着我们笑。从前这把椅子都是背对着黑板的。”"},
 {"目录附注写着，抄录时保留了第一行人名，略去了前面的栏头。","压在装订线下的字是一枚审阅章。方老师的签名压在印泥上。","侧光下有两行压痕。编写一栏写的是章节名，审阅一栏才是方敬山。","“别把整本书都算给她。秋禾只写了一节。那一节，我记了一辈子。”"}
};
static void bad(S msg){
 why=msg;updated=now;
}
static void right(){go(Deduction);}
static void tile(int x,int y,int w,int h){
 rect(x+4,y+7,w,h,deep,130);rect(x,y,w,h,paper);
 rect(x+15,y+15,w-30,1,0xc8b99a);
 rect(x+15,y+h-16,w-30,1,0xc8b99a);
}
static void mark(int x,int y,int i){
 if(i==1){
  for(int r=19;r>=11;r-=8){
   for(int j=-r;j<=r;j++){
    int k=int(sqrtf(float(r*r-j*j)));
    rect(x+5-k,y+j,3,2,wax);
   }
  }
 }else if(i==0){ring(x,y,14,wax);ring(x,y,13,wax);}
 else for(int j=-13;j<=13;j++){rect(x+j,y+j,3,2,wax);rect(x+j,y-j,3,2,wax);}
}
static void question(S q,S lead){
 gradient(0,435,W,285,deep,0,253);rect(0,527,W,193,deep,176);
 text(69,570,q,2,light);
 text(69,675,why[0]?why:lead,0,why[0]?amber:dim);
}
static bool option(int i,S name){
 return label(68+i*386,592,371,name,49+i);
}
static void deskPage(int id,int x,int y,int w=550,int h=344);
static void first(){
 scene({-55.9f,1.83f,-11.6f},{-45.6f,7.7f,-11.6f},.46f,.98f);
 deskPage(2,62,139,384,240);
 rect(62,379,384,41,deep,212);text(78,406,"点开相纸，放大铜钉和题字",0,light);
 question("信封上写着 1955。含这座纪念碑的底片，最早能在哪一年拍到？","先看轮廓，再读纪念碑上的年数。");
 if(option(0,"1    1902 年"))bad("这是建校年份。看看纪念碑为哪一年的校庆而立。");
 if(option(1,"2    1955 年"))bad("信封上的年份还要和现场比对。那年建校满一百年了吗？");
 if(option(2,"3    2002 年"))right();
}
static void strip(){
 scene({-84.7f,2.7f,-267.5f},{-85,3.55f,-270},.365f,.86f);
 // The emulsion numbers travel with their subjects, even before sorting.
 rect(799,125,405,332,deep,226);
 if(pinnedItem<0)deskPage(5,48,119,361,226);
 text(827,168,"冲印袋    /    B · 06",1,amber);
 text(827,210,"同卷未剪    ·    三张索引",0,light);
 int ids[]={18,19,17}; S names[]={"重建校钟","班级合影","百年木铎"};
 for(int i=0;i<3;i++){
  int y=245+i*62;
  text(830,y+22,number(ids[i]),2,amber);text(906,y+22,names[i],1,cream);
  int position=-1;
  for(int j=0;j<nFilm;j++)if(film[j]==i)position=j;
  text(1164,y+22,position<0?"·":number(position+1),1,sea,2);
  for(int j=0;j<15;j++)rect(826+j*24,y+35,10,4,cream,117);
 }
 question("请按齿孔旁的编号，从左到右接回三格底片。","依次选取三格。点已选中的一格可以退回那一步。");
 for(int i=0;i<3;i++){
  S choices[]={"1    校钟","2    合影","3    木铎"};int pos=-1;
  for(int j=0;j<nFilm;j++)if(film[j]==i)pos=j;
  if(label(68+386*i,592,371,choices[i],'1'+i,pos>=0)){
   if(pos>=0)nFilm=pos;
   else if(nFilm<3)film[nFilm++]=i;
   why="";
   if(nFilm==3){
    if(film[0]==2&&film[1]==0&&film[2]==1)right();
    else {bad("这三格接不上。沿着卷边，从十七开始重新排。");nFilm=0;}
   }
  }
 }
}
static float offsetZ(){return fromTurn+(3.45f*(1-variant)-fromTurn)*smooth(turnTime,250);}
static void angle(){
 // All three alternatives are real camera positions on the same side of the monument.
 float dz=offsetZ();
 scene({-64.65f,1.77f,-254+dz},{-71,1.74f,-254},.374f,.80f);
 if(!sel){
  if(pinnedItem<0){
   rect(54,104,330,242,deep,216);
   deskPage(8,62,112,314,196);
   text(73,333,"右缘放大样    ·    点开细看",0,cream);
  }
  for(int j=0;j<4;j++){
   int x=(j%2?788:492),y=(j/2?480:230);
   rect(x-(j%2?21:0),y,22,2,cream);rect(x,y-(j/2?21:0),2,22,cream);
  }
  question("挪动机位，找到正对碑额拍摄的方位。","对照底片右缘，观察碑的侧面和楼窗。");
  if(option(0,"1    往左移")||take(keyhit(37))) {fromTurn=dz;turnTime=now;variant=high(0,variant-1);why=variant==0&&dz>3.4f?"已到最左端。往右看，碑和楼窗会逐渐对齐。":"";}
  if(option(2,"3    往右移")||take(keyhit(39))) {fromTurn=dz;turnTime=now;variant=low(2,variant+1);why=variant==2&&dz< -3.4f?"已到最右端。试着往左移。":"";}
  if(option(1,"2    按下快门")||take(keyhit(13))){
   if(variant==1&&fabsf(dz)<.45f){sel=1;why="";}
   else if(variant==1)bad("镜头还在移动。等碑额横平，再按一次。");
   else bad("还能看见碑的侧面。把镜头移到碑的正东边再试。");
  }
 }else{
  tile(797,149,409,252);text(829,204,"复建记录    /    教七东侧",1,wax);
  text(829,258,"2005 年    ·    迁址复建",2,ink);
  rect(833,289,333,1,0xbaa782);text(829,345,"冲印店章    2005.12",2,ink);
  question("底片右缘已经有这座复建的碑。结合洗印日期，取景是哪一年？","想一想最早什么时候能拍，最晚什么时候已经拍完。");
  if(option(0,"1    1955 年")||option(2,"3    2026 年"))bad("照片摄于复建之后，冲洗之前。");
  if(option(1,"2    2005 年"))right();
 }
}
static void manuscript(){
 contextShot(3);rect(0,0,W,H,deep,105);
 deskPage(12,72,129);deskPage(13,647,129);
 for(int i=0;i<3;i++)if(hit(104,229+i*71,490,58)){
  if(i==1)right();else bad("再看一眼右页。大弧里面还有一道小弧。");
 }
 question("哪一行批注和署名记录用着同一个改笔记号？","可以点击手稿上的行，也可以选择行号。");
 if(option(0,"1    第一行")||option(2,"3    第三行"))bad("一个是整圈，一个是交叉。右边那个记号有几道弧？");
 if(option(1,"2    第二行"))right();
}
static void room(){
 // The exhibition model opens into an imagined lesson, at a child's eye level.
 if(sel==1){
  float t=smooth(roomTime,1250);
  scene({497.6f+.12f*t,1.56f,-192.62f-.69f*t},{500.55f,1.31f,-198.25f},.45f,1.f);
  question("秋禾站在讲台上画了一弯月亮。第一排有个孩子说，他没看见。","走到他的座位坐下。先看看他课桌上画的是什么。");
  if(label(68,592,371,"1    俯身看画纸",'1')){sel=3;roomTime=now;why="";}
  if(label(454,592,371,"2    坐到第一排",'2')||take(keyhit(13))){sel=2;roomTime=turnTime=now;why="";}
 }else if(sel==3){
  scene({498.42f,1.26f,-197.17f},{498.629f,.89f,-197.86f},.44f,1.f);
  question("山和屋顶都画好了。月亮只描了半边，他怎么停笔了？","坐到他的位置，抬头看黑板。");
  if(label(68,592,371,"1    回到教室后排",'1')){sel=1;roomTime=now;why="";}
  if(label(454,592,371,"2    抬头看黑板",'2')||take(keyhit(13))){sel=2;roomTime=turnTime=now;why="";}
 }else{
  float t=slideFrom+(seatPos-slideFrom)*smooth(turnTime,610);
  scene({498.55f+1.07f*t,1.18f,-197.35f},{500.55f,1.72f,-200},.43f,1.f);
  question("坐在哪儿，能看清秋禾画的整弯月亮？","左右换座，留意黑板上窗格的倒影。看清后，点中月亮或按 2。");
  int next=-1;
  if(label(68,592,371,"1    左边的座位",'1',!seatPos)||take(keyhit(37)))next=0;
  if(label(840,592,371,"3    右边的座位",'3',seatPos)||take(keyhit(39)))next=1;
  if(next>=0){slideFrom=t;seatPos=next;turnTime=updated=now;why="";}
  if(option(1,"2    我看见了")||take(keyhit(13))||hit(585,190,178,193)){
   if(t>.76f&&seatPos)right();
   else bad("黑板上还是一片白。旁边有个空座，挪过去试试。");
  }
 }
 if(page==Bench&&now-roomTime<300)rect(0,0,W,526,deep,int(196*(1-smooth(roomTime,290))));
}
static void stage(){
 if(sel){room();return;}
 float t=smooth(turnTime,240);
 R::turnSeat(fromTurn+(turn-fromTurn)*t);
 scene({-166.5f,5.48f,-237.92f},{-166.5f,.05f,-242.36f},.485f,.64f);
 rect(48,110,287,99,deep,213);text(69,147,"场记    /    第十三把",0,amber);
 text(69,181,"“要能看见十二张脸。”",1,light);
 S facing[]={"朝向听课席","朝向右侧","朝向黑板","朝向左侧"};
 rect(1025,117,184,46,deep,201);text(1117,148,facing[turn&3],1,cream,1);
 question("转动讲台上的空椅，复原最后一课。","这是按 1955 年座图搭的课堂。复拍合影时，大家另排成一行。");
 int step=0;
 if(option(0,"1    向左转")||take(keyhit(37)))step=1;
 if(option(2,"3    向右转")||take(keyhit(39)))step=-1;
 if(step){fromTurn=fromTurn+(turn-fromTurn)*t;turn+=step;turnTime=updated=now;why="";}
 if(option(1,"2    就这样放")||take(keyhit(13))){
  if(!(turn&3)){R::turnSeat(0);sel=1;roomTime=updated=now;hint=false;why="";}
  else bad((turn&3)==2?"椅子和听课席朝向相同。坐下只看得到黑板。":"这个方向只能看到一侧。再转一转。");
 }
}
static void signatures(){
 contextShot(5);rect(0,0,W,H,deep,110);
 deskPage(20,68,119);deskPage(21,648,119);
 question("给这节课填写展签。两个人的名字应该放在哪里？","先分清封面上的栏头，再看附页上说的是一节课还是整本教案。");
 S opts[]={"1    方敬山编写，赵秋禾审阅","2    赵秋禾编写，方敬山审阅","3    赵秋禾独写整本教案"};
 for(int i=0;i<3;i++)if(option(i,opts[i])){
  if(i==1)right();
  else bad(i?"试讲登记表只说了《谁坐前排》这一节。":"把封面摊开再读。方老师的名字前面有两个字。");
 }
}
static void work(){
 int s=p.station;
 switch(s){case 0:first();break;case 1:strip();break;case 2:angle();break;
  case 3:manuscript();break;case 4:stage();break;case 5:signatures();break;}
 if(page!=Bench)return;
 gradient(0,0,W,105,deep,205,0);
 text(61,51,number(s+1,2),1,amber);text(105,51,s==4&&sel?"最后一课    /    课堂复原":jobs[s],1,light,0,2);
 if(label(794,26,186,tools[p.role],'D')){
  if(hint&&!(p.choice&(1<<s)))hint=false;
  else {hint=true;p.choice&=~(1<<s);p.used|=1<<s;persist();}
 }
 if(label(993,26,116,"提示  H",'H')){
  hint=!(hint&&(p.choice&(1<<s)));p.choice|=1<<s;why="";
 }
 if(label(1122,26,101,"证据夹",9)){pauseFor(Journal);return;}
 if(hint){
  bool assist=p.choice&(1<<s);
  rect(439,82,772,144,deep,250);rect(439,82,3,144,amber);
  text(467,120,assist?"小砚的提示":specialty[p.role],0,amber);
  para(467,159,712,assist?(s==4&&sel?"坐在第一排，挪到窗光刚好从月亮上移开的位置。":hints[s]):extra[s][p.role],1,cream,30);
  text(1186,119,"×",1,dim,2);
  if(hit(1127,83,84,66))hint=false;
  if(!assist&&hint){
   // The same evidence can be tested differently by each specialist.
   if(s==2&&(p.role==1||p.role==2)){
    int x=640+int(offsetZ()*31);
    rect(x,249,1,255,amber,210);
    rect(640-86,363,173,1,amber,215);
    ring(640,363,10,amber,189);
   }else if(s==3){
    edge(500,281,80,81,wax);edge(1033,249,84,82,wax);
   }else if(s==4&&!sel&&p.role==2){
    float angle=R::seatTurns*1.570796327f;
    for(int i=2;i<18;i++)diamond(640+int(sinf(angle)*i*7),309+int(cosf(angle)*i*6),2,amber);
   }
  }
 }
}
