/* 京师秋日 · 单房主网络。浏览器内用 BroadcastChannel，跨设备用可靠有序的数据通道。
   短码模式使用 PeerJS 信令。离线交换的邀请与应答仅收集本地候选地址。 */
(() => {
  'use strict';
  const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
  const keyOK = value => typeof value==='string' && /^[a-f0-9]{24}$/.test(value);
  const fail = text => { throw new Error(text); };
  const delay = ms => new Promise(resolve=>setTimeout(resolve,ms));
  const decode = (raw, limit) => {
    if (typeof raw!=='string' || raw.length>limit) return null;
    try { return JSON.parse(raw); } catch { return null; }
  };
  const dispose = object => { try { object?.close(); } catch {} };
  const noHost = '暂时联系不上房主，请核对房间号，或交换直连码。';
  const left = '已离开房间。';
  function pack(room,token,desc){
    const data = new TextEncoder().encode(JSON.stringify([room,token,desc.type,desc.sdp]));
    let s='';
    for(let i=0;i<data.length;i+=4096) s+=String.fromCharCode(...data.subarray(i,i+4096));
    return 'JSQ1.'+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function unpack(room,raw,kind){
    let parsed;
    try{
      const code=String(raw).replace(/\s+/g,'');
      if(code.length>96000 || !code.startsWith('JSQ1.')) throw Error();
      const bytes=Uint8Array.from(atob(code.slice(5).replace(/-/g,'+').replace(/_/g,'/')),ch=>ch.charCodeAt(0));
      parsed=JSON.parse(new TextDecoder().decode(bytes));
      if(!Array.isArray(parsed)||!keyOK(parsed[1])||typeof parsed[3]!=='string'||
          !parsed[3].startsWith('v=0')||!parsed[3].includes('m=application')||/\nm=(audio|video) /.test(parsed[3])) throw Error();
    } catch { fail('直连码格式有误，请复制完整内容。'); }
    if(parsed[0]!==room) fail('直连码属于另一个房间，请先核对房间号。');
    if(parsed[2]!==kind) fail(kind==='offer'?'请粘贴房主的邀请。':'请粘贴同学的应答。');
    return {token:parsed[1],desc:{type:kind,sdp:parsed[3]}};
  }
  async function gather(link, desc){
    await link.setLocalDescription(desc);
    if(link.iceGatheringState!=='complete') await new Promise(resolve=>{
      const done=()=>{clearTimeout(timer);link.onicegatheringstatechange=null;resolve();};
      const timer=setTimeout(done,3200);
      link.onicegatheringstatechange=()=>{if(link.iceGatheringState==='complete') done();};
    });
    if(!link.localDescription?.sdp.includes('a=candidate:')) fail('没有找到可用的直连地址，请连接同一 Wi-Fi 后重试。');
    return link.localDescription;
  }

  window.AutumnNet = ({host=false,room,serve,onStatus=()=>{},auto=true}) => {
    room=String(room||'').trim().toUpperCase();
    if(!/^[A-Z0-9]{4,12}$/.test(room)) fail('请填写字母或数字组成的房间号。');
    if(host && typeof serve!=='function') fail('房间初始化失败。');
    const self=uid(), started=Date.now(), topic='bnu-autumn-v1-'+room;
    const waiters=new Map(), replies=new Map(), channels=new Set(), direct=new Set();
    let closed=false, conflict=false, bc=null, target=null, last='', manual=null;
    let server=null, calling=null, timer=null, reconnect=null, offline=false, manualOnly=false;
    const report=text=>{if(!closed && text!==last){last=text;try{onStatus(text);}catch{}}};
    const localPost=packet=>{if(bc && !closed) bc.postMessage({...packet,from:self});};
    function requireActive(){
      if(closed) fail(left);
      if(conflict) fail('该房号已有房主，请换一个房号。');
    }
    // 每项动作只提交一次。重传的相同请求从缓存读取，不重新结算。
    function handle(raw,write){
      if(closed || conflict) return;
      const q=decode(raw,4096);
      if(!keyOK(q?.request) || !q.body || typeof q.body!=='object' || q.body.room!==room) return;
      let answer=replies.get(q.request);
      if(!answer){
        try{answer=JSON.stringify({response:q.request,body:serve(q.body)});}
        catch{answer=JSON.stringify({response:q.request,error:'房主未能处理该操作。'});}
        if(replies.size>=128) replies.delete(replies.keys().next().value);
        replies.set(q.request,answer);
      }
      try{write(answer);}catch{}
    }
    function receive(raw){
      const response=decode(raw,64000), pending=waiters.get(response?.response);
      if(!pending) return;
      waiters.delete(response.response);
      clearTimeout(pending.timer);
      if(!response.body || typeof response.body!=='object') pending.reject(Error('请房主检查房间状态。'));
      else pending.resolve(response.body);
    }
    function rejectWhere(check,text){
      for(const [key,pending] of waiters){
        if(!check(pending)) continue;
        clearTimeout(pending.timer);waiters.delete(key);pending.reject(Error(text));
      }
    }
    function flush(){
      if(!target) return;
      for(const p of waiters.values()){
        if(p.sent) continue;
        p.sent=target;
        try{target.write(p.raw);}
        catch{drop(target);return;}
      }
    }
    function select(peer){
      if(closed || host) return;
      if(target?.kind==='直连' && peer.kind!=='直连') return;
      if(target?.kind==='本机' && peer.kind==='在线') return;
      target=peer;
      report(peer.kind+'已连接 · '+room);
      flush();
    }
    function drop(peer){
      if(!peer) return;
      rejectWhere(p=>p.sent===peer,'与房主连接中断，请重试。');
      if(target!==peer || closed) return;
      target=null;
      report('连接中断，正在寻找房主…');
      dispose(peer);
      localPost({kind:'find'});
      restart();
    }
    function duplicate(){
      conflict=true;
      report('该房号已有房主，请换一个房号。');
      clearTimeout(timer);
    }
    try{
      bc=new BroadcastChannel(topic);
      bc.onmessage=({data:m})=>{
        if(closed || !keyOK(m?.from) || (m.to && m.to!==self)) return;
        if(host){
          if(conflict) return;
          if(m.kind==='find') localPost({kind:'here',to:m.from});
          if(m.kind==='claim'){
            if(m.started<started || (m.started===started && m.from<self)) duplicate();
            else localPost({kind:'taken',to:m.from});
          }
          if(m.kind==='taken') duplicate();
          if(m.kind==='ask') handle(m.raw,raw=>localPost({kind:'reply',to:m.from,raw}));
        }else{
          if(m.kind==='claim' && !target) localPost({kind:'find'});
          if(m.kind==='here' && !target) select({kind:'本机',id:m.from,write:raw=>localPost({kind:'ask',to:m.from,raw})});
          if(m.kind==='reply' && target?.id===m.from) receive(m.raw);
          if(m.kind==='bye' && target?.id===m.from) drop(target);
        }
      };
      localPost(host?{kind:'claim',started}:{kind:'find'});
    }catch{bc=null;}

    function attach(pipe){
      if(closed || conflict || channels.size>=16){dispose(pipe);return;}
      channels.add(pipe);
      if(!host) select(pipe);
    }
    function detach(pipe){
      if(!channels.delete(pipe)) return;
      drop(pipe);
    }
    function incoming(raw,pipe){
      if(host) handle(raw,pipe.write); else if(pipe===target) receive(raw);
    }
    // PeerJS 只协商连接，运动、订单、花圃数据均走 RTCDataChannel。
    function bindPeer(channel){
      if(channel.serialization!=='raw' || closed || conflict){dispose(channel);return;}
      const pipe={kind:'在线',write:raw=>channel.send(raw),close:()=>channel.close()};
      const timeout=setTimeout(()=>{if(!channel.open){gone();dispose(channel);}},12500);
      function gone(){
        clearTimeout(timeout);
        if(calling===channel) calling=null;
        detach(pipe);
        if(!host && !target) restart();
      }
      channel.on('open',()=>{
        clearTimeout(timeout);
        if(!host && target && target.kind!=='在线'){dispose(channel);return;}
        attach(pipe);
      });
      channel.on('data',raw=>incoming(raw,pipe));
      channel.on('close',gone);
      channel.on('error',()=>{gone();dispose(channel);});
    }
    function dial(){
      if(host || target || closed || calling || !server?.open || manualOnly) return;
      try{
        calling=server.connect(topic,{serialization:'raw',reliable:true});
        if(calling) bindPeer(calling); else restart();
      }catch{calling=null;restart();}
    }
    function restart(ms=3500){
      if(!auto || !window.Peer || !window.RTCPeerConnection || closed || conflict || reconnect || (!host && (target||manualOnly))) return;
      reconnect=setTimeout(()=>{reconnect=null;begin();},ms);
    }
    function begin(){
      if(closed || conflict || (!host && (target||manualOnly))) return;
      if(!auto || !window.Peer || !window.RTCPeerConnection){
        report(host?'房间已开 · 可用本机或直连码':'等待本机房主或直连码');
        return;
      }
      if(server && !server.destroyed){
        if(server.open){dial();return;}
        if(server.disconnected){try{server.reconnect();}catch{}}
        restart(8000);
        return;
      }
      try{
        const p=new window.Peer(host?topic:'bnua-guest-'+self,{secure:true,debug:0});
        server=p;
        p.on('open',()=>{
          if(closed || server!==p) return;
          offline=false;
          if(host) report('在线房间已开 · '+room);
          else dial();
        });
        p.on('connection',channel=>{
          if(!host || closed || conflict) dispose(channel);
          else bindPeer(channel);
        });
        p.on('disconnected',()=>{
          if(closed || server!==p) return;
          if(host || !target) report('信令重连中 · 可用本机或直连码');
          restart();
        });
        p.on('error',err=>{
          if(closed || server!==p) return;
          if(host && err.type==='unavailable-id' && !offline){duplicate();return;}
          if(err.type==='peer-unavailable' && !host){
            const pending=calling;calling=null;dispose(pending);
            if(!target) report('未找到房主，正在重试…');
          }else if(host || !target){
            offline=true;
            report('信令暂不可用 · 可用本机或直连码');
          }
          restart(6500);
        });
        p.on('close',()=>{if(server===p)restart(6500);});
      }catch{report('可用本机或直连码');restart(10000);}
    }
    report(host?'房间已开 · '+room:'正在寻找房主…');
    timer=setTimeout(begin,180);
    const claimed=host&&bc?delay(100):Promise.resolve();

    async function send(payload){
      requireActive();
      const body={...payload,room};
      if(host){await claimed;requireActive();return serve(body);}
      if(waiters.size>=32) fail('请求较多，请稍候再试。');
      const request=uid(),raw=JSON.stringify({request,body});
      if(raw.length>4096) fail('消息过长。');
      if(!target){localPost({kind:'find'});restart();}
      return new Promise((resolve,reject)=>{
        const entry={resolve,reject,raw,sent:null};
        waiters.set(request,entry);
        entry.timer=setTimeout(()=>{
          if(!waiters.delete(request)) return;
          reject(Error(noHost));
          if(entry.sent && entry.sent===target) drop(entry.sent);
        },target?3500:5200);
        flush();
      });
    }
    function openDirect(token){
      requireActive();
      if(!window.RTCPeerConnection) fail('当前浏览器不支持直连。');
      if(manual && !manual.finished) manual.close();
      let pc;
      try{pc=new window.RTCPeerConnection({iceServers:[]});}
      catch{fail('浏览器未开启点对点连接。');}
      const pair={token,pc,finished:false,close(){
        if(!direct.delete(pair)) return;
        if(manual===pair) manual=null;
        clearTimeout(pair.timer);
        dispose(pc);
        if(pair.pipe) detach(pair.pipe);
      }};
      manual=pair;direct.add(pair);
      pair.timer=setTimeout(()=>{if(!pair.pipe)pair.close();},600000);
      pc.onconnectionstatechange=()=>{
        if(['failed','closed'].includes(pc.connectionState)) pair.close();
      };
      function bind(dc){
        if(dc.label!=='jingshi' || pair.pipe){dispose(dc);return;}
        const pipe={kind:'直连',write:raw=>dc.send(raw),close:()=>pair.close()};
        dc.onmessage=e=>incoming(e.data,pipe);
        dc.onopen=()=>{
          if(!direct.has(pair)){dispose(dc);return;}
          pair.finished=true;pair.pipe=pipe;
          clearTimeout(pair.timer);
          attach(pipe);
          if(host) report('同学已直连 · '+room);
        };
        dc.onclose=dc.onerror=()=>pair.close();
      }
      if(host) bind(pc.createDataChannel('jingshi',{ordered:true}));
      else pc.ondatachannel=e=>bind(e.channel);
      return pair;
    }
    async function invite(){
      if(!host) fail('只有房主可以生成邀请。');
      const pair=openDirect(uid());
      try{
        const desc=await gather(pair.pc,await pair.pc.createOffer());
        if(manual!==pair) fail('请重新生成邀请。');
        return pack(room,pair.token,desc);
      }catch(e){pair.close();fail(e.name==='Error'?e.message:'生成邀请失败，请重试。');}
    }
    async function answer(code){
      if(host) fail('请由加入房间的同学生成应答。');
      const {token,desc}=unpack(room,code,'offer');
      const pair=openDirect(token);
      try{
        await pair.pc.setRemoteDescription(desc);
        const local=await gather(pair.pc,await pair.pc.createAnswer());
        if(manual!==pair) fail('请重新生成应答。');
        manualOnly=true;
        report('请把应答发给房主');
        return pack(room,token,local);
      }catch(e){pair.close();fail(e.name==='Error'?e.message:'读取邀请失败，请重新复制。');}
    }
    async function accept(code){
      requireActive();
      if(!host) fail('请把应答交给房主。');
      const {token,desc}=unpack(room,code,'answer'),pair=manual;
      if(!pair || pair.token!==token || pair.finished) fail('请使用最新邀请对应的应答。');
      try{await pair.pc.setRemoteDescription(desc);pair.finished=true;report('已接收应答，等待直连…');}
      catch{fail('读取应答失败，请重新复制。');}
    }
    function close(){
      if(closed) return;
      if(host && !conflict) localPost({kind:'bye'});
      closed=true;
      clearTimeout(timer);clearTimeout(reconnect);
      rejectWhere(()=>true,left);
      dispose(bc);
      for(const pair of direct) pair.close();
      for(const pipe of channels) dispose(pipe);
      try{server?.destroy();}catch{}
      channels.clear();replies.clear();target=null;
    }
    return {send,close,invite,answer,accept};
  };
})();
