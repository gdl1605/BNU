// Northless. Folded guide, opaque two-sided paper and graphite impressions.
// Work in local card coordinates. The grip is registered to the edge throughout
// turning. The far flap is foreshortened around the crease, not the card centre.
#pragma once
namespace North {
constexpr U black=0x101e1d,night=0x142421,pine=0x23463f,jade=0x94c8b3,ivory=0xf9f0d9,
 bone=0xf2e6c9,ochre=0xe6bd7c,dust=0xc3c8b8,red=0x953f2b,pen=0x303830,blue=0x254b58;
static bool tab(int x,int y,int w,S title,int key=0,bool selected=false,int h=46,int ft=14){
 bool hot=hover(x,y,w,h);
 U edgeCol=selected?ochre:hot?jade:0x66746a;
 rect(x,y,w,h,selected?bone:hot?pine:night,selected?254:234);
 if(!selected)edge(x,y,w,h,edgeCol);
 if(hot||selected)rect(x,y,3,h,selected?red:ochre);
 text(x+w/2,y+h/2+(ft==2?9:6),title,ft,selected?night:hot?ivory:dust,1);
 return hit(x,y,w,h,key);
}
static void board(int x,int y,int w,int h){
 rect(x+4,y+9,w+4,h+2,0x120a06,84);
 rect(x,y,w,h,night,244);
 rect(x,y,w,2,ochre);
}
static void stock(int x,int y,int w,int h,U tint=bone){
 for(int q=4;q>0;q--)rect(x-q+4,y+7-q,w+q*2,h+q*2,0x0d0c08,28);
 rect(x,y,w,h,tint);
 gradient(x,y,14,h,0x856132,26,0,false);gradient(x,y+h-8,w,8,0x8a623e,0,21);
 rect(x+1,y,w-1,1,0xfff9ed);
}
static void dotline(int x,int y,int w,U c=0x978869){
 for(int i=0;i<w;i+=6)rect(x+i,y,3,1,c,150);
}
static void stroke(int x,int y,int a,int b,U color,int alpha=225,int thick=2){
 int count=high(diff(a-x),diff(b-y));
 for(int k=0;k<=count;k++)rect(x+(a-x)*k/high(1,count),y+(b-y)*k/high(1,count),thick,thick,color,alpha);
}
static void star(int x,int y,bool filled){
 for(int i=0;i<5;i++){
  float a=i*1.256637f,b=a+2.513274f;
  stroke(x+int(sinf(a)*11),y-int(cosf(a)*11),x+int(sinf(b)*11),y-int(cosf(b)*11),red);
 }
 if(filled)diamond(x,y,6,red);
}
static U at(int id,int x,int y){
 const B* q=raw+northArt[id]+3*(bound(y,0,329)*600+bound(x,0,599));
 return (U(q[0])<<16)|(U(q[1])<<8)|q[2];
}
static void picture(int id,int x,int y,int w,int h){
 for(int j=high(0,-y);j<low(H-y,h);j++){
  U* row=px+(j+y)*W;
  int v=j*330/h;
  for(int i=high(0,-x);i<low(W-x,w);i++)row[x+i]=0xff000000|at(id,i*600/w,v);
 }
}
static void print(int id,int x,int y,int w,bool caption=true){
 int h=w*11/20;
 stock(x-7,y-7,w+14,h+(caption?48:14));
 picture(id,x,y,w,h);
 if(caption){
  text(x+6,y+h+26,mapNames[id],10,pen);
  if(id==0||id==3)star(x+w-21,y+h+18,id==3);
  else dotline(x+w-43,y+h+19,32);
 }
}
// Orthographic turn on the table, with real image borders and vertical edge.
static void rotateCard(int id,int x,int y,float width,float angle){
 float c=cosf(angle),s=sinf(angle),step=600.f/width;
 int dx=int(width*(fabsf(c)+.55f*fabsf(s))*.5f)+22;
 int dy=int(width*(fabsf(s)+.55f*fabsf(c))*.5f)+22;
 for(int j=high(0,y-dy);j<low(H,y+dy);j++){
  for(int i=high(0,x-dx);i<low(W,x+dx);i++){
   float u=((i-x)*c+(j-y)*s)*step+300,v=((j-y)*c-(i-x)*s)*step+165;
   float edge=high(diff(int(u)-300)-300,diff(int(v)-165)-165);
   U& pixel=px[j*W+i];
   if(edge<=0)pixel=0xff000000|at(id,int(u),int(v));
   else if(edge<12)pixel=0xff000000|bone;
   else if(edge<21)pixel=mix(pixel,0x130d09,95-9*(int(edge)-12));
  }
 }
}
static void carried(int id,int role,int x,int y,int w){
 Seat::PrintMotion::Grip grip={float(x+14),float(y+w*11/20-27),clampf(.00169f*w,.51f,.78f),-.165f};
 Seat::PrintMotion::fingers(grip,false,role);print(id,x,y,w,false);
 Seat::PrintMotion::fingers(grip,true,role);
}
static void book(int id,float opening){
 int x=631,y=243,w=390,h=215;
 print(id,x-w,y,w,false);
 float a=3.14159265f*(1-opening),c=cosf(a),s=sinf(a);
 // A pinhole camera looks down on the spread. A full extension brings the
 // second page level with the first; light falls off at the vertical.
 for(int i=0;i<w;i++){
  float z=1120-i*s;
  int l=x+int(1120*i*c/z),r=x+int(1120*(i+1)*c/(z-s));
  int h2=int(1120*h/z),top=y+(h-h2)/2;
  for(int j=0;j<h2;j++){
   U color=c>0?at(1-id,i*600/w,j*330/h2):0xd4bf93;
   if(c<0&&j>30&&j<h2-30&&j%29==0)color=0xb6a580;
   rect(low(l,r),top+j,high(1,diff(l-r)),1,mix(color,0x473121,int(85*s)));
  }
 }
 gradient(x-8,y,8,h,0x4d3622,0,66,false);
 gradient(x,y,13,h,0x4d3622,78,0,false);
}
}
