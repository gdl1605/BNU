// Geometry is stored once per Blender prototype. Each repeated node uses glTF GPU instances.
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {Document, NodeIO} from '@gltf-transform/core';
import {EXTMeshGPUInstancing, KHRMeshQuantization, EXTMeshoptCompression} from '@gltf-transform/extensions';
import {MeshoptEncoder} from 'meshoptimizer/encoder';

const base = '.cache/v2/geometry/', output = 'campus/v2/';
mkdirSync(output, {recursive:true});
const shaders = JSON.parse(readFileSync(base+'materials.json'));
const catalog = JSON.parse(readFileSync(base+'layers.json'));
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions([EXTMeshGPUInstancing, KHRMeshQuantization, EXTMeshoptCompression])
  .registerDependencies({'meshopt.encoder': MeshoptEncoder});
const modules = [];
for (const [id, {entries, ...metrics}] of Object.entries(catalog)) {
  const doc = new Document(), scene = doc.createScene(id), buffer = doc.createBuffer();
  doc.getRoot().getAsset().copyright = 'Xiang-Sanshan · bnu-jingshi-blender v2.0.0 · CC BY 4.0';
  doc.createExtension(EXTMeshoptCompression).setRequired(true);
  const attr = (type, array) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
  const materials = new Map(), images = new Map();
  const getMaterial = (name,uv) => {
    const data = shaders[name];
    const {color,metal,rough,emission,transmission,ior,nodes} = data;
    const image = data.images?.[0];
    const key = name + (image && uv ? ':UV' : '');
    if (materials.has(key)) return materials.get(key);
    const mat = doc.createMaterial(name).setDoubleSided(true)
      .setBaseColorFactor(color.map(v=>Math.min(1,Math.max(0,v))))
      .setMetallicFactor(metal).setRoughnessFactor(rough).setEmissiveFactor(emission)
      .setExtras({transmission,ior,images:data.images,procedural:nodes?.filter(n=>n.startsWith('TEX_'))});
    if (color[3]<1) mat.setAlphaMode('BLEND');
    if (image && uv) {
      if (!images.has(image)) {
        const jpeg = image.endsWith('.jpg');
        const bytes = readFileSync((jpeg ? output+'views/' : base)+image+(jpeg?'':'.png'));
        images.set(image,doc.createTexture(image).setMimeType(jpeg?'image/jpeg':'image/png').setImage(bytes));
      }
      mat.setBaseColorTexture(images.get(image));
      if (image.includes('五星旗')) mat.setBaseColorFactor([1,1,1,1]);
    }
    materials.set(key,mat);
    return mat;
  };
  doc.createExtension(KHRMeshQuantization).setRequired(true);
  for (const {name, file, count, poses, groups, uv} of entries) {
    const {buffer:bytes,byteOffset:start} = readFileSync(base+file);
    const pos = attr('VEC3',new Float32Array(bytes,start,count*3));
    const packed = new Int8Array(bytes,start+count*12,count*4);
    const normal = new Int8Array(count*3);
    for (let i=0;i<count;i++) {
      normal[3*i] = packed[i*4];
      normal[3*i+1] = packed[i*4+1];
      normal[3*i+2] = packed[i*4+2];
    }
    const normals = attr('VEC3',normal).setNormalized(true);
    const coords = uv && attr('VEC2',new Float32Array(bytes,start+count*16,count*2));
    let offset = start+count*(uv?24:16);
    const mesh = doc.createMesh(name);
    for (const [material,faces] of groups) {
      const primitive = doc.createPrimitive().setMaterial(getMaterial(material,uv))
        .setAttribute('POSITION',pos).setAttribute('NORMAL',normals)
        .setIndices(attr('SCALAR',new Uint32Array(bytes,offset,faces*3)));
      if (coords) primitive.setAttribute('TEXCOORD_0',coords);
      offset += faces*12;
      mesh.addPrimitive(primitive);
    }
    const node = doc.createNode(name).setMesh(mesh);
    if (poses.length === 1) {
      const p = poses[0];
      node.setTranslation(p.slice(0,3)).setRotation(p.slice(3,7)).setScale(p.slice(7));
    } else {
      const batch = doc.createExtension(EXTMeshGPUInstancing).setRequired(true).createInstancedMesh();
      for (const [key, a, b] of [['TRANSLATION',0,3],['ROTATION',3,7],['SCALE',7,10]]) {
        batch.setAttribute(key, attr('VEC'+(b-a), Float32Array.from(poses.flatMap(p=>p.slice(a,b)))));
      }
      node.setExtension('EXT_mesh_gpu_instancing', batch);
    }
    scene.addChild(node);
  }
  const glb = await io.writeBinary(doc);
  writeFileSync(output+id+'.glb', glb);
  console.log(id, metrics.sourceTriangles, glb.length);
  modules.push({id:'v2/'+id, ...metrics, materials:materials.size, textures:[...images.keys()]});
}
writeFileSync(output+'layers.json', JSON.stringify(modules, null, 2)+'\n');
