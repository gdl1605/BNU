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
static void step(int key=0,int ms=1300,int x=-1,int y=-1){
 B d[256]={},e[256]={};
 d[key]=e[key]=1;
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
static void picture(const char* what){
 if(!dump)return;
 step();
 char dst[128];snprintf(dst,sizeof dst,"frames/v3-%02d-%s.ppm",shots++,what);
 FILE* f=fopen(dst,"wb");assert(f);
 fprintf(f,"P6\n1280 720\n255\n");for(U x:canvas){putc(x>>16&255,f);putc(x>>8&255,f);putc(x&255,f);}fclose(f);
}
static void lines(Seat::Page mode){
 check(mode);for(int i=0;i<Seat::beats(mode);i++){check(mode);step(13);}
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
static void solve(int i){
 using namespace Seat;
 picture("bench");
 step('D');assert(hint);step('D');assert(!hint);
 step('H');assert(hint);step('H');assert(!hint);
 switch(i){
  case 0:step('2');check(Bench);step('3');break;
  case 1:step('2');step('1');step('3');check(Bench);
         step('3');step('1');game_init();step(13);check(Bench);assert(nFilm==2);step('2');break;
  case 2:step('2');check(Bench);step('3');step('2');picture("date");game_init();step(13);assert(sel==1);step('2');break;
  case 3:
         step(9);check(Journal);assert(focusID==12);step('F');
         assert(compareID==12&&focusID==13);picture("ink");
         step(1,100,535,405);assert(glass[0].z==2);
         step(1,100,1090,380);assert(glass[1].z==2);picture("match");
         step('L');picture("history");step(9);check(Bench);
         step('1');check(Bench);step('2');break;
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
  check(Cover);
  if(role){step('N');check(Restart);step(13);}else step(13);
  check(Pick);picture("pick");step('1'+role);check(Prologue);
  assert(p.role==role);picture("opening");
  step(1,50,399,260);check(Journal);assert(available(0)&&!available(1)&&!available(22));
  step(9);check(Prologue);
  if(role==0){
    step(13);assert(p.beat==1);step(8);assert(!p.beat);
    step(27);check(Menu);step('D');step(13);assert(p.quick);
  }
  lines(Prologue);
  for(int i=0;i<6;i++){
   assert(p.station==i);picture("arrival");
   lines(Arrive);investigate(i);
   if(!i){step(9);step(37);picture("reverse");step(9);}
   if(i==2){
    step(9);check(Journal);picture("journal");assert(focusID==8);step('F');
    step('1');assert(compareID==8&&focusID==2);step(37);step(37);picture("compare");
    assert(focusID==0);step('3');step('B');assert(pinnedItem==8);
    game_init();step(13);check(Bench);assert(p.station==2&&p.role==role&&pinnedItem==8);step('B');assert(pinnedItem<0);
   }
   solve(i);
   if(i!=5){
    check(Transfer);step(0,185);step(0,230);step(0,510);check(Arrive);
   }
  }
  check(Decision);picture("choice");assert(p.done==63);
  step(9);for(int id=0;id<24;id++)assert(available(id));step(9);
  for(int ending=0;ending<2;ending++){
   step('1'+ending);check(Epilogue);assert(p.ending==ending);picture("ending");lines(Epilogue);
   check(Credit);picture("close");step(ending?27:13);
  }
  dump=false;fprintf(stderr,"PASS %s, six sites + evidence + both endings (%d frames)\n",roles[role],count);
 }
 pocket.station=12;game_init();assert(!Seat::hasSlot);
 pocket={Seat::signature,2,3,Seat::Bench,0,0,0,1,15,7,1,0}; // Unmodified v2 save.
 game_init();assert(Seat::hasSlot);step(13);check(Seat::Bench);assert(Seat::p.station==3);
 return 0;
}
