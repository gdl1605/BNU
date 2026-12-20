// C ABI for the OpenGL subset in glfunc.def. GPU object handles are scoped to
// one game instance. All offsets refer to the current wasm32 linear memory.
export function glBridge(gl, getMemory, mobile) {
  const handles = [null], textures = [], framebuffers = [];
  const locations = new Map();
  const decoder = new TextDecoder(), encoder = new TextEncoder();
  let buffer, bytes, words, floats;
  function memory() {
    const b = getMemory().buffer;
    if (buffer !== b) {
      buffer = b;
      bytes = new Uint8Array(b);
      words = new Uint32Array(b);
      floats = new Float32Array(b);
    }
  }
  function string(p, length = -1) {
    const end = length < 0 ? bytes.indexOf(0, p) : p + length;
    return decoder.decode(bytes.subarray(p, end));
  }
  function log(message, capacity, written, dest) {
    memory();
    const data = encoder.encode(message || '');
    const n = Math.max(0, Math.min(capacity - 1, data.length));
    if (written) words[written >>> 2] = n;
    if (capacity > 0) {
      bytes.set(data.subarray(0, n), dest);
      bytes[dest + n] = 0;
    }
  }
  function alloc(o) {
    if (!o) throw new Error('WebGL 2 资源分配失败');
    return handles.push(o) - 1;
  }
  function generate(create, list) {
    return (count, dest) => {
      memory();
      for (let i = 0; i < count; i++) {
        const o = create.call(gl);
        words[(dest >>> 2) + i] = alloc(o);
        if (list) list.push(o);
      }
    };
  }
  const esPrefix = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler2DShadow;`;
  function shaderSource(shader, count, source, lengths) {
    memory();
    let text = '';
    for (let i = 0; i < count; i++) {
      const size = lengths ? words[(lengths >>> 2) + i] | 0 : -1;
      text += string(words[(source >>> 2) + i], size);
    }
    gl.shaderSource(handles[shader], text.replace(/^#version 330 core/, esPrefix));
  }
  function uniformLocation(program, namePtr) {
    memory();
    const name = string(namePtr);
    let cache = locations.get(program);
    if (!cache) locations.set(program, cache = new Map());
    if (cache.has(name)) return cache.get(name);
    const loc = gl.getUniformLocation(handles[program], name);
    const index = loc === null ? -1 : alloc(loc);
    cache.set(name, index);
    return index;
  }

  // WebGL2 cannot read DEPTH_COMPONENT directly. The renderer leaves the
  // current camera depth texture on unit 9. Read just the queried texel,
  // packing its float bits to RGBA8 so the probe works without extensions.
  let probe, currentProgram, currentFramebuffer;
  const viewport = [0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight];
  function initProbe() {
    const program = gl.createProgram();
    function attach(type, body) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, esPrefix + '\n' + body);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER, `void main() {
      vec2 v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      gl_Position = vec4(2.0 * v - 1.0, 0.0, 1.0);
    }`);
    attach(gl.FRAGMENT_SHADER, `uniform sampler2D frameZ;
      uniform ivec2 point;
      out vec4 color;
      void main() {
        uint b = floatBitsToUint(texelFetch(frameZ, point, 0).r);
        color = vec4(uvec4(b, b >> 8u, b >> 16u, b >> 24u) & 255u) / 255.0;
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    const fb = gl.createFramebuffer();
    const rb = gl.createRenderbuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, 1, 1);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb);
    gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw new Error('WebGL 2 深度取样缓冲区初始化失败');
    gl.useProgram(program);
    gl.uniform1i(gl.getUniformLocation(program, 'frameZ'), 9);
    return { fb, program, point: gl.getUniformLocation(program, 'point') };
  }
  function readPixels(x, y, w, h, format, type, ptr) {
    memory();
    if (format === gl.DEPTH_COMPONENT && type === gl.FLOAT && w === 1 && h === 1) {
      try {
        if (!probe) probe = initProbe();
        gl.bindFramebuffer(gl.FRAMEBUFFER, probe.fb);
        gl.viewport(0, 0, 1, 1);
        gl.useProgram(probe.program);
        gl.uniform2i(probe.point, x, y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, bytes, ptr);
      } finally {
        gl.useProgram(currentProgram);
        gl.bindFramebuffer(gl.FRAMEBUFFER, currentFramebuffer);
        gl.viewport(...viewport);
      }
      return;
    }
    if (format === 0x80e1 && type === gl.UNSIGNED_BYTE) {
      // CPU menu thumbnails and letter backgrounds use BGRA in memory.
      gl.readPixels(x, y, w, h, gl.RGBA, type, bytes, ptr);
      for (let i = ptr >>> 2, end = i + w * h; i < end; i++) {
        const c = words[i];
        words[i] = (c & 0xff00ff00) | ((c & 255) << 16) | ((c >>> 16) & 255);
      }
      return;
    }
    gl.readPixels(x, y, w, h, format, type, bytes, ptr);
  }
  function checkGL(stage) {
    const code = gl.getError();
    if (code) throw Error(stage + ' · WebGL 0x' + code.toString(16).toUpperCase());
  }

  // buildworld.py concatenates contiguous vertex ranges and absolute indices.
  // Rebase each visible batch once, preserving the original Wasm data.
  const meshes = new Map();
  let firstView = true;
  function bindMesh(vertices, indices, count) {
    let mesh = meshes.get(indices);
    if (!mesh) {
      memory();
      const local = words.slice(indices >>> 2, (indices >>> 2) + count);
      let lo = local[0], hi = lo;
      for (const index of local) {
        if (index < lo) lo = index;
        if (index > hi) hi = index;
      }
      for (let i = 0; i < count; i++) local[i] -= lo;
      const vao = gl.createVertexArray(), vbo = gl.createBuffer(), ibo = gl.createBuffer();
      if (!vao || !vbo || !ibo) throw Error('场景模型缓冲区分配失败');
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, bytes.subarray(vertices + lo*24, vertices + (hi+1)*24), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, local, gl.STATIC_DRAW);
      for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(1, 4, gl.BYTE, false, 24, 12);
      gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 24, 16);
      gl.vertexAttribPointer(3, 2, gl.UNSIGNED_SHORT, true, 24, 20);
      mesh = { vao, vbo, ibo };
      meshes.set(indices, mesh);
    } else {
      gl.bindVertexArray(mesh.vao);
    }
    mesh.used = true;
  }
  function endView() {
    if (firstView) {
      checkGL('首帧模型上传与绘制');
      firstView = false;
    }
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    for (const [key, mesh] of meshes) {
      if (mesh.used) {
        mesh.used = false;
        continue;
      }
      gl.deleteVertexArray(mesh.vao);
      gl.deleteBuffer(mesh.vbo);
      gl.deleteBuffer(mesh.ibo);
      meshes.delete(key);
    }
  }
  return {
    host_mobile: () => Number(mobile),
    host_bind_mesh: bindMesh,
    host_end_view: endView,
    host_check_gl(ptr) {
      memory();
      checkGL(string(ptr));
    },
    texture: i => textures[i],
    framebuffer: i => framebuffers[i],
    glCreateShader: type => alloc(gl.createShader(type)),
    glShaderSource: shaderSource,
    glCompileShader: id => gl.compileShader(handles[id]),
    glGetShaderiv(id, key, p) {
      memory();
      words[p >>> 2] = Number(gl.getShaderParameter(handles[id], key));
    },
    glGetShaderInfoLog: (id, ...args) => log(gl.getShaderInfoLog(handles[id]), ...args),
    glCreateProgram: () => alloc(gl.createProgram()),
    glAttachShader: (p, s) => gl.attachShader(handles[p], handles[s]),
    glLinkProgram(p) {
      locations.delete(p);
      gl.linkProgram(handles[p]);
    },
    glGetProgramiv(id, key, p) {
      memory();
      words[p >>> 2] = Number(gl.getProgramParameter(handles[id], key));
    },
    glGetProgramInfoLog: (id, ...args) => log(gl.getProgramInfoLog(handles[id]), ...args),
    glUseProgram: p => gl.useProgram(currentProgram = handles[p]),
    glGenVertexArrays: generate(gl.createVertexArray),
    glBindVertexArray: id => gl.bindVertexArray(handles[id]),
    glGenBuffers: generate(gl.createBuffer),
    glBindBuffer: (target, id) => gl.bindBuffer(target, handles[id]),
    glBufferData(target, size, p, usage) {
      memory();
      gl.bufferData(target, p ? bytes.subarray(p, p + Number(size)) : Number(size), usage);
    },
    glEnableVertexAttribArray: i => gl.enableVertexAttribArray(i),
    glVertexAttribPointer: (i, n, type, norm, stride, p) => gl.vertexAttribPointer(i, n, type, !!norm, stride, p),
    glDrawElementsInstanced: gl.drawElementsInstanced.bind(gl),
    glDrawArrays: gl.drawArrays.bind(gl),
    glEnable: gl.enable.bind(gl),
    glDisable: gl.disable.bind(gl),
    glDepthFunc: gl.depthFunc.bind(gl),
    glClear: gl.clear.bind(gl),
    glClearColor: gl.clearColor.bind(gl),
    glViewport(x, y, w, h) {
      viewport[0] = x; viewport[1] = y; viewport[2] = w; viewport[3] = h;
      gl.viewport(x, y, w, h);
    },
    glReadPixels: readPixels,
    glGenFramebuffers: generate(gl.createFramebuffer, framebuffers),
    glBindFramebuffer: (target, id) => gl.bindFramebuffer(target, currentFramebuffer = handles[id]),
    glFramebufferTexture2D: (target, attachment, type, id, level) =>
      gl.framebufferTexture2D(target, attachment, type, handles[id], level),
    glCheckFramebufferStatus: gl.checkFramebufferStatus.bind(gl),
    glDrawBuffer: mode => gl.drawBuffers([mode]),
    glReadBuffer: gl.readBuffer.bind(gl),
    glGenTextures: generate(gl.createTexture, textures),
    glBindTexture: (target, id) => gl.bindTexture(target, handles[id]),
    glTexImage2D(target, level, internal, w, h, border, format, type, p) {
      if (!p) {
        // RGBA8 is universally color-renderable and gives the menu readback a
        // well-defined alpha channel even on drivers emulating RGB8 targets.
        if (internal === gl.RGB8) { internal = gl.RGBA8; format = gl.RGBA; }
        gl.texImage2D(target, level, internal, w, h, border, format, type, null);
      } else {
        memory();
        gl.texImage2D(target, level, internal, w, h, border, format, type, bytes, p);
      }
    },
    glTexParameteri: gl.texParameteri.bind(gl),
    glActiveTexture: gl.activeTexture.bind(gl),
    glGenerateMipmap: gl.generateMipmap.bind(gl),
    glGetUniformLocation: uniformLocation,
    glUniform1i: (loc, i) => { if (loc >= 0) gl.uniform1i(handles[loc], i); },
    glUniform1f: (loc, x) => { if (loc >= 0) gl.uniform1f(handles[loc], x); },
    glUniform3f: (loc, x, y, z) => { if (loc >= 0) gl.uniform3f(handles[loc], x, y, z); },
    glUniform4fv(loc, count, p) {
      if (loc < 0 || !count) return;
      memory();
      gl.uniform4fv(handles[loc], floats, p >>> 2, count * 4);
    },
    glGetError: gl.getError.bind(gl)
  };
}
