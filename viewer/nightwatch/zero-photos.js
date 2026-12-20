// Only a cropped view of the game's own framebuffer. Keep a maximum of four
// small images in this investigation, never store them in localStorage.
const side=s=>s<0?'左侧':'右侧';
const $=id=>document.getElementById(id);
// A latent palm print lives on the replay half alone. Re-exposing the same
// negative clears it. Never modify the four captured stills or write a file.
function printTrace(canvas){
 const c=canvas.getContext('2d');if(!c)return;
 let seed=4129;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const strokes=()=>{
  c.save();c.translate(359,293);c.rotate(.228);
  function pad(x,y,w,h,angle,a){
   c.save();c.translate(x,y);c.rotate(angle);
   const color=c.createRadialGradient(0,0,.21,0,0,1);
   color.addColorStop(0,'rgba(191,185,161,'+a+')');color.addColorStop(.66,'rgba(166,168,151,'+a*.82+')');
   color.addColorStop(1,'rgba(138,158,151,0)');
   c.scale(w,h);c.fillStyle=color;c.fillRect(-1,-1,2,2);c.restore()
  }
  // Heel, thenar and hypothenar pads. The joints leave gaps in condensation.
  pad(-26,10,20,39,-.57,.79);pad(21,14,24,40,.31,.69);pad(0,30,27,21,.27,.31);
  pad(0,-24,48,16,.01,.69);pad(-12,-13,19,16,.61,.25);
  for(const [x,y,len,r,a] of [[-47,-1,44,11,-.91],[-28,-35,63,9.5,-.18],[-5,-39,76,9.7,-.045],[15,-38,65,9,.105],[33,-31,47,7.8,.31]]){
   c.save();c.translate(x,y);c.rotate(a);
   pad(0,-len*.16,r*.9,len*.23,.05,.52);
   pad(-.68,-len*.55,r*.87,len*.18,-.017,.42);
   pad(0,-len*.88,r*1.04,len*.215,-.038,.92);
   pad(.55,-len*.89,r*.75,len*.155,.06,.47);
   c.restore()
  }
  c.restore()
 };
 strokes();
 const img=c.getImageData(0,0,512,512),bits=img.data;
 for(let i=0;i<bits.length;i+=4){
  if(!bits[i+3])continue;
  const x=(i/4)%512,y=(i/2048)|0;
  const lines=.66+.34*Math.sin(y*1.85+x*.63+Math.sin(x*.14+y*.038)*3.4);
  const mottle=.72+.28*Math.sin(x*.536-y*.39)*Math.sin(y*.17+.029*x);
  bits[i+3]*=lines*mottle*(rand()**1.42)*1.18
 }
 c.putImageData(img,0,0);
 c.globalAlpha=.27;c.drawImage(canvas,.4,1.3);c.globalAlpha=.16;c.drawImage(canvas,-.3,3.1)
}
export function contactSheet(){
 const frames=new Map(),n=512;
 let canvas=null,pending=null;
 function capture(view){
  if(!pending)return;
  const {sign,film}=pending;
  canvas??=document.createElement('canvas');
  const ctx=canvas.getContext('2d',{alpha:false});
  const w=view.width,h=view.height;
  if(w<1||h<1||!ctx)return;
  canvas.width=n;canvas.height=n;
  const d=Math.min(w,h);
  ctx.fillStyle='#070d0e';ctx.fillRect(0,0,n,n);
  ctx.drawImage(view,(w-d)/2,(h-d)/2,d,d,0,0,n,n);
  frames.set(key(sign,film),canvas.toDataURL('image/jpeg',.9));
  pending=null
 }
 const key=(sign,film)=>sign*(film?2:1);
 function images(sign){
  const eye=frames.get(key(sign,false)),old=frames.get(key(sign,true));
  return {eye,old}
 }
 function index(markedSide=0){
  if(!frames.size)return '';
  const cards=[];
  for(const sign of [-1,1]){
   const {eye,old}=images(sign);
   if(!eye&&!old)continue;
   const name=sign<0?'printLeft':'printRight';
   cards.push('<button type="button" id="z-'+name+'" data-action="'+name+'">'+
    '<img src="'+(eye||old)+'" alt=""><span>'+side(sign)+'<small>'+(markedSide===sign?'底片有痕':eye&&old?'对照两帧':eye?'现在':'三秒前')+'</small></span></button>')
  }
  return '<div id="zProofs">'+cards.join('')+'</div>'
 }
 function inspect(sign,markedSide=0){
  const {eye,old}=images(sign);
  if(!eye&&!old)return '';
  const line=eye&&old;
  return '<div class="zCompare"><div id="zPlate"><img alt="'+side(sign)+(eye?'现在的门外':'三秒前的走廊')+'" src="'+(eye||old)+'">'+
    (line?'<img alt="三秒前的走廊" id="zNegative" src="'+old+'">'+(markedSide===sign?'<canvas role="img" aria-label="三秒前的画面上多了一枚掌印" id="zTrace" width="512" height="512"></canvas>':'')+'<i></i>':'')+
    '</div>'+(line?'<label for="zSplit"><span>现在</span><input type="range" aria-label="对照同一侧的现在与三秒前" id="zSplit" min="0" max="100" value="50"><span>三秒前</span></label>':'')+'</div>'
 }
 function bind(){
  const knob=$('zSplit'),plate=$('zPlate');if(!knob||!plate)return;
  if($('zTrace'))printTrace($('zTrace'));
  knob.oninput=()=>{
   plate.style.setProperty('--cut',knob.value+'%');
   knob.setAttribute('aria-valuetext','现在 '+knob.value+'%，三秒前 '+(100-Number(knob.value))+'%')
  };
  const move=e=>{
   const box=plate.getBoundingClientRect();
   knob.value=String(100*(e.clientX-box.x)/box.width);knob.oninput()
  };
  plate.onpointerdown=e=>{plate.setPointerCapture(e.pointerId);move(e)};
  plate.onpointermove=e=>{if(plate.hasPointerCapture(e.pointerId))move(e)};
  knob.oninput()
 }
 return {capture,index,inspect,bind,
  request:e=>{pending={sign:e.side,film:!!e.film}},
  reset:()=>{pending=null;frames.clear()}}
}
