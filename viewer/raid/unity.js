// The landing page embeds only the game URLs. The campus viewer and its full
// manifest are loaded exclusively by the campus routes.
const $ = id => document.getElementById(id);
const resources = JSON.parse($('raid-resources').textContent);
const params = new URLSearchParams(location.search);
const mode = params.get('mode');
const game = !params.has('shot') && !params.has('region') &&
  (mode === null || mode === 'unity' || mode === 'arena');

if (game) {
  document.body.classList.add('in-game');
  $('raid').hidden = false;
  play().catch(error => {
    console.error(error);
    $('load').querySelector('span').textContent = '载入中断';
    $('load').querySelector('small').textContent = error.message;
    $('deploy').hidden = false;
    $('deploy').onclick = () => location.reload();
  });
} else {
  await import(new URL(resources.gallery,document.baseURI));
}

async function readCover(field) {
  const response = await fetch(resources.cover,{priority:'high'});
  if (!response.ok) throw Error('封面 HTTP ' + response.status);
  field.coverBytes = new Uint8Array(await response.arrayBuffer());
  $('art').src = URL.createObjectURL(new Blob([field.coverBytes], {type:'image/jpeg'}));
}

async function play() {
  const arena = mode === 'arena';
  document.title = arena ? '木铎竞技场 · BNU' : '京师回收线 · Unity';
  const lobby = $('lobby'), field = $('field'), load = $('load');
  const phase = load.querySelector('span'), amount = load.querySelector('b');
  function progress(fraction) {
    load.style.setProperty('--loaded',fraction);
    amount.textContent = Math.floor(fraction*100) + '%';
  }
  if (arena) {
    lobby.querySelector('h1').textContent = '木铎竞技场';
    lobby.querySelector('.mission').textContent = '争夺核心，三局两胜。';
    lobby.querySelector('ol').hidden = true;
    load.querySelector('small').textContent = '蓝方 WASD + F / G　·　橙方方向键 + K / L';
  }

  const {loader,streams,bytes} = resources.player;
  let received = 0;
  const moduleAt = path => import(new URL(path,document.baseURI));
  // Keep the order of each Brotli stream while different streams download together.
  async function piece(path) {
    const {default:encoded} = await moduleAt(path);
    received += encoded.length;
    progress(.84*received/bytes);
    phase.textContent = '载入战区　' + (received/1e6).toFixed(1) + ' / ' + (bytes/1e6).toFixed(1) + ' MB';
    const binary = atob(encoded);
    const chunk = new Uint8Array(binary.length);
    for (let i=0;i<binary.length;i++) chunk[i] = binary.charCodeAt(i);
    return chunk;
  }
  const cover = readCover(field);
  const player = moduleAt(loader);
  const parts = Object.entries(streams).map(async ([key,paths]) => {
    const data = await Promise.all(paths.map(piece));
    return [key+'Url',URL.createObjectURL(new Blob(data,{type:'application/octet-stream'}))];
  });
  const [{createUnityInstance}, urls] = await Promise.all([player, Promise.all(parts), cover]);
  field.width = innerWidth;
  field.height = innerHeight;
  phase.textContent = '进入战区';
  await createUnityInstance(field,{
    ...Object.fromEntries(urls), companyName:'BNU Parallel',productName:'Jingshi',
    productVersion:'1.0',autoSyncPersistentDataPath:true,devicePixelRatio:Math.min(devicePixelRatio,1.5)
  }, fraction => progress(.84+.16*fraction));
  lobby.hidden = true;
  field.focus();
  for (const [,url] of urls) URL.revokeObjectURL(url);
  URL.revokeObjectURL($('art').src);
}
