// Keep the original browser layer IDs and loading policy, even when several members edit one GLB.
import {readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS, EXTMeshoptCompression} from '@gltf-transform/extensions';
import {dedup, getBounds, getGLPrimitiveCount, mergeDocuments, prune, simplify, unpartition, weld} from '@gltf-transform/functions';
import {MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier} from 'meshoptimizer';

const [action, input, output, ratio] = process.argv.slice(2);
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder
});
const doc = await io.read(input);
const root = doc.getRoot(), scene = root.listScenes()[0];

function counts() {
  let triangles = 0, sourceTriangles = 0;
  scene.traverse(node => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const faces = mesh.listPrimitives().reduce((sum, p) => sum + getGLPrimitiveCount(p), 0);
    const instances = node.getExtension('EXT_mesh_gpu_instancing');
    triangles += faces * (instances ? instances.listAttributes()[0].getCount() : 1);
    sourceTriangles += faces;
  });
  return {triangles, sourceTriangles};
}

if (action === 'preview') {
  const before = counts().triangles;
  await doc.transform(dedup(), prune(), weld(),
    simplify({simplifier: MeshoptSimplifier, ratio: Number(ratio), error: .002}), prune());
  console.log(output, before, '→', counts().triangles, '三角面');
} else {
  const {regions, bounds} = JSON.parse(readFileSync(0, 'utf8'));
  const originals = new Map(scene.listChildren().map(node => [node.getName(), node]));
  for (const region of regions) {
    const {id, replaces} = region;
    for (const name of replaces) {
      const node = originals.get(name);
      if (!node) throw Error(id + ' 在 ' + input + ' 找不到原对象 ' + name);
      scene.removeChild(node);
    }
    const part = await io.read(join(dirname(input), 'regions', id, 'preview.glb'));
    const imported = mergeDocuments(doc, part).get(part.getRoot().listScenes()[0]);
    const group = doc.createNode('BNU / ' + id);
    for (const child of imported.listChildren()) group.addChild(child);
    scene.addChild(group);
    imported.dispose();
    // getBounds only sees prototypes for instanced trees. Retain the original instance extent.
    const {min, max} = getBounds(group);
    region.bounds = [[min[0], -max[2], min[1]], [max[0], -min[2], max[1]]];
    for (let i = 0; i < 3; i++) {
      bounds[0][i] = Math.min(bounds[0][i], region.bounds[0][i]);
      bounds[1][i] = Math.max(bounds[1][i], region.bounds[1][i]);
    }
  }
  await doc.transform(prune({keepAttributes: true, keepSolidTextures: true}), unpartition());
  const metrics = {...counts(), regions, bounds, materials: root.listMaterials().length,
    textures: root.listTextures().map(t => t.getName())};
  writeFileSync(output.replace(/\.glb$/, '.json'), JSON.stringify(metrics));
  console.log(scene.getName(), regions.map(r => r.id).join(' + '), metrics.triangles, '三角面');
}
doc.createExtension(EXTMeshoptCompression).setRequired(true);
await io.write(output, doc);
