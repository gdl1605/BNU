import * as T from 'three'

// The original five-lobed bed consists of tiny adjoining pentagonal plants.
// Keep every plant's position and cultivar colour. Its apex becomes the
// origin of an actual petalled, ribbed Blender specimen near the player.
export function border(world){
  const bed=world.parts.find(p=>p.layer==='square'&&p.name.includes('五瓣花池'))
  if(!bed||!world.templates.has('bloom'))return
  const {position,color}=bed.g.attributes,degree=new Uint8Array(position.count)
  for(const i of bed.g.index.array)degree[i]++
  let state=8122
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  const plants=[]
  const gold=[0xffc437,0xedac28,0xffdc57,0xf6b344,0xfadb71]
  const wine=[0x942439,0xc8344a,0xda3846,0xd54b57,0xa32238,0xb43247,0xec644f]
  for(let i=0;i<degree.length;i++){
    if(degree[i]!==5)continue
    const pos=new T.Vector3().fromBufferAttribute(position,i)
    if(pos.y<.183)continue
    const palette=color.getY(i)>.48?gold:wine
    const petals=new T.Color(palette[Math.floor(random()*palette.length)])
    const scale=.73+.63*random()
    const m=new T.Matrix4().makeRotationFromEuler(
      new T.Euler((random()-.5)*.57,random()*Math.PI*2,(random()-.5)*.57,'YXZ'))
    m.scale(new T.Vector3(scale,.62+.91*random(),scale))
    pos.y-=.017
    m.setPosition(pos)
    plants.push({pos,m,petals})
  }
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  material.onBeforeCompile=s=>{
    s.uniforms.wind=world.wind
    s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      float height=smoothstep(-.046,.121,position.y);
      vec3 pigment=color.rgb*color.rgb;
      if(color.r>color.g+.11&&color.b>.33) pigment=instanceColor*mix(.57,1.24,height)*(.54+.72*pigment.r);
      vColor.rgb=pigment*(.55+.45*height);
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.x+=.009*height*height*sin(wind*2.+dot(instanceMatrix[3].xz,vec2(2.7,.86)));
    `)
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*.14;
      #include <opaque_fragment>
    `)
  }
  const batches=['bloom','bloom_mid'].map((name,i)=>{
    const obj=new T.InstancedMesh(world.templates.get(name),material,plants.length)
    obj.count=0
    obj.name='五瓣花池 • '+(i?'花叶':'蕊和重瓣')
    obj.receiveShadow=true
    obj.frustumCulled=false
    obj.visible=false
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    world.scene.add(obj)
    return obj
  })
  // The original mounds are the silhouette LOD. In the border they act as
  // shaded undergrowth below the new flower heads and leaves.
  const under=bed.g.attributes.color
  const archive=under.array.slice()
  let active=false
  return (p,q)=>{
    const d=bed.g.boundingBox.distanceToPoint(p)
    const near=d<18
    if(near!==active){
      active=near
      if(active){
        for(let i=0;i<under.count;i++){
          const yellow=archive[i*3+1]>118
          const r=archive[i*3]/255
          under.setXYZ(i,yellow?.29:.19+r*.09,yellow?.328:.172+r*.08,yellow?.068:.074)
        }
      }else under.array.set(archive)
      under.needsUpdate=true
    }
    for(const mesh of batches)mesh.count=0
    if(near)for(const plant of plants){
      const dist=plant.pos.distanceToSquared(p)
      const mesh=batches[dist<(1.25+2.13*q)**2?0:1]
      mesh.setMatrixAt(mesh.count,plant.m)
      mesh.setColorAt(mesh.count++,plant.petals)
    }
    for(const mesh of batches){
      mesh.visible=!!mesh.count
      if(!mesh.count)continue
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0,16*mesh.count)
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
    }
  }
}
