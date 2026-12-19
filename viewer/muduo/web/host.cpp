#include "../engine/game.cpp"
static U screen[W*H];
static B keyboard[512];
extern "C" {
B* data(){return raw;}
unsigned size(){return assetsSize;}
B* keys(){return keyboard;}
U* pixels(){return screen;}
int status(){if(North::active)return North::walking()?4:80+North::screen();return Seat::active?(Seat::page==Seat::Walk?4:32+int(Seat::page)):int(mode);}
int awake(){if(North::active)return North::awake();return Seat::animating();}
int seatCase(){return North::active||Seat::active;}
int station(){return Seat::active?Seat::p.station:place;}
int collected(){return Seat::active?Seat::p.seen:state.seen[place];}
int frame(U time,int x,int y){
 game_frame(screen,time,x,y,keyboard,keyboard+256);
 return composite3D;
}
void start(){game_init();}
}
