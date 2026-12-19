// Chapter one. Printed coordinates are tied to the same original as the cabinet.
// The contact print in the split view is a real exposure from contact.cpp.
static U readingAt;
static void corners(int x,int y,int w,int h,int len,U color){
 for(int j=0;j<2;j++)for(int i=0;i<2;i++){
  rect(x+(i?w-len:0),y+(j?h-2:0),len,2,color);
  rect(x+(i?w-2:0),y+(j?h-len:0),2,len,color);
 }
}
static bool pointed(){
 return page==Prologue&&p.beat==2;
}
static void photoStudy(){
 // The left/right groups give real information too. Use the negative for crops,
 // so the magnifier can reveal more than the reduced reproduction in the hand.
 int centerX,centerY;propPoint(275,244,centerX,centerY);
 int hoverPart=-1;
 if(hover(centerX-221,centerY-117,442,170)){
  hoverPart=mx<centerX-34?0:mx>centerX+34?2:1;
 }
 int chosen=keyhit('1')?0:keyhit('2')?1:keyhit('3')?2:-1;
 if(pressed[1]&&hoverPart>=0)chosen=hoverPart;
 if(chosen>=0&&take(true)){
  reading=chosen;readingAt=updated=now;revealed=true;
  if(chosen==1){p.choice|=chairFlag;persist();fx(3);}
  else fx(0);
 }
 if(reading==-1&&(p.choice&chairFlag))reading=1;
 int k=hoverPart>=0?hoverPart:reading;
 if(k>=0){
  int off=k==0?-127:k==1?0:127;
  int span=k==1?63:173;
  corners(centerX+off-span/2,centerY-(k==1?46:93),span,k==1?110:104,12,0xf6eada);
 }
 int x=847,y=141;
 if(reading<0){
  for(int j=86;j<515;j++){
   int shade=low(180,low(j-86,515-j)*2);
   gradient(767,j,513,1,deep,0,shade,false);
  }
  text(x,221,"把照片凑近些",12,light);
  text(x,265,"点选画面里值得细看的地方。",14,cream);
  text(x,302,"1  左侧       2  中间       3  右侧",0,dim);
 }else{
  int rise=int(8*(1-smooth(readingAt,195)));y+=rise;
  rect(x+3,y+5,346,292,deep,120);
  rect(x,y,346,292,paper);
  const int crop[]={14,516,838};
  int u=crop[reading],v=reading==1?633:465;
  const int sw=reading==1?498:665,sh=reading==1?377:503;
  for(int j=0;j<235;j++){
   const B* row=raw+print19+1536*(v+j*sh/235);
   for(int i=0;i<316;i++){
    U t=row[u+i*sw/316]*230/256+9;
    px[(y+14+j)*W+x+15+i]=0xff000000u|((t+6)<<16)|(t<<8)|(t*245>>8);
   }
  }
  S detail[]={"左边六个人，挨着坐。","前面这把，独自朝着他们。","右边也是六个人。"};
  text(x+18,y+277,detail[reading],15,ink);
 }
 if(!(p.choice&chairFlag)){
  if(advance()&&!hover(65,665,160,44)&&take(true)){
   if(!revealed)revealed=true;
   else flash("看一看两组人之间的前景。点照片，或按 2。",2300);
  }
 }
}
static float offset17(){
 return fromTurn+(float(variant)-fromTurn)*smooth(turnTime,290);
}
static void splitPrint(){
 // A vertical seam through the inscription. Keeping the lens parallel while
 // walking along the west face makes errors in perspective immediately visible.
 float t=offset17(), dz=-1.40f*(2.f-t);
 scene({-55.9f,1.83f,-11.6f+dz},{-45.6f,7.7f,-11.6f+dz},.46f,.98f);
 const B *source=raw+contactSheet;
 for(int y=0;y<528;y++){
  U* dst=px+y*W;
  const B* line=source+(y>>1)*640;
  for(int x=0;x<640;x++){
   int a=line[x>>1],b=line[(x+1)>>1];
   int gray=17+(a+b)*211/512;
   dst[x]=0xff000000u|((gray+8)<<16)|(gray<<8)|(gray*236>>8);
  }
 }
 gradient(0,0,178,528,deep,71,0,false);
 rect(639,98,2,421,cream,119);
 for(int i=0;i<2;i++){
  int xx=i?854:315;
  rect(xx,113,110,30,deep,201);
  text(xx+55,134,i?"现场":"第 17 格",0,cream,1);
 }
 // Film-edge notches and a ground-glass reticle. No success coloring before
 // the player commits, and no number for guessing the right position.
 for(int y=108;y<510;y+=32)rect(13,y,10,17,paper,158);
 corners(468,171,344,326,18,cream);
 question("把木铎的顶圈和横箍接起来。现在两边是同一个角度吗？",
          "移动右半边的取景位置。看清后，按下快门。");
 int step=0;
 if(option(0,"1    向左移")||take(keyhit(37)))step=-1;
 if(option(2,"3    向右移")||take(keyhit(39)))step=1;
 if(step){
  fromTurn=t;variant=bound(variant+step,0,4);turnTime=updated=now;why="";hint=false;
  if(fromTurn==float(variant))bad(step<0?"左边到了围栏尽头。试着向右走。":"右边到了围栏尽头。试着向左走。");
 }else if(option(1,"2    按下快门")||take(keyhit(13))||hit(459,166,364,333)){
  if(fabsf(t-variant)>.05f)bad("停稳后再按一次快门。");
  else if(variant!=2)bad(variant<2?"题字在接缝处断开了。向右挪，让铜面移向中线。":"右侧的顶圈缺了一截。往左挪，留意横箍的高度。");
  else{sel=1;hint=false;why="";fx(3);turnTime=updated=now;}
 }
}
static void first(){
 if(!sel){splitPrint();return;}
 scene({-57.8f,2.05f,-11.6f},{-45.6f,8.04f,-11.6f},.274f,.98f);
 gradient(0,0,548,530,deep,194,0,false);
 if(sel==1){
  deskPage(2,64,148,377,236);
  rect(64,384,377,65,deep,224);
  text(84,411,"碑文    木铎金声一百年",1,cream);
  text(84,437,"校史展图录    建校于 1902 年",0,dim);
  question("铎身和第十七格吻合。按图录，这一格最早能拍于哪一年？",
   "相纸背题写着一九五五。再看铜面上的年数。");
  if(option(0,"1    1902 年"))bad("那一年学校刚成立。铜面上的「一百年」从哪一年算起？");
  if(option(1,"2    1955 年"))bad("这是相纸上的背题。当时距建校只有五十三年。");
  if(option(2,"3    2002 年")){sel=2;why="";hint=false;turnTime=updated=now;fx(0);}
 }else{
  // The gap in the contact strip is deliberate. The player must distinguish
  // a lower bound on one exposure from a date for the exhibition photograph.
  rect(0,0,W,528,deep,143);
  rect(119,170,1042,288,0x141310);
  for(int i=0;i<45;i++)for(int j=0;j<2;j++)rect(132+i*23,181+251*j,13,14,paper,192);
  deskPage(2,144,213,322,201);deskPage(0,814,213,322,201);
  text(640,301,"18",3,amber,1);
  text(640,349,"缺一格",15,dim,1);
  rect(520,318,240,1,dim,67);
  question("小砚把笔递给你。哪一句能写进今天的核对记录？",
           "第十七格是木铎，第十九格是合影。中间缺的那张还没找到。");
  if(option(0,"1    合影拍于 2002 年"))bad("拍到木铎的是第十七格。合影是第十九格，两张照片之间还缺一格。");
  if(option(2,"3    两张照片都拍于 1955 年"))bad("再看第十七格里的百年纪念碑。1955 年时，它还没有落成。");
  if(option(1,"2    第十七格最早拍于 2002 年")){fx(4);right();return;}
 }
 if(now-turnTime<215)rect(0,86,W,440,paper,int(98*(1-smooth(turnTime,215))));
}
