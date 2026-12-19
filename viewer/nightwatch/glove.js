import * as T from 'three';
export function gloveMaterial(){
 const m=new T.MeshPhongMaterial({color:0x393c3b,vertexColors:true,shininess:12,specular:0x171c1d});
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 glovePos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nglovePos=position;');
 s.fragmentShader='varying vec3 glovePos;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 gp=glovePos;
 vec3 f=fract(gp*vec3(931.32,953.54,823.212)); f+=dot(f,f.zxy+12.3);
 float fibre=fract((f.x+f.y)*f.z);
 float cloth=sin((gp.y+gp.x)*46.)*sin((gp.z-gp.y)*49.);
 float wear=sin(gp.x*4.7+sin(gp.z*6.9))*cos(gp.y*5.1+sin(gp.z*3.5));
 diffuseColor.rgb*=.68+fibre*.45+cloth*.19+wear*.1;
 diffuseColor.rgb+=vec3(.029,.021,.013)*max(0.,wear+fibre-1.);
 `);
 };
 return m
}
function panelTexture(thumb){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=768;
 const c=canvas.getContext('2d');
 const round=(x,y,w,h,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
 round(0,0,256,768,1,'#353638');
 for(let j=0;j<768;j+=6)for(let i=0;i<256;i+=6)round(i+j%12*.5,j,3,3,1,'#1b1e21');
 const edge=(x,y,w,h,r,col)=>{
 round(x,y,w,h,r,'#101416');
 round(x+4,y+5,w-8,h-10,r,col);
 c.beginPath();c.roundRect(x+9,y+10,w-18,h-20,r-3);c.setLineDash([13,9]);c.lineWidth=4.2;c.strokeStyle='#c1ae8c';c.stroke();c.setLineDash([]);
 };
 edge(10,2,236,210,48,'#494642');
 edge(13,239,230,258,42,'#484944');
 for(let j=0;j<4;j++){
 let y=270+j*48;
 round(38,y,180,42,9,'#161919');round(39,y+3,178,30,8,'#373b39');
 round(46,y+7,161,4,2,'#62645b')
 }
 edge(14,526,228,283,43,'#3c4342');
 for(let j=0;j<6;j++)for(let i=0;i<9;i++)round(43+i*21,50+j*20,6,7,3,'#171c1f')
 if(thumb){
 round(60,593,136,58,8,'#15191a');
 for(let i=0;i<3;i++){
 c.fillStyle=i===0?'#bc7d35':'#787365';c.beginPath();c.moveTo(78+38*i,638);c.lineTo(96+38*i,606);c.lineTo(116+38*i,606);c.lineTo(98+38*i,638);c.fill()
 }}
 for(let i=0;i<48000;i++){
 const x=Math.random()*256,y=Math.random()*768;
 c.fillStyle=i%4===0?'#c4b99c39':'#00040938';c.fillRect(x,y,Math.random()*4+1,Math.random()*2+1)
 }
 for(let i=0;i<140;i++){
 const x=Math.random()*256,y=Math.random()*768;
 const k=Math.random();
 c.strokeStyle=i%4?'#bdb09b30':'#00000055';c.lineWidth=k*2;c.beginPath();c.moveTo(x,y);c.lineTo(x-9*k,y+30*k);c.stroke()
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;return texture
}
export function panels(hand,patches){
 const mats=[0,1].map(t=>{
 const map=panelTexture(t);return new T.MeshPhongMaterial({map,vertexColors:true,specular:0x22201b,shininess:16,bumpMap:map,bumpScale:.035,side:T.DoubleSide})
 });
 patches.forEach((strip,finger)=>{
 const rows=strip.length,cols=strip[0].length,thumb=finger===4;
 const g=new T.BufferGeometry(),a=[],uv=[],idx=[],colors=[];
 const point=(r,j)=>new T.Vector3(...strip[Math.min(rows-1,Math.max(0,r))][Math.min(cols-1,Math.max(0,j))]);
 for(let r=0;r<rows;r++){
 const v=r/(rows-1),middle=point(r,(cols-1)/2);
 for(let c=0;c<cols;c++){
 const u=c/(cols-1),i=r*cols+c;
 const p=point(r,c),across=point(r,c+1).sub(point(r,c-1)),along=point(r+1,c).sub(point(r-1,c));
 const n=across.cross(along).normalize();
 const ramp=Math.min(1,v*25,(1-v)*16,u*12,(1-u)*12);
 const raised=v>.315&&v<.64?Math.max(0,Math.sin((v-.317)*Math.PI*16)):0;
 const offset= .014+.039*ramp+.067*raised*ramp;
 p.addScaledVector(n,offset);
 const round=Math.max(0,.06-v)*4;
 p.lerp(middle,round);
 const k=.55+.45*ramp;
 a.push(...p.toArray());uv.push(u,1-v);colors.push(k,k,k);
 if(r&&c)idx.push(i-cols-1,i-cols,i,i-cols-1,i,i-1);
 }}
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();hand.add(new T.Mesh(g,mats[Number(thumb)]))
 })
}
