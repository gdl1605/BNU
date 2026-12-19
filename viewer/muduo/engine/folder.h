// The same physical exhibits feed the desk, the pocket and the magnifier.
// Four slots per stop. Slot 4 is the player's own, role-dependent evidence.
constexpr int pw=550,ph=344;
static S const names[]={
 "19 · 合影正面","相纸背面","17 · 木铎","身份摘记",
 "18 · 老校钟","整卷接触样","校钟沿革","身份摘记",
 "19 · 右缘放大","冲印袋","复拍场记","身份摘记",
 "教案原稿","整理记录","点名册","身份摘记",
 "试讲座图","椅背夹条","教室复原照","身份摘记",
 "展平的封面","试讲登记","课堂手记","身份摘记"
};
static S nameOf(int id){return id%4==3&&p.role==3?"奶奶的信":names[id];}
static S const examineThis[]={
 "放大前排中央。十二张脸朝着哪儿？空位的椅背朝着谁？",
 "寄件人写了一个年份。它指的是拍照那天，还是照片里演的事？",
 "对着铎身看两边的收口和铜钉。题字里的“一百年”从哪一年算起？","",
 "注意表盘上的字。原钟和眼前的钟共用一个名字。","三个画面分属哪一格？找找卷边的编号和横贯两道格缝的划痕。","两次落成各对应哪一年？找找离这格底片最近的那座钟。","",
 "右上角露出两扇窗。把这张小样带回现场，挪动脚步，直到碑额横平。","店章压在封口上。最后一格曝光时，这只袋子还没有盖章。","留空一把椅子，和少来一个人，是一回事吗？","",
 "三句话旁分别留了三种记号。留一页在左手，再打开同站的另一页。","红笔落在句末。数一数，短弧套在哪儿？","点名册只登记听课的人。再看看借用讲台的人有没有单列。","",
 "图纸折去了椅背，十二人分坐两排。讲台上的人能看见谁？","合影与上课的座次不同。代入坐在讲台上的人的视角。","窗、黑板和第一排的位置按课堂手记复原。两个人挨着坐，看见的也会一样吗？","",
 "盯住折缝左侧的栏头。目录抄走了姓名，还漏了哪两个字？","读到“自编”时往前看。它指哪一节课？","这是秋禾在课后留下的记录。她为什么要坐到孩子的位置上？",""
};
static bool available(int id){
 if(id<0||id>=24||id/4>p.station)return false;
 int i=id/4;bool seen=p.seen&(1<<i),done=p.done&(1<<i);
 if(id%4==3)return p.used&(1<<i);
 if(id==0)return true;
 if(id==1)return p.station>0||p.page>Arrive||(p.page==Arrive&&p.beat>=1);
 if(id==8)return p.done&2;
 if(id==10||id==22)return done;
 if(id==18)return done||(p.station==4&&p.page==Bench&&sel);
 if(id==6)return seen;
 if(id==14||id==16||id==20)return p.page>Arrive||p.beat||i<p.station;
 return seen;
}
static int defaultItem(int i){
 int order[]={2,5,8,12,16,20};
 if(available(order[i]))return order[i];
 for(int k=i*4+2;k>=0;k--)if(available(k))return k;
 return 0;
}
static void snapshot(int pic,int x,int y,int w,int h,int magnify=1,int cx=275,int cy=172){
 int sw=pic<0?1536:640,sh=pic<0?1024:360;
 const B* a=raw+(pic<0?print19:contactSheet+640*360*pic);
 int ww=sw/magnify,hh=sh/magnify;
 int sx=bound(cx*sw/pw-ww/2,0,sw-ww),sy=bound(cy*sh/ph-hh/2,0,sh-hh);
 for(int j=0;j<h;j++){
  const B* row=a+sw*(sy+j*hh/h);
  for(int i=0;i<w;i++){
   int b=12+row[sx+i*ww/w]*231/256;
   px[(y+j)*W+x+i]=0xff000000u|((b+6)<<16)|(b<<8)|(b*239>>8);
  }
 }
}
static void crease(int x){
 gradient(x-8,0,8,ph,0x64482a,0,39,false);
 gradient(x,0,6,ph,0xfffcf4,115,0,false);
}
static void linePaper(int y,int step){
 for(;y<ph-19;y+=step)rect(25,y,500,1,0x9e7870,101);
 rect(54,18,1,ph-36,0xac6651,94);
}
static void postal(int x,int y,S word){
 edge(x,y,112,42,wax);edge(x+4,y+4,104,34,wax);
 text(x+56,y+28,word,1,wax,1,1);
}
static void lecture(int id){
 text(34,53,id==12?"《谁坐前排》    教案":"教学法研习班    整理记录",2,ink,0,1);
 rect(32,73,486,2,0x946450,140);
 if(id==12){
  S a[]={"让最矮的孩子坐前排。","要是他还说看不见呢？","板书示例改到下节。"};
  for(int i=0;i<3;i++){
   int y=131+71*i;
   rect(33,y+15,481,1,0xc7ad98);text(42,y,number(i+1,2),0,wax);
   text(99,y,a[i],i==1?8:7,i==1?0x20354a:ink);
   mark(470,y-8,i);
  }
  text(491,322,"试讲本  /  07",6,ink,2);
 }else{
  for(int y=146;y<=258;y+=56)rect(42,y,464,1,0xc7ad98);
  text(67,134,"请坐到孩子的位置，",7,ink);
  text(67,190,"看看他眼里的黑板。",7,ink);
  mark(428,161,1);text(292,295,"整理人",0,wax);
  text(386,298,"赵秋禾",8,0x28394d);
 }
 crease(266);
}
static void autograph(int id){
 bool cover=id==20;
 text(39,56,cover?"研习班教案    /    末册":"末次试讲    /    登记表",2,ink);
 edge(36,89,477,156,0x826d55);rect(36,166,477,1,0x826d55);
 if(cover){
  rect(157,89,1,156,0x826d55);
  text(62,138,"审  阅",2,wax);text(202,139,"方敬山",8,ink,0,3);
  text(70,215,"附",2,ink);text(201,215,"逐课试讲安排一份",7,ink);
  text(42,302,"原目录    方敬山 著",0,ink);crease(147);
 }else{
  text(54,137,"《谁坐前排》一节",7,ink);text(304,137,"赵秋禾自编",7,wax);
  text(70,216,"同日    赵秋禾上台试讲",7,ink);
  text(44,298,"随附    课堂手记一纸",0,ink);postal(398,272,"教 务");
 }
}
// Fictitious names on the reverse must agree with the attendance book.
static S const roster[]={"江予明","高兰芝","谷鸣秋","李清和","方若冰","宁素远","唐启安","陈燕声","魏温书","林月琴","周静川","何井生"};
static void makePaper(int id){
 rect(0,0,pw,ph,paper);
 gradient(0,0,pw,ph,0xb99a64,7,47);gradient(0,0,20,ph,0x886536,37,0,false);
 if(id%4==3){
  linePaper(70,44);text(75,57,p.role==3?"展信好。":specialty[p.role],8,ink);
  para(74,113,446,extra[id/4][p.role],p.role==3?9:7,0x293e54,44);
  text(486,290,p.role==3?"奶奶":roles[p.role],9,ink,2);crease(267);return;
 }
 if(id==0||id==2||id==4||id==8||id==18){
  int pic=id==0?-1:id==2?0:id==4?1:id==8?2:3;
  if(pic<0)snapshot(-1,59,10,432,288);
  else snapshot(pic,17,12,516,290);
  S caption[]={"最后一课    ·    研习班","木铎金声一百年","海棠园旁","教七    东侧","复原展    ·    从后排看"};
  text(23,330,id==18?"展品":id==2?"17":id==4?"18":"19",0,wax);
  text(275,332,caption[pic+1],10,ink,1,2);
  if(id==0)text(526,334,"一九五五",9,ink,2);
  if(id==2)text(526,328,"建校  1902",6,ink,2);
  if(id==8)text(526,328,"右缘  /  放大样",6,ink,2);
 }else if(id==1){
  crease(189);text(39,55,"一九五五",8,ink,0,3);
  for(int i=0;i<12;i++)text(21+i%2*83,99+i/2*40+(i%3-1)*2,roster[i],10,0x273e48);
  text(211,101,"他们都说我们有十二个人。",9,ink,0,1);
  text(215,148,"可最后一课有十三个。",9,ink,0,1);
  text(237,208,"想找到她，从木铎开始。",9,ink,0,1);
  if(p.done&1)text(530,289,"再去找那座有两个生日的钟。",10,ink,2);
 }else if(id==5){
  text(37,51,"冲印索引    /    B · 06",2,ink);
  rect(0,85,550,165,0x27231e);
  for(int i=0;i<3;i++){
   int x=9+i*181;
   snapshot(i==2?-1:i,x,122,169,99);
   text(x+12,115,number(17+i),6,amber);
   for(int j=0;j<9;j++)for(int k=0;k<2;k++)rect(x+4+j*19,93+140*k,11,8,paper);
  }
  for(int i=0;i<550;i++)rect(i,181-i/28,1,1,0xfffbdc,166);
  text(34,304,"留意那道划痕，过去两条缝还连着。",10,ink);
 }else if(id==6){
  text(275,63,"老 校 钟",3,ink,1,3);rect(52,88,446,1,ink);
  text(60,152,"1906",3,wax);text(226,149,"原钟建成",2,ink);
  text(60,224,"2002",3,wax);text(226,221,"百年校庆重建",2,ink);
  rect(52,254,446,1,ink);text(489,307,"沿革摘记",7,ink,2);
 }else if(id==9){
  rect(0,0,550,ph,0xbb8754,98);crease(84);
  text(121,68,"底片袋   B · 06",3,ink);
  text(129,147,"黑白    三张    留底",7,ink);
  text(130,201,"19  右边裁掉一点。",9,ink);
  rect(0,252,550,2,0x926c49);postal(393,229,"2005.12");
  text(506,309,"洗印收讫",0,wax,2);
 }else if(id==10||id==17||id==22){
  linePaper(63,44);text(68,51,id==10?"复拍场记":id==17?"夹在椅背上的字条":"秋禾的课堂手记",8,ink);
  S script=id==10?"重拍一九五五年的最后一课。\n前排那把，请留空。\n座图见图书馆研习班资料。":
   id==17?"请坐在这把椅子上试一试。\n抬眼要能看见十二张脸。\n\n拍照时，大家再站到一排去。":
   "我画了月亮。孩子说，没看见。\n我坐到他那儿，窗光把半块黑板\n照白了。\n\n下回，先去他那儿看一眼。";
  para(70,97,458,script,id==22?9:7,0x23394c,44);crease(271);
 }else if(id==12||id==13)lecture(id);
 else if(id==14){
  text(275,52,"教学法研习班    /    听课点名册",2,ink,1);
  for(int i=0;i<12;i++){
   int x=35+i%4*120,y=85+i/4*66;
   edge(x,y,121,67,0x947d62);
   text(x+9,y+39,roster[i],10,ink);text(x+83,y+42,"到",9,wax);
  }
  text(496,322,"听课十二人    另附讲台借条",10,ink,2);
 }else if(id==16){
  for(int i=0;i<550;i+=16)rect(i,0,1,ph,0x6d8484,40);
  for(int i=0;i<ph;i+=16)rect(0,i,550,1,0x6d8484,40);
  rect(114,21,326,30,0x314842);text(275,43,"黑 板",0,paper,1);
  for(int i=0;i<12;i++){
   int x=54+(i%6)*74+(i%6>=3?24:0),y=164+i/6*70;
   edge(x,y,49,43,ink);rect(x-2,y+42,53,4,ink);
   text(x+24,y+28,number(i+1,2),0,ink,1);
  }
  edge(250,82,50,43,ink);rect(0,111,550,8,0xe5d6b6);mark(326,102,1);
  text(275,106,"13",0,ink,1);text(275,320,"试讲座次    /    粗线为椅背",10,ink,1);
 }else autograph(id);
}

// Paint in document coordinates, then crop independently in each pane.
struct Lens {int z,x,y;};
static constexpr Lens normal={1,pw/2,ph/2};
static Lens glass[2];
static int dragPane=-1,downX,downY;
static Lens dragStart;
static void exhibit(int id,int x,int y,int w,int h,Lens l=normal){
 static U layer[W*H];
 U* dst=px;bool saved=composite3D;
 px=layer;composite3D=false;makePaper(id);px=dst;composite3D=saved;
 int ww=pw/l.z,hh=ph/l.z;
 int sx=bound(l.x-ww/2,0,pw-ww),sy=bound(l.y-hh/2,0,ph-hh);
 rect(x+4,y+6,w,h,deep,130);
 for(int j=0;j<h;j++){
  const U* row=layer+(sy+j*hh/h)*W;
  for(int i=0;i<w;i++){
   int u=sx+i*ww/w;
   U value=row[u];
   // Fixed grain in the paper fibres. Keep the type and emulsion crisp.
   if(value>0xacab94u){
    U hash=U(u*3511+(sy+j*hh/h)*317)*2654435761u;
    value-=((hash^(hash>>13))&7u)*0x010101u;
   }
   px[(y+j)*W+x+i]=0xff000000u|value;
  }
 }
 // Read straight from the negative in the magnifier, with no thumbnail upscaling.
 if(l.z>1&&(id==0||id==2||id==4||id==8||id==18)){
  int pic=id==0?-1:id==2?0:id==4?1:id==8?2:3;
  snapshot(pic,x,y,w,h,l.z,(l.x-(id?17:59))*pw/(id?516:432),(l.y-(id?12:10))*ph/(id?290:288));
 }
}
static int focusID,compareID=-1,logPage;
static bool logOpen;
static void openFolder(){
 jpage=p.station;compareID=-1;focusID=defaultItem(jpage);logOpen=false;logPage=0;
 glass[0]=glass[1]=normal;dragPane=-1;
}
static void inspectCard(int id){
 if(!available(id))return;
 pauseFor(Journal);focusID=id;jpage=id/4;
}
static void choose(int id){focusID=id;glass[1]=normal;dragPane=-1;}
static int neighbor(int dir){
 int id=focusID;
 for(int k=0;k<24;k++){
  id=(id+24+dir)%24;
  if(available(id)&&id!=compareID)return id;
 }
 return focusID;
}
static void loupe(int i,int id,int x){
 Lens &l=glass[i];int y=219;
 text(x+1,198,i?"手中":"固定",0,sea);text(x+58,199,nameOf(id),1,cream);
 if(l.z>1)text(x+pw-3,197,"拖动查看    ·    点按复原",6,amber,2);
 else text(x+pw-3,197,i?"点按放大   Z":"点按放大   X",6,dim,2);
 if(hit(x,y,pw,ph,i?'Z':'X')){
  if(l.z>1){dragPane=i;downX=mx;downY=my;dragStart=l;
   if(!held[1]||keyhit(i?'Z':'X')){dragPane=-1;l=normal;}
  }else{
   l={2,hover(x,y,pw,ph)?mx-x:pw/2,hover(x,y,pw,ph)?my-y:ph/2};
  }
 }
 if(dragPane==i){
  int dx=mx-downX,dy=my-downY;
  if(!held[1]){
   if(diff(dx)+diff(dy)<5)l=normal;
   dragPane=-1;
  }else{
   l.x=bound(dragStart.x-dx/2,pw/4,pw*3/4);
   l.y=bound(dragStart.y-dy/2,ph/4,ph*3/4);
  }
 }
 exhibit(id,x,y,pw,ph,l);
 if(hover(x,y,pw,ph))edge(x-2,y-2,pw+4,ph+4,amber);
}
static S contrast(int a,int b){
 if(a>b){int t=a;a=b;b=t;}
 if(a==0&&b==8)return "合影洗成相片时，右边少印了一截。把右缘里的碑额和教七的两扇窗一起带回现场。";
 if(a==0&&b==1)return "相纸背面说有十三个人。再看正面，算上那把空椅子呢？";
 if(a==1&&b==14)return "照着相纸，一排一排读。点名册上都是来听课的人。写在名册外的人还可能做什么？";
 if(a==1&&b==2)return "一个写着 1955，一个写着建校一百年。它们说的是同一年吗？";
 if(a==4&&b==6)return "钟面刻着始建年份。沿革上还有一次重建，底片上的是哪一座？";
 if(a==8&&b==9)return "碑能告诉你最早哪一年可以拍，冲印袋能告诉你最迟哪一年已经拍完。";
 if(a==12&&b==13)return "把左右两页的红色改笔放大。哪一个也是大弧抱着小弧，开口朝右？";
 if(a==16&&b==17)return "用夹条上的视线去读座图，想一想讲台上的人该面向哪一排。";
 if(a==18&&b==22)return "灯没亮，木桌上却有窗格。坐在不同位置，黑板上看得见的也是同一块吗？";
 if(a==20&&b==21)return "一张管整册，一张只管这一课。把人名与各自的栏头连起来。";
 return "对照编号、笔迹和取景的方向。换一份材料，另一边会留在原位。";
}
static void transcript(){
 int s=jpage;
 Line lines[16];int n=0;
 auto add=[&](Page phase,const Line* a,int count){
  if(s<p.station||prior>phase){for(int i=0;i<count;i++)lines[n++]=a[i];}
  else if(prior==phase)for(int i=0;i<=p.beat&&i<count;i++)lines[n++]=a[i];
 };
 if(!s)add(Prologue,prologue[p.role],3);
 add(Arrive,arrival[s],2);
 Line inspect[]={found[s][0],lens[s][p.role],found[s][1]};
 add(Examine,inspect,3);add(Deduction,solved[s],2);
 if(s==5)add(Epilogue,endings[p.ending],4);
 int last=high(0,n-1)/5;
 if(logPage<0)logPage=last;
 logPage=bound(logPage,0,last);
 rect(53,157,1174,430,navy);
 for(int j=0;j<5&&j+5*logPage<n;j++){
  const Line& l=lines[j+5*logPage];
  int y=199+j*82;
  text(79,y,l.who,1,amber);para(227,y,952,l.say,1,light,29);
  rect(78,y+44,1119,1,rule,105);
 }
 if(logPage>0&&label(58,612,151,"上一页    ←",37))logPage--;
 if(logPage<last&&label(225,612,151,"下一页    →",39))logPage++;
 text(1197,640,p.done&(1<<s)?notes[s]:jobs[s],0,sea,2);
}
static void notebook(){
 rect(0,0,W,H,deep);gradient(0,0,W,H,0x243a40,166,12);
 text(49,54,"证据夹",3,light);text(183,51,roles[p.role],0,amber);
 int count=0;for(int k=0;k<6;k++)count+=(p.used>>k)&1;
 text(322,51,"身份线索",0,dim);text(405,51,number(count),0,amber);text(422,51,"/ 6",0,dim);
 if(label(868,21,172,logOpen?"查看实物   L":"对话回看   L",'L',logOpen)){logOpen=!logOpen;logPage=-1;}
 if(label(1056,21,168,"返回    Tab",9)){unpause();return;}
 S tabs[]={"木铎","老校钟","一二·九碑","图书馆","敬文讲堂","展签"};
 for(int i=0;i<6;i++){
  int x=51+197*i;bool open=i<=p.station,on=i==jpage;
  if(on||(open&&hover(x,79,187,42)))rect(x,79,187,42,0x364941);
  text(x+12,106,number(i+1,2),0,open?amber:rule);
  text(x+52,107,open?tabs[i]:"待抵达",1,open?cream:rule);
  if(p.done&(1<<i))diamond(x+166,100,4,sea);
  rect(x,120,187,on?2:1,on?amber:rule);
  if(open&&hit(x,79,187,43,'1'+i)){
   jpage=i;logPage=-1;choose(defaultItem(i));
  }
 }
 if(logOpen){transcript();return;}
 for(int j=0;j<4;j++){
  int id=jpage*4+j,x=52+236*j;
  if(!available(id))continue;
  bool on=id==focusID;
  text(x+16,156,nameOf(id),0,on?amber:cream);
  if(on)diamond(x+3,150,4,amber);
  if(hover(x,124,210,42))rect(x+16,163,measure(0,nameOf(id)),1,sea);
  if(hit(x,124,210,42))choose(id);
 }
 if(hit(998,127,110,37,37)){choose(neighbor(-1));jpage=focusID/4;}
 if(hit(1111,127,111,37,39)){choose(neighbor(1));jpage=focusID/4;}
 text(1049,155,"←  上一件",0,dim,1);text(1167,155,"下一件  →",0,dim,1);
 if(compareID>=0){
  loupe(0,compareID,61);loupe(1,focusID,662);
  rect(636,205,1,354,rule,120);
 }else{
  loupe(1,focusID,61);
  int k=focusID/4;
  text(686,224,places[k],1,amber);text(1209,223,hours[k],0,dim,2);
  rect(684,250,528,1,rule);
  para(685,302,526,focusID%4==3?extra[k][p.role]:examineThis[focusID],2,light,38);
  text(686,445,(p.done&(1<<k))?"已查明":"眼下的疑问",0,sea);
  para(686,485,522,(p.done&(1<<k))?notes[k]:jobs[k],1,cream,32);
 }
 text(60,605,compareID<0?"点「固定对照」留下手中这件，再选另一件。可跨地点翻查。":compareID==focusID?"选择另一件证据，放到右边。":contrast(compareID,focusID),1,cream);
 if(label(60,639,207,compareID<0?"固定对照    F":"撤下左页    F",'F',compareID<0)){
  if(compareID>=0)compareID=-1;
  else if(neighbor(1)==focusID)flash("找到第二件材料后，就可以并排对照了。");
  else{compareID=focusID;glass[0]=glass[1];choose(neighbor(1));jpage=focusID/4;}
 }
 if(label(286,639,218,pinnedItem==focusID?"收起现场小样    B":"带回现场    B",'B')){
  pinnedItem=pinnedItem==focusID?-1:focusID;unpause();return;
 }
 text(1213,665,"按 1–6 翻站    ·    方向键换件    ·    双页分别放大",0,dim,2);
}
static void pocketView(){
 if(pinnedItem<0||!available(pinnedItem)||(overlayOff&&page==Walk))return;
 if(page==Prologue||page==Decision||page==Credit||
    (page==Bench&&(p.station==0||p.station==3||p.station==5))){
  int x=page==Bench?556:801;
  if(label(x,26,222,nameOf(pinnedItem),0))inspectCard(pinnedItem);
  if(hover(x,26,222,42))exhibit(pinnedItem,x-40,77,302,189);
  return;
 }
 int x=44,y=104;
 rect(x-6,y-6,309,228,deep,236);
 exhibit(pinnedItem,x,y,297,186);
 text(x+6,y+209,nameOf(pinnedItem),6,cream);
 text(x+285,y+209,"B 收起",6,amber,2);
}

static void deskPage(int id,int x,int y,int w,int h){
 exhibit(id,x,y,w,h);
 if((id!=12||my<y+96)&&hit(x,y,w,h))inspectCard(id);
}
static void showArtifact(){
 // Give a concrete referent while a line mentions an object for the first time.
 if(page==Prologue){if(hit(48,36,671,486))inspectCard(0);return;}
 if(available(pinnedItem))return;
 int i=p.station,id=-1;
 if(page==Arrive&&p.beat==1){
  int ids[]={1,-1,8,14,16,20};id=ids[i];
 }else if(page==Examine&&p.beat>0){
  int ids[]={2,4,9,13,17,21};id=ids[i];
 }else if(page==Deduction){
  int ids[]={1,5,10,12,-1,22};id=ids[i];
 }
 if(id<0||!available(id))return;
 int y=143+int((1-smooth(started,220))*14);
 exhibit(id,52,y,446,279);
 rect(52,y+279,446,34,deep,207);
 text(63,y+301,nameOf(id),6,light);
 text(482,y+301,"打开证据夹   →",6,amber,2);
 if(hit(52,y,446,313))inspectCard(id);
}
