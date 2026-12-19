// The same world and material set are used for walking, close-ups and station previews.
namespace Field {
struct View{V3 pos,aim;float lens;};
static constexpr View views[]={
 {{-32,1.67f,-10.5f},{-44.4f,6.1f,-11.6f},.59f},
 {{-233,1.65f,-204.5f},{-230,2.45f,-214},.54f},
 {{-111.4f,1.64f,-264.6f},{-111.4f,1.91f,-271},.53f},
 {{156,1.64f,-36},{156,1.49f,-45},.51f},
 {{-5,1.68f,-321},{-.6f,6.12f,-300},.54f},
 {{112,1.69f,-121},{112,2,-131},.49f},
 {{-8,1.67f,-19},{0,13,-100},.40f},
 {{-42,2.5f,14},{-53,4.8f,-24},.42f},
 {{-32,1.67f,-11.6f},{-44.4f,7.5f,-11.6f},.48f},
 {{-56,1.65f,-11.6f},{-44.4f,7.5f,-11.6f},.48f},
 {{-239,1.7f,-210},{-240,5.3f,-226},.46f},
 {{-4,1.7f,-312},{-1,3,-300},.48f},
 {{-56,1.65f,-11.6f},{-44.4f,6.1f,-11.6f},.59f},
 {{-37,1.67f,14},{-35,4,-38},.47f}
};
struct Point{V3 p;float range,focus;};
static constexpr Point clues3[6][3]={
 {{{-43.16f,8.38f,-11.6f},12.f,.29f},{{-45.6f,8.55f,-11.6f},12.f,.27f},{{-34,.49f,-2},3.6f,.295f}},
 {{{-230,2.58f,-212.74f},6.3f,.28f},{{-227,.53f,-211.5f},3.6f,.295f},{{-230,1.0f,-212.54f},4.4f,.25f}},
 {{{-110.55f,1.94f,-270.8f},5.5f,.47f},{{-108.22f,2.15f,-270.87f},5.5f,.41f},{{-113.75f,3.1f,-272.1f},5.5f,.38f}},
 {{{156.55f,1.95f,-44.69f},6.4f,.359f},{{155.45f,1.95f,-44.69f},6.4f,.359f},{{151.6f,.96f,-44},3.6f,.295f}},
 {{{-4,1.09f,-306.5f},3.7f,.426f},{{0,2.1f,-300.56f},6.5f,.35f},{{4,.5f,-306.5f},3.6f,.295f}},
 {{{112,.69f,-130.41f},4.8f,.29f},{{115,.53f,-129},3.6f,.22f},{{109,.55f,-129},3.6f,.38f}}
};
static constexpr S instruction[6][2]={
 {"到木铎东侧，抬头查看两字篆书","到木铎西侧，抬头查看竖排题字"},
 {"走近五四纪念碑，读碑额","去右侧的长椅上找旧地图"},
 {"走近月洞门旁的石峰","查看奇石右侧的竹节"},
 {"走近石碑，读右侧四个字","看左侧四个字，找相同的字"},
 {"到玻璃门右前方查目录卡","走近正中的玻璃门"},
 {"走近石像，查石座上的铭牌","去右侧的长椅上找录音笔"}
};
struct Block{float x,z,rx,rz;};
static constexpr Block blocks[]={
 {-164.10f,-243.4f,.54f,.3f},{-168.90f,-243.4f,.54f,.3f},
 {-85,-270,1.57f,1.57f},{-71,-254,.83f,1.72f},
 {-168.11f,-240.405f,1.35f,1.05f},{-164.89f,-240.405f,1.35f,1.05f},
 {-166.5f,-242.38f,.60f,.60f},{-166.5f,-243.40f,1.99f,.36f},
 {-167.46f,-242.64f,.51f,.38f},{-165.54f,-242.64f,.51f,.38f},
 {-34,-2,1.12f,.56f},{-230,-213,1.3f,.92f},{-227,-211.5f,1.14f,.56f},
 {-115.85f,-272.35f,1.06f,.47f},{-111.71f,-272.35f,1.05f,.47f},{-110.55f,-271,1.16f,1.02f},
 {-108.22f,-271,1.18f,.6f},{156,-45,3.7f,.91f},{151.6f,-44,.36f,.36f},
 {-4,-306.5f,.78f,.52f},{4,-306.5f,1.16f,.56f},
 {112,-131,1.35f,1.15f},{115,-129,1.16f,.56f},{109,-129,.56f,.52f}
};
static int floorCm(float x,float z){
 if(!(x>-310&&x<190&&z>-409&&z<71))return -32768;
 for(auto b:blocks)if(fabsf(b.x-x)<b.rx&&fabsf(b.z-z)<b.rz)return -32768;
 if(fabsf(x+166.5f)<3.2f&&z>=-243.65f&&z<=-239.4f)return 18;
 return ((const short*)(raw+navOffset))[int((z+409)*4)*2000+int((x+310)*4)];
}
static float ground(float x,float z){return .01f*floorCm(x,z);}
static Camera cam;
static int freeView=13,sceneTag=-1;
static bool roam=false,clean=false,labels=false;
static U lastFrame=0;
static bool moving=false;
static float daylight=1;
static U still[12][W*H],live[W*H];
static bool ready[12];
static Camera lastCam;
static float lastLight=-2;
static bool lastComposite=false;
static unsigned lastSceneRevision;
static void paint(Camera c,float light,U*target){
 if(target!=live||lastLight!=light||lastComposite!=composite3D||lastSceneRevision!=R::sceneRevision||
    lastCam.eye.x!=c.eye.x||lastCam.eye.y!=c.eye.y||lastCam.eye.z!=c.eye.z||
    lastCam.yaw!=c.yaw||lastCam.pitch!=c.pitch||lastCam.slope!=c.slope){
  R::render(c,composite3D?nullptr:target,light);
  if(target==live){lastCam=c;lastLight=light;lastComposite=composite3D;lastSceneRevision=R::sceneRevision;}
 }
}
static const U* stillImage(int id){
 if(!ready[id]){
  auto v=views[id];Camera c;c.look(v.pos,v.aim,v.lens);
  paint(c,id==6?.07f:id==7?.79f:id==9?.25f:id==11?.30f:.97f,still[id]);
  ready[id]=true;lastLight=-2;
 }
 return still[id];
}
// Q follows a world point over a short arc. Crossing north never spins the
// long way around, and any deliberate camera input hands control back.
static bool focusing=false,lensMoving=false,heightMoving=false;
static V3 focusPoint;
static float focusProgress;
static void focusOn(V3 p){
 if(focusing&&focusPoint.x==p.x&&focusPoint.y==p.y&&focusPoint.z==p.z)return;
 focusPoint=p;focusProgress=0;focusing=true;
}
static void cancelAim(){focusing=false;}
static bool settling(){return focusing||lensMoving||heightMoving;}
static void spawn(int n){
 cancelAim();lensMoving=heightMoving=false;
 auto a=views[n];
 float y=ground(a.pos.x,a.pos.z);
 a.pos.y=y+1.67f;cam.look(a.pos,a.aim,.59f);lastFrame=0;
 sceneTag=n;
}
static void slide(float dx,float dz){
 float &x=cam.eye.x,&z=cam.eye.z;
 int n=1+int(11*(fabsf(dx)+fabsf(dz)));
 dx/=n;dz/=n;
 for(int i=0;i<n;i++){
  if(diff(floorCm(x+dx,z)-floorCm(x,z))<=30)x+=dx;
  if(diff(floorCm(x,z+dz)-floorCm(x,z))<=30)z+=dz;
 }
}
static void aim(V3 p){
 cancelAim();
 cam.look(cam.eye,p,cam.slope);
 cam.pitch=clampf(cam.pitch,-1.52f,1.52f);cam.axes();
}
// Stable approximation of 1 - exp(-x) at varying frame rates.
static float damping(float x){return 1.f-1.f/(1.f+x+x*x*(.5f+x*.16666667f));}
static float ease(float t){return t*t*(3.f-2.f*t);}
static void move(){
 bool zoom=held['Z'];
 U elapsed=now-lastFrame;
 float dt=!lastFrame?0:elapsed>250?.016f:clampf(elapsed*.001f,0,.125f);
 lastFrame=now;
 float lens=zoom?.251f:.59f;
 cam.slope+=damping(24.f*dt)*(lens-cam.slope);
 lensMoving=fabsf(lens-cam.slope)>.0007f;
 if(!lensMoving)cam.slope=lens;
 float sens=.00235f*cam.slope/.59f;
 int dx=host_dx(),dy=host_dy();
 int pan=int(held[39])-int(held[37]),tilt=int(held[38])-int(held[40]);
 if(dx||dy||pan||tilt)cancelAim();
 if(focusing){
  V3 v=focusPoint-cam.eye;
  float yaw=atan2f(v.x,-v.z),pitch=clampf(atan2f(v.y,sqrtf(v.x*v.x+v.z*v.z)),-1.52f,1.52f);
  float delta=yaw-cam.yaw;
  if(delta>3.141593f)delta-=6.2831853f;
  if(delta< -3.141593f)delta+=6.2831853f;
  float prev=ease(focusProgress);
  focusProgress=clampf(focusProgress+dt/.26f,0,1);
  if(focusProgress>=1.f||prev>=.99999f){
   cam.yaw=yaw;cam.pitch=pitch;cancelAim();
  }else{
   float fraction=(ease(focusProgress)-prev)/(1.f-prev);
   cam.yaw+=fraction*delta;cam.pitch+=fraction*(pitch-cam.pitch);
  }
 }
 cam.yaw+=dx*sens+dt*1.67f*pan;
 cam.pitch=clampf(cam.pitch-dy*sens+dt*1.27f*tilt,-1.52f,1.52f);
 if(cam.yaw>3.141593f)cam.yaw-=6.2831853f;
 if(cam.yaw< -3.141593f)cam.yaw+=6.2831853f;
 cam.axes();
 float forward=int(held['W'])-int(held['S']),side=int(held['D'])-int(held['A']);
 float speed=(zoom?1.65f:held[16]?6.25f:3.4f)*dt*((forward&&side)?.707107f:1);
 float x=cam.eye.x,z=cam.eye.z;
 if(forward||side)slide((cam.r.x*side+cam.r.z*forward)*speed,(cam.r.z*side-cam.r.x*forward)*speed);
 moving=x!=cam.eye.x||z!=cam.eye.z;
 float y=ground(cam.eye.x,cam.eye.z)+1.67f;
 cam.eye.y+=damping(16*dt)*(y-cam.eye.y);
 heightMoving=fabsf(y-cam.eye.y)>=.004f;
 if(!heightMoving)cam.eye.y=y;
}
static float distance(V3 a,V3 b){a.y=b.y=0;return length3(a-b);}
static bool sameSide(int s,int k){
 V3 e=cam.eye;
 if(s==0&&k<2)return (k?e.x< -50:e.x> -38.7f)&&fabsf(e.z+11.6f)<7.55f;
 if(s==1&&k!=1)return e.z>-212.72f;
 if(s==3&&k!=2)return e.z>-44.6f;
 if(s==4&&k==1)return e.z<-300.6f;
 if(s==5&&k==0)return e.z>-130.32f;
 if((s==0&&k==2)||(s==1&&k==1)||(s==5&&k==1))return e.z>clues3[s][k].p.z-.2f;
 if(s==4&&k!=1)return e.z< -306.35f;
 return true;
}
static int next(int place,int seen,int side){
 int k=place==0?side:0;
 if(!(seen&(1<<k)))return k;
 if(!(seen&(1<<(1-k))))return 1-k;
 return (seen&4)?-1:2;
}
static V3 waypoint(int place,int k){
 V3 target=clues3[place][k].p,e=cam.eye;
 if(place==0&&k!=2&&!sameSide(0,k)){
  bool north=e.z<-11.6f;float z=north?-20.45f:-2.72f;
  if(e.z< -18.7f||e.z> -4.4f){
   if(k?e.x> -51.5f:e.x< -37.6f)return {k?-53.3f:-35.4f,1.5f,z};
  }else if(k?e.x>-39:e.x< -49)return {k?-35.4f:-53.3f,1.5f,z};
  return {k?-53.3f:-35.4f,1.5f,-11.6f};
 }
 return target;
}
} // namespace Field
static void back(int id){
 const U*src=Field::stillImage(id);
 for(int i=0;i<W*H;i++)px[i]=src[i];
}
static void image(int id,int x,int y,int w,int h){
 const U*src=Field::stillImage(id);
 int sw=low(W,H*w/h),sh=low(H,W*h/w);
 for(int j=0;j<h;j++){
  const U*r=src+((H-sh)/2+j*sh/h)*W+(W-sw)/2;
  U*d=px+(y+j)*W+x;
  for(int i=0;i<w;i++)d[i]=r[i*sw/w];
 }
}
