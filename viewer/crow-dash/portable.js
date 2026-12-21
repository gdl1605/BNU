// Capture the unplayed document, never a player's current state or saves.
// Production bundles are self-contained ESM files and the CSS is already inline.
export function addOfflineDownload() {
  if (typeof location === 'undefined' || !/^https?:$/.test(location.protocol)) return;
  const button = document.getElementById('saveOffline');
  const label = document.getElementById('saveLabel');
  const entry = document.getElementById('gameBundle').src;
  const template = document.documentElement.cloneNode(true);
  template.querySelector('#saveOffline').remove();
  const script = template.querySelector('#gameBundle');
  script.removeAttribute('src');
  button.hidden = false;
  let download;
  button.addEventListener('click', async () => {
    if (button.disabled) return;
    button.disabled = true;
    label.textContent = '正在装订…';
    try {
      if (!download) {
        // Use the browser's existing copy of this exact content-hashed bundle.
        const response = await fetch(entry, {
          mode: 'same-origin', cache: 'force-cache', redirect: 'error',
          signal: AbortSignal.timeout(15000),
        });
        if (!response.ok || !/javascript|ecmascript/i.test(response.headers.get('content-type') || ''))
          throw new Error('Invalid game bundle');
        const source = await response.text();
        if (!source || /^\s*</.test(source)) throw new Error('Missing game bundle');
        script.textContent = source.replace(/<\/script/gi, '<\\/script');
        download = URL.createObjectURL(new Blob(['<!doctype html>\n', template.outerHTML],
          { type: 'text/html;charset=utf-8' }));
      }
      // One URL per open page. Browsers release it on document unload.
      const link = document.createElement('a');
      link.download = '快跑鸦-离线版.html';
      link.href = download;
      document.body.append(link);
      link.click();
      link.remove();
      label.textContent = '保存离线版';
    } catch {
      label.textContent = '保存失败，联网重试';
    } finally {
      button.disabled = false;
      button.blur();
    }
  });
}
