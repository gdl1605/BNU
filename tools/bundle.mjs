import {build} from 'esbuild';
import {basename} from 'node:path';

const result = await build({
  entryPoints: ['viewer/main.js'], bundle: true, minify: true, format: 'esm',
  entryNames: 'viewer-[hash]', target: 'es2022', outdir: process.argv[2],
  loader: {'.wav': 'binary'},
  metafile: true, legalComments: 'inline'
});
const entry = Object.entries(result.metafile.outputs).find(([, item]) => item.entryPoint);
console.log(basename(entry[0]));
