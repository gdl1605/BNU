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
 "两边各有几个人？看看空椅和其他椅子的前后距离。",
 "寄件人写了一个年份。它指的是拍照那天，还是这堂课发生的那年？",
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
 if(id==6)return seen||i<p.station||(p.station==1&&(p.page>Arrive||(p.page==Arrive&&p.beat>=1)));
 if(id==14||id==16||id==20)return p.page>Arrive||p.beat||i<p.station;
 return seen;
}
static int defaultItem(int i){
 int order[]={2,5,8,12,16,20};
 if(filed(order[i]))return order[i];
 for(int k=i*4+3;k>=i*4;k--)if(filed(k))return k;
 return -1;
}
static void snapshot(int pic,int x,int y,int w,int h,int magnify=1,int cx=275,int cy=172){
 int sw=pic<0?1536:640,sh=pic<0?1024:360;
 const B* a=raw+(pic<0?print19:contactSheet+640*360*pic);
 int ww=sw/magnify,hh=sh/magnify;
 int sx=bound(cx*sw/pw-ww/2,0,sw-ww),sy=bound(cy*sh/ph-hh/2,0,sh-hh);
 for(int j=high(0,-y);j<low(h,H-y);j++){
  const B* row=a+sw*(sy+j*hh/h);
  for(int i=high(0,-x);i<low(w,W-x);i++){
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
  para(74,113,446,extra[id/4][p.role],15,0x293e54,44);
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
  // A folded tip of the print hides the next address until the first
  // finding is recorded. It opens in the hand on the next line.
  bool closed=!p.station&&p.page==Deduction&&p.beat==0;
  if((p.done&1)&&!closed){
   rect(195,247,349,1,0x9e8459,97);
   text(530,289,"再去找那座有两个生日的钟。",10,ink,2);
  }
  float folded=closed||!(p.done&1)?1.f:page==Deduction&&!p.station?1-smooth(started,460):0.f;
  if(folded>0){
   int edgeY=ph-int(80.f*folded);
   gradient(189,edgeY-13,361,13,0x675436,0,58);
   rect(189,edgeY,361,ph-edgeY,0xe3d4b7);
   gradient(189,edgeY,361,10,0xfff7e9,160,0);
   rect(190,edgeY+2,1,ph-edgeY-2,0x9f8257,126);
   gradient(190,edgeY,360,ph-edgeY,0x8c6844,int(54*sinf(folded*3.1415926f)),2);
  }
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
  rect(0,0,550,ph,0xbb8754,126);crease(84);
  gradient(0,0,pw,11,0x795332,86,0);gradient(0,ph-8,pw,8,0x73512f,0,68);
  for(int j=0;j<86;j++){
   int a=(86-j)/2;
   rect(a,258+j,2,1,0x8d6340,129);rect(pw-a-2,258+j,2,1,0x8d6340,129);
  }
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
  para(70,97,458,script,15,0x23394c,44);crease(271);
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
// One source image for every representation of a prop. Shelf scaling, the
// full-sized reader and the portable sample therefore have identical evidence.
static U paperLayer[W*H];
static void preparePaper(int id){
 U* dst=px;bool saved=composite3D;
 px=paperLayer;composite3D=false;makePaper(id);px=dst;composite3D=saved;
}
static U fiber(U value,int x,int y){
 U hash=(U(x)*3511u+U(y)*317u)*2654435761u;
 value&=0xffffffu;
 // The ink and emulsion are left alone; vary the pale fibres very slightly.
 int r=value>>16,g=value>>8&255,b=value&255;
 if(r>160&&g>145&&b>112){
  int q=int((hash^(hash>>13))&3u);
  value-=q*0x010101u;
 }
 return value|0xff000000u;
}
static void propShadow(int x,int y,int w,int h,int radius=12,int alpha=120){
 int ox=x+3,oy=y+6,r2=radius*radius;
 for(int j=high(0,oy-radius);j<low(H,oy+h+radius);j++){
  int dy=j<oy?oy-j:j>=oy+h?j-oy-h+1:0;
  for(int i=high(0,ox-radius);i<low(W,ox+w+radius);i++){
   int dx=i<ox?ox-i:i>=ox+w?i-ox-w+1:0;
   int q=r2-dx*dx-dy*dy;
   if(q>0)px[j*W+i]=mix(px[j*W+i],0x211b15,alpha*q*q/(r2*r2));
  }
 }
}
static void exhibit(int id,int x,int y,int w,int h,Lens l=normal){
 if(id<0||id>=24||w<1||h<1)return;
 preparePaper(id);
 int ww=pw/l.z,hh=ph/l.z;
 int sx=bound(l.x-ww/2,0,pw-ww),sy=bound(l.y-hh/2,0,ph-hh);
 propShadow(x,y,w,h,10,106);
 for(int j=high(0,-y);j<low(h,H-y);j++){
  int v=sy+j*hh/h;const U* row=paperLayer+v*W;
  for(int i=high(0,-x);i<low(w,W-x);i++){
   int u=sx+i*ww/w;px[(y+j)*W+x+i]=fiber(row[u],u,v);
  }
 }
 // Read straight from the negative in the magnifier, with no thumbnail upscaling.
 if(l.z>1&&(id==0||id==2||id==4||id==8||id==18)){
  int pic=id==0?-1:id==2?0:id==4?1:id==8?2:3;
  snapshot(pic,x,y,w,h,l.z,(l.x-(id?17:59))*pw/(id?516:432),(l.y-(id?12:10))*ph/(id?290:288));
 }
}
// Physical shelf arrangement: the printed face is rendered from the same
// paper layer. A slight turn, visible edges, folded corners and page thickness
// make the papers, silver prints, film envelope and cloth-bound register distinct.
static void objectExhibit(int id,int x,int y,int w,int h){
 if(id<0||id>=24||w<1||h<1)return;
 preparePaper(id);
 float spin=(id%4==0?-.034f:id%4==1?.043f:id%4==2?-.020f:.031f);
 bool booklet=id==14||id==20||id==21,stack=id==12||id==13;
 bool envelope=id%4==3||id==9;
 int thick=booklet?8:stack?5:2;
 // Actual edge and envelope folds remain visible around the top sheet.
 propShadow(x-1,y+1,w+4,h+thick,13,136);
 if(booklet){
  rect(x-7,y-4,w+15,h+13,0x555346);
  gradient(x-7,y-4,7,h+13,0x252c28,155,20,false);
  rect(x-4,y+h+1,w+9,8,0x9c8263);
  for(int j=0;j<5;j++)rect(x-2,y+h+1+j*2,w+5,1,0xede0c7,146);
 }else if(stack){
  rect(x+5,y+4,w,h+2,0xc8b18b);edge(x+5,y+4,w,h+2,0xa28b6a);
  rect(x-3,y+2,w,h+1,0xdfceb0);edge(x-3,y+2,w,h+1,0xb9a183);
 }else if(envelope&&id!=9){
  // The collector's folded letter still rests in its open kraft envelope.
  rect(x-6,y+15,w+11,h-3,0xb19a76);
  rect(x+1,y+24,w-3,h-20,0xc8b38d);
  for(int j=0;j<34;j++){
   rect(x-5+j*2,y+h+11-j,2,1,0x8a7456,164);
   rect(x+w+3-j*2,y+h+11-j,2,1,0x8a7456,164);
  }
 }
 float c=cosf(spin),s=sinf(spin),cx=x+w*.5f,cy=y+h*.5f;
 int pad=high(15,w/22);
 for(int j=high(0,y-pad);j<low(H,y+h+pad);j++)for(int i=high(0,x-pad);i<low(W,x+w+pad);i++){
  float dx=i-cx,dy=j-cy;
  float u=dx*c+dy*s+w*.5f,v=-dx*s+dy*c+h*.5f;
  if(u<0||v<0||u>=w||v>=h)continue;
  int tx=bound(int(u*pw/w),0,pw-1),ty=bound(int(v*ph/h),0,ph-1);
  // A nick on the lower paper corner, without obscuring the printed content.
  if(tx>pw-4&&ty>ph-4&&tx+ty>pw+ph-5)continue;
  U value=fiber(paperLayer[ty*W+tx],tx,ty);
  if(tx==0||ty==0)value=mix(value,0xfffaf0,146)|0xff000000u;
  else if(tx==pw-1||ty==ph-1)value=mix(value,0x8c7459,140)|0xff000000u;
  px[j*W+i]=value;
 }
}
static int focusID=-1,compareID=-1,logPage;
static bool logOpen,folderDetail;
static void openFolder(){
 jpage=p.station;compareID=-1;focusID=defaultItem(jpage);logOpen=false;logPage=0;folderDetail=false;
 glass[0]=glass[1]=normal;dragPane=-1;
}
static void inspectCard(int id){
 if(!available(id))return;
 if(page!=Journal)pauseFor(Journal);
 focusID=id;jpage=id/4;folderDetail=true;logOpen=false;
 glass[1]=normal;dragPane=-1;
}
static void choose(int id){focusID=id;glass[1]=normal;dragPane=-1;}
static int neighbor(int dir){
 int id=focusID<0?(dir>0?jpage*4-1:jpage*4+4):focusID;
 for(int k=0;k<24;k++){
  id=(id+24+dir)%24;
  if(filed(id)&&id!=compareID)return id;
 }
 return focusID;
}
static void chooseNeighbor(int dir){
 int id=neighbor(dir);if(id<0)return;
 choose(id);jpage=id/4;
}
static void leaveTable(){
 folderDetail=false;dragPane=-1;
 if(!filed(focusID))choose(defaultItem(jpage));
}
static void compareCurrent(){
 if(compareID>=0){compareID=-1;return;}
 if(focusID<0||!available(focusID))return;
 int other=neighbor(1);
 if(other<0||other==focusID){flash("找到第二件材料后，就可以并排对照了。");return;}
 fx(0);compareID=focusID;glass[0]=glass[1];choose(other);jpage=focusID/4;folderDetail=true;
}
constexpr U cabinetLight=0xf4e9d0,cabinetBrass=0xd2ba8d,cabinetDark=0x463628,linenInk=0x3b382f;
static void loupe(int i,int id,int x){
 Lens &l=glass[i];int y=219;
 text(x+1,198,i?(filed(id)?"查阅":"手中"):"固定",0,0x685542);text(x+58,199,nameOf(id),1,linenInk);
 if(l.z>1)text(x+pw-3,197,"拖动查看    ·    点按复原",6,wax,2);
 else text(x+pw-3,197,i?"点按放大   Z":"点按放大   X",6,0x625545,2);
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
 if(hover(x,y,pw,ph))edge(x-2,y-2,pw+4,ph+4,0xa47c43);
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
// Cabinet joinery and the reading table are cached, including the quiet walnut
// grain and linen warp. Only movable exhibits and labels are painted per frame.
static U cabinetTexture[W*H];
static int cabinetStyle=-1;
static U walnutAt(int x,int y){
 U hash=(U(x+131)*1234577u+U(y+67)*73531u)*2654435761u;
 float yy=y+4.5f*sinf(x*.009f)+1.3f*sinf(x*.021f+y*.041f);
 int wave=int(4.f*sinf(yy*.31f)+3.f*sinf(yy*.111f)+2.f*sinf(yy*1.7f));
 int d=int((hash^(hash>>9))&3u)-1+wave;
 int v=bound(69+d,49,82);
 return U(v<<16)|U((v-16)<<8)|U(v-28);
}
static U linenAt(int x,int y){
 U hash=(U(x+27)*156467u+U(y+11)*312199u)*2654435761u;
 int grain=int((hash^(hash>>11))&7u)-3;
 int weave=(x%3==0?3:-1)+(y%3==0?3:-1);
 int d=grain+weave;
 return U((197+d)<<16)|U((182+d)<<8)|U(156+d);
}
static void timber(int x,int y,int w,int h){
 for(int j=high(0,y);j<low(H,y+h);j++)for(int i=high(0,x);i<low(W,x+w);i++)px[j*W+i]=walnutAt(i,j);
}
static void lining(int x,int y,int w,int h){
 for(int j=high(0,y);j<low(H,y+h);j++)for(int i=high(0,x);i<low(W,x+w);i++)px[j*W+i]=linenAt(i,j);
}
static void cabinetBase(bool table){
 int style=table?1:0;
 if(cabinetStyle!=style){
  cabinetStyle=style;U* save=px;px=cabinetTexture;
  timber(0,0,W,H);
  gradient(0,0,W,128,0x1e1c18,119,28);
  rect(0,78,W,2,0xa2875d,86);
  rect(41,133,1198,500,0x251f18);
  // Deep rabbet, rim and a soft shadow cast onto a fabric-lined recess.
  lining(59,146,1162,table?477:464);
  gradient(59,146,1162,42,0x4b3b2a,105,0);
  gradient(59,146,24,464,0x47382a,79,0,false);
  gradient(1197,146,24,464,0x3f2e21,0,71,false);
  rect(41,133,18,496,0x6c5036);gradient(41,133,18,496,0x1d1712,0,95,false);
  rect(1221,133,18,496,0x5a412d);gradient(1221,133,18,496,0x1b1510,83,0,false);
  timber(41,130,1198,16);gradient(41,130,1198,16,0xe1b67a,40,0);
  rect(45,131,1190,1,0xb28c5d,161);
  if(!table){
   // Actual horizontal shelf, broad front edge and occlusion below its lip.
   gradient(59,338,1162,33,0x6a5036,0,58);
   timber(56,371,1168,19);gradient(56,371,1168,9,0xe5b87c,55,0);
   rect(56,371,1168,1,0xcdab78,168);rect(56,389,1168,1,0x251c14,209);
   gradient(59,390,1162,28,0x463728,87,0);
   gradient(59,579,1162,31,0x624932,0,62);
  }else gradient(59,585,1162,38,0x735438,0,42);
  timber(41,table?623:610,1198,table?14:27);
  rect(42,table?623:610,1196,1,0xd0a872,141);
  gradient(41,table?623:610,1198,table?14:27,0xe4b173,48,0);
  gradient(41,637,1198,17,0x171310,134,0);
  gradient(0,646,W,74,0x181613,30,100);
  px=save;
 }
 for(int i=0;i<W*H;i++)px[i]=cabinetTexture[i];
}
static bool cabinetButton(int x,int y,int w,S caption,int k=0,bool active=false){
 bool hot=hover(x,y,w,38);
 rect(x,y,w,38,hot||active?0x8d7652:0x302920,hot||active?245:206);
 if(hot||active){gradient(x,y,w,18,0xe4c998,40,0);edge(x,y,w,38,0xc6ac76);}
 else edge(x,y,w,38,0x75634a);
 text(x+w/2,y+25,caption,0,cabinetLight,1);
 return hit(x,y,w,38,k);
}
static void brassLabel(int x,int y,int w,int h,S caption,bool active=false,bool hot=false){
 rect(x+1,y+2,w,h,0x34271a,126);
 rect(x,y,w,h,active?0xe2ca9c:0xc8b18b);
 gradient(x,y,w,h,0x7f6543,0,57);
 edge(x,y,w,h,hot?0xffe3ab:0xa8895d);
 rect(x+4,y+h/2-1,3,3,0x6a563b);rect(x+w-7,y+h/2-1,3,3,0x6a563b);
 text(x+w/2,y+h/2+6,caption,0,0x483722,1);
}
static void transcript(){
 int s=jpage;
 Line lines[16];int n=0;
 auto add=[&](Page phase,const Line* a,int count){
  if(s<p.station||prior>phase){for(int i=0;i<count;i++)lines[n++]=a[i];}
  else if(prior==phase)for(int i=0;i<=p.beat&&i<count;i++)lines[n++]=a[i];
 };
 if(!s){
  add(Prologue,prologue[p.role],3);
  if(p.choice&chairFlag)lines[n++]={"我",discovery[p.role]};
 }
 add(Arrive,arrival[s],2);
 Line inspect[]={found[s][0],lens[s][p.role],found[s][1]};
 add(Examine,inspect,3);add(Deduction,solved[s],2);
 if(s==5)add(Epilogue,endings[p.ending],4);
 int last=high(0,n-1)/5;
 if(logPage<0)logPage=last;
 logPage=bound(logPage,0,last);
 propShadow(76,160,1128,441,9,111);
 rect(76,160,1128,441,0xeee5cf);gradient(76,160,1128,441,0xad9060,2,21);
 text(101,197,"对话回看",2,linenInk);text(1176,193,places[s],0,0x745e48,2);
 for(int j=0;j<5&&j+5*logPage<n;j++){
  const Line& l=lines[j+5*logPage];
  int y=247+j*73;
  text(103,y,l.who,1,wax);S who=l.who;para(250,y,914,l.say,rune(who)==0x6211?12:11,linenInk,28);
  rect(102,y+35,1070,1,0xb9a68c,143);
 }
 if(!n)text(640,385,"这处的对话尚未开始。",1,0x745e48,1);
 if(logPage>0&&cabinetButton(58,652,151,"上一页    ←",37))logPage--;
 if(logPage<last&&cabinetButton(225,652,151,"下一页    →",39))logPage++;
 text(1212,676,p.done&(1<<s)?notes[s]:jobs[s],0,cabinetLight,2);
}
static void stationRail(){
 S tabs[]={"木铎","老校钟","一二·九碑","图书馆","敬文讲堂","展签"};
 for(int i=0;i<6;i++){
  int x=59+197*i;bool open=i<=p.station,on=i==jpage,hot=open&&hover(x,87,179,35);
  if(open){
   brassLabel(x,88,179,32,tabs[i],on,hot);
   text(x+13,108,number(i+1,2),6,0x655138);
   if(p.done&(1<<i))diamond(x+163,104,3,wax);
  }else{
   rect(x,88,179,32,0x352c23);edge(x,88,179,32,0x69513a);
   text(x+89,109,"未抵达",0,0x9c8a72,1);
  }
  if(open&&hit(x,87,179,35,'1'+i)){
   jpage=i;logPage=-1;choose(defaultItem(i));
   if(folderDetail&&focusID<0)folderDetail=false;
  }
 }
}
static void shelf(){
 int n=0,selected=-1;
 for(int slot=0;slot<4;slot++){
  int id=jpage*4+slot;if(!filed(id))continue;n++;
  int col=slot%2,row=slot/2,cx=350+575*col,top=row?391:151;
  int bx=col?665:100,by=row?391:151;
  bool on=id==focusID,hot=hover(bx,by,515,row?246:239);
  // A changing lamp reflection over the linen, not an enclosing UI tile.
  if(hot||on){
   for(int j=0;j<126;j++){
    int dy=j-63,dx=int(sqrtf(float(64*64-dy*dy))*3.0f);
    rect(cx-dx,top+45+j,dx*2,1,0xffe6b2,hot?17:8);
   }
  }
  int w=id==5?314:(id==14||id==20?286:id%4==3?278:304);
  int h=w*ph/pw,x=cx-w/2,y=top+10+(190-h)/2;
  objectExhibit(id,x,y,w,h);
  int labelY=row?612:372;
  int labelW=high(172,measure(0,nameOf(id))+37);
  // Small brass inventory plaques on the wooden shelf lip.
  brassLabel(cx-labelW/2,labelY-1,labelW,row?23:18,nameOf(id),on,hot);
  if(id==compareID)text(cx+w/2+20,y+22,"固定",6,wax);
  if(id==pinnedItem)text(cx+w/2+20,y+42,"现场",6,linenInk);
  if(hot&&hit(bx,by,515,row?246:239)){
   selected=id;
  }
 }
 if(!n)text(640,274,"尚无归档实物",2,0x6c5e4c,1);
 if(selected>=0){fx(0);choose(selected);folderDetail=true;logOpen=false;return;}
 if(keyhit(37)){chooseNeighbor(-1);return;}
 if(keyhit(39)){chooseNeighbor(1);return;}
 if(keyhit(38)||keyhit(40)){
  int id=focusID<0?-1:focusID^2;
  if(id>=0&&filed(id)){choose(id);return;}
  chooseNeighbor(keyhit(38)?-1:1);return;
 }
 if(focusID>=0&&filed(focusID)){
  if(cabinetButton(60,652,182,"打开实物    Enter",13)){fx(0);folderDetail=true;return;}
  if(cabinetButton(254,652,172,compareID>=0?"撤下左页    F":"固定对照    F",'F',compareID>=0)){compareCurrent();return;}
 }
 text(1214,676,"点击实物细看    ·    方向键换件    ·    1–6 切换地点",0,cabinetLight,2);
}
static void detailTable(){
 if(focusID<0||!available(focusID)){leaveTable();return;}
 if(cabinetButton(1003,143,100,"← 上一件",37)){chooseNeighbor(-1);return;}
 if(cabinetButton(1111,143,101,"下一件 →",39)){chooseNeighbor(1);return;}
 if(compareID>=0){
  loupe(0,compareID,61);loupe(1,focusID,662);
  rect(636,205,1,354,0x867357,95);
 }else{
  loupe(1,focusID,61);
  int k=focusID/4;
  // The archivist's marginalia sit beside the original as a single paper memo.
  propShadow(674,211,533,354,7,82);
  rect(674,211,533,354,0xeee3c9);gradient(674,211,533,354,0xb79869,4,21);
  rect(690,224,1,326,0xaa8c66,130);
  text(709,246,places[k],1,linenInk);text(1188,245,hours[k],0,0x79654b,2);
  rect(708,264,478,1,0xa99271);
  para(709,310,473,focusID%4==3?extra[k][p.role]:examineThis[focusID],2,linenInk,36);
  text(709,448,(p.done&(1<<k))?"已查明":"眼下的疑问",0,wax);
  para(709,481,473,(p.done&(1<<k))?notes[k]:jobs[k],1,linenInk,31);
 }
 S remark=compareID<0?"固定当前实物，再挑另一件材料并排查看。":compareID==focusID?"选择另一件证据，放到右边。":contrast(compareID,focusID);
 para(63,599,1151,remark,0,linenInk,21);
 if(cabinetButton(60,652,207,compareID<0?"固定对照    F":"撤下左页    F",'F',compareID>=0)){compareCurrent();return;}
 if(filed(focusID)){
  if(cabinetButton(279,652,218,pinnedItem==focusID?"收起现场小样    B":"带回现场    B",'B')){
   pinnedItem=pinnedItem==focusID?-1:focusID;unpause();return;
  }
 }else text(285,676,"手中实物 · 继续调查即可归档",0,cabinetBrass);
 text(1213,676,"点击实物放大    ·    拖动查看    ·    方向键换件",0,cabinetLight,2);
}
static void notebook(){
 cabinetBase(folderDetail||logOpen);
 text(58,54,"档案柜",3,cabinetLight);
 int count=0;for(int k=0;k<24;k++)count+=filed(k);
 text(213,50,roles[p.role],0,cabinetBrass);
 text(337,50,"已入柜",0,cabinetLight);text(405,50,number(count),0,cabinetBrass);text(430,50,"件",0,cabinetLight);
 if(logOpen||folderDetail)text(493,50,logOpen?"对话回看":"实物细看",0,cabinetBrass);
 if((folderDetail||logOpen)&&cabinetButton(683,24,175,"← 返回档案柜",0)){
  fx(0);logOpen=false;leaveTable();return;
 }
 if(cabinetButton(871,24,168,logOpen?"查看实物    L":"对话回看    L",'L',logOpen)){
  logOpen=!logOpen;logPage=-1;return;
 }
 if(cabinetButton(1053,24,168,"返回现场    Tab",9)){unpause();return;}
 stationRail();
 if(logOpen){transcript();return;}
 if(folderDetail){detailTable();return;}
 shelf();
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
