// Keep the campus project's four authored No. 2 Teaching Building objects.
// See LICENSES.md for attribution. Uses the package lock at the BNU root.
import { fileURLToPath } from 'node:url';
import { NodeIO, getBounds } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize, join, prune, weld } from '@gltf-transform/functions';
import { MeshoptDecoder } from 'meshoptimizer';
const target = process.argv[2];
if (!target) throw new Error('Pass a path for a temporary GLB outside the Godot project.');
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(fileURLToPath(new URL('../../../campus/v2/district.glb', import.meta.url)));
const root = doc.getRoot();
root.setDefaultScene(root.listScenes()[0]);
for (const n of root.listNodes()) {
  if (!n.getName().startsWith('教二楼 | ')) n.dispose();
}
if (root.listNodes().length !== 4) throw new Error('Review the source model selection.');
for (const e of root.listExtensionsUsed()) if (e.extensionName==='EXT_meshopt_compression') e.dispose();
await doc.transform(prune(), dequantize(), weld());
const origin = [115, 0, -78];
for (const node of root.listNodes()) {
  node.setTranslation(node.getTranslation().map((v,i) => v - origin[i]));
}
await doc.transform(join(), prune());
console.log(getBounds(root.listScenes()[0]));
await io.write(target, doc);
