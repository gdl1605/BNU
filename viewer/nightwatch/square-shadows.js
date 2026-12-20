import * as T from 'three';
import {clamp} from './engine.js';

const cap=x=>clamp(x,0,1);
function smooth(n){const u=cap(n);return u*u*(3-2*u)}
// Plant shoes in path space for the final tracking shot. During stance,
// root displacement and local ankle displacement cancel exactly.
export function plantedLegs(root){
 const legs=[-1,1].map(s=>({
  s,hip:root.getObjectByName('take_thigh'+s),knee:root.getObjectByName('take_calf'+s),
  foot:root.getObjectByName('take_foot'+s),goal:new T.Vector3()
 }));
 const down=new T.Vector3(0,-1,0),delta=new T.Vector3(),pole=new T.Vector3();
 return (metres,offset,weight=1,onPath=null)=>{
  let sink=0;
  for(const l of legs){
   const stride=1.32,u=(metres/stride+offset+(l.s<0?.5:0))%1;
   const flight=cap((u-.46)/.54);
   const z=stride*(.23-u+smooth(flight));
   const lift=.094*Math.sin(Math.PI*flight)**2;
   l.goal.set(l.s*.113,.087+lift*weight,z*weight);
   l.angle=onPath?onPath(l.goal):0;
   const p=l.hip.position;
   sink=Math.max(sink,p.y-l.goal.y-Math.sqrt(.837**2-(p.x-l.goal.x)**2-(p.z-l.goal.z)**2));
  }
  root.position.y=-sink;
  for(const l of legs){
   const start=l.hip.position,end=l.goal;end.y+=sink;
   delta.subVectors(end,start);const length=delta.length();delta.normalize();
   const along=(.416**2+length**2-.423**2)/(2*length);
   pole.set(l.s*.07,0,1);pole.addScaledVector(delta,-pole.dot(delta)).normalize();
   const knee=l.knee.position.copy(start).addScaledVector(delta,along).addScaledVector(pole,Math.sqrt(Math.max(0,.416**2-along**2)));
   l.hip.quaternion.setFromUnitVectors(down,delta.subVectors(knee,start).normalize());
   l.knee.quaternion.setFromUnitVectors(down,delta.subVectors(end,knee).normalize());
   l.foot.position.copy(end);l.foot.rotation.set(0,l.s*.11+l.angle,0)
  }
 }
}

// No extra camera or shadow map. Project the moving skeleton onto the same
// plane and in the same direction as the baked shadows of the trees. Draw
// the union of the limbs once so crossed arms do not darken each other.
const floor=new T.PlaneGeometry(1,1);
const vertex=`
 varying vec2 surface;
 varying float aerial;
 void main(){
  vec3 origin=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;
  surface=position.xy*vec2(3.18,7.85)+vec2(-.73,2.78);
  vec3 pos=origin+vec3(surface.x,.013,surface.y);
  aerial=1.-smoothstep(39.,86.,length(origin-cameraPosition));
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }
`;
const fragment=`
 varying vec2 surface;
 varying float aerial;
 uniform vec3 joint[16];
 uniform float sun;
 float segment(vec3 a,vec3 b,float r){
  vec2 d=b.xy-a.xy;
  float q=clamp(dot(surface-a.xy,d)/max(dot(d,d),.00001),0.,1.);
  vec2 w=surface-(a.xy+q*d);
  float height=mix(a.z,b.z,q);
  float broad=.018+height*.047;
  return 1.-smoothstep(r-broad,r+broad,length(w));
 }
 float nearFoot(vec3 end){
  vec2 s=(surface-(end.xy-vec2(-.076,.278)))*vec2(1.,.72);
  return exp(-dot(s,s)*29.)*(1.-smoothstep(.115,.245,end.z));
 }
 void main(){
  float form=segment(joint[0],joint[1],.184);
  form=max(form,segment(joint[1],joint[2],.106));
  form=max(form,segment(joint[2],joint[3],.109));
  for(int i=4;i<=10;i+=6){
   form=max(form,segment(joint[i],joint[i+1],.073));
   form=max(form,segment(joint[i+1],joint[i+2],.059));
   form=max(form,segment(joint[i+3],joint[i+4],.081));
   form=max(form,segment(joint[i+4],joint[i+5],.066));
  }
  float contact=max(nearFoot(joint[9]),nearFoot(joint[15]));
  vec3 left=joint[9],right=joint[15];
  left.xy-=vec2(-.076,.278);right.xy-=vec2(-.076,.278);
  form=max(form,segment(left,joint[9],.077)*(1.-smoothstep(.1,.18,left.z)));
  form=max(form,segment(right,joint[15],.077)*(1.-smoothstep(.1,.18,right.z)));
  float alpha=(.343*form+contact*.55)*aerial*sun;
  if(alpha<.009)discard;
  gl_FragColor=vec4(.015,.025,.046,alpha);
  #include <colorspace_fragment>
 }
`;
const keys=['hips','spine','head','head',...[-1,1].flatMap(s=>['arm','sleeve','hand','thigh','calf','foot'].map(k=>k+s))];
export function sunriseShadow(owner,person){
 const nodes=keys.map(k=>person.getObjectByName('take_'+k));
 const joints=nodes.map(()=>new T.Vector3());
 const sun={value:1};
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{joint:{value:joints},sun},vertexShader:vertex,fragmentShader:fragment});
 const plane=new T.Mesh(floor,mat);
 plane.frustumCulled=false;plane.name='Early light / ground';plane.renderOrder=-2;
 owner.add(plane);
 return (intensity=1)=>{
  plane.visible=intensity>.001;
  if(!plane.visible)return;
  sun.value=intensity;
  owner.updateWorldMatrix(true,true);
  const ref=owner.matrixWorld.elements;
  for(let i=0;i<joints.length;i++){
   const j=joints[i],m=nodes[i].matrixWorld.elements;
   const offset=i===1?.456:i===3?.176:0;
   const x=m[12]+m[4]*offset-ref[12],h=m[13]+m[5]*offset-ref[13],z=m[14]+m[6]*offset-ref[14];
   j.set(x-h*16/18,z+h*58/18,h)
  }
 }
}
