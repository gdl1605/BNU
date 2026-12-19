const $ = id => document.getElementById(id);

async function unpack(content, type) {
  const compressed = atob(content);
  const bytes = new Uint8Array(compressed.length);
  for (let i = 0; i < compressed.length; i++) bytes[i] = compressed.charCodeAt(i);
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const blob = await new Response(stream, { headers: { 'Content-Type': type } }).blob();
  return URL.createObjectURL(blob);
}

async function fetchPlayer(url, onProgress) {
  const res = await fetch(url);
  if (!res.ok) throw Error('游戏程序加载失败 HTTP ' + res.status);
  const reader = res.body.getReader();
  const buffers = [];
  const size = Number(res.headers.get('Content-Length')) || 0;
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffers.push(value);
    bytes += value.byteLength;
    onProgress(bytes, size);
  }
  const bundle = URL.createObjectURL(new Blob(buffers, { type: 'text/javascript' }));
  try {
    return await import(bundle);
  } finally {
    URL.revokeObjectURL(bundle);
  }
}

export async function midnightPlayer(midnight) {
  document.title = '午夜之前 · BNU 海淀校园';
  const root = $('midnight');
  const canvas = $('midnight-canvas');
  const boot = $('midnight-boot');
  const bar = $('midnight-bar');
  const pct = $('midnight-pct');
  const status = $('midnight-status');
  const errEl = $('midnight-err');
  root.hidden = false;

  const setProgress = (p, text) => {
    const v = Math.max(0, Math.min(100, Math.round(p * 100)));
    bar.style.width = v + '%';
    pct.textContent = v + '%';
    if (text) status.textContent = text;
  };

  try {
    window.__bnuConfig = {
      manifest: {
        ...midnight.manifest,
        chunks: midnight.manifest.chunks.map(chunk => ({
          ...chunk,
          file: new URL(chunk.file, document.baseURI).href
        }))
      },
      onlineEnabled: false
    };

    const player = await fetchPlayer(midnight.player, (bytes, total) => {
      const mb = (bytes / 1048576).toFixed(1);
      const tot = total ? ' / ' + (total / 1048576).toFixed(1) + ' MB' : ' MB';
      const frac = total ? 0.72 * (bytes / total) : Math.min(0.68, bytes / 10485760);
      setProgress(frac, '正在下载《午夜之前》游戏程序 (' + mb + tot + ')…');
    });

    setProgress(0.76, '正在解压 WebAssembly 引擎与资源…');
    const [codeUrl, frameworkUrl, dataUrl] = await Promise.all([
      unpack(player.code, 'application/wasm'),
      unpack(player.framework, 'application/javascript'),
      unpack(player.data, 'application/octet-stream')
    ]);

    canvas.tabIndex = 0;
    await player.createUnityInstance(canvas, {
      codeUrl,
      frameworkUrl,
      dataUrl,
      companyName: 'BNU',
      productName: 'Midnight',
      productVersion: '1.0',
      matchWebGLToCanvasSize: true,
      devicePixelRatio: Math.min(devicePixelRatio || 1, 1.5)
    }, fraction => {
      setProgress(0.78 + 0.22 * fraction, fraction < 0.9 ? '正在初始化 WebGL 引擎…' : '即将进入海淀校园…');
    });

    boot.classList.add('hidden');
    setTimeout(() => { boot.style.display = 'none'; }, 350);
    canvas.focus();
    for (const u of [codeUrl, frameworkUrl, dataUrl]) URL.revokeObjectURL(u);
  } catch (e) {
    status.textContent = '启动失败';
    errEl.hidden = false;
    errEl.textContent = String(e && e.message ? e.message : e);
    console.error('Midnight WebGL boot failed:', e);
  }
}
