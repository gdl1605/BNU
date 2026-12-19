import * as T from 'three';
import { createShelf, createTowel } from './props.js';

export const tilt=.178;
export const mid=1.97;
const vertex = `
  varying vec3 vP;
  void main(){
    vP=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
  }`;
const wallPaint = `
 varying vec3 vP;
 uniform float span;
 uniform float height;
 float rayBand(float x,float w){
   return 1.-smoothstep(w-.14,w+.12,abs(x));
 }
 void main(){
   vec2 p=vP.xy;
   vec2 uv=vec2(p.x, p.y-.56)/1.04;
   vec2 k=fract(uv+.5)-.5;
   vec2 f=abs(k)-.452;
   float r=.047-length(max(f,0.))-min(max(f.x,f.y),0.);
   float tile=fract(sin(dot(floor(uv+.5),vec2(1.83,17.73)))*38.13);
   float center=exp(-dot(p-vec2(0.,1.55),p-vec2(0.,1.55))*.096);
   vec3 col=mix(vec3(.603,.87,.863),vec3(.856,.961,.935),center);
   col+=.027*(tile-.4);
   vec3 seam=vec3(.835,.951,.941);
   float bevel=dot(normalize(max(f,0.)*sign(k)+vec2(.00001)),vec2(-.54,.65));
   col+=bevel*.058*(1.-smoothstep(.008,.031,r));
   col=mix(seam,col,smoothstep(.004,.012,r));
   float light=p.x+p.y*1.43;
   float beam=rayBand(light-1.12,.81)+.88*rayBand(light-3.5,1.21)+.64*rayBand(light-5.82,.49);
   float window=smoothstep(.0,2.3,p.y)*(.67+.24*sin(p.y*4.9-p.x*.4));
   col=mix(col,vec3(1.,1.,.917),.36*window*beam);
   // A diffuse sunny patch and soft light caught by glazed tiles.
   float summer=length((p-vec2(-span*.35,4.92))*vec2(.265,.31));
   col=mix(col,vec3(1.,1.,.91),.52*exp(-summer*summer));
   col+=vec3(.061,.034,.018)*center;
   col+=.046*exp(-pow(abs(k.y-.424)*48.,2.))*(1.-smoothstep(.2,.44,abs(k.x)))*(.66+.34*tile);
   col-=vec3(.09,.036,.016)*(1.-smoothstep(-.5,.45,p.y));
   col+=vec3(.05,.04,.014)*smoothstep(2.8,5.4,p.y);
   gl_FragColor=vec4(col,1.);
 }`;
const waterPaint = `
 varying vec3 vP;
 uniform float time;
 uniform float rad;
 uniform float span;
 float line(float z, float w){return 1.-smoothstep(.0,w,abs(z));}
 void main(){
   float t=time*.56;
   vec2 p=vP.xz;
   float d=length(p);
   vec2 uv=p*vec2(2.4,1.26);
   uv+=.24*sin(uv.yx*1.7+vec2(t*.57,t*.45));
   vec2 w=sin(uv+cos(uv.yx*1.27+t*.6)+t*.43);
   float a=sin(uv.x+.9*w.y+t*.51)+sin(uv.y+.89*w.x-t*.35);
   float b=sin(uv.y*1.33-.7*w.x+t*.36)+sin(uv.x*1.17+.63*w.y-t*.4);
   float glare=line(a+.33*b,.23)*line(b-.21*a,1.4);
   float ripple=.042*sin(3.1*p.x+t*1.3)+.05*cos(2.85*p.y-t);
   vec3 col=mix(vec3(.66,.934,.912),vec3(.33,.813,.838),smoothstep(-4.4,7.6,p.y));
   col+=vec3(.06,.042,.031)*sin(p.x*.6+p.y*.4+.2*t);
   col+=(.02*b+.016*a+.025*line(a,.82)+.13*glare);
   col+=.071*smoothstep(1.35,2.,a);
   float contact=d-rad+ripple;
   col=mix(col,vec3(.088,.56,.611),.58*(1.-smoothstep(.0,.78,contact)));
   float rings=.7*line(contact-.02,.15)+.44*line(contact-.34,.095)+.32*line(contact-.78-.08*sin(t*2.),.088);
   col=mix(col,vec3(1.),rings*(.66+.28*sin(uv.x*.58+t)));
   col+=.1*line(p.y+4.42,.18);
   col+=vec3(.12,.1,.05)*(1.-smoothstep(.0,1.,abs(p.y+4.51)));
   gl_FragColor=vec4(col,1.);
 }`;
const wallZ=-4.55;

function softSpot() {
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [r,v]of [[0,1],[.24,.88],[.5,.5],[.78,.12],[1,0]]) g.addColorStop(r,'rgba(255,255,255,'+v+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c);
}
export function lights(scene) {
  const sky=new T.HemisphereLight(0xfffdfb,0xe4c3a4,1.56);
  const sun=new T.DirectionalLight(0xfff8f3,2.05);
  sun.position.set(-4,7,4.25);
  const rim=new T.DirectionalLight(0xe0fffe,1.58);
  rim.position.set(3,4,-4);
  const fill=new T.DirectionalLight(0xeefeff,.49);
  fill.position.set(3,.2,3);
  scene.add(sky,sun,rim,fill);
}
export function createRoom(scene) {
  const uniforms={time:{value:0},span:{value:10},height:{value:7},rad:{value:2.5}};
  function surface(fragment,w,h) {
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment}));
    scene.add(m);return m;
  }
  surface(wallPaint,100,40).position.set(0,1,wallZ);
  const water=surface(waterPaint,100,32);water.rotation.x=-Math.PI/2;
  water.position.set(0,-.315,2);
  const shelf=createShelf(), towel=createTowel();
  scene.add(shelf,towel);
  const podium=new T.Group();scene.add(podium);
  function stripe(points,color,roughness){
    const shape = new T.LatheGeometry(points.map(a=>new T.Vector2(...a)),128);
    const mesh=new T.Mesh(shape,new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide}));
    podium.add(mesh);
  }
  stripe([[2.21,-.398],[2.286,-.378],[2.381,-.29],[2.417,-.216],[2.427,-.162]],0x239d98,.29);
  stripe([[2.416,-.21],[2.443,-.187],[2.45,-.153],[2.441,-.117]],0x75e1cf,.29);
  stripe([[2.429,-.13],[2.46,-.102],[2.465,-.06],[2.457,-.022],[2.44,.009],[2.403,.028],[2.34,.032],[2.31,.02],[2.292,.012]],0xfffbed,.25);
  stripe([[2.3,.014],[2.281,.005],[2.25,.001],[2.21,.005]],0x9eddce,.28);
  stripe([[2.22,.004],[2.189,.011],[2.13,.012],[2.03,0],[0,0]],0xd3dfd7,.38);
  const shadowTex=softSpot();
  function shade(color,alpha,scaleX,scaleZ,y) {
    const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
      color,opacity:alpha,transparent:true,depthWrite:false,map:shadowTex
    }));
    m.rotation.x=-Math.PI/2;
    m.position.y=y;
    m.scale.set(scaleX,scaleZ,1);
    scene.add(m);return m;
  }
  const shadows=[0,1,2,3].map(()=>shade(0x55321b,.64,.667,.94,.009));
  const middle=shade(0x46765c,.31,3.49,2.6,.004);
  middle.position.x=.12;middle.position.z=-.047;
  let ratio=1;
  function resize(W,H) {
    uniforms.span.value=W;
    uniforms.height.value=H;
    ratio=Math.min(1,W*.183);
    podium.scale.set(ratio,1,ratio);
    uniforms.rad.value=2.405*ratio;
    const size=Math.min(1.09,Math.max(.55,W*.087));
    shelf.scale.setScalar(size);
    towel.scale.setScalar(size);
    const margin=Math.max(W*.355,1.46+size*1.18);
    shelf.position.set(-margin,2.10+(1-size)*.94,wallZ+.25*size);
    towel.position.set(Math.max(W*.365,1.49+size*.94),2.895+(1-size)*.81,wallZ+.25*size);
    shelf.visible=towel.visible=W>4.7;
  }
  function animate(t,feet) {
    uniforms.time.value=t;
    middle.scale.z=feet.length===4?3.34:2.6;
    shadows.forEach((s,i)=>{
      const p=feet[i];
      s.visible=!!p;
      if(!p)return;
      s.position.set(p.x,.009,p.z+.07);
      s.material.opacity=Math.max(0,.74-p.y*1.96);
    });
  }
  return {resize,animate};
}
