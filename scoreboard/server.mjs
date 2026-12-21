// Node 22.13+; the browser game and the loopback-only operator UI have separate listeners.
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync, mkdirSync, readdirSync, realpathSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { isIP } from 'node:net';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import worker from './worker/index.js';

const base = fileURLToPath(new URL('.', import.meta.url));
const maxBody = 2048;
const routes = new Map([
  ['/api/health',['GET']], ['/api/room',['POST']], ['/api/board',['GET']],
  ['/api/run',['POST','DELETE']], ['/api/finish',['POST']]
]);
const loopback = '127.0.0.1';

function migrate(sql) {
  sql.exec('PRAGMA busy_timeout=3000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA trusted_schema=OFF;');
  sql.exec('BEGIN IMMEDIATE');
  try {
    sql.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, digest TEXT NOT NULL, applied_at INTEGER NOT NULL)');
    const saved = new Map(sql.prepare('SELECT name,digest FROM schema_migrations').all().map(row=>[row.name,row.digest]));
    const path = join(base,'drizzle');
    const files = readdirSync(path).filter(name=>/^\d{4}_[\w-]+\.sql$/.test(name)).sort();
    if (!files.length || [...saved.keys()].some(name=>!files.includes(name))) throw Error('Missing migration file');
    for (const name of files) {
      const source = readFileSync(join(path,name),'utf8');
      const digest = createHash('sha256').update(source).digest('hex');
      if (saved.has(name)) {
        if (saved.get(name)!==digest) throw Error('Applied migration was modified: '+name);
        continue;
      }
      sql.exec(source);
      sql.prepare('INSERT INTO schema_migrations(name,digest,applied_at) VALUES(?,?,?)').run(name,digest,Date.now());
    }
    sql.exec('COMMIT');
  } catch (error) {
    sql.exec('ROLLBACK');
    throw error;
  }
}

// Only the subset used by the game is implemented. All player data stays in SQL parameters.
function storage(sql) {
  return {
    prepare(query) {
      const statement = sql.prepare(query);
      return {bind(...args) {
        return {
          async first() {return statement.get(...args) ?? null;},
          async run() {return {meta:{changes:Number(statement.run(...args).changes)}};},
          async all() {return {results:statement.all(...args)};}
        };
      }};
    }
  };
}

function send(res,status,data) {
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});
  res.end(JSON.stringify(data));
}
function refuse(res,status,error) { send(res,status,{ok:false,error}); }
function sameOrigin(req,admin) {
  const {host,origin} = req.headers;
  if (!host) return false;
  if (admin && !/^(127\.0\.0\.1|localhost)(:\d{1,5})?$/i.test(host)) return false;
  const site = req.headers['sec-fetch-site'];
  if (site && site !== 'same-origin' && site !== 'none') return false;
  const proto = !admin && req.headers['x-forwarded-proto']==='https' ? 'https' : 'http';
  return origin === undefined || origin === proto+'://'+host;
}

async function payload(req,res) {
  const chunks = [];
  let length = 0;
  if (Number(req.headers['content-length'] || 0) <= maxBody) {
    for await (const chunk of req.iterator({destroyOnReturn:false})) {
      length += chunk.length;
      if (length > maxBody) break;
      chunks.push(chunk);
    }
    if (length <= maxBody) return Buffer.concat(chunks,length);
  }
  req.resume();
  res.setHeader('Connection','close');
  refuse(res,413,'payload_too_large');
  return null;
}

function listener({sql,DB,admin,localSecret,cliSecret,adminPage}) {
  async function handle(req,res) {
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    res.setHeader('X-Frame-Options','DENY');
    if (!sameOrigin(req,admin)) return refuse(res,403,'origin_denied');
    const path = req.url.split('?')[0];
    const headers = new Headers();
    headers.set('Content-Type',req.headers['content-type']||'');
    let apiPath = req.url, secret;
    if (admin) {
      res.setHeader('Content-Security-Policy',"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; connect-src 'self'; img-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'");
      if (path==='/' && req.method==='GET') {
        res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
        return res.end(adminPage);
      }
      if (req.method!=='POST') return refuse(res,404,'not_found');
      if (req.url==='/manage') {
        if (!req.headers.origin) return refuse(res,403,'origin_denied');
        secret = localSecret;
        headers.set('Authorization','Bearer '+secret);
      } else if (req.url==='/api/admin' && cliSecret && !req.headers.origin && !req.headers['sec-fetch-site']) {
        secret = cliSecret;
        headers.set('Authorization',req.headers.authorization||'');
      } else return refuse(res,404,'not_found');
      apiPath = '/api/admin';
      headers.set('cf-connecting-ip',loopback);
    } else {
      if (!routes.get(path)?.includes(req.method)) return refuse(res,404,'not_found');
      if (path==='/api/health') {
        sql.prepare('SELECT 1 FROM race_rooms LIMIT 1').get();
        sql.prepare('SELECT 1 FROM runs LIMIT 1').get();
        return send(res,200,{ok:true,version:6,rooms:true,leaderboard:true});
      }
      // Both listeners bind to loopback. The local reverse proxy must set X-Real-IP
      // from the actual remote address; never forward a client-supplied value.
      const source = req.headers['x-real-ip'];
      headers.set('cf-connecting-ip',isIP(source||'') ? source : req.socket.remoteAddress);
    }
    const body = req.method==='GET' ? undefined : await payload(req,res);
    if (body===null) return;
    const input = new Request('http://game.local'+apiPath,{method:req.method,headers,body});
    const response = await worker.fetch(input,{DB,ADMIN_TOKEN:secret});
    const out = Buffer.from(await response.arrayBuffer());
    // These endpoints are same-origin only, including error responses.
    res.writeHead(response.status,{'Content-Type':'application/json; charset=utf-8'});
    res.end(out);
  }
  const server = createServer({requestTimeout:12000,headersTimeout:8000,keepAliveTimeout:5000},(req,res)=>{
    handle(req,res).catch(error=>{
      // Never log request bodies, player names or bearer credentials.
      if (req.aborted || res.destroyed) return;
      console.error('crow-dash request failed',error.code || error.name);
      if (!res.headersSent) refuse(res,503,'storage_unavailable');
      else res.destroy();
    });
  });
  server.maxHeadersCount = 64;
  return server;
}

function port(value) {
  if (!/^\d+$/.test(String(value)) || Number(value)>65535) throw Error('Invalid listening port');
  return Number(value);
}
function listen(server,value) {
  return new Promise((done,fail)=>{
    server.once('error',fail);
    server.listen(port(value),loopback,()=>{
      server.off('error',fail);
      done('http://'+loopback+':'+server.address().port);
    });
  });
}
export async function startService(options=process.env) {
  const dataDir = resolve(options.DATA_DIR || join(base,'data'));
  const cliSecret = options.ADMIN_TOKEN;
  if (cliSecret && !/^[\x21-\x7E]{32,512}$/.test(cliSecret))
    throw Error('ADMIN_TOKEN must have 32–512 printable ASCII characters without spaces, or be unset');
  const adminPage = readFileSync(join(base,'admin.html'));
  mkdirSync(dataDir,{recursive:true,mode:0o700});
  const sql = new DatabaseSync(join(dataDir,'crow-dash.sqlite'));
  const servers = [];
  let closing;
  function close() {
    return closing ??= Promise.all(servers.map(s=>new Promise(done=>s.close(done)))).then(()=>sql.close());
  }
  try {
    migrate(sql);
    const DB = storage(sql);
    servers.push(listener({sql,DB,admin:false}),
      listener({sql,DB,admin:true,localSecret:randomBytes(32).toString('hex'),cliSecret,adminPage}));
    const adminURL = await listen(servers[1],options.ADMIN_PORT ?? 2087);
    const publicURL = await listen(servers[0],options.PUBLIC_PORT ?? options.PORT ?? 2086);
    return {publicURL,adminURL,close};
  } catch (error) {
    await close();
    throw error;
  }
}

if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1])===fileURLToPath(import.meta.url)) {
  process.umask(0o077);
  const service = await startService();
  console.log('Game API',service.publicURL,'· Local management',service.adminURL);
  for (const signal of ['SIGINT','SIGTERM']) process.once(signal,()=>service.close());
}
