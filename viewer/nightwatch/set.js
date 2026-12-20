import * as T from 'three';

import {actor} from './actor.js';
export function setDress(scene,rand,mesh,tex,glow,glowMap,ground,obstacles){
 const iron=new T.MeshPhongMaterial({color:0x253230,specular:0x41433e}),rust=new T.MeshPhongMaterial({color:0x4a3932});
 const pools=tex(512,(c,w)=>{
 c.fillStyle='#383838';c.fillRect(0,0,w,w);
 for(let i=0;i<180;i++){
 const x=rand()*w,y=rand()*w,r=rand()*92+6;
 const grd=c.createRadialGradient(x,y,0,x,y,r);grd.addColorStop(0,'#dcdcdc');grd.addColorStop(1,'#55555500');
 c.fillStyle=grd;c.fillRect(x-r,y-r,r*2,r*2)
 }
 });
 pools.wrapS=pools.wrapT=T.RepeatWrapping;pools.repeat.set(.29,.33);
 ground.material.specularMap=pools;ground.material.specular.setHex(0x727568);
 ground.material.bumpMap=ground.material.map;ground.material.bumpScale=.057;
 ground.material.color.setHex(0xe3eff5);
 const markers=[];
 for(let i=0;i<2;i++){
 const root=new T.Group();scene.add(root);
 const mat=new T.MeshBasicMaterial({color:0xffde9a,transparent:true,depthWrite:false,opacity:.78});
 const glowM=new T.MeshBasicMaterial({color:0xdda772,map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const disc=mesh(new T.PlaneGeometry(7,7),glowM,0,.078,0,root);disc.rotation.x=-Math.PI/2;
 const ring=mesh(new T.RingGeometry(1.79,1.83,52),mat,0,.081,0,root);ring.rotation.x=-Math.PI/2;
 for(const side of [-1,1]){
 mesh(new T.CylinderGeometry(.055,.10,1.24,12),iron,side*1.94,.63,0,root);
 mesh(new T.CylinderGeometry(.061,.071,.48,12),mat,side*1.94,1.09,0,root);
 const sp=glow(0,0,0,2.1,0xf1db93,.78);root.add(sp);sp.position.set(side*1.94,1.13,0)
 }
 markers.push({root,mat,glowM})
 }
 const hunter=actor(scene),dummy=actor(scene,true);
 const shade=new T.MeshBasicMaterial({color:0,transparent:true,depthWrite:false,map:glowMap});
 const shadow=mesh(new T.PlaneGeometry(2.9,2.1),shade,0,.084,0);
 shadow.rotation.x=-Math.PI/2;
 const crowd=[];
 for(let i=0;i<5;i++){let e=actor(scene,true);e.root.position.set(-39.7-i*1.33,0,-20.9-i*.42);e.root.rotation.y=.64;e.pose(.4*i,0,0,true);crowd.push(e.root)}
 const image=document.createElement('canvas');image.width=548;image.height=300;
 const target=new T.WebGLRenderTarget(548,300);
 target.texture.colorSpace=T.SRGBColorSpace;
 const buffer=new Uint8Array(548*300*4);
 const still=document.createElement('canvas');still.width=548;still.height=300;
 const scratch=still.getContext('2d'),frame=scratch.createImageData(548,300);
 function photo(renderer,pos,yaw){
 const c=new T.PerspectiveCamera(46,548/300,.05,160);
 dummy.root.position.set(pos.x,0,pos.z);dummy.root.rotation.y=yaw+Math.PI;
 dummy.root.visible=true;
 c.position.set(pos.x+Math.sin(yaw)*4.8,2.29,pos.z+Math.cos(yaw)*4.8);c.lookAt(pos.x,1.3,pos.z);
 const ctx=image.getContext('2d');ctx.filter='grayscale(1) brightness(1.55) contrast(1.14)';
 const was=hunter.root.visible;hunter.root.visible=false;
 // The rear camera must never present a frame to the player's canvas.
 const old=renderer.getRenderTarget();
 try{
  renderer.setRenderTarget(target);
  renderer.render(scene,c);
  renderer.readRenderTargetPixels(target,0,0,548,300,buffer);
 }finally{
  renderer.setRenderTarget(old);
  dummy.root.visible=false;hunter.root.visible=was
 }
 const stride=548*4;
 for(let i=0;i<300;i++)frame.data.set(buffer.subarray(i*stride,(i+1)*stride),(299-i)*stride);
 scratch.putImageData(frame,0,0);
 ctx.drawImage(still,0,0);ctx.filter='none';ctx.font='20px Consolas';ctx.fillStyle='#d5ddc5';ctx.fillText('CAM 03     00:12:48',16,272);
 return image
 }
 return {hunter,photo,crowd,marker:markers[0].root,update(t,menu,s){
 shadow.visible=hunter.root.visible&&!menu;
 shadow.position.x=hunter.root.position.x;shadow.position.z=hunter.root.position.z;
 markers.forEach(({root,mat,glowM},i)=>{
 const goal=s.goals?.[i];root.visible=!!goal&&!menu;
 if(!root.visible)return;
 root.position.set(goal.x,0,goal.z);
 const color=goal.hue||0xecc38b;
 mat.color.setHex(color);glowM.color.setHex(color);
 mat.opacity=.78+.22*Math.sin(t*3);
 });
 }}
}
