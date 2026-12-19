import { build } from 'esbuild';
import { mkdir, readFile, writeFile, copyFile, stat, readdir, unlink } from 'node:fs/promises';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { createHash } from 'node:crypto';

const env = process.env,
  dir = 'viewer/defense',
  dist = 'dist';
await mkdir('dist/assets', { recursive: true });
const result = await build({
  entryPoints: [dir + '/game.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  outdir: 'dist/assets',
  entryNames: 'defense-[hash]',
  metafile: true,
  legalComments: 'inline',
});
const viewer = Object.keys(result.metafile.outputs)[0].slice(5);
const scene = {
  project: 'muduo-defense',
  title: '木铎防线 · 京师广场',
  commit: env.GITHUB_SHA || 'local',
  run: Number(env.GITHUB_RUN_NUMBER || 0),
  attempt: Number(env.GITHUB_RUN_ATTEMPT || 1),
  viewer,
  modules: [],
};
for (const id of ['hall', 'bell', 'square']) {
  const src = `campus/v2/${id}.glb`;
  const hash = createHash('sha256')
    .update(await readFile(src))
    .update(await readFile(import.meta.filename))
    .digest('hex')
    .slice(0, 14);
  const url = `assets/${id}-${hash}.glb`,
    dest = 'dist/' + url;
  if (!(await stat(dest).catch(() => null))) {
    if (id !== 'bell') await copyFile(src, dest);
    else {
      // Tiny inscriptions and relief are subpixel at the tactical camera distance.
      await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
      const io = new NodeIO()
        .registerExtensions(ALL_EXTENSIONS)
        .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
      const doc = await io.read(src);
      for (const node of doc.getRoot().listNodes())
        if (/篆书|回纹 [12]|贯杆|铎乳|碑记|护栏|题款|严禁翻越/.test(node.getName())) node.dispose();
      await doc.transform(prune());
      await io.write(dest, doc);
    }
  }
  scene.modules.push({ id, url, bytes: (await stat(dest)).size });
}
const html = (await readFile(dir + '/index.html', 'utf8'))
  .replace('__CSS__', await readFile(dir + '/style.css', 'utf8'))
  .replace('__ENTRY__', viewer)
  .replace('__MAP__', JSON.stringify(scene.modules));
await writeFile('dist/index.html', html);
await writeFile('dist/scene.json', JSON.stringify(scene, null, 2));
const current = new Set([viewer, ...scene.modules.map((m) => m.url)]);
for (const file of await readdir('dist/assets')) {
  if (
    /^(defense-[A-Z0-9]+\.js|(hall|square|bell)-[a-f0-9]+\.glb)$/.test(file) &&
    !current.has('assets/' + file)
  )
    await unlink('dist/assets/' + file);
}
console.log(
  scene.title,
  viewer,
  scene.modules.map((m) => m.id + ' ' + Math.round(m.bytes / 1024) + ' KiB').join(' · '),
);
