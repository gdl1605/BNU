import * as T from 'three';

// Place mud in the rest pose, then carry it with the animated vertices.
// Each drop has a centre and three radii. A few deliberate runs hang below it.
const drops = [
  [-.29,4.17,.21,.203,.137,.26],[-.142,4.215,.285,.176,.128,.17],
  [-.07,4.125,.457,.042,.036,.05],[.108,4.117,.46,.029,.03,.044],
  [-.45,3.798,.327,.069,.078,.13],[-.381,3.708,.49,.043,.038,.066],
  [.365,3.67,.493,.121,.092,.17],[.287,3.594,.59,.066,.055,.075],
  [-.535,3.06,.35,.337,.326,.424],[-.29,3.117,.532,.214,.162,.18],
  [-.223,2.945,.664,.075,.207,.217],[-.705,2.76,.344,.226,.25,.285],
  [-.113,3.305,.511,.057,.04,.09],[.011,3.182,.55,.037,.04,.07],
  [-.451,2.729,.7,.057,.056,.07],[-.394,2.61,.79,.041,.049,.06],
  [-.614,2.564,.66,.052,.053,.08],[.309,3.284,.45,.054,.048,.09],
  [-1.07,2.48,.16,.192,.17,.187],[-1.139,2.26,.25,.147,.15,.142],
  [-1.155,1.881,.266,.127,.145,.165],
  [.91,2.702,.126,.317,.211,.248],[.994,2.521,.201,.113,.175,.12],
  [.743,2.54,.489,.056,.047,.065],[1.13,2.26,.29,.063,.066,.12],
  [1.157,1.927,.30,.16,.192,.172],
  [.444,2.33,.905,.33,.245,.28],[.621,2.48,.697,.191,.193,.278],
  [.39,2.092,.986,.065,.213,.148],[.21,2.195,1.02,.103,.113,.11],
  [.054,2.467,.97,.061,.058,.091],[.148,2.603,.903,.039,.04,.074],
  [.515,1.901,.92,.052,.055,.094],[.618,2.01,.84,.035,.036,.06],
  [-.62,1.74,.791,.311,.253,.26],[-.379,1.698,.947,.218,.136,.196],
  [-.655,1.974,.81,.133,.109,.122],[-.321,1.95,1.017,.046,.051,.084],
  [-.218,1.898,1.04,.035,.037,.093],[-.096,1.682,1.02,.062,.061,.07],
  [.775,1.51,.51,.173,.18,.244],[.52,1.25,.618,.106,.091,.168],
  [-.567,.925,.202,.227,.196,.234],[-.572,.691,.108,.103,.116,.136],
  [.652,.528,.015,.134,.15,.11],[.604,.28,-.011,.074,.066,.109],
  [.55,.17,.25,.179,.091,.161],[-.696,.176,.137,.204,.129,.149],
  [.057,3.897,-.383,.322,.304,.243],[.067,3.545,-.584,.091,.213,.165],
  [.389,3.696,-.274,.142,.145,.163],[-.19,3.523,-.591,.062,.05,.087],
  [-.397,2.877,-.719,.368,.351,.272],[-.195,2.577,-.88,.172,.194,.211],
  [-.48,2.349,-.795,.073,.182,.113],[-.055,2.977,-.827,.132,.12,.154],
  [.667,2.785,-.478,.333,.319,.359],[.461,2.631,-.738,.213,.303,.219],
  [.205,2.501,-.896,.079,.094,.099],[.753,2.382,-.513,.084,.101,.102],
  [-1.03,2.146,-.141,.229,.287,.144],[1.081,2.086,-.082,.221,.33,.116],
  [.763,1.906,-.461,.266,.259,.328],[.511,1.742,-.603,.21,.162,.163],
  [.207,1.849,-.896,.068,.051,.088],[-.137,1.711,-.828,.38,.289,.252],
  [-.275,1.496,-.731,.103,.32,.181],[-.377,1.922,-.824,.262,.218,.181],
  [-.207,2.204,-.918,.049,.056,.082],[-.514,2.241,-.776,.072,.071,.092],
  [-.787,1.758,-.387,.252,.273,.331],[-.559,.588,-.373,.185,.169,.148],
  [.529,1.087,-.359,.221,.245,.251],[.687,.734,-.34,.086,.12,.081],
  [.664,.229,-.274,.149,.18,.155],[-.62,.168,-.28,.12,.105,.122]
];
function noise(x,y,z) {
  return (Math.sin(x*13+y*6)*Math.sin(y*17+z*8)+.5*Math.sin(x*31+z*16)*Math.cos(y*27-x*9)
    +.23*Math.cos(x*55+z*32)*Math.sin(y*58+z*35));
}
// Bake only the small boxes around each splat. The trilinear texture keeps
// the edges round even where a drop is smaller than a triangle on the belly.
const extent=new T.Vector3(5,4.5,5.5), origin=new T.Vector3(-2.5,0,-2.75);
function dirtField(drops) {
  const rate=36, nx=180, ny=162, nz=198;
  const data=new Uint8Array(nx*ny*nz);
  for(const [cx,cy,cz,rx,ry,rz] of drops) {
    const x0=Math.max(0,Math.floor((cx-origin.x-1.35*rx)*rate));
    const x1=Math.min(nx,Math.ceil((cx-origin.x+1.35*rx)*rate));
    const y0=Math.max(0,Math.floor((cy-1.35*ry)*rate));
    const y1=Math.min(ny,Math.ceil((cy+1.35*ry)*rate));
    const z0=Math.max(0,Math.floor((cz-origin.z-1.35*rz)*rate));
    const z1=Math.min(nz,Math.ceil((cz-origin.z+1.35*rz)*rate));
    for(let k=z0;k<z1;k++) for(let j=y0;j<y1;j++) {
      const z=(k+.5)/rate+origin.z, y=(j+.5)/rate;
      const cap=1-((z-cz)/rz)**2-((y-cy)/ry)**2;
      if(cap<-.75)continue;
      for(let i=x0;i<x1;i++) {
        const x=(i+.5)/rate+origin.x;
        const blob=cap-((x-cx)/rx)**2;
        if(blob<-.75)continue;
        const n=i+nx*(j+ny*k);
        data[n]=Math.max(data[n],Math.round(255*thickness(blob,noise(x,y,z),noise(y*1.4,-x*.82,z*.91))));
      }
    }
  }
  const map=new T.Data3DTexture(data,nx,ny,nz);
  map.format=T.RedFormat;
  map.magFilter=map.minFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}
function thickness(blob,a,b) {
  return T.MathUtils.clamp(.285+blob*.72+a*.098+b*.075,0,1);
}
function areaWeights(geometry) {
  const p=geometry.attributes.position, id=geometry.index.array;
  const areas=new Float32Array(p.count);
  const a=new T.Vector3(), b=a.clone(), c=a.clone();
  for(let k=0;k<id.length;k+=3) {
    a.fromBufferAttribute(p,id[k]);b.fromBufferAttribute(p,id[k+1]);c.fromBufferAttribute(p,id[k+2]);
    const area=b.sub(a).cross(c.sub(a)).length()/6;
    for(let j=0;j<3;j++) areas[id[k+j]]+=area;
  }
  return areas;
}
function mudShader(shader,map,uncoated) {
  shader.uniforms.uncoated=uncoated;
  shader.uniforms.dirt={value:map};
  shader.uniforms.origin={value:origin};
  shader.uniforms.extent={value:extent};
  shader.vertexShader='uniform bool uncoated; attribute vec4 mud; attribute vec3 bathUV; varying vec4 vMud; varying vec3 vBath;\n'+shader.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvMud=uncoated?vec4(0.):mud;vBath=bathUV;');
  shader.fragmentShader='varying vec4 vMud; varying vec3 vBath; uniform highp sampler3D dirt; uniform vec3 origin, extent;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      float remaining=max(0.,vMud.x-vMud.z)/max(.001,vMud.x);
      float height=texture(dirt,(vBath-origin)/extent).r*remaining;
      float mask=smoothstep(.014,.235,height);
      float smudge=smoothstep(.0,.56,height);
      float pigment=clamp(.36+vMud.y*.142+.08*smudge,.0,1.);
      vec3 chocolate=mix(vec3(.091,.028,.013),vec3(.335,.133,.043),pigment);
      diffuseColor.rgb=mix(diffuseColor.rgb,chocolate,mask);
      float foam=smoothstep(.04,.72,vMud.w*(1.+.18*vMud.y));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.89,.986,1.),foam);
      mask=max(foam,mask);
    `)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=mix(mix(roughnessFactor,.46+.035*vMud.y,mask),.27,foam);
    `)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      float mound=.008*smudge+.006*height+.04*foam;
      vec3 dX=dFdx(-vViewPosition),dY=dFdy(-vViewPosition);
      vec3 slope=vec3(dFdx(mound)/max(.0001,length(dX)),dFdy(mound)/max(.0001,length(dY)),0.);
      normal=normalize(normal-slope);
    `);
}

// Distribute the froth by surface area. Its anchors are real skin vertices,
// including on the deforming arms, so bubbles keep their place as a pet turns.
const pearl=new T.SphereGeometry(1,9,7);
const foamMat=new T.MeshStandardMaterial({color:0xe5f8ff,roughness:.17,emissive:0x40525f,transparent:true,opacity:.75});
foamMat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float rim=pow(1.-clamp(normal.z,0.,1.),2.);
    float shine=smoothstep(.91,.982,dot(normal,normalize(vec3(-.42,.52,.74))));
    outgoingLight+=vec3(.23,.28,.36)*rim+shine;
    diffuseColor.a=clamp(.49+.22*rim+.45*shine,0.,1.);
    #include <opaque_fragment>
  `);
};
function cluster(mesh,weights) {
  const anchors=[];
  let accum=0;
  for(let k=0;k<weights.length;k++){
    accum+=weights[k]*63;
    if(accum<1)continue;
    accum-=Math.floor(accum);
    anchors.push([k,.038+.077*((k*3571)%293)/293]);
  }
  if(!anchors.length)return null;
  const bubbles=new T.InstancedMesh(pearl,foamMat,anchors.length);
  bubbles.raycast=()=>{};
  bubbles.frustumCulled=false;
  bubbles.visible=false;
  bubbles.userData.froth=true;
  bubbles.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.add(bubbles);
  const mat=new T.Matrix4(),v=new T.Vector3(),n=new T.Vector3();
  return t=>{
    const {mud,position,normal}=mesh.geometry.attributes;
    let count=0;
    for(const [k,r] of anchors) {
      const f=mud.getW(k);
      if(f<.08)continue;
      const size=r*Math.sqrt(f)*(1+.073*Math.sin(4*t+k));
      v.fromBufferAttribute(position,k).addScaledVector(n.fromBufferAttribute(normal,k),size*.38);
      bubbles.setMatrixAt(count++,mat.makeScale(size,size,size).setPosition(v));
    }
    bubbles.visible=count>0;
    bubbles.count=count;
    bubbles.instanceMatrix.needsUpdate=true;
  };
}

export function coat(root,materials,spots=drops) {
  const map=dirtField(spots),uncoated={value:false};
  for (const m of materials) m.onBeforeCompile=shader=>mudShader(shader,map,uncoated);
  root.updateMatrixWorld(true);
  const parts=[],point=new T.Vector3();
  let total=0, removed=0, suds=0;
  root.traverse(mesh=>{
    if(!materials.includes(mesh.material))return;
    const g=mesh.geometry,p=g.attributes.position,w=areaWeights(g);
    const mud=new T.BufferAttribute(new Float32Array(4*p.count),4).setUsage(T.DynamicDrawUsage);
    const coords=new T.BufferAttribute(new Float32Array(3*p.count),3);
    g.setAttribute('mud',mud);
    g.setAttribute('bathUV',coords);
    for(let k=0;k<p.count;k++) {
      const {x,y,z}=point.fromBufferAttribute(p,k).applyMatrix4(mesh.matrixWorld);
      coords.setXYZ(k,x,y,z);
      let blob=-1;
      for(const d of spots) {
        const dx=(x-d[0])/d[3];
        if(Math.abs(dx)>1.5)continue;
        const dy=(y-d[1])/d[4],dz=(z-d[2])/d[5];
        blob=Math.max(blob,1-dx*dx-dy*dy-dz*dz);
      }
      const a=noise(x,y,z),b=noise(y*1.4,-x*.82,z*.91);
      const amount=thickness(blob,a,b);
      mud.setXYZW(k,amount,a*.76-b*.46,0,0);
      total+=w[k]*amount;
    }
    parts.push({mesh,mud,w,update:cluster(mesh,w)});
  });
  function wash(ray,depth,dt,tool='water',motion=0) {
    const rinsing=tool==='water',bar=tool==='soap';
    const last=removed/total>.886;
    const r=bar?.505:!rinsing?.91:last?.88:.60;
    const old=removed, o=ray.origin, d=ray.direction;
    const maxDepth=depth+(last?1.22:.82);
    for(const {mesh,mud,w} of parts) {
      const p=mesh.geometry.attributes.position.array,arr=mud.array,m=mesh.matrixWorld.elements;
      let changed=false;
      for(let k=0;k<w.length;k++) {
        const j=k*4,i=k*3,foam=arr[j+3];
        if(rinsing&&arr[j+2]>=arr[j]&&foam===0)continue;
        const u=p[i],v=p[i+1],q=p[i+2];
        const x=m[0]*u+m[4]*v+m[8]*q+m[12]-o.x, y=m[1]*u+m[5]*v+m[9]*q+m[13]-o.y, z=m[2]*u+m[6]*v+m[10]*q+m[14]-o.z;
        const t=x*d.x+y*d.y+z*d.z;
        if(t>maxDepth||t<depth-1.0)continue;
        const dist=(x-t*d.x)**2+(y-t*d.y)**2+(z-t*d.z)**2;
        const reach=r+(rinsing?foam*.231:0);
        if(dist>reach*reach)continue;
        const dose=dt*Math.min(1,(1-dist/(reach*reach))*1.6);
        const nextFoam=rinsing?Math.max(0,foam-dose*6.8):Math.min(1,foam+dose*(bar?4.2+motion*7:3.7));
        const amount=arr[j],before=arr[j+2];
        // Soap releases more dirt in a small area. Gel spreads over a wider patch.
        // Suds loosen what remains so the following pass of water acts faster.
        const next=rinsing?Math.min(amount,before+dose*(3.75+foam*9.8)):
          Math.max(before,Math.min(amount*(bar?.76:.55),before+dose*(bar?2.5+motion*4:1.84)));
        arr[j+3]=nextFoam;arr[j+2]=next;
        suds+=(arr[j+3]-foam)*w[k];
        removed+=(arr[j+2]-before)*w[k];
        changed=true;
      }
      if(changed)mud.needsUpdate=true;
    }
    return (removed-old)/total;
  }
  function updateFoam(t) {
    if(suds>.0001&&!uncoated.value)for(const part of parts)part.update?.(t);
    else for(const part of parts)for(const node of part.mesh.children)if(node.userData.froth)node.visible=false;
  }
  function fill(done) {
    removed=done?total:0;suds=0;
    for(const {mud} of parts) {
      for(let k=0;k<mud.count;k++) { mud.setZ(k,done?mud.getX(k):0); mud.setW(k,0); }
      mud.needsUpdate=true;
    }
    updateFoam(0);
  }
  function remaining() {
    let peak=0,target=null;
    for(const {mesh,mud,w} of parts){
      for(let k=0;k<mud.count;k++){
        const value=(mud.getX(k)-mud.getZ(k)+.18*mud.getW(k))*Math.sqrt(w[k]);
        if(value>peak){
          peak=value;
          target=point.fromBufferAttribute(mesh.geometry.attributes.position,k).applyMatrix4(mesh.matrixWorld);
        }
      }
    }
    return target?.clone();
  }
  return {wash,updateFoam,inspect(on){uncoated.value=on;},get fraction(){return total?removed/total:0;},get suds(){return Math.max(0,suds);},remaining,reset:()=>fill(false),finish:()=>fill(true)};
}
