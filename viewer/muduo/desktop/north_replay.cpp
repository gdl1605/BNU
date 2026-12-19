// Walk every approach using the actual collision grid, input edges, draw and
// save callbacks. No direct edits to game state while investigating.
#include <cstdio>
#include <cstring>
#include <cassert>
#include <cstdlib>
#include "game.cpp"
static U screen6[W*H],clock6;
static North::SaveData progress;
static bool capture6,dump6;
extern "C" int host_assets(void* dst,int n){
 static bool loaded;if(loaded)return 1;
 FILE*f=fopen("assets.nw","rb");assert(f);
 assert(fread(dst,1,n,f)==unsigned(n)&&fgetc(f)==EOF);fclose(f);loaded=true;return 1;
}
extern "C" int host_load(void* dst,int n){
 if(n!=96||progress.magic==0)return 0;memcpy(dst,&progress,n);return 1;
}
extern "C" int host_save(const void* src,int n){
 assert(n==96);memcpy(&progress,src,n);assert(North::valid(progress));return 1;
}
extern "C" void host_quit(){abort();}
extern "C" void host_sound(const void* src){assert(!src||!memcmp(src,"RIFF",4));}
extern "C" int host_dx(){return 0;}
extern "C" int host_dy(){return 0;}
extern "C" void host_capture(int v){capture6=v!=0;}
extern "C" void host_gl_error(const char* msg){fprintf(stderr,"%s\n",msg);abort();}
static void tap(int key=0,int ms=600,int x=-1,int y=-1){
 B held[256]={},edge[256]={};if(key)held[key]=edge[key]=1;
 game_frame(screen6,clock6+=ms,x,y,held,edge);
 assert(!R::GetError());if(North::active)assert(capture6==North::walking());
}
static void here(North::Page q){
 if(North::p.page!=q){
  fprintf(stderr,"Expected %d, got %d site %d xy %.1f %.1f, %s\n",q,North::p.page,North::p.site,Field::cam.eye.x,Field::cam.eye.z,notice);
  abort();
 }
}
static void snap(S name){
 if(!dump6)return;
 tap(0,1450);char dest[160];sprintf(dest,"frames/n6-%s.ppm",name);
 FILE* f=fopen(dest,"wb");assert(f);fprintf(f,"P6\n1280 720\n255\n");
 for(auto u:screen6){putc(u>>16&255,f);putc(u>>8&255,f);putc(u&255,f);}fclose(f);
}
static void reload(){
 auto copy=progress;
 game_init();game_archive();tap(13);
 assert(!memcmp(&copy,&North::p,sizeof copy));
}
static void walk6(){
 using namespace North;
 here(Fieldwork);tap();tap('Q',90);
 for(int i=0;i<64&&guide;i++)tap(0,120);
 fprintf(stderr,"Walked to site %d (%.2f, %.2f)\n",p.site,Field::cam.eye.x,Field::cam.eye.z);
 assert(!guide);
 snap(mapNames[low(3,p.site)]);
 tap('E');
 if(p.site==4){here(Reveal);return;}
 here(Record);tap(13);snap("record");tap(9);tap('T');assert(verso);snap("verso");tap(9);tap(13);tap(13);
}
static void finding6(){here(North::Finding);tap(13);tap(13);}
int main(int argc,char**argv){
 using namespace North;
 int role=argc>1?atoi(argv[1]):0;assert(role>=0&&role<4);
 bool second=role%2,branch=role>=2;
 dump6=argc>2;
 game_init();assert(R::ready);tap('J');here(Room);snap("00");
 tap(13);here(Opening);snap("01");tap(13);snap("02");
 tap(13);tap(13);tap(13);here(Role);snap("03");
 tap('1'+role);here(Mail);snap("04");tap('1'+second);here(North::Letter);
 snap("05");tap(13);tap(13);here(Fieldwork);assert(p.site==second);
 tap(9);assert(modal==Journal);snap("06");tap('F');snap("07");tap(9);
 tap(27);assert(modal==North::Pause);tap(13);reload();
 walk6();walk6();here(Parallax);snap("08");
 tap('1');here(Parallax);tap('2');tap('4');here(Parallax);snap("09");
 tap('5');finding6();here(Branch);snap("10");
 for(int i=0;i<2;i++){
  bool hall=i!=branch;tap(hall?'2':'1');walk6();
  if(hall){
   here(Rubbing);tap('1');tap('2');reload();tap('3');snap("11");tap(13);
   here(People);tap('2');tap('3');tap(13);here(People);
   tap('1');tap('4');snap("12");tap(13);
  }else{
   here(Compass);snap("13");tap(13);here(Compass);tap(37);snap("14");tap(13);
   here(Reverse);tap('2');tap(8);tap('3');reload();tap('1');tap('2');snap("15");tap(13);
  }
  finding6();
 }
 assert(p.notes==15&&p.done==7&&p.visited==15&&p.special==15&&p.first==(branch?3:2));
 here(Order);snap("16");tap('1');tap('2');tap('C');tap('2');tap('4');reload();tap('1');tap('3');snap("17");
 tap(13);here(Landing);snap("18");tap('1');here(Landing);tap('2');walk6();
 tap(13);snap("19");for(int n=0;n<7;n++)tap(13);
 here(Write);tap('1');snap("20");tap('2');snap("21");tap('3');here(Ending);snap("22");reload();
 tap('N');here(Write);tap('2');tap('4');here(Ending);assert(p.choice==1);tap(13);here(Room);
 tap('N');assert(modal==Reset);tap(13);assert(modal==None);tap(13);here(Ending);
 puts("PASS north route, perspectives, pause/resume, notebook, both endings");
}
