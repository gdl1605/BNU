// Build only the mist-tape game. The BNU receiver serves flat, immutable ES modules.
import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, unlinkSync } from 'node:fs'
import { join, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'

const src = fileURLToPath(new URL('.', import.meta.url))
const out = 'dist/assets'
mkdirSync(out, {recursive: true})
const contents = file => readFileSync(join(src, file))
const text = file => contents(file).toString('utf8')
const uri = (file, type) => 'data:'+type+';base64,'+contents(file).toString('base64')
const digest = bytes => createHash('sha256').update(bytes).digest('hex').slice(0,24)
const blocks = JSON.parse(text('assets/blocks.json'))
const catalog = {}
let triangles = 0

for (const name of ['grid.dat', ...blocks.map(b=>'blocks/'+b[0])]) {
  const bytes = contents('assets/'+name)
  const raw = gunzipSync(bytes)
  if (name==='grid.dat') {
    if (raw.length!==2048*2304*3) throw Error('Navigation grid dimensions')
  } else {
    let offset=0
    while (offset < raw.length) {
      const vertices=raw.readUInt32LE(offset+24), faces=raw.readUInt32LE(offset+28)
      triangles+=faces
      offset+=36+vertices*8+faces*6+2*(faces%2)
    }
    if (offset!==raw.length) throw Error('Invalid geometry: '+name)
  }
  const js = 'export default "' + bytes.toString('base64') + '";\n'
  const file = 'mesh-'+digest(js)+'.js'
  catalog[name] = './'+file
  writeFileSync(join(out,file), js)
}
const media = Object.fromEntries(['lu','lin'].map(id=>[id,uri('assets/'+id+'.webp','image/webp')]))
const enemies = [0,1,2].map(i=>uri('assets/m'+i+'.webp','image/webp'))

const fight = Object.fromEntries(['hero','brace','plaza'].map(id=>[id,uri('assets/'+id+'.webp','image/webp')]))
// Separate virtual modules keep the combat art out of the title and exploration downloads.
const sheets={fighters:fight, enemies, plan:uri('assets/plan.png','image/png')}
const result = await build({
  plugins: [{name:'game-art',setup(bundle){
    bundle.onResolve({filter:/^art:/},({path})=>({namespace:'game-art',path:path.slice(4)}))
    bundle.onLoad({filter:/.*/,namespace:'game-art'},({path})=>({contents:JSON.stringify(sheets[path]),loader:'json'}))
  }}],
  entryPoints: [join(src,'game.js')], bundle:true, splitting:true, format:'esm',
  target:'es2022', minify:true, legalComments:'inline', outdir:out,
  metafile:true, entryNames:'tape-[hash]', chunkNames:'part-[hash]',
  define: { TAPE_BLOCKS: JSON.stringify(catalog), TAPE_MEDIA: JSON.stringify(media) }
})
const entry = Object.entries(result.metafile.outputs).find(([,info])=>info.entryPoint?.endsWith('game.js'))
const viewer = 'assets/'+basename(entry[0])
const files=new Set([...Object.keys(result.metafile.outputs).map(f=>basename(f)), ...Object.values(catalog).map(f=>basename(f))])
for(const file of readdirSync(out)){
  if(/^(?:tape|part|mesh)-[a-zA-Z0-9]+\.js$/.test(file)&&!files.has(file)) unlinkSync(join(out,file))
}
const scene = {
  project:'mist-tape', title:'北师异闻录 · 第十三声铃', viewer, modules:[],
  commit:process.env.GITHUB_SHA||'local', run:Number(process.env.GITHUB_RUN_NUMBER||0),
  attempt:Number(process.env.GITHUB_RUN_ATTEMPT||1),
  game:{blocks:blocks.length, triangles, resources:Object.values(catalog).map(n=>'assets/'+n.slice(2))}
}
const escape = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let credits = text('credits.html').split('</style>')[1].split('</html>')[0]
credits=credits.replace(/<a href="\.\/(?:credits\/[^"]+|vendor\/LICENSE)">(.+?)<\/a>/g, (a,label)=>{
  const path=a.split('"')[1].slice(2)
  return '<a href="#'+encodeURIComponent(basename(path))+'">'+label+'</a>'
})
for(const path of [...readdirSync(join(src,'credits')).sort().map(n=>'credits/'+n),'vendor/LICENSE']){
  credits+='<h2 id="'+basename(path)+'">'+basename(path)+'</h2><pre>'+escape(text(path))+'</pre>'
}
const css = (text('style.css')+'\n'+text('battle.css')).replace('assets/tape.woff2',uri('assets/tape.woff2','font/woff2'))
    .replaceAll('url(assets/cover.webp)','var(--cover)')
const html = text('index.html')
    .replace(/<link rel="preload"[^>]+><link rel="stylesheet"[^>]+>/,()=>'<style>:root{--cover:url('+uri('assets/cover.webp','image/webp')+')}'+css+'</style>')
    .replace('src="./game.js"','src="'+viewer+'"')
    .replace('href="credits.html"','href="#credits"')
    .replace('</body>',()=>'<dialog id="credits"><form method="dialog"><button>关闭 ×</button></form>'+credits+'</dialog></body>')
if (/assets\/[^'\x22() ]+\.(webp|woff2|png)/.test(html)) throw Error('Unbundled page asset')
if(!html.includes('src="'+viewer+'"')||!html.includes('--cover:url(data:'))throw Error('Page template changed')
writeFileSync('dist/index.html',html)
writeFileSync('dist/scene.json',JSON.stringify(scene,null,2))
if(process.argv.includes('--preview')){
  mkdirSync('output/review',{recursive:true})
  copyFileSync('dist/scene.json','output/review/scene.json')
  for(const name of readdirSync(join(src,'review')))copyFileSync(join(src,'review',name),'output/review/'+name)
}
console.log('mist-tape:',blocks.length,'blocks,',triangles,'triangles, entry',viewer)
