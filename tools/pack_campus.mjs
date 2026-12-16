// Geometry is stored once per Blender prototype. Each repeated node uses glTF GPU instances.
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {Document, NodeIO} from '@gltf-transform/core';
import {EXTMeshGPUInstancing, EXTMeshoptCompression} from '@gltf-transform/extensions';
import {MeshoptEncoder} from 'meshoptimizer/encoder';

const base = '.cache/v2/geometry/', output = 'campus/v2/';
mkdirSync(output, {recursive:true});
const catalog = JSON.parse(readFileSync(base+'layers.json'));
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions([EXTMeshGPUInstancing, EXTMeshoptCompression])
  .registerDependencies({'meshopt.encoder': MeshoptEncoder});
const modules = [];
for (const [id, {entries, ...metrics}] of Object.entries(catalog)) {
  const doc = new Document(), scene = doc.createScene(id), buffer = doc.createBuffer();
  doc.getRoot().getAsset().copyright = 'Xiang-Sanshan · bnu-jingshi-blender v2.0.0 · CC BY 4.0';
  doc.createExtension(EXTMeshoptCompression).setRequired(true);
  const mat = doc.createMaterial().setDoubleSided(true).setMetallicFactor(0).setRoughnessFactor(.86);
  const attr = (type, array) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
  for (const {name, file, count, faces, poses} of entries) {
    const {buffer: bytes, byteOffset: start} = readFileSync(base+file);
    const primitive = doc.createPrimitive().setMaterial(mat)
      .setAttribute('POSITION',attr('VEC3', new Float32Array(bytes, start, count*3)))
      .setAttribute('COLOR_0',attr('VEC4', new Uint8Array(bytes, start+count*12, count*4)).setNormalized(true))
      .setIndices(attr('SCALAR', new Uint32Array(bytes, start+count*16, faces*3)));
    const node = doc.createNode(name).setMesh(doc.createMesh().addPrimitive(primitive));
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
  modules.push({id:'v2/'+id, ...metrics});
}
writeFileSync(output+'layers.json', JSON.stringify(modules, null, 2)+'\n');
