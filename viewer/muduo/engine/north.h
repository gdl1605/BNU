// Every route persists independently of the other two cases. The same
// spatial tests, page manipulations and dialogue run on native and WebGL.
#pragma once
#include "north_story.h"
#include "north_art.h"
namespace North {
enum Page {Room,Opening,Role,Mail,Letter,Fieldwork,Record,Parallax,Branch,Compass,Reverse,
           Rubbing,People,Finding,Order,Landing,Reveal,Write,Ending};
enum Modal {None,Journal,Hint,Pause,Reset};
struct SaveData {
 int magic,page,role,letter,beat,site,visited,done,muted,rotation,trace,notes,answer,choice;
 int deck[4],count,special,first,marked,seal,spare;
};
static_assert(sizeof(SaveData)==96);
constexpr int stamp=0x4e4f5236;
static SaveData p{},saved{};
static bool active,exists,written=true,guide,showSheet,verso;
static Modal modal=None;
static U began,changed,lastStep,guideTime,turnAt,fileAt;
static int sheet,columns,other,hintLevel,filing;
static float oldTurn;
static bool outdoor(){return p.page==Fieldwork||p.page==Record||p.page==Landing;}
static bool walking(){return p.page==Fieldwork&&modal==None;}
static int screen(){return p.page+int(modal)*22;}
static bool awake(){return now-changed<1050||now-began<1200||int(noticeEnd-now)>0||now-fileAt<710||
 (walking()&&(guide||Field::settling()||Field::moving));}
static bool valid(const SaveData& q){
 if(q.magic!=stamp||q.page<Letter||q.page>Ending||q.role<0||q.role>3||q.letter<0||q.letter>1||
    q.beat<0||q.beat>=8||(q.notes&~15)||(q.muted&~1)||q.site<0||q.site>4||(q.visited&~15)||(q.done&~7)||
    (q.rotation&~3)||(q.trace&~7)||(q.special&~15)||q.count<0||q.count>4||
    (q.choice&~1)||(q.answer&~3)||(q.first&~3)||(q.marked&~3)||(q.seal&~1))return false;
 int used=0;
 for(int i=0;i<q.count;i++){
  int k=q.deck[i];if(k<0||k>3||(used&(1<<k)))return false;used|=1<<k;
 }
 if((q.page==Record&&q.site>=4)||(q.page==Finding&&q.site>3))return false;
 if(q.page==Letter&&q.site>1)return false;
 if(q.page==Reverse)for(int i=0;i<q.count;i++)if(q.deck[i]>2)return false;
 return q.page!=Reverse||q.count<=3;
}
static void save(){
 if(p.page<Letter)return;
 p.magic=stamp;p.muted=!enabled;
 saved=p;exists=true;written=host_save(&p,sizeof p)!=0;
}
static void sound(){
 if(!enabled){Seat::closeMusic();return;}
 int track=p.page==Ending?2:p.page>=Fieldwork&&p.page<=Landing?1:4;
 if(music!=track){host_sound(raw+songs[track]);music=track;}
 host_fx(outdoor()&&modal==None?raw+foley[5]:nullptr,1);
}
static void touch(){click=false;changed=now;save();}
static void go(int page){
 began=changed=now;noticeEnd=0;click=false;modal=None;guide=false;
 p.page=page;p.beat=0;p.answer=0;p.count=0;hintLevel=0;save();
}
static void open(){
 Seat::active=false;active=true;Field::roam=false;Field::cancelAim();Field::lastFrame=0;
 exists=host_load(&saved,sizeof saved)&&valid(saved);if(exists)enabled=!saved.muted;
 p={};p.role=Seat::hasSlot?Seat::slot.role:0;written=true;R::turnSeat(0);filing=-1;go(Room);
}
static void returnToArchive(){
 if(webArchive)host_quit();else open();
}
static void leave(int which){
 active=false;click=false;host_capture(0);host_sound(nullptr);music=-1;
 Seat::boot();
 if(which==3)Seat::legacy(false);
 if(which==4)Seat::legacy(true);
}
static float ease(U start,U duration){return Field::ease(clampf(float(now-start)/duration,0,1));}
static void desk(float t){
 V3 a={500.66f,1.49f,-244.56f},b={501.46f,1.04f,-247.65f};
 V3 c={501.52f,1.46f,-245.99f},d={501.80f,.86f,-246.88f};
 Seat::scene(a+(c-a)*t,b+(d-b)*t,.413f+.071f*t,1.f);
}
static void modalTo(Modal next){
 modal=next;guide=false;Field::lastFrame=0;noticeEnd=0;click=false;changed=now;
 if(next==Journal){verso=false;sheet=p.site>3?3:p.site;columns=1;other=sheet?0:1;Seat::fx(2);}
 if(next==Hint)hintLevel=0;
}
static bool proceed(){return take(Seat::advance());}
static void fail(S reason){flash(reason,3400);Seat::fx(2);touch();}
static void top(S chapter,S title){
 gradient(0,0,900,130,black,220,0);
 text(51,48,chapter,0,ochre,0,2);text(49,92,title,3,ivory);
}
static void chat(S name,S message,S next,bool personal=false){
 gradient(0,408,W,155,black,0,211);rect(0,563,W,157,black,233);
 text(94,554,name,11,ochre,0,2);rect(65,540,14,2,ochre);
 para(94,603,1089,message,personal?12:11,ivory,34);
 if(p.beat)text(94,683,"‹   上一句",14,dust);
 text(1178,683,next,14,hover(840,645,400,70)?ochre:ivory,2);
 diamond(1195,677,4,ochre);
}
static bool rewind(){
 if(p.beat&&hit(70,650,195,64,8)){--p.beat;touch();return true;}
 return false;
}
static void resumeCase();
static void lobby(){
 if(webArchive){host_quit();return;}
 desk(0);gradient(0,0,693,H,black,255,0,false);
 text(76,105,"木 铎 疑 声     /     海 淀 校 园",0,ochre);
 text(71,181,"拾铎社档案室",4,ivory,0,3);
 text(77,226,exists?"那份折图还压在绿灯底下。":"桌面上，摊着一张没有指北针的地图。",1,dust);
 if(tab(77,287,362,exists?(saved.page==Ending?"查看地图尾声":"继续调查    没有北方的地图"):"打开    没有北方的地图",13,true,58,2)
    ||take(keyhit('1')||(pressed[1]&&hover(807,460,284,90)))){
  if(exists)resumeCase();else{Seat::fx(2);go(Opening);}return;
 }
 if(tab(77,368,280,"合影    /    第十三个座位",'2')||hit(681,483,116,61)){leave(2);return;}
 if(tab(77,426,280,"磁带    /    新馆门口见",'3')||hit(789,437,56,28)){leave(3);return;}
 if(tab(77,484,136,"校园漫游",'G')){leave(4);return;}
 if(exists&&tab(221,484,136,"重开地图案",'N'))modalTo(Reset);
 text(77,645,"1    地图       2    合影       3    磁带",0,ivory);
 if(tab(1100,635,128,"退出游戏",27))host_quit();
}
static void first(){
 desk(ease(began,980));
 if(p.beat>=1){
  rect(0,0,W,H,black,92);book(0,p.beat==1?ease(changed,640):1.f);
  rect(427,162,430,50,night,211);text(642,197,"拾铎社    /    校园写生卡    ·    两张主楼",0,ivory,1,3);
 }
 if(!p.beat)chat("小砚",opening[0].line,"拿起折图");
 else chat(opening[p.beat].name,opening[p.beat].line,p.beat==3?"接下调查":"继续",p.beat==1);
 if(rewind())return;
 if(proceed()){
  if(p.beat==3){go(Role);return;}
  if(!p.beat)Seat::fx(7);
  ++p.beat;touch();
 }
}
static void roles(){
 desk(1);gradient(0,0,1000,H,black,256,0,false);rect(0,0,W,H,black,94);
 top("入 社 登 记","今天，你带了什么？");
 for(int i=0;i<4;i++){
  int y=149+i*119;bool sel=p.role==i||hover(48,y,641,107);
  rect(48,y,641,106,sel?pine:night,sel?235:182);
  if(sel)rect(48,y,3,106,ochre);
  text(75,y+39,number(i+1,2),0,ochre);text(123,y+40,Seat::roles[i],2,ivory);
  text(657,y+40,tools[i],14,jade,2);text(74,y+79,occupations[i],14,dust);
  if(hit(48,y,641,107,'1'+i)||take(keyhit(13)&&p.role==i)){
   p.role=i;Seat::fx(6);go(Mail);return;
  }
 }
 if(keyhit(38)||keyhit(40))p.role=(p.role+(keyhit(38)?3:1))%4;
 int role=p.role;
 for(int i=0;i<4;i++)if(hover(48,149+119*i,641,107))role=i;
 carried(0,role,857,273,345);
 text(50,678,Seat::hasSlot?"已标出上次调查的身份，仍可自由选择。":"用数字键选择，或点击随身物。",0,dust);
}
static void mail(){
 desk(1);rect(0,0,W,H,black,144);
 top("序 章     /     来 信","两封委托，先回哪一封？");
 for(int i=0;i<2;i++){
  int x=89+i*569,y=161-(hover(x,153,531,422)?7:0);
  stock(x,y,530,410,i?0xf5e8c9:0xe3e5d8);
  text(x+35,y+59,requests[i],3,pen);text(x+494,y+54,i?"温岚":"编辑部",1,red,2);
  dotline(x+36,y+86,460);
  para(x+36,y+125,457,letters[i],i?10:1,i?blue:pen,31);
  if(tab(x,595,530,i?"2     接下寻路委托":"1     接下校图委托",'1'+i,hover(x,y,530,410))||hit(x,y,530,410)){
   p.letter=i;p.site=i;go(Letter);Seat::fx(1);return;
  }
 }
 text(640,684,"两条路线都能查完整件事。选定委托后自动保存。",0,dust,1);
}
constexpr V3 aims[]={{-20,12,-92},{-20,12,-92},{-111.8f,1.62f,-271.f},{-166.5f,1.34f,-242.38f},{-166.5f,1.34f,-242.38f}};
constexpr V3 positions[]={{-46,0,11},{-63,0,11},{-112,0,-264.7f},{-166.5f,0,-236.8f},{-166.5f,0,-237.9f}};
static V3 startPoint(int i){
 if(i<2)return {-54.5f,0,11};
 if(i==2)return {-116,0,-264.7f};
 if(i==3)return {-160.f,0,-233.f};
 return {-158.f,0,-237.9f};
}
static void locate(V3 eye){
 int i=p.site;eye.y=Field::ground(eye.x,eye.z)+1.67f;
 Field::cam.look(eye,aims[i],.59f);Field::lastFrame=0;Field::cancelAim();
 guide=Field::moving=Field::lensMoving=Field::heightMoving=false;lastStep=now;
}
static void travel(int i,bool keep=false){
 p.site=i;showSheet=true;go(Fieldwork);
 if(!keep)locate(startPoint(i));else Field::lastFrame=0;
 Seat::fx(1);
}
static void resumeCase(){
 p=saved;enabled=!p.muted;changed=began=now;modal=None;filing=-1;
 oldTurn=float(p.rotation);turnAt=now-700;showSheet=true;
 if(p.page==Fieldwork)locate(p.site<2&&p.visited?positions[1-p.site]:startPoint(p.site));
 if(p.page==Record)locate(positions[p.site]);
 click=false;
}
static void request(){
 desk(1);rect(0,0,W,H,black,98);
 carried(p.site,p.role,324,119,631);
 S lines[2][2]={{"编辑说，长椅这张要是还想印，就得把木铎移到另一边。","先让我站到他画图的地方。长椅在手边，门厅和木铎都要看得见。"},
  {"温岚说她把手机收起来的时候，木铎居然跑到门厅右边去了。","从车位旁对一下。隔着一条路，木铎能跑多远？"}};
 chat(p.beat?"我":"小砚",lines[p.letter][p.beat],p.beat?"收好委托，去广场":"查看图卡",p.beat);
 if(rewind())return;
 if(proceed()){if(p.beat)travel(p.letter);else{p.beat++;touch();Seat::fx(0);}}
}
static void file(int id){filing=id;fileAt=now;Seat::fx(1);}
static void field(){
 int i=p.site;
 V3 dest=positions[i],aim=aims[i];
 if(click&&keyhit('R')){locate(startPoint(i));changed=now;}
 if(keyhit('B'))showSheet=!showSheet;
 if(keyhit('Q')){
  guide=!guide;guideTime=now;
  if(guide){Field::focusOn(aim);Seat::fx(2);}else Field::cancelAim();
 }
 if(held['W']||held['S']||held['A']||held['D']||held[37]||held[39]||held[38]||held[40])guide=false;
 if(modal==None){
  U dt=Field::lastFrame?low(100,int(now-Field::lastFrame)):0;
  Field::move();
  if(guide&&now-guideTime>270){
   V3 d=dest-Field::cam.eye;d.y=0;
   float length=length3(d),k=clampf(.004f*dt/(length+.0001f),0,1);
   V3 old=Field::cam.eye;
   if(length>.035f)Field::slide(d.x*k,d.z*k);
   if(!Field::focusing)Field::aim(aim);
   Field::moving=Field::distance(old,Field::cam.eye)>.001f;
   if(length<=.04f||(!Field::moving&&dt>0&&now-guideTime>350)){
    guide=false;
    if(length>.25f)flash("前面有障碍。按 R 回到起点，再沿步道走。");
   }
  }
  if(Field::moving&&now-lastStep>(held[16]?302u:460u)){Seat::fx(8);lastStep=now;}
 }
 auto& camera=Field::cam;V3 here=camera.eye;
 Seat::world(camera,i<2?.96f:i==2?.78f:i==3?.69f:.45f);
 int xx,yy,dx,dy;float dist=Field::distance(here,dest);
 bool aligned=camera.project(aim,xx,yy)&&diff(xx-640)<388&&diff(yy-360)<230;
 bool par=true;
 if(i<2){
  int bx,by,px1,py1;
  par=camera.project({-44.4f,6,-11.6f},bx,by)&&camera.project({0,9,-100},px1,py1)
   &&bx>=18&&bx<1262&&px1>=18&&px1<1262&&(i?bx>px1+45:bx<px1-45);
 }
 bool ready=dist<(i<2?3.6f:2.15f)&&aligned&&par;
 if(camera.project({dest.x,Field::ground(dest.x,dest.z)+.12f,dest.z},dx,dy)&&dist>2.2f&&dx>30&&dx<1250&&dy<575){
  diamond(dx,dy,15,night,185);diamond(dx,dy,9,ochre);diamond(dx,dy,5,night);
 }
 if(i==4&&Field::distance(here,{-157.5f,0,-241})<3.1f)ready=false;
 gradient(0,0,765,130,black,216,0);
 text(46,46,locations[i],14,ochre);text(46,82,tasks[i],2,ivory);
 if(showSheet)carried(low(i,3),p.role,76,376,289);
 gradient(0,535,W,185,black,0,238);
 if(i<2)text(48,601,i?"木铎在门厅右侧   /   向车位靠近":"木铎在门厅左侧   /   长椅在右",0,ivory);
 else text(48,601,i==2?"门洞、奇石、竹丛":i==3?"黑板下的领用登记":"实心星画在讲台一侧",0,ivory);
 int metres=int(dist+.5f);
 text(49,657,guide?"循图行走中    Q  停下":ready?"取景已吻合":!aligned?"转向图中的景物":"沿图找机位",1,ready?jade:ivory);
 if(!ready){
  text(312,656,number(metres),1,ochre,2);text(320,656,"米",0,dust);
  V3 delta=dest-here;
  text(375,656,dot(delta,camera.r)>1?"向右":dot(delta,camera.r)<-1?"向左":dot(delta,camera.f)<0?"向后":"向前",0,ochre);
 }
 text(1215,657,ready?"B   收放图卡      E   核对现场":"WASD   移动      Q   循图走      R   复位",1,ivory,2);
 if(take(keyhit(69)||keyhit(1))){
  if(!ready){
   if(dist<2.2f){Field::focusOn(aim);flash("站位很近了，抬头看一看。");}
   else {guide=true;guideTime=now;Field::focusOn(aim);flash("正在循图靠近，按方向键可接管。",1500);}
  }else{
   guide=false;Field::cancelAim();Seat::fx(3);
   if(i==4){go(Reveal);return;}
   p.visited|=1<<i;go(Record);
  }
 }
}
static void record(){
 int i=p.site;
 Seat::world(Field::cam,i<2?.96f:i==2?.78f:.69f);
 if(i==2)print(i,776,219-int(42*ease(began,440)),428);
 else carried(i,p.role,87,208-int(42*ease(began,440)),433);
 S line[]={"木铎在左边。看得见右手边的长椅，旗杆还在远处。","木铎换到右边了。远处的门厅还在同一片屋檐下。","我按图走到了曦园。门洞一边是窗格，另一边有石头和竹子。","讲台边的领卡簿只剩最后一张空白页。手指摸上去，一道一道的。"};
 S extra[]={"长椅这张的左边有颗空心星，右沿有半个车轮。","车位这张左沿有半个车轮，右沿有半片竹叶。","纸背多了一句。走进园子，回头再读一遍。","把空白页借出来吧。登记时，笔尖也许透过上页留下了什么。"};
 S next[]={"另一幅图的机位","另一幅图的机位","展开曦园图","检查压痕"};
 chat(!p.beat?"我":p.beat==1?tools[p.role]:"小砚",!p.beat?line[i]:p.beat==1?remarks[i][p.role]:extra[i],p.beat<2?"继续":i<2&&p.visited==3?"对照两幅画":next[i],p.beat==0);
 if(rewind())return;
 if(proceed()){
  if(p.beat<2){++p.beat;p.special|=1<<i;touch();return;}
  file(i);
  if(i<2){if(p.visited==3)go(Parallax);else travel(1-i,true);}
  else if(i==2){p.rotation=1;oldTurn=1;turnAt=now-800;go(Compass);}
  else go(Rubbing);
 }
}
static void result(int k){
 p.done|=1<<k;go(Finding);Seat::fx(4);
}
static void parallax(){
 desk(1);rect(0,0,W,H,black,153);top("第 一 章    /    两 座 主 楼","编辑等你回信。该删哪一张？");
 for(int i=0;i<2;i++)print(i,88+i*576,151,525);
 S choices[]={"删掉长椅那张","两张都留下","删掉车位那张"};
 for(int i=0;i<3;i++)if(tab(88+i*381,537,348,choices[i],'1'+i,p.answer==i+1)){
  p.answer=i+1;Seat::fx(6);touch();
 }
 S reason[]={"先选一个暂定意见，再从两条理由里找出你的依据。","若擦掉这一幅，右侧有长椅的机位该怎么解释？","你是怎么核验的？","车位旁的现场，恰好能看见这一幅的左右关系。"};
 rect(79,595,720,42,night,203);text(87,626,reason[p.answer],1,ivory);
 if(p.answer==2){
  if(tab(88,649,535,"4    主楼的门厅换过位置",'4'))fail("同一天下午，哪一件事是你亲自做过的？");
  if(tab(651,649,546,"5    我走了几步，近处的木铎就换了边",'5')){result(0);return;}
 }
}
static void fork(){
 desk(1);rect(0,0,W,H,black,145);top("第 二 章    /    折 页 的 两 面","接着查哪一边？");
 for(int i=0;i<2;i++){
  int x=98+570*i;bool checked=p.done&(2<<i);
  print(i+2,x,151,502,false);
  rect(x-8,445,519,108,black,208);text(x+6,486,i?"她的铅笔":"向左走",3,ivory);
  text(x+6,527,i?"讲堂旁的领卡簿，还能认出谁的名字？":"纸条让我回头。站在哪里，左右才对得上？",1,dust);
  if(tab(x,573,502,checked?"已核对    /    查看笔记":i?"2    去敬文讲堂旁":"1    去曦园",'1'+i,!checked&&(p.done!=1||i==p.letter))){
   if(checked){modalTo(Journal);sheet=i+2;}
   else{if(!p.first)p.first=i+2;travel(i+2);}return;
  }
 }
 text(640,681,"两条线可以交换次序。每查完一处，都会回到这里。",0,dust,1);
}
static void compass(){
 Seat::scene({-111,1.7f,-264.7f},{-111,1.7f,-271},.49f,.78f);
 gradient(625,0,655,H,black,0,236,false);board(811,77,405,572);
 text(842,128,"向左走",3,ivory);
 para(842,170,339,"把画转正，让图上的门洞和眼前的门洞落在同一边。",1,dust,31);
 float q=oldTurn+(p.rotation-oldTurn)*ease(turnAt,285);
 rotateCard(2,1015,370,267,q*1.57079633f);
 for(int k=0;k<2;k++)if(tab(839+180*k,515,165,k?"向右转    →":"向左转    ←",k?39:37)){
  int d=k?1:-1;
  p.rotation=(p.rotation+d+4)%4;oldTurn=float(p.rotation-d);turnAt=now;Seat::fx(0);touch();return;
 }
 if(tab(839,576,345,"记下这个方向",13,true)){
  if(p.rotation)fail("对照地面和门洞。石头在门洞的哪一边？");
  else{go(Reverse);Seat::fx(7);}
 }
}
static void reverse(){
 Seat::scene({-111,1.7f,-264.7f},{-111,1.7f,-271},.49f,.78f);
 gradient(0,363,W,357,black,0,249);
 rect(0,490,W,230,black,208);
 text(62,536,"走进月洞门，再转身看这排景物。此时从左到右的次序是？",2,ivory);
 S tokens[]={"奇石","月洞门","竹丛"};
 for(int i=0;i<3;i++){
  bool used=false;for(int k=0;k<p.count;k++)used|=p.deck[k]==i;
  if(tab(64+i*198,572,182,tokens[i],'1'+i,used)&&!used&&p.count<3){p.deck[p.count++]=i;Seat::fx(6);touch();}
 }
 for(int i=0;i<3;i++){
  int x=70+i*197;
  text(x,676,i<p.count?tokens[p.deck[i]]:"待填",10,i<p.count?ochre:dust);
  if(i!=2)text(x+125,674,"→",1,dust);
 }
 if(tab(773,573,151,"撤回一步",8)&&p.count){--p.count;touch();}
 if(tab(942,573,262,"验证回头的顺序",13,true)){
  if(p.count!=3)fail("先依次选出三个景物。");
  else if(p.deck[0]==2&&p.deck[1]==0&&p.deck[2]==1)result(1);
  else{p.count=0;fail("石头夹在中间。试着背过身，想想哪只手离竹子更近。");}
 }
}
static void rub(){
 desk(1);rect(0,0,W,H,black,84);
 stock(99,114,640,498);
 text(153,184,"周末课堂    /    写生卡领用簿",2,pen);
 text(681,184,"存根",1,red,2);
 dotline(151,206,522);
 S lines[]={"周梨     四年二班      领卡四张","温岚     外地来访教师     收图一份","试走人签字                  温岚"};
 for(int i=0;i<3;i++){
  int y=235+96*i;
  bool found=p.trace&(1<<i),over=hover(141,y,544,83);
  if(found){
   for(int j=0;j<63;j++){
    unsigned b=unsigned(j+1)*117329u;
    rect(153+int(b%12),y+8+j,494+int(b%17),1,pen,17+int(b%20));
   }
   text(177,y+47,lines[i],7,pen);
  }else{
   for(int k=0;k<8;k++)stroke(172+k*46,y+44,191+k*46,y+39,0xa6a08c,over?125:50,1);
   text(674,y+47,number(i+1),1,red,2);
  }
  dotline(151,y+81,522);
  if(!found&&(hit(141,y,544,83,'1'+i)||take(held[1]&&over))){
   p.trace|=1<<i;Seat::fx(6);touch();
  }
 }
 text(145,573,"影印副本   ·   保留原件",0,blue);
 board(779,114,432,498);
 text(818,182,"她的铅笔",3,ivory);
 para(818,243,342,"小砚把空白页放在侧光下。你慢慢挪动灯，纸上几道浅沟清晰起来。",2,ivory,37);
 para(818,385,334,"在左页逐行扫过压痕，或按 1、2、3。对照姓名后面的动词。",1,dust,33);
 if(tab(817,521,350,p.trace==7?"比对领用和签收记录":"确认记录",13,p.trace==7)){
  if(p.trace!=7)fail("三行都有笔迹，试试还没照过的地方。");else go(People);
 }
}
static void people(){
 desk(1);rect(0,0,W,H,black,145);
 top("第 二 章    /    她 的 铅 笔","谁拿走了四张空白卡，谁试走了这条路？");
 stock(78,190,541,347);
 text(119,256,"周末课堂   /   领卡存根",2,pen);
 dotline(116,278,440);
 text(119,333,"领卡四张    周梨    四年二班",7,blue);
 text(119,392,"收图一份    温岚    来访教师",7,blue);
 text(119,452,"试走人签字    温岚",7,pen);
 text(688,215,"领卡人",1,ochre);text(944,215,"试走人",1,ochre);
 for(int i=0;i<2;i++)for(int j=0;j<2;j++){
  int k=i*2+j;
  if(tab(684+i*254,245+j*72,225,j?"温岚":"周梨",'1'+k,p.marked&(1<<i)&&((p.answer>>i)&1)==j,57,2)){
   p.answer=(p.answer&~(1<<i))|(j<<i);p.marked|=1<<i;Seat::fx(6);touch();
  }
 }
 if(tab(684,479,480,"把两个人写进调查笔记",13,true)){
  if(p.marked!=3)fail("左右两栏各选一人。");
  else if(p.answer!=2)fail("把“领卡”和“收图”分开看，试走的人签了自己的名字。");
  else result(2);
 }
}
static void finding(){
 int k=p.site<2?0:p.site-1;
 if(!k)desk(1);
 else if(k==1)Seat::scene({-111,1.7f,-264.7f},{-111,1.7f,-271},.49f,.70f);
 else Seat::scene({-160,1.7f,-226},{-160,5,-252},.52f,.68f);
 if(!k){rect(0,0,W,H,black,135);book(0,ease(began,590));}
 if(k==1) {
  rect(57,152,292,87,night,215);text(78,186,"回望时的次序",0,ochre);
  text(78,220,"竹丛     奇石     月洞门",1,ivory);
 }
 S insights[]={"我退回了红笔校样。那张纸要是只剩一幅主楼，温岚就没法知道自己走对了。","她把每次转向后的景色画在下一折上。要是把整张图铺开，反倒找不到北。","我一直以为，大人领了图卡，画给第一次来的孩子看。可签字的这一栏……"};
 S replies[]={"车轮对车轮，竹叶对竹叶。我们还差后面两幅画的来历。","上面写着，顺着半截粉笔找下一幅。另一边是竹叶，和车位那张能对上。","温老师收到了图，还签了试走记录。得把四张卡接起来，才能知道她到底去了哪儿。"};
 chat(p.beat?"小砚":"我",p.beat?replies[k]:insights[k],p.beat?(p.done==7?"回档案室拼图":"选择调查方向"):"继续",!p.beat);
 if(rewind())return;
 if(proceed()){
  if(!p.beat){++p.beat;touch();}
  else{Seat::fx(7);go(p.done==7?Order:Branch);}
 }
}
static int idx(int slot){constexpr int perm[]={2,0,3,1};return perm[slot];}
static void order(){
 desk(1);rect(0,0,W,H,black,177);top("第 三 章    /    把 路 接 起 来","按温岚走过的顺序，把四张卡折回去。");
 S ends[]={"长椅边","车位旁","曦园门洞","讲堂台阶"};
 for(int i=0;i<4;i++){
  int id=idx(i),x=62+i*296,n=0;
  for(int j=0;j<p.count;j++)if(p.deck[j]==id)n=j+1;
  int y=159-(!n&&hover(x-8,134,268,228)?7:0);
  print(id,x,y,254,false);
  if(n){rect(x-7,y-7,268,153,black,161);text(x+127,y+88,number(n,2),3,ivory,1);}
  rect(x-7,312,268,43,black,216);
  text(x+20,341,number(i+1),0,ochre);text(x+129,341,ends[id],1,ivory,1);
  if(hit(x-7,134,269,242,'1'+i)&&!n&&p.count<4){
   p.deck[p.count++]=id;Seat::fx(0);touch();
  }
 }
 for(int i=0;i<4;i++){
  int x=70+i*285;
  if(i<p.count){
   picture(p.deck[i],x,415,285,157);
   if(hit(x,415,285,157)){p.count=i;touch();}
  }else{rect(x,415,285,157,night,140);edge(x,415,285,157,0x847e68);text(x+133,500,number(i+1,2),2,ochre,1);}
 }
 text(654,645,"看纸边的半个图案。",0,ivory,1);
 if(tab(64,614,169,"撤回一步",8)&&p.count){--p.count;touch();}
 if(tab(251,614,169,"清空",'C')){p.count=0;touch();}
 if(tab(884,614,320,"沿这条路试走",13,true)){
  if(p.count<4)fail("每幅图只用一次。空心星是起笔的地方。");
  else{
   for(int i=0;i<4;i++)if(p.deck[i]!=i){
    fail(!i?"起笔处是一颗空心星。":"这两页接不上，看看撕口两侧缺了哪半个图案。");return;
   }
   Seat::fx(7);go(Landing);
  }
 }
}
static void landing(){
 Seat::scene({-160,1.7f,-226},{-160,5,-252},.52f,.52f);
 gradient(0,345,W,375,black,0,252);
 // The sender marked the last stair beside the blackboard, not the hall door.
 print(3,815,317,385,false);
 text(62,602,"最后那颗星，究竟画在哪一级台阶上？",2,ivory);
 if(tab(60,632,280,"1    讲堂正门",'1'))fail("把星连到头顶的景物。它对着门牌，还是黑板？");
 if(tab(352,632,302,"2    露天讲台",'2',false)){travel(4);return;}
}
static void reveal(){
 Seat::scene({-166.5f,1.7f,-237},{-166.5f,1,-242},.59f,.45f);
 if(p.beat>=1&&p.beat<=6){
  int y=93+int(40*(1-ease(changed,340)));
  stock(305,y,678,353);
  for(int j=0;j<6;j++)dotline(353,y+80+j*42,570);
  auto &row=reunion[p.beat];
  text(359,y+68,row.name,1,red);
  para(362,y+150,555,row.line,7,p.beat<4?blue:pen,42);
  Seat::badge(885,y+280);
 }
 auto& row=reunion[p.beat];
 bool note=p.beat==1||p.beat==3||p.beat>=4&&p.beat<=6;
 chat(row.name,note?(p.beat<4?"纸袋背面   ·   周梨写给温老师":"回信   ·   温岚写给周梨"):row.line,p.beat==7?"替她画一张":"继续",p.beat==2);
 if(rewind())return;
 if(proceed()){
  if(p.beat<7){p.beat++;touch();Seat::fx(0);}
  else go(Write);
 }
}
static void writeCard(){
 desk(1);rect(0,0,W,H,black,130);top("尾 声    /    换 你 带 路","新来的同学站在门前，背对讲堂。该往哪边走？");
 print(3,88,184,538,false);
 text(89,541,"这张卡画的是面对讲堂时的样子。",1,ivory);
 text(89,580,"她刚从门里出来，想去旁边的露天课堂。",1,dust);
 for(int i=0;i<2;i++)if(tab(704+245*i,187,223,i?"向右走    →":"←    向左走",'1'+i,p.answer==i+1,61,2)){
  p.answer=i+1;Seat::fx(6);touch();
 }
 if(p.answer){
  rect(696,481,486,61,night,219);
  stock(702,293,474,166);text(740,337,"出门以后",1,pen);
  int k=p.answer==2?1:-1;
  stroke(933,414,933,371,red);stroke(933,414,933+120*k,414,red);
  for(int j=-1;j<=1;j+=2)stroke(933+120*k,414,933+105*k,414+j*11,red);
  if(p.answer==1)text(939,518,"她照着卡走，黑板离她越来越远了。",1,ivory,1);
  else {
   text(937,518,"走到了。这张卡，寄给谁？",2,ivory,1);
   for(int i=0;i<2;i++)if(tab(702+245*i,566,223,i?"送给温老师":"留给下一位",'3'+i)){
    p.choice=i;p.seal=1;Seat::fx(4);go(Ending);return;
   }
  }
 }
}
static void ending(){
 desk(0);gradient(0,0,939,H,black,256,0,false);rect(0,0,712,H,black,116);
 text(76,96,"拾 铎 社     /     案 卷 归 档",0,ochre,0,3);
 text(71,178,p.choice?"下一堂课":"明天还在吗",3,ivory);
 para(77,246,548,after[p.choice],2,ivory,39);
 text(76,457,echoes[p.role],1,jade);
 if(p.notes==15){
  stock(822,260,377,246);
  text(853,309,"拾铎社   /   下一件藏品",0,red);
  dotline(852,335,312);
  text(853,388,"第九只箱",8,pen,0,6);
  text(854,443,"装箱簿上，只有八个编号。",1,blue);
  Seat::badge(1130,448);
 }
 if(Seat::hasSlot&&Seat::slot.page==Seat::Credit){
  text(77,504,"合影来信    /    那枚缺了铎舌的印章，也盖在这张卡背后。",0,ochre);
 }
 if(tab(77,569,241,"回到档案室",13,true)){returnToArchive();return;}
 if(tab(333,569,192,"重新寄卡",'N'))go(Write);
 text(78,664,"故事、写生卡与人物为虚构。校园取景源自《风过木铎》v2 与共建模型。",0,dust);
}
static int accessible(){
 int mask=p.visited|(1<<p.letter);
 if(p.page>=Fieldwork)mask|=3;
 if(p.page>=Branch||(p.done&1))mask=15;
 return mask;
}
static int nextCard(int id,int delta){
 for(int i=0;i<4;i++){id=(id+delta+4)%4;if(accessible()&(1<<id))return id;}
 return id;
}
static void journal(){
 desk(1);rect(0,0,W,H,black,175);
 text(57,74,"调查笔记",3,ivory);
 text(235,74,Seat::roles[p.role],1,ochre);
 if(tab(1042,42,177,"合上    Tab",9)){modalTo(None);return;}
 for(int i=0;i<4;i++){
  if(!(accessible()&(1<<i)))continue;
  if(tab(60+i*209,111,195,mapNames[i],'1'+i,sheet==i)){
   if(columns==2&&i==other)other=sheet;
   sheet=i;verso=false;Seat::fx(0);
  }
 }
 if((accessible()&3)==3&&tab(966,111,252,columns==1?"并排比较    F":"单页细读    F",'F')){
  columns=3-columns;verso=false;other=nextCard(sheet,1);Seat::fx(0);
 }
 if(columns==1){
  if(!verso)print(sheet,75,212,598);
  else{
   stock(68,205,612,376,0xebdfc3);
   text(101,250,"拾铎社   /   卡片背面",14,red);
   for(int i=0;i<6;i++)dotline(103,278+i*43,523);
   para(106,316,511,margins[sheet],7,blue,43);
   text(103,541,"铅笔字   ·   未署名",0,pen);
   S fragment[]={"第","九","只","箱"};
   edge(578,478,68,68,red);text(612,526,fragment[sheet],8,red,1);
  }
  if((p.visited&(1<<sheet))&&tab(500,599,181,verso?"翻回正面   T":"翻看背面   T",'T')){
   verso=!verso;p.notes|=1<<sheet;Seat::fx(0);touch();
  }
  stock(721,192,496,411);
  text(754,240,(p.visited&(1<<sheet))?"现场记录":"待核对的写生卡",2,red);
  dotline(752,260,424);
  para(755,303,426,verso?marginClues[p.role]:original[sheet],10,blue,30);
  if(p.special&(1<<sheet)){
   text(756,475,tools[p.role],0,red);
   para(756,511,422,remarks[sheet][p.role],1,pen,26);
  }
 }else{
  for(int k=0;k<2;k++){
   int id=k?other:sheet,x=69+k*580;
   print(id,x,219,540);
   text(x,596,p.visited&(1<<id)?"已到现场":"尚待核对",0,jade);
  }
  if(tab(809,563,169,"‹   上一张",37)||tab(992,563,176,"下一张   ›",39)){
   int dir=keyhit(37)||(!keyhit(39)&&mx<986)?-1:1;
   int alt=nextCard(other,dir);if(alt==sheet)alt=nextCard(alt,dir);
   if(alt==other){int prev=sheet;sheet=other;other=prev;}else other=alt;
   Seat::fx(0);
  }
 }
 if(tab(61,633,163,"核对结论",'L')){columns=1;modalTo(Hint);hintLevel=-1;}
 if(p.notes) {text(742,662,"纸背暗记",0,ochre);for(int i=0;i<4;i++)diamond(840+21*i,656,6,p.notes&(1<<i)?ochre:0x54635b);}
 text(273,663,written?"此案单独保存":"存档写入失败，请保持游戏开启",0,dust);
 text(1216,663,requests[p.letter],1,ochre,2);
}
static S help(bool full){
 switch(p.page){
 case Letter:return "阅读信件。出发后可用 Tab 把手里的卡片拿出来看。";
 case Fieldwork:return full?"按 R 复位，按一次 Q 自动靠近，等画面对好后按 E。拖动或 WASD 可接管方向。":"注意木铎和门厅的相对位置。离开广场后，请留意纸上的地标。";
 case Record:return "留意每张图的两条短边。两处半截的符号可能原本连在一起。";
 case Parallax:return full?"两张都是同一天的现场。选两张都留下，再选自己移动时亲眼见到的变化。":"回想横走时近处和远处的物体。它们在视野里移动的幅度一样吗？";
 case Branch:return "两处都要查，先后由你决定。去还没有记入笔记的那处。";
 case Compass:return full?"把画转到门在左、竹在右，石头夹在中间的角度。":"先找地面，再看看洞门和竹子分别在哪一边。";
 case Reverse:return full?"从背面望回来，依次是竹丛、奇石、月洞门。":"你已走过门洞，想象面朝来路，原来最右边的东西现在在哪边？";
 case Rubbing:return "把光移过三行浅浅的压痕。用鼠标扫过纸面，或按数字键 1、2、3。";
 case People:return full?"周梨领了四张卡，温岚在试走人一栏签了字。":"谁领走空白卡？谁签收了画好的图？";
 case Order:return full?"从长椅走到车位，再去曦园，最后是讲堂。":"两边的半个记号要接起来。从空心星起笔，实心星收尾。";
 case Landing:return full?"记号在露天讲台左前方。":"图上的红星就在黑板下面。注意看两处台阶的宽度。";
 case Write:return full?"面对讲堂时讲台在左。背对讲堂，向右才会走到。":"你的视角和刚从门里出来的同学相反。";
 default:return "用回车继续。打开调查笔记，可以重读已经拿到的纸条。";
 }
}
static void helpPage(){
 desk(1);rect(0,0,W,H,black,135);board(267,113,746,500);
 if(hintLevel<0){
  text(326,188,"已经核对的事",3,ivory);
  for(int i=0;i<3;i++){
   int y=257+i*82;
   text(327,y,number(i+1,2),1,ochre);
   para(385,y,552,p.done&(1<<i)?ruled[i]:"待核对",1,p.done&(1<<i)?ivory:dust,29);
  }
  if(tab(327,525,225,"回看图卡",9))modalTo(Journal);
 }else{
  text(327,203,hintLevel?"再看一步":"小砚的提示",3,ivory);
  para(327,289,577,help(hintLevel!=0),2,ivory,42);
  if(!hintLevel&&tab(327,525,201,"更明确一点",'H')){hintLevel=1;Seat::fx(0);}
 }
 if(tab(722,525,222,"返回调查",13,true))modalTo(None);
}
static void pause(){
 desk(0);rect(0,0,W,H,black,151);board(397,100,486,530);
 if(modal==Reset){
  text(640,200,"重新展开这张图？",3,ivory,1);
  para(455,280,375,"选定新委托以后，会替换这份地图案的进度。其他案件单独保存。",1,ivory,35);
  if(tab(455,388,370,"保留原进度",13,true))modalTo(None);
  if(tab(455,456,370,"重新调查地图",'N')){p={};go(Opening);}
  return;
 }
 text(640,179,"没有北方的地图",3,ivory,1);
 text(640,222,p.page<Letter?"选定委托后开始存档":written?"进度已保存":"存档写入失败",0,ochre,1);
 if(tab(459,264,362,"继续调查",13,true))modalTo(None);
 if(tab(459,324,362,enabled?"声音    开    M":"声音    关    M",'M')){enabled=!enabled;touch();}
 if(tab(459,384,362,"回到档案室",'G'))returnToArchive();
 if(tab(459,444,362,"重新开始",'N'))modalTo(Reset);
 text(640,560,"WASD 行走    Q 寻迹    E 核对    H 提示",0,dust,1);
}
static void frame(){
 bool escape=keyhit(27)||keyhit(2);
 if(modal!=Pause&&keyhit('M')){enabled=!enabled;save();}
 if(modal!=None){
  if(escape||(modal==Journal&&keyhit(9))){modalTo(modal==Reset&&p.page!=Room?Pause:None);}
  else if(modal==Journal)journal();
  else if(modal==Hint)helpPage();
  else pause();
  if(modal!=None){sound();host_capture(0);return;}
 }
 Page page=Page(p.page);
 if(click&&page!=Room&&escape){modalTo(Pause);pause();sound();host_capture(0);return;}
 if(page>=Letter&&click){
  if(hit(1092,30,145,43,9)){modalTo(Journal);journal();sound();host_capture(0);return;}
  if(hit(989,30,92,43,'H')){modalTo(Hint);helpPage();sound();host_capture(0);return;}
 }
 switch(page){
 case Room:lobby();break;
 case Opening:first();break;
 case Role:roles();break;
 case Mail:mail();break;
 case Letter:request();break;
 case Fieldwork:field();break;
 case Record:record();break;
 case Parallax:parallax();break;
 case Branch:fork();break;
 case Compass:compass();break;
 case Reverse:reverse();break;
 case Rubbing:rub();break;
 case People:people();break;
 case Finding:finding();break;
 case Order:order();break;
 case Landing:landing();break;
 case Reveal:reveal();break;
 case Write:writeCard();break;
 case Ending:ending();break;
 }
 if(!active)return;
 if(page==p.page&&modal==None){
  if(page>=Letter){
   rect(1092,30,145,43,black,207);text(1164,58,"笔记   Tab",0,ivory,1);
   rect(989,30,92,43,black,207);text(1035,58,"提示  H",0,ivory,1);
  }
  if(page!=Room){
   float t=ease(began,425);
   if(t<1)rect(0,0,W,H,black,int((1-t)*(page==Fieldwork||page==Branch||page==Order?219:85)));
  }
  if(filing>=0&&now-fileAt<685){
   float t=ease(fileAt,684);
   int w=int(231*(1-t)+19);
   picture(filing,int(195+958*t),int(376-334*t-68*sinf(3.14159f*t)),w,w*11/20);
  }
  if(!written)text(1200,114,"此设备无法保存进度",0,ochre,2);
 }
 notify();sound();host_capture(walking()?1:0);
}
}
