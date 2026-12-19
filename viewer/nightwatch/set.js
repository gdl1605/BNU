import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {actor} from './actor.js';
export function setDress(scene,rand,mesh,tex,glow,glowMap,ground,obstacles){
 const iron=new T.MeshPhongMaterial({color:0x253230,specular:0x41433e}),rust=new T.MeshPhongMaterial({color:0x4a3932});
 const geo=new T.BoxGeometry(),boxes=[];
 const box=(x,y,z,w,h,d)=>boxes.push(geo.clone().scale(w,h,d).translate(x,y,z));
 // Low stone planters with slatted benches and cast-iron legs.
 const seats=[[-47,4],[-46,-26],[-16,-4],[-17,-21],[-16,-32]];
 for(const [x,z] of seats){
 for(let i=0;i<4;i++)box(x+i*.128,.5,z,.114,.08,2.6);
 for(let i=0;i<3;i++)box(x,.68+i*.14,z,.08,.117,2.6);
 for(const s of [-1,1]){box(x,.50,z+s,.08,1,.09);box(x+.36,.26,z+s,.09,.52,.09);box(x+.23,.45,z+s,.57,.086,.12)}
 obstacles.push([x+.19,z,.72,1.65]);
 }
 for(const x of [-53,47]){
 for(let i=0;i<56;i++)box(x,.48,11-i*1.7,.066,.94,.066);
 box(x,.9,-36,.06,.07,95);box(x,.24,-36,.05,.056,95)
 }
 mesh(mergeGeometries(boxes),iron);boxes.forEach(b=>b.dispose());
 const litter=[];
 for(let i=0;i<780;i++){
 const x=-52+rand()*69,z=-54+rand()*67;
 const s=.049+rand()*.14;
 const g=new T.CircleGeometry(s,6).scale(1,.4,1).rotateX(-Math.PI/2+rand()*.15).rotateY(rand()*6).translate(x,.056,z);
 litter.push(g)
 }
 mesh(mergeGeometries(litter),rust);litter.forEach(o=>o.dispose());
 const pools=tex(512,(c,w)=>{
 c.fillStyle='#383838';c.fillRect(0,0,w,w);
 for(let i=0;i<180;i++){
 const x=rand()*w,y=rand()*w,r=rand()*92+6;
 const grd=c.createRadialGradient(x,y,0,x,y,r);grd.addColorStop(0,'#dcdcdc');grd.addColorStop(1,'#55555500');
 c.fillStyle=grd;c.fillRect(x-r,y-r,r*2,r*2)
 }
 });
 pools.wrapS=pools.wrapT=T.RepeatWrapping;pools.repeat.set(17,23);
 ground.material.specularMap=pools;ground.material.specular.setHex(0x727568);
 ground.material.bumpMap=ground.material.map;ground.material.bumpScale=.057;
 ground.material.color.setHex(0x859491);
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
 function photo(renderer,pos,yaw){
 const c=new T.PerspectiveCamera(46,548/300,.05,160);
 dummy.root.position.set(pos.x,0,pos.z);dummy.root.rotation.y=yaw+Math.PI;
 dummy.root.visible=true;
 c.position.set(pos.x+Math.sin(yaw)*4.8,2.29,pos.z+Math.cos(yaw)*4.8);c.lookAt(pos.x,1.3,pos.z);
 const ctx=image.getContext('2d');ctx.filter='grayscale(1) brightness(1.55) contrast(1.14)';
 const was=hunter.root.visible;hunter.root.visible=false;
 renderer.render(scene,c);
 ctx.drawImage(renderer.domElement,0,0,548,300);ctx.filter='none';ctx.font='20px Consolas';ctx.fillStyle='#d5ddc5';ctx.fillText('CAM 03     00:12:48',16,272);
 dummy.root.visible=false;hunter.root.visible=was;return image
 }
 return {hunter,photo,crowd,update(t,menu,s){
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
