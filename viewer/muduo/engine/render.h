#pragma once
extern "C" {int host_init_gl();void* host_gl(const char*);void host_capture(int);int host_dx();int host_dy();}
#if defined(_WIN32) || defined(__wasm32__)
extern "C" {float sinf(float);float cosf(float);float tanf(float);float atan2f(float,float);float sqrtf(float);float fabsf(float);float floorf(float);}
#else
#include <math.h>
#include <stdio.h>
#endif
struct V3{float x,y,z;};
static V3 operator+(V3 a,V3 b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
static V3 operator-(V3 a,V3 b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
static V3 operator*(V3 a,float n){return {a.x*n,a.y*n,a.z*n};}
static float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static float length3(V3 a){return sqrtf(dot(a,a));}
static float clampf(float a,float lo,float hi){return a<lo?lo:a>hi?hi:a;}
struct Camera{
 V3 eye;float yaw,pitch,slope;
 V3 f,r,u;
 void axes(){
  float h=sinf(yaw),v=sinf(pitch),a=cosf(yaw),b=cosf(pitch);
  f={h*b,v,-a*b};r={a,0,h};u={-h*v,b,a*v};
 }
 void look(V3 pos,V3 target,float tanhalf=.51f){
  eye=pos;V3 q=target-pos;slope=tanhalf;
  yaw=atan2f(q.x,-q.z);pitch=atan2f(q.y,sqrtf(q.x*q.x+q.z*q.z));axes();
 }
 bool project(V3 point,int&x,int&y)const{
  V3 d=point-eye;float z=dot(d,f);if(z<=.1f)return false;
  x=int(640+360*dot(d,r)/(z*slope));y=int(360-360*dot(d,u)/(z*slope));return true;
 }
};
namespace R {
#include "shaders.h"
using GLU=unsigned;
using Byte=unsigned char;
#ifdef __wasm32__
#define GL(t,s,arg) extern "C" t s arg __attribute__((import_module("env"), import_name("gl" #s)));
#else
#define GL(t,s,arg) static t (*s)arg;
#endif
#include "glfunc.def"
#undef GL
static unsigned mainP,shadowP,postP,fbo[5],textures[12],vao;
static bool ready=false;
#ifdef __wasm32__
extern "C" int host_mobile();
extern "C" void host_bind_mesh(const Byte*,const GLU*,unsigned);
extern "C" void host_end_view();
extern "C" void host_check_gl(const char*);
static bool mobile;
static const Byte* vertices;
static const GLU* indices;
#else
constexpr bool mobile=false;
#endif
static int detailSize(){return mobile?1024:2048;}
static const char* err="OpenGL 3.3";
static char logbuf[2200];
constexpr unsigned FBO=0x8d40,TEX=0xde1,DEPTH=0x1902,RGB=0x1907;
constexpr int TW=1280,TH=720;
static unsigned shader(const char* code,GLU type){
 GLU sh=CreateShader(type);ShaderSource(sh,1,&code,nullptr);CompileShader(sh);
 int ok=0;GetShaderiv(sh,0x8B81,&ok);
 if(!ok){GetShaderInfoLog(sh,sizeof(logbuf),nullptr,logbuf);err=logbuf;return 0;}return sh;
}
static GLU program(const char* vert,const char* frag){
 GLU vs=shader(vert,0x8B31),fs=shader(frag,0x8B30);
 if(!vs||!fs)return 0;
 GLU q=CreateProgram();AttachShader(q,vs);AttachShader(q,fs);LinkProgram(q);
 int ok=0;GetProgramiv(q,0x8B82,&ok);
 if(!ok){GetProgramInfoLog(q,sizeof(logbuf),nullptr,logbuf);err=logbuf;return 0;}return q;
}
struct Inst{V3 center;float rad;float matrix[12];};
struct Draw{unsigned start,count,first,n;};
struct Batch{unsigned start,count,first;float far;};
static const Inst* inst;
static const Batch* batch;
static GLU nb,ni;
// Unit 11 is the web compositor's HUD. Unit 12 keeps the small dynamic
// shadow independent of both large static campus shadow maps.
constexpr int seatUnit=12,seatSize=128;
static const Batch* seatBatch;
static Inst seat;
static V3 seatShade;
static bool seatShadowDirty;
static unsigned sceneRevision;
static float seatTurns;
static void turnSeat(float turns){
 if(!seatBatch)return;
 turns-=4.f*floorf(turns*.25f);
 if(turns==seatTurns)return;
 seatTurns=turns;
 const Inst& original=inst[seatBatch->first];
 // The seat mesh faces +Z about its local origin. Keep the original
 // translation, always recomputing from the rest pose to prevent drift.
 float a=turns*1.570796327f,c=cosf(a),s=sinf(a);
 const float* m=original.matrix;
 for(int i=0;i<3;i++){
  seat.matrix[i]=c*m[i]+s*m[8+i];
  seat.matrix[8+i]=c*m[8+i]-s*m[i];
 }
 float x=original.center.x-m[3],z=original.center.z-m[11];
 seat.center.x=m[3]+c*x+s*z;
 seat.center.z=m[11]+c*z-s*x;
 seatShadowDirty=true;sceneRevision++;
}
static void bind(int k){ActiveTexture(0x84c0+(k==11?seatUnit:k));BindTexture(TEX,textures[k]);}
static void make(int k,int w,int h,GLU fmt,const Byte* src,bool mip,bool clamp,bool shadow=false){
 bind(k);bool depth=fmt==DEPTH;
 TexImage2D(TEX,0,depth?0x81a6:fmt==RGB?0x8051:0x8229,w,h,0,fmt,depth?0x1405:0x1401,src);
 TexParameteri(TEX,0x2801,mip?0x2703:(depth&&!shadow)?0x2600:0x2601);
 TexParameteri(TEX,0x2800,depth&&!shadow?0x2600:0x2601);
 TexParameteri(TEX,0x2802,clamp?0x812f:0x2901);TexParameteri(TEX,0x2803,clamp?0x812f:0x2901);
 if(shadow){TexParameteri(TEX,0x884c,0x884e);TexParameteri(TEX,0x884d,0x203);}
 if(mip)GenerateMipmap(TEX);
}
static void sampler(GLU p,const char* name,int k){Uniform1i(GetUniformLocation(p,name),k);}
static void uni3(GLU p,const char* name,V3 val){Uniform3f(GetUniformLocation(p,name),val.x,val.y,val.z);}
static void uni1(GLU p,const char* name,float v){Uniform1f(GetUniformLocation(p,name),v);}
static void uniforms(GLU p,const Camera& cam,float noon){
 uni3(p,"eye",cam.eye);uni3(p,"front",cam.f);uni3(p,"rightV",cam.r);uni3(p,"upV",cam.u);
 uni1(p,"slope",cam.slope);uni1(p,"noon",noon);
}
static float transforms[48*12];
static V3 localShade;
static int triangleCount;
// Web mobile uploads only batches that survived the view or shadow cull.
// Desktop uses one shared index buffer with absolute byte offsets.
static const void* meshOffset(const Batch& b){
#ifdef __wasm32__
 if(mobile){
  host_bind_mesh(vertices,indices+b.start,b.count);
  return nullptr;
 }
#endif
 return (const void*)(unsigned long long)(4*b.start);
}
static void geometry(GLU prog,const Camera& cam,V3 shadow){
 int loc=GetUniformLocation(prog,"xf[0]");
 uni3(prog,"shade",shadow);
 float tanX=cam.slope*(16.f/9.f),tanY=cam.slope;
 float padX=sqrtf(1.f+tanX*tanX),padY=sqrtf(1.f+tanY*tanY);
 for(unsigned i=0;i<nb;i++){
  auto &b=batch[i];unsigned end=i+1==nb?ni:batch[i+1].first;
  bool rotating=&b==seatBatch;
  if(rotating&&shadow.z)continue;
  // Preserve nearby props. Haze rolls off before the distant city blocks
  // reach their draw limit, reducing the workload on integrated GPUs.
  float reach=b.far>100.f?b.far*.65f:b.far;
  int visible=0;
  for(unsigned j=b.first;j<end;j++){
   const Inst &m=rotating?seat:inst[j];V3 q=m.center;float r=m.rad;
   if(shadow.z){
    float half=1/shadow.z+r*1.4f;
    if(fabsf(q.x-.76f*q.y-shadow.x)>half||fabsf(q.z-.62f*q.y-shadow.y)>half)continue;
   }else{
    V3 v=q-cam.eye;float z=dot(v,cam.f);
    float farPlane=reach+r;
    if(z< -r||z>farPlane||dot(v,v)>farPlane*farPlane)continue;
    if(fabsf(dot(v,cam.r))>z*tanX+padX*r||fabsf(dot(v,cam.u))>z*tanY+padY*r)continue;
   }
   for(int t=0;t<12;t++)transforms[visible*12+t]=m.matrix[t];
   if(++visible==48){
    Uniform4fv(loc,visible*3,transforms);
    DrawElementsInstanced(4,b.count,0x1405,meshOffset(b),visible);triangleCount+=b.count/3*visible;visible=0;
   }
  }
  if(visible){
   Uniform4fv(loc,visible*3,transforms);
   DrawElementsInstanced(4,b.count,0x1405,meshOffset(b),visible);triangleCount+=b.count/3*visible;
  }
 }
}
static void shadowpass(int index,int res,V3 zone,const Camera &cam){
 BindFramebuffer(FBO,fbo[index]);Viewport(0,0,res,res);Enable(0xb71);
 Clear(0x100);UseProgram(shadowP);geometry(shadowP,cam,zone);
}
static void seatShadow(){
 BindFramebuffer(FBO,fbo[4]);Viewport(0,0,seatSize,seatSize);Enable(0xb71);
 Clear(0x100);UseProgram(shadowP);uni3(shadowP,"shade",seatShade);
 Uniform4fv(GetUniformLocation(shadowP,"xf[0]"),3,seat.matrix);
 DrawElementsInstanced(4,seatBatch->count,0x1405,meshOffset(*seatBatch),1);
 seatShadowDirty=false;
}
static bool init(const Byte* world,const Byte* maps){
 if(ready)return true;
#ifndef __wasm32__
 if(!host_init_gl())return false;
 #define GL(t,s,arg) s=(t(*)arg)host_gl("gl" #s);if(!s){err="gl" #s;return false;}
 #include "glfunc.def"
 #undef GL
#endif
 mainP=program(vertexGL,sceneGL);if(!mainP)return false;
 shadowP=program(vertexGL,depthGL);if(!shadowP)return false;
 postP=program(fullGL,finishGL);if(!postP)return false;
 const GLU* dims=(const GLU*)world;
 unsigned nv=dims[0],nf=dims[1];ni=dims[2];nb=dims[3];
 if(!nv||!nf||!nb||nv>12000000||nf>30000000||ni>100000||nb>50000){err="geometry";return false;}
 const Byte *v=world+16,*f=v+24*nv;
 inst=(const Inst*)(f+4*nf);batch=(const Batch*)(inst+ni);
 // buildworld.py tags the single rotating chair with an exactly
 // representable far distance, preserving the existing archive format.
 for(unsigned i=0;i<nb;i++)if(batch[i].far==139.25f){
  unsigned end=i+1==nb?ni:batch[i+1].first;
  if(batch[i].first>=ni||end!=batch[i].first+1){err="seat instance";return false;}
  seatBatch=&batch[i];seat=inst[seatBatch->first];
  seatShade={seat.matrix[3],seat.matrix[11],.5f};seatShadowDirty=true;break;
 }
#ifdef __wasm32__
 mobile=host_mobile();
 vertices=v;indices=(const GLU*)f;
#endif
 if(!mobile){
  GenVertexArrays(1,&vao);BindVertexArray(vao);
  unsigned vbo,ibo;GenBuffers(1,&vbo);GenBuffers(1,&ibo);
  BindBuffer(0x8892,vbo);BufferData(0x8892,nv*24,v,0x88e4);
  BindBuffer(0x8893,ibo);BufferData(0x8893,nf*4,f,0x88e4);
  for(unsigned i=0;i<4;i++)EnableVertexAttribArray(i);
  VertexAttribPointer(0,3,0x1406,0,24,nullptr);
  VertexAttribPointer(1,4,0x1400,0,24,(void*)12);
  VertexAttribPointer(2,4,0x1401,1,24,(void*)16);
  VertexAttribPointer(3,2,0x1403,1,24,(void*)20);
 }
#ifdef __wasm32__
 host_check_gl("模型缓冲区");
#endif
 GenTextures(12,textures);
 make(0,256,256,0x1903,maps,true,true);maps+=65536;
 for(int k=1;k<=3;k++){make(k,1024,1024,RGB,maps,true,false);maps+=3145728;}
 make(4,768,512,RGB,maps,true,true);maps+=1179648;
 make(5,2048,1024,RGB,maps,true,false);
 int atlas=mobile?1:4096;
 make(6,atlas,atlas,DEPTH,nullptr,false,true,true);
 make(7,detailSize(),detailSize(),DEPTH,nullptr,false,true,true);
 make(8,TW,TH,RGB,nullptr,false,true);make(9,TW,TH,DEPTH,nullptr,false,true);
 make(10,1280,720,RGB,nullptr,false,true);
 make(11,seatSize,seatSize,DEPTH,nullptr,false,true,true);
#ifdef __wasm32__
 host_check_gl("纹理与阴影贴图");
#endif
 GenFramebuffers(5,fbo);
 for(int i=0;i<5;i++){
  BindFramebuffer(FBO,fbo[i]);
  if(i!=3)FramebufferTexture2D(FBO,0x8d00,TEX,textures[i<2?6+i:i==2?9:11],0);
  if(i<2||i==4){DrawBuffer(0);ReadBuffer(0);}
  else FramebufferTexture2D(FBO,0x8ce0,TEX,textures[i==2?8:10],0);
  if(CheckFramebufferStatus(FBO)!=0x8cd5){err="framebuffer";return false;}
 }
 UseProgram(mainP);const char* names[]={"maskTex","stone","asphalt","turf","flag","sky","shadeMap","detailMap"};
 for(int i=0;i<8;i++)sampler(mainP,names[i],i);
 sampler(mainP,"seatMap",seatUnit);uni3(mainP,"seatShadow",seatShade);
 UseProgram(shadowP);sampler(shadowP,"maskTex",0);
 UseProgram(postP);sampler(postP,"frameC",8);sampler(postP,"frameZ",9);sampler(postP,"sky",5);
 DepthFunc(0x201);
 // A cleared depth of 1 keeps distant surfaces lit on mobile.
 if(mobile){BindFramebuffer(FBO,fbo[0]);Clear(0x100);}
 else shadowpass(0,atlas,{-58.f,-187.f,1/365.f},Camera{});
#ifdef __wasm32__
 host_check_gl("光照与阴影初始化");
#endif
 if(GetError()){err="GPU initialization";return false;}
 ready=true;return true;
}
static void render(const Camera& cam,unsigned *dest,float noon=1.f){
 if(!ready)return;
 if(seatShadowDirty)seatShadow();
 if(localShade.z==0||fabsf(localShade.x-cam.eye.x)>19.f||fabsf(localShade.y-cam.eye.z)>19.f){
  localShade=cam.eye.x>450.f?V3{496.f,cam.eye.z < -225.f ? -247.5f : -197.5f,1.f/9.f}:V3{cam.eye.x,cam.eye.z,1.f/39};
  shadowpass(1,detailSize(),localShade,cam);
 }
 triangleCount=0;
 BindFramebuffer(FBO,fbo[2]);Viewport(0,0,TW,TH);Enable(0xb71);ClearColor(.7,.77,.85,1);Clear(0x4100);UseProgram(mainP);
 uniforms(mainP,cam,noon);uni3(mainP,"nearShadow",localShade);
 geometry(mainP,cam,{});
 BindFramebuffer(FBO,fbo[3]);Disable(0xb71);Viewport(0,0,1280,720);UseProgram(postP);
 uniforms(postP,cam,noon);DrawArrays(4,0,3);
#ifdef __wasm32__
 if(mobile)host_end_view();
#endif
 if(dest)ReadPixels(0,0,1280,720,0x80e1,0x1401,dest);
}
}
