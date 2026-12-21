// Node 22+ maintenance client. Secrets stay in the process environment.
const [action,...args]=process.argv.slice(2);
const usage=`用法  node scripts/admin.mjs <操作>
  stats
  list [--nick 昵称] [--mode classic|angel|history|late] [--order best] [--id 局号]
  blocked [--nick 昵称]
  audit
  hide <局号> <原因>
  restore <局号> <原因>
  block <昵称> <原因>
  unblock <昵称> <原因>
list / blocked / audit 支持 --limit 30 --offset 0。
使用环境变量 ADMIN_TOKEN。SCORE_URL 仅接受本机地址，默认连接 127.0.0.1:2087。`;
function stop(message){ console.error(message); process.exit(1); }
if(!action || action==='--help'){console.log(usage);process.exit(0);}
const payload={action};
if(['hide','restore','block','unblock'].includes(action)){
 if(args.length!==2||!args[1].trim()) stop(usage);
 payload[action==='hide'||action==='restore'?'id':'nick']=args[0];
 payload.reason=args[1];
} else if(['list','audit','stats','blocked'].includes(action)) {
 const options=['limit','offset'];
 if(action==='list') options.push('mode','order','id','nick');
 if(action==='blocked') options.push('nick');
 for(let i=0;i<args.length;i+=2) {
  if(!args[i].startsWith('--')||args[i+1]==null) stop(usage);
  const key=args[i].slice(2);
  if(!options.includes(key) || action==='stats') stop(usage);
  payload[key]=['limit','offset'].includes(key) ? Number(args[i+1]) : args[i+1];
 }
} else stop(usage);
const secret=process.env.ADMIN_TOKEN;
if(!secret||secret.length<32) stop('请先在本地环境中设置 ADMIN_TOKEN。');
const target=process.env.SCORE_URL||'http://127.0.0.1:2087';
if(!/^https?:\/\/(?:127\.0\.0\.1|localhost|\[::1\])(?::[0-9]{1,5})?\/?$/i.test(target)) stop('仅接受本机管理地址，远程维护请先建立 SSH 转发。');
let endpoint;
try {endpoint=new URL('/api/admin',target);} catch {stop('管理地址无效。');}
try {
 const response=await fetch(endpoint,{method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),
  headers:{'Content-Type':'application/json',Authorization:'Bearer '+secret},body:JSON.stringify(payload)});
 const result=await response.json();
 if(!response.ok) stop('管理操作失败 '+response.status+' '+(result.error||''));
 console.log(JSON.stringify(result,null,2));
} catch { stop('管理服务连接失败。请检查地址或使用只读查询核对操作结果。'); }
