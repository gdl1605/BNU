import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'meshoptimizer/decoder';
import {exits,spawn} from './geometry.js';
import rules from '../../unity/Assets/Resources/rules.json' with {type:'json'};
import {environment, crate, drone, weapon} from './models.js';

const V=T.Vector3;
function dusk() {
  return new T.Mesh(new T.SphereGeometry(350,32,20),new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false,
    vertexShader:`varying vec3 v;
      void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;
      float hash(vec2 p){return fract(sin(dot(p,vec2(17.89,65.51)))*43758.5453);}
      float noise(vec2 p){
        vec2 i=floor(p),u=smoothstep(0.,1.,fract(p));
        return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
      }
      void main(){
        vec3 d=normalize(v);
        float y=max(0.,d.y);
        vec2 p=d.xz/(y+.08)*vec2(1.65,3.);
        float n=noise(p)*.55+noise(p*2.1)*.25+noise(p*4.5)*.13+noise(p*9.)*.07;
        float sun=max(0.,dot(d,normalize(vec3(.83,.29,-.55))));
        vec3 col=mix(vec3(.64,.57,.48),vec3(.026,.105,.17),smoothstep(0.,.58,y));
        col=mix(col,vec3(.09,.16,.205),smoothstep(.34,.72,n)*smoothstep(0.,.29,y));
        col+=vec3(1.,.42,.13)*(pow(sun,8.)*.8+pow(sun,85.)+pow(sun,800.)*2.)*(1.65-n);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }));
}

function paving() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#585f62'; c.fillRect(0,0,512,512);
  for (let i=0;i<4;i++) for (let j=0;j<4;j++) {
    const l=172+Math.random()*23;
    c.fillStyle='rgb('+l+','+(l+11)+','+(l+17)+')';
    c.fillRect(i*128+1,j*128+1,126,126);
  }
  const image=c.getImageData(0,0,512,512);
  for (let i=0;i<image.data.length;i+=4) {
    const grain=Math.random()*34-17;
    for (let j=0;j<3;j++) image.data[i+j]+=grain;
  }
  c.putImageData(image,0,0);
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

function plaza(scene) {
  const map=paving();
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{
    if (!o.isMesh) return;
    const m=o.material;
    o.castShadow=o.receiveShadow=true;
    if (/通铺|横道|檐下铺装|人行/.test(m.name)) {
      const pos=o.geometry.attributes.position;
      const uv=new Float32Array(pos.count*2), v=new V();
      for(let i=0;i<pos.count;i++) {
        v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
        uv[i*2]=v.x/5; uv[i*2+1]=v.z/5;
      }
      o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
      m.map=map;
      m.color.set(0x92a3aa);
      m.roughness=.66;
      o.castShadow=false;
    }
    if (/草地/.test(m.name)) m.color.set(0x4c6549);
    if (/玻璃|窗玻|窗内|幕墙|窗后/.test(m.name)) {
      m.color.set(0x233f4a);
      if (/ [13]$/.test(m.name)) m.emissive.set(0xfc9951).multiplyScalar(.72);
    }
  });
  return scene;
}

function glow(color,opacity) {
  return new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,
    blending:T.AdditiveBlending,side:T.DoubleSide});
}
function pool(group,make) {
  const list=[];
  return (items,update)=>{
    items.forEach((item,i)=>{
      if (!list[i]) {list[i]=make(); group.add(list[i]);}
      const obj=list[i];
      obj.visible=true;
      update(obj,item);
    });
    for(let i=items.length;i<list.length;i++) list[i].visible=false;
  };
}

export async function createScene(canvas,url) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
  renderer.autoClear=false;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const world=new T.Scene(), camera=new T.PerspectiveCamera(68,1,.085,440);
  const hands=new T.Scene(), eye=new T.PerspectiveCamera(57,1,.015,3);
  world.fog=new T.FogExp2(0x8c9fa4,.0058);
  const sky=dusk();
  const sun=new T.DirectionalLight(0xffcb8b,3.3);
  sun.position.set(101,56,-97);
  sun.target.position.set(0,0,-25);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-98,right:98,top:76,bottom:-76,near:1,far:260});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.045;
  sun.shadow.bias=-.00027;
  const base=new T.Mesh(new T.PlaneGeometry(520,520),new T.MeshStandardMaterial({color:0x384748}));
  base.rotation.x=-Math.PI/2; base.position.y=-.18;
  base.receiveShadow=true;
  world.add(sky,sun,sun.target,new T.HemisphereLight(0xaccfe8,0x789093,1.67),base,environment());
  const fill=new T.DirectionalLight(0xffce92,3.7);
  fill.position.set(-1,2,1);
  hands.add(fill,new T.HemisphereLight(0xcde5ff,0x4d5762,1.85));
  const guns=new Map();
  const flash=new T.Mesh(new T.IcosahedronGeometry(.1,0),glow(0xffab48,.85));
  hands.add(flash);
  const muzzle=new T.PointLight(0xff9645,0,1.6);
  hands.add(muzzle);
  const column=new T.CylinderGeometry(.8,.8,1,18,1,true);
  for (const e of exits) {
    const pillar=new T.Mesh(column,glow(0x32ffbe,.1));
    pillar.scale.set(rules.exitRadius/.8,4,rules.exitRadius/.8);
    pillar.position.copy(e.position); pillar.position.y=2;
    const beam=new T.Mesh(column,glow(0x68ffc9,.26));
    beam.position.copy(e.position); beam.position.y=12; beam.scale.set(.3,24,.3);
    world.add(pillar,beam);
  }
  const dynamic=new T.Group();
  const chests=pool(dynamic,()=>{
    const pair=new T.Group();
    pair.add(crate(false),crate(true),new T.Mesh(column,glow(0xffaf43,.29)),crate(false,true));
    return pair;
  });
  const prop=new T.BoxGeometry(.92,.04,.1);
  const disc=new T.CylinderGeometry(.455,.455,.016,20);
  const rotor=new T.MeshBasicMaterial({color:0x9aabb1,opacity:.25,transparent:true});
  const bots=pool(dynamic,()=>{
    const obj=new T.Group(), blades=new T.Group();
    for (const x of [-1,1]) for(const z of [-1,1]) {
      const blade=new T.Mesh(prop,new T.MeshBasicMaterial({color:0x1c2529}));
      const wheel=new T.Mesh(disc,rotor);
      wheel.position.set(x*1.02,.34,z*.72);blade.position.copy(wheel.position);
      blades.add(wheel,blade);
    }
    const lamp=new T.Mesh(new T.SphereGeometry(.2,10,6),glow(0xff4811,.96));
    const lightCone=new T.Mesh(new T.ConeGeometry(1.32,3.6,16,1,true),glow(0xff914a,.105));
    lightCone.position.set(0,-1.75,.6);
    lightCone.rotation.x=Math.PI;
    obj.add(drone(false),drone(true),blades,lamp,lightCone);
    return obj;
  });
  const bolt=new T.SphereGeometry(.145,10,6);
  const shots=pool(dynamic,()=>{
    const ball=new T.Mesh(bolt,new T.MeshBasicMaterial({color:0xffda7a}));
    ball.add(new T.Mesh(new T.SphereGeometry(.32,10,6),glow(0xff451e,.67)));
    return ball;
  });
  const sparks=[];
  const chip=new T.BoxGeometry(.063,.063,.21);
  const ember=new T.MeshBasicMaterial({color:0xffb544});
  const particles=pool(dynamic,()=>new T.Mesh(chip,ember));
  const trail=new T.Mesh(new T.BoxGeometry(.016,.016,1),glow(0xffcc77,1));
  dynamic.add(trail);
  world.add(dynamic);
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const model=await loader.loadAsync(url);
  world.add(plaza(model.scene));
  // Cache the shadows of the fixed campus once, independent of the moving drones.
  dynamic.visible=false;
  renderer.shadowMap.needsUpdate=true;
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2350000/(innerWidth*innerHeight))));
    renderer.setSize(innerWidth,innerHeight,false);
    camera.aspect=eye.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();eye.updateProjectionMatrix();
  }
  resize();
  camera.position.copy(spawn.position);
  renderer.render(world,camera);
  dynamic.visible=true;
  window.addEventListener('resize',resize);
  let aim=0, end=null;
  function event(type,item) {
    if (type==='fire') end=new V().copy(item);
    if (type==='kill'||type==='hit') {
      for(let i=0;i<(type==='kill'?29:5);i++) sparks.push({
        p:new V().copy(item.position),v:new V(Math.random()-.5,Math.random()-.16,Math.random()-.5).multiplyScalar(9),
        life:Math.random()*.48+.12
      });
    }
  }
  function render(m,dt) {
    aim=T.MathUtils.damp(aim,Number(m.aiming),17,dt);
    camera.position.copy(m.position);
    camera.position.y+=m.walking?.032*Math.sin(m.steps*2):0;
    camera.rotation.set(m.pitch+.009*m.recoil,-m.yaw,0,'YXZ');
    camera.zoom=(1+aim*(m.gun.zoom-1))*Math.min(1,camera.aspect*1.4);
    camera.updateProjectionMatrix();
    sky.position.copy(camera.position);
    bots(m.enemies,(obj,bot)=>{
      obj.visible=bot.hp>0;
      if(!obj.visible) return;
      obj.position.copy(bot.position);
      obj.rotation.set(Math.sin(3*m.time+bot.phase)*.065,
        Math.atan2(m.position.x-obj.position.x,m.position.z-obj.position.z),.08*Math.cos(m.time*3+bot.phase),'YXZ');
      const [small,big,blades,lamp,cone]=obj.children;
      small.visible=!bot.heavy;big.visible=!!bot.heavy;
      const size=bot.heavy?1.28:1;
      blades.scale.setScalar(size);
      for (let i=1;i<8;i+=2) blades.children[i].rotation.y=m.time*49*(i%4===1?1:-1);
      lamp.position.set(0,-.14*size,.69*size);
      lamp.scale.setScalar(bot.flash?2.2:bot.alert && bot.timer<.65?1.9:.8);
      cone.visible=bot.alert;
    });
    chests(m.chests,(obj,c)=>{
      obj.position.copy(c.position);
      const [small,big,beam,spent]=obj.children;
      big.visible=!!c.gold && !c.open;small.visible=!c.gold && !c.open;
      spent.visible=!!c.open;
      obj.scale.setScalar(c.drop?.58:1);
      beam.visible=!c.open;
      beam.position.y=2.22;
      beam.scale.set(.084,2.44,.084);
      beam.material.color.set(c.gold?0xffdb55:0xff7922);
    });
    shots(m.shots,(obj,b)=>obj.position.copy(b.position));
    for (let i=sparks.length-1;i>=0;i--) {
      const a=sparks[i];
      a.life-=dt;a.v.y-=12*dt;a.p.addScaledVector(a.v,dt);
      if (a.life<=0) sparks.splice(i,1);
    }
    particles(sparks,(obj,a)=>{obj.position.copy(a.p);obj.lookAt(a.p.clone().add(a.v));});
    trail.visible=m.recoil>.63 && !!end;
    if (trail.visible) {
      const start=camera.localToWorld(new V(.22*(1-aim),-.22,-1));
      trail.position.lerpVectors(start,end,.5);
      trail.scale.z=start.distanceTo(end);trail.lookAt(end);
    }
    const key=m.gun.id+'/'+m.role.id;
    if (!guns.has(key)) {
      const model=weapon(m.gun,m.role);
      guns.set(key,model);
      hands.add(model);
    }
    const gun=guns.get(key);
    for (const model of guns.values()) model.visible=model===gun;
    const sway=m.walking?Math.sin(m.steps):Math.sin(m.time)*.2;
    const reload=Math.sin(m.reload/m.gun.reload*Math.PI);
    gun.position.set((.29+.012*sway)*(1-aim),-.307-.23*reload+.115*aim+.009*sway,-.27+.056*m.recoil);
    gun.rotation.set(-.04+.04*aim+.07*m.recoil+.42*reload,.108*(1-aim),-.07*(1-aim)+.82*reload);
    flash.visible=m.recoil>.54;
    flash.position.copy(gun.localToWorld(new V(0,.015,-gun.userData.length-.17)));
    flash.scale.set(m.recoil,m.recoil,2.1*m.recoil);
    muzzle.position.copy(flash.position);muzzle.intensity=m.recoil*.66;
    renderer.clear();
    renderer.render(world,camera);
    renderer.clearDepth();
    renderer.render(hands,eye);
  }
  return {render,event,camera,reset(){aim=0;end=null;sparks.length=0;}};
}
