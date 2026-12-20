import {T,PI,cap,mix,ease,v,group,put,mesh,point,toolset} from './zero-kit.js';
import {quarters} from './zero-quarters.js';
import {study} from './zero-table.js';
import {entry,passage} from './zero-entry.js';
import {callers} from './zero-callers.js';

// Local metres. The room faces down -Z from the second-night door frame.
// From inside the room a visitor on the left therefore has positive X.
const gate=v(0,1.574,-.317);
const shortest=r=>Math.atan2(Math.sin(r),Math.cos(r));
// Compact screens reserve two lines above the controls for the speaking actor.
const compact=()=>ease(754,554,globalThis.innerHeight??900);
const VIEW={
 bed:[[-.185,1.36,-.719],[.189,1.241,-3.49],61],
 desk:[[1.151,1.337,-1.735],[1.31,.902,-2.493],53],
 door:[[.118,1.541,-2.121],[-.079,1.397,.01],61],
 peephole:[[0,1.574,-.284],[0,1.574,.03],43]
};
function viewAt(key,aspect){
 const [eye,target,field]=VIEW[key]||VIEW.bed;
 const portrait=ease(1.371,.501,aspect);
 const from=v(...eye),to=v(...target);
 let fov=field;
 if(key==='bed'){
  from.z+=portrait*.587;from.x-=.048*portrait;to.x+=.178*portrait;fov+=portrait*36
 }else if(key==='desk'){
  from.z+=portrait*.317;from.y+=portrait*.156;from.x+=portrait*.021;
  to.x-=.047*portrait;to.y+=portrait*.029;fov+=portrait*31;
  const low=ease(510,316,globalThis.innerHeight??900)*ease(1.15,1.55,aspect);
  to.y-=compact()*(.087+.253*portrait+.128*low)
 }else if(key==='door'){
  from.z-=portrait*.415;from.x-=.081*portrait;to.x-=.096*portrait;fov+=portrait*33
 }
 const d=to.sub(from);
 return {from,yaw:Math.atan2(-d.x,-d.z),pitch:Math.atan2(d.y,Math.hypot(d.x,d.z)),fov}
}
function setupLens(scene,camera){
 const feed=new T.WebGLRenderTarget(832,832,{depthBuffer:true,stencilBuffer:false});
 feed.texture.colorSpace=T.SRGBColorSpace;
 const head=new T.PerspectiveCamera(84,1,.037,21);
 const u={feed:{value:feed.texture},amount:{value:0},aspect:{value:1},film:{value:0},clock:{value:0},calm:{value:0},center:{value:new T.Vector2()}};
 const projected=v();
 const m=new T.ShaderMaterial({
  uniforms:u,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy*2.,0.,1.);}`,
  fragmentShader:`
   uniform sampler2D feed;
   uniform vec2 center;
   uniform float aspect,amount,clock,film,calm;
   varying vec2 coord;
   float grit(vec2 xy){
    vec3 h=fract(xy.xyx*vec3(.1031,.103,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
   }
   void main(){
    vec2 p=(coord*2.-1.-center)*vec2(max(aspect,1.),max(1.,1./aspect));
    vec2 slope=p/mix(.041,1.,amount);
    float r=length(slope);
    float wide=mix(1.,1.182,film*clamp((aspect-1.)*2.,0.,1.));
    vec2 screen=slope/vec2(wide,.79);
    float boxDist=max(abs(screen.x),abs(screen.y));
    float shape=mix(r,boxDist,film);
    float mask=1.-smoothstep(.884,.903,shape);
    vec2 view=slope*(.82+.18*min(1.,r*r));
    view=mix(view,vec2(screen.x,.79*screen.y)*.94,film);
    vec2 uv=.5+view*.5;
    float stop=1.-.54*smoothstep(.49,.959,shape);
    vec3 color=texture2D(feed,uv).rgb;
    if(calm<.5&&film<.5){
     float edge=pow(min(1.,r),4.);
     color.r=mix(color.r,texture2D(feed,uv+.0019*p).r,edge);
     color.b=mix(color.b,texture2D(feed,uv-.0016*p).b,edge);
    }
    float mono=dot(color,vec3(.271,.64,.089));
    float scans=sin(gl_FragCoord.y*2.09);
    float grain=grit(gl_FragCoord.xy+floor(clock*6.)*(1.-calm));
    float recordingLight=smoothstep(.31,.68,color.r-max(color.g,color.b)*1.72);
    color=mix(color,mix(color,vec3(.648,1.,.908)*mono,.72)*(.97+.048*scans),film*(1.-recordingLight));
    color=color*stop+vec3(.018,.024,.026)*(grain*.41+.14)*film;
    vec3 room=vec3(.00162,.0021,.0018)+.0008*grain;
    float angle=dot(normalize(slope+vec2(.00001)),normalize(vec2(-.671,.411)));
    float rim=.522+.478*angle;
    float roll=.032+.063*rim+.014*grain;
    room+=vec3(.441,.392,.298)*roll*(1.-smoothstep(.911,.962,shape));
    room+=vec3(.53,.481,.352)*(.208*rim+.052)*exp(-abs(shape-.912)*775.);
    room+=vec3(.215,.189,.144)*(.088*rim+.041)*exp(-abs(shape-.958)*488.);
    float band=(.21+.78*rim)*exp(-abs(shape-.854)*118.);
    color+=vec3(.052,.084,.085)*band;
    float flash=smoothstep(.669,.962,angle)*exp(-abs(r-.826)*39.);
    color+=vec3(.074,.102,.108)*flash*(1.-film);
    color=mix(room,color,mask);
    float circle=1.-smoothstep(.975,1.038,shape);
    float shadow=smoothstep(.135,.93,amount);
    gl_FragColor=vec4(color,mix(shadow,1.,circle)*smoothstep(0.,.074,amount));
    #include <colorspace_fragment>
   }`
 });
 const glass=mesh(scene,new T.PlaneGeometry(1,1),m);
 glass.renderOrder=1234;glass.visible=false;glass.frustumCulled=false;
 let side=0,check=0,was=null,previous=0;
 const focus=v(),drop=v();
 function render(renderer,room,hall,state,t,dt,amount,film,aspect,steady){
  glass.visible=false;
  u.amount.value=amount;
  if(amount<.001){previous=0;return}
  // Keep the image on the physical glass until the view fills the frame.
  projected.set(0,1.573,-.147).project(camera);
  const w=1-ease(.013,.81,amount);
  u.center.value.set(Math.max(-.82,Math.min(.82,projected.x))*w,Math.max(-.82,Math.min(.82,projected.y))*w);
  const target=state.side||0;
  const fresh=was!==state||previous<.01;
  side=fresh?target:mix(side,target,1-Math.exp(-8.65*dt));
  check=fresh?Math.abs(target):mix(check,Math.abs(target),1-Math.exp(-7.83*dt));
  previous=amount;was=state;
  const erase=ease(.318,.979,state.erase||0);
  const empty=film*ease(.22,.948,side*(state.trueSide||1));
  const clear=compact()*(1-film);
  focus.set(-.338*side-.109*empty*side,1.411+.021*check+.084*film-clear*(.017+.064*check),.709);
  focus.lerp(drop.set(-.338*(state.trueSide||1),.082,.712),erase);
  head.position.copy(gate);head.position.z+=erase*.345-film*.109;
  head.lookAt(focus);
  if(erase<1){
   head.rotateY((state.yaw||0)*(1-erase));
   head.rotateX((state.pitch||0)*(1-erase))
  }
  head.aspect=1;
  head.fov=mix(mix(85,55+8.5*clear,check)-empty*14,22.8,erase);
  head.updateProjectionMatrix();head.updateMatrixWorld(true);
  const size=aspect<.65?656:960;
  if(feed.width!==size)feed.setSize(size,size);
  const wasRoom=room.visible,wasHall=hall.visible,target0=renderer.getRenderTarget();
  try{
   room.visible=false;hall.visible=true;
   renderer.setRenderTarget(feed);renderer.render(scene,head)
  }finally{
   renderer.setRenderTarget(target0);room.visible=wasRoom;hall.visible=wasHall
  }
  u.aspect.value=aspect;u.film.value=film;u.clock.value=t;u.calm.value=steady?1:0;
  glass.visible=true
 }
 return {render,glass,head,feed}
}
// Only the room owns these shadow maps. The moonlight is screened by the
// slats, and the lamp projects the case onto the desk. Both maps are static.
function lighting(scene,room){
 const moon=put(room,new T.DirectionalLight(0x8fcde4,1.41),-.594,3.064,-5.866);
 room.add(moon.target);moon.target.position.set(.017,.792,-1.839);
 const ortho=moon.shadow.camera;
 Object.assign(ortho,{left:-3,right:3,top:2.41,bottom:-2.41,near:.08,far:10});
 ortho.updateProjectionMatrix();
 room.traverse(o=>{
  if(o.isMesh&&!o.material?.transparent){
   o.castShadow=!!o.material?.isMeshPhongMaterial;
   o.receiveShadow=o.castShadow
  }
  if(o.isSpotLight||o===moon){
   o.castShadow=true;
   const s=o.shadow;
   const size=o===moon?1024:768;s.mapSize.set(size,size);
   s.camera.near=.039;s.camera.updateProjectionMatrix();
   s.normalBias=o===moon?.009:.002;
   s.bias=-.00031;s.radius=2.1;
   s.autoUpdate=false;s.needsUpdate=true
  }
 });
 let prior=false;
 scene.onBeforeRender=r=>{
  prior=r.shadowMap.enabled;
  if(room.visible)r.shadowMap.enabled=true
 };
 scene.onAfterRender=r=>{r.shadowMap.enabled=prior}
}
export function* zeroStages({renderer,camera}){
 const scene=new T.Scene(),room=group(scene),hall=group(scene);
 const haze=new T.Color(0x071217);
 scene.name='412 / before the first take';scene.background=haze;
 scene.fog=new T.FogExp2(haze,.041);
 const a=toolset();yield;
 const ambient=put(scene,new T.HemisphereLight(0x9cb8c1,0x564333,.537));
 const lamps=quarters(room,a);yield;
 const table=study(room,a);yield;
 const door=entry(room,a);yield;
 const corridor=passage(hall,a);yield;
 const cast=callers(hall,a);yield;
 const lens=setupLens(scene,camera);
 lighting(scene,room);
 const current={pos:v(),yaw:0,pitch:0,fov:64};
 let prior=null,spot='',aspect=-1,source=null,dest=null,age=0,delay=.6;
 let warm=1,zoom=0,record=0;
 function update(g,t,dt){
  const first=prior!==g||!source;
  const step=first?0:Math.min(.125,Math.max(0,dt||0));
  const time=g.elapsed??t;
  const still=!!(g.steady||g.low);
  const open=cap(g.open||0),atLens=(g.spot==='peephole'||g.film)&&!open;
  const key=open>0?'door':atLens?'peephole':g.spot||'bed';
  const rotated=Math.abs(aspect-camera.aspect)>.019;
  const yaw=g.yaw||0,pitch=g.pitch||0;
  if(first||key!==spot||rotated){
   const prev=spot,pausedResize=rotated&&!step&&key===spot&&age>=delay;spot=key;aspect=camera.aspect;
   dest=viewAt(spot,aspect);
   if(first){
    current.pos.copy(dest.from);current.yaw=dest.yaw+yaw;current.pitch=dest.pitch+pitch;
    current.fov=dest.fov;zoom=Number(atLens)
   }
   // Keep the horizon level through a half turn. Carry the last rendered
   // heading and iris through interruptions, including a device rotation.
   if(rotated)current.fov=dest.fov;
   source={from:current.pos.clone(),yaw:current.yaw,pitch:current.pitch,
    fov:current.fov,zoom,offset:yaw,incline:pitch,arc:shortest(dest.yaw+yaw-current.yaw)};
   delay=rotated&&prev===spot?.392:Math.max(key==='peephole'?.564:prev==='peephole'?.608:.651,
      .346+Math.abs(source.arc)*.247);
   age=first||pausedResize?delay:0
  }
  age+=step;
  const pct=cap(age/delay),turn=ease(0,1,pct);
  current.pos.lerpVectors(source.from,dest.from,turn);
  current.yaw=source.yaw+source.arc*turn+(yaw-source.offset);
  current.pitch=mix(source.pitch,dest.pitch+source.incline,turn)+(pitch-source.incline);
  current.fov=mix(source.fov,dest.fov,turn);
  if(open>0){
   const retreat=ease(.009,.301,open);
   current.pos.lerpVectors(source.from,dest.from,retreat);
   current.yaw=source.yaw+shortest(dest.yaw-source.yaw)*retreat;
   current.pitch=mix(source.pitch,dest.pitch,retreat);
   const picked=ease(.45,1,open);
   current.pos.x+=.13*picked;current.pos.z+=.265*picked;
   const close=7+14*ease(1.12,.57,aspect);
   current.fov=mix(47,dest.fov-close*picked,retreat)
   if(g.ending===2){
    // After the empty frame resolves, keep the abandoned DV in view when
    // the actual door opens. Use the same floor mark as the missing take.
    const reveal=ease(.413,.968,open),dx=-.338*(g.trueSide||1)-current.pos.x;
    current.pos.z+=.544*reveal;
    const dz=.712-current.pos.z;
    current.yaw+=shortest(Math.atan2(-dx,-dz)-current.yaw)*reveal;
    current.pitch=mix(current.pitch,Math.atan2(.124-current.pos.y,Math.hypot(dx,dz)),reveal);
    current.fov=mix(current.fov,aspect<.74?46:29,reveal)
   }
  }
  camera.position.copy(current.pos);
  const beats=still?0:g.beat||0;
  const tilt=still?0:Math.sin(time*1.436)*.00186;
  camera.rotation.set(current.pitch+tilt+beats*.0026,current.yaw,0,'YXZ');
  if(Math.abs(camera.fov-current.fov)>.001){camera.fov=current.fov;camera.updateProjectionMatrix()}
  camera.updateMatrixWorld(true);
  warm=first?Number(!!g.lamp):mix(warm,Number(!!g.lamp),1-Math.exp(-17.56*step));
  record=first?Number(!!g.film):mix(record,Number(!!g.film),1-Math.exp(-12*step));
  zoom=open>0?source.zoom*(1-ease(0,.197,open)):atLens?
   mix(source.zoom,1,ease(source.zoom>.01?0:.39,.963,pct)):source.zoom*(1-ease(0,.67,pct));
  room.visible=zoom<.999;hall.visible=open>.061||zoom>.003;
  table(warm,g);door(g,time,warm);lamps.stir(cap(g.stir||0)*(g.low?.72:1));
  lamps.bulb.intensity=.246+.176*warm;
  ambient.intensity=.46+.124*warm;
  corridor.face.intensity=.67+.243*warm;
  if(hall.visible||zoom>=.001)cast(g,time,step,record);
  lens.render(renderer,room,hall,g,time,step,zoom,record,aspect,still);
  if(zoom>=.999)hall.visible=false;
  prior=g
 }
 // The room, optical feed and open door have different point lights and
 // shadow receivers. Compile their real material combinations separately,
 // never drawing a second view or ticking the game during preparation.
 let passIndex=1,waiting=false;
 async function prime(index){
  if(!renderer.compileAsync)return;
  const indoor=index===0||index===2,visitors=index===1||index===2;
  const target=renderer.getRenderTarget(),shade=renderer.shadowMap.enabled;
  const oldRoom=room.visible,oldHall=hall.visible;
  try{
   room.visible=indoor;hall.visible=visitors;
   renderer.shadowMap.enabled=indoor;
   if(index===1)renderer.setRenderTarget(lens.feed);
   // The original lights live in scene. Supply only drawables here so
   // Three does not count the same room lamps twice.
   const layer=new T.Group();
   function add(o){
    if(o.isMesh||o.isSprite||o.isPoints||o.isLine)layer.add(o.clone(false))
   }
   if(indoor)room.traverse(add);
   if(visitors)hall.traverse(add);
   if(index!==1)add(lens.glass);
   return renderer.compileAsync(layer,index===1?lens.head:camera,scene)
  }finally{
   renderer.setRenderTarget(target);
   room.visible=oldRoom;hall.visible=oldHall;renderer.shadowMap.enabled=shade
  }
 }
 function primePassage(onError){
  if(passIndex>=4||waiting)return;
  waiting=true;
  const run=()=>prime(passIndex++).catch(onError).finally(()=>{waiting=false});
  if(window.requestIdleCallback)requestIdleCallback(run,{timeout:230});
  else requestAnimationFrame(run)
 }
 function pass(){}
 return {scene,update,pass,prime,primePassage}
}

// Synchronous fallback for standalone previews.
export function makeZeroRoom(options){
 const build=zeroStages(options);let part;
 do part=build.next();while(!part.done);
 return part.value
}
