// Captures the game frame buffer. Cuts between locations and probe points,
// camera rails for the exterior sweeps, actual gameplay rendering and UI.
#define main regression_main
#include "replay.cpp"
#undef main
static int total;
static void emit(int count=1){
 for(int i=0;i<count;i++){if(fwrite(rgb,4,W*H,stdout)!=W*H)abort();total++;}
}
static void stand(int frames){
 frame();emit(frames);
}
static void shot3D(int frames,V3 a,V3 b,V3 focus,V3 end,bool hud=true,bool ease=false){
 Field::clean=!hud;
 for(int i=0;i<frames;i++){
  float u=i/(frames-1.f);
  if(ease)u=u*u*(3-2*u);
  V3 p=a+(b-a)*u;
  assert(Field::floorCm(p.x,p.z)>-100);
  p.y=Field::ground(p.x,p.z)+1.67f;
  Field::cam.look(p,focus+(end-focus)*u);
  frame(0,-1,-1,63);emit();
 }
 Field::clean=false;
 fprintf(stderr,"frames %d\n",total);
}
int main(){
 game_init();Seat::active=false;stand(24);
 frame('G');check(Explore);
 shot3D(47,{-37,0,14},{-36,0,3},{-33,5,-34},{-40,5.2f,-13},false);
 frame('G');frame(13);check(Choose);stand(23);
 frame('1');stand(16);frame(13);stand(15);frame(50);
 shot3D(32,{-32,0,-10},{-35,0,-11.6f},{-44.4f,5.9f,-11.6f},{-43.16f,8.38f,-11.6f},true,true);
 frame('E');check(Inspect);stand(19);frame(13);
 shot3D(56,{-35,0,-20.7f},{-53.6f,0,-20.7f},{-44.4f,4.0f,-11.6f},{-44.4f,5.5f,-11.6f},false,true);
 probe(0,1);frame('Q');frame('E');check(Inspect);stand(17);frame(13);frame('F');stand(13);frame('2');frame(13);check(Map);stand(18);
 frame('2');check(Explore);
 shot3D(30,{-234,0,-203},{-231,0,-207.8f},{-234,3,-215},{-230,2.45f,-213});
 probe(1,1);frame('E');check(Inspect);stand(14);
 state.step=2;change(Map);change(Explore);
 shot3D(26,{-113.75f,0,-264.6f},{-110.2f,0,-265.7f},{-112.9f,1.92f,-271},{-110.12f,2.19f,-271},false);
 state.step=3;change(Map);change(Explore);
 shot3D(20,{155,0,-36},{156,0,-39},{155,1.71f,-45},{156,1.22f,-45},false);
 state.step=4;change(Map);change(Explore);
 shot3D(35,{-5,0,-321},{-3.9f,0,-311},{-.6f,7.3f,-300},{-2.7f,2.4f,-302});
 probe(4,0);frame('E');check(Inspect);stand(14);
 state.step=5;change(Map);change(Explore);
 shot3D(23,{112,0,-121},{113,0,-124},{112,2.07f,-131},{112,1.65f,-131},false);
 probe(5,1);frame('E');check(Inspect);stand(13);change(Puzzle);
 frame(1,930,377);for(int j=0;j<24;j++){frame(0,930-175*j/23,377,62,1);emit();}frame();emit(8);
 change(Title);stand(22);
 fprintf(stderr,"complete %d frames\n",total);
}
