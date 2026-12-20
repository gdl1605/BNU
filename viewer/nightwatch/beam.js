import * as T from 'three';

// A soft reflector with a hot central spot and a much wider penumbra.
export function atmosphere(scene,torch,tex,rand,bankCount=25,plaza=false){
 torch.map=tex(512,(ctx,n)=>{
  const r=n*.5;
  const grad=ctx.createRadialGradient(r,r,0,r,r,r);
  const profile=plaza?[[0,255],[.105,249],[.21,233],[.29,208],[.37,166],[.48,135],
   [.57,118],[.632,125],[.68,118],[.74,94],[.855,62],[.975,21],[1,0]]:[[0,255],[.14,246],[.29,211],[.36,179],[.44,138],[.58,119],
   [.63,124],[.69,108],[.78,86],[.92,49],[1,0]];
  for(const [p,v] of profile)grad.addColorStop(p,'rgb('+v+','+v+','+v+')');
  ctx.fillStyle=grad;ctx.fillRect(0,0,n,n)
 });
 torch.shadow.camera.near=.1;
 torch.shadow.camera.updateProjectionMatrix();
 const positions=[],seeds=[];
 for(let i=0;i<5600;i++){
  positions.push(rand()*24-12,rand()*14-7,rand()*24-12);seeds.push(rand())
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('seed',new T.Float32BufferAttribute(seeds,1));
 const u={t:{value:0},origin:{value:torch.position},axis:{value:new T.Vector3()},pixels:{value:1},strength:{value:1}};
 // The volume repeats in world space. Dust stays put as the player pans.
 const specks=new T.Points(geo,new T.ShaderMaterial({
  defines:plaza?{PLAZA_DUST:1}:{},uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float t,pixels,strength;
  uniform vec3 origin,axis;
  attribute float seed;
  varying float energy;
  void main(){
   vec3 cell=vec3(24.,14.,24.);
   float a=t*(.32+.34*seed)+seed*783.;
   vec3 pos=position+vec3(.057*t+.21*sin(a),-.053*t+.12*cos(a*1.31),.16*cos(a));
   vec3 offset=mod(pos-origin+cell*.5,cell)-cell*.5;
   float along=dot(offset,axis);
   float r=length(offset-axis*along)/max(.04,along);
   energy=(1.-smoothstep(.06,.36,r))*smoothstep(.6,1.45,along)*(1.-smoothstep(4.,11.,along))
    #ifdef PLAZA_DUST
     *(.18+.32*seed)*(.86+.14*sin(1.62*a))*strength;
    #else
     *(.24+.51*seed)*(.74+.26*sin(2.4*a))*strength;
    #endif
   gl_Position=projectionMatrix*viewMatrix*vec4(origin+offset,1.);
   #ifdef PLAZA_DUST
    gl_PointSize=clamp(pixels*(.009+.022*seed*seed)/max(1.,along),1.,4.5);
   #else
    gl_PointSize=clamp(pixels*(.011+.029*seed*seed)/max(1.,along),1.15,6.8);
   #endif
  }`,
  fragmentShader:`varying float energy;
  void main(){
   vec2 v=gl_PointCoord-.5;
   float core=max(0.,1.-4.*dot(v,v));
   gl_FragColor=vec4(.97,.93,.83,core*core*energy);
  }`
 }));
 specks.layers.set(1);specks.frustumCulled=false;scene.add(specks);
 // Accumulate a thin column of illuminated mist, depth-tested against nearby objects.
 const glow=tex(128,(ctx,n)=>{
  const grad=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [p,a] of [[0,1],[.22,.71],[.59,.27],[.98,0]])grad.addColorStop(p,'rgba(225,235,235,'+a+')');
  ctx.fillStyle=grad;ctx.fillRect(0,0,n,n)
 });
 const fogLight=new T.SpriteMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false});
 const volumes=(plaza?[.63,1.04,1.82,3.27,6.1,11.8]:[.46,.72,1.12,1.82,2.89,4.7,7.6,12.4]).map(d=>{
  const sp=new T.Sprite(fogLight);
  sp.layers.set(1);sp.scale.setScalar((plaza?.92:.84)*d);scene.add(sp);return {d,sp}
 });
 const haze=tex(256,(ctx,n)=>{
  for(let i=0;i<75;i++){
   const x=39+rand()*178,y=65+rand()*126,r=12+rand()*29;
   const grad=ctx.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,'#c4dae953');grad.addColorStop(1,'#91a6b200');
   ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
 });
 const banks=Array.from({length:bankCount},(_,i)=>{
  const sprite=new T.Sprite(new T.SpriteMaterial({map:haze,depthWrite:false,transparent:true,fog:false}));
  const x=-45+rand()*88,z=-74+rand()*85;
  sprite.layers.set(1);sprite.scale.set(17+rand()*16,2.9+rand()*2.6,1);scene.add(sprite);
  sprite.position.set(x,.42+rand()*.72,z);
  return {sprite,x,z}
 });
 return (time,eye,power,level,dawn=0,calm=false)=>{
  specks.visible=power>0;
  u.t.value=calm?0:time;u.axis.value.subVectors(torch.target.position,torch.position).normalize();
  u.strength.value=power;u.pixels.value=innerHeight;
  fogLight.opacity=power*(plaza?(.014+level*.0023)*(1-.7*dawn):(.012+level*.003));
  for(const {d,sp} of volumes){
   sp.visible=power>0;
   sp.position.copy(torch.position).addScaledVector(u.axis.value,d)
  }
  banks.forEach(({sprite,x,z},i)=>{
   sprite.position.x=x+3.7*Math.sin(i+(calm?0:time*.049));
   const d=Math.hypot(x-eye.x,z-eye.z);
   sprite.material.opacity=(level===3?.08:.208+.024*level)*(.87+.26*Math.cos(1.73*i))*(1-.65*dawn)*T.MathUtils.smoothstep(d,6,17)*(1-T.MathUtils.smoothstep(d,29,76));
   sprite.visible=sprite.material.opacity>.001
  })
 }
}
