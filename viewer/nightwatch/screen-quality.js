// Keep HUD, camera field of view and controls in CSS pixels. Only the world
// back buffer changes. The DV's evidence images retain their own resolution.
export const qualityNames={auto:'自动',clear:'精细',normal:'标准',fast:'流畅'};
const caps={clear:[3686400,2],normal:[1850000,1.5],fast:[921600,1.05]};
const scales=[1,.87,.75,.66];
const sane=mode=>Object.hasOwn(qualityNames,mode)?mode:'auto';

export function ratioFor(w,h,dpr,mode='auto',step=0){
 const [pixels,maxDpr]=caps[sane(mode)]||caps.normal;
 const native=Math.min(Math.max(.5,dpr||1),maxDpr,Math.sqrt(pixels/Math.max(w*h,1)));
 if(mode!=='auto')return native;
 // Preserve distant signs on small screens even after sustained heavy frames.
 const floor=Math.min(native,Math.sqrt(460800/Math.max(w*h,1)));
 return Math.max(floor,native*(scales[step]||1))
}

// Look for sustained misses instead of responding to shader compilation, an
// isolated tab switch or a single capture. Recover more slowly than we drop.
export function qualityGovernor(initial='auto'){
 let mode=sane(initial),step=0,samples=[],elapsed=0,cool=1000,up=0,down=0;
 function reset(delay=800){
  samples.length=0;elapsed=up=down=0;cool=delay
 }
 function choose(next){
  mode=sane(next);step=0;reset()
 }
 function sample(ms){
  if(mode!=='auto')return false;
  if(!Number.isFinite(ms)||ms<1||ms>350){reset(380);return false}
  if(cool>0){cool-=ms;return false}
  samples.push(ms);elapsed+=ms;
  if(elapsed<950||samples.length<8)return false;
  samples.sort((a,b)=>a-b);
  const mid=samples[Math.floor(samples.length*.5)],p80=samples[Math.floor(samples.length*.8)];
  down=mid>27||p80>37?down+1:0;
  up=mid<18.8&&p80<21?up+1:0;
  samples=[];elapsed=0;
  if(down>=2&&step<scales.length-1){step++;reset(1200);return true}
  if(up>=8&&step>0){step--;reset(3400);return true}
  return false
 }
 return {choose,sample,reset,get mode(){return mode},get step(){return step}}
}

export function viewport(renderer,camera,initial){
 const governor=qualityGovernor(initial);
 let previousW=0,previousH=0,previousRatio=0,pending=false;
 function resize(){
  // A minimized window may have a zero-area viewport.
  const w=Math.max(innerWidth,1),h=Math.max(innerHeight,1);
  const ratio=ratioFor(w,h,devicePixelRatio,governor.mode,governor.step);
  if(w===previousW&&h===previousH&&Math.abs(ratio-previousRatio)<.0001)return;
  if(w!==previousW||h!==previousH)governor.reset();
  previousW=w;previousH=h;previousRatio=ratio;
  renderer.setDrawingBufferSize(w,h,ratio);
  camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 function choose(value){
  governor.choose(value);pending=true
 }
 function beginFrame(ms,adaptive){
  if(!adaptive)governor.reset();
  if(pending||(adaptive&&governor.sample(ms))){pending=false;resize()}
 }
 function size(){
  const scale=ratioFor(innerWidth,innerHeight,devicePixelRatio,governor.mode,governor.step);
  return Math.floor(innerWidth*scale)+' × '+Math.floor(innerHeight*scale)
 }
 addEventListener('resize',()=>{pending=true});
 resize();
 return {beginFrame,choose,size,get mode(){return governor.mode},suspend:()=>governor.reset()}
}
