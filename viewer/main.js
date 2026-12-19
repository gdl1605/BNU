import art_desk from './tulips/desk.js';
import art_spring from './tulips/spring.js';
import art_winter from './tulips/winter.js';
import art_friends from './tulips/friends.js';
import art_campus from './tulips/campus.js';
import art_items from './tulips/items.js';
import art_teacher from './tulips/teacher.js';
const galleryAssets = {desk:art_desk,spring:art_spring,winter:art_winter,friends:art_friends,campus:art_campus,items:art_items,teacher:art_teacher};
for(const el of document.querySelectorAll("img[data-art]")) el.src=galleryAssets[el.dataset.art];

// ─── audio ───
// Standalone Web Audio for the flower bed. No recordings, fetches or external clock.
const foley = (() => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const random = (a, b) => a + Math.random() * (b - a);
  const playing = new Set(), last = new Map();
  let ctx, master, grain, drops, skyTimer, pauseTimer, stream;
  let enabled = false, pouring = false, active = false, touched = false, foot = 1;

  function buffer(seconds, fill) {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
    fill(b.getChannelData(0), ctx.sampleRate);
    return b;
  }

  function prepare() {
    ctx = new Audio({ latencyHint: 'interactive' });
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    grain = buffer(3.79, data => {
      for (let i = 0; i < data.length; i++) data[i] = random(-1, 1);
    });
    // A shower of small rising resonances. Wrap each tail through the loop seam.
    drops = buffer(4.61, (data, rate) => {
      for (let j = 0; j < 430; j++) {
        const start = Math.floor(random(0, data.length)), length = random(.012, .055) * rate;
        const period = 2 * Math.PI * random(450, 2350) / rate;
        const amplitude = random(.035, .22);
        for (let i = 0; i < length; i++) {
          const x = i / length;
          data[(start + i) % data.length] += amplitude * Math.sin(i * period * (1 + .24 * x))
            * Math.min(1, x * 18) * (1 - x) ** 3;
        }
      }
    });
    ctx.onstatechange = () => { if (ctx.state === 'running') start(); };
  }

  function track(source) {
    playing.add(source);
    source.onended = () => playing.delete(source);
    return source;
  }
  function pan(bus, x) {
    if (!ctx.createStereoPanner || x === 0) return bus;
    const p = ctx.createStereoPanner();
    p.pan.value = x;
    p.connect(bus);
    return p;
  }
  function band(hz, q) {
    const b = ctx.createBiquadFilter();
    b.type = 'bandpass';
    b.frequency.value = hz;
    b.Q.value = q;
    return b;
  }
  function texture(sample, speed) {
    const s = track(ctx.createBufferSource());
    s.buffer = sample;
    s.playbackRate.value = speed;
    s.loop = true;
    return s;
  }

  // Independent speeds and slow amplitude changes keep the air and spray moving.
  function layer(bus, hz, gain, speed, sway, x, sample = grain) {
    const s = texture(sample, speed), level = ctx.createGain();
    const wave = track(ctx.createOscillator()), depth = ctx.createGain();
    wave.frequency.value = sway;
    depth.gain.value = gain * (sway < 1 ? .48 : .13);
    wave.connect(depth).connect(level.gain);
    level.gain.value = gain;
    const out = hz ? s.connect(band(hz, .83)) : s;
    out.connect(level).connect(pan(bus, x));
    s.start(0, random(0, sample.duration));
    wave.start();
    return [s, wave];
  }
  function spray(on) {
    if (on && !stream && active) {
      const bus = ctx.createGain();
      bus.connect(master);
      bus.gain.value = 0;
      bus.gain.setTargetAtTime(1, ctx.currentTime, .046);
      const voices = [
        ...layer(bus, 570, .106, .93, 2.7, -.13),
        ...layer(bus, 3300, .046, 1.12, 4.1, .12),
        ...layer(bus, 0, .19, 1, 1.6, .05, drops)
      ];
      stream = { bus, voices };
    } else if (!on && stream) {
      const t = ctx.currentTime;
      stream.bus.gain.setTargetAtTime(0, t, .033);
      for (const voice of stream.voices) voice.stop(t + .19);
      stream = null;
    }
  }
  function water(on) {
    pouring = !!on;
    spray(pouring);
  }

  // Short contact sounds share a sample but use a different offset for each hit.
  function strike(source, output, bus, time, level, duration, attack) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(level, time + attack);
    g.gain.exponentialRampToValueAtTime(.00001, time + duration);
    output.connect(g).connect(bus);
    if (source.buffer) source.start(time, random(0, source.buffer.duration));
    else source.start(time);
    source.stop(time + duration + .005);
  }
  function pitch(bus, time, hz, to, volume, duration, attack = .004) {
    const s = track(ctx.createOscillator());
    s.frequency.setValueAtTime(hz, time);
    s.frequency.exponentialRampToValueAtTime(to, time + duration * .56);
    strike(s, s, bus, time, volume, duration, attack);
  }
  function distance() {
    if (!active) return;
    const t = ctx.currentTime + .01;
    const bus = pan(master, random(-.77, .77));
    if (Math.random() < .75) {
      const f = random(1550, 2100);
      pitch(bus, t, f, f * 1.37, .011, .17, .04);
      pitch(bus, t + .165, f * 1.32, f * .89, .009, .21, .04);
      if (Math.random() < .5) pitch(bus, t + .42, f, f * 1.16, .007, .12, .023);
    } else {
      for (const offset of [0, .19]) {
        pitch(bus, t + offset, 1195, 1190, .012, 1.35);
        pitch(bus, t + offset, 1210, 1205, .005, .93);
        pitch(bus, t + offset, 2996, 2988, .003, .36);
      }
    }
    skyTimer = setTimeout(distance, random(14000, 31000));
  }

  const interval = { dirt: .083, scratch: .058, step: .16, rustle: .1, twist: .09, pat: .075 };
  function event(name, strength = 1) {
    if (!active || !(strength > 0)) return;
    const t = ctx.currentTime;
    if (t - (last.get(name) ?? -1) < (interval[name] || .035)) return;
    last.set(name, t);
    const v = Math.min(1, strength), scale = random(.92, 1.08);
    const bus = pan(master, name === 'step' ? (foot *= -1) * .16 : random(-.09, .09));
    const tap = (delay, a, b, vol, len) =>
      pitch(bus, t + delay, a * scale, b * scale, vol * v, len);
    function rub(delay, hz, vol, len, attack = .008, ratio = .63) {
      const s = texture(grain, 1), f = band(hz * scale, .89);
      f.frequency.setValueAtTime(hz * scale, t + delay);
      f.frequency.exponentialRampToValueAtTime(hz * scale * ratio, t + delay + len * .7);
      s.connect(f);
      strike(s, f, bus, t + delay, vol * v, len, attack);
    }
    function crumbs(n, span, hz, volume) {
      for (let i = 0; i < n; i++)
        rub(random(0, span), hz * random(.65, 1.55), volume * random(.4, 1), random(.027, .086), .002);
    }
    switch (name) {
      case 'dirt':
        rub(0, 470, .52, .34, .025);
        rub(.026, 1550, .14, .26, .03);
        crumbs(5, .17, 1430, .14); break;
      case 'scratch':
        rub(0, 1190, .23, .24, .019, 1.45);
        crumbs(3, .072, 2470, .085); break;
      case 'stone':
        rub(0, 1140, .39, .094, .001);
        tap(0, 730, 704, .073, .157);
        tap(.003, 1850, 1842, .028, .18);
        tap(.064, 540, 513, .031, .09); break;
      case 'lift':
        rub(0, 370, .4, .33, .04, 2.1);
        rub(.045, 1650, .13, .31, .05, 1.45);
        crumbs(4, .21, 1250, .095); break;
      case 'drop':
        tap(0, 245, 103, .091, .16);
        rub(0, 590, .39, .18, .004);
        crumbs(4, .106, 1100, .12); break;
      case 'rustle':
        rub(0, 2800, .123, .3, .043);
        rub(.079, 1600, .15, .27, .033, 1.6);
        crumbs(5, .17, 3370, .051); break;
      case 'pat':
        rub(0, 320, .65, .22, .003);
        rub(0, 1820, .145, .103, .002);
        tap(0, 161, 83, .077, .13); break;
      case 'step':
        rub(0, 220, .52, .24);
        rub(.046, 690, .175, .23, .04);
        crumbs(3, .1, 1450, .075); break;
      case 'end':
        [392, 587.33, 783.99].forEach((hz, i) => {
          pitch(bus, t + i * .18, hz, hz, .065 * v, 1.9, .021);
          pitch(bus, t + i * .18, hz * 2.01, hz * 2, .015 * v, .59, .012);
        }); break;
      case 'click':
        tap(0, 605, 425, .047, .076);
        rub(0, 1640, .086, .057, .002); break;
      case 'paper':
        rub(0, 1500, .175, .34, .063, 2.3);
        rub(.11, 2750, .19, .32, .039, .29);
        rub(.195, 520, .28, .18); break;
      case 'twist':
        rub(0, 840, .244, .25, .028, 2.4);
        rub(.072, 1540, .163, .19, .013, .31);
        crumbs(4, .117, 1960, .086); break;
    }
  }

  function start() {
    if (!enabled || active || document.hidden) return;
    active = true;
    master.gain.setTargetAtTime(.82, ctx.currentTime, .02);
    layer(master, 265, .047, .85, .083, -.4);
    layer(master, 980, .017, 1.09, .127, .43);
    skyTimer = setTimeout(distance, random(4500, 9000));
    spray(pouring);
  }
  function wake() {
    if (!enabled || document.hidden) return;
    clearTimeout(pauseTimer);
    try {
      if (!ctx) prepare();
      if (ctx.state === 'running') start();
      else ctx.resume().then(start).catch(() => {});
    } catch { enabled = false; }
  }
  function quiet(immediate) {
    clearTimeout(skyTimer);
    clearTimeout(pauseTimer);
    active = false;
    stream = null;
    last.clear();
    if (!ctx || !master) return;
    const t = ctx.currentTime;
    if (immediate) master.gain.setValueAtTime(0, t);
    else master.gain.setTargetAtTime(0, t, .006);
    for (const voice of playing) voice.stop(t + (immediate ? 0 : .035));
    playing.clear();
    const pause = () => { if (!active) ctx.suspend().catch(() => {}); };
    if (immediate) pause();
    else pauseTimer = setTimeout(pause, 60);
  }
  function enable(on) {
    enabled = !!on && !!Audio;
    if (!enabled) quiet(false);
    else if (touched || navigator.userActivation?.isActive) wake();
    return enabled;
  }
  function unlock() {
    touched = true;
    if (enabled && (!active || ctx?.state !== 'running')) wake();
  }
  for (const type of ['pointerdown', 'touchend', 'click', 'keydown'])
    window.addEventListener(type, unlock, { capture: true, passive: true });
  function hide() {
    pouring = false;
    quiet(true);
  }
  function show() { if (touched || ctx) wake(); }
  document.addEventListener('visibilitychange', () => document.hidden ? hide() : show());
  window.addEventListener('pagehide', hide);
  window.addEventListener('pageshow', show);
  return { enable, event, water };
})();


// ─── water ───
// All dimensions are in the garden's 1600 x 900 design space. Emitted beads
// keep their original ballistic paths when the watering can moves away.
const shower = (() => {
  const streams = [], splashes = [], rose = [];
  const RATE = 483, TWO_PI = 2 * Math.PI;
  let seed = 30851;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const mix = (a, b, t) => a + (b - a) * t;
  let nozzle = 0, time = 0, carry = 0, sinceStart = 0, last = null, nextHit = 0;

  // The rose is viewed almost edge on. A spiral layout gives close, even
  // spacing on the perforated disc; outer holes feed the wider spray.
  for (let i = 0; i < 23; i++) {
    const a = 2.39996323 * i, r = Math.sqrt((i + .42) / 23);
    rose.push([Math.cos(a) * r, Math.sin(a) * r]);
  }

  function emit(x, y, tx, ty, age) {
    const hole = rose[nozzle++ % rose.length];
    const u = hole[0], v = hole[1];
    const dx = tx - x, dy = ty - y;
    const dist = Math.hypot(dx, dy);
    const travel = Math.min(.56, Math.max(.14, .416 * Math.sqrt(dist / 354)));
    const sag = Math.min(Math.max(0, dy) * .77, 970 * travel * travel);
    const axis = Math.atan2(dy - sag, dx);
    const sx = x + 36 * u * Math.sin(axis) + 11 * v * Math.cos(axis);
    const sy = y - 36 * u * Math.cos(axis) + 11 * v * Math.sin(axis);
    const spread = Math.min(1.2, Math.max(.5, dist / 354));
    const a = u + (random() - .5) * .36;
    const b = v + (random() - .5) * .38;
    const endX = tx + (85 * a - 44 * b) * spread;
    const endY = ty + (25 * a + 47 * b) * spread;
    const life = travel * (.952 + .1 * random() + .015 * v);
    const curve = Math.min(970 * life * life, Math.max(0, endY - sy) * .91);
    const large = random() < .11;
    streams.push({
      sx, sy, endX, endY, curve, life, age,
      radius: large ? 1.6 + .58 * random() : .54 + 1.07 * random(),
      trail: .009 + .023 * random(),
      opacity: .53 + .44 * random(), large
    });
  }

  function land(x, y, age) {
    // Local glints and tiny rebounds instead of persistent standing water.
    if (random() < .31) {
      const life = .12 + .10 * random();
      const dx = (random() - .55) * 36;
      const dy = (random() - .43) * 9;
      splashes.push({ x, y, age, life, dx, dy, peak: 228 * life * life,
        size: .72 + random(), shine: random() < .047 });
    }
  }

  function paintSplashes(ctx, dt, alpha) {
    let count = 0;
    for (const s of splashes) {
      s.age += dt;
      if (s.age >= s.life) continue;
      splashes[count++] = s;
      const t = s.age / s.life, fade = (1 - t) * (1 - .2 * t);
      const bx = s.x + s.dx * t, by = s.y + s.dy * t - 4 * s.peak * t * (1 - t);
      ctx.globalAlpha = alpha * fade;
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = 'rgba(239,251,238,.63)';
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, 1 + 6 * t, .6 + 2.64 * t, -.1, .1, 2.55);
      ctx.stroke();
      ctx.fillStyle = '#add6d5';
      ctx.beginPath();
      ctx.ellipse(bx, by, s.size, s.size * 1.33, .43, 0, TWO_PI);
      ctx.fill();
      ctx.fillStyle = '#fff9dc';
      ctx.beginPath();
      ctx.arc(bx - .24, by - .62, s.size * .65, 0, TWO_PI);
      ctx.fill();
      if (s.shine) {
        const z = Math.sin(Math.PI * t) * 5.2;
        ctx.globalAlpha = alpha * .84 * Math.sin(Math.PI * t);
        ctx.beginPath();
        ctx.moveTo(bx, by - z * 1.44);
        ctx.quadraticCurveTo(bx + .45, by - .54, bx + z, by);
        ctx.quadraticCurveTo(bx + .45, by + .54, bx, by + z * 1.44);
        ctx.quadraticCurveTo(bx - .45, by + .54, bx - z, by);
        ctx.quadraticCurveTo(bx - .45, by - .54, bx, by - z * 1.44);
        ctx.fill();
      }
    }
    splashes.length = count;
  }

  function paintBead(ctx, p, alpha) {
    const t = p.age / p.life;
    const u = Math.max(0, t - p.trail / p.life * (1.58 - .84 * t + 2.95 * (1 - t) ** 8));
    const dx = p.endX - p.sx, dy = p.endY - p.sy;
    const x = p.sx + t * dx, y = p.sy + t * dy - p.curve * t * (1 - t);
    const ex = p.sx + u * dx, ey = p.sy + u * dy - p.curve * u * (1 - u);
    const vx = x - ex, vy = y - ey;
    const inv = 1 / Math.sqrt(vx * vx + vy * vy + .00001);
    const nx = -vy * inv, ny = vx * inv;
    const r = p.radius * (.87 + .25 * t);
    const rx = r * nx, ry = r * ny;
    const mx = ex + vx * .63, my = ey + vy * .63;
    // A tapered translucent body and a narrower, broken sun-facing edge.
    ctx.globalAlpha = alpha * p.opacity;
    ctx.fillStyle = 'rgba(134,201,212,.77)';
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.quadraticCurveTo(mx + rx, my + ry, x + rx, y + ry);
    ctx.quadraticCurveTo(x + ry * 2, y - rx * 2, x - rx, y - ry);
    ctx.quadraticCurveTo(mx - rx, my - ry, ex, ey);
    ctx.fill();
    ctx.strokeStyle = 'rgba(239,255,250,.90)';
    ctx.lineWidth = .55 + .32 * r;
    ctx.beginPath();
    ctx.moveTo(ex + .14 * vx, ey + .14 * vy);
    ctx.lineTo(x + rx * .6, y + ry * .6);
    ctx.stroke();
    if (p.large) {
      ctx.fillStyle = '#fffee6';
      ctx.beginPath();
      ctx.arc(x + rx * .53, y + ry * .53, r * .48, 0, TWO_PI);
      ctx.fill();
    }
  }

  function draw(ctx, dt, running, x, y, tx, ty, onHit) {
    dt = Math.min(.05, Math.max(0, dt || 0));
    time += dt;
    if (!running && !streams.length && !splashes.length) {
      last = null; sinceStart = carry = 0;
      return;
    }
    ctx.save();
    const alpha = ctx.globalAlpha;
    ctx.lineCap = 'round';
    // Advance only old drops before emitting new ones. The release tail can
    // finish even with an absent pointer; it uses the last known trajectory.
    let count = 0;
    const hits = [];
    for (const p of streams) {
      p.age += dt;
      if (p.age < p.life) streams[count++] = p;
      else {
        const age = p.age - p.life;
        land(p.endX, p.endY, age - dt);
        hits.push(p);
      }
    }
    streams.length = count;
    if (running && Number.isFinite(x+y+tx+ty)) {
      const prev = last || {x,y,tx,ty};
      sinceStart += dt;
      const flux = RATE * Math.min(1, .54 + 7.4 * sinceStart);
      carry += flux * dt;
      while (carry >= 1) {
        carry -= 1;
        const age = carry / flux, k = dt ? Math.max(0, 1 - age / dt) : 1;
        emit(mix(prev.x,x,k), mix(prev.y,y,k), mix(prev.tx,tx,k), mix(prev.ty,ty,k), age);
      }
      last = {x,y,tx,ty};
    } else {
      last = null; sinceStart = carry = 0;
    }
    paintSplashes(ctx, dt, alpha);
    for (const p of streams) paintBead(ctx, p, alpha);
    ctx.restore();
    // Fixed-rate impact samples preserve the wetting rate across frame rates.
    if (hits.length && onHit) {
      nextHit = Math.max(nextHit, time - dt);
      while (nextHit < time - 1e-9) {
        const p = hits[Math.floor(random() * hits.length)];
        nextHit += 1 / 30;
        onHit(p.endX, p.endY);
      }
    }
  }
  function clear() {
    streams.length = splashes.length = 0;
    last = null;
    nozzle = carry = sinceStart = time = nextHit = 0;
  }
  return { draw, clear };
})();


// ─── bed ───
// Local coordinates in the plane of the bed. x is lateral, y is towards the
// gardener. Granules also have a vertical coordinate z for ballistic motion.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const tau=Math.PI*2, {sin,cos,abs,sqrt,pow}=Math;
function randomSeed(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function sheet(w,h){let d=document.createElement('canvas');d.width=w;d.height=h;return d}
function oval(c,x,y,w,h,fill,rotation=0){
 c.beginPath();c.ellipse(x,y,w,h,rotation,0,tau);c.fillStyle=fill;c.fill();
}
function shade(c,x,y,w,h,col='#1d0e08c2'){
 c.save();c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,.18,0,0,1);g.addColorStop(0,col);g.addColorStop(1,'#15070100');oval(c,0,0,1,1,g);c.restore();
}
function path(c,a){c.beginPath();for(let p of a)c.lineTo(...p);c.closePath()}
function contour(n,seed,variation=.15){
 const rand=randomSeed(seed);
 return Array.from({length:n},(_,i)=>{let a=tau*i/n,r=1+(rand()-.5)*variation+.03*sin(7*a);return[r*cos(a),r*sin(a)]})
}
function rough(c,shape,x,y,w,h){c.beginPath();for(let [a,b] of shape)c.lineTo(x+a*w,y+b*h);c.closePath()}
const soil=(()=>{
 const textures=[],rim=contour(84,721),cut=contour(73,12),scuffed=contour(42,28);
 let air=[],rub=[],grains=[],spots=[],heap=[],crumbs=[],seep=[],grainMap,holes,waterLayer;
 const rand=randomSeed(2467);
 function init(bg){
  // Each clod has a cut-out earthen grain, inked underside and sunlit facets.
  for(let i=0;i<38;i++){
   let d=sheet(100,100),c=d.getContext('2d'),outline=contour(11+(i%7),471*i+331,.39);
   let top=15+30*rand();c.lineJoin='round';
   rough(c,outline,50,57,41,32);c.fillStyle='#2c140bba';c.fill();
   c.save();rough(c,outline,50,49,41,35);c.clip();
   c.drawImage(bg,390+rand()*1120,475+rand()*340,96,85,0,0,100,100);
   let light=c.createLinearGradient(36,12,59,79);light.addColorStop(0,'#ffb85c84');light.addColorStop(.43,'#7b381813');light.addColorStop(1,'#1d0b04c5');
   c.fillStyle=light;c.fillRect(0,0,100,100);
   path(c,[[1,35],[46,top-17],[72,top],[33,top-4],[10,52]]);c.fillStyle='#fdc37762';c.fill();
   for(let j=0;j<15;j++){let x=rand()*84+8,y=rand()*65+12;oval(c,x,y,rand()*3+.5,rand()*2+1,y<40?'#f0b66c64':'#210f0866',rand()*3)}
   c.restore();textures.push(d)
  }
  for(let i=0;i<220;i++){
   let a=tau*rand(),r=.94+.33*rand();
   crumbs.push({a,r,x:cos(a)*r,y:sin(a)*r,k:Math.floor(rand()*textures.length),s:rand()**2*32+4});
  }
  // Low portions of the heap appear first. The same surface is uncovered on return strokes.
  for(let i=0;i<215;i++){
   let a=tau*rand(),r=sqrt(rand()),x=cos(a)*r,y=sin(a)*r;
   heap.push({x,y,r,k:Math.floor(rand()*textures.length),s:rand()**2*38+10,p:rand()})
  }
  heap.sort((a,b)=>a.y-b.y);
  let map=sheet(620,340),c=map.getContext('2d');
  for(let i=0;i<390;i++){
   let a=rand()*tau,r=sqrt(rand()),x=cos(a)*r*190,y=sin(a)*r*99;
   clod(c,x+310,y+171,rand()**2*30+3,i);
  }
  grainMap=map;
  holes=sheet(850,480);waterLayer=sheet(680,400);reset();
 }
 function clod(c,x,y,s,i){if(s>0.3)c.drawImage(textures[i%textures.length],x-s/2,y-s/2,s,s)}
 function reset(){
   air=[];rub=[];grains=[];spots=[];seep=[];
   waterLayer?.getContext('2d').clearRect(0,0,680,400);cached='';
 }
 function scatter(x,y,amount=9,dir=0,energy=1){
  for(let i=0;i<amount;i++){
   const size=(Math.random()**2*21+3)*energy;
   air.push({x:x+(Math.random()-.5)*51,y:y+(Math.random()-.5)*28,z:6+Math.random()*14,vx:dir*83+(Math.random()-.5)*330*energy,vy:(Math.random()-.5)*174*energy,vz:70+Math.random()*218*energy,spin:Math.random()*8-4,t:0,size,k:Math.floor(Math.random()*textures.length),bounce:0});
  }
 }
 function scrape(x,y,dir,amount){
   rub.push({x,y,d:dir,k:amount});if(rub.length>100)rub.shift();
   scatter(x,y,Math.ceil(amount*6),dir,.62+.41*amount);
 }
 function update(dt){
  let kept=0;
  for(let p of air){
   p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt-550*dt*dt;p.vz-=1100*dt;
   if(p.z<=0){
     p.z=0;
     if(p.bounce++||p.size<9){grains.push(p);if(grains.length>260)grains.shift();continue}
     p.vz*=-.24;p.vy*=.39;p.vx*=.41;
   }
   air[kept++]=p;
  }air.length=kept;
  if(seep.length){
   let c=waterLayer.getContext('2d');let keep=0;
   for(let p of seep){p.t+=dt;
    if(p.t<1.35){seep[keep++]=p;
      if(p.t>p.next){
       let radius=p.r*(.4+.75*sqrt(p.t));
       c.save();c.translate(p.x+340,p.y+200);c.scale(1,.61);
       let g=c.createRadialGradient(0,0,0,0,0,radius);g.addColorStop(0,'rgba(29,13,13,.21)');g.addColorStop(.68,'rgba(34,16,15,.13)');g.addColorStop(1,'rgba(42,22,18,0)');
       c.fillStyle=g;rough(c,p.shape,0,0,radius,radius);c.fill();c.restore();p.next+=.15;
      }
    }
   }seep.length=keep;
  }
 }
 function wet(x,y){
   let rand=Math.random;
   seep.push({x,y,r:42+rand()*46,t:0,next:0,shape:contour(18,Math.floor(rand()*12000),.37)});
   spots.push({x,y,r:rand()*7+1,a:rand()*.32+.14})
 }
 function water(c,clock){
   if(!spots.length)return;
   c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.76;
   c.drawImage(waterLayer,-340,-200);c.restore();
   for(let i=0;i<spots.length;i++){
    let p=spots[i];c.globalAlpha=p.a*(.76+sin(i+clock*2.7)*.23);
    oval(c,p.x,p.y,p.r,p.r*.26,'#ffdfaf',-.2);if(i%6==0)oval(c,p.x+2,p.y-1,1.7,1.4,'#fffcea')
   }c.globalAlpha=1
 }
 let cached='';
 function ground(c,g,bulb){
   const{loose,depth,cover,pat,planted}=g;
   if(!loose && !depth)return;
   let frac=depth/12,open=frac*(1-cover),w=173*sqrt(sqrt(open)),h=91*sqrt(open),lift=44*open;
   // Cache the expensive cavity, lip and heap while only the hand is moving.
   let key=[Math.round(loose*120),Math.round(depth*4),Math.round(cover*140),Math.round(pat*40),planted,rub.length,grains.length].join('-');
   if(key!==cached){
    cached=key;let a=holes.getContext('2d');a.clearRect(0,0,850,480);a.save();a.translate(425,238);
    a.globalAlpha=loose*.89;
    shade(a,0,10,233,124,'#230c03bf');a.drawImage(grainMap,-310,-170);
    a.globalAlpha=1;
    if(frac<1){
     a.save();a.globalAlpha=(1-frac)*.74;
     for(let i=0;i<rub.length;i++){
      const p=rub[i];
      a.strokeStyle='#321a0e94';a.lineWidth=3+3*p.k;a.lineCap='round';a.beginPath();a.moveTo(p.x,p.y);a.quadraticCurveTo(p.x-p.d*26,p.y+7,p.x-p.d*54,p.y+5);a.stroke();
      clod(a,p.x+3,p.y,24*p.k+6,i+2)
     }a.restore();
    }
    for(let p of grains){if((p.x/193)**2+(p.y/115)**2<open)continue;clod(a,p.x,p.y,p.size,p.k)}
    if(open>0){
      shade(a,0,2,w+35,h+32);
      for(let t of crumbs)if(t.y<.14)clod(a,w*t.x,h*t.y,t.s*(.5+open*.7),t.k);
      a.save();rough(a,rim,0,0,w,h);a.clip();
      a.drawImage(campus,802,595,450,205,-w-30,-h-20,w*2+60,h*2+40);
      let grad=a.createLinearGradient(-35,-h,25,h);
      grad.addColorStop(0,'#18070678');grad.addColorStop(.16,'#3616088a');grad.addColorStop(.7,'#100608de');grad.addColorStop(1,'#210e07f2');
      a.fillStyle=grad;a.fillRect(-250,-140,500,280);
      for(let t of crumbs)if(t.y<0){a.globalAlpha=.34;clod(a,w*t.x*.89,h*t.y+8,t.s*.84,t.k)}a.globalAlpha=1;
      shade(a,0,12,w*.96,h*1.15,'#0d0503ed');
      a.strokeStyle='#c8956277';a.lineWidth=1.45;
      for(let i=0;i<7;i++){let x=(i<3?-1:1)*w*(.45+.1*(i%4)),y=-h*sqrt(1-(x/w)**2);a.beginPath();a.moveTo(x,y-8);a.bezierCurveTo(x+5,y+5,x-7,y+6,x+i*1.3,y+16+7*(i%3));a.stroke()}
      if(planted){shade(a,0,54,87,22);bulb(a,0,8+26*cover,133,0);a.fillStyle='#47230950';rough(a,cut,0,84,85,53);a.fill()}
      a.restore();
      for(let t of crumbs)if(t.y>=.1)clod(a,w*t.x,h*t.y,t.s*(.45+open*.7),t.k);
      if(planted && cover<.73){
       // The point projects above the front edge until earth closes over it.
       a.save();a.beginPath();a.rect(-64,-102,128,130-cover*160);a.clip();a.globalAlpha=clamp(1.6-cover*2.3);bulb(a,0,8+26*cover,133,0);a.restore()
      }
      let amount=sqrt(open),x=-227+cover*100,y=-6-lift*.42;shade(a,x,y+15,158*amount,93*amount);
      for(let p of heap){if(p.p>amount+.15)continue;
       clod(a,x+p.x*111*amount,y+p.y*67*amount-36*amount*(1-p.r*p.r),p.s*(.52+amount*.6),p.k)
      }
    }
    if(cover>0){
     let b=clamp(cover*1.25);a.globalAlpha=b;
     shade(a,-60+60*b,0,206,113,'#2a0c057d');
     for(let p of heap)if(p.p<cover){
       let x=-176*(1-cover)+p.x*175,y=p.y*88-30*(1-p.r**2)*(1-.77*pat);
       clod(a,x,y,p.s*(.81-.24*pat),p.k)
     }
     a.globalAlpha=1;
     if(pat>0){
       a.save();a.globalAlpha=pat*.52;rough(a,scuffed,0,-3,133,62);a.clip();a.drawImage(campus,930,590,290,142,-145,-73,290,142);
       a.fillStyle='#985c323f';a.fillRect(-150,-80,300,160);a.restore();
     }
    }
    a.restore();
   }
   c.drawImage(holes,-425,-238);
 }
 function airborne(c){
  for(let p of air){shade(c,p.x,p.y,p.size*.7,p.size*.34,'#180a0480');c.save();c.translate(p.x,p.y-p.z);c.rotate(p.spin*p.t);clod(c,0,0,p.size,p.k);c.restore()}
 }
 return{init,reset,ground,airborne,update,clod,scatter,scrape,wet,water};
})();


// ─── scene ───
// Scene composition. The background is a fixed painted plate. The hand, bulb,
// trowel and can use independent joints and coordinates; the soil is simulated.
const $=id=>document.getElementById(id);
const view=$('view'),ctx=view.getContext('2d',{alpha:false}),campus=$('campus'),items=$('items');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W,H=900,S,Fx,Fy,pixels,bg,clock=0;
function resize(){
  W=H*innerWidth/innerHeight;S=clamp(W/920,.68,1);Fx=W*.49;Fy=(W<700?541:535);
  pixels=Math.min(devicePixelRatio||1,2,2600/innerWidth,1800/innerHeight);
  view.width=Math.round(innerWidth*pixels);view.height=Math.round(innerHeight*pixels);
  bg=sheet(view.width,view.height);const c=bg.getContext('2d');c.scale(bg.width/W,bg.height/H);
  const width=Math.max(W,Math.min(1600,Math.max(1410,W*1.07))),height=Math.max(H,width*campus.naturalHeight/campus.naturalWidth);
  const x=(W-width)*(W<750?.98:.51),y=(H-height)*.39;
  c.drawImage(campus,x,y,width,height);
  // Loose bulbs at the basket suggest the size of the object to pick up.
  c.save();c.translate(Fx,Fy);c.scale(S,S);
  let bx=Math.max(-468,-Fx/S*.68);
  if(W>740){
   shade(c,bx+17,118,126,31,'#160903dc');bulb(c,bx+36,61,136,.67);
   shade(c,bx-43,170,118,24);bulb(c,bx-40,96,177,-.33)
  }else{let lx=-Fx/S+54;shade(c,lx+20,168,113,23);bulb(c,lx+61,112,129,.36);bulb(c,lx-6,128,151,-.53)}
  c.restore();
}
function bulb(c,x,y,h,angle){
  c.save();c.translate(x,y);c.rotate(angle);let w=h*393/536;
  c.drawImage(items,754,55,393,536,-w/2,-h*.50,w,h);c.restore()
}
function sleeve(c){
 // Extend the ribbed wool cuff to the wrist, behind the drawn hand.
 c.save();c.translate(536,113);c.rotate(-.66);
 let grad=c.createLinearGradient(0,-90,0,90);
 for(let [v,p] of [[0,'#813416'],[.28,'#ac431d'],[.61,'#ce5b23'],[.9,'#e87730'],[1,'#a54115']])grad.addColorStop(v,p);
 path(c,[[-20,-79],[95,-96],[148,-92],[221,-105],[483,-114],[483,145],[177,105],[131,98],[75,97],[-30,72]]);
 c.fillStyle=grad;c.fill();c.clip();
 for(let i=-110;i<137;i+=8){c.lineWidth=3;c.strokeStyle='#521b0977';c.beginPath();c.moveTo(0,i);c.quadraticCurveTo(161,i*1.17,490,i*1.45);c.stroke();c.translate(0,2.4);c.strokeStyle='#ffae6660';c.lineWidth=1.6;c.stroke();c.translate(0,-2.4)}
 c.restore()
}
function shovel(c,x,y,roll,size,load,buried){
 let k=size*clamp(W/1170,.75,1.04);
 shade(c,x+109*k,y+77*k,202*k,59*k,'#190d09b4');
 c.save();
 if(buried>0){
  c.beginPath();c.rect(-1600,-1100,3200,2300);
  c.ellipse(x+16,y-2,79*buried,49*buried,0,0,tau,true);c.clip('evenodd');
 }
 c.translate(x,y);c.rotate(roll);c.scale(k,-k);c.translate(-44,-616);
 sleeve(c);c.drawImage(items,20,0,606,634,20,0,606,634);
 // Earth sticks to the metal until the wrist tips the blade.
 if(load>0){
  const rand=randomSeed(885);
  for(let i=0;i<97*load;i++){
    let r=sqrt(rand()),a=rand()*tau;
    soil.clod(c,165+103*cos(a)*r,513-76*cos(a)*r+58*sin(a)*r,rand()*34+9,i)
  }
 }
 c.restore();
 if(buried>0)for(let i=0;i<14;i++)soil.clod(c,x+64*buried+(i-7)*7,y+42*buried-i*1.8,buried*(17+sin(i)*7),i)
}
function holding(c,x,y,h,angle,part=0){
 // Separate palm and fingertip passes give real occlusion as the bulb is released.
 let k=h/180;
 c.save();c.translate(x+part*540,y-1);c.rotate(.18+part*.24);c.scale(k,k);c.translate(-100,-913);
 c.drawImage(items,480,744,140,456,488,744,780,456);
 c.drawImage(items,20,762,606,435,20,762,606,435);
 c.restore();
 if(part<.27){shade(c,x,75,130-part*40,36,'#140801cc');
 bulb(c,x,y,h,angle)}
 if(part<.3){
  c.save();c.translate(x+part*540,y-1);c.rotate(.18);c.scale(k,k);c.translate(-100,-913);
  c.beginPath();c.moveTo(64,1037);c.lineTo(63,974);c.lineTo(170,946);c.lineTo(259,969);c.lineTo(279,1054);c.closePath();c.clip();
  c.drawImage(items,20,762,606,435,20,762,606,435);c.restore();
 }
}
function can(c,x,y,bow){
 c.save();c.translate(x,y);c.rotate(-.83-.39*bow);c.scale(.89,.89);c.translate(-691,-878);
 c.drawImage(items,634,676,617,522,634,676,617,522);c.restore()
}
function leaf(c,x,y,size,turn,flip,alpha){
 c.save();c.translate(x,y);c.rotate(turn);c.scale(size*flip/58,size/58);c.globalAlpha=alpha;
 c.beginPath();c.moveTo(1,12);c.bezierCurveTo(-12,3,-33,2,-28,-10);c.quadraticCurveTo(-29,-18,-18,-18);c.quadraticCurveTo(-9,-33,-4,-21);c.lineTo(1,-11);c.quadraticCurveTo(3,-26,9,-24);c.quadraticCurveTo(19,-26,19,-20);c.bezierCurveTo(42,-16,17,2,1,12);
 c.fillStyle='#ffbc2e';c.fill();c.lineWidth=1.7;c.strokeStyle='#f7a115';c.stroke();
 c.beginPath();c.moveTo(-20,-16);c.quadraticCurveTo(-1,5,1,12);c.quadraticCurveTo(3,20,-3,37);c.moveTo(1,11);c.lineTo(16,-17);c.strokeStyle='#ffe578';c.stroke();c.restore()
}
function breeze(c,t,W=innerWidth*900/innerHeight){
 const r=randomSeed(777);c.save();
 for(let i=0;i<34;i++){
  let x=r()*W+sin(t*.6+i)*34,y=(r()*540-t*(2+6*r())+54000)%540;
  c.globalAlpha=.29+.23*sin(2*t+i);oval(c,x,y,r()*2+.4,r()*2+.5,'#fff7ba');
 }
 c.restore();
 for(let i=0;i<6;i++){
  let z=(t/(8+i*.77)+r()*5)%1,x=W*(r()-.14+.34*z)+69*sin(z*11+2*i);
  let y=-63+z*690+sin(z*23)*13,size=11+25*r();
  leaf(c,x,y,size,sin(t+i)*1.6+z*5,.72+.28*sin(i+z*29),clamp((1-z)*6)*.96)
 }
}
function label(c,s,x,y){
 c.save();c.font='600 21px sans-serif';c.textAlign='center';c.textBaseline='middle';
 let w=c.measureText(s).width+32;c.fillStyle='#28180cc9';c.beginPath();c.roundRect(x-w/2,y-20,w,40,20);c.fill();c.fillStyle='#fff1cb';c.fillText(s,x,y+1);c.restore()
}
function marking(c,note){
 c.save();c.translate(29,4);shade(c,28,17,162,29);
 c.rotate(.087);c.fillStyle='#9e652e';c.strokeStyle='#5d3519';c.lineWidth=3;
 path(c,[[-13,4],[-17,-159],[16,-159],[9,3]]);c.fill();c.stroke();
 let w=note.length>7?260:213;
 c.fillStyle='#804416';c.fillRect(-w/2,-179,w,100);
 path(c,[[-w/2,-186],[-w*.33,-189],[-21,-185],[w/2,-188],[w/2+1,-90],[16,-87],[-w/2,-89]]);
 let grad=c.createLinearGradient(0,-188,0,-87);grad.addColorStop(0,'#ffe7af');grad.addColorStop(1,'#d8964c');c.fillStyle=grad;c.fill();c.stroke();
 for(let i=0;i<27;i++){c.beginPath();c.moveTo(-w/2,-183+i*3.52);c.bezierCurveTo(5,-183+i*3.5+sin(i)*6,41,-182+i*3.5,w/2,-184+i*3.53);c.strokeStyle='#81410725';c.lineWidth=.9;c.stroke()}
 for(let x of [-1,1]){oval(c,(w/2-12)*x,-136,4.3,4.3,'#674328');oval(c,(w/2-12)*x-1,-137,2,1.5,'#f4d59c')}
 c.fillStyle='#4a2e17';c.textAlign='center';c.font='bold 21px serif';c.fillText(note||'春天见',0,-140,w-39);
 c.font='17px serif';c.fillText('十一月 · 京师',0,-105);
 c.restore();
 for(let i=0;i<15;i++)soil.clod(c,2+i*4,7+sin(i)*6,17+6*cos(i*13),i)
}
function guide(c,stage,centerX,centerY,clock,amount,showHand){
 // Ground ellipse, fine ink cursor and an animated gesture cue.
 c.save();c.translate(centerX,centerY);
 let glow=.5+.5*cos(clock*3),wide=stage==='turn'?136:stage==='cover'?94:155;
 let high=stage==='turn'?125:wide*.43;
 c.lineWidth=2.6;c.strokeStyle='#ffe6a3';c.lineCap='round';c.lineJoin='round';c.shadowBlur=5;c.shadowColor='#57270f';
 c.setLineDash([9,10]);c.lineDashOffset=-clock*6;c.beginPath();c.ellipse(0,0,wide+glow*4,high+glow*3,0,0,tau);c.stroke();c.setLineDash([]);
 if(amount>0){c.beginPath();c.ellipse(0,0,wide+10,high+9,0,-Math.PI*.5,-Math.PI*.5+amount*tau);c.strokeStyle='#ffcd65';c.lineWidth=5;c.stroke()}
 if(!showHand){c.restore();return}
 c.strokeStyle='#fff5da';c.lineWidth=4;c.fillStyle='#fffaee';
 if(stage==='turn'){
   for(let sign of [-1,1]){c.save();c.scale(sign,1);c.beginPath();c.moveTo(128,-17);c.lineTo(142,4);c.lineTo(154,-20);c.stroke();c.restore()}
   c.restore();return;
 }
 let dx=0,dy=0;
 if(stage==='dig'||stage==='plant'){
   c.translate(stage==='plant'?-93:0,0);dy=-14+33*glow;
   c.beginPath();c.moveTo(-13,42);c.lineTo(0,53);c.lineTo(13,42);c.stroke()
 }else if(stage==='loosen'||stage==='cover'){
   for(let sign of stage==='cover'?[1]:[-1,1]){c.save();c.scale(sign,1);c.beginPath();c.moveTo(68,-10);c.lineTo(82,3);c.lineTo(68,16);c.moveTo(82,3);c.lineTo(46,3);c.stroke();c.restore()}
   dx=sin(clock*3)*18;
 }else{
  c.beginPath();c.arc(0,0,31+10*glow,0,tau);c.globalAlpha=.66;c.stroke();c.globalAlpha=1
 }
 c.translate(dx-2,dy);c.lineWidth=2.6;c.strokeStyle='#513119';c.scale(1.15,1.15);
 c.beginPath();c.moveTo(-6,22);c.lineTo(-21,4);c.bezierCurveTo(-24,-2,-20,-6,-15,-3);c.lineTo(-8,2);
 c.lineTo(-8,-20);c.bezierCurveTo(-8,-27,1,-27,1,-20);c.lineTo(1,-7);
 c.bezierCurveTo(3,-11,9,-9,9,-6);c.bezierCurveTo(11,-9,16,-7,16,-3);c.bezierCurveTo(19,-6,24,-2,23,3);c.lineTo(20,17);c.lineTo(16,23);c.closePath();c.fill();c.stroke();c.restore()
}
function render(t,dt){
 const c=ctx,g=state;let st=g.stage;
 c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);
 c.scale(view.width/W,view.height/H);breeze(c,reduced?1.1:t);
 c.save();c.translate(Fx,Fy);c.scale(S,S);
 soil.update(dt);soil.ground(c,g,bulb);soil.water(c,t);
 const idle=!input&&!motion,breath=reduced?0:sin(t*2.15)*4, p=progress();
 if(st==='done'){marking(c,g.note)}
 else if(st==='water'){
    if(idle&&p===0)guide(c,st,0,0,t,p,true);
    const x=hand.x*.65+Math.min(256, W/S*.31),y=hand.y*.72-216-47*hand.tilt+breath;
    can(c,x,y,hand.tilt);shower.draw(c,dt,(!!input&&!motion)||motion?.type==='sip',x,y,hand.x,hand.y,hitDrop)
 }else if(st==='turn'||st==='plant'){
    if(st==='plant'&&!motion)guide(c,st,0,23,t,0,idle);
    let a=motion?.type==='place'?motion.u:0;
    let release=clamp((a-.4)/.60);
    let x=hand.x,y=hand.y+breath*.5;
    if(!g.planted||a>0)holding(c,x,y,mix(204,133,clamp(1+y/153)),g.angle,release);
    if(st==='turn'&&!motion)guide(c,st,x,y,t,0,true)
 }else{
   let pose=hand.roll;
   const show=idle&&t-lastMove>.62;
   let gx=st==='cover'?-191*(1-g.cover):0,gy=st==='cover'?-23:0;
   if(!motion&&!input)guide(c,st,gx,gy,t,p,show);
   if(st==='dig'){
    let v=Math.min(W*.34/S,204),x=-v-26;
    label(c,Math.round(g.depth)+' / 12 cm',Math.max(-W*.4/S+62,x),-132)
   }

   let lift=hand.lift;
   shovel(c,hand.x,hand.y+breath-lift,pose,1.12,hand.load,hand.buried);
 }
 if(st!=='water')shower.draw(c,dt,false,0,0,0,0,()=>{});
 soil.airborne(c);c.restore();
}


// ─── plans ───
const flowerPlans = (() => {
  const templates = [
    { id: 'heart', name: '爱心' },
    { id: 'butterfly', name: '蝴蝶' },
    { id: 'rainbow', name: '彩虹' },
    { id: 'bnu', name: 'BNU' },
    { id: 'star', name: '星愿' }
  ];

  // Read from the far edge towards the player. A is always the selected bulb.
  const beds = {
    heart: [
      '.BBB...BBB.',
      'BCCBB.BBBBA',
      'BCBBBBBAAAA',
      '.BBAAAAAAA.',
      '..AAAAAAA..',
      '....AAA....',
      '.....A.....'
    ],
    butterfly: [
      'AA..B.B..AA',
      'ABA..B..ABA',
      'AABA.B.ABAA',
      '.AAAABAAAA.',
      '..AABBBAA..',
      '.ABA.B.ABA.',
      '..AA...AA..'
    ],
    rainbow: [
      '...AAAAA...',
      '..ABBBBBA..',
      '.ABCCCCCBA.',
      'ABCDDDDDCBA',
      'ABCDEEEDCBA',
      'AFFDE.EDFFA',
      'FFFF...FFFF'
    ],
    // A small n keeps the letters legible with three columns per glyph.
    bnu: [
      '...........',
      'AA.........',
      'A.A.BB..C.C',
      'AA..B.B.C.C',
      'A.A.B.B.C.C',
      'AA..B.B.CCC',
      '...........'
    ],
    star: [
      '.....A.....',
      '....AAA....',
      'AAAABBBAAAA',
      '.AABBCBBAA.',
      '...ABBBA...',
      '..AAA.AAA..',
      '.AA.....AA.'
    ]
  };

  const color = code => code ? (code - 1) % 6 : -1;
  function make(id, code = 1) {
    if (!Number.isInteger(code) || code < 1 || code > 18) code = 1;
    const hue = color(code);
    const accent = [1, 0, 5, 1, 1, 2][hue];
    const light = hue === 3 ? 2 : 3;
    // The outer arch changes colour without losing a band of the rainbow.
    const spectrum = [0, 5, 2, 1, 4, 3].map(c => c === hue ? 0 : c);
    const palettes = {
      heart: [code, 13 + accent, 1 + light],
      butterfly: [code, 7 + [2, 4, 4, 4, 2, 4][hue]],
      rainbow: [code, ...spectrum.slice(1, 5).map(c => c + 1), 13 + spectrum[5]],
      bnu: [code, 1 + light, 1 + [2, 4, 4, 4, 2, 2][hue]],
      star: [code, 7 + (hue === 2 ? 5 : 2), 13 + (hue === 3 ? 1 : 3)]
    };
    if (!Object.prototype.hasOwnProperty.call(beds, id)) id = 'heart';
    return Array.from(beds[id].join(''), key => key === '.' ? 0 : palettes[id][key.charCodeAt(0) - 65]);
  }

  const goals = [
    {
      id: 'portrait', name: '毕业合照', who: '研三学姐',
      story: '我和两个室友约在敬文讲堂旁拍毕业照。红心上点三朵白花，正中那朵留给我。',
      reply: '我把照片发进宿舍群，老大圈出三朵白花说，咱仨总算有张都睁眼的合照了！',
      stamp: '同窗'
    },
    {
      id: 'wings', name: '晨跑搭子', who: '晨跑同学',
      story: '我俩每天跑过邱季端，步子总对不上。想看双色蝴蝶，两翼各添一朵重瓣花。',
      reply: '跑到蝶翼旁，我俩同时停下系鞋带。今天总算有一次踩在了同一个拍子上。',
      stamp: '并肩'
    },
    {
      id: 'postcard', name: '彩虹来信', who: '带队老师',
      story: '我答应给孩子们寄张师大的六色彩虹。左上角添个小太阳，桥下留条路吧。',
      reply: '我收到回信了。孩子们给小路画上自己的脚印，说长大了要顺着它走到师大。',
      stamp: '向阳'
    }
  ];

  function check(goalId, cells) {
    const hues = Array.from(cells, color);
    const count = hue => hues.filter(c => c === hue).length;
    const colors = new Set(hues.filter(c => c >= 0)).size;
    switch (goalId) {
      case 'portrait':
        return [
          { label: '至少种12朵红花', ok: count(0) >= 12 },
          { label: '恰好3朵白花', ok: count(3) === 3 },
          { label: '正中央种一朵白花', ok: hues[38] === 3 }
        ];
      case 'wings': {
        const mirrored = cells.every((c, i) => c === cells[i + 10 - 2 * (i % 11)]);
        const left = cells.some((c, i) => i % 11 < 5 && c >= 13);
        const right = cells.some((c, i) => i % 11 > 5 && c >= 13);
        return [
          { label: '恰好用两种颜色', ok: colors === 2 },
          { label: '左右位置、花色和花型对称', ok: mirrored && colors > 0 },
          { label: '左右各至少一朵重瓣花', ok: left && right }
        ];
      }
      case 'postcard':
        return [
          { label: '六种颜色都要有', ok: colors === 6 },
          { label: '左上角种一朵金黄花', ok: hues[0] === 2 },
          { label: '最下排中间三格留空', ok: cells[70] === 0 && cells[71] === 0 && cells[72] === 0 }
        ];
      default: return [];
    }
  }
  return { templates, make, goals, check };
})();


// ─── flowers2d ───
// Botanical illustrations, all curves and washes are painted at run time.
// The two caches share the same linework between the designer and the flower bed.
const tulipArt = (() => {
  const heads = new Map(), leaves = new Map();
  const { sin, PI, min, max } = Math;
  const mix = (a,b,t) => a+(b-a)*t;
  const hash = k => {
    let n = Math.imul(k|0, 0x9e3779b1);
    n = Math.imul(n^(n>>>16), 0x7feb352d);
    return ((n^(n>>>15))>>>0)/4294967296;
  };
  const random = s => () => ((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
  // Outline, basal stain, fold shadow, petal, sunlit wash, translucent lip, glint.
  const inks = [
    ['82232c','921e31','ca1732','f22a2a','ff5950','ff9580','ffdfaa'],
    ['974252','b93261','df4177','ff7ba4','ffaebb','ffdad5','fff7da'],
    ['97511a','ab4b0a','eb790e','ffb610','ffdc32','fff27c','fff9cc'],
    ['926947','a26236','c79558','f4dbb7','fff3d9','fffdf1','ffffff'],
    ['43234b','531951','752978','a03fb6','c56bd5','e9adf0','ffe3fc'],
    ['9f321d','b73612','e24e09','fc7214','ff9d22','ffd266','fff7bb']
  ].map(row=>row.map(s=>'#'+s));
  const greens=[
    ['25452e','364927','375d3b','447a53','709550','b8ca67','fff2ab'],
    ['254531','2e5130','32694e','54945e','8cbb5d','c8dc76','f9f8b1'],
    ['244428','385633','4d7533','719544','a7c353','ddec8c','fff7c1'],
    ['524932','705025','888437','a8ac4b','c9d468','f4eb9c','fff9bc']
  ].map(row=>row.map(s=>'#'+s));
  const sheet = (w,h) => {
    const a=document.createElement('canvas');
    a.width=w; a.height=h;
    return a;
  };
  function grad(c,x,y,X,Y,stops){
    const g=c.createLinearGradient(x,y,X,Y);
    for(const [t,col] of stops)g.addColorStop(t,col);
    return g;
  }
  function grain(c,r) {
    // Imperfect pigment adhesion. The transparent contour is never expanded.
    const w=c.canvas.width,h=c.canvas.height;
    const im=c.getImageData(0,0,w,h),d=im.data;
    let streak=0;
    for(let i=0;i<d.length;i+=4){
      if(d[i+3]===0)continue;
      streak=.64*streak+.36*(r()-.5);
      const n=(r()-.5)*14+streak*15;
      d[i]+=n;d[i+1]+=n;d[i+2]+=n*.76;
    }
    c.putImageData(im,0,0);
  }
  const at=(a,b,c,d,t)=>{
    const e=1-t;
    return a*e*e*e+3*b*e*e*t+3*c*e*t*t+d*t*t*t;
  };
  const pair=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  const tip=(a,b,c,d,t)=>[at(a[0],b[0],c[0],d[0],t),at(a[1],b[1],c[1],d[1],t)];
  function ink(c,col,size,a=1){
    c.strokeStyle=col;c.globalAlpha=a;c.lineWidth=size;c.stroke();
  }
  // Each blade is bounded by two independent curved sides. Secondary brush
  // strokes are drawn along those curves so they follow the grain of the petal.
  function blade(c, r, palette, p, shade=0, ripple=1, leaf=false) {
    const pts=[];
    for(let i=0;i<p.length;i+=2)pts.push([p[i],p[i+1]]);
    const [root,l1,l2,L,k1,k2,R,r2,r1]=pts;
    const [A,B,D,M,H,S,W]=palette;
    const mid=tip(L,k1,k2,R,.5);
    const center=tip(root,pair(l1,r1,.5),pair(l2,r2,.5),mid,.5);
    const w=max(1,Math.hypot(L[0]-R[0],L[1]-R[1]));
    const height=Math.hypot(root[0]-mid[0],root[1]-mid[1]);
    const edge=[], n=leaf?6:max(16,Math.ceil(w*.36));
    const phase=r()*6.28;
    for(let i=0;i<=n;i++){
      const t=i/n,u=tip(L,k1,k2,R,t);
      const a=sin(PI*t)*ripple;
      u[0]+=a*(r()-.5);
      u[1]+=a*((r()-.5)*1.36+sin(phase+22*t)*.79+sin(phase+11*t)*.6);
      edge.push(u);
    }
    function path(){
      c.beginPath();c.moveTo(...root);c.bezierCurveTo(...l1,...l2,...L);
      for(let j=1;j<edge.length;j++)c.lineTo(...edge[j]);
      c.bezierCurveTo(...r2,...r1,...root);c.closePath();
    }
    c.save();
    path();
    const far=shade<0;
    c.fillStyle=grad(c,...root,...mid,far?
        [[0,B],[.34,B],[.67,D],[.9,M],[1,H]]:
        [[0,B],[.16,D],[.45,M],[.75,shade>0?H:M],[.95,H],[1,leaf?S:shade>0?S:H]]);
    c.fill();
    c.save();c.clip();
    const nx=(root[1]-mid[1])/max(height,1),ny=(mid[0]-root[0])/max(height,1);
    const spread=max(w*.48,Math.hypot(l2[0]-r2[0],l2[1]-r2[1])*.36);
    const xx=nx*spread,yy=ny*spread;
    c.fillStyle=grad(c,center[0]-xx,center[1]-yy,center[0]+xx,center[1]+yy,[
      [0,W+'5b'],[.15,S+'3d'],[.38,H+'03'],[.61,D+'2a'],[.90,B+'4d'],[1,W+'2b']
    ]);
    c.fillRect(-160,-180,570,620);
    // A tapering wash over one segment of a vein.
    function brush(t,a,b,thick,stain,alpha) {
      const q=pair(l1,r1,t),s=pair(l2,r2,t),e=edge[Math.round(t*n)];
      const w0=tip(root,q,s,e,a),w1=tip(root,q,s,e,mix(a,b,.35)),w2=tip(root,q,s,e,mix(a,b,.68)),w3=tip(root,q,s,e,b);
      const ew=thick*nx,eh=thick*ny;
      c.beginPath();c.moveTo(...w0);
      c.bezierCurveTo(w1[0]+ew,w1[1]+eh,w2[0]+ew*.76,w2[1]+eh*.76,...w3);
      c.bezierCurveTo(w2[0]-ew*.4,w2[1]-eh*.4,w1[0]-ew*.34,w1[1]-eh*.34,...w0);
      c.globalAlpha=alpha;c.fillStyle=stain;c.fill();
    }
    for(let j=0;j<6;j++)brush(.06+j*.15+r()*.12,.08+r()*.22,.79+r()*.29,spread*(.084+r()*.24),j%2?S:B,.068+r()*.143);
    // Broad angular pigments by the throat, finer dry strokes toward the edge.
    for(let j=0;j<9;j++)brush(r(),0,.16+r()*.34,spread*.127,j%3?B:H,.1+r()*.24);
    const k=leaf?16:24;
    for(let j=0;j<k;j++){
      const t=r(),top=r()<.63;
      const a=top?.48+r()*.4:r()*.43;
      brush(t,a,min(1,a+.13+r()*.46),.24+r()*(top?1.12:.67),r()<.51?W:A,.091+r()*.195);
    }
    if(!leaf){
      // Transparent margin and occasional lost contour along the light-facing lip.
      const rim = (a,b) => {
        c.beginPath();
        for(let j=Math.floor(a*n);j<=b*n;j++)c.lineTo(...edge[j]);
      };
      rim(.01,.88);ink(c,S,5.8,.27);
      rim(.03,.77);ink(c,W,2.68,.63);
      rim(.09,.31);ink(c,W,1.75,.93);
      for(let j=0;j<7;j++)brush(r(),.57+r()*.35,.965+r()*.035,.54+r()*1.4,j%3?W:S,.19+r()*.24);
      const sun=r()*.32+.05;
      for(let j=0;j<4;j++)brush(sun+.14*r(),.46+r()*.26,.8+r()*.22,.98+r()*2.98,W,.126+.14*r());
      // Dry brush flecks give the thin rim a slightly torn, sunlit edge.
      for(let j=0;j<11;j++) {
        const t=r(),e=edge[Math.round(t*n)];
        c.fillStyle=r()<.22?A:W;
        c.globalAlpha=.16+r()*.43;
        c.fillRect(e[0],e[1]+1+r()*6,1.4*r(),.75+r()*2.2);
      }
    }else{
      brush(.47,.07,1,1.65,S,.67);
      brush(.51,.04,.85,.79,D,.75);
    }
    c.restore();
    path(); ink(c,A,leaf?1.23:1.08,leaf?.79:.6);
    c.beginPath();c.moveTo(...root);c.bezierCurveTo(...l1,...l2,...L);
    ink(c,S,.86,.6);
    c.beginPath();c.moveTo(...R);c.bezierCurveTo(...r2,...r1,...root);
    ink(c,A,.79,.62);
    c.restore();
  }
  function heart(c,r,x,y,s) {
    c.save();c.translate(x,y);c.scale(s,s);
    for(let j=-3;j<=3;j++) {
      const a=j*5.7, b=-12-r()*9;
      c.beginPath();c.moveTo(0,14);c.quadraticCurveTo(a*.6,-2,a,b);
      ink(c,'#f2ac34',1.55);
      c.fillStyle=j===0?'#ffd95a':'#632632';
      c.beginPath();c.ellipse(a,b,1.62,4.2,j*.102,0,PI*2);c.fill();
      c.fillStyle='#ffdb74';c.fillRect(a-1,b-2,1.65,1.65);
    }
    c.restore();
  }
  function blossom(c,code,stage){
    const shape=Math.floor((code-1)/6),p=inks[(code-1)%6],r=random(4805+861*code);
    const P=(pts,v=0,m=1)=>blade(c,r,p,pts,v,m);
    c.save();c.lineJoin='round';c.lineCap='round';
    if(stage===3){
      // Tightly wrapped bud with the first coloured seam visible under the sheath.
      P([100,195,29,179,-1,71,92,9,99,4,108,5,115,13,189,89,172,167],1,.5);
      blade(c,r,greens[3],[99,196,48,197,1,99,72,32,90,94,159,98,141,162,134,178,119,193],0,.2);
      blade(c,r,greens[2],[98,196,127,146,49,88,122,18,143,30,157,63,160,84,173,158,123,192],1,.1);
      P([93,45,92,37,99,19,106,6,133,26,148,41,152,63,142,45,122,33],1,.3);
    }else if(stage===4){
      // At first light the outer petals still overlap tightly at the waist.
      const pointed=shape===1,fluted=shape===2;
      P([101,186,9,116,46,37,68,23,80,16,102,2,121,12,171,19,172,149],0,fluted?2.3:.9);
      P([99,185,68,149,66,49,92,33,105,18,126,22,156,pointed?5:27,167,67,152,140],0,fluted?2.2:.95);
      P([97,186,20,143,25,94,35,pointed?7:26,63,43,97,30,119,71,138,97,136,155],1,fluted?1.96:.81);
      P([101,192,116,135,64,82,113,54,137,40,156,54,183,pointed?26:50,174,105,161,158],-1,.7);
      if(fluted)P([99,175,52,145,27,103,46,59,84,35,126,56,141,78,159,105,141,142],1,2.4);
      P([103,193,18,181,17,93,9,pointed?44:61,26,70,57,49,89,75,145,120,94,154],0,fluted?2:.79);
      P([101,193,52,175,57,109,97,86,141,60,167,73,193,pointed?42:62,173,90,201,163],1,fluted?2:.73);
      if(fluted)P([101,193,68,185,32,126,61,117,78,103,110,116,132,92,158,137,126,187],0,2.15);
    }else if(shape===0) {
      // A cup with two high shoulders, three rear petals and a low overlapping lip.
      P([102,179,73,152,37,47,66,24,89,6,112,1,142,25,163,51,141,150],0);
      P([98,187,20,163,18,48,29,30,54,19,70,17,91,47,105,82,123,131],1);
      P([102,183,104,108,99,64,120,40,142,15,179,34,175,27,192,50,175,158],0);
      P([96,179,29,145,31,87,60,61,80,46,138,47,154,79,163,107,140,161],-1);
      heart(c,r,103,100,1.27);
      P([102,191,32,180,23,125,5,49,31,54,49,37,73,63,108,102,91,151],1,1.4);
      P([101,192,94,143,105,84,132,68,153,55,182,62,195,48,186,88,184,177],0,.94);
      P([102,194,65,185,40,146,46,102,67,100,102,65,151,105,166,137,148,185],1,1.43);
    }else if(shape===1) {
      // Lily-flowered tulips have pointed, recurved ends and a narrow throat.
      P([96,187,70,106,98,66,91,4,108,21,129,43,129,65,132,106,111,127],0,.36);
      P([107,190,66,177,69,64,19,27,56,30,103,51,104,85,121,112,100,160],1,.66);
      P([99,191,118,130,85,89,120,59,141,43,157,42,178,19,142,76,191,130],0,.45);
      P([101,186,65,149,52,117,73,87,89,63,134,74,149,96,166,126,116,171],-1);
      heart(c,r,98,112,1.27);
      P([96,192,45,174,61,109,1,85,21,86,45,72,66,87,106,116,86,162],1,.64);
      P([94,193,108,143,110,97,150,83,169,76,189,81,200,71,148,95,172,163],0,.55);
      P([97,194,70,183,62,154,73,133,80,113,91,113,98,100,154,139,136,184],1,.35);
    }else{
      // Peony-flowered cultivars: shorter ruffled petals nested in alternating tiers.
      P([102,178,56,98,56,50,60,34,71,12,123,12,140,34,165,75,137,134],0,2.2);
      P([100,180,46,139,11,88,28,54,34,35,78,21,86,43,114,94,88,152],1,1.86);
      P([117,170,113,139,104,62,112,43,123,19,155,28,172,45,187,62,175,127],0,2);
      P([90,154,58,141,23,100,45,61,65,39,90,51,97,65,119,96,108,130],-1,2.25);
      P([111,151,85,117,88,59,103,52,120,40,149,48,159,66,173,91,141,129],1,2.1);
      P([96,123,81,110,58,77,81,65,95,59,114,63,120,77,130,92,114,116],0,1.7);
      heart(c,r,103,99,.94);
      P([96,154,64,147,59,98,62,82,79,72,91,83,95,93,112,113,97,150],1,1.96);
      P([93,151,83,118,94,91,111,84,123,79,135,79,142,86,154,123,131,139],0,2.05);
      P([97,174,43,159,5,108,10,71,19,61,45,60,61,81,92,116,78,137],0,2.35);
      P([99,171,130,132,129,104,145,82,164,59,183,54,195,69,192,98,179,142],1,2.45);
      P([99,174,73,168,54,126,66,104,83,84,117,93,133,111,147,133,114,159],1,2.34);
      P([97,186,37,164,25,148,6,114,28,108,33,90,59,101,83,113,80,168],1,2);
      P([95,184,106,142,114,114,148,110,164,109,179,92,199,106,179,133,165,177],0,2.08);
      P([103,188,59,183,45,152,40,129,63,128,89,109,116,127,134,135,128,174],0,2.39);
      P([94,188,95,159,115,130,134,130,151,128,155,134,173,128,165,150,146,187],1,2.17);
    }
    c.restore();
  }
  function foliage(c,variant,stage) {
    const r=random(44733+variant*19084),shade=variant%2;
    c.lineJoin='round';c.lineCap='round';
    const L=(p,k,v=0)=>blade(c,r,greens[k],p,v,.26,true);
    if(stage===1){
      L([103,198,78,171,108,104,55,37,70,42,81,50,92,60,122,91,123,144],1);
      L([95,198,87,144,97,65,146,10,114,55,160,126,130,157,119,172,107,186],2,1);
      L([104,199,80,179,70,151,73,116,85,145,128,173,128,184,121,192,114,197],1);
      return;
    }
    const a=r()*34,b=r()*32,n=stage===2?16:0;
    // Alternating upright and arched blades with a split, folded midrib.
    L([101,196,104,134,113,66+n,79+a*.86,42+n,88+a,54+n,109+a,59+n,117+a*.49,84+n,143,127,95,161],0,-1);
    L([102,198,89,125,45,88+n,31+a*.44,12+b*.9,55+a,54+n,76+a*.3,34+n,86+a*.26,88+n,94,130,94,153],1);
    L([99,196,95,104,137,50+b,186-a*.46,23+b,166-a*.31,52+b,184-a*.48,89+b,160-a*.61,108+b,123,134,124,170],shade?1:0);
    L([104,196,64,181,56,124+a,7+a*.30,102+b,46,100+b,52,95+b,69,113+b,86,131+b,82,179],shade?0:1,1);
    L([101,198,129,143,140,125,197-b*.3,108+a,163,118+a,155,153+b*.29,142,170,137,177,120,190],1,1);
    L([99,199,99,155,131,123,101-a*.62,85+b,116,96+b,139,122,126,157,121,175,118,185],shade?2:1,1);
  }
  function cached(map,key,scale,draw) {
    key=2*key+(scale>1?1:0);
    if(map.has(key))return map.get(key);
    const n=scale>1?384:194,el=sheet(n,n),c=el.getContext('2d',{willReadFrequently:true});
    c.setTransform(n/208,0,0,n/208,n*4/208,n*4/208);
    draw(c);grain(c,random(345+key));
    map.set(key,el);return el;
  }
  function crown(c,code,stage,w,h) {
    if(stage===3)code=(code-1)%6+1;
    const tex=cached(heads,3*code+stage-3,max(w,h)>172?2:1,d=>blossom(d,code,stage));
    c.drawImage(tex,-.52*w,-.52*h,1.04*w,1.04*h);
  }
  function head(c,x,y,width,code,seed=0){
    if(!(width>0&&Number.isInteger(code)&&code>=1&&code<=18))return;
    c.save();c.translate(x,y);
    c.rotate((hash(seed+357)-.5)*.132);
    crown(c,code,5,width,width);
    c.restore();
  }
  function draw(c,x,y,h,code,stage,seed=0,wind=0){
    if(!(h>0&&Number.isInteger(code)&&code>=1&&code<=18&&stage>=1))return;
    stage=min(5,stage|0);wind=max(-1,min(1,wind));
    const a=hash(seed+105),b=hash(seed-827),d=hash(seed+321),variant=(b*7)|0;
    const ws=[0,.09,.398,.5,.6,.615][stage]*h;
    const hs=[0,.136,.432,.534,.59,.64][stage]*h;
    c.save();
    const opacity=c.globalAlpha;
    c.translate(x,y);
    if(stage>=3){
      const high=stage===5,half=stage===4;
      const H=(high?.482:half?.389:.257)*h;
      const W=(high?.503:half?.335:.242)*h*(.965+.07*b);
      const sy=-(high?.55:half?.493:.422)*h;
      const centerToStem=H*(code>12&&stage!==3?.405:.436);
      const rest=(d-.5)*.39+.0464*(a-.5),angle=rest+.114*wind;
      // Compensate the tilt about the stem, keeping the flower's centre within ±6.5%.
      const sx=(a-.5)*h*.145+wind*h*.065+centerToStem*(sin(rest)-sin(angle));
      const sway=(d-.5)*h*.117;
      const wide=h*.0172,slim=h*.0132;
      const u=sy*.38,v=sy*.79;
      c.beginPath();
      c.moveTo(-wide,0);
      c.bezierCurveTo(sway-wide,u,sx-sway-slim,v,sx-slim,sy-.036*h);
      c.lineTo(sx+slim,sy-.036*h);
      c.bezierCurveTo(sx-sway+slim,v,sway+wide,u,wide,0);
      c.closePath();
      c.fillStyle=grad(c,0,0,sx,sy,[[0,'#253f28'],[.28,'#437449'],[.55,'#789e3e'],[.9,'#96b346'],[1,'#6b7b2b']]);
      c.fill();ink(c,'#384e2e',max(.46,h*.0042),opacity);
      c.beginPath();c.moveTo(-wide*.57,0);
      c.bezierCurveTo(sway-wide*.57,u,sx-sway-slim*.58,v,sx-slim*.61,sy-.017*h);
      ink(c,'#dae78d',max(.36,h*.0069),.88*opacity);c.globalAlpha=opacity;
      c.save();c.translate(sx,sy);
      c.rotate(angle);
      c.scale(a>.56?-1:1,1);
      c.translate(0,-centerToStem);
      crown(c,code,stage,W,H);
      c.restore();
    }
    const phase=min(3,stage);
    const tex=cached(leaves,phase*7+(phase===1?0:variant),max(ws,hs)>215?2:1,d=>foliage(d,variant,phase));
    c.transform(variant%2?1:-1,0,-.07*wind-(a-.5)*.065,1,0,0);
    c.drawImage(tex,-.52*ws,-1.01*hs,1.04*ws,1.04*hs);
    c.restore();
  }
  return {draw,head};
})();


// ─── store ───
// 郁见京师 · 本地存档及同源校园接口。经典脚本，加载在游戏逻辑之前。
const gardenStore = (() => {
  'use strict';
  const primary = 'bnu:tulips:v2';
  const backup = primary + ':backup';
  const maxTextLength = 65536;
  const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  function check(value, message) {
    if (!value) throw new Error(message);
  }
  function field(obj, key) {
    check(obj !== null && typeof obj === 'object' && !Array.isArray(obj) && has(obj,key),
      '存档缺少必要字段，或记录类型错误。');
    return obj[key];
  }
  function integer(value, lo, hi, label) {
    check(Number.isSafeInteger(value) && value >= lo && value <= hi,
      label + '必须是 ' + lo + ' 到 ' + hi + ' 之间的整数。');
    return value;
  }
  function flag(value, label) {
    check(typeof value === 'boolean', label + '必须是布尔值。');
    return value;
  }
  function id(value) {
    check(typeof value === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(value)
      && !['__proto__','constructor','prototype'].includes(value), '花圃编号无效。');
    return value;
  }
  // 旧版寄语中可含引号、尖括号等原文，呈现层一律按纯文本显示。
  function plain(value, lo, hi, label) {
    check(typeof value === 'string' && !/[\u0000-\u001f\u007f-\u009f\ud800-\udfff]/u.test(value),
      label + '应是合法文本，且须去除控制字符。');
    const n = Array.from(value).length;
    check(n >= lo && n <= hi, label + '长度应为 ' + lo + ' 至 ' + hi + ' 个字符。');
    return value;
  }
  function list(value, lo, hi, label, visit) {
    check(Array.isArray(value) && value.length >= lo && value.length <= hi,
      label + '的数量或格式有误。');
    const result = [];
    for (let i = 0; i < value.length; ++i) {
      check(has(value,i),label + '有缺失记录。');
      result.push(visit(value[i]));
    }
    return result;
  }
  function slot(source) {
    const get = key => field(source,key);
    return {
      id:id(get('id')),
      name:plain(get('name'),1,16,'花圃名称'),
      cells:list(get('cells'),77,77,'花圃格子',x => integer(x,0,18,'格子编号')),
      code:integer(get('code'),1,18,'选中品种'),
      goal:integer(get('goal'),0,2,'委托编号'),
      stage:integer(get('stage'),0,6,'花期阶段'),
      note:plain(get('note'),0,24,'留言'),
      stamp:flag(get('stamp'),'纪念章领取标记'),
      manual:flag(get('manual'),'亲手种植标记'),
      updated:integer(get('updated'),0,8640000000000000,'更新时间')
    };
  }
  function clean(source) {
    check(field(source,'version') === 2, '请选择 2 版郁金香花圃存档。');
    const active = id(field(source,'active'));
    const slots = list(field(source,'slots'),1,12,'花圃',slot);
    const ids = new Set(slots.map(s => s.id));
    check(ids.size === slots.length, '花圃编号重复。');
    check(ids.has(active), '当前花圃不存在。');
    const earned = list(field(source,'earned'),0,3,'委托纪念章',v => integer(v,0,2,'已得委托编号'));
    check(new Set(earned).size === earned.length, '已得委托编号重复。');
    return {version:2,active,slots,earned};
  }
  function parse(text) {
    check(typeof text === 'string' && text.length > 0 && text.length <= maxTextLength,
      '请选择内容完整、大小合适的花圃存档。');
    let data;
    try { data = JSON.parse(text); }
    catch { throw new Error('存档格式有误，请选择有效的 JSON 文件。'); }
    return clean(data);
  }
  function dump(db) {
    return JSON.stringify(clean(db),null,2);
  }
  function getStored(key) {
    try { return parse(window.localStorage.getItem(key)); }
    catch { return null; }
  }
  function read() {
    return getStored(primary) || getStored(backup);
  }
  function write(db) {
    try {
      const json = JSON.stringify(clean(db));
      const old = getStored(primary);
      if (old) {
        const prior = JSON.stringify(old);
        if (prior === json) return true;
        window.localStorage.setItem(backup,prior);
      }
      // 主档损坏时跳过备份轮换，保留最近一份有效副本。
      window.localStorage.setItem(primary,json);
      return true;
    } catch { return false; }
  }
  function copy(value) {
    if (value === undefined) return undefined;
    return typeof structuredClone === 'function' ? structuredClone(value) :
      JSON.parse(JSON.stringify(value));
  }
  function connect(callbacks) {
    check(callbacks && ['snapshot','advance','exit'].every(k => typeof callbacks[k] === 'function'),
      '请提供读取花圃、推进日历和退出游戏三个回调。');
    const {snapshot,advance,exit} = callbacks;
    window.BNUTulips = Object.freeze({
      version:2,
      snapshot() { return copy(snapshot()); },
      advance(n = 1) {
        integer(n,1,5,'推进步数');
        return advance(n);
      },
      exit() { return exit(); }
    });
    return window.BNUTulips;
  }
  function emit(type,payload) {
    check(typeof type === 'string' && /^[a-z][a-z0-9_-]{0,63}$/.test(type),'事件名无效。');
    return window.dispatchEvent(new CustomEvent('bnu:tulips:' + type,{detail:copy(payload)}));
  }
  return Object.freeze({read,write,dump,parse,connect,emit});
})();


// ─── game ───
const list=['loosen','dig','turn','plant','cover','press','water','done'];
const phases={
 loosen:['松土',0,'<b>按住土面，左右拖动</b>小铲，把硬土松一松。'],
 dig:['挖坑',1,'<b>按住往下拉，再松手</b>。多挖几铲，看看坑深。'],
 turn:['转正种球',2,'<b>左右滑动</b>转一转，浅色的芽尖要朝上。'],
 plant:['入坑',2,'芽尖朝上啦。<b>把种球拖进坑里</b>，根盘朝下。'],
 cover:['覆土',3,'<b>从左往右推</b>，分几次把坑边的土送回去。'],
 press:['轻压',3,'<b>按住土面</b>，用铲背轻轻压一压，松紧正好。'],
 water:['浇水',4,'<b>按住花床，缓缓移动</b>，让水慢慢渗进土里。'],
 done:['种下春天',5,'等开春了，记得来这里看看。']
};
let key='jingshi.onebulb.2.1';
const blank=()=>({stage:'loosen',loose:0,depth:0,cover:0,pat:0,angle:-Math.PI*2/3,planted:false,drops:0,note:'',marked:false});
let writable=true,state=blank(),sound=true,hand={x:143,y:-58,roll:-.19,lift:0,load:0,buried:0,tilt:0};
let input=null,motion=null,last=0,lastMove=-9,lastClink=0,lastSoil=0,ready=false,toastTimer,lastSaved=0;
const panel=$('panel'),content=$('content');
const moveTo=(x,y,roll=-.15)=>Object.assign(hand,{x,y,roll});
function idlePose(){
 switch(state.stage){
  case 'turn':case 'plant':return [39,-147,0];
  case 'water':return [0,8,0];
  case 'cover':return [149,-92,-.17];
  case 'press':return [113,-78,-.1];
  case 'dig':return [120,-75,-.12];
  default:return [141,-59,-.18];
 }
}
function save(){
 if(mode!=="close")return;
 try{localStorage.setItem(key,JSON.stringify({state,sound}));lastSaved=clock}catch{if(writable)say('浏览器存储受限，本次进度仅在页面打开时保留。');writable=false;lastSaved=clock}
}
function restore(){
 try{
  localStorage.setItem(key+".test","1");localStorage.removeItem(key+".test");
  let data=JSON.parse(localStorage.getItem(key));
  if(!data||!list.includes(data.state?.stage))return;
  for(let k of Object.keys(state))if(typeof state[k]===typeof data.state[k])state[k]=data.state[k];
  state.note=state.note.slice(0,12);sound=data.sound!==false;
  let d=clamp(state.drops,0,138);
  const rnd=randomSeed(551);
  for(let i=0;i<d;i++)soil.wet((rnd()-.5)*235,(rnd()-.5)*102);
  for(let i=0;i<32&&d;i++)soil.update(.05);
  if(state.planted&&state.stage==='plant')state.stage='cover';
  if(state.stage==='turn'&&abs(state.angle)<.21){state.angle=0;state.stage='plant'}
  if(state.stage==='dig'&&state.depth>=12)state.stage='turn';
  if(state.stage==='water'&&state.drops>=138)state.stage='done';
  if(state.stage==='cover'&&state.cover>=1)state.stage='press';
  if(state.stage==='press'&&state.pat>=1)state.stage='water';
  if(state.stage==='loosen'&&state.loose>=1)state.stage='dig';
 }catch{state=blank();writable=false;say('这次体验仅在页面打开时保留进度。')}
}
function soundIcon(){sound=foley.enable(sound);try{localStorage.setItem("bnu:tulips:music",String(+sound))}catch{}$('audio').classList.toggle('off',!sound);$('audio').title=sound?'关闭声音':'打开声音';$('audio').setAttribute('aria-label',$('audio').title)}
function progress(){
 let z=state;return clamp(({loosen:z.loose,dig:z.depth/12,turn:1-abs(z.angle)/Math.PI,plant:0,cover:z.cover,press:z.pat,water:z.drops/138,done:1})[z.stage])
}
function say(s){clearTimeout(toastTimer);$('float').textContent=s;$('float').classList.toggle('on',!!s);toastTimer=setTimeout(()=>{$('float').classList.remove('on');$('float').textContent=''},1950)}
function ui(){
 const [name,n,desc]=phases[state.stage];
 $('title').textContent=name;$('line').innerHTML=desc;
 $('meter').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<n?'done':i===n?'active':'')+'"></i>').join('');
 $('meter').setAttribute('aria-label','种植进度 '+Math.min(n+1,5)+'/5');
 $('next').hidden=n!==5;$('talk').classList.toggle('final',n===5);
 if(n===5){
  $('next').textContent='一起种完';
  if(state.marked)$('line').textContent='约定写好啦，来年春天见。';
 }
 gauge();
}
function gauge(){
 const p=progress(),s=state.stage;
 $('level').style.transform='scaleX('+(s==='turn'||s==='plant'||s==='done'?0:p)+')';
 const msg= s==='dig'?Math.round(state.depth)+' / 12 cm':s==='done'?'':s==='turn'?'芽尖朝上':s==='plant'?'根盘朝下':p>0?Math.floor(p*100)+'%':'';
 if($('measure').textContent!==msg)$('measure').textContent=msg
}
function change(stage){
 touchingSign=false;say('');
 state.stage=stage;input=null;motion=null;lastMove=-9;
 Object.assign(hand,{load:0,buried:0,lift:0,tilt:0});moveTo(...idlePose());
 foley.water(false);foley.event(stage==='done'?'end':'step',.84);ui();save()
}
function tween(type,duration,frame,finish){
 input=null;motion={type,duration,frame,finish,u:0};frame(0)
}
function down(x,y,id){
 if(!ready||panel.open||input||state.stage==='done')return;
 // A new scoop can take over as soon as the bevel has unloaded.
 if(motion?.type==='scoop'){
  const prev=motion;motion=null;prev.frame(1);prev.finish();save();
  if(state.stage!=='dig')return
 }
 if(motion?.type==='take'){moveTo(...idlePose());motion=null}
 if(motion)return;
 const s=state.stage;
 input={id,x,y,px:x,py:y,age:0,len:0,stroke:0,excursion:0,carry:0,angle:state.angle,initial:state.cover,anchor:[hand.x,hand.y]};
 lastMove=clock;
 if(s==='dig'){moveTo(clamp(x,-68,65),-42,-.015);hand.buried=.42;foley.event('dirt',.57)}
 if(s==='loosen'){moveTo(clamp(x,-158,132),clamp(y,-65,58),-.08);hand.buried=.43;foley.event('scratch',.65)}
 if(s==='cover'){moveTo(-234+state.cover*182,-23,.05);hand.load=.59;foley.event('rustle')}
 if(s==='press'){moveTo(-84,-43,-.28);foley.event('pat',.86)}
 if(s==='water'){foley.water(true);moveTo(clamp(x,-134,134),clamp(y,-64,64))}
 if(s==='turn'||s==='plant')foley.event('rustle',.75)
}
function displace(x,y){
 let a=input;if(!a)return;
 let dx=x-a.x,dy=y-a.y;
 a.len+=Math.hypot(dx,dy);a.x=x;a.y=y;
 if(state.stage==='loosen'){
  let old=hand.x;hand.x=clamp(x,-176,159);hand.y=clamp(y,-69,69);hand.roll=-.08+.129*clamp(dx/17,-1,1);
  const d=abs(hand.x-old)+.25*abs(dy);a.carry+=d;
  const prev=state.loose;state.loose=clamp(state.loose+d/870);
  if(a.carry>=19){
   soil.scrape(hand.x,hand.y,Math.sign(dx),clamp(.42+a.carry/54));
   a.carry=0;if(clock-lastSoil>.095){foley.event('scratch',.63);lastSoil=clock}
  }
  if(prev<.36&&state.loose>=.36){foley.event('stone');soil.scatter(hand.x,hand.y,12,-1);hand.lift=12}
  if(state.loose>=1)loosened();
 }else if(state.stage==='dig'){
  const pull=clamp((y-a.py)/108);
  a.excursion=Math.max(a.excursion,pull);a.stroke=Math.max(a.stroke,a.excursion);
  moveTo(clamp(x,-87,61),-45+pull*91,-.05+.39*pull);
  hand.load=pull*.74;hand.buried=clamp(.48+pull*.63);hand.lift=pull*11;
  if(clock-lastSoil>.151&&pull>.16){soil.scatter(hand.x,hand.y,4,-1,.52);foley.event('dirt',.5);lastSoil=clock}
 }else if(state.stage==='turn'){
   let next=a.angle+(x-a.px)*.014;
   next=Math.atan2(sin(next),cos(next));state.angle=next;
   hand.x=39+clamp(x-a.px,-112,112)*.21;
   if(clock-lastClink>.18&&abs(dx)>2){lastClink=clock;foley.event('twist',.48)}
 }else if(state.stage==='plant'){
   hand.x=clamp(a.anchor[0]+x-a.px,-154,160);hand.y=clamp(a.anchor[1]+y-a.py,-232,76);
 }else if(state.stage==='cover'){
   const start=-234+state.cover*182;
   const advance=clamp((x-a.px)/173);
   a.excursion=Math.max(a.excursion,advance);hand.x=start+advance*183;hand.y=clamp(-16+(y-a.py)*.41,-67,65);
   state.cover=clamp(a.initial+a.excursion*.365);hand.load=.62*(1-advance);
   if(dx>0&&clock-lastSoil>.115){soil.scatter(hand.x,hand.y,7,1,.63);foley.event('dirt',.68);lastSoil=clock}
   if(state.cover>=1)covered()
 }else if(state.stage==='water'){hand.x=clamp(x,-146,146);hand.y=clamp(y,-77,77)}
 gauge()
}
function loosened(){
 state.loose=1;hand.buried=0;soil.scatter(hand.x,hand.y,19,-1,.83);foley.event('dirt');
 tween('settle',.32,u=>{hand.lift=sin(u*Math.PI)*45},()=>change('dig'))
}
function scoop(strength){
 let x=hand.x,y=hand.y,old=state.depth;
 let delta=Math.min(12-old,Math.round(mix(2.4,4.5,strength)*10)/10);
 foley.event('lift',.8);let thrown=false;
 tween('scoop',.67,u=>{
   let travel=clamp((u-.06)*1.93),lift=sin(Math.PI*clamp(u*1.33));
   hand.buried=Math.max(0,.7-u*3);hand.roll=.13+.26*lift-.27*travel;
   hand.x=mix(x,-258,travel);hand.y=mix(y,-2,travel);hand.lift=lift*105;
   hand.load=clamp((.68-u)*6);
   state.depth=Math.min(12,Math.round((old+delta*clamp(u*2.35))*100)/100);
   if(u>.48&&!thrown){thrown=true;soil.scatter(-203,-29,23,-1,1.21);foley.event('drop',.87)}
   if(u>.7){hand.x=mix(-258,122,(u-.7)/.3);hand.y=-59*(u-.7)/.3;hand.lift=54*sin((u-.7)*Math.PI/.3)}
   gauge();
 },()=>{if(state.depth>=12){change('turn');foley.event('rustle');tween('take',.53,u=>{let f=(1-u)**3;moveTo(39+600*f,-147+178*f)},()=>{})}else{moveTo(...idlePose());save()}})
}
function place(){
 let x=hand.x,y=hand.y;foley.event('rustle');
 tween('place',.79,u=>{
  moveTo(mix(x,0,clamp(2.5*u)),mix(y,6,clamp(u*2.5)));
  if(u>=.54&&!state.planted){state.planted=true;foley.event('drop',.5);soil.scatter(0,50,5,1,.39)}
 },()=>change('cover'))
}
function covered(){
 state.cover=1;soil.scatter(-23,13,22,1,.78);hand.load=0;foley.event('drop',.7);
 tween('settle',.32,u=>{hand.lift=sin(u*Math.PI)*53},()=>change('press'))
}
function pat(){
 state.pat=1;foley.event('pat',.87);
 tween('settle',.45,u=>{hand.lift=u*99;hand.x=-66+u*u*498},()=>change('water'))
}
function hitDrop(x,y){
 if(state.stage!=='water'||(motion&&motion.type!=='sip'))return;
 soil.wet(x,y);state.drops++;if(state.drops%15===0)save();gauge();
 if(state.drops>=138){foley.water(false);tween('drain',.81,u=>{hand.tilt=1-u;hand.x=368*u*u},()=>change('done'))}
}
function up(cancel=false){
 const a=input;if(!a)return;input=null;lastMove=clock;
 const tap=a.len<16;
 if(!cancel)switch(state.stage){
 case 'loosen':
   if(tap){
     state.loose=clamp(state.loose+.16);soil.scrape(hand.x,hand.y,1,1.24);foley.event('dirt');
     if(state.loose>=1)loosened();
   }break;
 case 'dig':scoop(Math.max(a.stroke,tap ? .4 : 0));break;
 case 'turn':{
   if(tap){state.angle-=Math.sign(state.angle)*Math.min(Math.PI/3,abs(state.angle));foley.event('twist')}
   if(abs(state.angle)<.31||abs(state.angle-a.angle)>1.2&&abs(state.angle)<.53){
     state.angle=0;change('plant');foley.event('twist',.63)
   }else if(!tap)say('绿芽朝上，再转一点试试。');
   break}
 case 'plant':
   if(tap||(hand.y>-65&&Math.abs(hand.x)<147))place();
   else say('往下拖，让根盘落到坑底。');
   break;
 case 'cover':
   if(tap){state.cover=clamp(state.cover+.215);soil.scatter(-177+state.cover*140,-12,15,1,.88);foley.event('dirt')}
   else if(a.excursion<.11)say('把左边的小土堆往右推。');
   if(state.cover>=1)covered();
   break;
 case 'press':
   if(a.age<.3){state.pat=clamp(state.pat+.21);if(state.pat>=1)pat()}
   break;
 case 'water':if(tap&&a.age<.21){
   // A short click also gives a small, discrete pour.
   tween('sip',.46,u=>{hand.tilt=.92*sin(u*Math.PI)},()=>foley.water(false));
   }break;
 }
 if(!motion){hand.load=hand.buried=0}
 if(!motion||motion.type!=='sip')foley.water(false);
 save();gauge()
}
function update(dt){
 if(input){
   let a=input;a.age+=dt;
   if(a.id==='key'){
    let t=a.age;
    switch(state.stage){
      case 'loosen':displace(156*sin(4.44*t),22*cos(t*4));break;
      case 'dig':displace(0,t*162);if(t>.75)up();break;
      case 'turn':displace(Math.min(t*180,Math.abs(a.angle)/.014)*-Math.sign(a.angle),0);if(abs(state.angle)<.12)up();break;
      case 'plant':displace(-20,178*t);if(t>.77)up();break;
      case 'cover':displace(t*259,0);if(t>.72)up();break;
      case 'water':displace(sin(t*3.7)*87,24*cos(t*2.6));break;
    }
   }
   if(input&&state.stage==='dig'){
    a.stroke=Math.max(a.stroke,.8*clamp(a.age/1.35));hand.buried=Math.max(hand.buried,.4+a.stroke*.44)
   }
   if(input&&state.stage==='press'){
    state.pat=clamp(state.pat+dt/1.63);hand.lift=9+sin(a.age*14)*8;hand.x=-85+24*sin(a.age*5);
    if(clock-lastSoil>.43){lastSoil=clock;foley.event('pat',.76);soil.scatter(-17,10,5,1,.46)}
    if(state.pat>=1)pat();gauge()
   }
   if(input&&state.stage==='water')hand.tilt=clamp(hand.tilt+dt*4);
   if(clock-lastSaved>1.5)save()
 }
 if(motion){
   const m=motion;m.u=clamp(m.u+dt/m.duration);m.frame(m.u);
   if(m.u===1){motion=null;m.finish();save()}
 }else if(!input){
   let a=idlePose(),r=1-Math.exp(-dt*10);
   hand.x=mix(hand.x,a[0],r);hand.y=mix(hand.y,a[1],r);hand.roll=mix(hand.roll,a[2],r);hand.lift*=1-r;hand.tilt*=1-r;
 }else if(state.stage==='loosen')hand.lift*=Math.exp(-dt*8)
}
let touchingSign=false;
function xy(e){return [(e.clientX*W/innerWidth-Fx)/S,(e.clientY*H/innerHeight-Fy)/S]}
view.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 touchingSign=state.stage==='done';if(touchingSign)return;
 e.preventDefault();view.setPointerCapture(e.pointerId);down(...xy(e),e.pointerId)
});
view.addEventListener('click',e=>{if(touchingSign&&state.stage==='done'){const[x,y]=xy(e);if(Math.abs(x)<175&&y<35&&y>-250)promiseCard()}});
view.addEventListener('pointermove',e=>{if(input?.id===e.pointerId)displace(...xy(e))});
view.addEventListener('pointerup',e=>{if(input?.id===e.pointerId){displace(...xy(e));up()}});
for(let type of ['pointercancel','lostpointercapture'])view.addEventListener(type,e=>{if(input?.id===e.pointerId)up(true)});
window.addEventListener('keydown',e=>{
 if(mode!=='close'||panel.open||e.target.closest('input,textarea'))return;
 if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){
  e.preventDefault();if(e.repeat||input)return;
  if(state.stage==='done'){finishClose();return}down(0,0,'key')
 }
});
window.addEventListener('keyup',e=>{if(input?.id==='key'&&e.code==='Space'){e.preventDefault();up()}});
window.addEventListener('blur',()=>up(true));window.addEventListener('pagehide',()=>{if(ready)save()});
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){up(true);save()}});
function loop(ms){
 const dt=last?clamp((ms-last)/1000,0,.05):.016;last=ms;
 if(!panel.open){clock+=dt;if(mode==='close'){update(dt);render(clock,dt)}else if(mode==='walk')paintField(clock,dt)}
 requestAnimationFrame(loop)
}
const notes=[
 ['松土','土块里要留些空隙，根才能往下扎。碰到硬块，就换个方向，把大块拨成小块。','在土面来回拖动，也可以连续点按。'],
 ['挖坑','师傅说，坑深可以按种球高度的两三倍估算。今天这颗约 5 厘米高，我们挖到 12 厘米。','按住小铲往自己这边拉，松手翻出一铲土。'],
 ['种球','手里这颗是郁金香种球。褐色的薄皮保护着里面的鳞片，尖端会抽芽，底下的根盘会生根。','左右滑动或点按，把芽尖转到上面。再往下拖进坑里。'],
 ['覆土','把挖出的土分几次推回来，填满种球周围的空隙。用铲背轻轻按平，别把松土压得太紧。','从左向右推土，最后按住土面轻压。'],
 ['浇水','浇过水，细土就会贴紧种球。我们用带细孔的壶慢慢浇，让土壤湿润，水再往下渗。','按住浇水，拖动洒水的位置。也可以反复点按。']
];
function show(html){
 up(true);foley.event('paper',.76);panel.className='';content.innerHTML=html;panel.scrollTop=0;
 if(!panel.open)panel.showModal();
}
function closePanel(){panel.close();last=0;if(mode==='close')view.focus({preventScroll:true});else if(mode==='walk')$('field').focus({preventScroll:true})}
function notebook(page=Math.min(phases[state.stage][1],4)){
 const [title,desc,help]=notes[page];
 show('<h2 id="heading">种植手记</h2><canvas id="sample" width="840" height="264" aria-label="'+title+'示意图"></canvas><div id="tabs">'+notes.map(([s],i)=>'<button data-tab="'+i+'" aria-pressed="'+(page===i)+'">'+s+'</button>').join('')+'</div><p>'+desc+'</p><p><b>'+help+'</b></p><small>按住空格键也能完成一次动作，松开再按继续。'+(writable?'进度存在当前浏览器。':'当前仅在此页打开时保留进度。')+'</small><details><summary>关于这片花床</summary><p>十一月的早晨，我们从科技楼出发，跟着助教来到敬文讲堂旁。和我一起蹲下来的学姐念研三。她说，盼着毕业前能看见这片花开。</p><p>那次种植有 150 名同学参加。大家在 2,600 平方米的土地上，种下了 5 万株花苗。</p><small>据北师大学生的劳动实践回忆改编。场景为校园印象手绘，坑深和时间经过游戏化处理。</small></details><footer><button class="primary" data-close>回到花床</button></footer>');
 const c=$('sample').getContext('2d');c.scale(2,2);
 let a=c.createLinearGradient(0,0,0,132);a.addColorStop(0,'#bddad5');a.addColorStop(1,'#fff0c4');c.fillStyle=a;c.fillRect(0,0,420,132);
 if(page===2){
  bulb(c,200,67,121,0);c.fillStyle='#543d24';c.font='bold 16px serif';c.fillText('芽尖',276,23);c.fillText('根盘',85,110);c.fillText('鳞皮',288,86);
  c.strokeStyle='#805028';for(let [x,y,X,Y] of [[270,18,210,14],[126,106,177,114],[281,81,235,72]]){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();oval(c,X,Y,2.5,2.5,'#89522f')}
 }else{
  c.drawImage(campus,470,497,955,220,0,43,420,96);
  for(let i=0;i<62;i++)soil.clod(c,i*7,45+sin(i)*2,13+cos(i)*6,i);
  if(page===0){c.save();c.translate(109,78);c.scale(.39,.39);c.drawImage(items,20,0,606,634,-28,-600,606,634);c.restore();for(let i=0;i<30;i++)soil.clod(c,155+i*4,83+cos(i)*7,31*sin(i)**2+7,i)}
  if(page===1||page===3){
    if(page===1){path(c,[[134,38],[153,113],[268,113],[288,38]]);c.fillStyle='#231609';c.fill();c.strokeStyle='#fff5bd';c.lineWidth=1.6;c.beginPath();c.moveTo(107,45);c.lineTo(107,112);for(let i=0;i<13;i++){c.moveTo(107,45+5.58*i);c.lineTo((i%3===0)?120:113,45+5.58*i)}c.stroke();c.fillStyle='#fff3c7';c.font='bold 16px sans-serif';c.fillText('12 cm',43,86)}
    if(page===3){shade(c,210,79,129,80);c.globalAlpha=.46}
    bulb(c,210,90,45,0);c.globalAlpha=1;
    if(page===3){for(let i=0;i<30;i++)soil.clod(c,129+i*5,43+cos(i)*4,22*sin(i)**2+7,i)}
  }
  if(page===4){
   c.save();c.translate(245,21);c.scale(.3,.3);c.rotate(-1.11);c.drawImage(items,634,676,617,522,-57,-202,617,522);c.restore();shade(c,139,97,123,38,'#190e06f0');
   for(let i=0;i<52;i++){let a=i/51;oval(c,245-107*a+11*sin(i),21+26*a+49*a*a+7*cos(i),1.5,3.5,'#d4f4fc',.86)}
  }
 }
 $('tabs').onclick=e=>{if(e.target.hasAttribute('data-tab'))notebook(+e.target.dataset.tab)}
}
function restart(){
 show('<h2 id="heading">重新开始</h2><p>要从第一铲重新体验吗？这会清除这颗种球的进度和木牌上的约定。</p><footer><button class="plain" data-close>留在这里</button><button class="primary" id="again">重新开始</button></footer>');
 $('again').onclick=()=>{closePanel();motion=null;state=blank();soil.reset();shower.clear();say('');change('loosen')}
}
function promiseCard(){
 show('<h2 id="heading">给春天留句话</h2><p>十一月的这个上午，我们在敬文讲堂旁种下了一颗郁金香。等到三四月，你想和谁来看花？</p><form id="write"><input id="letter" maxlength="12" aria-label="木牌留言" autocomplete="off" placeholder="春天见" /><small>最多 12 个字。'+(writable?'留言只保存在这台设备上。':'留言在本页打开时保留。')+'</small><footer><button type="button" class="plain" data-close>回花床</button><button class="primary" type="submit">写到木牌上</button></footer></form>');
 $('letter').value=state.note;
 $('write').onsubmit=e=>{e.preventDefault();state.note=$('letter').value.trim()||'春天见';state.marked=true;ui();save();closePanel();foley.event('paper')}
}
$('journal').onclick=()=>notebook();$('reset').onclick=restart;
$('audio').onclick=()=>{sound=!sound;soundIcon();save();foley.event('click');if(mode==='close')view.focus({preventScroll:true})};
$('next').onclick=()=>finishClose();
$('close').onclick=closePanel;
panel.onclick=e=>{if(e.target.closest('[data-close]'))closePanel()};
panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()});


// ─── workshop ───
// Design desk. A stroke is one history entry regardless of its number of cells.
let mode='design',db,plot,erase=false,stroke=null,past=[],future=[],cursor=38,lastTip=0;
const inkPaths={
 undo:'M9 5 3 11l6 6 M4 11h9c5 0 7 3 7 8',
 redo:'M15 5l6 6-6 6m5-6h-9c-5 0-7 3-7 8',
 clear:'M3 6h18M9 6V3h6v3M5.5 6l1 14a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7',
 pencil:'M4 16 16.3 3.5q1.1-1.2 2.3 0l2 2q1.1 1 0 2.2L8 20l-5 1zM14.5 5.5l4 4M4 16l4 4',
 eraser:'m3 13 10-10a1.7 1.7 0 0 1 2.5 0l5.1 5q1 1 0 2L10 21H8l-5-5q-1.5-1.5 0-3ZM8 8l8 7.5M10 21h11',
 sprout:'M12 21v-7C5 14 3 10 3 5c7 0 9 5 9 9zm0 1c1-4 1-11 10-12-1 6-4 10-10 10M6 21h12',
 book:'M11 6C8 4 4 4 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14M6 9l2 .5M16 9l2-.5',
 stack:'M4 3h13q2 0 2 2v14H5q-2 0-2 2V5q0-2 2-2m-2 18q0 1 2 1h15M7 3v16M11 3v8l2-2 2 2V3',
 save:'M4 3h13l4 4v13H3V4h2m3-1v6h8V3M7 20v-7h10v7',
 done:'M4 13l5 5L20 6',
 lens:'M2 12Q12 -3 22 12 12 27 2 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 stamp:'M4 17q0-3 3-3h2c2-4-2-5-1-9 1-4 7-4 8 0 1 4-3 5-1 9h2q3 0 3 3v1H4ZM5 21h14',
 camera:'M3 6h4l2-3h6l2 3h4q1 0 1 2v11H2V8q0-2 1-2M16 12.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 add:'M12 4v16M4 12h16',
 copy:'M8 8h13v13H8zM4 16H3V3h13v1',
 back:'M10 5 3 12l7 7M3 12h18',
 down:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
 mail:'M2 5h20v14H2zM2 5l10 8L22 5M2 19l7-7m6 0 7 7',
 magnify:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0m-2 5 6 6M10 7v6m-3-3h6',
 image:'M2 3h20v18H2zM3 19l6-8 5 5 2-3 5 6M18 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0'
};
const glyph=(name)=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${inkPaths[name]}"/></svg>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hues=['绯红','樱粉','金黄','月白','藤紫','蜜橙'],forms=['杯形','尖瓣','重瓣'];
const colorOf=code=>(code-1)%6,formOf=code=>Math.floor((code-1)/6);
const nameOf=n=>hues[colorOf(n)]+' · '+forms[formOf(n)];
const colors=['#cb3433','#eb7e9c','#f5b321','#fffbdb','#9652ad','#f77e22'];
const count=()=>plot.cells.filter(Boolean).length;
const board=$('board'),box=board.getContext('2d');
const goal=()=>flowerPlans.goals[plot.goal];
const tasks=()=>flowerPlans.check(goal().id,plot.cells);
const solved=()=>tasks().every(t=>t.ok);
const contact=(n)=>`<canvas class="face" data-face="${n}" width="240" height="240" aria-hidden="true"></canvas>`;
function portraits(el){
 for(let p of el.querySelectorAll('[data-face]')){
  let n=+p.dataset.face,im=n===2?$('teacher'):$('friends'),c=p.getContext('2d'),w=im.naturalWidth/(n===2?1:2);
  c.drawImage(im,n===1?w:0,0,w,im.naturalHeight,0,0,240,240)
 }
}
function clearHistory(){past=[];future=[];stroke=null;erase=false}
function handleHistory(before){
 if(!before.some((x,i)=>x!==plot.cells[i]))return;
 past.push(before);if(past.length>50)past.shift();future=[];
 refreshDesk();persist();
}
function historyMove(undo){
 const src=undo?past:future,dest=undo?future:past;if(!src.length)return;
 dest.push(plot.cells.slice());plot.cells=src.pop();refreshDesk();persist();foley.event('paper')
}
function paintPlot(c,cells,w,h,leaves=true){
 const dx=w/11,dy=h/7,L=Math.min(dx,dy);
 c.clearRect(0,0,w,h);
 for(let i=0;i<77;i++){
   let code=cells[i];if(!code)continue;
   let x=(i%11+.5)*dx,y=(Math.floor(i/11)+.5)*dy;
   if(leaves){
    c.save();c.translate(x,y);c.rotate(sin(i*521)*.14);
    shade(c,0,L*.24,L*.51,L*.234,'#69301358');
    for(let d of [1,-1]){
     c.save();c.scale(d*L,L);c.rotate(.13*cos(i));
     c.beginPath();c.moveTo(-.02,.41);c.quadraticCurveTo(-.34,.49,-.47,-.14);c.quadraticCurveTo(-.16,-.05,-.02,.41);
     c.fillStyle=d===1?'#759142':'#466e36';c.fill();c.lineWidth=.008;c.strokeStyle='#385f34';c.stroke();
     c.beginPath();c.moveTo(-.06,.4);c.lineTo(-.425,-.067);c.strokeStyle='#ffefa1';c.stroke();c.restore();
    }
    tulipArt.head(c,0,-.05*L,L*.836,code,i);c.restore()
   }else{
     c.beginPath();c.arc(x,y,L*.45,0,tau);c.fillStyle=colors[colorOf(code)];c.fill();
     if(colorOf(code)===3){c.strokeStyle='#ba9a61';c.lineWidth=L*.07;c.stroke()}
   }
 }
}
function showGrid(){
 paintPlot(box,plot.cells,1320,840);
 $('total').innerHTML=glyph('sprout')+count()+' 株';
 $('plant').disabled=$('preview').disabled=!count();
 document.querySelector('[data-click=clear]').disabled=!count();
 document.querySelector('[data-click=undo]').disabled=!past.length;
 document.querySelector('[data-click=redo]').disabled=!future.length;
 for(let a of $('presets').children){
   const same=flowerPlans.make(a.dataset.pattern,plot.code).every((v,i)=>v===plot.cells[i]);
   a.setAttribute('aria-pressed',same)
 }
}
function updateMission(){
 const checks=tasks(),n=checks.filter(t=>t.ok).length;
 $('request').innerHTML=contact(plot.goal)+`<span class="memo"><span><b>${goal().name}</b><small>${n} / 3</small></span><span>${checks.find(t=>!t.ok)?.label||'心愿达成，等花开吧！'}</span><em>${goal().who}的委托 · 查看全部</em></span>`;
 portraits($('request'))
}
function palette(){
 const hue=colorOf(plot.code),form=formOf(plot.code);
 $('chosen').textContent=erase?'橡皮擦':hues[hue];
 $('colors').innerHTML=hues.map((n,i)=>`<button data-choice="${i+1+6*form}" aria-label="${n}" title="${n}" aria-pressed="${hue===i&&!erase}"><canvas width="132" height="132"></canvas><span>${n}</span></button>`).join('');
 $('forms').innerHTML=forms.map((n,i)=>`<button data-choice="${hue+1+6*i}" aria-label="${n}" aria-pressed="${form===i&&!erase}"><canvas width="144" height="152"></canvas><span>${n}</span></button>`).join('');
 for(let el of $('colors').querySelectorAll('button'))tulipArt.head(el.firstChild.getContext('2d'),66,67,104,+el.dataset.choice,4);
 for(let el of $('forms').querySelectorAll('button'))tulipArt.draw(el.firstChild.getContext('2d'),72,208,192,+el.dataset.choice,5,3);
 $('presets').innerHTML=flowerPlans.templates.map(t=>`<button data-pattern="${t.id}" aria-label="${t.name}花阵" title="用当前花色摆出${t.name}"><canvas width="132" height="84"></canvas><span>${t.name}</span></button>`).join('');
 for(let el of $('presets').children)paintPlot(el.firstChild.getContext('2d'),flowerPlans.make(el.dataset.pattern,plot.code),132,84,false);
 document.querySelector('[data-click=erase]').setAttribute('aria-pressed',erase);
 $('paintHelp').textContent=erase?'拖动擦除，再选花色继续摆花':'点按或拖动摆花，再点同种花移除';
 $('board').style.cursor=erase?'cell':'crosshair'
}
function refreshDesk(full=false){
 $('plotTitle').textContent=plot.name;
 if(full)palette();
 $('plant').innerHTML=glyph('sprout')+(plot.stage?'回到花圃':'去种花');
 showGrid();updateMission()
}
function spot(i){
 let p=$('point');cursor=i;p.style.opacity=1;
 p.style.left=(i%11*100/11)+'%';p.style.top=(Math.floor(i/11)*100/7)+'%';
 p.style.color=erase?'#7e3822':'#3e6b4c'
}
function cellAt(e){
 const r=board.getBoundingClientRect();
 let x=Math.floor((e.clientX-r.left)*11/r.width),y=Math.floor((e.clientY-r.top)*7/r.height);
 return x<0||x>10||y<0||y>6?-1:x+y*11
}
function writeCell(i){
 if(stroke.hit.has(i))return;
 stroke.hit.add(i);plot.cells[i]=stroke.brush;
 if(clock-lastTip>.035){foley.event(stroke.brush?'drop':'scratch',.46);lastTip=clock}
}
function openEdit(){
 if(!plot.stage)return true;
 confirmBox('另起一张设计图','花圃已经栽种。复制一份继续改花样，保留这片已经长起来的花。','复制为新花圃',()=>addSlot(plot));
 return false;
}
board.addEventListener('pointerdown',e=>{
 if(e.button!==0||stroke||!e.isPrimary)return;
 const i=cellAt(e);if(i<0||!openEdit())return;
 e.preventDefault();board.setPointerCapture(e.pointerId);
 stroke={id:e.pointerId,before:plot.cells.slice(),brush:erase?0:plot.code,hit:new Set(),start:i,last:i};
 spot(i);writeCell(i);showGrid()
});
board.addEventListener('pointermove',e=>{
 let i=cellAt(e);
 if(i<0){$('point').style.opacity=0;return}
 spot(i);if(!stroke||stroke.id!==e.pointerId||i===stroke.last)return;
 const j=stroke.last,x=j%11,y=Math.floor(j/11),dx=i%11-x,dy=Math.floor(i/11)-y,k=Math.max(abs(dx),abs(dy));
 for(let a=1;a<=k;a++)writeCell(Math.round(x+dx*a/k)+11*Math.round(y+dy*a/k));
 stroke.last=i;showGrid()
});
function finishStroke(e){
 if(!stroke||(e?.pointerId!=null&&stroke.id!==e.pointerId))return;
 let i=stroke.start;if(stroke.hit.size===1&&stroke.before[i]===stroke.brush)plot.cells[i]=0;
 const before=stroke.before;stroke=null;$('point').style.opacity=0;handleHistory(before);showGrid()
}
for(let e of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(e,finishStroke);
board.onpointerleave=()=>{$('point').style.opacity=0};
board.onblur=()=>{$('point').style.opacity=0};
board.onfocus=()=>spot(cursor);
board.onkeydown=e=>{
 const d=({ArrowUp:-11,ArrowDown:11,ArrowLeft:-1,ArrowRight:1})[e.key];
 if(d){e.preventDefault();spot(clamp(cursor+d,0,76));return}
 if(!['Enter',' ','Delete','Backspace'].includes(e.key))return;
 e.preventDefault();if(!openEdit())return;
 let old=plot.cells.slice();plot.cells[cursor]=erase||e.key==='Delete'||e.key==='Backspace'||old[cursor]===plot.code?0:plot.code;
 handleHistory(old);foley.event('drop',.5)
};
document.addEventListener('keydown',e=>{
 if(mode!=='design'||panel.open||stroke)return;
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
   e.preventDefault();historyMove(e.key.toLowerCase()==='z'&&!e.shiftKey)
 }
});
function applyTemplate(id,code=plot.code){
 if(!openEdit())return;
 let old=plot.cells;plot.code=code;erase=false;plot.cells=flowerPlans.make(id,code);
 handleHistory(old);refreshDesk(true);persist();foley.event('rustle');
 if(!reduced)board.animate([{opacity:.15,transform:'scale(.98)'},{opacity:1,transform:'none'}],{duration:260})
}
$('presets').onclick=e=>{let p=e.target.closest('[data-pattern]');if(p)applyTemplate(p.dataset.pattern)};
$('colors').onclick=$('forms').onclick=e=>{
 const b=e.target.closest('[data-choice]');if(!b)return;
 if(!openEdit())return;erase=false;plot.code=+b.dataset.choice;palette();showGrid();persist();foley.event('twist');
};
function prepDesk(){
 document.getElementById('desk').addEventListener('scroll',()=>document.querySelector('header').classList.toggle('roll',document.getElementById('desk').scrollTop>12),{passive:true});
 for(let el of document.querySelectorAll('[data-pic]'))el.innerHTML=glyph(el.dataset.pic);
 document.querySelector('.stitch').innerHTML='<i></i>'.repeat(12);
 $('goDesk').innerHTML=glyph('back')+'<span>设计桌</span>';
 $('shelf').innerHTML=glyph('book')+'<span>我的花圃</span>';
 $('preview').innerHTML=glyph('lens')+'花开预览';
 for(let [tag,key] of [['deskImage','--desk']])$('garden').style.setProperty(key,'url('+$(tag).src+')')
}


// ─── field ───
// Calendar and picture-taking. Growth is tied to campus time, never to a real clock.
const field=$('field'),fc=field.getContext('2d',{alpha:false});
const days=['','十一月','一月','三月初','三月下旬','四月初','四月中旬'];
const walkTitles=['','种下春天','冬雪','冒出嫩芽','含苞待放','初放','花开了'];
const walkLines=['','收工了。记住这片新土，冬天路过时再来看看。','寒假前，雪落在了花床上。点一处小土堆，看看地下的变化。','训练结束，第一片绿芽顶开了土。点一株近看吧。','叶片间藏着一枚枚花苞。猜猜哪一株最先开？','有些花先开了，还有几朵仍然裹得紧紧的。','点一株花近看，或把今天的花圃拍成明信片。'];
const nextLabels=['','放寒假','新学期报到','下课路过','清明返校','去看盛花','拍明信片'];
let stage=0,previewing=false,frameClock=-2,focusId=-1,basePlate,points=[],photoMode=false,zoom=1,photoShift=[0,0],grab=null;
const fieldSize=()=>[field.width,field.height];
function fitField(){
 let ratio=Math.min(2,devicePixelRatio||1,2200/innerWidth,1600/innerHeight);
 field.width=Math.round(innerWidth*ratio);field.height=Math.round(innerHeight*ratio);
 basePlate=sheet(field.width,field.height);
 background(basePlate.getContext('2d'),...fieldSize(),stage);
 frameClock=-1;paintField(clock,0)
}
function background(c,w,h,s){
 const im=s===1?campus:s===2?$('winterImage'):$('springImage');
 const ratio=im.naturalWidth/im.naturalHeight;
 const sw=Math.max(w,ratio*h*.93),sh=Math.max(h,w/ratio*.93),y=(h-sh)*.394;
 c.drawImage(im,(w-sw)*.52,y,sw,sh);
 if(s===3||s===4){
  c.fillStyle=s===3?'#335a881c':'#ffba4622';c.fillRect(0,0,w,h);
 }
}
function position(i,w,h,album=false){
 const r=Math.floor(i/11),col=i%11;
 const rng=randomSeed(i*2311+354);rng();
 const narrow=w/h<.99;
 const across=Math.min(w*(narrow?.88:.618),h*1.17);
 const x=w*.5+(col-5+(rng()-.5)*.092)*(across/10)*(.855+r*.035);
 const top=album?.488:.478, span=album?.427:narrow?.255:.33;
 let y=h*(top+(r+(rng()-.5)*.1)*span/6);
 const size=Math.min(across*.158,h*.206)*(1+r*.042)*(.89+.12*rng());
 return {x,y,size,r,col}
}
function growth(i,s){
 if(s<3)return 0;
 if(s===3)return i%5===1?1:2;
 if(s===4)return i%7===5?2:3;
 if(s===5)return (i*7+formOf(plot.cells[i]))%5===0?3:i%3===1?5:4;
 return 5
}
function renderBed(c,w,h,s,t,album=false){
 let pts=[];
 const wind=reduced?0:sin(t*1.35);
 for(let [i,n] of plot.cells.entries()){
  if(!n)continue;
  let p=position(i,w,h,album),{x,y,size}=p;const step=growth(i,s);
  pts.push({...p,i,n,step});
  shade(c,x+size*.05,y,size*.35,size*.105,'#241414a6');
  if(!step){
   let rng=randomSeed(10827+1333*i);
   for(let k=0;k<20;k++)soil.clod(c,x+(rng()-.5)*size*.395,y+(rng()-.58)*size*.084,size*(.043+.093*rng()),k+i);
   if(s===2){c.globalAlpha=.72;for(let j=0;j<7;j++)oval(c,x+(rng()-.5)*size*.35,y-size*(.05+rng()*.03),size*.058*rng(),size*.02*rng(),'#fffbff');c.globalAlpha=1}
  }
 }
 for(let p of pts){
   let {x,y,size,i,n,step}=p;
   const sway=reduced?0:sin(t*1.64+x/w*5.4+i*.08)*.57+.21*wind;
   if(step)tulipArt.draw(c,x,y,size,n,step,i*129+2,sway);
   p.cx=x+size*.055*sway;p.cy=y-size*[0,.085,.28,.52,.665,.744][step];
 }
 return pts
}
function air(c,w,h,t){
 if(stage===1){c.save();c.scale(h/900,h/900);breeze(c,t,w*900/h);c.restore();return}
 const winter=stage===2,r=randomSeed(271);
 for(let i=0;i<(winter?91:25);i++){
   let pos=(t/(7+r()*13)+r())%1,x=(w+50)*r()+w*.06*sin(i+pos*4)-25,y=pos*(h+30)-15;
   let s=(.001+r()**2*.004)*h;c.globalAlpha=.38+.43*r();
   if(winter)oval(c,x,y,s,s,'#fffdf9');
   else oval(c,x,y,s*1.56,.5*s,'#fff2eb',pos*9+i);
 }c.globalAlpha=1
}
function paintField(t,dt){
 if(!basePlate||t-frameClock<.041&&dt>0)return;
 frameClock=t;let [w,h]=fieldSize();
 fc.save();fc.translate((1-zoom)*w*.5+photoShift[0]*w,(1-zoom)*h*.58+photoShift[1]*h);fc.scale(zoom,zoom);
 fc.drawImage(basePlate,0,0);
 points=renderBed(fc,w,h,stage,t);
 air(fc,w,h,reduced?5:t);
 fc.restore();
}
function walk(s,preview=false){
 stage=s;previewing=preview;focusId=-1;photoMode=false;zoom=1;photoShift=[0,0];grab=null;
 switchScene('walk');refreshWalk();fitField()
}
function advance(n=1){
 if(!plot.stage||plot.stage===6||previewing)return false;
 plot.stage=Math.min(plot.stage+n,6);persist();walk(plot.stage);
 emit('season');if(plot.stage===6)emit('completed');
 foley.event(plot.stage===6?'end':'step');return plot.stage
}
function refreshWalk(){
 $('seal').textContent=previewing?'预览':stage===1?'秋种':stage===2?'冬雪':'春日';
 $('month').textContent=days[stage];
 $('seasonStrip').innerHTML=previewing?'':phaseNames.slice(1).map((l,i)=>`<button data-when="${i+1}" ${i>=plot.stage?'disabled':''} aria-pressed="${i+1===stage}">${l}</button>`).join('');
 const recent=stage===plot.stage;
 let primary=previewing?'回到设计桌':!recent?'回到今天':nextLabels[stage];
 let msg=previewing?'花色和位置都按你的设计排好了。回到桌前，还可以继续修改。':walkLines[stage];
 if(stage===1&&plot.note)msg='木牌上写着「'+plot.note+'」';
 if(stage===6&&!previewing&&solved())msg=plot.stamp?goal().reply:'这片花圃实现了「'+goal().name+'」的心愿！拍下花海，收集纪念章。';
 const title=previewing?'花开预览':walkTitles[stage];
 $('record').innerHTML=`<div class="caption">${contact(plot.goal)}<div><b>${title}</b><i>${count()} 株 · ${esc(plot.name)}</i><p>${esc(msg)}</p></div></div>
 <div class="recordActions">${!previewing?`<button class="quiet" data-click="${stage===6?'copy':'note'}">${stage===6?'复制改种':'木牌留言'}</button>`:''}
 <button class="action" data-click="${previewing?'desk':!recent?'today':stage===6?'camera':'advance'}">${recent&&stage===6&&!previewing?glyph('camera'):''}${primary}</button></div>`;
 portraits($('record'));
 $('cameras').innerHTML=`<button title="整片花圃" aria-label="整片花圃" data-click="overlook">${glyph('image')}</button><button title="取景拍照" aria-label="取景拍照" data-click="camera">${glyph('camera')}</button>`;
}
$('seasonStrip').onclick=e=>{
 let b=e.target.closest('[data-when]');if(!b||b.disabled)return;walk(+b.dataset.when);foley.event('paper')
};
function inspect(p){
 const n=p.n;
 show(`<h2 id="heading">${stage===1?'秋日种球':stage===2?'冻土之下':nameOf(n)}</h2><canvas id="specimen" width="750" height="470"></canvas>
 <p>第 ${p.r+1} 行，第 ${p.col+1} 列 · ${nameOf(n)}</p>
 <small>${['','刚埋下的种球，根盘朝下。','土表安安静静。下面，细根正在伸展。','最先伸出来的是卷在一起的叶尖。','花苞渐渐饱满，有些叶片还没有完全展开。','同一片花圃里，有些花还在等待。','风一吹，几层花瓣就透出不一样的颜色。'][stage]}</small>
 <footer><button class="plain" data-click="overlook">看花阵</button><button data-close class="primary">回到花圃</button></footer>`);
 const c=$('specimen').getContext('2d');let g=c.createLinearGradient(0,0,0,470);g.addColorStop(0,'#8cbdd6');g.addColorStop(.75,'#ffefc8');g.addColorStop(1,'#acc167');c.fillStyle=g;c.fillRect(0,0,750,470);
 let level=stage<3?68:427;c.drawImage(campus,458,481,1110,422,0,level,750,470-level);
 if(stage<3){
   shade(c,374,230,204,221);let r=randomSeed(542);
   if(stage===2)for(let j=0;j<29;j++){
    let x=375+76*(r()-.5),z=(r()-.5)*270;
    c.beginPath();c.moveTo(x,251);c.bezierCurveTo(x+z*.76,299,x+z*.35,376,x+z,340+r()*104);c.lineWidth=2.4;c.strokeStyle='#f4d29b';c.stroke()
   }
   bulb(c,375,192,190,0)
 }else{shade(c,391,431,180,30);tulipArt.draw(c,375,432,[0,0,0,950,664,474,411][stage],n,p.step,p.i*129+2)}
}
function overview(){
 show(`<h2 id="heading">${esc(plot.name)}</h2><canvas id="overlook" width="1100" height="700"></canvas><p>${count()} 株 · ${phaseNames[stage]} · ${esc(goal().name)}</p><small>${esc(plot.note||'拾起一片银杏叶，等一个春天。')}</small>
 <footer>${!previewing?'<button class="plain" data-click="note">木牌留言</button>':''}<button class="primary" data-close>回到花圃</button></footer>`);
 paintPlot($('overlook').getContext('2d'),plot.cells,1100,700)
}
field.onpointerdown=e=>{
 if(e.isPrimary){field.setPointerCapture(e.pointerId);grab={x:e.clientX,y:e.clientY,offset:photoShift.slice(),id:e.pointerId}}
};
field.onpointermove=e=>{
 if(!photoMode||!grab||grab.id!==e.pointerId)return;
 photoShift=[clamp(grab.offset[0]+(e.clientX-grab.x)/innerWidth,-(zoom-1)*.5,(zoom-1)*.5),clamp(grab.offset[1]+(e.clientY-grab.y)/innerHeight,-(zoom-1)*.42,(zoom-1)*.58)];
};
field.onpointercancel=()=>grab=null;
field.onpointerup=e=>{
 if(!grab)return;
 grab=null;if(photoMode)return;
 let x=e.clientX*field.width/innerWidth,y=e.clientY*field.height/innerHeight;
 let best,dist=Infinity;
 for(let p of points){let r=Math.hypot(x-p.cx,y-p.cy);if(r<dist){best=p;dist=r}}
 if(best&&dist<Math.max(best.size*.53,field.width/28))inspect(best)
};
function camera(on){
 photoMode=on;zoom=1;photoShift=[0,0];grab=null;
 $('garden').classList.toggle('camera',on);
 if(!on){refreshWalk();return}
 $('cameras').innerHTML=`<button data-click="stopPhoto">退出取景</button><span class="focal">缩放<input type="range" id="focal" aria-label="缩放" min="1" max="2.4" step=".02" value="1"></span><button class="shutter" data-click="shoot">${glyph('camera')}按下快门</button>`;
 $('focal').oninput=e=>{zoom=+e.target.value;photoShift=[0,0]};toast('放大后可拖动取景')
}
function capture(){
 const ok=stage===6&&solved()&&!previewing;
 if(ok&&!plot.stamp){plot.stamp=true;if(!db.earned.includes(plot.goal))db.earned.push(plot.goal);persist();foley.event('end');emit('stamp')}
 foley.event('click');
 paintField(clock,0);
 const w=1440,h=Math.min(3600,Math.round(w*field.height/field.width)),d=sheet(w+92,h+230),c=d.getContext('2d');
 c.fillStyle='#fff5db';c.fillRect(0,0,d.width,d.height);
 c.drawImage(field,46,46,w,h);
 c.fillStyle='#264834';c.font='62px Ink,serif';c.fillText('郁见京师',56,h+139);
 c.font='bold 32px serif';c.fillStyle='#75502a';c.fillText(days[stage]+'  ·  敬文讲堂旁  /  '+plot.name,357,h+132,970);
 c.font='32px serif';c.fillText(plot.note||'去年秋天，亲手种下今年的春天。',62,h+195,1260);
 if(ok){
   c.save();c.translate(w-28,h+139);c.rotate(-.1);c.strokeStyle=c.fillStyle='#aa3d25';c.lineWidth=4;c.strokeRect(-58,-48,116,96);c.font='45px Ink,serif';c.textAlign='center';c.fillText(goal().stamp,0,15);c.restore()
 }
 show(`<h2 id="heading">${ok?'收到回信':'花圃留影'}</h2><img id="cardPhoto" alt="花圃明信片">${ok?`<p>${goal().who} · ${goal().reply}</p><small>已收藏「${goal().stamp}」纪念章，可在「我的花圃」中回看。</small>`:'<small>也可长按或右键上方照片保存。</small>'}<footer><button class="plain" data-click="stopPhoto">回花圃</button><a id="takeFile" class="primary" download="郁见京师-花圃明信片.jpg">保存明信片</a></footer>`);
 const link=$('takeFile'),photo=$('cardPhoto');link.textContent='正在冲印…';
 d.toBlob(blob=>{
  if(!photo.isConnected)return;
  const url=blob?URL.createObjectURL(blob):d.toDataURL('image/jpeg',.94);
  link.href=photo.src=url;link.textContent='保存明信片';
  if(blob)panel.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),4000),{once:true});
 },'image/jpeg',.95);
}
function fieldAction(action){
 switch(action){
  case 'advance':advance();break;
  case 'today':walk(plot.stage);break;
  case 'overlook':overview();break;
  case 'camera':camera(true);break;
  case 'stopPhoto':closePanel();camera(false);break;
  case 'shoot':capture();break
 }
}


// ─── garden ───
// Controller for the campus mini-game. Keep legacy first-person progress
// in its own namespace and let the diary hold the long-lived plots.
const legacy='jingshi.onebulb.2.1',phaseNames=['设计中','秋播','越冬','萌芽','含苞','初放','盛开'];
const goalPresets=['heart','butterfly','rainbow'];
const hints=['选绯红的杯形爱心，把左上方一朵白花换成樱粉，再把正中央换成月白。','用绯红杯形摆出蝴蝶，再把最上排的左、右两端换成绯红重瓣花。','用绯红杯形摆出彩虹，在整块花圃的左上角补一朵金黄花。'];
const cleanText=(s,n)=>Array.from(String(s).replace(/[\x00-\x1f\x7f-\x9f\ud800-\udfff]/gu,'').trim()).slice(0,n).join('');
const newId=()=>Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,10);
const closeKey=()=>legacy+'.'+plot.id;
const current=()=>db.slots.find(s=>s.id===db.active);
const starter=(name,cells)=>({id:newId(),name,cells,code:1,goal:0,stage:0,note:'',stamp:false,manual:false,updated:Date.now()});
const snapshot=()=>({...plot,cells:[...plot.cells]});
const emit=type=>gardenStore.emit(type,snapshot());
function readLocal(k){
 try{return JSON.parse(localStorage.getItem(k))}catch{return null}
}
function persist(touch=true){
 if(touch)plot.updated=Date.now();
 const ok=gardenStore.write(db);
 $('autosave').innerHTML=glyph(ok?'done':'save')+(ok?'已自动保存':'仅本次有效 · 导出存档');
 return ok
}
function toast(msg){say(msg)}
function switchScene(next){
 finishStroke();if(mode==='close'){up(true);save();foley.water(false)}
 mode=next;$('garden').dataset.mode=mode;last=0;say('');
 if(panel.open)closePanel();
 $('garden').classList.remove('camera','clean');
 $('seal').textContent=mode==='design'?'花事':'秋种';$('month').textContent='十一月';
 if(mode==='design'){refreshDesk(true);$('desk').scrollTop=0;previewing=false}
 if(!reduced)$('garden').animate([{opacity:.42},{opacity:1}],{duration:240});
}
function desk(){
 switchScene('design');foley.event('paper');persist(false);
 $('paintHelp').textContent=plot.stage?'这片花已种下，点花圃可复制后修改':'点按或拖动摆花，再点同种花移除'
}
function remember(id){
 if(mode==='close'){up(true);save();foley.water(false);mode='design'}
 clearHistory();db.active=id;plot=current();persist(false);
 if(plot.stage)walk(plot.stage);else desk();
}
function confirmBox(head,copy,cta,accept,negative='取消'){
 show(`<h2 id="heading">${head}</h2><p>${copy}</p><footer><button data-close class="plain">${negative}</button><button class="primary" id="yes">${cta}</button></footer>`);
 $('yes').onclick=()=>{closePanel();accept()}
}
function editText(isNote){
 let title=isNote?'给春天留句话':'花圃名称',field=isNote?'note':'name',limit=isNote?24:16;
 show(`<h2 id="heading">${title}</h2><form id="edit"><label for="textIn">${isNote?'这句话会留在花圃和明信片上。':'给这片花取一个名字吧。'}</label><input id="textIn" autocomplete="off" maxlength="${limit}" placeholder="${isNote?'明年四月，一起看花':'我的花圃'}" ${isNote?'':'required'}><small>最多 ${limit} 字，只在本机保存。</small><footer><button type="button" data-close class="plain">取消</button><button type="submit" class="primary">保存</button></footer></form>`);
 $('textIn').value=plot[field];$('textIn').select();
 $('edit').onsubmit=e=>{
   e.preventDefault();const v=cleanText($('textIn').value,limit);if(!v&&!isNote){$('textIn').focus();return}
   plot[field]=v;persist();closePanel();
   if(mode==='design')refreshDesk();else refreshWalk();
   foley.event('paper')
 }
}
function addSlot(original=null){
 if(db.slots.length>=12){toast('花圃已满，可从「我的花圃」导出后整理。');return}
 const fresh=starter(original?cleanText(original.name,12)+' · 副本':'花圃 '+(db.slots.length+1),original?original.cells.slice():Array(77).fill(0));
 if(original){fresh.code=original.code;fresh.goal=original.goal;fresh.note=original.note}
 db.slots.push(fresh);remember(fresh.id);toast(original?'已复制，原花圃仍保留。':'选花色或花样，开始设计吧。')
}
function saveFile(blob,name){
 const a=document.createElement('a');const url=URL.createObjectURL(blob);
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),45000)
}
function exportSave(){
 const dump=gardenStore.dump(db);saveFile(new Blob([dump],{type:'application/json'}),'BNU-花圃存档-'+new Date().toISOString().slice(0,10)+'.json')
}
function loadBackup(){
 const el=$('importFile');el.value='';el.click()
}
$('importFile').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
  if(f.size>196608)throw Error('文件太大，请选用花圃导出的 JSON。');
  const next=gardenStore.parse(await f.text());
  if(next.slots.some(s=>s.stage&&!s.cells.some(Boolean)))throw Error('存档中的已种花圃缺少种球。');
  confirmBox('导入存档',`这份存档有 ${next.slots.length} 片花圃和 ${next.earned.length} 枚纪念章。导入会替换本机全部花圃，建议先导出当前存档。`,'替换并导入',()=>{
    db=next;remember(db.active);toast('已载入 '+db.slots.length+' 片花圃')
  })
 }catch(e){show('<h2 id="heading">导入遇到问题</h2><p>'+esc(e.message)+'</p><footer><button class="primary" data-click="shelf">回到存档</button></footer>')}
};
function mission(page=plot.goal){
 const g=flowerPlans.goals[page],checks=flowerPlans.check(g.id,plot.cells);
 const ok=checks.every(t=>t.ok);
 show(`<h2 id="heading">校园委托</h2><div class="questTabs">${flowerPlans.goals.map((q,i)=>`<button data-quest="${i}" aria-pressed="${i===page}">${q.name}</button>`).join('')}</div>
 <div class="letter">${contact(page)}<div><b>${g.who}</b><p>${g.story}</p></div></div>
 <div class="checks">${checks.map(t=>`<div class="${t.ok?'met':''}"><i>${t.ok?glyph('done'):''}</i>${t.label}</div>`).join('')}</div>
 <details><summary>看一条设计提示</summary><p>${hints[page]}</p></details>
 <small>${db.earned.includes(page)?'已经收集了「'+g.stamp+'」纪念章。':'符合要求的花圃盛开后，拍照收集「'+g.stamp+'」纪念章。'}也可以自由种植。</small>
 <footer>${plot.stage?'':`<button id="startPreset" class="plain">套用参考花样</button>`}<button id="accept" class="primary">${plot.stage?('复制后接单'):plot.goal!==page?'接下委托':ok?'完成设计':'继续设计'}</button></footer>`);
 portraits(content);for(let el of content.querySelectorAll('[data-quest]'))el.onclick=()=>mission(+el.dataset.quest);
 if(!plot.stage)$('startPreset').onclick=()=>{closePanel();plot.goal=page;applyTemplate(goalPresets[page],1);toast('参考花样已放好，再按心愿改一改。')};
 $('accept').onclick=()=>{
  if(plot.stage){if(db.slots.length>=12){shelf();return}addSlot(plot)}
  else closePanel();
  plot.goal=page;persist();refreshDesk()
 }
}
function shelf(){
 show(`<h2 id="heading">我的花圃</h2><div class="shelfTop"><span>本机存档　${db.slots.length} / 12</span><button data-click="new" class="primary" ${db.slots.length>=12?'disabled':''}>${glyph('add')}新花圃</button></div>
 <div class="plots">${db.slots.map((s,i)=>`<div class="slot ${s.id===db.active?'current':''}"><button class="slotmain" data-open="${i}"><canvas width="220" height="140"></canvas><span><b>${esc(s.name)}</b><small>${phaseNames[s.stage]} · ${s.cells.filter(Boolean).length} 株 ${s.stamp?' · 已集章':''}${s.id===db.active?' · 当前':''}</small></span></button><button data-copy="${i}" title="复制为新设计" aria-label="复制${esc(s.name)}" ${db.slots.length>=12?'disabled':''}>${glyph('copy')}</button><button data-del="${i}" title="删除花圃" aria-label="删除${esc(s.name)}" ${db.slots.length===1?'disabled':''}>${glyph('clear')}</button></div>`).join('')}</div>
 <div class="stamps"><b>纪念章</b>${flowerPlans.goals.map((g,i)=>`<span class="stamp ${db.earned.includes(i)?'won':''}">${g.stamp}</span>`).join('')}</div>
 <small>存档只在本机生效。换设备前可导出花圃、留言及纪念章。近景种植中途的操作进度留在原浏览器。</small>
 <footer><button class="plain" data-click="import">导入存档</button><button class="primary" data-click="export">导出存档</button></footer>`);
 panel.className='wide';
 for(let [i,el] of [...content.querySelectorAll('.slot')].entries()){
  let s=db.slots[i];paintPlot(el.querySelector('canvas').getContext('2d'),s.cells,220,140);
  el.querySelector('[data-open]').onclick=()=>remember(s.id);
  el.querySelector('[data-copy]').onclick=()=>addSlot(s);
  el.querySelector('[data-del]').onclick=()=>confirmBox('删除花圃','确认删除「'+esc(s.name)+'」和它的留言？已获得的纪念章会保留。','确认删除',()=>{
   db.slots.splice(i,1);try{localStorage.removeItem(legacy+'.'+s.id)}catch{}
   if(db.active===s.id)remember(db.slots[0].id);else persist(false);
   shelf()
  })
 }
}
function startAsk(){
 if(plot.stage){walk(plot.stage);return}
 if(!count())return;
 const data=readLocal(closeKey()),pick=plot.cells.includes(plot.code)?plot.code:plot.cells.find(Boolean);
 show(`<h2 id="heading">去种花</h2><div class="letter">${contact(2)}<div><b>园艺师傅</b><p>${count()>1?'这一片有 '+count()+' 颗种球。你来种第一颗，剩下的同学们照图来种。':'今天先把这颗种球安顿好吧。'}</p></div></div>
 <div class="bulbInfo"><canvas width="144" height="144"></canvas><div>第一颗 · ${nameOf(pick)}<small>${goal().name} · ${solved()?'设计符合委托':'自由栽种，尚有心愿待完成'}</small></div></div>
 <label for="signNote">给来年春天的留言</label><input id="signNote" maxlength="24" placeholder="一起等到花开的那一天"><small>栽种后会保留原图，以后可以复制出一份新设计。</small>
 <footer><button class="plain" id="coop">和同学一起种</button><button class="primary" id="manual">${data?.state?.stage==='done'?'回看第一颗':data?.state?'继续种植':'亲手种第一颗'}</button></footer>`);
 portraits(content);tulipArt.draw(content.querySelector('.bulbInfo canvas').getContext('2d'),72,149,146,pick,5,11);
 $('signNote').value=plot.note;
 const stageNote=()=>{plot.note=cleanText($('signNote').value,24);persist();closePanel()};
 $('coop').onclick=()=>{stageNote();plantAll(false)};
 $('manual').onclick=()=>{stageNote();closeUp()}
}
function closeUp(){
 switchScene('close');key=closeKey();
 input=motion=null;state=blank();soil.reset();shower.clear();
 const on=sound;restore();sound=on;
 Object.assign(hand,{lift:0,buried:0,load:0,tilt:0});moveTo(...idlePose());
 resize();ui();render(clock,.02);view.focus({preventScroll:true});foley.event('rustle')
}
function finishClose(){
 if(state.stage!=='done')return;
 if(state.marked)plot.note=cleanText(state.note,24);
 plantAll(true)
}
function plantAll(isManual){
 plot.manual=isManual;plot.stage=1;past=[];future=[];persist();walk(1);emit('planted');foley.event('end')
}
function migrate(){
 const old=readLocal(legacy);let first=starter('我的第一片花圃',flowerPlans.make('heart',1));
 let slots=[first];
 if(old?.state&&list.includes(old.state.stage)&&(old.state.stage!=='loosen'||old.state.loose>0)){
  let f=starter('十一月的第一颗',Array.from({length:77},(_,i)=>i===38?1:0));
  f.note=cleanText(old.state.note||'',24);
  if(old.state.stage==='done'){f.stage=1;f.manual=true}
  else try{localStorage.setItem(legacy+'.'+f.id,JSON.stringify(old))}catch{}
  slots.push(f)
 }
 return {version:2,active:first.id,slots,earned:[]}
}
function dispatch(action){
 switch(action){
 case 'rename':editText(false);break;
 case 'note':editText(true);break;
 case 'undo':case 'redo':historyMove(action==='undo');break;
 case 'erase':if(openEdit()){erase=!erase;palette();showGrid()}break;
 case 'clear':if(openEdit()){let old=plot.cells;plot.cells=Array(77).fill(0);handleHistory(old);erase=false;palette();showGrid();toast('已清空，可以撤销。')}break;
 case 'mission':mission();break;
 case 'plant':startAsk();break;
 case 'desk':desk();break;
 case 'shelf':shelf();break;
 case 'new':addSlot();break;
 case 'copy':addSlot(plot);break;
 case 'export':exportSave();break;
 case 'import':loadBackup();break;
 case 'save':if(persist())toast('已保存在本机「我的花圃」。');else exportSave();break;
 case 'preview':walk(6,true);break;
 default:fieldAction(action)
 }
}
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-click]');if(!a||a.disabled)return;
 foley.event('click',.52);dispatch(a.dataset.click)
});
async function main(){
 try{
  await Promise.all([...document.images].map(img=>img.decode()));await document.fonts.ready;
  soil.init(campus);db=gardenStore.read()||migrate();plot=current();
  sound=readLocal('bnu:tulips:music')!==0&&!(readLocal('bnu:tulips:music')===null&&readLocal(legacy)?.sound===false);
  prepDesk();soundIcon();ready=true;persist(false);
  if(plot.stage)walk(plot.stage);else desk();
  window.addEventListener('resize',()=>{if(mode==='close'){resize();render(clock,0)}else if(mode==='walk')fitField()});
  window.addEventListener('pagehide',()=>{finishStroke()});
  gardenStore.connect({
    snapshot, advance:n=>{if(!plot.stage||mode==='close'||panel.open)return false;return advance(n)},
    exit:()=>{if(mode==='close')save();finishStroke();persist(false);emit('exit');return true}
  });
  emit('started');requestAnimationFrame(loop);
  $('loading').style.opacity=0;setTimeout(()=>$('loading')?.remove(),380)
 }catch(e){$('loading').querySelector('span').textContent='画面载入遇到问题，请刷新重试。';throw e}
}
main();
