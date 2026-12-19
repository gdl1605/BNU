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
  gl_Position=vec4((P.xz-P.y*(P.x>450.?vec2(1.93,.99):vec2(.76,.62))-shade.xy)*shade.z,.76-P.y*.014,1.);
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
void main(){if(kind==12)discard;if(kind==6 && texture(maskTex,UV).r<.42)discard;}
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
 vec2 st=(p.xz-p.y*(p.x>450.?vec2(1.93,.99):vec2(.76,.62))-params.xy)*params.z*.5+.5;
 if(any(greaterThan(abs(st-.5),vec2(.499))))return 1.;
 float z=.88-p.y*.007-bias;
 // Leave the classroom's projected window edges at their original width.
 vec2 t=vec2(p.x>450.?.7:1.25)/vec2(textureSize(m,0));
 float s=texture(m,vec3(st+t*vec2(.4,-.9),z))+texture(m,vec3(st+t*vec2(-.4,.9),z));
 s+=texture(m,vec3(st+t*vec2(-.9,-.4),z))+texture(m,vec3(st+t*vec2(.9,.4),z));
 return s*.25;
}
// Zhao's classroom. Coordinates match classroom.py. Project the windows in
// the specular direction, so the glare moves with the observer, even at rest.
vec3 windowLight(vec2 yz) {
 float y=yz.x, z=yz.y;
 float u=min(abs(z-2.),min(abs(z-4.45),abs(z-6.95)));
 float d=min(.85-u,min(y-.96,3.65-y));
 float v=min(abs(y-2.977), min(abs(y-1.658),abs(y-2.316)));
 float frames=min(min(u-.036,abs(u-.41)-.017),v-.023);
 float edge=min(min(z-1.15,7.8-z),min(y-.96,3.65-y));
 float spill=smoothstep(-.63,.14,d);
 float shape=smoothstep(-.54,.115,edge)*(.683+.317*spill);
 float blur=smoothstep(-.08,.125,frames);
 return vec3(shape*(.81+.19*blur),blur,spill);
}
vec3 roomLight(vec3 n, vec3 v, vec2 st){
 vec3 p=P-vec3(500.,0.,P.z < -225. ? -250. : -200.);
 vec3 albedo=C;
 float grain=texture(stone,st*.43).g;
 float grain2=texture(asphalt,st*.19).g;
 float w=4.25-p.x;
 float wall=min(min(4.25-abs(p.x),min(p.z+.09,8.79-p.z)),4.1-p.y);
 float bright=1.-smoothstep(0.,8.8,w);
 float local=abs(p.z-4.45);
 local=min(local,min(abs(p.z-2.),abs(p.z-6.95)));
 if(kind==12){
  float limit=clamp(.41*(p.y-.96),0.,1.);
  float foliage=texture(turf,p.zy*vec2(.17,.13)).g;
  return mix(vec3(.79,.825,.756)+.29*foliage,vec3(.985,.987,.956),.24+.76*limit);
 }
 if(kind==11||kind==15){
  vec2 ts=abs(n.x)>.85?p.zy:(abs(n.y)>.85?p.xz:p.xy);
  // Long uneven growth marks, fine pores and darker grain in the varnish.
  float g=texture(stone,ts*vec2(.22,6.9)+.011*grain).g;
  float pattern=texture(asphalt,ts*vec2(.49,2.37)).r;
  float ribbons=texture(stone,ts*vec2(.095,1.66)).g;
  float lines=sin(473.*ts.y+19.*g+2.*sin(6.*ts.x));
  albedo=mix(albedo,vec3(dot(albedo,vec3(.30,.54,.16))),.22);
  albedo*=.62+.58*g+.29*pattern+.13*ribbons+.025*lines*(1.-smoothstep(.004,.012,fwidth(ts.y)));
 }else if(kind==13){
  float wash=texture(stone,st*.10).g;
  albedo*=.87+.18*grain+.13*grain2+.065*wash;
  float corner=abs(n.x)>.85?min(p.z+.09,8.79-p.z):4.25-abs(p.x);
  if(abs(n.y)<.85)corner=min(corner,4.1-p.y);
  albedo*=.74+.26*smoothstep(-.04,.39,corner);
 }else if(kind==10){
  float slate=texture(stone,st*vec2(.44,.83)).g;
  albedo*=.68+.48*grain+.39*slate;
  albedo+=vec3(.104,.101,.092)*smoothstep(.27,.69,grain2);
  float bevel=min(2.5-abs(p.x),min(p.y-.95,2.70-p.y));
  albedo*=.65+.35*smoothstep(0.,.067,bevel);
 }
 vec3 dir=normalize(vec3(max(w,.4),2.91-p.y,clamp(4.36-p.z,-1.9,1.9)));
 float incident=max(0.,dot(n,dir));
 float sky=.282+.24*bright+(.40+.81*bright)*incident+.13*n.y;
 float floorOcclusion=.66+.34*smoothstep(0.,.46,p.y);
 if(kind==15){
  floorOcclusion=1.;
  vec2 nearDesk=abs(vec2(min(abs(p.x+.915),abs(p.x-1.715)),min(abs(p.z-2.114),min(abs(p.z-3.769),abs(p.z-5.424)))));
  float under=length(max(vec2(0.),nearDesk-vec2(.94,.436)));
  floorOcclusion*=.5+.5*smoothstep(0.,.61,under);
  floorOcclusion*=.55+.45*smoothstep(.21,.7,length(p.xz-vec2(0.,.98)));
  floorOcclusion*=.67+.33*smoothstep(.15,.69,w);
 }
 float border=kind==13?1.:.65+.35*smoothstep(.0,.35,wall);
 if(kind==10)border=1.;
 vec3 warm=vec3(1.025,.993,.977);
 vec3 light=vec3(.888,.952,1.04)*sky + vec3(.10,.084,.070)*(1.-n.y);
 light+=vec3(.34,.325,.282)*exp(-max(0.,w)*1.56)*exp(-local*local*1.56);
 float lit=visibility(detailMap,P+n*.007,nearShadow,.000046);
 light+=vec3(2.30,2.01,1.51)*lit*max(dot(vec3(.808,.419,.414),n),0.);
 if(P.z < -225.){
  vec3 d=vec3(2.68,1.14,2.98)-p;
  float r=length(d);
  light+=vec3(1.03,.62,.235)*smoothstep(.01,.22,d.y)*max(0.,dot(n,d/max(.01,r)))/(1.+14.*r*r);
 }
 vec3 c=albedo*sqrt(max(light,.001))*warm*border*floorOcclusion;
 if(kind==11||kind==15){
  float gloss=pow(max(0.,dot(normalize(dir+v),n)),18.);
  c+=vec3(.138,.131,.118)*gloss*(.26+.80*bright);
 }
 if(kind==10){
  // Reflect to the right-hand wall along the normal of the underlying slate.
  // The powder lies on the same plane, even along the irregular chalk edge.
  vec3 plane=p-v*(p.z/max(v.z,.001));
  float s=(4.25-plane.x)/max(.001,-v.x);
  vec2 yz=plane.yz+vec2(-v.y,v.z)*s;
  grain=texture(stone,plane.xy*.43).g;
  grain2=texture(asphalt,plane.xy*.19).g;
  vec2 perturbed=yz+vec2(.1*(grain-.45),.12*(grain2-.29));
  vec3 reflected=windowLight(perturbed);
  float bloom=windowLight(vec2(yz.x-.29,yz.y)).x;
  vec3 sheen=vec3(.719,.748,.701)+.182*grain+.119*reflected.y+.05*grain2;
  sheen*=.595+.405*reflected.z;
  c=mix(c,sheen,clamp(1.37*reflected.x+.25*bloom,0.,1.));
 }
 // Roll off highlights on paper without changing the classroom shadows.
 return min(c,.84)+.16*(1.-exp(-6.25*max(c-.84,0.)));
}
vec2 envUV(vec3 d){return vec2(.633+atan(d.z,d.x)*.159155-.109,.5-asin(clamp(d.y,-1.,1.))*.31831);}
// The four grazing lights sit in the edges of the plinth. Evaluate in
// metres relative to the bell so the highlights move with the viewer.
vec3 castBronze(vec3 p,vec3 n,vec3 v,float sun,float night,float plaza){
 vec2 u=p.zy+p.x*vec2(.69,-.47);
 float oxide=texture(stone,u*vec2(.28,.16)).g-.43;
 float grain=texture(stone,u.yx*.82).r-.47;
 float patina=smoothstep(.047,.18,oxide+grain*.5);
 // The LOD has shared normals across the sharp chamfers of the hoops.
 // Keep the cast bosses smooth and recover the bevels from the triangle.
 // In bell.glb the plain casting has R=80, bosses 75, polished edges
 // 83 and the brighter inscription 105 in the packed sRGB attribute.
 if(abs(C.r*255.-80.)<.5){
  vec3 face=cross(dFdx(p),dFdy(p));
  face*=inversesqrt(max(dot(face,face),1.e-20))*(dot(face,v)<0.?-1.:1.);
  n=normalize(mix(n,face,.89));
 }
 n=normalize(n+vec3(0.,grain,oxide)*.34);
 float rim=1.-max(dot(n,v),0.);
 float letter=smoothstep(.36,.40,C.r);
 vec3 alloy=mix(vec3(.389,.325,.255),vec3(.262,.313,.287),patina);
 alloy=mix(alloy,vec3(.685,.563,.383),letter)*(.967+1.08*grain+.45*oxide);
 vec3 refl=reflect(-v,n);
 vec3 skyLight=vec3(.49,.63,.81)*smoothstep(-.06,.6,refl.y);
 float polish=clamp(.62+letter*.26-patina*.29-grain*1.5,.2,.95);
 vec3 diffuse=vec3(.435,.505,.61)*(.85+.35*n.y)+sun*vec3(1.,.89,.76)*max(dot(n,L),0.);
 float spec=pow(max(0.,dot(n,normalize(v+L))),47.);
 vec3 env=textureLod(sky,envUV(refl),4.8-2.3*polish).rgb;
 vec3 day=alloy*alloy*diffuse+alloy*(.42*env*env*polish+.089*skyLight+.22*rim*rim+sun*1.11*spec);
 if(plaza>0.){
  // The front seal script is hammered out of the same mesh as its carrier.
  // Estimate height over that curved plate (fit in metres from bell.glb)
  // so only the raised strokes catch the brighter, less oxidised finish.
  float y=p.y-8.5;
  float height=p.x-1.16053+y*(.06993+.001*y)+p.z*p.z*(.12333+.01246*y);
  float relief=abs(p.z)<.79&&p.y>6.95&&p.y<9.86?smoothstep(.011,.034,height):0.;
  float edge=abs(C.r*255.-83.)<.5?1.:0.;
  float worn=max(letter,max(.51*relief,.26*edge));
  float flake=texture(stone,u*vec2(.67,.42)+.13).r-.43;
  float tarnish=smoothstep(.061,.198,oxide+.29*flake+.21*grain)*(1.-worn);
  vec3 copper=mix(vec3(.373,.286,.202),vec3(.205,.272,.242),tarnish);
  copper=mix(copper,vec3(.809,.624,.359),worn);
  copper*=clamp(1.+.48*grain+.38*oxide+.46*flake,.74,1.29);
  float rough=clamp(.43+.34*tarnish-.21*worn+grain*.79,.25,.82);
  float facing=clamp(dot(n,v),.0,1.);
  float ndl=max(dot(n,L),0.);
  float nh=max(0.,dot(n,normalize(v+L)));
  float glint=pow(nh,156.-128.*rough);
  float bounce=.27+.73*smoothstep(-.95,.32,n.y);
  vec3 lighting=vec3(.32,.439,.581)*bounce+vec3(.083,.058,.037)*(1.-n.y);
  lighting+=vec3(1.04,.827,.596)*sun*ndl;
  // The clear sky, the dark tree line and reflected light from the stone
  // paving form broad contiguous highlights as the player moves.
  float upper=smoothstep(.04-.25*rough,.31+.29*rough,refl.y);
  float paving=1.-smoothstep(-.41-.2*rough,-.08+.12*rough,refl.y);
  vec3 outside=mix(vec3(.037,.051,.052),vec3(.356,.297,.226),paving);
  outside=mix(outside,vec3(.409,.612,.926)+env*env*.56,upper);
  float windows=1.-smoothstep(.079,.19+.22*rough,abs(abs(refl.z)-.517));
  outside+=vec3(.36,.313,.244)*windows*(1.-paving)*(.95-.58*upper);
  float fresnel=pow(1.-facing,3.);
  vec3 direct=vec3(1.,.827,.56)*sun*ndl*(.59*spec+3.7*glint)*(1.1-rough);
  vec3 metal=copper*copper*lighting+copper*(direct+outside*(.685-.63*rough+.48*fresnel));
  metal+=vec3(.089,.159,.246)*fresnel*upper;
  // On the shaded back, the gilded lettering catches reflected light from
  // the west facade. Its small faces stay legible against the dark casting.
  metal+=letter*vec3(.25,.154,.058)*(.46+.54*facing);
  day=mix(day,metal,plaza);
 }
 if(night==0.)return day;
 vec3 evening=alloy*(vec3(.021,.04,.072)+skyLight*.16+vec3(.13,.24,.36)*rim*rim*rim);
 // Spill from the footlights reaches the arch under the bell.
 float spill=1.-smoothstep(1.5,6.5,p.y);
 for(int k=0;k<4;k++){
  vec3 light=vec3(k<2?-4.65:4.65,1.84,k%2==0?-3.33:3.33);
  vec3 incident=light-p;
  float d2=dot(incident,incident);
  vec3 dir=incident*inversesqrt(d2);
  float nl=max(0.,dot(n,dir));
  vec3 aim=normalize(vec3(-light.x,6.26,-.36*light.z));
  float beam=smoothstep(.895,1.,-dot(dir,aim));
  float shield=smoothstep(-.38,.11,light.x*p.x);
  float nh=max(0.,dot(n,normalize(v+dir)));
  float glint=pow(nh,12.+polish*38.)*polish;
  vec3 metal=alloy*alloy*(nl+.021)+alloy*glint*2.46;
  vec3 amber=k%2==0?vec3(1.,.659,.282):vec3(1.,.485,.135);
  evening+=amber*metal*(.053+1.36*beam+.439*spill)*(.19+.81*shield)*(438./(36.+d2));
 }
 // Broad reflected strips from the illuminated elevations across the plaza.
 float stripe=1.-smoothstep(.0,.29,abs(abs(refl.z)-.455));
 evening+=stripe*polish*alloy*vec3(.88,.47,.169)*smoothstep(.05,.57,refl.y);
 return mix(day,evening,night);
}

// Streetlights along both sides of the square. The two extra fixtures
// flank the bell outside the main rows.
float lampPools(vec2 p){
 bool west=p.x<0.;
 p.x=abs(p.x);
 float z=18.-19.*clamp(round((18.-p.y)/19.),0.,3.);
 if(p.y< -52.)z=p.y> -74.5?-65.:-84.1;
 vec2 a=p-vec2(23.,z);
 vec2 b=p-(p.y>-7.?vec2(38.,15.):p.y>-43.?vec2(37.,-30.):p.y>-67.?vec2(39.,-56.):vec2(37.5,-79.));
 vec2 c=west?p-vec2(40.26,p.y>-11.6?-4.05:-19.15):vec2(20.);
 float r2=min(min(dot(a,a),dot(b,b)),dot(c,c));
 return exp(-.068*r2)+.2*exp(-.018*r2);
}
void main(){
 // Keep the morning grade local to the square and fade on approach.
 float plaza=(1.-smoothstep(26.,55.,length(eye.xz-vec2(-44.4,-11.6))))*smoothstep(.56,.94,noon);
 vec3 v=eye-P;float dist=length(v);v/=max(dist,.0001);
 vec3 n=normalize(N);vec3 base=C;
 bool leaf=kind==6;
 if(leaf){
  if(texture(maskTex,UV).r<.455-.059*smoothstep(12.,92.,dist))discard;
 }else if(dot(n,v)<-.015)n=-n;
 vec3 a=abs(n);
 vec2 st=a.y>max(a.x,a.z)?P.xz:vec2(a.x>a.z?P.z:P.x,P.y);
 if(kind>=10 && kind<=15){ color=vec4(roomLight(n,v,st),1.);return; }
 if(kind==1||kind==8){
  // Aggregate at close range, then a broader, irregular weathering layer.
  // Both use metre-space coordinates, so they remain fixed while walking.
  vec3 t=texture(stone,st*.39).rgb;
  float weather=texture(stone,st*.095+vec2(.24,.61)).g;
  float aggregate=texture(asphalt,st*1.82+vec2(.33,.14)).g;
  base*=clamp(.645+.46*t+.20*weather+.16*aggregate,.73,1.18);
  if(a.y<.12)base*=.89+.11*smoothstep(.10,1.3,P.y);
  if(a.y>.91 && kind==1 && dist<58.){
   vec2 u=st*vec2(1.38,1.43);
   vec2 f=abs(fract(u+.5)-.5)/max(fwidth(u),vec2(.00001));
   float grout=1.-smoothstep(.1,1.1,min(f.x,f.y));
   if(plaza>0.&&P.y<.07){
    // Keep the joint narrow under foreshortening. The shoulders of
    // neighbouring stone slabs face opposite ways in the sun.
    vec2 width=max(fwidth(u),vec2(.0001));
    vec2 gap=fract(u+.5)-.5;
    vec2 joint=(1.-smoothstep(vec2(0.),.91*width+.005,abs(gap)))*min(vec2(1.),.012/width);
    float relief=dot(sign(gap)*joint,vec2(.043,.031));
    grout=mix(grout,max(joint.x,joint.y)*1.76,plaza);
    base*=1.+plaza*(relief+.057*(weather-.43));
   }
   base*=1.-.16*grout*(1.-smoothstep(11.,44.,dist));
   base*=.951+.088*h12(floor(u));
  }else if(kind==8 && a.y<.1){
   vec2 u=st*vec2(4.,11.);u.x+=.5*mod(floor(u.y),2.);
   vec2 f=abs(fract(u+.5)-.5)/max(fwidth(st)*vec2(4,11),vec2(.001));
   base*=1.-.14*(1.-smoothstep(.15,.93,min(f.x,f.y)))*(1.-smoothstep(9.,28.,dist));
  }
 }else if(kind==2){
  vec3 g=texture(turf,st*.32).rgb;
  float dry=texture(stone,st*.075+vec2(.19,.47)).g;
  vec3 grass=mix(vec3(.34,.397,.252),vec3(.48,.445,.280),smoothstep(.34,.60,dry));
  base=mix(base,grass,.72)*(.48+1.08*g.g+.095*g.r);
 }else if(kind==3){
  float grit=texture(asphalt,st*.63).g;
  float wear=texture(stone,st*.11).g;
  base*=.66+.65*grit+.18*wear;
 }else if(kind==5)base=texture(flag,UV).rgb;
 else if(kind==0){
  // Restrained mottling on painted walls, posts and ordinary solid props.
  // It is deliberately small enough to leave printed/mesh-baked clues intact.
  float wash=texture(stone,st*.18).g;
  float pores=texture(asphalt,st*1.32).g;
  base*=.89+.18*wash+.08*pores;
 }else if(leaf){
  // Slightly dry canopy, with existing species/season differences preserved.
  base=mix(base,base*vec3(1.11,.98,.79),.36);
 }
 vec2 d=abs(P.xz-P.y*vec2(.76,.62)-nearShadow.xy);
 float rate=smoothstep(29.,38.,max(d.x,d.y));
 float sun=0.;
 if(rate<1.)sun=visibility(detailMap,P+(leaf?vec3(0.):n*.026),nearShadow,.00016)*(1.-rate);
 if(rate>0.)sun+=rate*visibility(shadeMap,P+(leaf?vec3(0.):n*.09),vec3(-58.,-187.,1./365.),.00042);
 if(seatShadow.z>0. && all(lessThan(abs(P.xz-seatShadow.xy),vec2(2.))))
  sun=min(sun,visibility(seatMap,P+n*.012,seatShadow,.00010));
 float diffuse=max(dot(n,L),0.);
 if(leaf)diffuse=.35+.65*abs(dot(n,L));
 float hemi=.71+.29*n.y;
 // Cool open sky, slightly warm diffuse ground bounce. A restrained change
 // in the sun spectrum follows the afternoon through the six locations.
 vec3 amb=vec3(.49,.555,.617)*hemi+vec3(.132,.117,.091)*(1.-n.y);
 vec3 solar=mix(vec3(.94,.69,.46),vec3(.91,.825,.705),noon)*diffuse;
 float night=1.-smoothstep(.27,.56,noon);
 vec3 ambient=vec3(.048,.081,.129)*hemi+vec3(.024,.025,.027)*(1.-n.y);
 vec3 light=mix(amb*mix(.48,1.,noon)+solar*sun*mix(.50,.93,noon),ambient,night);
 if(plaza>0.){
  // Separate open skylight from warm direct sun and the paving bounce.
  vec3 skylight=vec3(.293,.387,.519)*hemi+vec3(.126,.098,.073)*(1.-n.y);
  vec3 warm=vec3(1.189,1.033,.811)*diffuse*sun;
  if(leaf){
   float through=pow(max(0.,dot(-v,L)),3.);
   float incidence=.42+.58*smoothstep(.0,.57,abs(dot(n,L)));
   float tip=smoothstep(2.,9.4,P.y);
   skylight*=.703+.294*tip;
   warm*=vec3(1.1,1.024,.838)*incidence;
   warm+=vec3(.642,.541,.251)*sun*through*(.53+.47*tip);
  }
  light=mix(light,skylight+warm,plaza);
 }
 vec3 bell=P-vec3(-44.4,0.,-11.6);
 vec3 off=abs(bell);
 bool monument=off.x<1.42&&off.z<3.39&&P.y>1.59&&P.y<12.1&&kind==7;
 bool square=abs(P.x)<58.&&P.z<35.&&P.z> -98.;
 vec3 amber=vec3(1.,.46,.146);
 if(night>0.){
  if(square&&P.y<5.){
   vec3 distanceToLight=vec3(off.x-4.74,P.y-1.5,off.z-3.2);
   float r2=dot(distanceToLight,distanceToLight);
   float pool=lampPools(P.xz)*smoothstep(0.,1.,.62+.38*n.y)*(1.-smoothstep(4.28,5.,P.y));
   light+=night*(vec3(1.,.72,.42)*pool*1.13+amber*(1.43*exp(-r2*.55)+.49*exp(-r2*.11)));
   if(off.x<5.53&&off.z<6.97&&P.y>.01&&P.y<1.82){
    if(kind==7&&P.y<1.03)light+=night*vec3(.4,.48,.63);
    else light+=night*amber*(.078+.48*exp(-.26*(off.z-2.88)*(off.z-2.88)));
   }
  }
  // Recessed uplights wash the entrance piers, widening with height.
  bool hall=abs(P.x)<51.5&&P.z< -89.&&P.z> -153.;
  bool wings=abs(P.x)>68.&&abs(P.x)<164.&&P.z<43.&&P.z> -90.;
  if((hall||wings)&&P.y<31.5&&(kind==1||kind==8)){
   float lane=abs(st.x-round(st.x/7.54)*7.54);
   float width=.89+.12*P.y;
   float wash=(.19+1.91*exp(-lane*lane/(width*width)))*exp(-.139*P.y);
   light+=night*amber*(1.-a.y)*wash*(hall?1.36:.79);
  }
 }
 if(plaza>0.&&square&&P.y<1.81){
  // Occlusion around the stepped base and beneath the inner arch.
  float edge=length(max(off.xz-vec2(4.77,5.99),vec2(0.)));
  float contact=(1.-smoothstep(.0,.59,edge))*(1.-smoothstep(.01,.18,P.y));
  float surround=(1.-smoothstep(3.,6.8,length(off.xz)))*(1.-smoothstep(.18,2.45,P.y));
  light*=1.-plaza*(.39*contact+.15*surround);
  vec2 bench=abs(P.xz-vec2(-34.,-2.));
  if(P.y<.055&&all(lessThan(bench,vec2(1.68,1.02)))){
   float feet=length(bench-vec2(.699,.19));
   float slats=length(max(bench-vec2(.83,.206),vec2(0.)));
   light*=1.-plaza*(.45*(1.-smoothstep(.041,.192,feet))+.22*(1.-smoothstep(.03,.56,slats)));
  }
  if(kind==1&&P.y<.055)light*=mix(vec3(1.),vec3(.91,.935,.974),plaza);
  // The weathered gold poem on the reverse of the sloping stone.
  if(kind==0&&P.x< -46.4&&P.x> -47.8&&off.z<3.9&&abs(C.r*255.-200.)<.5)
   light+=plaza*vec3(.21,.151,.052);
 }
 vec3 radiance=base*base*light;
 vec3 ref=reflect(-v,n);
 float facing=1.-max(dot(v,n),0.);
 if(kind==4){
  vec3 s=textureLod(sky,envUV(ref),3.5).rgb;
  // Adjacent panes already carry different glass tints in the campus mesh.
  float story=(P.y+.65)/3.56;
  float sw=h12(floor(C.rg*255.+.5)+floor(story));
  vec3 gloss=s*s*(.26+.46*facing)*vec3(.93,.97,1.);
  vec3 glass=vec3(.094,.113,.127)*(.47+.48*sw)*(.55+.45*max(.0,ref.y));
  radiance=mix(glass,gloss+glass*.47,smoothstep(-.22,.55,ref.y))*.83+(radiance*.18);
  radiance*=mix(.18,1.,noon*noon);
  // Car windows and ground fixtures also share the glass shader.
  bool roomWindow=P.y>2.3||(P.y>.5&&a.y<.09&&(abs(P.x)>68.||P.z< -89.));
  if(sw>.49&&night>0.&&roomWindow){
   vec3 room=sw>.73?vec3(1.,.53,.199):vec3(.316,.789,.98);
   float lamp=.56+.44*smoothstep(.17,.66,fract(story));
   float shade=.72+.28*cos(2.03*st.x+8.*sw);
   radiance+=room*night*shade*lamp*(.67+1.15*fract(9.*sw));
  }
 }else if(monument){
  radiance=castBronze(bell,n,v,sun,night,plaza);
 }else if(kind==7){
  float spec=pow(max(0.,dot(normalize(v+L),n)),42.);
  radiance+=base*(.56*spec*sun+.17*pow(facing,3.)+.055*max(ref.y,0.))*(1.-night*.61);
 }else if(leaf)radiance*=vec3(.94,.94,.96)*(1.+.13*sun);
 // The translucent lens in the wing-shaped lamps is packed as opaque.
 if(square&&P.y>4.16&&P.y<4.26&&distance(C,vec3(.871,.867,.812))<.012)
  radiance+=night*vec3(4.2,2.45,1.38);
 if(kind==9)radiance+=vec3(1.,.72,.31)*(.28+.6*(1.-noon));
 float haze=1.-exp(-.0026*max(dist-7.,0.)*(.8+.001*dist));
 haze*=1.-.19*plaza;
 haze=mix(haze,1.,smoothstep(125.,246.,dist));
 vec3 eveningFog=mix(vec3(.048,.092,.157),vec3(.235,.382,.466),exp(-3.5*max(0.,-v.y)));
 eveningFog+=vec3(.18,.081,.035)*exp(-7.*max(0.,-v.y))*max(v.x,0.);
 vec3 fog=mix(vec3(.753,.789,.816)*mix(.67,1.,noon),eveningFog,night);
 // Preserve detail above the linear buffer's knee before the RGB8 write.
 if(night>0.||monument){
  vec3 excess=max(vec3(0.),radiance-.53);
  vec3 mapped=min(vec3(.53),radiance)+excess/(1.+2.13*excess);
  radiance=mix(radiance,mapped,monument?1.:night);
 }
 vec3 c=sqrt(max(vec3(0),radiance));c=mix(c,fog,haze);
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
uniform vec3 eye,front,rightV,upV;
uniform float slope,noon;
uniform sampler2D frameC,frameZ,sky;
out vec4 color;
float lin(float d){return .0800183/max(1.0002285-d,.00002);}
float lum(vec3 v){return dot(v,vec3(.299,.587,.114));}
float fineGrain(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
}
float vapor(vec2 uv){
 vec2 q=floor(uv),f=fract(uv);f=f*f*(3.-2.*f);
 return mix(mix(fineGrain(q),fineGrain(q+vec2(1,0)),f.x),
            mix(fineGrain(q+vec2(0,1)),fineGrain(q+vec2(1,1)),f.x),f.y);
}
vec3 daylightSky(vec3 ray,float h){
 // A thin wind-swept layer high above the square. Project into the
 // direction of the view to avoid a seam where the panorama wraps.
 float sun=max(.0,dot(ray,vec3(.5424,.7137,.4425)));
 float haze=exp(-3.7*h);
 vec3 zenith=vec3(.275,.448,.676);
 vec3 air=mix(zenith,vec3(.917,.891,.832),haze);
 air+=vec3(.29,.219,.128)*pow(sun,5.)+vec3(.5,.49,.43)*pow(sun,24.);
 vec2 u=ray.xz/(h+.11)*vec2(1.27,2.24)+vec2(9.18,4.72);
 float broad=vapor(u);
 float veil=.54*broad+.283*vapor(u*2.74+1.21*broad)+.128*vapor(u*6.61)+.049*vapor(u*17.);
 float coverage=smoothstep(.50,.82,veil)*smoothstep(.02,.25,h);
 return mix(air,vec3(.976,.952,.912),.365*coverage);
}
void main(){
 float plaza=(1.-smoothstep(26.,55.,length(eye.xz-vec2(-44.4,-11.6))))*smoothstep(.56,.94,noon);
 vec2 pixel=vec2(1.)/vec2(textureSize(frameC,0));
 float z=texture(frameZ,uv).r;
 float night=1.-smoothstep(.27,.56,noon);
 vec3 c;
 if(z>.999998){
  vec3 ray=normalize(front+rightV*(uv.x-.5)*3.555555*slope+upV*(uv.y-.5)*2.*slope);
  vec2 st=vec2(.524+atan(ray.z,ray.x)*.159155,.5-asin(ray.y)*.31831);
  vec3 photo=texture(sky,st).rgb;
  float h=clamp(ray.y,0.,1.);
  vec3 upper=mix(photo*vec3(1.,.995,.994),vec3(lum(photo)),.19);
  c=mix(vec3(.79,.814,.84),upper,smoothstep(.01,.65,h)*.91);
  vec3 twilight=mix(vec3(.048,.092,.157),vec3(.235,.382,.466),exp(-3.50*h));
  twilight+=vec3(.18,.081,.035)*exp(-7.*h)*max(-ray.x,0.);
  twilight*=.84+.31*photo;
  c=mix(mix(vec3(.59,.60,.64),vec3(.16,.225,.32),pow(h,.45)),c,noon);
  c=mix(c,twilight,night);
  if(plaza>0.)c=mix(c,daylightSky(ray,h),plaza);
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
   c*=1.-occ*.128*(1.-smoothstep(45.,65.,dep));
  }
 }
 if(night>0.){
  // Bright highlights scatter into the surrounding pixels at blue hour.
  vec3 glow=vec3(0.);
  for(int j=0;j<8;j++){
   float a=float(j)*2.399963;
   vec3 light=texture(frameC,uv+pixel*vec2(sin(a),cos(a))*(1.25+float(j)*.59)).rgb;
   glow+=light*smoothstep(.79,.975,light.r);
  }
  c+=glow*.029*night*(1.-c);
 }
 // A gentle print-style shoulder/toe and subdued colour preserve texture
 // and the slate's window reflection. The room retains its original warmth;
 // the open campus uses a quieter, hazier autumn palette.
 bool room=eye.x>450.;
 float l=clamp(lum(c),0.,1.);
 float tone=.014+.977*mix(l,smoothstep(0.,1.,l),room?.085:.16);
 c=mix(vec3(l),c,room?.94:mix(.87,.93,night))+(tone-l);
 if(plaza>0.){
  c=mix(vec3(l),c,1.+.123*plaza);
  c+=plaza*(vec3(.007,-.004,-.014)*smoothstep(.3,.84,l)+vec3(-.011,.001,.015)*(1.-smoothstep(.18,.53,l)));
 }
 c+=vec3(.018,.010,-.006)*smoothstep(.24,.86,l)*(1.-night);
 c*=1.-.069*dot(uv-.5,uv-.5)*2.;
 c+=(fineGrain(gl_FragCoord.xy)-.5)*.006*(.6+.4*(1.-abs(2.*l-1.)));
 color=vec4(clamp(c,0.,1.),1.);
}
)GLSL";
