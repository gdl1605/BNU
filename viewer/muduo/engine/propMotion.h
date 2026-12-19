// Camera-space silver print. Keep the desktop and premultiplied Wasm HUD on
// the same raster path. Paper coordinates match the cabinet and reader.
namespace PrintMotion {
constexpr float pi=3.14159265f;
constexpr U raiseMs=355,turnMs=480,storeMs=780;
static U raised,flipped;
static float beginTurn,endTurn;
static float angleAt(U clock){
 float t=Field::ease(clampf(float(clock-flipped)/turnMs,0,1));
 return beginTurn+(endTurn-beginTurn)*t;
}
static void turnTo(float side){
 beginTurn=angleAt(now);endTurn=side;flipped=now;
}
struct Point {float x,y;};
struct Pose {
 float x,y,width,turn,pitch,roll;
};
struct Plane {
 V3 right,down;
 float x,y;
 // Each point on the sheet has its own depth. At 90 degrees the visible
 // surface reduces to the cut edge. The far face has its own reading order.
 static constexpr float focus=1480.f;
 Point project(float u,float v)const{
  u-=pw*.5f;v-=ph*.5f;
  V3 a=right*u+down*v;
  float k=focus/(focus+a.z);
  return {x+k*a.x,y+k*a.y};
 }
};
static Plane plane(Pose q){
 float r=cosf(q.roll),s=sinf(q.roll),a=cosf(q.turn),b=sinf(q.turn);
 float c=cosf(q.pitch),d=sinf(q.pitch),k=q.width/pw;
 V3 right={r*a,s*a,-b},down={r*b*d-s*c,s*b*d+r*c,a*d};
 return {right*(a<0?-k:k),down*k,q.x,q.y};
}
static Pose holding(int id){
 float lift=1-smooth(raised,raiseMs);
 float phase=id==2?0:angleAt(now);
 float arc=sinf(phase*pi);
 return {505+12*arc-13*lift,262+68*lift-10*arc,550-32*lift-17*arc,
         -.075f+phase*pi+.13f*lift,.077f-.18f*lift+.045f*arc,
         -.026f+.045f*phase-.034f*arc-.042f*lift};
}
static Pose saved;
static int savedFace;
static Grip pinch(const Plane& sheet,Pose q){
 float cross=fabsf(sinf(q.turn));
 float side=(1-cosf(q.turn))*.5f;
 // The index slides down the margin into the unprinted bottom corner of
 // the reverse, clearing both the frame number and the final name.
 float pivot=1-Field::ease(clampf(fabsf(cosf(q.turn))/.16f,0,1));
 Point a=sheet.project(pw*.5f*pivot,248+86*side-15*cross);
 float reach=Field::ease(clampf((a.x-243)/230,0,1));
 return {a.x,a.y,.523f+.14f*reach,-.137f-.56f*reach};
}
// Opaque texture interpolation is independent of HUD alpha.
static U lerpInk(U a,U b,int f){
 return ((((a&0xff00ff)*(256-f)+(b&0xff00ff)*f)>>8)&0xff00ff)|
        ((((a&0xff00)*(256-f)+(b&0xff00)*f)>>8)&0xff00);
}
static U sample(float x,float y){
 x=clampf(x-.5f,0,pw-1.001f);y=clampf(y-.5f,0,ph-1.001f);
 int u=int(x),v=int(y),t=int((x-u)*256);
 const U* r=paperLayer+v*W+u;
 U tex=lerpInk(lerpInk(r[0],r[1],t),lerpInk(r[W],r[W+1],t),int((y-v)*256));
 return fiber(tex,u,v);
}
struct Edge {
 float a,b,c;
 float distance(float x,float y)const{return x*a+y*b+c;}
};
static Edge side(Point a,Point b){
 float x=a.y-b.y,y=b.x-a.x;
 float k=1.f/sqrtf(.00001f+x*x+y*y);
 return {x*k,y*k,-(x*a.x+y*a.y)*k};
}
static bool paint(int id,Pose q,Grip grip,int lip=H){
 Plane sheet=plane(q);
 Point a[4]={sheet.project(0,0),sheet.project(pw,0),sheet.project(pw,ph),sheet.project(0,ph)};
 Edge e[4];
 int l=W,r=0,t=H,b=0;
 for(int k=0;k<4;k++){
  e[k]=side(a[k],a[(k+1)%4]);
  l=low(l,int(a[k].x));r=high(r,int(a[k].x));
  t=low(t,int(a[k].y));b=high(b,int(a[k].y));
 }
 float oblique=fabsf(sinf(q.turn)),face=fabsf(cosf(q.turn));
 float edge=1.3f+oblique*1.2f;
 // Front and back share one sheet and cannot be visible simultaneously.
 preparePaper(id);
 V3 u=sheet.right,v=sheet.down;
 float hx=cosf(grip.angle)/grip.scale,hy=sinf(grip.angle)/grip.scale;
 float den=u.x*v.y-v.x*u.y;
 float dx=(v.z*u.y-u.z*v.y)/Plane::focus,dy=(u.z*v.x-v.z*u.x)/Plane::focus;
 bool hot=false;
 for(int j=high(0,t-12);j<low(lip,b+23);j++){
  float y=j+.5f-q.y;
  for(int i=high(0,l-15);i<low(W,r+20);i++){
   // Signed half planes give an antialiased moving rim and a soft penumbra.
   float d=9999.f;
   for(auto& h:e){
    float z=h.distance(i+.5f,j+.5f);
    if(z<d)d=z;
   }
   U& dest=px[j*W+i];
   if(d<.5f){
    float drop=9999.f;
    for(auto& h:e){
     float z=h.distance(i-3.5f,j-7.5f);
     if(z<drop)drop=z;
    }
    if(drop>-14){
     float a=clampf(1+drop/14,0,1);
     dest=mix(dest,0x1e1711,int(108*a*a));
    }
    if(d< -edge)continue;
    dest=mix(dest,0x887154,bound(int((edge+d)*220),0,256));
    if(d<=-.5f)continue;
   }
   if(mx==i&&my==j)hot=true;
   // Inverse perspective division in camera space, avoiding a diagonal
   // triangle seam and avoiding divisions through the edge-on singularity.
   float x=i+.5f-q.x,D=den+x*dx+y*dy;
   if(D<.0002f)continue;
   float tx=(x*v.y-y*v.x)/D+pw*.5f,ty=(y*u.x-x*u.y)/D+ph*.5f;
   U c=sample(tx,ty);
   int shade=int(4+8*ty/ph+74*(1-face));
   if(j>lip-28)shade+=(j-lip+28)*3;
   c=lerpInk(c,0x513e29,bound(shade,0,188));
   if(id!=1){
    float sheen=clampf(1-fabsf(tx+.34f*ty-120.f-560.f*oblique)/116,0,1);
    c=lerpInk(c,0xfff8e7,int((6+24*oblique)*sheen*sheen));
   }
   if(d<1.25f)c=lerpInk(c,0xfffbef,113);
   // Contact shadow under the thumb stays on the paper as the grip shifts.
   float gx=i-grip.x-3,gy=j-grip.y-5;
   if(gx>-85&&gx<65&&gy>-75&&gy<90){
    float tx=gx*hx+gy*hy-12,ty=gy*hx-gx*hy+16;
    float along=clampf(.766f*tx-.643f*ty,-102,0);
    tx-=along*.766f;ty+=along*.643f;
    int contact=bound(int((2220-tx*tx-ty*ty)*.083f),0,120);
    c=lerpInk(c,0x372414,contact);
   }
   if(d>=.5f)dest=0xff000000u|c;
   else dest=mix(dest,c,int((d+.5f)*256));
  }
 }
 return hot;
}
// An open kraft sleeve rises from below. Its dark lining is behind the
// sheet. The separate front gusset occludes the descending print.
constexpr int pocketX=222,pocketW=608;
static U kraft(int x,int y,int light){
 U z=(U(x)*1234577u+U(y)*73531u)*2654435761u;
 int grain=int((z^(z>>13))&7u)-3;
 int v=bound(light+grain,63,230);
 return U(v<<16)|U((v-31)<<8)|U(high(0,v-71));
}
static void lining(int mouth){
 int x=pocketX,w=pocketW;
 for(int j=high(mouth-87,0);j<low(H,mouth+24);j++){
  int t=mouth-j,v=bound(t*2+67,88,195);
  int inset=t>63?(t-63)*2:0;
  for(int i=inset;i<w-inset;i++){
   px[j*W+x+i]=0xff000000u|kraft(i,t,t==87?220:v);
  }
  if(t==63||t==62)rect(x,j,w,1,t==63?0x8b633e:0xecd19d,188);
 }
}
static void sleeve(int mouth,int id){
 int x=pocketX,w=pocketW;
 for(int j=high(0,mouth);j<H;j++){
  int t=j-mouth;
  for(int i=0;i<w;i++){
   int dist=low(i,w-1-i),notch=bound(50-diff(i-w/2),0,19);
   int n=t-notch;
   if(n<0)continue;
   int seam=diff(173-dist/2-t);
   int light=184+(w-i)*14/w-t/12;
   if(dist<14)light-=19-dist;
   if(seam<3)light+=seam==0?-26:9;
   if(n<10)light+=n==0?40:n==2?-18:6;
   px[j*W+x+i]=0xff000000u|kraft(i,t,light);
  }
 }
 badge(x+41,mouth+31);
 text(x+101,mouth+60,"档案柜",1,0x573c29,0,4);
 rect(x+202,mouth+52,w-349,1,0x794c32,153);
 text(x+w-42,mouth+59,id<2?"19":id==2?"17":number(id+1,2),1,0x72452c,2,2);
}
static float between(int elapsed,int a,int b){
 return Field::ease(clampf(float(elapsed-a)/(b-a),0,1));
}
static void putAway(int elapsed){
 float lower=between(elapsed,0,578),rise=between(elapsed,74,315),sink=between(elapsed,569,storeMs);
 int mouth=int(H+92-314*(rise-sink));
 Pose q=saved;
 q.x+=(526-q.x)*between(elapsed,0,351);
 q.y+=(mouth+192-q.y)*lower;
 q.width+=(478-q.width)*between(elapsed,12,380);
 q.roll*=1-lower;q.pitch-=.19f*lower;
 lining(mouth);
 if(elapsed<580){
  Grip grip=pinch(plane(q),q);
  float release=between(elapsed,176,437);
  grip.x-=221*release;grip.y+=69*release;
  bool inHand=filingID<=2;
  if(inHand)fingers(grip,false);
  if(inHand)paint(savedFace,q,grip,low(H,mouth+21));
  else{
   int w=int(q.width),h=w*ph/pw;
   objectExhibit(filingID,int(q.x)-w/2,int(q.y)-h/2,w,h);
  }
  sleeve(mouth,filingID);
  if(inHand)fingers(grip,true);
 }else sleeve(mouth,filingID);
}
}

static bool photoBack(){return PrintMotion::endTurn>.5f;}
static void propScene(Page old,Page next){
 using namespace PrintMotion;
 if(p.station!=0)return;
 bool takeOut=old!=next&&(next==Prologue||next==Examine||next==Deduction||
                         (next==Arrive&&old!=Prologue));
 if(takeOut)raised=now;
 float goal=next==Deduction||(next==Arrive&&p.beat==1)?1.f:0.f;
 if(next==Arrive&&old==Arrive)turnTo(goal);
 else beginTurn=endTurn=goal;
}
static void flipPhoto(){
 if(!p.station&&page==Arrive&&p.beat==1)PrintMotion::turnTo(photoBack()?0.f:1.f);
}
static bool propMoving(){
 using namespace PrintMotion;
 if(filingID>=0&&now-filedAt<storeMs)return true;
 return !p.station&&heldArtifact()>=0&&
  (now-raised<raiseMs||(endTurn!=beginTurn&&now-flipped<turnMs));
}
static void propPoint(float u,float v,int& x,int& y){
 using namespace PrintMotion;
 Point a=plane(holding(heldArtifact())).project(u,v);
 x=int(a.x+.5f);y=int(a.y+.5f);
}
