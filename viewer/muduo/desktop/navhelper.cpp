// C++17, no graphics context. Rasterize source triangles in a 25 cm grid.
#include <cmath>
#include <algorithm>
#include <vector>
#include <cstdint>
namespace {
using namespace std;
constexpr int W=2000,H=1920;
struct V {float x,y,z;};
// Sutherland-Hodgman clipping. Projected vertical surfaces must retain their
// Y range even when a triangle's projection has zero area.
template<bool axis,bool greater>
int clip(const V *a,int n,V *b,float plane){
 if(!n)return 0;
 int k=0;
 auto value=[](V v){return axis?v.z:v.x;};
 V p=a[n-1];float d=value(p)-plane;
 for(int j=0;j<n;++j){
    V q=a[j];float e=value(q)-plane;
    if((d<0&&e>0)||(d>0&&e<0)){
       float t=d/(d-e);
       b[k++]={p.x+t*(q.x-p.x),p.y+t*(q.y-p.y),p.z+t*(q.z-p.z)};
    }
    if(greater ? e>=0 : e<=0)b[k++]=q;
    p=q;d=e;
 }
 return k;
}
}
extern "C" void groundPass(const V *tri,int n,float *height,float maxY){
 for(int k=0;k<n;++k,tri+=3){
  V p=tri[0],b=tri[1],c=tri[2];
  if(max({p.y,b.y,c.y})<-.15f||min({p.y,b.y,c.y})>maxY)continue;
  V u={b.x-p.x,b.y-p.y,b.z-p.z},v={c.x-p.x,c.y-p.y,c.z-p.z};
  float det=u.x*v.z-u.z*v.x;
  // Only near-horizontal surfaces.
  if(fabs(det)<1e-7f)continue;
  float dx=(u.y*v.z-v.y*u.z)/det,dz=(v.y*u.x-u.y*v.x)/det;
  if(dx*dx+dz*dz>.6f)continue;
  int x0=max(0,(int)floor((310.f+min({p.x,b.x,c.x}))*4));
  int x1=min(W-1,(int)floor((310.f+max({p.x,b.x,c.x}))*4));
  int z0=max(0,(int)floor((409.f+min({p.z,b.z,c.z}))*4));
  int z1=min(H-1,(int)floor((409.f+max({p.z,b.z,c.z}))*4));
  float inv=1/det;
  for(int z=z0;z<=z1;++z){
   float zz=z*.25f-408.875f-p.z;
   for(int x=x0;x<=x1;++x){
    float xx=x*.25f-309.875f-p.x;
    float a=(xx*v.z-zz*v.x)*inv,beta=(zz*u.x-xx*u.z)*inv;
    if(a<-.00001f||beta<-.00001f||a+beta>1.00001f)continue;
    float value=p.y+dx*xx+dz*zz;
    if(value<=maxY&&value>=-.15f)height[z*W+x]=max(value,height[z*W+x]);
   }
  }
 }
}
extern "C" void bodyPass(const V *tri,int n,const float *height,unsigned char *solid){
 for(int k=0;k<n;++k,tri+=3){
  if(min({tri[0].y,tri[1].y,tri[2].y})>3.2f||max({tri[0].y,tri[1].y,tri[2].y})<.16f)continue;
  V grid[3],a[12],b[12],c[12],d[12];
  for(int j=0;j<3;j++)grid[j]={4*(tri[j].x+310),tri[j].y,4*(tri[j].z+409)};
  int z0=max(0,(int)floor(min({grid[0].z,grid[1].z,grid[2].z})));
  int z1=min(H-1,(int)floor(max({grid[0].z,grid[1].z,grid[2].z})));
  for(int z=z0;z<=z1;++z){
   int m=clip<true,true>(grid,3,a,z);
   m=clip<true,false>(a,m,b,z+1);if(!m)continue;
   float xa=b[0].x,xb=xa;
   for(int j=1;j<m;j++){xa=min(xa,b[j].x);xb=max(xb,b[j].x);}
   int x0=max(0,(int)floor(xa)),x1=min(W-1,(int)floor(xb));
   for(int x=x0;x<=x1;++x){
    int idx=z*W+x;if(solid[idx])continue;
    int l=clip<false,true>(b,m,c,x);
    l=clip<false,false>(c,l,d,x+1);if(!l)continue;
    float lo=d[0].y,hi=lo;
    for(int j=1;j<l;j++){lo=min(lo,d[j].y);hi=max(hi,d[j].y);}
    if(hi>height[idx]+.30f&&lo<height[idx]+1.90f)solid[idx]=1;
   }
  }
 }
}
// Four-neighbour flood fill with a maximum step height. Excludes sealed
// building interiors and unreachable fragments. No traversal across diagonals.
extern "C" void connect(int16_t *nav,int start, int step){
 vector<int> q; q.reserve(W*H);
 vector<unsigned char> visited(W*H);
 if(nav[start]<-32000)return;
 visited[start]=1;q.push_back(start);
 for(size_t i=0;i<q.size();++i){
    int p=q[i];
    for(int t:{p-1,p+1,p-W,p+W})if(!visited[t]&&abs((int)nav[t]-(int)nav[p])<=step){
       visited[t]=1;q.push_back(t);
    }
 }
 for(int p=0;p<W*H;++p)if(!visited[p])nav[p]=-32768;
}
