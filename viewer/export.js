const $=id=>document.getElementById(id);
export function setupExport(snapshot, port=8767) {
  const endpoint='http://127.0.0.1:'+port+'/stills';
  const saved='bnu-still-'+port;
  const dialog=$('exporter'), note=$('job-note'), button=$('submit-render'), file=$('save-image');
  let data, busy=false, download;
  function update() {
    data.edge=Number(dialog.querySelector('input:checked').value);
    const dims=data.viewport.map(v=>Math.round(v*data.edge/Math.max(...data.viewport)));
    $('camera-info').textContent=data.name+'　·　'+(data.type==='ortho'?'正交':'透视')+'　·　'+dims.join(' × ');
    if (download) URL.revokeObjectURL(download);
    download=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    $('save-view').href=download;
  }
  function disconnected() {
    busy=false;
    button.disabled=false;
    button.textContent='本机开始渲染';
    note.textContent='请在本机双击「启动单张渲染.command」并允许浏览器访问本地网络。已启动的任务会在本机继续。';
    dialog.querySelector('details').open=true;
  }
  async function follow(job) {
    const url=endpoint+'/'+job.id;
    try {
      while (job.state==='rendering') {
        const seconds=Math.max(0,Math.floor(Date.now()/1000-job.start));
        note.textContent='Blender 正在渲染 '+job.size.join(' × ')+' · '+seconds+' 秒，关闭窗口可继续漫游。';
        await new Promise(resolve=>setTimeout(resolve,1500));
        const res=await fetch(url);
        if (!res.ok) throw Error('本机任务记录已结束');
        job=await res.json();
      }
      busy=false;
      button.disabled=false;
      button.textContent='再次渲染';
      $('single').textContent=job.state==='done'?'查看成片':'渲染单张';
      if (job.state==='done') {
        note.textContent='上次渲染完成 · '+job.size.join(' × ')+' · '+job.elapsed+' 秒';
        file.href=url+'.png';
        file.hidden=false;
      } else note.textContent=job.error;
      localStorage.removeItem(saved);
    } catch { disconnected(); }
  }
  button.onclick=async()=>{
    if (busy) return;
    busy=true;
    button.disabled=true;
    file.hidden=true;
    note.textContent='正在连接本机 Blender…';
    try {
      const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      const job=await r.json();
      if (!r.ok) {
        note.textContent=job.error;
        busy=button.disabled=false;
        return;
      }
      $('single').textContent='渲染中';
      button.textContent='渲染中';
      localStorage.setItem(saved,JSON.stringify(job));
      follow(job);
    } catch { disconnected(); }
  };
  $('single').hidden=false;
  $('single').onclick=()=>{
    data=snapshot();
    update();
    dialog.showModal();
  };
  dialog.onchange=update;
  const pending=localStorage.getItem(saved);
  if (pending) {
    button.disabled=busy=true;
    $('single').textContent=button.textContent='渲染中';
    follow(JSON.parse(pending));
  }
}
