// Build a lightweight game map from the same campus sources as the tour.
import {Document, NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {join, mergeDocuments, meshopt, prune, simplify, unpartition, weld} from '@gltf-transform/functions';
import {MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier} from 'meshoptimizer';

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder});
const map = new Document();
const scene = map.createScene('京师广场');
map.getRoot().getAsset().copyright = 'Adapted from Xiang-Sanshan · bnu-jingshi-blender v2.0.0 · CC BY 4.0';

for (const id of ['square', 'hall', 'bell', 'district']) {
  const source = await io.read('campus/v2/' + id + '.glb');
  const layer = source.getRoot().listScenes()[0];
  for (const node of layer.listChildren()) {
    const name = node.getName();
    // The drill takes place on the plaza. Keep its skyline and omit interiors and fine inscriptions.
    if ((id === 'district' && !/^(英东楼|京师大厦|教十楼|教二楼)/.test(name)) ||
        (id === 'hall' && /窗内|室内|内芯|窗帘|窗套|披水|采光顶|方胜纹|灯管|叶脉/.test(name)) ||
        (id === 'bell' && /锤揲篆书|风化笔痕|严禁翻越/.test(name)) ||
        (id === 'square' && /旗绸|国旗杆|散落的叶片/.test(name))) layer.removeChild(node);
  }
  if (id === 'district') {
    for (const mesh of source.getRoot().listMeshes()) {
      for (const part of mesh.listPrimitives()) {
        if (/窗套|机外板|压顶|外机扇|深色框|旧锌皮/.test(part.getMaterial().getName())) mesh.removePrimitive(part);
      }
    }
  }
  await source.transform(prune(), weld(), simplify({
    simplifier: MeshoptSimplifier, ratio: id === 'square' ? .55 : .16, error: .006
  }), join());
  const copy = mergeDocuments(map, source).get(layer);
  for (const child of copy.listChildren()) scene.addChild(child);
  copy.dispose();
}
await map.transform(unpartition(), prune(), meshopt({
  encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16
}));
await io.write(process.argv[2], map);
