// The Thirteenth Seat. One state machine drives both native and Wasm clients.
#pragma once
#include "seat-story.h"
namespace Seat {
enum Page { Cover, Pick, Prologue, Arrive, Walk, Examine, Bench, Deduction, Decision,
            Epilogue, Credit, Journal, Menu, Restart, Guide, Transfer };
struct Progress {
 int magic,role,station,page,beat,ending,muted,quick,seen,done,used,choice;
};
static_assert(sizeof(Progress)==48&&sizeof(Save)==76,"Check host save slots");
constexpr int signature=0x53454132;
static Progress p{},slot{};
static Page page=Cover,prior=Cover;
static bool active,hasSlot,stored=true,revealed,hint,overlayOff;
static int sel,turn,film[3],nFilm,jpage,variant,pinnedItem=-1;
static void openFolder();
static void propScene(Page,Page);
static void flipPhoto();
static bool photoBack();
static bool propMoving();
static void propPoint(float,float,int&,int&);
static void photoStudy();
static bool pointed();
static int reading=-1;
static constexpr int chairFlag=4096;
static void fx(int which){if(enabled)host_fx(raw+foley[which],0);}
static bool available(int);
static bool filed(int);
static int heldArtifact();
static int acquisitionCandidate();
static void syncFiled();
static void acquire(int);
static void filingOverlay();
static void objectExhibit(int,int,int,int,int);
static U filedAt;
static int filingID=-1;
static int fileX,fileY,fileW,fileH;
static int artifactX,artifactY,artifactW,artifactH;
static int displayID=-1;
static void inspectCard(int);
static void showArtifact();
static U roomTime;
static float slideFrom,fromTurn;
static int seatPos;
static int packedStep(){
 if(!p.station)return sel?4+sel:variant;
 if(p.station==1)return nFilm?film[0]+1+(nFilm==2?4*(film[1]+1):0):0;
 if(p.station==2)return sel?3:variant;
 if(p.station==4){
  if(!sel)return (turn+2)&3;
  return sel==3?7:3+sel+seatPos;
 }
 return 0;
}
// V2 saved zero in the otherwise unused dialogue beat on a workbench.
// A bench now records the arrangement of its props in that same field.
static bool validStep(const Progress& a){
 int q=a.beat;
 if(!q)return true;
 if(!a.station)return q<=6;
 if(a.station==1)return q<=15&&(q%4)!=0&&q%4!=q/4;
 if(a.station==2)return q<=3;
 return a.station==4&&q<=7;
}
static void restoreStep(int q){
 if(!p.station){sel=q>4?q-4:0;variant=sel?2:q;fromTurn=float(variant);}
 if(p.station==1&&q){
  film[0]=q%4-1;nFilm=1;
  if(q/4){film[1]=q/4-1;nFilm=2;}
 }
 if(p.station==2){sel=q==3;variant=sel?1:q;}
 if(p.station==4){
  if(q<4)turn=(q+2)&3;
  else {turn=0;sel=q==4?1:q==7?3:2;seatPos=q==6;slideFrom=seatPos;roomTime=now-2000;}
  R::turnSeat(float(turn));fromTurn=float(turn);
 }
}
static Camera approach;
static bool dolly=false;
static U started,fadeTime,turnTime,cutTime,updated;
static S why="";
static S const places[]={"京师广场 · 木铎","海棠园旁 · 老校钟","教七东侧 · 一二·九纪念碑","图书馆 · 研习班资料","敬文讲堂旁 · 课堂复原展","京师广场 · 木铎"};
static S const hours[]={"14:10","14:45","15:20","16:05","16:40","17:18"};
static S const sights[]={"核对铎身题字","钟座铭牌","碑额与楼窗","馆外档案桌","第十三把椅子","木铎西面"};
static S const jobs[]={"找到相纸上的木铎","复原这卷底片","找回取景方向","比对两种笔迹","复原空椅朝向","校对最后的署名"};
struct Site{V3 start,focus,close;float range,light,lens;};
static constexpr Site site[]={
 {{-56.3f,1.67f,-10.25f},{-45.6f,7.7f,-11.6f},{-56.7f,1.96f,-10.32f},13.1f,.98f,.32f},
 {{-86.2f,1.67f,-263.5f},{-85,.91f,-269.53f},{-85.42f,1.37f,-267.76f},4.75f,.89f,.31f},
 {{-64.3f,1.67f,-251.9f},{-70.79f,1.67f,-254},{-68.2f,1.54f,-254.5f},5.0f,.81f,.37f},
 {{-4,1.67f,-312.4f},{-4,1.09f,-306.5f},{-4.4f,1.72f,-307.96f},4.2f,.68f,.46f},
 {{-166.5f,1.67f,-234.6f},{-166.5f,.93f,-242.38f},{-165.69f,1.57f,-240.58f},5.2f,.48f,.39f},
 {{-55.45f,1.67f,-11.5f},{-45.6f,8.55f,-11.6f},{-56,2.26f,-11.6f},11.f,.27f,.49f}
};
// The new case has its own quiet archival palette. The old case stays separate.
constexpr U deep=0x171918,navy=0x272c2b,cream=0xf0e9d9,light=0xf7f1e7,sea=0xb9ccc0,rule=0x686560,fog=0xbcb9b0,
 ink=0x302e2b,paper=0xeee5d1,wax=0x893d36,dim=0xb7b3a7,amber=0xd5bc8e;
constexpr int archiveMark=1<<30;
#include "hand.h"
static float smooth(U start,U span){
 return Field::ease(clampf(float(now-start)/span,0,1));
}
static void world(Camera c,float light){
#ifdef __wasm32__
 composite3D=true;
 Field::paint(c,light,Field::live);
 for(int i=0;i<W*H;i++)px[i]=0;
#else
 Field::paint(c,light,Field::live);
 for(int i=0;i<W*H;i++)px[i]=Field::live[i];
#endif
}
static void scene(V3 a,V3 b,float lens,float light){
 Camera c;c.look(a,b,lens);world(c,light);
}
static void startAt(){
 const auto& a=site[p.station];
 V3 eye=a.start;eye.y=Field::ground(eye.x,eye.z)+1.67f;
 Field::cam.look(eye,a.focus,.59f);
 Field::lastFrame=0;Field::cancelAim();overlayOff=false;
}
static int beats(int m){return m==Prologue||m==Examine?3:m==Arrive||m==Deduction?2:m==Epilogue?4:1;}
static bool valid(const Progress& a){
 if(a.magic!=signature||a.role<0||a.role>3||a.station<0||a.station>5||
    a.page<Prologue||a.page>Credit||a.beat<0||(a.page==Bench?!validStep(a):a.beat>=beats(a.page))||
    a.ending<0||a.ending>1||a.muted<0||a.muted>1||a.quick<0||a.quick>1||
    a.used<0||(!(a.used&archiveMark)&&a.used>63)||a.choice<0||(a.choice&~(chairFlag|2047))||((a.choice&2047)>>6)>24)return false;
 int priorMask=(1<<a.station)-1;
 return (a.page<Decision||a.station==5)&&(a.page!=Prologue||a.station==0)&&
   a.seen==priorMask+(a.page>=Examine?(1<<a.station):0)&&
   a.done==priorMask+(a.page>=Deduction?(1<<a.station):0);
}
static void persist(){
 if(page<Prologue||page>Credit)return;
 p.magic=signature;p.page=page;p.muted=!enabled;syncFiled();
 slot=p;
 if(page==Bench)slot.beat=packedStep();
 slot.choice=(p.choice&(63|chairFlag))|((pinnedItem+1)<<6);
 hasSlot=true;stored=host_save(&slot,sizeof slot)!=0;
}
static void resetWork(){
 why="";hint=false;sel=0;variant=0;turn=2;fromTurn=2;turnTime=now-500;
 nFilm=0;seatPos=0;slideFrom=0;
}
static void go(Page next,int beat=0){
 Page old=page;page=next;p.beat=beat;started=updated=now;
 revealed=p.quick;click=false;noticeEnd=0;hint=false;why="";
 if(next==Walk)startAt();
 if(next==Bench){resetWork();restoreStep(beat);p.beat=0;}
 if(p.station==4&&next!=Bench)
  R::turnSeat(next==Arrive||next==Walk||next==Examine?2.f:0.f);
 if(next==Examine)p.seen|=1<<p.station;
 if(next==Deduction)p.done|=1<<p.station;
 if(next!=old){
  fadeTime=now;
  dolly=next==Examine&&old==Walk&&Field::distance(Field::cam.eye,site[p.station].start)<4.7f;
  if(dolly)approach=Field::cam;
 }
 if(next==Transfer)cutTime=now;
 if(next==Prologue&&beat==2)reading=(p.choice&chairFlag)?1:-1;
 if(next==Deduction&&old==Bench&&p.station)fx(4);
 propScene(old,next);
 if(next==Cover||next==Pick){filingID=-1;pinnedItem=-1;R::turnSeat(0);p={};p.quick=hasSlot?slot.quick:0;sel=0;}
 persist();
}
static void pauseFor(Page menu){
 persist();prior=page;page=menu;jpage=p.station;
 if(menu==Journal){openFolder();fx(2);}
 click=false;noticeEnd=0;updated=now;
}
static void unpause(){
 if(page==Journal)fx(2);
 page=prior;Field::lastFrame=0;click=false;revealed=true;
 updated=now;fadeTime=now-450;persist();
}
static void boot(){
 host_sound(nullptr);active=true;hasSlot=host_load(&slot,sizeof slot)&&valid(slot);
 if(hasSlot)enabled=!slot.muted;
 music=-1;Field::roam=false;Field::lastFrame=0;
 resetWork();go(Cover);
}
static void legacy(bool roam){
 host_sound(nullptr);active=false;click=false;music=-1;R::turnSeat(0);
 change(Title);Field::daylight=1;
 if(roam){Field::roam=true;Field::freeView=13;change(Explore);}
}
static void closeMusic(){
 if(music!=-1){music=-1;host_sound(nullptr);}
}
static void score(){
 int modeHere=(page==Menu||page==Journal||page==Restart||page==Guide)?prior:page;
 int song=modeHere<=Prologue?0:modeHere>=Decision&&modeHere<=Credit?2:1;
 if(!enabled){closeMusic();return;}
 if(music!=song){host_sound(raw+songs[song]);music=song;}
 host_fx(p.station==0&&modeHere>=Prologue&&modeHere<=Deduction?raw+foley[5]:nullptr,1);
}
// A printed prop is embedded in the archive, not used as the 3D backdrop.
static void printPhoto(int x,int y,int w,int h,bool caption=true){
 rect(x-3,y+4,w+22,h+(caption?52:22),deep,99);
 rect(x-9,y-9,w+18,h+(caption?47:18),paper);
 for(int j=0;j<h;j++){
  const B *row=raw+print19+1536*(j*1024/h);
  for(int i=0;i<w;i++){
   U b=row[(i*1536)/w];px[(j+y)*W+x+i]=0xff000000|(b<<16)|(b<<8)|b;
  }
 }
 if(caption){
  text(x+4,y+h+25,"19    /    最后一课",0,ink);
  text(x+w-5,y+h+24,"1955  ?",0,wax,2,2);
 }
}
static void badge(int x,int y){
 // Open, tongueless bell on the underside of the envelope.
 edge(x,y,42,42,wax);edge(x+3,y+3,36,36,wax);
 ring(x+21,y+11,3,wax);
 for(int i=0;i<16;i++){
  int r=7+i*i/46;
  rect(x+21-r,y+14+i,2,1,wax);rect(x+20+r,y+14+i,2,1,wax);
 }
 rect(x+11,y+16,21,2,wax);rect(x+8,y+29,27,2,wax);
}
static bool label(int x,int y,int w,S name,int key,bool on=false){
 bool hot=hover(x,y,w,42);
 rect(x,y,w,42,on?paper:hot?0x3a3933:navy,hot||on?249:216);
 if(!on)edge(x,y,w,42,hot?amber:rule);
 text(x+w/2,y+28,name,14,on?ink:hot?amber:cream,1);
 return hit(x,y,w,42,key);
}
static bool advance(){return keyhit(13)||keyhit(32)||keyhit('E')||keyhit(1);}
static void load(){
 p=slot;enabled=!p.muted;resetWork();startAt();
 int lastPin=((p.choice&2047)>>6)-1;p.choice&=63|chairFlag;
 // Import a v2/v3 archive by materializing all evidence reached so far.
 if(!(p.used&archiveMark)){
  p.used|=archiveMark;
  for(int id=0;id<24;id++)if(available(id))p.used|=1<<(id+6);
 }
 go(Page(p.page),p.beat);
 pinnedItem=available(lastPin)?lastPin:-1;persist();
}
static void introScene(){
 scene({-29.5f,1.8f,3.45f},{-48.5f,5.85f,-7.1f},.398f,.98f);
 gradient(0,0,950,H,deep,251,0,false);
 gradient(0,520,W,200,deep,0,181);
}
static void leaveCase(){
 if(webArchive)host_quit();else go(Cover);
}
static void cover(){
 if(webArchive){host_quit();return;}
 introScene();
 text(84,112,"木铎疑声",2,cream,0,5);text(85,147,"第一章    第十七格",14,dim,0,2);
 text(80,240,"第十三个座位",16,cream,0,3);
 text(86,305,"他们都说我们有十二个人。",2);
 text(86,344,"可我记得，最后一课有十三个人。",2);
 if(label(86,416,246,hasSlot?"继续调查    →":"打开信封    →",13,true)){
  if(hasSlot)load();else go(Pick);return;
 }
 if(hasSlot&&label(345,416,138,"重新选择",'N')){pauseFor(Restart);return;}
 if(label(86,473,246,"旧案 · 新馆门口见",'L')){legacy(false);return;}
 if(label(86,530,144,"自由漫游    G",'G')){legacy(true);return;}
 if(label(243,530,143,"操作说明    H",'H')){pauseFor(Guide);return;}
 if(label(86,586,246,"拾铎社档案室    J",'J')){North::open();return;}
 if(label(1102,640,105,"退出",27))host_quit();
 text(86,668,"2026    /    海淀校园      ·      单人剧情      ·      人物、合影与事件均属虚构",0,dim);
}
static void pick(){
 introScene();rect(0,0,W,H,deep,129);
 text(76,78,"这张合影，为什么到了你手里？",3);
 text(78,115,"校史展开幕前一天    ·    京师广场",14,amber);
 int hovered=-1;
 for(int i=0;i<4;i++)if(hover(75,157+i*114,506,101))hovered=i;
 if(keyhit(38)||keyhit(37))sel=(sel+3)%4;
 if(keyhit(40)||keyhit(39))sel=(sel+1)%4;
 int focus=hovered>=0?hovered:sel,selected=-1;
 for(int i=0;i<4;i++){
  int y=157+i*114;bool on=focus==i;
  rect(75,y,506,101,on?0x383a36:deep,on?235:173);
  if(on)rect(75,y,3,101,amber);
  text(95,y+37,number(i+1,2),0,on?amber:dim);
  text(140,y+39,roles[i],2,light);
  text(555,y+36,specialty[i],0,on?amber:dim,2);
  text(96,y+76,motive[i],0,cream);
  if(hit(75,y,506,101,'1'+i)||take(on&&(keyhit(13)||keyhit(32)))){
   selected=i;
  }
 }
 printPhoto(730,214,451,301);
 handPlate(focus,537,498,242,222);
 text(760,612,specialty[focus],12,cream);
 text(760,644,"信封上只写着一个年份。",14,dim);
 if(label(75,638,110,"返回",27))leaveCase();
 text(1188,664,"1 – 4    选择身份",6,cream,2);
 if(selected>=0){p.role=selected;go(Prologue);fx(0);}
}
static void header(){
 int s=p.station;
 gradient(0,0,W,97,deep,174,0);
 text(43,44,hours[s],0,amber);
 rect(100,29,1,19,amber,174);
 text(117,45,places[s],1,light);
 for(int i=0;i<6;i++){rect(44+21*i,61,17,2,i<=s?amber:dim,i<=s?256:95);}
 text(1146,48,"Tab  档案柜",14,cream,2);
 text(1235,48,"Esc  暂停",6,cream,2);
}
static void observe(){
 using namespace Field;
 int s=p.station;auto a=site[s];
 if(!overlayOff&&hit(1042,21,110,46)){pauseFor(Journal);return;}
 if(!overlayOff&&hit(1161,21,96,46)){pauseFor(Menu);return;}
 if(keyhit('R'))startAt();
 if(keyhit('C'))overlayOff=!overlayOff;
 if(keyhit('Q'))focusOn(a.focus);
 move();
 world(cam,a.light);
 int x=0,y=0;
 float d=distance(cam.eye,a.focus);
 bool framed=cam.project(a.focus,x,y)&&x>18&&x<W-18&&y>84&&y<H-80;
 bool near=d<=a.range;
 bool aligned=framed&&diff(x-640)<159&&diff(y-360)<139;
 if(keyhit('E')||keyhit(13)||keyhit(1)){
  if(!near){focusOn(a.focus);flash("朝标记走近一点");}
  else if(!aligned){focusOn(a.focus);flash("已转向线索，再按 E 查看");}
  else if(!visibleAt(x,y,a.focus))flash("视线被挡住了。换个位置，或按 R 回到推荐机位。");
  else{go(Examine);return;}
 }
 if(overlayOff)return;
 header();
 ring(640,360,4,deep,210);ring(640,360,3,light,205);
 if(framed){
  if(diff(x-640)+diff(y-360)>21){diamond(x,y,8,deep,182);diamond(x,y,6,amber);diamond(x,y,4,ink);}
  if(aligned&&near){
   int w=measure(6,sights[s])+51;
   rect(640-w/2,389,w,26,deep,195);text(650-w/2,407,"E",6,amber);
   text(673-w/2,407,sights[s],6,cream);
  }else{
   int xx=bound(x,95,W-95),yy=y<115?y+32:y-31;
   rect(xx-79,yy-15,158,29,deep,191);text(xx-66,yy+4,sights[s],6,cream);
   text(xx+41,yy+4,number(int(d+.5f)),6,amber,2);text(xx+44,yy+4,"m",6,amber);
  }
 }
 gradient(0,H-68,W,68,deep,0,175);
 text(43,683,jobs[s],0,cream);
 text(1236,684,!framed?"Q  对准目标    R  复位":!near?"W  走近    Q  对准    R  复位":!aligned?"Q  对准    E  查看":"WASD  走动    Z  放大    C  隐藏",6,light,2);
 if(keyhit('H'))flash("WASD 行走，Q 对准标记，接近后按 E 查看。");
}

static Line speech(){
 int s=p.station,b=p.beat;
 if(pointed()&&(p.choice&chairFlag))return {"我",discovery[p.role]};
 if(page==Prologue)return prologue[p.role][b];
 if(page==Arrive)return arrival[s][b];
 if(page==Examine)return b==1?lens[s][p.role]:found[s][b/2];
 if(page==Deduction)return solved[s][b];
 return endings[p.ending][b];
}
static void speakNext(){
 int id=acquisitionCandidate();
 if(id>=0&&!filed(id)){acquire(id);fx(1);persist();}
 if(page==Arrive&&!p.station&&!p.beat)fx(0);
 if(page==Deduction&&!p.station&&!p.beat)fx(0);
 if(p.beat+1<beats(page)){go(page,p.beat+1);return;}
 switch(page){
  case Prologue:go(Arrive);break;
  case Arrive:go(Walk);break;
  case Examine:go(Bench);break;
  case Deduction:go(p.station==5?Decision:Transfer);break;
  case Epilogue:go(Credit);break;
  default:break;
 }
}
static void contextShot(int s){
 const auto &a=site[s];
 V3 aim=a.focus;
 if(!s){scene({-55.75f,2.f,-2.5f},{-44.4f,5.6f,-11.6f},.5f,.98f);return;}
 if(s==1)aim.y=2.25f;
 if(s==3)aim={-1,5.1f,-300};
 if(s==4)aim.y=1.3f;
 if(s==5){scene({-58.3f,1.67f,-11.6f},{-44.4f,5.44f,-11.6f},.52f,.27f);return;}
 scene(s==3?V3{-5,1.7f,-320}:a.start,aim,s==2?.395f:.48f,a.light);
}
static void talk(){
 int s=p.station;
 const auto &a=site[s];
 if(page==Deduction&&s==4){
  scene({499.75f,1.59f,-199.42f},{500,1.15f,-194.8f},.46f,1.f);header();
 }else if(page==Prologue){
  scene({-29.5f,1.8f,3.45f},{-48.5f,5.85f,-7.1f},.398f,.98f);
  gradient(0,0,W,170,deep,169,0);
  rect(0,0,W,H,deep,51);
  text(48,48,"第一章",14,amber);rect(120,31,1,20,dim,160);
  text(142,49,"第十七格",12,light,0,2);
 }else if(page==Examine){
  V3 at=a.focus;
  if(s==4)at.y=.89f;
  // A short, interruptible push-in when the player is on the recommended
  // side. Never fly across an obstacle from an arbitrary point in free walk.
  if(dolly&&now-fadeTime<370){
   Camera end;end.look(a.close,at,a.lens);
   float t=smooth(fadeTime,370);
   Camera c=approach;
   c.eye=c.eye+(a.close-c.eye)*t;
   c.pitch+=(end.pitch-c.pitch)*t;
   float delta=end.yaw-c.yaw;
   c.yaw+=atan2f(sinf(delta),cosf(delta))*t;
   c.slope+=(a.lens-c.slope)*t;c.axes();world(c,a.light);
  }else scene(a.close,at,a.lens,a.light);
  header();
 }else if(page==Epilogue){
  scene({-49.f,1.96f,13},{-34,6,-38},.40f,.16f);
  if(p.beat==3&&!p.ending)scene({499.62f,1.18f,-197.35f},{500.55f,1.72f,-200},.41f,1.f);
  if(p.beat==1){
   rect(526,187,228,157,paper);badge(619,221);
   text(640,308,"拾 铎 社",2,ink,1,6);
  }
 }else{contextShot(s);header();}
 if(page==Prologue||page==Epilogue){
  text(1146,48,"Tab  档案柜",14,cream,2);text(1235,48,"Esc  暂停",6,cream,2);
 }
 if(hit(1042,21,113,46)){pauseFor(Journal);return;}
 if(hit(1161,26,93,42)){pauseFor(Menu);return;}
 displayID=-1;showArtifact();if(page==Journal)return;
 if(pointed())photoStudy();
 if(!s&&page==Arrive&&p.beat==1&&label(488,461,162,photoBack()?"翻回正面    T":"看背面    T",'T')){
  flipPhoto();fx(0);updated=now;
 }
 Line line=speech();
 // Speech lives over the world. A tap during type-in completes exactly this line.
 int budget=1+int((now-started)/23);
 S q=line.say;
 while(*q&&budget-->0)rune(q);
 if(!*q)revealed=true;
 char run[256];int bytes=low(255,int(q-line.say));
 for(int i=0;i<bytes;i++)run[i]=line.say[i];
 run[bytes]=0;
 int lift=int((1-smooth(started,165))*5);
 S who=line.who;bool self=rune(who)==0x6211;
 who=line.who;bool written=rune(who)==0x7167;
 // Minimal dialogue rail; the world (and the object) keep most of the frame.
 gradient(0,465,W,255,deep,0,246);
 rect(0,551,W,169,deep,200);
 rect(72,551,1136,1,0x9c9685,113);
 text(76,584+lift,self?"我":line.who,self?12:11,self?paper:amber);
 if(self)text(124,583+lift,page==Examine&&p.beat==1?specialty[p.role]:roles[p.role],6,dim);
 int font=self?12:written?15:11;
 para(76,624+lift,1128,revealed?line.say:run,font,light,33);
 bool last=p.beat+1==beats(page);
 int candidate=acquisitionCandidate();
 bool receive=revealed&&candidate>=0&&!filed(candidate);
 S next=!revealed?"显示全文":receive?"收进档案柜":!last?"继续":page==Arrive?"查看现场":page==Examine?"动手核验":page==Deduction&&s<5?places[s+1]:page==Epilogue?"封存":"继续";
 if(pointed()&&!(p.choice&chairFlag))next="点选照片    1 / 2 / 3";
 if(!s&&page==Arrive&&!p.beat&&revealed)next="翻到背面";
 if(!s&&page==Deduction&&!p.beat&&revealed)next="展平折边";
 if(pointed()&&(p.choice&chairFlag)&&revealed)next="把发现告诉小砚";
 if(receive)rect(1003,661,207,40,paper,244);
 text(1194,687,next,14,receive?ink:cream,2);
 if(revealed&&!receive)diamond(1205,680,4,amber);
 if(p.beat&&hit(65,665,160,44,8)){go(page,p.beat-1);return;}
 if(p.beat)text(76,687,"‹   上一句",6,dim);

 if(take(advance())){
  if(pointed()&&!(p.choice&chairFlag)){revealed=true;return;}
  if(!revealed){revealed=true;updated=now;}
  else speakNext();
 }
}
static void transfer(){
 // Fade out from the previous scene, place the next shot under the dark
 // interval and fade in. Time is measured in milliseconds, not frame count.
 int s=p.station;U elapsed=now-cutTime;
 if(elapsed<250)contextShot(s);else {if(s==3)R::turnSeat(2);contextShot(s+1);}
 int alpha=elapsed<250?int(255*smooth(cutTime,250)):
           elapsed<=505?255:255-int(255*smooth(cutTime+505,410));
 rect(0,0,W,H,deep,alpha);
 if(elapsed>175&&elapsed<750){
  int light=low(256,low(int(elapsed-175)*4,int(750-elapsed)*4));
  rect(590,313,100,1,amber,light);
  text(640,368,places[s+1],3,cream,1);
  text(640,414,hours[s+1],0,amber,1,3);
 }
 if(elapsed>=915||advance()){
  p.station++;go(Arrive);fadeTime=now-460;
 }
}
static void stamp(){
 contextShot(5);rect(0,0,W,H,deep,171);
 printPhoto(65,126,601,401);
 if(label(1060,32,158,"档案柜    Tab",9)){pauseFor(Journal);return;}
 text(739,173,"展览即将开幕",3);
 text(741,219,"两份材料都将保留。你想怎么介绍她？",1,cream);
 if(label(739,285,463,"1     为《谁坐前排》一节恢复署名",'1')){
  p.ending=0;go(Epilogue);return;
 }
 if(label(739,346,463,"2     原样展出，另附记录征集口述",'2')){
  p.ending=1;go(Epilogue);return;
 }
 text(740,452,"这次选择会改变开展当天发生的事。",0,dim);
}
static void credits(){
 scene({-42,2.5f,14},{-53,4.8f,-24},.42f,.14f);
 gradient(0,0,1120,H,deep,252,0,false);
 if(label(1060,32,158,"档案柜    Tab",9)){pauseFor(Journal);return;}
 text(81,102,"拾 铎 社      /      已 归 档",0,amber,0,2);
 text(75,203,"第十三个座位",4);
 text(81,255,roles[p.role],1,amber);
 text(81,323,p.ending?"第二排的来电":"补上的名字",3);
 para(82,378,608,p.ending?"“我画得慢，麻烦你，先别挂电话。”":"“看得见。”\n我把椅子往旁边挪了半尺。",2,cream,38);
 if(webArchive){
  if(label(82,502,180,"回到档案室",13,true)||take(keyhit(27))){leaveCase();return;}
  if(label(469,502,180,"重选展签",'R')){go(Decision);return;}
 }else{
  if(label(82,502,180,"重选展签",13,true)){go(Decision);return;}
  if(label(469,502,180,"回到封面",27)){go(Cover);return;}
 }
 if(label(276,502,180,"换一个身份",'N')){pauseFor(Restart);return;}
 if((p.used&63)==63){
  S trace[]={"借展簿的骑缝里，多了一份给你的入社申请。","冲洗余下的半格，背后有人写着你的社员编号。","缺了铎舌的印章，影子里多了一颗移动的星。","信封里的印章，和奶奶笔记本第一页那枚一模一样。"};
  text(83,469,trace[p.role],0,amber);
 }
 text(82,631,"独立虚构作品    /    角色、研习班、合影与课堂均为剧情创作。",0,fog);
 text(82,667,"校园取景    Xiang-Sanshan   《风过木铎》v2     ·     CC BY 4.0",0,fog);
}
static void menu(){
 introScene();rect(0,0,W,H,deep,161);
 if(page==Guide){
  text(172,120,"现场手册",3);
  S key[]={"WASD   /   Shift","鼠标   /   方向键","Q   /   E   /   R","空格   /   回车","退格   /   Tab","Z   /   C   /   M","H   /   Esc"};
  S val[]={"移动，按住 Shift 快走","拖动或转向。按下 Q 可以缓缓转向线索。","对准标记，靠近后核对证物，回到推荐机位","推进对白。文字尚未播完时，先补全本句。","回看上一句，打开档案柜。F 固定对照，B 带回现场","按住放大，隐藏现场提示，切换声音","查看本题提示，暂停或返回"};
  for(int i=0;i<7;i++){text(173,198+52*i,key[i],1,amber);text(472,198+52*i,val[i],1,light);}
  if(label(175,578,196,"返回",13,true)||take(keyhit(27)))unpause();
 }else if(page==Restart){
  text(640,295,"重新选择身份？",3,cream,1);
  text(640,352,"选定身份后会替换本案的存档。其他案件单独保存。",1,light,1);
  if(label(432,406,198,"保留进度",27))unpause();
  if(label(650,406,198,"重新选择",13,true))go(Pick);
 }else{
  text(640,116,"暂停调查",3,cream,1);
  text(640,157,p.station?places[p.station]:"第一章    第十七格",0,dim,1);
  if(label(483,205,314,"返回现场",13,true))unpause();
  if(label(483,260,314,p.quick?"对白    /    整句显示":"对白    /    逐字显示",'D')){p.quick=!p.quick;slot.quick=p.quick;stored=host_save(&slot,sizeof slot);}
  if(label(483,315,314,enabled?"声音    /    开":"声音    /    关",'M')){enabled=!enabled;slot.muted=!enabled;stored=host_save(&slot,sizeof slot);}
  if(label(483,370,314,"操作说明",'H'))page=Guide;
  if(label(483,425,314,"重新选择身份",'N'))page=Restart;
  if(label(483,480,314,webArchive?"回到档案室":"回到封面",'G'))leaveCase();
  text(640,596,stored?"进度已保存在此设备":"存档写入失败，请保持本局开启",0,dim,1);
 }
}
#include "desk.h"
#include "folder.h"
#include "archive.h"
static bool animating(){
 if(!active)return true;
 if((filingID>=0&&now-filedAt<600)||page==Transfer||now-updated<480||int(noticeEnd-now)>0)return true;
 if(propMoving())return true;
 if(page==Walk)return Field::settling();
 if(page==Bench&&!p.station&&now-turnTime<355)return true;
 if(page==Bench&&p.station==4&&sel&&(now-roomTime<1400||now-turnTime<650))return true;
 return (page==Prologue||page==Arrive||page==Examine||page==Deduction||page==Epilogue)&&!revealed;
}
static void frame(){
 for(int k=1;k<256;k++)if(pressed[k]){updated=now;break;}
 bool back=keyhit(27)||keyhit(2);
 if(page!=Menu&&keyhit('M')){enabled=!enabled;persist();}
 if(page==Journal&&(keyhit(9)||back))unpause();
 else if((page==Menu||page==Guide||page==Restart)&&back)unpause();
 else if(page>=Prologue&&page<=Credit&&keyhit(9))pauseFor(Journal);
 else if(back&&page>=Prologue&&page<Credit)pauseFor(Menu);
 else if(back&&page==Pick){leaveCase();return;}
 if(page>=Prologue&&page<=Credit){
  if(pinnedItem>=0&&keyhit('B')){pinnedItem=-1;persist();}
  if(pinnedItem>=0&&page==Prologue&&hit(801,26,222,42))inspectCard(pinnedItem);
  if(pinnedItem>=0&&(p.station||page==Walk||page==Bench)&&page!=Prologue&&page!=Decision&&page!=Credit&&
   !(page==Bench&&(p.station==0||p.station==3||p.station==5))&&
   !(page==Walk&&overlayOff)&&hit(38,98,309,228)){inspectCard(pinnedItem);}
 }
 Page before=page;
 switch(page){
  case Cover:cover();break;case Pick:pick();break;
  case Prologue:case Arrive:case Examine:case Deduction:case Epilogue:talk();break;
  case Walk:observe();break;case Transfer:transfer();break;case Bench:work();break;
  case Decision:stamp();break;case Credit:credits();break;
  case Journal:notebook();break;case Menu:case Restart:case Guide:menu();break;
 }
 if(before==page&&page>=Prologue&&page<=Credit&&
    !((page==Prologue||page==Arrive||page==Examine||page==Deduction)&&displayID>=0&&(!filed(displayID)||!p.station)))pocketView();
 if(before==page&&page==Bench&&slot.beat!=packedStep())persist();
 if(!active){host_capture(mode==Explore?(Field::roam?2:1):0);return;}
 if(before==page&&page!=Transfer&&page!=Menu&&page!=Journal&&page!=Restart&&page!=Guide){
  int amount=int((1-smooth(fadeTime,315))*(dolly?0:page==Arrive||page==Examine?175:92));
  if(amount>0)rect(0,0,W,H,deep,amount);
 }
 filingOverlay();notify();score();host_capture(page==Walk);
}
}
