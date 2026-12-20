import * as T from 'three';

// The original saloons and crossovers are over 4 m long. Cycles use short
// local X axes, independent of their current vertex and triangle budgets.
const automobile=row=>row.scale[0]*65535>2.2;

export function parkingShadows(payload,objects,add,west,south){
 for(const [key,row] of Object.entries(payload)){
  if(!key.startsWith('life_'))continue;
  const p=objects[key].geometry.attributes.position,big=automobile(row);
  const [x0,y0,h0]=row.lo,[sx,sy,sh]=row.scale;
  for(const m of row.xf){
   const x=m[12],z=m[14];
   if(big){
    add(0,x,z,3.05,1.83,167);
    for(const side of [-1,1]){
     add(0,x+side*1.43*m[0],z+side*1.43*m[2],1.54,1.34,183)
    }
   }else add(0,x,z,1.15,.56,73);
   // Sample the real tyre footprint and project the frame, glazing and
   // body in the same sun direction as the lamps and plinth.
   for(let i=0;i<p.count;i+=big?11:13){
    const u=x0+sx*p.getX(i),v=y0+sy*p.getY(i),h=h0+sh*p.getZ(i);
    const X=x+m[0]*u+m[4]*v+m[8]*h,Z=z+m[2]*u+m[6]*v+m[10]*h;
    const H=m[1]*u+m[5]*v+m[9]*h+m[13];
    if(h<.087)add(0,X,Z,big?.395:.26,big?.39:.235,big?178:108);
    const r=big?.36:.19;
    add(1,X-west*H,Z+south*H,r,r*1.27,big?121:38)
   }
  }
 }
}

const environmentVertex=`
 vec3 eye=normalize((instanceMatrix*vec4(transformed,1.)).xyz-cameraPosition);
 vec3 n=normalize(mat3(instanceMatrix)*normal);
 vehicleReflection=vec3(reflect(eye,n).y,1.-abs(dot(eye,n)),transformed.z);
`;

// Shade only the actual Solar and Rear privacy glass colours from life.glb.
// Each partition retains its original triangle indices and instance matrix.
export function vehicleFinish(objects,payload,dawn){
 for(const [key,row]of Object.entries(payload)){
  if(!key.startsWith('life_')||!automobile(row))continue;
  const car=objects[key],g=car.geometry,idx=g.index.array,col=g.attributes.color.array;
  const body=[],pane=[];
  const plates=[new T.Box3(),new T.Box3()],p=g.attributes.position;
  const q=new T.Vector3();
  for(let j=0;j<p.count;j++){
   if(col[3*j]!==2||col[3*j+1]!==21||col[3*j+2]!==93)continue;
   q.set(row.lo[0]+row.scale[0]*p.getX(j),row.lo[1]+row.scale[1]*p.getY(j),row.lo[2]+row.scale[2]*p.getZ(j));
   plates[Number(q.x>0)].expandByPoint(q)
  }
  const ends=plates.map(b=>b.isEmpty()?new T.Vector4(0,0,1,1):
   new T.Vector4(b.min.y,b.min.z,b.max.y-b.min.y,b.max.z-b.min.z));
  for(let j=0;j<idx.length;j+=3){
   const v=3*idx[j];
   const glass=col[v]===21&&col[v+1]===35&&col[v+2]===42||
    col[v]===80&&col[v+1]===112&&col[v+2]===119;
   (glass?pane:body).push(idx[j],idx[j+1],idx[j+2])
  }
  if(!pane.length)continue;
  const joined=new idx.constructor(idx.length);
  joined.set(body);joined.set(pane,body.length);
  g.setIndex(new T.BufferAttribute(joined,1));g.clearGroups();
  g.addGroup(0,body.length,0);g.addGroup(body.length,pane.length,1);
  const paint=car.material,decode=paint.onBeforeCompile,code=paint.customProgramCacheKey();
  const glass=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false});
  glass.forceSinglePass=true;
  function setup(s,renderer){
   decode.call(paint,s,renderer);
   s.uniforms.solarTime=dawn;
   s.vertexShader='varying vec3 vehicleReflection;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+environmentVertex);
   s.fragmentShader='varying vec3 vehicleReflection;uniform float solarTime;\n'+s.fragmentShader
  }
  paint.customProgramCacheKey=()=>code+'|coachwork';
  paint.shininess=33;paint.specular.setHex(0x383e42);
  paint.onBeforeCompile=(s,r)=>{
   setup(s,r);
   s.uniforms.backPlate={value:ends[0]};s.uniforms.frontPlate={value:ends[1]};
   s.vertexShader='varying vec3 carLocal;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n carLocal=transformed;');
   s.fragmentShader='uniform vec4 backPlate,frontPlate;varying vec3 carLocal;\n'+s.fragmentShader;
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float elevation=vehicleReflection.z;
    float enamel=step(.58,vColor.r)*step(.59,vColor.b);
    float skyline=smoothstep(-.16,.26,vehicleReflection.x);
    vec3 sheen=mix(vec3(.58,.62,.62),vec3(.91,.972,1.035),skyline);
    diffuseColor.rgb*=mix(vec3(1.),sheen,enamel);
    diffuseColor.rgb*=.48+.52*smoothstep(.025,.79,elevation);
    float inside=(1.-smoothstep(.61,.78,abs(carLocal.y)))*smoothstep(-1.59,-1.39,carLocal.x)
        *(1.-smoothstep(.68,.89,carLocal.x))*(1.-smoothstep(1.09,1.26,carLocal.z));
    diffuseColor.rgb*=1.-.89*enamel*inside;
    // Both plate locations are measured from the original enamel pieces.
    // Keep an anonymous blue surface, with no replacement text or digits.
    if(vColor.r<.011&&vColor.b>.33){
     vec4 rect=carLocal.x>0.?frontPlate:backPlate;
     vec2 plate=(carLocal.yz-rect.xy)/rect.zw;
     vec2 border=min(plate,1.-plate)*rect.zw;
     float edge=1.-smoothstep(.001,.004,min(border.x,border.y));
     float bolt=1.-smoothstep(.004,.0065,length((vec2(abs(plate.x-.5),plate.y)-vec2(.345,.86))*rect.zw));
     diffuseColor.rgb=mix(vec3(.008,.047,.175),vec3(.165,.178,.19),max(bolt,edge*.52));
    }`).replace('#include <opaque_fragment>',`
     float peak=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
     float bright=max(0.,peak-.37);
     outgoingLight*=(.37+.62*bright/(.62+bright))/max(.37,peak);
     #include <opaque_fragment>
    `)
  };
  glass.customProgramCacheKey=()=>code+'|car-glass';
  glass.onBeforeCompile=(s,r)=>{
   setup(s,r);
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float solar=step(.18,vColor.r);
    float sky=smoothstep(-.035,.65,vehicleReflection.x);
    float glancing=vehicleReflection.y*vehicleReflection.y;
    vec3 dusk=mix(vec3(.002,.003,.005),vec3(.012,.027,.037),sky);
    vec3 day=mix(vec3(.025,.048,.053),vec3(.115,.194,.234),sky);
    diffuseColor.rgb=mix(dusk,day,solarTime)*mix(.69,1.,solar);
    diffuseColor.a=clamp(.78-.173*solar+.24*glancing,.35,.93);`)
  };
  car.material=[paint,glass]
 }
}
