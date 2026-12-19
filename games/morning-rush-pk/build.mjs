/** Emit the same static site for standalone previews and the BNU project branch. */
import {build} from 'esbuild';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {basename, resolve, join} from 'node:path';

const source = fileURLToPath(new URL('./', import.meta.url));
const out = resolve(source, '../..', process.argv[2] || 'dist/morning-rush-pk');
const assets = join(out, 'assets');
await mkdir(assets, {recursive: true});
const result = await build({
  entryPoints: [join(source, 'main.js')], bundle: true, minify: true, format: 'esm',
  target: 'es2022', entryNames: 'viewer-[hash]', outdir: assets, legalComments: 'inline',
  metafile: true,
});
const [entry] = Object.entries(result.metafile.outputs).find(([, info]) => info.entryPoint);
const scene = {
  project: 'morning-rush-pk', title: '早八！快跑 · 双人 PK', viewer: `assets/${basename(entry)}`, modules: [],
  commit: process.env.GITHUB_SHA || 'local', run: Number(process.env.GITHUB_RUN_NUMBER || 0),
  attempt: Number(process.env.GITHUB_RUN_ATTEMPT || 1),
};
const css = await readFile(join(source, 'style.css'), 'utf8');
const html = (await readFile(join(source, 'index.html'), 'utf8'))
  .replace(/\s*<script type="importmap">[\s\S]*?<\/script>/, '')
  .replace('<link rel="stylesheet" href="./style.css">', () => `<style>${css}</style>`)
  .replace('src="./main.js"', `src="${scene.viewer}"`);
if (!html.includes(`src="${scene.viewer}"`) || !html.includes('<style>') || html.includes('node_modules/')) {
  throw new Error('游戏入口未正确打包');
}
await writeFile(join(out, 'index.html'), html);
await writeFile(join(out, 'scene.json'), JSON.stringify(scene, null, 2) + '\n');
console.log(`Morning Rush PK: ${out} · ${scene.viewer}`);
