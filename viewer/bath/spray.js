import * as T from 'three';
import { createShower } from './shower.js';

const V=T.Vector3;
export function sprayTool(scene,camera) {
  const {group,outlet,hoseSocket}=createShower();
  const rig=new T.Group();
  camera.add(rig);rig.add(group);
  const mat=new T.MeshStandardMaterial({color:0x86babc,roughness:.33});
  const hose=new T.Mesh(new T.CylinderGeometry(.099,.099,3,20),mat);
  hose.position.copy(hoseSocket.position);
  hose.position.y-=1.475;
  hose.position.z+=.017;
  group.add(hose);
  const count=23, segments=14;
  const positions=new Float32Array(count*segments*6),uvs=[],indices=[];
  for(let n=0;n<count;n++) {
    for(let j=0;j<segments;j++){
      const k=2*(n*segments+j);
      uvs.push(-1,j/(segments-1)+n*2,1,j/(segments-1)+n*2);
      if(j>0)indices.push(k-2,k-1,k,k,k-1,k+1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  g.setIndex(indices);
  const stream=new T.Mesh(g,new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{time:{value:0}},
    vertexShader:`varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform float time; varying vec2 coord;
      void main(){
        float lane=floor(coord.y*.5);
        float along=coord.y-lane*2.;
        float glint=sin(34.*along-time*29.+lane*17.);
        float white=smoothstep(.2,.88,glint)*.28+.5*(1.-abs(coord.x));
        vec3 c=mix(vec3(.33,.88,1.),vec3(1.),white);
        float alpha=(.36+.19*glint+.31*white)*(1.-smoothstep(.65,1.,abs(coord.x)));
        gl_FragColor=vec4(c,alpha*(1.-smoothstep(.93,1.,along)));
      }`
  }));
  stream.material.forceSinglePass=true;
  stream.frustumCulled=false;
  scene.add(stream);
  const origin=new V(),end=new V(),cross=new V(),normal=new V(),base=new V(),dir=new V();
  const a=new V(), b=new V(), target=new V();
  let on=false;
  function update(t,dt,width,height,aim,active,hidden) {
    rig.visible=!hidden;
    const aspect=width/height, small=aspect<.84;
    const size=Math.min(height*.196,width*.226);
    const x=width*.5-Math.min(width*(small?.104:.163),height*.322);
    const y=-height*(small?.293:.198);
    const dx=aim.x*width*.5-x,dy=aim.y*height*.5-y;
    let angle=T.MathUtils.clamp(Math.atan2(-dx,dy),.23,1.27);
    if(!active)angle=.73+aim.x*.035-.06*aim.y;
    rig.position.set(x,y+Math.sin(t*2.55)*size*.015,-9);
    rig.scale.setScalar(size);
    group.rotation.set(-.63,0,T.MathUtils.damp(group.rotation.z||angle,angle,13,dt),'ZXY');
    stream.visible=active&&!hidden;
    if(!stream.visible) {on=false;return;}
    camera.updateMatrixWorld(true);
    outlet.getWorldPosition(origin);
    camera.getWorldDirection(normal);
    end.set(aim.x,aim.y,0).unproject(camera);
    end.sub(camera.position);
    end.addScaledVector(normal,aim.depth-end.dot(normal)).add(camera.position);
    if(!on)target.copy(end);
    target.lerp(end,1-Math.exp(-52*dt));on=true;
    cross.subVectors(target,origin).cross(normal).normalize();
    stream.material.uniforms.time.value=t;
    for(let n=0;n<count;n++){
      const theta=n*2.4;
      const r=Math.sqrt(n/count);
      const ux=r*Math.cos(theta),uz=r*Math.sin(theta);
      base.set(.293*ux,.13,.293*uz);
      group.localToWorld(base);
      a.copy(target);
      a.x+=.179*ux+.023*Math.sin(t*19+theta);
      a.y+=.18*uz+.031*Math.sin(t*21-n);
      a.addScaledVector(normal,.083);
      dir.subVectors(a,base);
      for(let j=0;j<segments;j++){
        const f=j/(segments-1),k=(n*segments+j)*6;
        b.copy(base).addScaledVector(dir,f);
        b.y+=f*(1-f)*.57;
        const w=.0117*(1+.26*Math.sin(t*23+n+j))*(1+.46*f);
        b.addScaledVector(cross,w).toArray(positions,k);
        b.addScaledVector(cross,-2*w).toArray(positions,k+3);
      }
    }
    g.attributes.position.needsUpdate=true;
  }
  return {update};
}
