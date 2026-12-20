// Latch a quick shutter press until the view the player aimed at actually
// exists. Camera raise, click and mouse-up can all arrive between two RAFs.
export function shutter(){
 let source=null,ready=false,latched=null,stamp=null;
 function clear(){source=null;ready=false;latched=stamp=null}
 const same=(a,g)=>a.phase===g.phase&&Math.abs(a.pitch-g.pitch)<.02&&Math.abs(a.yaw-g.yaw)<.02;
 const pose=g=>({phase:g.phase,yaw:g.yaw,pitch:g.pitch});
 function defer(g,cmd){
  if(source!==g){clear();source=g}
  if(!g.film&&(cmd==='raise'||cmd==='camera'))ready=false;
  if(cmd==='use'&&g.film&&!g.locked){
   if(g.autoAim||!ready||!stamp||!same(stamp,g)){
    latched={...pose(g),lower:false};return true
   }
  }
  if(g.film&&(cmd==='lower'||cmd==='camera')){
   if(latched){latched.lower=true;return true}
   ready=false
  }
  return false
 }
 function presented(g,dispatch){
  if(source!==g){clear();source=g}
  if(g.autoAim&&g.film&&!g.locked&&latched?.phase===g.phase){ready=false;return}
  const press=latched;
  latched=null;
  if(!g.film||g.locked){ready=false;stamp=null;return}
  ready=true;stamp=pose(g);
  if(!press)return;
  if(press.phase===g.phase)dispatch('use');
  if(press.lower&&g.film)dispatch('lower')
 }
 return {clear,defer,presented}
}
