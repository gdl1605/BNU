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
