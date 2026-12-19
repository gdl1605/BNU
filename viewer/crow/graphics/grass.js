import * as T from 'three'
import { surface } from './surface.js'

const V=T.Vector3, {smoothstep}=T.MathUtils
function random(seed) {
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}

// The texture atlas consists of seven longitudinal grass scans. Each blade
// follows its own curved centreline with a folded tip and a darker sheath.
function tuft(){
  const rand=random(3328),pos=[],norm=[],col=[],uv=[],ix=[]
  const rows=[.089,.214,.397,.508,.646,.782,.907]
  for(let j=0;j<15;j++){
    const x=rand()*.195-.098,z=rand()*.195-.098
    const angle=rand()*Math.PI*2, dx=Math.sin(angle),dz=Math.cos(angle)
    const h=.056+.065*rand(), lean=.021+rand()*.061, width=.003+.004*rand()
    const row=rows[j%rows.length],tone=.87+.22*rand()
    const k=pos.length/3
    for (const [t,span,light] of [[0,1,.39],[.58,.77,.85],[1,0,1.19]]){
      for (const side of (span?[-1,1]:[0])){
        const bend=lean*t*t-.009*t
        pos.push(x+dz*width*span*side+dx*bend,t*h,z-dx*width*span*side+dz*bend)
        const n=new V(-dx*(1-t*.78),.88,-dz*(1-t*.78)).normalize()
        norm.push(...n.toArray())
        col.push(tone*light,tone*light,tone*light)
        uv.push(.084+t*.82,1-row-side*.013*span)
      }
    }
    ix.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)
  }
  const g=new T.BufferGeometry()
  for(const [name,a,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',col,3]])
    g.setAttribute(name,new T.Float32BufferAttribute(a,size))
  g.setIndex(ix)
  return g
}
function turf(map,time){
  const mat=new T.MeshLambertMaterial({map:map||null,side:T.DoubleSide,vertexColors:true})
  mat.onBeforeCompile=s=>{
    s.uniforms.clockGrass=time
    s.vertexShader='uniform float clockGrass;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 at=instanceMatrix[3].xz;
      float wave=sin(dot(at,vec2(2.83,1.46))+clockGrass*2.34);
      transformed.x+=wave*position.y*position.y*.95;
    `)
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      diffuseColor.rgb=(.43+diffuseColor.g*2.3)*vec3(.145,.259,.049);
      diffuseColor.a=1.;
    `).replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      normal*=faceDirection;
    `).replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*.27;
      #include <opaque_fragment>
    `)
  }
  return mat
}

function understorey(map,time){
  // Two short, splayed groups of real scanned blades below the individually
  // bent tips. The lower edge sits inside the soil instead of above it.
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([
    -.113,-.003,-.051, .11,-.003,-.034,-.12,.071,-.002, .119,.073,.002,
    -.018,-.003,-.118,-.037,-.003,.112,.018,.084,-.129,.026,.075,.123
  ],3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1, 0,0,1,0,0,1,1,1],2))
  g.setAttribute('normal',new T.Float32BufferAttribute(Array(8).fill([0,1,0]).flat(),3))
  g.setIndex([0,1,2,1,3,2,4,5,6,5,7,6])
  const mat=new T.MeshLambertMaterial({map:map||null,side:T.DoubleSide,alphaTest:.37,alphaToCoverage:true})
  mat.onBeforeCompile=s=>{
    s.uniforms.clockGrass=time
    s.vertexShader='uniform float clockGrass; varying float bladeLight;\n'+s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_MAP
        int slot=abs(int(dot(instanceMatrix[3].xz,vec2(23.,17.)))+gl_VertexID/4);
        vMapUv=(vMapUv*.99+.005+vec2(float(slot%2),float((slot/2)%2)))*.5;
      #endif
      bladeLight=.46+.76*uv.y;
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.x+=.008*uv.y*sin(dot(instanceMatrix[3].xz,vec2(2.83,1.46))+clockGrass*2.34);
    `)
    s.fragmentShader='varying float bladeLight;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      diffuseColor.rgb=(.48+diffuseColor.g*2.65)*vec3(.138,.239,.047)*bladeLight;
    `).replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      normal*=faceDirection;
    `)
  }
  return [g,mat]
}

function litterGeometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([
    -.092,.014,-.058, 0,.002,-.058,.092,.007,-.058,
    -.092,.003,.054,0,.006,.054,.092,.021,.054,
  ],3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,1,.5,1,1,1,0,0,.5,0,1,0],2))
  g.setIndex([0,3,1,1,3,4,1,4,2,2,4,5])
  g.computeVertexNormals()
  return g
}

function instanced(scene,name,g,material,max){
  const obj=new T.InstancedMesh(g,material,max)
  obj.name=name
  obj.frustumCulled=false
  obj.count=0
  obj.receiveShadow=true
  obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(obj)
  return obj
}
function finish(mesh){
  mesh.visible=!!mesh.count
  if(!mesh.count)return
  for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
    if(!attr)continue
    attr.clearUpdateRanges()
    attr.addUpdateRange(0,mesh.count*attr.itemSize)
    attr.needsUpdate=true
  }
}

// Use the actual lawn triangles. Rasterise only a handful of 4 m cells at
// player height instead of building millions of tuples during the first frame.
export function meadow(world,load) {
  const grass=instanced(world.scene,'Jingshi | Turf tips',tuft(),
    turf(load?.('blades.webp',true,2),world.wind||{value:0}),5200)
  const low=instanced(world.scene,'Jingshi | Fine grass',
    ...understorey(load?.('undergrowth.webp',true,2),world.wind||{value:0}),5200)
  const litterMat=new T.MeshLambertMaterial({
    map:load?.('autumn.webp',true,4)||null,side:T.DoubleSide,alphaTest:.45,alphaToCoverage:true,
  })
  litterMat.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_MAP
        vec2 quadrant=vec2(mod(float(gl_InstanceID),4.),mod(floor(float(gl_InstanceID)*.25),4.));
        vMapUv=(vMapUv*.994+.003+quadrant)*.25;
      #endif
    `)
  }
  const leaves=instanced(world.scene,'Jingshi | Leaf litter',litterGeometry(),litterMat,510)
  const bins=new Map(), size=4,cell=(x,z)=>x*4096+z
  let seen=0
  function register(){
    const tri=new T.Triangle(),up=new V()
    while (seen<world.parts.length){
      const {layer,g,poses}=world.parts[seen++]
      if(poses||!['square','ground','library','district','garden','stadium','homes','science','plants'].includes(layer))continue
      const a=g.attributes
      for(let i=0;i<g.index.count;i+=3){
        const id=g.index.getX(i)
        if ((a.surface.getX(id)&31)!==surface.turf)continue
        tri.a.fromBufferAttribute(a.position,id)
        tri.b.fromBufferAttribute(a.position,g.index.getX(i+1))
        tri.c.fromBufferAttribute(a.position,g.index.getX(i+2))
        if(tri.a.y<-.06||Math.abs(tri.getNormal(up).y)<.945)continue
        const {a:A,b:B,c:C}=tri
        const det=(B.z-C.z)*(A.x-C.x)+(C.x-B.x)*(A.z-C.z)
        if(Math.abs(det)<.0001)continue
        const data=[A.x,A.y,A.z,B.x,B.y,B.z,C.x,C.y,C.z,1/det]
        const loX=Math.max(-187,Math.floor(Math.min(A.x,B.x,C.x)/size))
        const hiX=Math.min(52,Math.floor(Math.max(A.x,B.x,C.x)/size))
        const loZ=Math.max(-210,Math.floor(Math.min(A.z,B.z,C.z)/size))
        const hiZ=Math.min(51,Math.floor(Math.max(A.z,B.z,C.z)/size))
        for(let x=loX;x<=hiX;x++)for(let z=loZ;z<=hiZ;z++){
          const key=cell(x,z)
          if(!bins.has(key))bins.set(key,{triangles:[]})
          const bin=bins.get(key)
          bin.triangles.push(data)
          bin.points=null
        }
      }
    }
  }
  const shade=world.rootMask?.image.data
  function seed(bin,i,j){
    const r=random(Math.imul(i,82917)+Math.imul(j,257371)+11)
    const points=[]
    for(let a=0;a<23;a++)for(let b=0;b<23;b++){
      const x=(i+(a+r())/23)*size,z=(j+(b+r())/23)*size
      let y=-Infinity
      for(const [ax,ay,az,bx,by,bz,cx,cy,cz,inv] of bin.triangles){
        const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))*inv
        const v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))*inv
        if(u<0||v<0||u+v>1)continue
        y=Math.max(y,u*ay+v*by+(1-u-v)*cy)
      }
      if(!Number.isFinite(y))continue
      const ix=Math.floor((x+128)*4),iz=Math.floor((z+176)*4)
      const mask=(ix>=0&&ix<1024&&iz>=0&&iz<1024&&shade)?shade[(iz*1024+ix)*2]/255:0
      const dead=r()<.013+mask*.19
      const patch=.51+.26*Math.sin(x*2.9+z*.85)+.23*Math.cos(x*1.11-z*4.65)
      if(!dead && (r()<mask*.91 || r()>patch*.34+.67))continue
      points.push(x,y,z,r()*Math.PI*2,(.58+.71*r())*(.68+.64*patch),r(),dead?1:0)
    }
    return new Float32Array(points)
  }
  const m=new T.Matrix4(),rgb=new T.Color()
  return (p,q=1)=>{
    const far=4.2+3.2*q,r2=far*far
    grass.count=low.count=leaves.count=0
    if(p.y<far+2){
      register()
      for(let i=Math.floor((p.x-far)/size);i<=Math.floor((p.x+far)/size);i++)
        for(let j=Math.floor((p.z-far)/size);j<=Math.floor((p.z+far)/size);j++){
          const bin=bins.get(cell(i,j))
          if(!bin)continue
          const patch=bin.points??(bin.points=seed(bin,i,j))
          for(let k=0;k<patch.length;k+=7){
            const x=patch[k],y=patch[k+1],z=patch[k+2],tone=patch[k+5],dead=!!patch[k+6]
            const d=(p.x-x)**2+(p.z-z)**2+(p.y-y)**2
            if(d>=r2||(!dead&&tone>q*1.14))continue
            const mesh=dead?leaves:grass
            if(mesh.count>=mesh.instanceMatrix.count)continue
            const fade=1-smoothstep(d,.29*r2,r2)
            const height=patch[k+4]*fade
            m.makeRotationY(patch[k+3]).setPosition(x,y+(dead?.002:-.006),z)
            if(dead)m.scale(new V(height,height,height))
            else {
              m.elements[5]=Math.max(.008,height)
              rgb.setRGB(.63+.67*tone,.65+.45*tone,.57+.28*tone)
              mesh.setColorAt(mesh.count,rgb)
              if(d<(2.31+q*2.9)**2){
                m.elements[5]*=1-smoothstep(d,.19*r2,.49*r2)
                if(m.elements[5]>.01)low.setMatrixAt(low.count++,m)
                m.elements[5]=Math.max(.008,height)
              }
            }
            mesh.setMatrixAt(mesh.count++,m)
          }
        }
    }
    finish(grass);finish(leaves);finish(low)
  }
}
