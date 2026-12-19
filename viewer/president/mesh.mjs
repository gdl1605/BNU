import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptSimplifier} from 'meshoptimizer/simplifier'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {BufferAttribute,BufferGeometry} from 'three'
const simplifyReady=MeshoptSimplifier.supported&&MeshoptSimplifier.ready.then(()=>true,()=>false)
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

export async function decodeAll(files){
 const models=[]
 await MeshoptDecoder.ready
 for(const [name,response] of files)models.push([name,await decode(name,response)])
 return models
}
async function decode(name,response){
  const doc=await loader.parseAsync(response,'')

  const parts=[]
  let capacity=0,n=0,max=0
  let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
  const glass=['#38677b','#438299','#27546c','#42788a','#44788b','#4c8692']
  const ignore=/陈设|窗内|窗帘|窗套里口|卷帘|灯管|办[公]|底层竖梃|披水|内隔墙|上口暗缝|绿植|陶盆|花盆|密封|室内|换热|题款|钢球节点|雨棚.*桁架|堂额|锚板|管线|吊顶|灯孔|办公室|铰链|檐下镂纹|楼板|帘轨|芭蕉|冷凝/
  doc.scene.updateMatrixWorld(true)
  doc.scene.traverse(mesh=>{
      if(!mesh.isMesh||mesh.isInstancedMesh)return
      const attr=mesh.geometry.getAttribute('position'),srcIndex=mesh.geometry.index
      const material=mesh.material,k=material.name
      if(ignore.test(mesh.userData.name||mesh.parent.userData.name||mesh.name)||ignore.test(k))return
      parts.push(mesh)
      capacity+=Math.min(attr.count,srcIndex.count)
      n+=srcIndex.count
      max=Math.max(max,attr.count)
  })
  if(!n)throw Error('空的模型 '+name)
  // Several primitives may point into the same large, sparsely used accessor.
  // Only referenced vertices are copied. Reuse one local-to-global map.
  const pos=new Float32Array(3*capacity),colors=new Float32Array(3*capacity)
  const indices=new Uint32Array(n),ids=new Uint32Array(max)
  let cursor=0,end=0
  for(const mesh of parts){
      const attr=mesh.geometry.getAttribute('position'),srcIndex=mesh.geometry.index
      const mat=mesh.matrixWorld.elements,material=mesh.material,k=material.name
      const c=material.color.toArray()
      let hex= /玻璃|玻面|窗后|玻窗|蓝镜|门扇|幕墙蓝|灰蓝|窗玻|深窗/.test(k) ? glass[(Number(k.at(-1))||0)%6]
        : /铝板|铝合金|铝框|腰线|银灰|屋檐|象牙白|白石|窗框|边线/.test(k) ? '#fff1d2'
        : /屋面|天井|防水|顶部/.test(k) ? '#a7b5ac'
        : /内墙|缝|阴影|钢管|槽|黑|金属|设备|暗/.test(k) ? '#536766'
        : /红砖|砖红|砖墙|褐|棕/.test(k) ? '#b66347'
        : c[0]<.14 ? '#486370' : name==='science'?'#e3c39a':name==='academy'?'#e7b37b':'#f2d5a9'
      const rgb=[1,3,5].map(i=>(parseInt(hex.slice(i,i+2),16)/255)**2.2)
      const first=cursor
      for(let i=0;i<srcIndex.count;i++){
        const ix=srcIndex.getX(i)
        if(ids[ix]<=first){
          ids[ix]=++cursor
          const x=attr.getX(ix),y=attr.getY(ix),z=attr.getZ(ix)
          const j=(cursor-1)*3
          for(let a=0;a<3;a++){
            const v=mat[a]*x+mat[a+4]*y+mat[a+8]*z+mat[a+12]
            lo[a]=Math.min(lo[a],v);hi[a]=Math.max(hi[a],v)
            pos[j+a]=v;colors[j+a]=rgb[a]
          }
        }
        indices[end++]=ids[ix]-1
      }
      mesh.geometry.dispose()
      material.dispose()
  }
  const points=pos.subarray(0,3*cursor)
  for(let i=0;i<points.length;i++){const a=i%3;points[i]=(points[i]-lo[a])/(hi[a]-lo[a])-(a===1?0:.5)}
  // Swap only the index buffer. Both levels share vertices, night lights and normals.
  let distant=indices
  if(await simplifyReady){
    try{
      const target=Math.floor(indices.length*.26/3)*3
      const [lod]=MeshoptSimplifier.simplify(indices,points,3,target,.002,['Permissive'])
      if(lod.length)distant=lod
    }catch{/* Full resolution remains usable on low-memory devices. */}
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(points,3))
  geometry.setIndex(new BufferAttribute(indices,1))
  geometry.computeVertexNormals()
  const normals=geometry.getAttribute('normal').array
  return {pos:points,colors:colors.subarray(0,points.length),indices,distant,normals}
}
