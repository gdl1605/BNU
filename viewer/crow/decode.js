import {MeshoptDecoder} from 'meshoptimizer/decoder'

// Convert glTF accessors back into V0.2's interleaved in-memory layout.
export async function decode(buffer){
 const u=new DataView(buffer)
 if(u.getUint32(0,true)!==0x46546c67||u.getUint32(4,true)!==2||u.getUint32(8,true)!==buffer.byteLength)throw Error('无效的校园模型')
 const size=u.getUint32(12,true),base=size+28
 const data=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,size)))
 const blocks=[]
 const groups=data.meshes.map(({name,primitives:[{attributes:a,indices}],extras})=>{
  const position=data.accessors[a.POSITION],index=data.accessors[indices]
  const trs=data.accessors[extras.transforms]
  blocks.push(position.bufferView,data.accessors[a._NORMAL_TEX].bufferView,index.bufferView)
  if(trs)blocks.push(trs.bufferView)
  if(a.TEXCOORD_0!=null)blocks.push(data.accessors[a.TEXCOORD_0].bufferView)
  return [name,position.count,index.count,trs?16*trs.count:0,a.TEXCOORD_0!=null,extras.ends]
 })
 const json=new TextEncoder().encode(JSON.stringify(groups))
 const length=(json.length+3)&~3
 const output=new Uint8Array(length+4+data.buffers[1].byteLength)
 new DataView(output.buffer).setUint32(0,length,true)
 output.fill(32,4,length+4)
 output.set(json,4)
 await MeshoptDecoder.ready
 for(const id of blocks){
  const view=data.bufferViews[id]
  const {byteOffset,byteLength,byteStride,count,mode}=view.extensions.EXT_meshopt_compression
  const source=new Uint8Array(buffer,base+byteOffset,byteLength)
  const target=output.subarray(length+4+view.byteOffset,length+4+view.byteOffset+view.byteLength)
  MeshoptDecoder.decodeGltfBuffer(target,count,byteStride,source,mode)
 }
 return output.buffer
}
