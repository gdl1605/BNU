// Regenerate the courtyard sculpture with the repository's pinned Node dependencies.
// Source: Xiang-Sanshan · bnu-jingshi-blender v2.0.0 (CC BY 4.0). See LICENSES.md.
import { fileURLToPath } from 'node:url';
import { NodeIO, getBounds } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize, join, prune, weld, compactPrimitive } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';

const source = new URL('../../../campus/v2/bell.glb', import.meta.url);
const target = process.argv[2];
if (!target) throw new Error('Provide a path for the intermediate GLB outside the project.');
await Promise.all([MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(fileURLToPath(source));
const root = doc.getRoot();
root.setDefaultScene(root.listScenes()[0]);
const nodes = root.listNodes();
if (nodes.length !== 29 || !nodes[15].getName().includes('锤揲篆书'))
  throw new Error('Unexpected source model. Check the object list before baking.');
for (const [i, node] of nodes.entries()) {
  // Remove the square, base and railings. Keep the relief and the rear inscription.
  if (i > 15 && i !== 22) node.dispose();
}
for (const ext of root.listExtensionsUsed()) {
  if (ext.extensionName === 'EXT_meshopt_compression') ext.dispose();
}
await doc.transform(prune(), dequantize(), weld());
let count = 0;
for (const node of root.listNodes()) {
  const mesh = node.getMesh();
  for (const prim of mesh.listPrimitives()) {
    const index = prim.getIndices();
    const pos = prim.getAttribute('POSITION').getArray();
    const before = index.getCount() / 3;
    const targetFaces = before > 500000 ? 22000 : before > 30000 ? 5000 : 1800;
    if (before > targetFaces) {
      const [indices] = MeshoptSimplifier.simplify(Uint32Array.from(index.getArray()),
          pos, 3, targetFaces * 3, 0.002, ['Permissive']);
      index.setArray(indices);
      compactPrimitive(prim);
    }
    count += prim.getIndices().getCount() / 3;
  }
}
const { min, max } = getBounds(root.listScenes()[0]);
const scale = 2.56 / (max[1] - min[1]);
const center = [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2];
for (const node of root.listNodes()) {
  node.setTranslation(node.getTranslation().map((n,i) => (n - center[i]) * scale));
  node.setScale(node.getScale().map(n => n * scale));
}
await doc.transform(join(), prune());
console.log('Courtyard bell:', count, 'triangles', getBounds(root.listScenes()[0]));
await io.write(target, doc);
