import {angle,clamp} from './engine.js';

// Only explicit shortcuts animate the camera. Always take the short arc across ±π.
export function controls(game,view){
 let turn=null,ignoreUntil=0;
 function cancel(){turn=null}
 function capture(now){cancel();ignoreUntil=now+85}
 function pointer(dx,dy,k,now){
  if(now<ignoreUntil||(!dx&&!dy)||!Number.isFinite(dx+dy))return;
  // Discard isolated cursor warps. Bound fast motion without smoothing away fine aim.
  const length=Math.hypot(dx,dy);
  if(length>380||Math.abs(dy)>300)return;
  cancel();
  const scale=Math.min(1,.40/(k*length));
  game.yaw-=k*dx*scale;game.pitch=clamp(game.pitch-k*dy*scale,-1.48,1.48);
  view.lookX-=dx*scale*.012;view.lookY+=dy*scale*.01
 }
 function focus(target,pitch=0){
  const a=angle(game.player,target)-game.yaw;
  const arc=Math.atan2(Math.sin(a),Math.cos(a));
  turn={yaw:game.yaw,pitch:game.pitch,arc,vertical:pitch-game.pitch,t:0,d:.18+.095*Math.abs(arc)}
 }
 function tick(dt){
  if(!turn)return;
  const p=turn;
  p.t=Math.min(1,p.t+Math.min(dt,.055)/p.d);
  const ease=p.t*p.t*(3-2*p.t);
  game.yaw=p.yaw+p.arc*ease;game.pitch=p.pitch+p.vertical*ease;
  if(p.t>=1)cancel()
 }
 return {capture,cancel,pointer,focus,tick,get turning(){return !!turn}}
}
