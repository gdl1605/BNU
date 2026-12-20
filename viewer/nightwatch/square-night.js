import * as T from 'three';

// A small, deterministic, single-channel relief map. The shader supplies the
// phase and the limb, so cloud motion cannot drag the craters across the disc.
export function moonSurface(){
 const size=192,data=new Uint8Array(size*size);
 let seed=9271;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const fields=[5,11,23,49,89].map(n=>[n,Float32Array.from({length:n*n},()=>random()-.5)]);
 function noise([n,a],x,y){
  const X=x*(n-1),Y=y*(n-1),i=Math.floor(X),j=Math.floor(Y),f=X-i,g=Y-j;
  const u=f*f*(3-2*f),v=g*g*(3-2*g),k=j*n+i;
  return (1-v)*(a[k]*(1-u)+a[k+1]*u)+v*(a[k+n]*(1-u)+a[k+n+1]*u)
 }
 const basins=[[-.32,.39,.41,.29],[-.6,.09,.3,.39],[-.17,-.26,.25,.15],
  [.21,.31,.23,.19],[.41,.096,.29,.18],[.68,.34,.13,.125],[.64,-.16,.155,.16],[.27,-.1,.13,.14]];
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const u=(i+.5)/size,v=(j+.5)/size;
  const a=noise(fields[0],u,v),b=noise(fields[1],u,v),c=noise(fields[2],u,v),
    d=noise(fields[3],u,v),e=noise(fields[4],u,v);
  const x=2*u-1+.17*b+.083*d,y=2*v-1+.18*c+.063*e;
  let mare=0;
  for(const [h,k,w,r] of basins)mare=Math.max(mare,1-((x-h)/w)**2-((y-k)/r)**2);
  const depth=Math.min(1,mare*2.3);
  const grit=.13*a+.15*b+.14*c+.18*d+.16*e+.09*(random()-.5);
  data[j*size+i]=Math.min(254,Math.max(30,191+235*grit-depth*81))
 }
 // Eroded impact bowls, with a lit rim and a shadow on opposite sides.
 for(let k=0;k<410;k++){
  const r=k===0?6.8:1.1+4.6*random()**4;
  const x=k===0?77:random()*size,y=k===0?42:random()*size;
  for(let j=Math.max(0,Math.floor(y-r-1));j<=Math.min(size-1,y+r+1);j++){
   for(let i=Math.max(0,Math.floor(x-r-1));i<=Math.min(size-1,x+r+1);i++){
    const X=(i-x)/r,Y=(j-y)/r,q=X*X+Y*Y;
    if(q>1.3)continue;
    const rim=Math.max(0,1-Math.abs(q-.74)*2.5);
    const h=rim*(23-39*X-38*Y)-Math.max(0,1-q*1.7)*(27-18*Y);
    const id=j*size+i;data[id]=Math.min(255,Math.max(22,data[id]+h))
   }
  }
 }
 const map=new T.DataTexture(data,size,size,T.RedFormat);
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;return map
}

export const lunarDisc=`
 float disc=1.-smoothstep(.0598,.0622,dist);
 if(dist<.068){
  vec3 east=normalize(cross(moon,vec3(0.,1.,0.)));
  vec3 up=cross(east,moon);
  vec2 p=vec2(dot(d,east),dot(d,up))/.061;
  float z=sqrt(max(0.,1.-dot(p,p)));
  float relief=texture2D(lunarRock,.5+.5*p).r;
  float phase=dot(vec3(p,z),normalize(vec3(.31,.34,.87)));
  float reflected=.074+.96*relief*(.36+.69*max(0.,phase))*smoothstep(-.19,.16,phase);
  vec3 face=light*reflected*(.73+.44*sqrt(z));
  col=mix(col,mix(face,col,.53*edge*edge),disc);
 }
`;

// Three existing circuits share one static irradiance map, so lamps outside
// the four nearby point lights still reach the ground. The fourth channel
// holds the shadows of the original tree crowns in the moon's direction.
export function nightField(layout){
 const n=384,sx=n/128,sz=n/152,data=new Uint8Array(n*n*4);
 function shade(x,z,rad,w){
  const u=(x+64)*sx,v=(z+104)*sz,r=Math.max(1.08,rad*sx),s=Math.max(1.12,rad*sz);
  const l=Math.max(1,Math.floor(u-r)),t=Math.max(1,Math.floor(v-s));
  const right=Math.min(n-2,Math.ceil(u+r)),bottom=Math.min(n-2,Math.ceil(v+s));
  for(let j=t;j<=bottom;j++)for(let i=l;i<=right;i++){
   const d=1-((i+.5-u)/r)**2-((j+.5-v)/s)**2;
   if(d<=0)continue;
   const ix=4*(j*n+i);data[ix]=Math.min(240,data[ix]+w*d*d)
  }
 }
 const dx=.84/.68,dz=.66/.68;
 for(const [x,z] of layout.trunks){
  for(let j=0;j<24;j++){
   const h=j*.17;shade(x+h*dx,z+h*dz,.37-.03*h,176)
  }
 }
 for(const p of layout.foliage){
  const a=p.points;
  for(const m of p.transforms){
   if(m[12]<-96||m[12]>72||m[14]<-140||m[14]>53)continue;
   for(let i=0;i<a.length;i+=9){
    const x=m[0]*a[i]+m[4]*a[i+1]+m[8]*a[i+2]+m[12];
    const y=m[1]*a[i]+m[5]*a[i+1]+m[9]*a[i+2]+m[13];
    const z=m[2]*a[i]+m[6]*a[i+1]+m[10]*a[i+2]+m[14];
    shade(x+dx*y,z+dz*y,p.pine?.46:.62,127)
   }
  }
 }
 layout.lights.forEach(([x,z],k)=>{
  const vertical=layout.lightAxis[k]==='z',survivor=emergencyLamp(k);
  const trees=layout.trunks.map(([a,b])=>[a-x,b-z,Math.hypot(a-x,b-z)]).filter(t=>t[2]<7.6);
  const u=(x+64)*sx,v=(z+104)*sz;
  for(let j=Math.max(1,Math.floor(v-9*sz));j<Math.min(n-1,v+9*sz);j++){
   for(let i=Math.max(1,Math.floor(u-9*sx));i<Math.min(n-1,u+9*sx);i++){
    const X=(i+.5-u)/sx,Z=(j+.5-v)/sz;
    const a=vertical?Z:X,b=vertical?X:Z;
    const d=(a/8.4)**2+(b/6.3)**2;
    if(d>=1)continue;
    const lobe=t=>1/((1+(t*t+b*b)/17.3)**1.5);
    let energy=152*(lobe(a-1.07)+lobe(a+1.07))*(1-d*d)**2;
    for(const [tx,tz,len] of trees){
     const along=(tx*X+tz*Z)/len,perp=Math.abs(tx*Z-tz*X)/len;
     if(along>len)energy*=1-.69*Math.max(0,1-perp/(.19+.13*(along-len)))
    }
    const id=4*(n*j+i);
    data[id+1]=Math.min(255,data[id+1]+energy);
    if(survivor||k%2===0)data[id+2]=Math.min(255,data[id+2]+energy);
    if(survivor)data[id+3]=Math.min(255,data[id+3]+energy)
   }
  }
 });
 const map=new T.DataTexture(data,n,n,T.RGBAFormat);
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;
 return {map:{value:map},circuit:{value:new T.Vector3()},tint:{value:new T.Vector3()},shade:{value:new T.Vector2()}}
}
export function emergencyLamp(i){return i===1||i===7||i===15||i===23}
export function lightField(field,level,red,dawn,torch){
 const gain=(1-T.MathUtils.smoothstep(dawn,.075,.74))/(1+6*dawn*dawn);
 field.circuit.value.set(level===0?gain:0,level===1?gain:0,level===2?gain:0);
 if(red)field.tint.value.set(1,.039,.014);else field.tint.value.set(1,.55,.235);
 field.shade.value.set(1-dawn,torch)
}

export const nightGround=`
 if(moonShade.x>.0001){
  vec4 pools=texture2D(plazaLight,(campus.xz+vec2(64.,104.))/vec2(128.,152.));
  float lamp=dot(pools.gba,lightCircuit)*nearGround;
  float beam=moonShade.y*detail*smoothstep(.918,.995,normalize(vViewPosition).z);
  float night=moonShade.x*(1.-.78*beam);
  floorShadow*=1.-.56*night*pools.r*nearGround*(1.-lamp);
  outgoingLight*=mix(vec3(1.),vec3(.77,.75,.98),green*night);
  vec3 bounce=min(diffuseColor.rgb,vec3(.087,.08,.081));
  outgoingLight+=lamp*lampTint*(.82*bounce+vec3(.009,.006,.003));
 }
`;

// Fade the fourth local light out continuously at the fifth-light boundary.
// The stable floor map does not depend on distance to the viewer.
export function lampFade(squared,fifth){
 return fifth===undefined?1:T.MathUtils.smoothstep(Math.sqrt(fifth)-Math.sqrt(squared),0,4.8)
}

// One depth-tested pass for the airborne spill of all 24 paired luminaires.
// The centres and optical axes come from the same v2 panels as the flares.
export function lampMist(scene,layout,field){
 const geo=new T.PlaneGeometry(6.65,4.14);
 const attr=new T.InstancedBufferAttribute(new Uint8Array(layout.lights.length*3),3);
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{circuit:field.circuit,hue:field.tint},
  vertexShader:`
   uniform vec3 circuit;
   attribute vec3 fixture;
   varying vec2 local;
   varying float weight,separation;
   void main(){
    vec3 centre=instanceMatrix[3].xyz;
    vec3 lateral=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));
    vec3 p=centre+lateral*position.x+vec3(0.,position.y,0.);
    float d=distance(centre,cameraPosition);
    weight=dot(circuit,vec3(1.,fixture.xy))*smoothstep(2.6,9.,d)*(1.-smoothstep(33.,84.,d));
    separation=.75*abs(mix(lateral.x,lateral.z,fixture.z));
    local=vec2(position.x,1.-uv.y);
    gl_Position=weight>.001?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);
   }`,
  fragmentShader:`
   uniform vec3 hue;
   varying vec2 local;
   varying float weight,separation;
   void main(){
    float h=local.y;
    vec2 x=(local.x+vec2(separation,-separation))/(.43+2.1*h);
    vec2 halo=max(vec2(0.),1.-x*x);
    float fog=dot(halo,halo)*.5*smoothstep(.0,.102,h)*(1.-smoothstep(.04,.985,h));
    gl_FragColor=vec4(hue,weight*.081*fog);
    #include <colorspace_fragment>
   }`
 });
 const batch=new T.InstancedMesh(geo,mat,layout.lights.length);
 const matrix=new T.Matrix4();
 layout.lights.forEach(([x,z],i)=>{
  batch.setMatrixAt(i,matrix.makeTranslation(x,2.084,z));
  const e=emergencyLamp(i);
  attr.setXYZ(i,e||i%2===0?1:0,e?1:0,layout.lightAxis[i]==='z'?1:0)
 });
 geo.setAttribute('fixture',attr);
 batch.frustumCulled=false;scene.add(batch);return batch
}
