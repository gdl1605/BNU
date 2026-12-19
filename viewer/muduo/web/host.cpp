#include "../engine/game.cpp"
static U screen[W*H];
static B keyboard[512];
extern "C" {
B* data(){return raw;}
unsigned size(){return assetsSize;}
B* keys(){return keyboard;}
U* pixels(){return screen;}
int status(){return int(mode);}
int station(){return place;}
int collected(){return state.seen[place];}
int frame(U time,int x,int y){
 game_frame(screen,time,x,y,keyboard,keyboard+256);
 return composite3D;
}
void start(){game_init();}
}
