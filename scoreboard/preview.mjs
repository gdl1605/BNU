// Local integration demo. Exposes no files except the game HTML and its bundle.
import { build } from 'esbuild';
import { createServer, request } from 'node:http';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startService } from './server.mjs';

const root=fileURLToPath(new URL('../viewer/',import.meta.url));
const {outputFiles:[bundle]}=await build({
  entryPoints:[join(root,'main.js')],bundle:true,minify:true,format:'esm',target:'es2022',write:false
});
const css=await readFile(join(root,'style.css'),'utf8');
const page=(await readFile(join(root,'index.html'),'utf8'))
  .replace('__CSS__',()=>css).replace('__ENTRY__','play.js');
const dir=await mkdtemp(join(tmpdir(),'bnu-crow-dash-'));
const service=await startService({DATA_DIR:dir,PUBLIC_PORT:0,ADMIN_PORT:0});
const web=createServer((req,res)=>{
  const host='127.0.0.1:'+web.address().port;
  if(req.headers.host!==host) { res.writeHead(403); return res.end(); }
  const url=req.url;
  if(url.startsWith('/api/')) {
    const proxy=request(service.publicURL+url,{method:req.method,headers:{
      host,'content-type':req.headers['content-type']||'',
      ...(req.headers.origin ? {origin:req.headers.origin}:{}),
    }},response=>{res.writeHead(response.statusCode,response.headers);response.pipe(res);});
    proxy.on('error',()=>{res.writeHead(502);res.end();});
    req.pipe(proxy);
    return;
  }
  if (!['/','/play.js'].includes(url)) {res.writeHead(404);return res.end();}
  res.writeHead(200,{'Content-Type':(url==='/'?'text/html':'text/javascript')+'; charset=utf-8'});
  res.end(url==='/'?page:bundle.contents);
});
web.listen(0,'127.0.0.1',()=>console.log('游戏 http://127.0.0.1:'+web.address().port+'/\n管理 '+service.adminURL+'/'));
async function stop() {
  web.close();
  await service.close();
  await rm(dir,{recursive:true,force:true});
}
for (const signal of ['SIGINT','SIGTERM']) process.once(signal,stop);
