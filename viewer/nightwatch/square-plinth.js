// Bake the existing, stationary stair and rail meshes into the unused alpha
// channel of the campus occlusion map. Left half = granite surface height
// in [0,2] metres. Right half = solar projection and foot contact. No
// scene draws, model transformations or changes to the inscription mesh.
export function bakePlinth(objects,payload,rgba,size){
 const g=objects.base.geometry,row=payload.base,p=g.attributes.position;
 const color=g.attributes.color.array,idx=g.index.array;
 const half=size/2,sx=half/16,sz=size/20,[x0,y0,z0]=row.lo,[dx,dy,dz]=row.scale;
 const points=new Float32Array(p.count*3);
 const at=(x,z)=>((z*size+x)<<2)+3;
 function ink(x,z,value){
  const i=at(x,z);
  if(value>rgba[i])rgba[i]=value
 }
 function contact(x,z){
  const u=Math.floor(x),v=Math.floor(z);
  for(let a=-4;a<=4;a++)for(let b=-5;b<=5;b++){
   const t=1-(a*a*.065+b*b*.04);
   if(t>0)ink(u+a,v+b,245*t*t*t)
  }
 }
 for(let j=0;j<p.count;j++){
  const c=color[j*3],x=x0+p.getX(j)*dx,y=y0+p.getY(j)*dy,z=z0+p.getZ(j)*dz;
  let u=(x+52)*sx,v=(z+20)*sz;
  if(c===133||c===176){
   if(y<.015)contact(u+half,v);
   u+=half-y*sx*(16/18);v+=y*sz*(58/18)
  }
  points[3*j]=u;points[3*j+1]=v;points[3*j+2]=y
 }
 // Thin stainless uprights are sub-pixel in the atlas. Trace projected
 // edges with a small footprint so they do not vanish between texels.
 function rod(a,b){
  const u=points[a],v=points[a+1],du=points[b]-u,dv=points[b+1]-v;
  const n=Math.ceil(Math.max(Math.abs(du),Math.abs(dv)));
  if(n<2)return;
  for(let j=0;j<=n;j++)ink(Math.floor(u+du*j/n),Math.floor(v+dv*j/n),143)
 }
 for(let j=0;j<idx.length;j+=3){
  const a=idx[j]*3,b=idx[j+1]*3,c=idx[j+2]*3,k=color[a];
  if(k===133||k===176){rod(a,b);rod(b,c);rod(c,a);continue}
  if(k!==73&&k!==90&&k!==57)continue;
  const u=points[a],v=points[a+1],h=points[a+2],U=points[b],V=points[b+1],X=points[c],Z=points[c+1];
  const det=(U-u)*(Z-v)-(X-u)*(V-v);
  if(Math.abs(det)<.001)continue;
  const l=Math.floor(Math.min(u,U,X)),r=Math.ceil(Math.max(u,U,X));
  const t=Math.floor(Math.min(v,V,Z)),end=Math.ceil(Math.max(v,V,Z));
  for(let z=t;z<end;z++)for(let x=l;x<r;x++){
   const e=((x+.5-u)*(Z-v)-(X-u)*(z+.5-v))/det;
   const f=((U-u)*(z+.5-v)-(x+.5-u)*(V-v))/det;
   if(e<0||f<0||e+f>1)continue;
   ink(x,z,127.5*(h+(points[b+2]-h)*e+(points[c+2]-h)*f))
  }
 }
 // Soften the rail projection in place, leaving the step heights untouched.
 const tmp=new Uint8Array(half*size);
 for(let y=0;y<size;y++)for(let x=half+1;x<size-1;x++){
  const j=at(x,y);tmp[y*half+x-half]=(rgba[j-4]+2*rgba[j]+rgba[j+4])>>2
 }
 for(let y=1;y<size-1;y++)for(let x=0;x<half;x++){
  const j=y*half+x;rgba[at(half+x,y)]=(tmp[j-half]+2*tmp[j]+tmp[j+half])>>2
 }
}

export const belowRail=`
 // The solar projection cannot leak into the night anomalies.
 vec2 local=(campus.xz+vec2(52.,20.))/vec2(32.,20.);
 if(all(greaterThan(local,vec2(.048,.02)))&&all(lessThan(local,vec2(.45,.97)))){
   float mark=texture2D(groundCover,local+vec2(.5,0.)).a;
   float railShade=.415*daylight*smoothstep(.055,.63,mark);
   float footContact=.73*smoothstep(.56,.98,mark);
   floorShadow*=1.-max(footContact,railShade);
 }
`;

export const baseDetail=`
 float pigment=floor(vColor.r*255.+.5);
 // Use the physical face for projection. The CAD bevels interpolate their
 // normals into the face, which would otherwise flip the UV axis midway.
 vec3 stoneN=normalize(cross(dFdx(campus),dFdy(campus)));
 if(dot(stoneN,cameraPosition-campus)<0.)stoneN=-stoneN;
 vec3 an=abs(stoneN);
 if(pigment==73.||pigment==90.||pigment==57.){
   vec2 coord=an.y>.85?campus.xz:vec2(an.x>an.z?campus.z:campus.x,campus.y);
   vec3 fleck=texture2D(surfaceGrain,coord*.565).rgb;
   vec3 stone=texture2D(surfaceGrain,coord*.086).rgb;
   float dust=(fleck.r-.5)*.21+(stone.g-.5)*.084;
   float quartz=smoothstep(.79,.97,fleck.g)-smoothstep(.81,.98,fleck.b);
   vec2 uv=(campus.xz+vec2(52.,20.))/vec2(32.,20.);
   float ambient;
   if(an.y>.85){
    vec2 d=vec2(.12/32.,.12/20.);
    float upper=max(max(texture2D(groundCover,uv+vec2(d.x,0.)).a,texture2D(groundCover,uv-vec2(d.x,0.)).a),
     max(texture2D(groundCover,uv+vec2(0.,d.y)).a,texture2D(groundCover,uv-vec2(0.,d.y)).a));
    ambient=1.-.41*smoothstep(.012,.19,upper*2.-campus.y);
   }else{
    float apron=2.*texture2D(groundCover,uv+stoneN.xz*vec2(.103/32.,.103/20.)).a;
    ambient=.58+.42*smoothstep(.0,.119,campus.y-apron);
   }
   diffuseColor.rgb*=ambient*(.973+dust+.089*quartz);
 }
 if(pigment==133.||pigment==176.){
   float rim=smoothstep(-.12,.83,stoneN.y);
   float foot=.54+.46*smoothstep(.0,.165,campus.y);
   float joint=min(abs(campus.y-.168),abs(campus.y-.851));
   float collar=.73+.27*smoothstep(.0,.05,joint);
   diffuseColor.rgb*=vec3(.72,.79,.85)*foot*collar*(.85+.25*rim);
 }
`;
