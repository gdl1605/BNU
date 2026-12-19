// Continuous navigation from each spawn with no teleport within a station.
// Integrate input at 60 Hz, then submit E through the actual scene and depth test.
#define main regression_main
#include "replay.cpp"
#undef main
static void walkTo(int n,int k){
 using namespace Field;
 B keys[256]={};held=keys;keys['W']=1;keys['Q']=1;
 V3 target=clues3[n][k].p;
 int start=t;
 for(int i=0;i<1200;i++){
   V3 a=waypoint(n,k);aim(a);
   if(sameSide(n,k)&&distance(cam.eye,target)<clues3[n][k].range-.45f)break;
   now=t+=17;move();
 }
 fprintf(stderr,"approach s%d item%d %.1fs (%.1f,%.1f) %.1fm\n",n,k,(t-start)*.001,cam.eye.x,cam.eye.z,distance(cam.eye,target));
 assert(sameSide(n,k)&&distance(cam.eye,target)<=clues3[n][k].range);
 aim(target);frame('E');check(Inspect);assert(spot==k);frame(13);check(Explore);
}
int main(){
 using namespace Field;
 game_init();Seat::active=false;frame();
 for(int side=0;side<2;side++){
  change(Choose);state.route=side;
  for(int step=0;step<6;step++){
   state.step=step;change(step?Map:Finding);change(Explore);frame();
   int k=place==0?side:0;
   walkTo(place,k);walkTo(place,1-k);
   assert((state.seen[place]&3)==3);
  }
 }
 puts("PASS 24 continuous approaches including both detours, two routes, E and depth check");
}
