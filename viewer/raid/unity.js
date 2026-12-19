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

  field.fieldMenu = installFieldPanel(field);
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

function installFieldPanel(canvas) {
  const panel = $('field-panel'), proceed = $('fp-continue'), leave = $('fp-leave');
  const audio = $('fp-sound'), look = $('fp-look'), ads = $('fp-ads');
  const tabs = [...panel.querySelectorAll('[role=tab]')];
  const events = [];
  let pause = false;
  function page(active) {
    tabs.forEach(tab => {
      tab.setAttribute('aria-selected', String(tab === active));
      $(tab.getAttribute('aria-controls')).hidden = tab !== active;
    });
  }
  tabs.forEach((tab,index) => {
    tab.onclick = () => page(tab);
    tab.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const other = tabs[1-index];
      page(other);
      other.focus();
    };
  });
  function update(slider, value) {
    slider.value = value;
    const v = Number(slider.value), text = (v/100).toFixed(2)+'×';
    slider.style.setProperty('--at', (v-10)/2.9+'%');
    slider.closest('.fp-setting').querySelector('output').textContent = text;
    slider.setAttribute('aria-valuetext', text);
  }
  [look,ads].forEach((slider,i) => {
    const send = () => events.push((i+1)*1000 + Number(slider.value));
    slider.oninput = () => update(slider,slider.value);
    slider.onchange = send;
    for (const step of [-1,1]) {
      const button = step<0 ? slider.previousElementSibling : slider.nextElementSibling;
      button.onclick = () => {
        update(slider,Number(slider.value)+step*5);
        send();
      };
    }
  });
  $('fp-reset').onclick = () => {
    update(look,100);update(ads,100);
    events.push(4);
  };
  audio.onclick = () => {
    audio.setAttribute('aria-checked', String(audio.getAttribute('aria-checked')==='false'));
    events.push(3);
  };
  function resume() {
    canvas.focus({preventScroll:true});
    if(pause && !document.pointerLockElement) canvas.requestPointerLock?.()?.catch?.(()=>{});
    events.push(1);
  }
  proceed.onclick = resume;
  leave.onclick = () => events.push(2);
  document.addEventListener('keydown', e => {
    if(panel.hidden) return;
    if (e.key==='Escape' || e.code==='KeyP') {
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat) resume();
    }
    if (e.key==='Tab') {
      const controls = [...panel.querySelectorAll('button,input,a')].filter(el=>el.getClientRects().length);
      const i=controls.indexOf(document.activeElement);
      if (i<0 || (i===0 && e.shiftKey) || (i===controls.length-1 && !e.shiftKey)) {
        e.preventDefault();
        controls[e.shiftKey?controls.length-1:0].focus();
      }
    }
  },true);
  return {
    present(kind, normal, scope, muted, seconds, value, hp, items) {
      events.length = 0;
      panel.hidden = !kind;
      if (!kind) {
        canvas.focus({preventScroll:true});
        return;
      }
      pause = kind!==2;
      page(tabs[0]);
      $('fp-title').textContent = pause ? '行动暂停' : '游戏设置';
      $('fp-mode').textContent = pause ? kind===3?'高危合约':'标准行动' : '行动大厅';
      $('fp-stats').hidden = leave.hidden = !pause;
      $('fp-credit').hidden = $('fp-mark').hidden = pause;
      $('fp-time').textContent = String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
      $('fp-value').textContent = value.toLocaleString('zh-CN');
      proceed.querySelector('span').textContent = pause ? '继续行动' : '返回大厅';
      proceed.querySelector('path').setAttribute('d',pause?'M5 3.4 20 12 5 20.6Z':'M12 3 3 12l9 9 2-2-5.6-5.6H21v-2.8H8.4L14 5Z');
      update(look,normal);update(ads,scope);
      audio.setAttribute('aria-checked',String(!muted));
      panel.tabIndex=-1;
      panel.focus({preventScroll:true});
    },
    read() {return events.shift() || 0;}
  };
}
