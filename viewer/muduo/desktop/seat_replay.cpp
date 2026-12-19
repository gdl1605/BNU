// Actual frame/input replay of the exhibition route. No station teleports or
// direct changes to the story state. Dump with ./seat_replay frames.
#include <cassert>
#include <cstdio>
#include <cstring>
#include <cstdlib>
#include "game.cpp"
static U canvas[W*H],clockMs;
static Seat::Progress pocket;
static bool locked,dump;
static int count,shots;
extern "C" int host_assets(void* dst,int n){
 static bool read;
 if(read)return 1;
 FILE* f=fopen("assets.nw","rb");assert(f);
 assert(fread(dst,1,n,f)==unsigned(n)&&fgetc(f)==EOF);fclose(f);read=true;return 1;
}
extern "C" int host_load(void* dst,int n){
 if(n!=sizeof pocket)return 0;
 memcpy(dst,&pocket,n);return 1;
}
extern "C" int host_save(const void* src,int n){
 assert(n==sizeof pocket);memcpy(&pocket,src,n);
 assert(Seat::valid(pocket));return 1;
}
extern "C" void host_quit(){abort();}
extern "C" void host_sound(const void* src){assert(!src||!memcmp(src,"RIFF",4));}
extern "C" int host_dx(){return 0;}
extern "C" int host_dy(){return 0;}
extern "C" void host_capture(int x){locked=x;}
extern "C" void host_gl_error(const char *msg){fprintf(stderr,"%s\n",msg);abort();}
static void step(int key=0,int ms=1300,int x=-1,int y=-1,bool edge=true){
 B d[256]={},e[256]={};
 d[key]=1;e[key]=edge;
 game_frame(canvas,clockMs+=ms,x,y,d,e);count++;
 assert(!R::GetError());
 if(Seat::active)assert(locked==(Seat::page==Seat::Walk));
}
static void check(Seat::Page expect){
 if(Seat::page!=expect){
  fprintf(stderr,"Station %d expected %d got %d beat %d (%s | %s) cam %.2f %.2f\n",Seat::p.station,expect,Seat::page,Seat::p.beat,notice,Seat::why,Field::cam.eye.x,Field::cam.eye.z);
  abort();
 }
}
static void picture(const char* what,bool settle=true){
 if(!dump)return;
 if(settle)step();
 char dst[128];snprintf(dst,sizeof dst,"frames/v5-%02d-%s.ppm",shots++,what);
 FILE* f=fopen(dst,"wb");assert(f);
 fprintf(f,"P6\n1280 720\n255\n");for(U x:canvas){putc(x>>16&255,f);putc(x>>8&255,f);putc(x&255,f);}fclose(f);
}
// A future stop cannot leak into the cabinet, even if the rail wraps or a
// player presses a number early. Acquisition is verified separately from
// narrative availability: a received original can still be in the hand.
static void noFuture(){
 using namespace Seat;
 for(int id=(p.station+1)*4;id<24;id++)assert(!available(id)&&!filed(id));
 if(p.station==2&&!(p.done&4))assert(!available(10)&&!filed(10));
 if(p.station==5&&!(p.done&32))assert(!available(22)&&!filed(22));
}
static void lines(Seat::Page mode){
 using namespace Seat;
 check(mode);
 for(int i=0;i<beats(mode);i++){
  check(mode);int id=acquisitionCandidate();
  if(!p.station&&mode==Examine){
   assert(p.beat==i&&!filed(2));
   assert(id==(i==2?2:-1));
  }
  bool receiving=id>=0&&available(id)&&!filed(id);
  step(13);
  if(receiving){assert(filed(id));assert(filingID==id&&filedAt==clockMs);}
  noFuture();
 }
}
static void opening(int role){
 using namespace Seat;
 check(Prologue);assert(p.role==role&&p.beat==0);
 assert(available(0)&&!filed(0)&&!available(1)&&!available(22));
 step();picture("opening",false);
 // Direct inspection while still holding the first photograph.
 step(1,50,399,260);check(Journal);
 assert(folderDetail&&focusID==0&&!filed(0));picture("held-detail");
 step('F');assert(compareID<0);step('B');assert(page==Journal&&pinnedItem<0);
 step('6');assert(jpage==0&&focusID==0);
 step('Z');assert(glass[1].z==2);
 step('Z');assert(glass[1].z==1);
 // The cabinet has no photograph in it until the player puts it away.
 step(1,50,766,43);assert(!folderDetail&&focusID<0);
 step(1,50,350,250);assert(!folderDetail&&focusID<0);
 picture("empty-shelf");
 step(9);check(Prologue);assert(!p.beat&&!filed(0));
 if(role==0){
  step(13);assert(p.beat==1);step(8);assert(!p.beat);
  step(27);check(Menu);step('D');step(13);assert(p.quick);
  game_init();step(13);check(Prologue);assert(!filed(0));
 }
 for(int i=0;i<2;i++){
  step(13);check(Prologue);assert(p.beat==i+1&&!filed(0));
 }
 // Finding the chair is required. Neither row nor an early Enter solves it.
 step();picture("find-chair",false);
 if(role==0){
  const int attempts[]={13,'1','3',13};
  for(int k:attempts){
   step(k);check(Prologue);assert(p.beat==2&&!(p.choice&4096)&&!filed(0));
  }
  picture("right-row");
 }
 if(role%2)step('2');
 else{
  int x,y;propPoint(275,244,x,y);step(1,1300,x,y);
 }
 check(Prologue);assert(p.beat==2&&(p.choice&4096)&&!filed(0));
 picture("chair-found");
 if(role==0){
  game_init();step(13);check(Prologue);
  assert(p.beat==2&&(p.choice&4096)&&pinnedItem<0);
 }
 step(13);check(Arrive);step();
 assert(!p.beat&&displayID==0&&!filed(0)&&!filed(1));picture("front",false);
 step(13);check(Arrive);assert(p.beat==1&&!filed(0)&&!filed(1));
 step(0,180);picture("flip",false);step(0,400);
 assert(displayID==1&&available(1)&&!filed(1));picture("back",false);
 if(role==0){
  step(1,50,399,260);check(Journal);assert(folderDetail&&focusID==1);
  step(9);check(Arrive);assert(p.beat==1&&!filed(0)&&!filed(1));
 }
 for(int face=0;face<2;face++){
  step('T');step(0,550);check(Arrive);
  assert(p.beat==1&&displayID==face&&!filed(0)&&!filed(1));
 }
 if(role==0){
  game_init();step(13);check(Arrive);step();
  assert(p.beat==1&&displayID==1&&!filed(0)&&!filed(1));
 }
 // Only confirming the reverse files both faces. Check mouse and keyboard.
 if(role%2)step(13);else step(1,1300,1120,680);
 check(Walk);assert(filed(0)&&filed(1)&&!filed(2));
 assert(filingID==1&&filedAt==clockMs);
 step(0,280);picture("filing",false);
 step(0,490);assert(filingID==1);step(0,20);assert(filingID<0);
 if(role==0){game_init();step(13);check(Walk);assert(filed(0)&&filed(1));}
 // Reopen the original from the shelf and compare it to its reverse.
 step(9);check(Journal);
 assert(!folderDetail&&(focusID==0||focusID==1));picture("first-shelf");
 if(focusID==1)step(37);
 if(role%2)step(13);else step(1,50,350,250);
 assert(folderDetail&&focusID==0);
 step(1,50,335,380);assert(glass[1].z==2);picture("reopened-photo");
 step('Z');assert(glass[1].z==1);
 step('F');assert(compareID==0&&focusID==1);picture("both-faces");noFuture();
 if(role%2)step(9);else step(1,50,1128,44);
 check(Walk);
}
static void investigate(int i){
 check(Seat::Walk);step();picture("walk");
 assert(Field::floorCm(Field::cam.eye.x,Field::cam.eye.z)>-200);
 for(int k=0;k<28&&Field::distance(Field::cam.eye,Seat::site[i].focus)>Seat::site[i].range-.1f;k++)
  step('W',100);
 step('Q',16);for(int k=0;k<4&&Field::settling();k++)step(0,100);
 picture("aim");step('E');check(Seat::Examine);picture("examine");
 lines(Seat::Examine);check(Seat::Bench);
}
static void alignBell(){
 using namespace Seat;
 assert(!sel&&!variant&&filed(2));
 step('2');check(Bench);assert(!sel);
 step('3');assert(variant==1);step(37);assert(variant==0);
 step(39);assert(variant==1);picture("bell-offset");
 step('3');assert(variant==2);step('1');assert(variant==1);
 step('3');step('2',45);check(Bench);assert(!sel&&variant==2);
 step(0,335);assert(!sel&&variant==2);picture("bell-aligned",false);
 step(p.role%2?13:'2',16);check(Bench);
 assert(sel==1&&pocket.beat==5);picture("bell-year");
 game_init();step(13);check(Bench);assert(sel==1&&variant==2&&filed(2));
 step('1');step('2');check(Bench);assert(sel==1);
 step('3');check(Bench);assert(sel==2&&pocket.beat==6);picture("bell-scope");
 game_init();step(13);check(Bench);assert(sel==2&&variant==2&&filed(2));
 step('1');step('3');check(Bench);assert(sel==2);
 step('2');
}
static void solve(int i){
 using namespace Seat;
 picture("bench");
 assert(!filed(i*4+3));
 step('D');assert(hint&&filed(i*4+3));assert(filingID==i*4+3);
 step('D');assert(!hint&&filed(i*4+3));
 step('H');assert(hint);step('H');assert(!hint);
 switch(i){
  case 0:alignBell();break;
  case 1:step('2');step('1');step('3');check(Bench);
         step('3');step('1');game_init();step(13);check(Bench);assert(nFilm==2);step('2');break;
  case 2:step('2');check(Bench);step('3');step('2');picture("date");game_init();step(13);assert(sel==1);step('2');break;
  case 3:{
         step(9);check(Journal);assert(!folderDetail&&focusID==12);step(13);assert(folderDetail);step('F');
         assert(compareID==12&&focusID==13);picture("ink");
         step(1,100,535,405);assert(glass[0].z==2);
         step(1,100,1090,380);assert(glass[1].z==2);picture("match");
         int x=glass[1].x;
         step(1,100,1090,380);step(1,100,1180,380,false);
         step(0,100,1180,380);assert(glass[1].z==2&&glass[1].x!=x);
         step('L');picture("history");step(9);check(Bench);
         step('1');check(Bench);step('2');break;}
  case 4:step(13);check(Bench);step(37);step(0,140);picture("turn");step(37);
         step();assert(R::seatTurns==0);picture("turned");step(13);check(Bench);picture("room");assert(sel==1);
         step('1');picture("drawing");game_init();step(13);assert(sel==3);
         step('2');picture("left");step('2');check(Bench);step(39);
         step(0,315);assert(seatPos);step();picture("right");
         step(9);step(9);game_init();step(13);assert(sel==2&&seatPos==1);
         step(13);break;
  case 5:step('3');check(Bench);step('2');break;
 }
 check(Deduction);lines(Deduction);
}
int main(int argc,char**){
 dump=argc>1;
 game_init();assert(R::ready&&R::seatBatch);
 picture("cover");step('L');assert(!Seat::active);step('X');assert(Seat::active);
 for(int role=0;role<4;role++){
  using namespace Seat;
  dump=argc>1;
  check(Cover);
  if(role){step('N');check(Restart);step(13);}else step(13);
  check(Pick);picture("pick");step('1'+role);check(Prologue);
  opening(role);
  if(role)dump=false;
  for(int i=0;i<6;i++){
   assert(p.station==i);
   if(i){picture("arrival");lines(Arrive);}
   investigate(i);
   if(!i){
    step(9);check(Journal);assert(!folderDetail);step(37);step(13);
    assert(folderDetail&&focusID==1);picture("reverse");step(9);
   }
   if(i==2){
    step(9);check(Journal);picture("journal");assert(!folderDetail&&focusID==8);
    step(1,50,350,250);assert(folderDetail&&focusID==8);step('F');assert(compareID==8);
    step('1');assert(compareID==8&&focusID==2);
    step(37);step(37);picture("compare");assert(focusID==0);
    step('F');assert(compareID<0);
    step(1,50,545,104);assert(focusID==8&&jpage==2);
    step(1,50,382,670);check(Bench);assert(pinnedItem==8);
    game_init();step(13);check(Bench);assert(p.station==2&&p.role==role&&pinnedItem==8);step('B');assert(pinnedItem<0);
   }
   solve(i);
   for(int k=0;k<=4*i+3;k++)assert(filed(k));
   if(i!=5){
    check(Transfer);step(0,185);step(0,230);step(0,510);check(Arrive);
   }
  }
  check(Decision);picture("choice");assert(p.done==63);
  step(9);check(Journal);
  for(int id=0;id<24;id++)assert(available(id)&&filed(id));step(9);
  for(int ending=0;ending<2;ending++){
   step('1'+ending);check(Epilogue);assert(p.ending==ending);picture("ending");lines(Epilogue);
   check(Credit);picture("close");step(ending?27:13);
  }
  fprintf(stderr,"PASS %s, chair + flip + cabinet + camera/year/scope + six sites + both endings (%d frames)\n",roles[role],count);
  dump=false;
 }
 pocket.station=12;game_init();assert(!Seat::hasSlot);
 pocket={Seat::signature,2,3,Seat::Bench,0,0,0,1,15,7,1,0}; // Unmodified v2 save.
 game_init();assert(Seat::hasSlot);step(13);check(Seat::Bench);assert(Seat::p.station==3);
 assert(Seat::p.used&Seat::archiveMark);
 for(int id=0;id<16;id++)assert(Seat::filed(id)==Seat::available(id));
 assert(Seat::filed(3)&&!Seat::filed(7)&&!Seat::filed(11)&&!Seat::filed(15));
 noFuture();
 // V3 workbench progress (child's perspective) and existing pinned evidence
 // import alongside archive entries. A skipped role extra stays skipped.
 pocket={Seat::signature,2,4,Seat::Bench,6,0,0,1,31,15,7,(13<<6)|3};
 game_init();assert(Seat::hasSlot);step(13);check(Seat::Bench);
 assert(Seat::p.station==4&&Seat::p.role==2&&Seat::sel==2&&Seat::seatPos==1&&Seat::pinnedItem==12);
 assert(Seat::p.used&Seat::archiveMark);
 for(int id=0;id<20;id++)assert(Seat::filed(id)==Seat::available(id));
 assert(!Seat::filed(15)&&!Seat::filed(19));noFuture();
 // V4 saves have a populated cabinet but no camera step on the first bench.
 pocket={Seat::signature,1,0,Seat::Bench,0,0,0,1,1,0,Seat::archiveMark|(7<<6),2<<6};
 game_init();assert(Seat::hasSlot);step(13);check(Seat::Bench);
 assert(!Seat::sel&&!Seat::variant&&Seat::pinnedItem==1);
 assert(Seat::filed(0)&&Seat::filed(1)&&Seat::filed(2)&&!Seat::filed(3));
 noFuture();
 fprintf(stderr,"PASS legacy v2/v3/v4 slot imports\n");
 return 0;
}
