// Adapted from Xiang-Sanshan bnu-jingshi-blender v2.0.0, CC BY 4.0.
// Export only the plaza-facing campus buildings and bronze bell into Unity's metre coordinates.
// Invoke from repository root with node unity/pack_campus.mjs [output path].
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder, MeshoptSimplifier} from 'meshoptimizer';
import {Matrix4,Matrix3,Vector3} from 'three';
import {writeFile,mkdir} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
await Promise.all([MeshoptDecoder.ready,MeshoptSimplifier.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const source=process.env.BNU_CAMPUS_SOURCE||'campus/v2';
const groups=new Map();let totalTriangles=0;
for(const id of ['hall','bell','district']) {
 const doc=await io.read(resolve(source,id+'.glb'));
 let tri=0;
 for(const node of doc.getRoot().listNodes()) {
  const name=node.getName(),mesh=node.getMesh();if(!mesh)continue;
  if(id==='district'&&!/^(英东楼|京师大厦|教十楼|教二楼|Sign.*京师大厦)/.test(name))continue;
  if(id==='hall'&&/窗内陈设|窗帘|内隔墙|内芯|采光顶|屋面检修道|室内/.test(name))continue;
  if(id==='bell'&&/风化笔痕|严禁翻越|护栏.*球形/.test(name))continue;
  const world=new Matrix4().fromArray(node.getWorldMatrix());
  const normalMatrix=new Matrix3().getNormalMatrix(world), point=new Vector3(),normal=new Vector3();
  for(const primitive of mesh.listPrimitives()) {
   const material=primitive.getMaterial();if(!material)continue;
   const mn=material.getName();
   if(id==='district'&&/机外板|外机扇|管|锌皮|接线|检修|天沟|避雷|烟道|卷材|叠边|滴水|格栅/.test(mn))continue;
   const pa=primitive.getAttribute('POSITION'),na=primitive.getAttribute('NORMAL');
   const oldIndices=primitive.getIndices()?.getArray()||Uint32Array.from({length:pa.getCount()},(_,i)=>i);
   const lookup=new Map(),pos=[],norm=[];let indices=[];
   for(const old of oldIndices) {
    if(!lookup.has(old)) {
     const pi=pa.getElement(old,[]);point.set(pi[0],pi[1],pi[2]).applyMatrix4(world);
     const ni=na?.getElement(old,[])||[0,1,0];normal.set(ni[0],ni[1],ni[2]).applyMatrix3(normalMatrix).normalize();
     lookup.set(old,pos.length/3);pos.push(point.x,point.y,-point.z);norm.push(normal.x,normal.y,-normal.z);
    }
    indices.push(lookup.get(old));
   }
   let ratio=id==='bell'?.08:id==='hall'?.50:.13;
   if(/题字|篆书|牌|铭|sign/i.test(name))ratio=id==='bell'?.16:1;
   if(indices.length>1200) {
    const target=Math.floor(indices.length*ratio/3)*3;
    try{indices=Array.from(MeshoptSimplifier.simplify(new Uint32Array(indices),new Float32Array(pos),3,target,id==='district'?.010:.004,['LockBorder'])[0]);}catch(e){console.log('Keep source topology',name,e.message);}
   }
   const base=material.getBaseColorFactor();
   const glow=material.getEmissiveFactor();
   const glass=/玻璃|窗玻|馆玻|glaz|glass/i.test(mn), bronze=/铜|bronze|古金|金箔|金属.*铎/.test(mn);
   const metallic=bronze?Math.max(.65,material.getMetallicFactor()):material.getMetallicFactor();
   const rough=glass?.12:material.getRoughnessFactor();
   const emissive=Math.min(1,Math.max(...glow));
   // Merge equivalent finishes. Material colors are linear in the original glTF.
   const color=base.slice(0,3).map(v=>Math.round(Math.pow(Math.max(0,v),1/2.2)*255)/255);
   const key=[...color.map(v=>Math.round(v*31)),Math.round(rough*7),Math.round(metallic*7),glass?1:bronze?2:0,Math.round(emissive*4)].join(',');
   if(!groups.has(key)) groups.set(key,{color,rough,metallic,style:glass?1:bronze?2:0,emissive,p:[],n:[],ix:[]});
   const g=groups.get(key),remap=new Map();
   for(let k=0;k<indices.length;k+=3) {
    if(id==='district') {
     const a=indices[k]*3,b=indices[k+1]*3,c=indices[k+2]*3;
     const ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2];
     const vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2];
     const area=.5*Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);
     if(area<.004)continue;
     const px=(pos[a]+pos[b]+pos[c])/3,py=(pos[a+1]+pos[b+1]+pos[c+1])/3,pz=(pos[a+2]+pos[b+2]+pos[c+2])/3;
     const nx=(norm[a]+norm[b]+norm[c])/3,ny=(norm[a+1]+norm[b+1]+norm[c+1])/3,nz=(norm[a+2]+norm[b+2]+norm[c+2])/3;
     // Every point in the playable square lies behind these distant triangles.
     const facing=nx*((nx>0?53:-53)-px)+ny*((ny>0?7.2:0)-py)+nz*((nz>0?87:-36)-pz);
     if(facing<-.01)continue;
    }
    // glTF to Unity reflects north; reverse winding to retain outward-facing normals.
    for(const v of [indices[k],indices[k+2],indices[k+1]]){
     if(!remap.has(v)){remap.set(v,g.p.length/3);g.p.push(...pos.slice(v*3,v*3+3));g.n.push(...norm.slice(v*3,v*3+3));}
     g.ix.push(remap.get(v));
    }
   }
   tri+=indices.length/3;
  }
 }
 console.log(id,Math.round(tri)+' triangles');totalTriangles+=tri;
}
for(const [key,g] of groups)if(g.ix.length===0)groups.delete(key);
const chunks=[];function u32(n){let b=Buffer.alloc(4);b.writeUInt32LE(n);chunks.push(b)}function f32(n){let b=Buffer.alloc(4);b.writeFloatLE(n);chunks.push(b)}
u32(0x35434e42);u32(groups.size);
for(const g of groups.values()){
 const n=g.p.length/3,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<g.p.length;i++){let k=i%3;lo[k]=Math.min(lo[k],g.p[i]);hi[k]=Math.max(hi[k],g.p[i])}
 for(const x of [...g.color,g.rough,g.metallic,g.style,g.emissive,...lo,...hi])f32(x);
 u32(n);u32(g.ix.length);
 const bytes=[];
 function delta(value){let q=((value<<1)^(value>>31))>>>0;while(q>127){bytes.push((q&127)|128);q>>>=7;}bytes.push(q);}
 for(let k=0;k<3;k++){
  let previous=0;
  for(let i=0;i<n;i++){
   const q=Math.round((g.p[i*3+k]-lo[k])/Math.max(.000001,hi[k]-lo[k])*65535);
   delta(q-previous);previous=q;
  }
 }
 for(let k=0;k<3;k++)for(let i=0;i<n;i++)bytes.push(Math.max(-127,Math.min(127,Math.round(g.n[i*3+k]*127)))&255);
 let previous=0;for(const q of g.ix){delta(q-previous);previous=q;}
 chunks.push(Buffer.from(bytes));
}
const realTriangles=[...groups.values()].reduce((n,g)=>n+g.ix.length/3,0);
let packed=gzipSync(Buffer.concat(chunks),{level:9});const out=process.argv[2]||'unity/Assets/Resources/Campus.bytes';await mkdir(dirname(out),{recursive:true});await writeFile(out,packed);
console.log(JSON.stringify({groups:groups.size,triangles:realTriangles,raw:Buffer.concat(chunks).length,gzip:packed.length,out}));
