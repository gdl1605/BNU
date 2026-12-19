// Four original photoreal first-person hand plates, inset over the in-world prop.
// Image alpha is composited correctly into the transparent overlay used by Wasm.
static void handPlate(int role,int x,int y,int w,int h,int opacity=256){
 const B* src=raw+handOffsets[bound(role,0,3)];
 for(int j=high(0,-y);j<h&&y+j<H;j++){
  const B* row=src+(j*600/h)*656*4;
  for(int i=high(0,-x);i<w&&x+i<W;i++){
   const B* p=row+(i*656/w)*4;int a=(p[3]*opacity+127)/256;
   if(!a)continue;
   U color=(U(p[0])<<16)|(U(p[1])<<8)|p[2];
   U& dst=px[(y+j)*W+x+i];
   dst=mix(dst,color,a);
  }
 }
}

// Register the pinch, not a corner of the bitmap. At source size the nail is
// at (580,85) and the paper slips into the gap just behind it. The last two
// plates have the same grip photographed five pixels lower.
namespace PrintMotion {
struct Grip {
 float x,y,scale,angle;
};
static void fingers(Grip grip,bool thumb,int role=p.role){
 const B *source=raw+handOffsets[bound(role,0,3)];
 const float c=cosf(grip.angle),s=sinf(grip.angle),z=grip.scale;
 int cy=107+(role>=2?5:0);
 // The back fingers are rendered first. Only the pad in front of the paper
 // is composited a second time. This also keeps the cuff outside the frame.
 int x0=high(0,int(grip.x-(thumb?128:625)*z)),x1=low(W,int(grip.x+116*z)+1);
 int y0=high(0,int(grip.y-(thumb?88:166)*z)),y1=low(H,int(grip.y+(thumb?119:692)*z)+1);
 float dx=c/z,dy=-s/z;
 for(int j=y0;j<y1;j++){
  float u=562+(x0-grip.x)*dx-(j-grip.y)*dy,v=cy+(x0-grip.x)*dy+(j-grip.y)*dx;
  for(int i=x0;i<x1;i++,u+=dx,v+=dy){
   if(u<0||v<0||u>=620||v>=592)continue;
   int a=256;
   if(thumb){
    float t=v-cy;
    // The pad curves across the bent index finger. Keep the feather on the
    // actual seam so that no remnant of the finger behind shows through.
    float ridge=-47.f+(567.f-u)*.745f;
    float base=38.f+(562.f-u)*.84f;
    if(t<ridge||t>base||u<458)continue;
    a=bound(int((t-ridge)*145),0,256)*bound(int((base-t)*145),0,256)>>8;
   }
   const B *q=source+(int(v)*656+int(u))*4;
   int alpha=(q[3]*a+128)>>8;
   if(alpha<=3)continue;
   U rgb=(U(q[0])<<16)|(U(q[1])<<8)|q[2];
   U& dst=px[j*W+i];
   dst=mix(dst,rgb,alpha);
  }
 }
}
}
