// Nightwalk • first case. OpenGL desktop renderer shared by Windows, Linux and replay harness.
#include "render.h"
#include "asset_idx.h"
extern "C" void host_fx(const void*,int);
extern "C" void host_gl_error(const char*);
#include "script.h"
#include "evidence.h"
using U=unsigned; using B=unsigned char; using S=const char*;
extern "C" {int host_assets(void*,int);int host_load(void*,int);int host_save(const void*,int);void host_sound(const void*);void host_quit();}
constexpr int W=1280,H=720;
// The browser owns its two-case archive. Native clients retain their title screens.
#ifdef __wasm32__
constexpr bool webArchive=true;
#else
constexpr bool webArchive=false;
#endif
constexpr U navy=0x0b1820,deep=0x071219,cream=0xffefd2,fog=0xb7c6c6,gold=0xf8bb70,light=0xf9f4e7,sea=0x9fd4c7,rule=0x526166,brick=0xe3896b;
alignas(16) static B raw[assetsSize];
static bool composite3D=false;
static U *px,now,entered,noticeEnd,previewEnd;
static B *pressed,*held;static int mx,my,music=-1;static bool enabled=true,click;
static S notice="";
static int low(int a,int b){return a<b?a:b;}
static int high(int a,int b){return a>b?a:b;}
static int bound(int x,int a,int b){return low(b,high(x,a));}
static int diff(int x){return x<0?-x:x;}
static bool hover(int x,int y,int w,int h){return mx>=x&&mx<x+w&&my>=y&&my<y+h;}
static bool keyhit(int k){return k>0&&pressed[k];}
static bool take(bool p){if(click&&p){click=false;return true;}return false;}
static bool hit(int x,int y,int w,int h,int k=0){return take((pressed[1]&&hover(x,y,w,h))||keyhit(k));}
static U mix(U a,U b,int n){
 U x=(((a&0xff00ff)*(256-n)+(b&0xff00ff)*n)>>8)&0xff00ff;
 U alpha=composite3D?((((a>>24)*(256-n)+255*n+128)>>8)<<24):0;
 return alpha|x|((((a&0xff00)*(256-n)+(b&0xff00)*n)>>8)&0xff00);
}
static void rect(int x,int y,int w,int h,U c,int a=256){
 if(composite3D)c|=0xff000000;
 int r=low(W,x+w),b=low(H,y+h);x=high(x,0);y=high(y,0);
 for(int j=y;j<b;j++){U *p=px+j*W; if(a>=255){for(int i=x;i<r;i++)p[i]=c;}else for(int i=x;i<r;i++)p[i]=mix(p[i],c,a);}
}
static void edge(int x,int y,int w,int h,U c){rect(x,y,w,1,c);rect(x,y+h-1,w,1,c);rect(x,y+1,1,h-2,c);rect(x+w-1,y+1,1,h-2,c);}
static void gradient(int x,int y,int w,int h,U c,int a,int b,bool vert=true){
 int n=vert?h:w;
 for(int i=0;i<n;i++){int t=a+((b-a)*i)/n;if(vert)rect(x,y+i,w,1,c,t);else rect(x+i,y,1,h,c,t);}
}
static void diamond(int x,int y,int r,U c,int alpha=256){
 for(int j=-r;j<=r;j++){int w=r-diff(j);rect(x-w,y+j,w*2+1,1,c,alpha);}
}
static void ring(int x,int y,int r,U c,int a=256){
 int i=r;for(int j=0;j<=r;j++){int p=i;while(i>0&&i*i+j*j>r*r)i--;for(int k=i;k<=p;k++){rect(x+k,y+j,1,1,c,a);rect(x-k,y+j,1,1,c,a);rect(x+k,y-j,1,1,c,a);rect(x-k,y-j,1,1,c,a);}}
}
static S number(int n,int pad=0){
 static char list[32][16];static int idx;char *p=list[++idx&31]+15;*p=0;
 int a=diff(n);do{*--p=char('0'+a%10);a/=10;pad--;}while(a||pad>0);if(n<0)*--p='-';return p;
}
static int rune(S& s){
 int c=B(*s++);if(c<128)return c;
 int count=c>=240?3:c>=224?2:1;c&=(1<<(6-count))-1;
 for(int i=0;i<count&&*s;i++){c=c*64+(B(*s++)&63);}return c;
}
static const Glyph& glyph(int ft,int ch){
 int a=0,b=sizeof(points)/sizeof(*points)-1;
 while(a<=b){int m=(a+b)/2;if(points[m]==ch)return glyphs[ft][m];if(points[m]>ch)b=m-1;else a=m+1;}
 return glyphs[ft][0];
}
static int measure(int ft,S s,int tracking=0){
 int x=0;while(*s){int c=rune(s);if(c==10)break;x+=glyph(ft,c).dx+tracking;}return high(0,x-tracking);
}
static void put(int x,int y,const Glyph& g,U col){
 x+=g.x;y+=g.y;const B *src=raw+g.off;
 for(int j=0;j<g.h;j++){if(y+j<0||y+j>=H)continue;U *row=px+(y+j)*W;for(int i=0;i<g.w;i++)if(x+i>=0&&x+i<W){int a=src[j*g.w+i];if(a)row[x+i]=mix(row[x+i],col,a);}}
}
// y is a baseline. align 0,1,2 -> left, center, right.
static void text(int x,int y,S s,int f=1,U c=cream,int align=0,int tracking=0){
 if(align)x-=(measure(f,s,tracking)*align)/2;
 while(*s){int ch=rune(s);if(ch==10)break;const auto& g=glyph(f,ch);int drift=0;
  put(x,y+drift,g,c);x+=g.dx+tracking;}
}
static int para(int x,int y,int w,S s,int ft=1,U c=light,int dy=32){
 int tx=x;
 while(*s){
  int k=rune(s);if(k==10){tx=x;y+=dy;continue;}
  const auto& g=glyph(ft,k);S q=s;int nc=*q?rune(q):0;
  bool tail=nc==0x3002||nc==0xff0c||nc==0x201d||nc==0xff1f||nc==0x300d||nc==0xff01;
  if(tx+g.dx+(tail?glyph(ft,nc).dx:0)>x+w&&tx>x){tx=x;y+=dy;}
  if(tx==x&&k==32)continue;
  put(tx,y,g,c);tx+=g.dx;
 }return y+dy;
}
#include "field.h"
static bool button(int x,int y,int w,int h,S label,int k=0,bool primary=false,bool selected=false,int f=1){
 bool over=hover(x,y,w,h);
 U bg=primary?(over?cream:gold):selected?0x234443:over?0x223a41:0x10232d;
 rect(x,y,w,h,bg,primary?256:239);
 if(!primary)edge(x,y,w,h,over?gold:selected?sea:rule);
 text(x+w/2,y+h/2+(f==0?6:f==2?8:7),label,f,primary?navy:selected?sea:over?gold:light,1);
 return hit(x,y,w,h,k);
}
static void chapt(int x,int y,S title,S mark){
 rect(x,y-5,25,2,gold);text(x+38,y,mark,0,gold,0,2);text(x,y+52,title,3);
}
static void flash(S txt,int ms=2600){notice=txt;noticeEnd=now+ms;}
static void notify(){
 if(int(noticeEnd-now)<=0)return;
 int w=measure(1,notice)+54;rect((W-w)/2,8,w,53,deep,249);edge((W-w)/2,8,w,53,gold);text(640,42,notice,1,cream,1);
}


enum Mode {Title,Choose,Letter,Finding,Explore,Inspect,Puzzle,Solved,Interview,Map,Board,Report,Memory,Monday,Hold,End,Notebook,Pause,Info,Confirm,Album};
struct Save{int version,mode,route,step,seen[6],asked,verdict,ending,muted,station;float posX,posZ,lookX,lookY;};
static Save state={},record={};
static Mode mode=Title,under=Title;
static bool canResume=false,saved=true;
static int interviewSide=0,interviewLine=-1;
static int place=0,spot=0,journal=0,sheet=-1,help=0;
static int order[4],used=0,pin[2],offset=0;
static bool calibrated=false,dragging=false;
static int dragStart=0,dragOffset=0;
static int route(int i){return state.route&&i>=1&&i<=2?3-i:i;}

static int extras(){int n=0;for(int i:state.seen)n+=i>>2&1;return n;}
static void save(){
 if(Field::roam||mode<Explore||mode>End)return;
 if(Field::sceneTag>=0){state.station=place;state.posX=Field::cam.eye.x;state.posZ=Field::cam.eye.z;
  state.lookX=Field::cam.yaw;state.lookY=Field::cam.pitch;}
 record=state;record.version=0x4E573301;record.mode=mode==Inspect?Explore:mode==Hold?Monday:mode;
 record.muted=!enabled;canResume=true;saved=host_save(&record,sizeof record)!=0;
}
static void resetTools(){
 used=help=offset=0;pin[0]=pin[1]=-1;calibrated=dragging=false;
}
static void walkingStart(bool);
static void change(Mode m,bool keep=false){
 Mode old=mode;
 mode=m;entered=now;noticeEnd=previewEnd=0;click=false;
 if(!keep)resetTools();
 if(m==Title||m==Choose){
  state={};Field::roam=Field::clean=Field::labels=false;Field::sceneTag=-1;
 }
 if(m==Explore){Field::lastFrame=0;Field::clean=false;}
 if(m==Interview){interviewSide=state.route;interviewLine=-1;}
 place=route(state.step);
 if(old==Title&&m>=Explore&&m<=End)walkingStart(false);
 else if(m==Explore&&(old==Finding||old==Map))walkingStart(true);
 save();
}
static void layer(Mode m){
 if(mode==Explore)save();
 under=mode;mode=m;noticeEnd=previewEnd=0;click=false;
 if(m==Notebook){journal=place;sheet=-1;}
}
static void resume(){Field::lastFrame=0;mode=under;click=false;noticeEnd=0;previewEnd=0;}

// Mix the two schematic source tapes at the currently selected offset.
alignas(16) static B audible[44+22050*4*5];
static bool mixing=false;
static void syncSound(){
 enabled=true;host_sound(nullptr);music=-1;
 const B*src=raw+songs[3];
 // test.wav is PCM with 44-byte header. Compress time to 5x by sampling.
 for(int j=0;j<44;j++)audible[j]=src[j];
 int frames=22*4410;U sz=frames*4;
 for(int j=0;j<4;j++){audible[4+j]=B((sz+36)>>(8*j));audible[40+j]=B(sz>>(8*j));}
 short*dst=(short*)(audible+44);auto snd=(const short*)(src+44);
 for(int j=0;j<frames;j++){
  int a=j-11*4410,b=j-(18+offset)*4410,v=0;
  if(a>=0&&a<8820)v+=snd[10*a];
  if(b>=0&&b<4410)v+=snd[2*220500+10*b];
  int ca=j-5*4410,cb=j-(12+offset)*4410;
  if((ca>=0&&ca<1700)||(cb>=0&&cb<1700)){
   int phase=j%36;v+=(diff(phase-18)-9)*230;
  }
  dst[2*j]=dst[2*j+1]=short(bound(v,-30000,30000));
 }
 mixing=true;previewEnd=now+4400;
}
static void audio(){
 int base=(mode==Pause||mode==Notebook||mode==Album)?int(under):int(mode);
 int target=base<Explore||base==Info||base==Confirm?0:base<Memory?1:2;
 if(previewEnd&&int(previewEnd-now)>0)target=mixing?4:3;else mixing=false;
 if(mode==Hold||!enabled)target=-1;
 if(target!=music){host_sound(nullptr);if(target>=0)host_sound(target==4?audible:raw+songs[target]);music=target;}
}
static void mute(){
 enabled=!enabled;
 if(!enabled)previewEnd=0;
 if(mode>=Explore&&mode<=End)save();
}
static void soundButton(int x,int y){
 if(button(x,y,116,37,enabled?"M   有声":"M   静音",0,false,false,0))mute();
}
static void musicStrip(int x,int y){
 bool playing=previewEnd&&int(previewEnd-now)>0;
 int q=playing?11000-int(previewEnd-now):0;
 if(button(x,y,150,41,playing?"停止试听":"试听展带", 'P',false,playing,0)){
  enabled=true;previewEnd=playing?0:now+11000;
 }
 for(int i=0;i<110;i++){
  int h=(i<20||i>=100)?4+(i*i+11*i)%12:1;
  rect(x+172+i*3,y+20-h,2,2*h,i*100<=q?gold:0x9da9a7);
 }
 if(playing)rect(x+172+q*3/100,y+2,2,37,gold);
}
#include "album.h"
static void showSeat();
static void intro(){
 back(7);gradient(0,0,850,H,deep,246,0,false);gradient(0,548,W,172,deep,0,200);
 rect(84,80,4,32,gold);text(104,108,"木铎疑声",3,gold,0,4);text(265,105,"案卷  01     ·     3D  DEMO  v1",0,cream,0,1);
 text(76,235,"新馆门口见",5,cream,0,6);
 text(84,284,"B E I J I N G    ·    2 0 1 1 . 1 1 . 2 5",0,fog);
 text(84,365,"两个人，都在等一个已经到了的人。",2,cream);
 if(canResume){
  if(button(84,417,248,59,record.mode==End?"重读尾声":"继续调查",13,true)){state=record;change(Mode(record.mode));return;}
  if(button(84,492,248,50,"重新开局",'N'))change(Confirm);
 }else if(button(84,420,248,60,"开始调查     ›",13,true))change(Choose);
 if(button(84,canResume?554:496,248,49,"G    自由漫游",'G')){
  Field::roam=true;Field::freeView=13;change(Explore);return;
 }
 if(button(348,canResume?554:496,184,49,"H   玩法与手记",'H'))change(Info);
 soundButton(1107,40);if(button(920,40,165,37,"V   校景底片",0,false,false,0))openAlbum();
 if(button(963,635,259,41,"X   返回《第十三个座位》",88,false,false,0)||take(keyhit(27)))showSeat();
 text(84,671,"单人剧情副本     /     北京师范大学 · 海淀校园     /     原创虚构",0,fog);
}
static void choose(){
 rect(0,0,W,H,navy);
 text(64,53,"闭馆前的两封来信",3);text(1218,50,"声 音 展     /     开 幕 前 夜",0,gold,2);
 text(65,93,"展签写着“师生重逢时的现场原声”。两位当事人都认出了自己的声音，也都要求更正展签。",1,fog);
 for(int i=0;i<2;i++){
  int x=65+i*592;bool on=hover(x,125,557,508);
  image(8+i,x,125,557,508);
  gradient(x,353,557,280,deep,0,251);
  rect(x+23,150,86,32,deep,211);text(x+66,172,i?"B  面":"A  面",0,i?sea:gold,1);
  text(x+32,494,name[i],3);text(x+520,491,i?"27 岁  /  新任教师":"40 岁  /  夏满的老师",0,light,2);
  para(x+32,537,492,i?"“我练了十九年，才敢在没人叫我的时候，\n  自己答一声到。”":"“我点了他的名。可那声‘到’，\n  我上了公交车才听见。”",1,light,29);
  text(x+32,607,i?"[2]  查看备课纸    →":"[1]  打开旧地图    →",0,i?sea:gold);
  if(on)edge(x,125,557,508,gold);
  if(hit(x,125,557,508,'1'+i)){state.route=i;change(Letter);return;}
 }
 text(65,681,"选择一位来信人，决定跟随谁的足迹。两条路线均能独立结案。",0,fog);
 if(button(1100,653,114,40,"返回",0,false,false,0))change(Title);
}
static void letter(){
 back(7);rect(0,0,W,H,deep,234);
 image(8+state.route,50,42,480,636);
 gradient(50,508,480,170,deep,0,230);
 text(81,604,state.route?"夏满":"沈乔",3);
 text(81,640,state.route?"备课纸   /   先读背面题字":"旧地图   /   先读正面题字",1,light);
 text(583,74,"待核展签    /    《重逢》      2011.11.25",0,gold,0,1);
 text(583,125,"「夏满——」    〔八秒空白〕    「到。」",2,cream);
 musicStrip(583,149);
 text(583,213,"P    用音符代替人声，按原时长试听",0,fog);
 rect(583,236,634,1,rule);
 rect(569,231,656,301,0xf2e7cb);
 for(int i=0;i<10;i++)rect(584,263+i*29,627,1,0x966848,83);
 rect(602,240,1,284,0x924538,103);
 para(609,256,599,letters[state.route],10,0x203343,29);
 text(583,559,"你是展签校对员。找到两人等候的地点，核实这十一秒。",1,sea);
 if(button(583,605,164,54,"换一封信",0))change(Choose);
 if(button(919,605,294,54,"核对出发地点    →",13,true))change(Finding);
}
#include "walk.h"
static void inspect(){
 const auto& a=clues[place][spot];int x=37;
 closeUp();
 rect(x,84,526,539,navy,248);rect(x,84,526,3,spot==2?sea:gold);
 text(x+34,134,a.caption,0,spot==2?sea:gold);
 text(x+34,203,a.name,3);
 rect(x+34,229,454,1,rule);
 para(x+34,278,450,a.body,2,light,36);
 text(x+34,567,spot==2?"已收录旁证":"已收录物证",0,sea);
 if(button(x+287,535,197,52,"返回现场",13,true)||take(keyhit('E'))||take(pressed[1]&&!hover(x,84,526,539)))change(Explore);
}


static void drawtrack(int x,int y,int cue,int start,int stop,U color){
 rect(x,y,565,97,deep);
 for(int i=0;i<=22;i++){
  int p=x+i*25;
  rect(p,y+16,1,62,rule,85);
  if(i%5==0)text(p+4,y+91,number(i),0,fog);
 }
 for(int j=0;j<185;j++){
  int p=j*3;int v=(p>=start*25&&p<stop*25)?6+(j*17+j*j)%18:1+(j*41+j*j)%3;
  rect(x+p,y+47-v,2,v*2+1,color,224);
 }
 rect(x+cue*25,y+22,2,51,gold);
 text(x+cue*25,y+17,"嘀",0,gold,1);
 text(x+(start+stop)*25/2,y+17,stop-start==2?"夏满":"到",0,color,1);
}
static void wave(){
 int x=610;int old=offset;
 if(button(602,173,176,40,mixing?"停止回放":"试听双轨  P",80,false,false,0)){
  if(mixing){previewEnd=0;mixing=false;}else syncSound();
 }
 text(795,199,"5 倍速    /    以音符代读，两声嘀用于校准。",0,fog);
 drawtrack(x,238,5,11,13,cream);
 drawtrack(x,347,12+offset,18+offset,19+offset,sea);
 text(x-32,290,"甲",0,cream);text(x-32,399,"乙",0,sea);
 if(mixing&&previewEnd>now)rect(610+int(4400-(previewEnd-now))*25/200,237,2,207,gold);
 if(!calibrated){
  if(take(pressed[1]&&hover(x,345,565,102))){dragging=true;dragStart=mx;dragOffset=offset;}
  if(!held[1])dragging=false;
  if(dragging&&mx>=0)offset=bound(dragOffset+(mx-dragStart+(mx>=dragStart?12:-12))/25,-9,2);
  if(button(601,467,139,44,"←    左移",37)||take(keyhit('A')))offset=high(-9,offset-1);
  if(button(1035,467,139,44,"右移    →",39)||take(keyhit('D')))offset=low(2,offset+1);
  if(old!=offset){previewEnd=0;mixing=false;}
  text(804,496,"乙轨",1,sea);text(890,496,number(offset),1,light,1);text(948,496,"秒",1,sea);
  if(button(968,538,207,51,"确认对齐",13,true)){
   if(offset==-7)calibrated=true;else flash(offset>-7?"乙轨的报时仍偏晚，向左移动。":"乙轨的报时早了，试着往右移。");
  }
  text(601,571,"拖动乙轨或按左右方向键",0,fog);
 }else{
  text(605,484,"校准成功。原声里，谁先开口？",1,sea);
  for(int i=0;i<3;i++){
   if(button(603+i*196,524,180,51,i==0?"沈乔早八秒":i==1?"同时开口":"夏满早七秒",'1'+i)){
    if(i==1)change(Solved);else flash("从长嘀开始算，看看两句分别在第几秒开始。");
   }
  }
 }
}
static void collect(int index,int max){
 for(int i=0;i<used;i++)if(order[i]==index){for(int j=i+1;j<used;j++)order[j-1]=order[j];used--;return;}
 if(used<max)order[used++]=index;else{used=1;order[0]=index;}
}
static int rankOf(int j){for(int k=0;k<used;k++)if(order[k]==j)return k+1;return 0;}
static void puzzle(){
 back(place);rect(0,0,W,H,deep,218);
 text(59,74,st_name[place],1,gold);
 text(59,127,st_title[place],3);
 text(1220,73,"现 场 推 理       /       0",0,fog,2);text(1222,73,number(state.step+1),0,fog);
 rect(60,162,1160,1,rule);rect(511,205,1,365,rule);
 int pos=211;
 for(int i=0;i<2;i++){
  const auto &c=clues[place][i];
  text(61,pos,c.caption,0,i?sea:gold);
  pos=para(61,pos+40,416,c.body,1,light,27)+27;
 }
 text(560,129,questions[place],3);
 if(place!=5)para(562,216,637,notes[place],1,fog,32);
 if(place==0){
  text(563,311,state.route?"你选了夏满的信，先数 B 面。":"你选了沈乔的信，先数 A 面。",2);
  static const char*const opts[]={"22","27","72","77"};
  for(int i=0;i<4;i++)if(button(565+i*162,368,140,87,opts[i],49+i,false,false,3)){
   if(i==1+state.route)change(Solved);else flash("分别数两面的字数，再核对照片顺序。");
  }
 }else if(place==1){
  text(563,312,"蓝蜡笔地图     /     绘制年份",2);
  static const char*const years[]={"1984","1989","1992","2004"};
  for(int i=0;i<4;i++)if(button(565+i*162,366,140,86,years[i],49+i,false,false,3)){
   if(i==2)change(Solved);else flash("图画里，亭子已经建好，亭内刚立起石碑。");
  }
 }else if(place==2||place==3){
  bool isPaper=place==2;int n=isPaper?4:8;
  S signs[]={"学","为","人","师","行","为","世","范"};
  S parts[]={"竹梢","石脚","竹根","石顶"};S ptext[]={"楼前","今天","那栋","典礼"};
  for(int i=0;i<n;i++){
   int x=562+(isPaper?162:81)*i,w=isPaper?144:69;
   int r=rankOf(i);
   if(button(x,309,w,91,isPaper?ptext[i]:signs[i],'1'+i,false,r,3))collect(i,isPaper?4:2);
   text(x+w/2,296,isPaper?parts[i]:number(i+1),0,r?sea:cream,1);
   if(r)rect(x,396,w,4,sea);
  }
  if(isPaper){
   for(int i=0;i<4;i++){int x=563+i*162;text(x+73,474,i<used?ptext[order[i]]:"··",2,i<used?sea:fog,1);rect(x,491,143,1,rule);}
  }else{
   text(840,477,"19 :",3,gold,2);for(int i=0;i<2;i++)text(871+i*32,477,used>i?number(order[i]+1):"_",3,sea);
  }
  if(button(564,529,152,48,"清空",'R'))used=0;
  if(button(990,529,200,48,"核对",13,true)){
   bool ok=isPaper?used==4&&order[0]==1&&order[1]==3&&order[2]==2&&order[3]==0:used==2&&order[0]==1&&order[1]==5;
   if(ok)change(Solved);else flash(isPaper?"先把峰和节分开，再从各自的根脚处读。":"从左往右点两个相同的字，顺序也很重要。");
  }
 }else if(place==4){
  for(int i=0;i<2;i++){
   int y=294+i*98;
   text(560,y+39,i?"夏满":"沈乔",2,i?sea:gold);
   for(int j=0;j<3;j++)if(button(651+187*j,y,166,65,j==0?"1959":j==1?"1989":"2011",'1'+3*i+j,false,pin[i]==j,2))pin[i]=j;
  }
  if(button(958,508,230,53,"核对两人的位置",13,true)){
   if(pin[0]==1&&pin[1]==2)change(Solved);else flash("沈乔照旧图，夏满看典礼。分别核对各自的年份。");
  }
 }else wave();
 if(mode!=Puzzle)return;
 rect(60,611,1160,1,rule);
 if(button(60,634,149,48,"返回现场",0))change(Explore);
 if(button(224,634,142,48,help==0?"提示    H":help==1?"再想一步":"收起提示",'H'))help=(help+1)%3;
 if(help)para(390,655,815,help==1?hints2[place]:hints[2*place+1],0,gold,24);
 else text(1209,666,"Tab   查阅案卷     /     Esc   返回",0,fog,2);
}
static void solved(){
 back(place);gradient(0,0,901,H,deep,253,20,false);rect(0,0,739,H,deep,152);
 chapt(68,102,ledger[place],"核对完成    /    已归档");
 para(69,214,600,st_key[place],2,gold,36);
 int b=para(69,318,594,st_result[place],1,light,32);
 rect(68,b+8,4,116,sea);
 para(95,b+35,590,st_after[place],1,light,29);
 if(button(68,588,254,57,place==5?"重写展签   →":place==4?"分别回访   →":"下一站   →",13,true)){if(place==5)change(Board);else if(place==4)change(Interview);else change(Map);}
 if(button(341,588,174,57,"翻看案卷",9))layer(Notebook);
 text(68,684,saved?"已在本机存档":"当前无法写入存档，请保持游戏开启",0,fog);
}
static const S qlist[4]={"地图上为什么有一颗星？","你什么时候听到了那声“到”？","你为什么挑了那扇门？","还记得那两块白薯吗？"};
static const S alist[4]={
 "那年我带孩子们进校园，问走散了怎么办。小满给我看那颗星，说谁也别乱跑，回这儿就行。十九年后我又走到这儿，想，这回总该轮到我等他了。",
 "我已经坐上公交车了。他把一段录音发到手机上。我把手机贴得很紧，司机以为我没听见报站，回头喊了我两回。",
 "校门口有人刚从开馆典礼出来。我就顺着人流往回走。那栋楼门口的灯一盏盏亮，亮到最后一盏，我才想起来给她拍张照片。",
 "我当时把两块白薯在左右手里倒来倒去，怕拿错了，把凉的给她。后来她发来一张旧图，我才知道她那边也买了一块。"
};
static void interview(){
 int who=interviewSide;
 rect(0,0,W,H,navy);image(8+who,0,0,556,720);gradient(0,445,556,275,deep,0,238);
 text(53,602,who?"夏满":"沈乔",3,cream);
 text(54,649,who?"2011 年  /  木铎背面的来信":"2011 年  /  木铎正面的来信",1,cream);
 text(616,69,"展前回访    /    分别向两人求证",1,gold);
 for(int i=0;i<2;i++){
  if(button(616+i*293,104,277,51,i?"B    夏满":"A    沈乔",i?'B':'A',false,interviewSide==i)){
   interviewSide=i;interviewLine=-1;return;
  }
 }
 for(int i=0;i<2;i++){
  int q=2*who+i,y=193+i*71;
  if(button(616,y,570,58,qlist[q],49+i,false,interviewLine==q)){
   state.asked|=1<<q;interviewLine=q;save();
  }
  if(state.asked&(1<<q))diamond(644,y+29,5,sea);
 }
 rect(616,363,569,1,rule);
 if(interviewLine>=0){
  text(616,404,who?"夏满  /  回信摘录":"沈乔  /  回信摘录",0,sea);
  para(616,450,566,alist[interviewLine],2,light,36);
 }else para(617,429,557,"两封回信，分别留着同一晚的记忆。向每位当事人至少问一个问题，再出发。",2,fog,37);
 if((state.asked&3)&&(state.asked&12)){
  if(button(905,607,280,57,"查看下一站    →",13,true))change(Map);
 }else if((state.asked>>(2*who))&3){
  if(button(905,607,280,57,who?"询问沈乔   →":"询问夏满   →",13,true)){
   interviewSide=1-who;interviewLine=-1;
  }
 }else text(1185,646,"选一个问题开始回访",0,fog,2);
}


#include "map.h"
static void board(){
 back(7);rect(0,0,W,H,deep,218);
 chapt(62,70,"把证据放回展柜","终局    /    三次举证");
 text(1196,72,"旧展签    《重逢》   2011.11.25 现场原声",1,fog,2);
 for(int i=0;i<3;i++){
  int y=197+i*132;
  int a=state.verdict;
  U c=i<a?sea:i==a?gold:rule;
  text(68,y,number(i+1,2),1,c);text(120,y,verdict[i],1,i<=a?cream:fog);
  if(i<a)para(120,y+38,416,results[i],0,sea,26);
  else if(i==a)text(120,y+43,"从右边选出最直接的证物。",0,gold);
  rect(68,y+93,463,1,rule);
 }
 for(int j=0;j<6;j++){
  int x=578+(j%2)*331,y=159+(j/2)*137;
  int resolved=j==1?1:j==3?2:j==5?3:4;
  bool done=state.verdict>=resolved;
  rect(x,y,308,117,done?0x183533:navy,238);
  edge(x,y,308,117,hover(x,y,308,117)?gold:done?sea:rule);
  text(x+19,y+34,number(j+1,2),0,done?sea:gold);
  text(x+21,y+81,exhibits[j],2,done?sea:cream);
  if(done)text(x+284,y+34,"已提交",0,sea,2);
  if(hit(x,y,308,117,49+j)&&state.verdict<3){
   if(j==state.verdict*2+1){noticeEnd=0;state.verdict++;save();}
   else flash(why[j]);
  }
 }
 if(button(65,615,170,48,"查阅案卷",9))layer(Notebook);
 if(state.verdict==3&&button(926,611,288,56,"填写最终展签    →",13,true)){for(int &v:reportChoices)v=-1;change(Report);}
}
static void memories(){
 bool m=mode==Memory;back(m?10:6);
 gradient(0,305,W,415,deep,0,248);rect(0,494,W,226,deep,165);
 text(65,476,m?"1992    /    认路课":"2011    /    带班第一天",1,gold);
 int y=para(66,542,881,reveal[m?0:2],1,light,30);
 para(66,y+9,887,reveal[m?1:3],1,cream,30);
 if(button(995,598,231,58,m?"十九年后    →":"播放第二遍    →",13,true))change(m?Monday:Hold);
 if(!m)text(1222,574,"下一幕可以替答，也可以等。",0,light,2);
}
static void silence(){
 back(6);rect(0,0,W,H,deep,109);
 gradient(0,289,W,431,deep,0,252);
 int elapsed=now-entered;
 text(640,331,"“ 夏 满 —— ”",3,light,1);
 int t=high(0,8000-elapsed);
 text(640,439,number((t+999)/1000,2),5,cream,1);
 rect(440,478,400,2,rule);rect(440,478,elapsed<8000?elapsed/20:400,2,gold);
 if(elapsed>=8000){state.ending=0;change(End);return;}
 if(button(496,539,288,56,"替他说「他在」  /  空格",32)){state.ending=1;change(End);}
 text(640,640,"或静静地听，等他自己开口。",1,cream,1);
}
static void end(){
 back(6);gradient(0,0,1100,H,deep,254,37,false);rect(0,0,790,H,deep,151);
 int j=state.ending*5;
 text(61,74,"尾 声       /       周 一 的 教 室",0,gold);
 text(59,148,ending_text[j],4,cream);
 int y=202;
 for(int i=1;i<5;i++)y=para(62,y,666,ending_text[j+i],i==4?2:1,i==4?gold:light,31)+6;
 rect(61,389,664,1,rule);
 para(62,428,669,tagline[0],0,fog,27);
 para(62,512,676,tagline[1],1,light,29);
 if(button(63,616,166,51,"重选尾声",'R'))change(Monday);
 if(button(248,616,181,51,"案卷与旁证",9))layer(Notebook);
 if(button(448,616,193,51,"回到标题",13,true))change(Title);
 text(1196,661,"旁证",0,light,2);text(1210,661,number(extras()),0,gold);text(1224,661,"/ 6",0,light);
}
static void notebook(){
 rect(0,0,W,H,navy);
 text(60,76,"随身案卷",3);text(228,76,state.route?"B  面  /  夏满":"A  面  /  沈乔",1,gold);
 text(977,65,"已收集旁证",0,fog,2);text(1006,65,number(extras()),1,gold,1);text(1029,65,"/ 6",0,fog);
 if(button(1095,37,124,44,"返回    Tab",0))resume();
 rect(61,109,1150,1,rule);
 for(int i=0;i<6;i++){
  int n=route(i);if(i<=state.step){
   if(button(63,143+72*i,270,56,st_name[n],49+i,false,n==journal,0)){journal=n;sheet=-1;}
  }else text(85,179+72*i,"未到达",0,rule);
 }
 if(button(63,588,270,51,"开场来信",'L',false,journal==6))journal=6;
 if(journal==6){
  text(400,165,name[state.route],3);
  para(400,220,783,letters[state.route],7,light,36);
  para(400,474,779,extra[state.route],1,sea);
  text(400,565,quote[1-state.route],1,gold);
  return;
 }
 if(button(393,138,148,46,"摘要",0,false,sheet==-1,0))sheet=-1;
 int seen=state.seen[journal];
 for(int i=0;i<3;i++){
  if(!(seen&(1<<i)))continue;
  if(button(551+i*220,138,206,46,clues[journal][i].name,0,false,sheet==i,0))sheet=i;
 }
 if(sheet==-1){
  int rank=journal;
  if(state.route&&(rank==1||rank==2))rank=3-rank;
  bool known=rank<state.step||under==Solved||under==Interview||under==Map||under==Board||under==Report||under==End||under==Memory||under==Monday;
  if(known){
   para(395,241,796,st_key[journal],2,gold,34);
   para(396,331,797,st_after[journal],1,light,33);
  }else{para(395,246,775,st_story[journal],2,cream,36);}
  text(395,499,"校史与地标",0,sea);para(396,537,789,st_fact[journal],1,fog,30);
 }else{
  const auto& c=clues[journal][sheet];
  text(395,249,c.caption,1,gold);
  para(395,306,680,c.body,2,cream,38);
 }
 if(extras()==6)text(395,670,"集齐六件旁证    /    「两块凉掉的白薯，和一块一直没送出去的。」",0,gold);
}
static void pauseScreen(){
 back(place);rect(0,0,W,H,deep,205);
 text(640,183,"暂停调查",3,cream,1);
 if(button(496,233,288,59,"继续",13,true))resume();
 if(button(496,311,288,54,enabled?"关闭声音    M":"打开声音    M"))mute();
 if(webArchive){
  if(button(496,381,288,54,"回到档案室",'G'))host_quit();
 }else{
  if(button(496,381,288,54,"回到标题")||take(keyhit('G')))change(Title);
  if(button(496,451,288,54,"退出游戏"))host_quit();
 }
 text(640,573,Field::roam?"自由漫游    ·    F11 切换全屏":saved?"已自动存档    ·    F11 切换全屏":"本次保存未成功",0,fog,1);
}
static void info(){
 rect(0,0,W,H,navy);image(0,713,0,567,H);gradient(713,0,140,H,navy,246,0,false);
 chapt(63,80,"关于《木铎疑声》","案卷 01     /     单人调查");
 para(64,197,607,"选择一封信，调查六处场景。每站两件金色证物可以解锁推理，另有一份青色旁证。到下一站后，仍可在案卷里查看已收集的材料。",1,light,31);
 text(64,331,"操作",1,gold);
 para(64,374,623,"WASD 行走，鼠标转向。Q 对准目标，E 或左键搜证，按住空格标出调查点，按住 Z 放大，F 开始推理，H 求助。\nTab 案卷，V 底片，M 声音，F11 全屏，Esc 返回。",1,light,32);
 text(64,494,"创作手记",1,gold);
 para(64,529,620,"校园建筑取自 Xiang-Sanshan《风过木铎》v2 三维模型，部分地标按资料补建。人物、声音展与证物均属虚构。展带用音符代替人声。",0,fog,26);
 if(button(64,621,188,51,"返回",13,true))change(Title);
}
static void confirm(){
 back(7);rect(0,0,W,H,deep,219);
 text(640,264,"重新选择来信？",3,cream,1);
 text(640,333,"下一次进入京师广场时，会替换本机上一局进度。",1,light,1);
 if(button(399,402,223,55,"保留进度"))change(Title);
 if(button(659,402,223,55,"重新选信",13,true))change(Choose);
}
namespace North { static void open(); }
#include "seat.h"
#include "north.h"
extern "C" void game_archive(){North::open();}
static void showSeat(){Seat::boot();}
extern "C" void game_init(){
 if(!host_assets(raw,assetsSize))return;
 if(!R::init(raw+geoOffset,raw+textureOffset)){host_gl_error(R::err);return;}
 Field::roam=false;Field::sceneTag=-1;canResume=false;
 if(!webArchive&&host_load(&record,sizeof record)&&record.version==0x4E573301&&record.route>=0&&record.route<=1&&record.step>=0&&record.step<6&&record.mode>=Explore&&record.mode<=End&&record.verdict>=0&&record.verdict<=3&&record.ending>=0&&record.ending<=1){
  canResume=true;enabled=!record.muted;
  if((record.mode==Map&&record.step==5)||(record.mode>=Board&&record.step!=5))canResume=false;
  for(int s:record.seen)if(s<0||s>7)canResume=false;
 }
 North::active=false;mode=Title;music=-1;
 Seat::boot();
}
extern "C" void game_frame(U *bgra,U time,int x,int y,B *down,B *edges){
 composite3D=false;px=bgra;now=time;mx=x;my=y;held=down;pressed=edges;click=true;
 if(webArchive&&Seat::active&&Seat::page==Seat::Cover){
  // Consume the launch key before rendering a resumed puzzle or field visit.
  // A second Enter here would answer a question or advance the dialogue.
  if(keyhit('J')){
   North::open();
   if(North::exists)North::resumeCase();else North::go(North::Opening);
  }else if(keyhit('G'))Seat::legacy(true);
  else if(keyhit(13)){
   if(Seat::hasSlot)Seat::load();else Seat::go(Seat::Pick);
  }else{host_quit();return;}
  pressed['J']=pressed['G']=pressed[13]=0;click=false;
 }
 if(North::active){North::frame();return;}
 if(!webArchive&&Seat::active&&Seat::page==Seat::Cover&&keyhit('J')){North::open();click=false;North::frame();return;}
 if(Seat::active){Seat::frame();return;}
 bool backkey=keyhit(27)||keyhit(2);
 if(keyhit('M'))mute();
 if(mode==Album&&(backkey||keyhit(86)))resume();
 else if((mode==Title||mode==Map||mode==Explore)&&keyhit(86))openAlbum();
 else if(mode==Notebook&&(backkey||keyhit(9)))resume();
 else if(mode==Pause&&backkey)resume();
 else if(!Field::roam&&mode>=Explore&&mode<=End&&mode!=Hold&&keyhit(9))layer(Notebook);
 else if(mode!=Title&&mode!=Hold&&backkey){
  if(mode==Choose||mode==Info||mode==Confirm)change(Title);
  else if(mode==Letter)change(Choose);
  else if(mode==Finding)change(Letter);
  else if(mode==Report)change(Board);
  else if(mode==Puzzle||mode==Inspect)change(Explore);
  else if(mode==Map)change(place==4?Interview:Solved);
  else if(mode==End)change(Title);
  else layer(Pause);
 }
 // The only shared screens reachable from the web outside a case are
 // free roam, its photo album and the pause menu. Never open a legacy title.
 if(webArchive&&(!Field::roam||(mode!=Explore&&mode!=Album&&mode!=Pause))){host_quit();return;}
 switch(mode){
  case Title:intro();break;case Finding:finding();break;case Album:album();break;case Report:report();break; case Choose:choose();break;case Letter:letter();break;
  case Explore:camera();break;case Inspect:inspect();break;case Puzzle:puzzle();break;
  case Solved:solved();break;case Map:mapview();break;case Interview:interview();break;case Board:board();break;
  case Memory:case Monday:memories();break;case Hold:silence();break;case End:end();break;
  case Notebook:notebook();break;case Pause:pauseScreen();break;case Info:info();break;case Confirm:confirm();break;
 }
 notify();audio();host_capture(mode==Explore?(Field::roam?2:1):0);
}
