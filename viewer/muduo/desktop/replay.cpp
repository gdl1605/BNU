// Deterministic game-level input replay. Relocate to authored probe points, then aim and inspect via game inputs.
#include <cstdio>
#include <cstdlib>
#include <cassert>
#include <cstring>
#include "game.cpp"
static Save testStore{};
static U rgb[W*H];static int lastSound=-1;
extern "C" int host_assets(void*p,int n){auto fp=fopen("assets.nw","rb");assert(fp);int ok=fread(p,1,n,fp)==(unsigned)n;fclose(fp);return ok;}
extern "C" int host_save(const void*p,int n){if(n!=sizeof(Save))return 0;memcpy(&testStore,p,n);return 1;}
extern "C" int host_load(void*p,int n){if(n!=sizeof(Save))return 0;memcpy(p,&testStore,n);return 1;}
extern "C" void host_sound(const void*p){lastSound=-1;if(p){if(p==audible){lastSound=4;return;}assert(!memcmp(p,"RIFF",4));for(int i=0;i<4;i++)if(p==raw+songs[i])lastSound=i;assert(lastSound>=0);}}
extern "C" void host_quit(){assert(0);}
static int dx=0,dy=0,locked=0;
extern "C" int host_dx(){return dx;}
extern "C" int host_dy(){return dy;}
extern "C" void host_gl_error(const char*s){fprintf(stderr,"OpenGL error %s\n",s);abort();}
extern "C" void host_capture(int lock){locked=lock;}
static U t=0;
static void frame(int code=0,int x=-1,int y=-1,U dt=67,int heldcode=0){
 B k[256]={},e[256]={};if(code)k[code]=e[code]=1;
 if(heldcode)k[heldcode]=1;
 game_frame(rgb,t+=dt,x,y,k,e);
 assert(locked==(mode==Explore?(Field::roam?2:1):0));assert(R::GetError()==0);
 dx=dy=0;
}
static bool dump=false;
static void shot(const char*name,int k=0,int x=-1,int y=-1){
 frame(0,x,y,100,k);
 if(!dump)return;
 char path[1024];snprintf(path,sizeof path,"frames/%s.ppm",name);
 auto fp=fopen(path,"wb");if(!fp)return;
 fprintf(fp,"P6\n1280 720\n255\n");
 for(U a:rgb){putc(a>>16&255,fp);putc(a>>8&255,fp);putc(a&255,fp);}fclose(fp);
}
static void check(Mode want){
 if(mode!=want){fprintf(stderr,"MODE actual %d expected %d step %d place %d\n",mode,want,state.step,place);abort();}
}
static void probe(int n,int k){
 using namespace Field;
 static constexpr float coords[6][3][2]={
  {{-33,-11.6f},{-56,-11.6f},{-34,.1f}},
  {{-230,-208.7f},{-227,-209.5f},{-230,-209.7f}},
  {{-110.7f,-266.8f},{-108,-266.8f},{-113.7f,-267.3f}},
  {{154,-40},{157,-40},{151.6f,-42}},
  {{-4,-309},{0,-305},{4,-309}},
  {{112,-127},{115,-127},{109,-127}}
 };
 auto a=coords[n][k];float y=ground(a[0],a[1]);
 if(y< -1)fprintf(stderr,"probe blocked %d %d\n",n,k);assert(y> -1);
 cam.eye={a[0],y+1.67f,a[1]};aim(clues3[n][k].p);
}
static void mobility(){
 using namespace Field;
 frame('G');check(Explore);assert(roam);shot("00_roam");
 frame('1');frame();float x=cam.eye.x;
 frame('W',-1,-1,100);assert(cam.eye.x<x-.2f);
 float yaw=cam.yaw;dx=100;frame();assert(cam.yaw>yaw+.2f);
 frame('T');assert(daylight<.1f);shot("00_dusk");frame('T');frame('T');
 frame('R');slide(-25,0);assert(cam.eye.x>=-39.f);
 spawn(0);slide(-3,-10.5f);slide(-18,0);slide(0,9);
 fprintf(stderr,"after north detour %.2f,%.2f\n",cam.eye.x,cam.eye.z);
 assert(cam.eye.x<-50.f&&sameSide(0,1));frame('G');check(Title);assert(!canResume);
}
static void run(int b){
 game_init();Seat::active=false;if(!b)mobility();shot("01_title");check(Title);
 frame('H');check(Info);shot("02_rules");frame(27);check(Title);
 if(canResume){frame(13);check(End);frame(13);frame('N');check(Confirm);frame(13);}else frame(13);
 check(Choose);shot("03_choose");
 frame('1'+(1-b));check(Letter);frame(27);check(Choose);
 frame('1'+b);check(Letter);shot(b?"04_letter_b":"04_letter_a");
 frame('P');assert(lastSound==3);frame(0,-1,-1,11001);assert(lastSound==0);frame(13);check(Finding);shot("04b_locate");frame(49);check(Finding);frame(50);check(Explore);
 frame(86);check(Album);shot("04c_photo");frame(71);shot("04d_roll");frame(86);check(Explore);
 assert(state.route==b&&state.step==0);
 frame(27);check(Pause);frame(13);check(Explore);
 S loc[]={"05_bell","13_stele","14_bamboo","15_motto","16_library","17_statue"};
 S qq[]={"07_code","18_year","19_strips","20_encode","21_pin","22_wave"};
 int destination[]={5,2,4,6,3,1};
 for(int i=0;i<6;i++){
  int n=place;assert(n==route(i));check(Explore);
  shot(loc[n],32);
  if(!n){frame('Q');shot("05_aim");assert(Field::sameSide(0,b));}
  for(int j=0;j<3;j++){
   int k=(!n&&b&&j<2)?1-j:j;
   if(b&&k==2)continue;
   probe(n,k);
   if(i==3&&!k)shot("20_zoom",'Z');
   if(!b&&n==0&&k==1)shot("05_back");
   frame(j%2?'E':1);
   if(mode!=Inspect||spot!=k)fprintf(stderr,"BAD pick %d %d at step %d, mode %d actual spot %d\n",n,k,i,mode,spot);
   check(Inspect);assert(spot==k);
   char title[60];snprintf(title,60,"e%d_%d",n,k);shot(title);
   frame(13);check(Explore);
  }
  frame(9);check(Notebook);if(i==1)shot("10_notes");frame(9);check(Explore);
  frame('F');check(Puzzle);shot(qq[n]);
  if(i==1){frame(27);check(Explore);game_init();Seat::active=false;frame(13);check(Explore);assert(state.step==1);frame('F');check(Puzzle);}
  frame('H');frame('H');frame('H');
  switch(n){
   case 0:frame('4');check(Puzzle);frame(b?'3':'2');break;
   case 1:frame('1');check(Puzzle);frame('3');break;
   case 2:frame('2');frame('4');frame('3');frame('1');shot("19_result");frame(13);break;
   case 3:frame('2');frame('6');frame(13);break;
   case 4:frame('2');frame('6');frame(13);break;
   case 5:if(!b){frame(1,930,377);frame(0,755,377,25,1);frame();}else for(int k=0;k<7;k++)frame(37);
    assert(offset==-7);frame(80);assert(lastSound==4);frame(0,-1,-1,4500);assert(lastSound==1);frame(13);assert(calibrated);shot("23_wave_done");frame('2');break;
  }
  check(Solved);if(n==0)shot("08_solved");if(n==5)shot("24_note");frame(13);
  if(n==4){check(Interview);frame(49);shot("24a_interview");frame(13);check(Interview);frame(50);shot("24b_interview");frame(13);}
  if(i<5){check(Map);if(!i)shot("09_map");frame('0'+destination[n]);check(Map);frame('0'+destination[route(i+1)]);check(Explore);}
 }
 assert(extras()==(b?0:6));check(Board);frame('1');assert(state.verdict==0);frame('2');frame('4');frame('6');shot("25_board");
 frame(13);check(Report);frame(49);frame(54);frame(55);frame(13);check(Report);frame(50);shot("25b_label");frame(13);check(Memory);shot("26_child");frame(13);check(Monday);shot("27_monday");frame(13);check(Hold);assert(lastSound==-1);
 shot("28_silence");frame(0,-1,-1,7800);check(Hold);frame(0,-1,-1,201);check(End);assert(!state.ending);shot("29_wait");
 frame('R');frame(13);frame(32);check(End);assert(state.ending);shot("30_reply");frame(13);check(Title);
 printf("PASS %c · all six scenes, 3D probes, notebook, puzzle retry, reload, sound clock, route gates, judgment, both endings.\n",b?'B':'A');
}
int main(int argc,char**){dump=argc>1;run(0);dump=false;run(1);return 0;}
