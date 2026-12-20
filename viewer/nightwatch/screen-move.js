// Movement is the union of physical keys and active contacts. Releasing a
// finger must not clear a key still held by a second finger or a keyboard.
export function stride(dx,dy,size,running=false){
 const z=dy/Math.max(28,size),x=dx/Math.max(28,size);
 const forward=z<.81,away=z>1.34;
 const run=z<(running?-.39:-.82);
 const side=x<-.68?'KeyA':x>.68?'KeyD':'';
 return [forward?'KeyW':away?'KeyS':'',side,run?'ShiftLeft':''].filter(Boolean)
}
export function movement(){
 const keyboard=new Set(),touch=new Map(),bindings=[];
 const has=key=>{
  if(keyboard.has(key))return true;
  for(const t of touch.values())if(t.codes.includes(key))return true;
  return false
 };
 function render(){
  if(!bindings.length)return;
  for(const b of bindings)b.classList.toggle('pushed',has(b.dataset.code));
  for(const b of bindings)if(b.dataset.code==='KeyW')b.classList.toggle('dash',has('KeyW')&&has('ShiftLeft'))
 }
 function press(key){if(!keyboard.has(key)){keyboard.add(key);render()}}
 function release(key){if(keyboard.delete(key))render()}
 function end(id){if(touch.delete(id))render()}
 function clear(){touch.clear();keyboard.clear();render()}
 function start(id,code,x,y,size){
  touch.set(id,{code,codes:[code],x,y,size});render()
 }
 function move(id,x,y){
  const p=touch.get(id);if(p?.code!=='KeyW')return;
  const next=stride(x-p.x,y-p.y,p.size,p.codes.includes('ShiftLeft'));
  if(next.join(' ')==p.codes.join(' '))return;
  p.codes=next;render()
 }
 function bind(nodes,active){
  for(const b of nodes){
   const code=b.dataset.code;
   b.setAttribute('aria-label',({KeyW:'前进，上划奔跑',KeyA:'左移',KeyD:'右移',KeyS:'后退',ShiftLeft:'奔跑'})[code]||code);
   bindings.push(b);
   b.onpointerdown=e=>{
    if(!active()||e.button!==0)return;
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    start(e.pointerId,code,e.clientX,e.clientY,b.getBoundingClientRect().height)
   };
   b.onpointermove=e=>move(e.pointerId,e.clientX,e.clientY);
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>end(e.pointerId)
  }
 }
 return {has,bind,clear,add:press,delete:release,start,move,end}
}
