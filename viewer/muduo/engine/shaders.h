// All shaded views are generated from triangle meshes with the player's camera.
const char *const vertexGL=R"GLSL(#version 330 core
layout(location=0) in vec3 p;
layout(location=1) in vec4 nt;
layout(location=2) in vec4 col;
layout(location=3) in vec2 uv;
uniform vec4 xf[144];
uniform vec3 eye,front,rightV,upV;
uniform float slope;
uniform vec3 shade;
out vec3 P,N,C;
out vec2 UV;
flat out int kind;
void main(){
 int i=3*gl_InstanceID;
 vec4 m0=xf[i],m1=xf[i+1],m2=xf[i+2],v=vec4(p,1);
 P=vec3(dot(v,m0),dot(v,m1),dot(v,m2));
 N=normalize(vec3(dot(m0.xyz,nt.xyz),dot(m1.xyz,nt.xyz),dot(m2.xyz,nt.xyz)));
 C=col.rgb;UV=uv;kind=int(nt.w+0.5);
 if(shade.z>0.0){
  gl_Position=vec4((P.xz-P.y*vec2(.76,.62)-shade.xy)*shade.z,.76-P.y*.014,1.);
 }else{
  vec3 q=P-eye;float z=dot(q,front);
  gl_Position=vec4(dot(q,rightV)*.5625/slope,dot(q,upV)/slope,z*1.000457-.1600366,z);
 }
}
)GLSL";
const char *const depthGL=R"GLSL(#version 330 core
in vec2 UV;
flat in int kind;
uniform sampler2D maskTex;
void main(){if(kind==6 && texture(maskTex,UV).r<.42)discard;}
)GLSL";
const char *const sceneGL=R"GLSL(#version 330 core
in vec3 P,N,C;
in vec2 UV;
flat in int kind;
uniform vec3 eye;
uniform vec3 nearShadow,seatShadow;
uniform sampler2DShadow shadeMap,detailMap,seatMap;
uniform sampler2D sky,maskTex,stone,turf,asphalt,flag;
uniform float noon;
out vec4 color;
const vec3 L=vec3(.5424,.7137,.4425);
float h12(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
}
float visibility(sampler2DShadow m,vec3 p,vec3 params,float bias){
 vec2 st=(p.xz-p.y*vec2(.76,.62)-params.xy)*params.z*.5+.5;
 if(any(greaterThan(abs(st-.5),vec2(.499))))return 1.;
 float z=.88-p.y*.007-bias;
 vec2 t=vec2(.7)/vec2(textureSize(m,0));
 float s=texture(m,vec3(st+t*vec2(.4,-.9),z))+texture(m,vec3(st+t*vec2(-.4,.9),z));
 s+=texture(m,vec3(st+t*vec2(-.9,-.4),z))+texture(m,vec3(st+t*vec2(.9,.4),z));
 return s*.25;
}
vec2 envUV(vec3 d){return vec2(.633+atan(d.z,d.x)*.159155-.109,.5-asin(clamp(d.y,-1.,1.))*.31831);}
void main(){
 vec3 v=eye-P;float dist=length(v);v/=max(dist,.0001);
 vec3 n=normalize(N);vec3 base=C;
 bool leaf=kind==6;
 if(leaf){
  if(texture(maskTex,UV).r<.455-.059*smoothstep(12.,92.,dist))discard;
 }else if(dot(n,v)<-.015)n=-n;
 vec3 a=abs(n);
 vec2 st=a.y>max(a.x,a.z)?P.xz:vec2(a.x>a.z?P.z:P.x,P.y);
 if(kind==1||kind==8){
  vec3 t=texture(stone,st*.35).rgb;
  base*=clamp(.71+.55*t,.78,1.16);
  if(a.y>.91 && kind==1 && dist<58.){
   vec2 u=st*vec2(1.38,1.43);
   vec2 f=abs(fract(u+.5)-.5)/max(fwidth(u),vec2(.00001));
   float grout=1.-smoothstep(.1,1.1,min(f.x,f.y));
   base*=1.-.16*grout*(1.-smoothstep(11.,44.,dist));
   base*=.978+.042*h12(floor(u));
  }else if(kind==8 && a.y<.1){
   vec2 u=st*vec2(4.,11.);u.x+=.5*mod(floor(u.y),2.);
   vec2 f=abs(fract(u+.5)-.5)/max(fwidth(st)*vec2(4,11),vec2(.001));
   base*=1.-.14*(1.-smoothstep(.15,.93,min(f.x,f.y)))*(1.-smoothstep(9.,28.,dist));
  }
 }else if(kind==2){
  vec3 g=texture(turf,st*.27).rgb;
  base=mix(base,vec3(.36,.413,.266),.62)*(.50+1.14*g.g);
 }else if(kind==3){
  base*=.62+texture(asphalt,st*.24).rgb*.89;
 }else if(kind==5)base=texture(flag,UV).rgb;
 vec2 d=abs(P.xz-P.y*vec2(.76,.62)-nearShadow.xy);
 float rate=smoothstep(29.,38.,max(d.x,d.y));
 float sun=0.;
 if(rate<1.)sun=visibility(detailMap,P+(leaf?vec3(0.):n*.026),nearShadow,.00016)*(1.-rate);
 if(rate>0.)sun+=rate*visibility(shadeMap,P+(leaf?vec3(0.):n*.09),vec3(-58.,-187.,1./365.),.00042);
 if(seatShadow.z>0. && all(lessThan(abs(P.xz-seatShadow.xy),vec2(2.))))
  sun=min(sun,visibility(seatMap,P+n*.012,seatShadow,.00010));
 float diffuse=max(dot(n,L),0.);
 if(leaf)diffuse=.35+.65*abs(dot(n,L));
 float hemi=.73+.27*n.y;
 vec3 amb=vec3(.465,.535,.666)*hemi+vec3(.105,.096,.078)*(1.-n.y);
 vec3 solar=vec3(.90,.758,.591)*diffuse;
 vec3 radiance=base*base*(amb*mix(.38,1.,noon)+solar*sun*mix(.47,.95,noon));
 vec3 ref=reflect(-v,n);
 float facing=1.-max(dot(v,n),0.);
 if(kind==4){
  vec3 s=textureLod(sky,envUV(ref),3.5).rgb;
  float sw=h12(floor(P.xz*.28+floor(P.y/3.45)));
  vec3 gloss=s*s*(.24+.45*facing)*vec3(.81,.93,1.);
  vec3 glass=vec3(.08,.125,.165)*(.42+.5*sw)*(.4+.55*max(.0,ref.y));
  radiance=mix(glass,gloss+glass*.45,smoothstep(-.12,.57,ref.y))*.83+(radiance*.18);
  radiance*=mix(.3,1.,noon);
  if(sw>.67)radiance+=vec3(.74,.44,.19)*(1.-noon);
 }else if(kind==7){
  float spec=pow(max(0.,dot(normalize(v+L),n)),42.);
  radiance+=base*(.56*spec*sun+.17*pow(facing,3.)+.055*max(ref.y,0.));
 }else if(leaf)radiance*=vec3(.94,.94,.96)*(1.+.13*sun);
 if(kind==9)radiance+=vec3(1.,.72,.31)*(.28+.6*(1.-noon));
 float haze=1.-exp(-.0026*max(dist-7.,0.)*(.8+.001*dist));
 haze=mix(haze,1.,smoothstep(125.,246.,dist));
 vec3 c=sqrt(max(vec3(0),radiance));c=mix(c,vec3(.74,.81,.875)*mix(.63,1.,noon),haze);
 color=vec4(c,1);
}
)GLSL";
const char *const fullGL=R"GLSL(#version 330 core
out vec2 uv;
void main(){
 vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(2.*v-1.,.5,1.);uv=vec2(v.x,1.-v.y);
}
)GLSL";
const char *const finishGL=R"GLSL(#version 330 core
in vec2 uv;
uniform vec3 front,rightV,upV;
uniform float slope,noon;
uniform sampler2D frameC,frameZ,sky;
out vec4 color;
float lin(float d){return .0800183/max(1.0002285-d,.00002);}
float lum(vec3 v){return dot(v,vec3(.299,.587,.114));}
void main(){
 vec2 pixel=vec2(1.)/vec2(textureSize(frameC,0));
 float z=texture(frameZ,uv).r;
 vec3 c;
 if(z>.999998){
  vec3 ray=normalize(front+rightV*(uv.x-.5)*3.555555*slope+upV*(uv.y-.5)*2.*slope);
  vec2 st=vec2(.524+atan(ray.z,ray.x)*.159155,.5-asin(ray.y)*.31831);
  vec3 photo=texture(sky,st).rgb;
  float h=clamp(ray.y,0.,1.);
  c=mix(vec3(.8,.852,.88),photo*vec3(.955,.981,1.),smoothstep(.01,.56,h));
  c=mix(mix(vec3(.59,.59,.66),vec3(.12,.21,.36),pow(h,.45)),c,noon);
 }else{
  c=texture(frameC,uv).rgb;
  float dep=lin(z);
  vec3 sum=c*4.;float l=lum(c);float v=l;float a=l;
  for(int k=0;k<4;k++){
    vec2 d=vec2((k==0?1:k==1?-1:0),(k==2?1:k==3?-1:0));
    vec3 s=texture(frameC,uv+d*pixel).rgb;
    if(texture(frameZ,uv+d*pixel).r<.999999){sum+=s;v=max(v,lum(s));a=min(a,lum(s));}else sum+=c;
  }
  c=mix(c,sum*.125,smoothstep(.055,.22,v-a)*.72);
  // Three diameters cover the same contact-shadow footprint. Fade the
  // effect out before its projected radius falls below two samples.
  if(dep<65.){
   float occ=0.,fac=1./(.12+.004*dep);
   for(int j=0;j<3;j++){
    vec2 axis=j==0?vec2(1.,0.):vec2(.5,j==1?.8660254:-.8660254);
    vec2 ofs=axis*pixel*clamp((1.5+2.*float(j))*24.3/dep,1.6,23.);
    float p=dep-lin(texture(frameZ,uv+ofs).r),q=dep-lin(texture(frameZ,uv-ofs).r);
    occ+=clamp(max(p+q,0.)*fac,0.,1.)*(1.-smoothstep(.21,1.4,max(abs(p),abs(q))));
   }
   c*=1.-occ*.11*(1.-smoothstep(45.,65.,dep));
  }
 }
 c=(c-.45)*1.035+.45;
 c*=1.-.058*dot(uv-.5,uv-.5)*2.;
 color=vec4(c,1.);
}
)GLSL";
