import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
// Use the repository's content-addressed assets instead of a second set of binary models.
async function request(url,ms){
 for(let i=0;i<2;i++){
   try{
     const r=await fetch(url,{cache:i?'reload':url.endsWith('.json')?'no-cache':'default',signal:AbortSignal.timeout(ms)})
     if(!r.ok)throw Error('HTTP '+r.status)
     if(url.endsWith('.json')){
       const data=await r.json()
       if(!Array.isArray(data.modules))throw Error('校园资源清单不完整')
       return data
     }
     const bytes=await r.arrayBuffer()
     const header=new DataView(bytes)
     if(bytes.byteLength<12||header.getUint32(0,true)!==0x46546c67||header.getUint32(8,true)!==bytes.byteLength)throw Error('模型下载不完整')
     return bytes
   }catch(e){
     if(i)throw e
     await new Promise(done=>setTimeout(done,460))
   }
 }
}
let loaded=0
async function readScene(){
 const scene=await request(document.querySelector('meta[name=campus]').content,7000)
 for(const [n,shot] of (scene.campus?.shots || []).entries()){
   const url=shot.thumbnail||shot.image
   if(!/^assets[/][A-Za-z0-9_-]+[.]jpg$/.test(url))continue
   document.documentElement.style.setProperty('--shot-'+(n+1),'url('+url+')')
   if(n===11)document.documentElement.style.setProperty('--campus-view','url('+url+')')
 }
 return scene
}
const scene=readScene().catch(e=>{console.warn(e);return null})
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
export async function geometry(name){
 const url=(await scene)?.modules.find(m=>m.id==='v2/'+name)?.url
 if(!url||!/^assets[/][A-Za-z0-9_-]+[.]glb$/.test(url)) throw Error('缺少校园地标 '+name)
 const response=await request(url,14000)
 await MeshoptDecoder.ready
 const doc=await loader.parseAsync(response,'')

    let pos=[],color=[],indices=[]
    let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
    const glass=['#38677b','#438299','#27546c','#42788a','#44788b','#4c8692']
    const ignore=/陈设|窗内|窗帘|窗套里口|卷帘|灯管|办[公]|底层竖梃|披水|内隔墙|上口暗缝|绿植|陶盆|花盆|密封|室内|换热|题款|钢球节点|雨棚.*桁架|堂额|锚板|管线|吊顶|灯孔|办公室|铰链|檐下镂纹|楼板|帘轨|芭蕉|冷凝/
    doc.scene.updateMatrixWorld(true)
    doc.scene.traverse(mesh=>{
        if(!mesh.isMesh||mesh.isInstancedMesh)return
        const attr=mesh.geometry.getAttribute('position'),srcIndex=mesh.geometry.index
        const mat=mesh.matrixWorld.elements
        const material=mesh.material,k=material.name
        if(ignore.test(mesh.userData.name||mesh.parent.userData.name||mesh.name)||ignore.test(k))return
        const c=material.color.toArray()
        let hex= /玻璃|玻面|窗后|玻窗|蓝镜|门扇|幕墙蓝|灰蓝|窗玻|深窗/.test(k) ? glass[(Number(k.at(-1))||0)%6]
          : /铝板|铝合金|铝框|腰线|银灰|屋檐|象牙白|白石|窗框|边线/.test(k) ? '#fff1d2'
          : /屋面|天井|防水|顶部/.test(k) ? '#a7b5ac'
          : /内墙|缝|阴影|钢管|槽|黑|金属|设备|暗/.test(k) ? '#536766'
          : /红砖|砖红|砖墙|褐|棕/.test(k) ? '#b66347'
          : c[0]<.14 ? '#486370' : name==='science'?'#e3c39a':name==='academy'?'#e7b37b':'#f2d5a9'
        const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
        const ids=new Map(), vec=[]
        for(let i=0;i<srcIndex.count;i++){
          const ix=srcIndex.getX(i)
          if(!ids.has(ix)){
            ids.set(ix,pos.length/3)
            vec[0]=attr.getX(ix);vec[1]=attr.getY(ix);vec[2]=attr.getZ(ix)
            for(let a=0;a<3;a++){
              const v=mat[a]*vec[0]+mat[a+4]*vec[1]+mat[a+8]*vec[2]+mat[a+12]
              lo[a]=Math.min(lo[a],v); hi[a]=Math.max(hi[a],v)
              pos.push(v)
            }
            color.push(...rgb)
          }
          indices.push(ids.get(ix))
        }
      mesh.geometry.dispose()
      material.dispose()
    })
    for(let i=0;i<pos.length;i++){const a=i%3;pos[i]=(pos[i]-lo[a])/(hi[a]-lo[a])-(a===1?0:0.5)}

 document.getElementById('progress').textContent='布置校园地标　'+(++loaded)+' / 3'
 if(!indices.length)throw Error('空的模型 '+name)
 return {pos:new Float32Array(pos),colors:new Uint8Array(color),indices:new Uint32Array(indices)}
}
