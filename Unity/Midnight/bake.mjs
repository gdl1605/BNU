// Offline converter for Xiang-Sanshan campus v2. glTF east/up/south -> Unity east/up/north.
import fs from 'node:fs';
import {MeshoptDecoder} from 'meshoptimizer/decoder';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
await MeshoptDecoder.ready;
fs.mkdirSync('Assets/StreamingAssets/BNUCampus',{recursive:true});
const out=fs.openSync('Assets/StreamingAssets/BNUCampus/campus.bnu','w');
function int(n){let b=Buffer.alloc(4);b.writeInt32LE(n);fs.writeSync(out,b)}
let total=0,tri=0;
const types={5120:[1,'getInt8'],5121:[1,'getUint8'],5122:[2,'getInt16'],5123:[2,'getUint16'],5125:[4,'getUint32'],5126:[4,'getFloat32']};
for(const name of 'square hall district gate library ground street homes north science academy bell details stadium'.split(' ')){
 const file=fs.readFileSync('../../campus/v2/'+name+'.glb'), len=file.readUInt32LE(12);
 const d=JSON.parse(file.subarray(20,20+len)),bin=file.subarray(28+len);
 const arrays=new Map();
 function array(id){
  if(arrays.has(id))return arrays.get(id);
  const a=d.accessors[id],v=d.bufferViews[a.bufferView],c=v.extensions?.EXT_meshopt_compression;
  if(!v.bytes){
   if(c){
    v.bytes=new Uint8Array(c.count*c.byteStride);
    MeshoptDecoder.decodeGltfBuffer(v.bytes,c.count,c.byteStride,bin.subarray(c.byteOffset,c.byteOffset+c.byteLength),c.mode,c.filter);
   }else v.bytes=bin.subarray(v.byteOffset,v.byteOffset+v.byteLength);
  }
  const view=new DataView(v.bytes.buffer,v.bytes.byteOffset,v.bytes.byteLength);
  const [size,read]=types[a.componentType], k=a.type==='SCALAR'?1:Number(a.type.at(-1));
  const stride=v.byteStride||size*k,base=a.byteOffset||0,scale=a.normalized?1/({5120:127,5121:255,5122:32767,5123:65535}[a.componentType]):1;
  const res=new Float32Array(a.count*k);
  for(let i=0;i<a.count;i++)for(let j=0;j<k;j++)res[i*k+j]=view[read](base+i*stride+j*size,true)*scale;
  arrays.set(id,res);return res;
 }
 let boxes=[];
 for(const n of d.nodes){
  if(n.extensions?.EXT_mesh_gpu_instancing)continue;
  const [x,y,z,w]=n.rotation||[0,0,0,1], [sx,sy,sz]=n.scale||[1,1,1], [tx,ty,tz]=n.translation||[0,0,0];
  function rotate(a,b,c){
   const i=2*(y*c-z*b),j=2*(z*a-x*c),k=2*(x*b-y*a);
   return [a+w*i+y*k-z*j,b+w*j+z*i-x*k,c+w*k+x*j-y*i];
  }
  let min=[1e6,1e6,1e6],max=[-1e6,-1e6,-1e6];
  const parts=[];
  for(const p of d.meshes[n.mesh].primitives){
   const pos=array(p.attributes.POSITION),nor=array(p.attributes.NORMAL),idx=array(p.indices);
   const m=d.materials[p.material],rgb=(m.pbrMetallicRoughness?.baseColorFactor||[.7,.7,.7]).map(v=>Math.round(255*Math.min(1,Math.max(0,v)**(1/2.2))));
   const ids=new Map(), verts=Buffer.allocUnsafe(Math.min(idx.length,pos.length/3)*28),inds=Buffer.allocUnsafe(idx.length*4);
   for(let i=0;i<idx.length;i++){
    const id=idx[i];let o=ids.get(id);
    if(o===undefined){
     o=ids.size;ids.set(id,o);
     const a=id*3, [px,py,pz]=rotate(pos[a]*sx,pos[a+1]*sy,pos[a+2]*sz);
     const [nx,ny,nz]=rotate(nor[a]/sx,nor[a+1]/sy,nor[a+2]/sz),l=Math.hypot(nx,ny,nz)||1;
     const V=[px+tx,py+ty,-pz-tz,nx/l,ny/l,-nz/l];
     for(let j=0;j<6;j++){
      if(!Number.isFinite(V[j]))throw Error(n.name);
      verts.writeFloatLE(V[j],o*28+j*4);
      if(j<3){min[j]=Math.min(min[j],V[j]);max[j]=Math.max(max[j],V[j])}
     }
     verts.writeUInt32LE((rgb[0]|rgb[1]<<8|rgb[2]<<16|0xff000000)>>>0,o*28+24);
    }
    inds.writeUInt32LE(o,(i+(i%3===0?0:i%3===1?1:-1))*4);
   }
   parts.push([verts.subarray(0,ids.size*28),inds]);
  }
  if(max[0]<-750||min[0]>215||min[2]>370||max[2]<-95)continue;
  boxes.push([n.name,...min,...max].map(s=>typeof s==='number'?s.toFixed(1):s).join(' '));
  const count=parts.reduce((a,[v])=>a+v.length/28,0),indices=parts.reduce((a,[v,i])=>a+i.length/4,0);
  if(!count)continue;
  int(count);int(indices);total+=count;tri+=indices/3;
  for(const [v] of parts)fs.writeSync(out,v);
  let offset=0;
  for(const [v,ind] of parts){
   for(let i=0;i<ind.length;i+=4)ind.writeUInt32LE(offset+ind.readUInt32LE(i),i);
   fs.writeSync(out,ind);offset+=v.length/28;
  }
 }
 console.log(name,boxes.length,total,tri);
}
int(0);fs.closeSync(out);


