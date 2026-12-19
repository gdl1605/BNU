mergeInto(LibraryManager.library, {
  BnuWeb_AllocString: function(str) {
    var len = lengthBytesUTF8(str) + 1;
    var buf = _malloc(len);
    stringToUTF8(str, buf, len);
    return buf;
  },

  BnuWeb_GetOriginBase: function() {
    var path = window.location.pathname || '/';
    if (path.endsWith('/index.html')) path = path.slice(0, -10);
    if (!path.endsWith('/')) path += '/';
    var full = window.location.origin + path;
    var len = lengthBytesUTF8(full) + 1;
    var buf = _malloc(len);
    stringToUTF8(full, buf, len);
    return buf;
  },

  BnuWeb_GetQueryParam: function(namePtr) {
    var name = UTF8ToString(namePtr);
    var val = '';
    try {
      var params = new URLSearchParams(window.location.search || '');
      val = params.get(name) || '';
    } catch (e) {}
    var len = lengthBytesUTF8(val) + 1;
    var buf = _malloc(len);
    stringToUTF8(val, buf, len);
    return buf;
  },

  BnuWeb_CopyText: function(textPtr) {
    var text = UTF8ToString(textPtr);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(function() {});
      }
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      return 1;
    } catch (e) {
      return 0;
    }
  },

  BnuWeb_SetRoomQuery: function(codePtr) {
    try {
      var code = UTF8ToString(codePtr);
      var url = new URL(window.location.href);
      if (code) url.searchParams.set('room', code);
      else url.searchParams.delete('room');
      window.history.replaceState(null, '', url.toString());
    } catch (e) {}
  },

  BnuWeb_GetExternalManifest: function() {
    var s = '';
    try {
      if (window.__bnuConfig && window.__bnuConfig.manifest) {
        s = typeof window.__bnuConfig.manifest === 'string'
          ? window.__bnuConfig.manifest
          : JSON.stringify(window.__bnuConfig.manifest);
      }
    } catch (e) {}
    var len = lengthBytesUTF8(s) + 1;
    var buf = _malloc(len);
    stringToUTF8(s, buf, len);
    return buf;
  },

  BnuWeb_IsOnlineEnabled: function() {
    try {
      var params = new URLSearchParams(window.location.search || '');
      if (params.get('server')) return 1;
      if (window.__bnuConfig && window.__bnuConfig.onlineEnabled === false) return 0;
    } catch (e) {}
    return 1;
  },

  DirectStart:function(p,h,n){window.midnightPeers.start(UTF8ToString(p),!!h,n);},
  DirectStop:function(){window.midnightPeers.stop();},
  DirectStatus:function(){return window.midnightPeers.state.status;},
  DirectNext:function(){return window.midnightPeers.poll();},
  DirectSend:function(i,p,n){window.midnightPeers.send(i,HEAPU8.slice(p,p+n));},
  DirectRead:function(i,p){
    var link=window.midnightPeers.state.links.get(i);
    if(!link||!link.queue.length)return 0;
    var frame=link.queue.shift();HEAPU8.set(frame,p);return frame.length;
  },
  DirectDrop:function(i){window.midnightPeers.drop(i);},
  BnuWs_Connect: function(urlPtr) {
    var url = UTF8ToString(urlPtr);
    if (!window.__bnuWs) window.__bnuWs = { ws: null, state: 0, err: '', queue: [] };
    var ctx = window.__bnuWs;
    if (ctx.ws) {
      try { ctx.ws.onopen = ctx.ws.onmessage = ctx.ws.onerror = ctx.ws.onclose = null; ctx.ws.close(); } catch (e) {}
      ctx.ws = null;
    }
    ctx.queue = [];
    ctx.err = '';
    ctx.state = 1;
    try {
      var ws = new WebSocket(url);
      ws.binaryType = 'arraybuffer';
      ctx.ws = ws;
      ws.onopen = function() {
        if (ctx.ws === ws) ctx.state = 2;
      };
      ws.onmessage = function(ev) {
        if (ctx.ws !== ws) return;
        if (ev.data instanceof ArrayBuffer) {
          if (ctx.queue.length < 128) ctx.queue.push(new Uint8Array(ev.data));
        }
      };
      ws.onerror = function() {
        if (ctx.ws !== ws) return;
        ctx.err = 'WebSocket 连接失败';
        ctx.state = 3;
      };
      ws.onclose = function(ev) {
        if (ctx.ws !== ws) return;
        if (ctx.state !== 3) {
          ctx.err = ev.reason || '连接已关闭';
          ctx.state = 0;
        }
        ctx.ws = null;
      };
    } catch (e) {
      ctx.err = String(e && e.message ? e.message : e);
      ctx.state = 3;
    }
  },

  BnuWs_State: function() {
    return window.__bnuWs ? window.__bnuWs.state : 0;
  },

  BnuWs_LastError: function() {
    var err = (window.__bnuWs && window.__bnuWs.err) ? window.__bnuWs.err : '';
    var len = lengthBytesUTF8(err) + 1;
    var buf = _malloc(len);
    stringToUTF8(err, buf, len);
    return buf;
  },

  BnuWs_Send: function(ptr, len) {
    var ctx = window.__bnuWs;
    if (!ctx || !ctx.ws || ctx.ws.readyState !== 1) return 0;
    try {
      var view = HEAPU8.slice(ptr, ptr + len);
      ctx.ws.send(view.buffer);
      return 1;
    } catch (e) {
      ctx.err = String(e && e.message ? e.message : e);
      ctx.state = 3;
      return 0;
    }
  },

  BnuWs_PeekLength: function() {
    var ctx = window.__bnuWs;
    if (!ctx || !ctx.queue || ctx.queue.length === 0) return 0;
    return ctx.queue[0].length;
  },

  BnuWs_Dequeue: function(dstPtr, maxLen) {
    var ctx = window.__bnuWs;
    if (!ctx || !ctx.queue || ctx.queue.length === 0) return 0;
    var msg = ctx.queue.shift();
    if (msg.length > maxLen) return -msg.length;
    HEAPU8.set(msg, dstPtr);
    return msg.length;
  },

  BnuWs_Close: function() {
    var ctx = window.__bnuWs;
    if (!ctx) return;
    if (ctx.ws) {
      try { ctx.ws.onopen = ctx.ws.onmessage = ctx.ws.onerror = ctx.ws.onclose = null; ctx.ws.close(); } catch (e) {}
      ctx.ws = null;
    }
    ctx.queue = [];
    ctx.state = 0;
  }
});
