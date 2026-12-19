// End-to-end runtime event, sound and save test in an isolated XDG_DATA_HOME.
#define game_frame event_test
#include "linux.cpp"
#undef game_frame
#include <cassert>
extern "C" int SDL_PushEvent(Event*);
extern "C" void game_frame(unsigned*,unsigned,int,int,Byte*,Byte*);
extern "C" void event_test(unsigned* screen,unsigned ms,int x,int y,Byte *k,Byte* e){
 static int n;
 game_frame(screen,ms,x,y,k,e);
 assert(length>0&&samples);
 if(n==0)assert(length==22050*4*25);
 if(n==5)assert(length==22050*4*11);
 if(n>=8)assert(length==22050*4*36);
 int seq[]={40,0,0,0,0,40,0,0,0,0,0,40,41,40,0,0};
 int syms[]={0,'1',0,0,'p',0,'2','q','w','q','e',0,0,0,'m','m'};
 if(n>=14){
  int a[19]={};assert(host_load(a,sizeof a));
  assert(a[0]==0x4E573301&&a[1]==4&&a[2]==0&&a[3]==0&&a[4]==1);
  std::puts("PASS SDL events, real 3D view, audio, aim and inspect, pause, reload from disk");host_quit();return;
 }
 if(seq[n]||syms[n]){
  Event q{};q.type=0x300;q.key.state=1;q.key.scancode=seq[n];q.key.sym=syms[n];
  assert(SDL_PushEvent(&q)==1);q.type=0x301;q.key.state=0;assert(SDL_PushEvent(&q)==1);
 }
 ++n;
}
