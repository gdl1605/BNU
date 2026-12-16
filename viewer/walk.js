import * as T from 'three';

// Keep the eye fixed while looking around. Keyboard motion is in metres per second.
export function walk(canvas,camera,active,redraw) {
  const keys = new Set(), pointers = new Map();
  const forward = new T.Vector3(), right = new T.Vector3(), delta = new T.Vector3();
  const up = new T.Vector3(0,1,0);
  let frame=0, last=0;
  function stop() {
    keys.clear();
    pointers.clear();
    cancelAnimationFrame(frame);
    frame=0;
  }
  function move(x,y,z) {
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    right.crossVectors(forward,up);
    camera.position.addScaledVector(right,x).addScaledVector(up,y).addScaledVector(forward,z);
    redraw();
  }
  function tick(now) {
    frame=0;
    if (!active() || !keys.size) return;
    const dt = (now-last)/1000;
    last=now;
    const axis = (a,b)=>Number(keys.has(a))-Number(keys.has(b));
    delta.set(axis('KeyD','KeyA'),axis('KeyE','KeyQ'),axis('KeyW','KeyS'));
    if (delta.lengthSq()) {
      delta.setLength(dt*(keys.has('ShiftLeft')||keys.has('ShiftRight') ? 14 : 3.5));
      move(delta.x,delta.y,delta.z);
      frame=requestAnimationFrame(tick);
    }
  }
  window.addEventListener('keydown',e=>{
    if (!active() || e.altKey || e.ctrlKey || e.metaKey ||
        !['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ShiftLeft','ShiftRight'].includes(e.code)) return;
    keys.add(e.code);
    if (!frame) { last=performance.now(); frame=requestAnimationFrame(tick); }
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',stop);
  document.addEventListener('visibilitychange',stop);
  canvas.addEventListener('pointerdown',e=>{
    if (!active()) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
  });
  canvas.addEventListener('pointermove',e=>{
    const prev = pointers.get(e.pointerId);
    if (!active() || !prev) return;
    const dx=e.clientX-prev[0], dy=e.clientY-prev[1];
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    if (pointers.size>1 || e.buttons===2) {
      move(dx*.022,0,-dy*.022);
      return;
    }
    const speed = T.MathUtils.degToRad(camera.getEffectiveFOV())/canvas.clientHeight;
    camera.rotation.reorder('YXZ');
    camera.rotation.y -= dx*speed;
    camera.rotation.x = T.MathUtils.clamp(camera.rotation.x-dy*speed,-Math.PI*.498,Math.PI*.498);
    redraw();
  });
  canvas.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId));
  canvas.addEventListener('contextmenu',e=>{ if (active()) e.preventDefault(); });
  canvas.addEventListener('wheel',e=>{
    if (!active()) return;
    e.preventDefault();
    const distance=(e.deltaMode===1 ? 16 : 1)*e.deltaY;
    camera.translateZ(distance*.009);
    redraw();
  },{passive:false});
  return stop;
}
