// Snow games use the same ground plane and depth ordering as the campus.
(() => {
'use strict';
const tau=2*Math.PI, clamp=n=>Math.max(0,Math.min(1,n));
const ink='#423947',red='#bb4c3b',blue='#397a9d',gold='#eea12c';
function path(c,pts,stroke,w,dash=[],fill=''){
 c.save();c.lineJoin=c.lineCap='round';c.lineWidth=w;c.strokeStyle=stroke;c.setLineDash(dash);
 c.beginPath();pts.forEach((a,k)=>k?c.lineTo(a.x,a.y):c.moveTo(a.x,a.y));
 if(fill){c.fillStyle=fill;c.fill()}c.stroke();c.restore()
}
function ring(c,x,y,r,col,fill,portion=1,weight=4){
 c.beginPath();c.ellipse(x,y,r,r*.6,0,-Math.PI/2,tau*portion-Math.PI/2);
 if(fill){c.fillStyle=fill;c.fill()}
 c.strokeStyle=col;c.lineWidth=weight;c.stroke()
}
function arrow(c,x,y,col){
 c.save();c.translate(x,y);c.beginPath();c.moveTo(-13,-5);c.lineTo(0,4);c.lineTo(13,-5);
 c.lineCap=c.lineJoin='round';c.strokeStyle='white';c.lineWidth=11;c.stroke();c.lineWidth=6;c.strokeStyle=col;c.stroke();c.restore()
}
function draw(c,g,i,t,things,{signal,star,progress,portrait,motion}){
 const {p,extra:e,items:all,end}=g,a=Fair.next(g),pulse=motion?Math.sin(t*3.2):0;
 const put=(y,draw)=>things.push([y,draw]);
 c.save();c.lineCap=c.lineJoin='round';
 if(i===9){
  const b=e.ball;
  for(let j=0;j<3;j++){
   const y=345+j*171.5;
   c.beginPath();c.roundRect(119,y-77,1192,150,62);
   c.fillStyle=j%2?'#d1e2eeae':'#c5daee95';c.fill();
   path(c,[{x:260,y},{x:1195,y}],'#f9fbff',3,[15,18]);
   path(c,[{x:340,y:y-11},{x:361,y},{x:340,y:y+11}],'#91aec6',6)
  }
  path(c,[{x:284,y:281},{x:284,y:758}],'#ad6661',4);
  if(!b&&!g.complete){
   const aim=all.some(z=>!z.done&&Math.abs(p.y-z.y)<51);
   path(c,[{x:p.x+50,y:p.y},{x:1210,y:p.y}],aim?'#cc6c43':'#697a95',5,[9,13]);
   Ch4.ball(c,p.x+59,p.y+2,54,0)
  }
  for(const z of all){
   const age=z.done?clamp((g.time-z.when+g.complete)*3.35):0;
   put(z.y,()=>{c.save();c.translate(z.x+age*78,z.y+age*(z.side||1)*24-31*Math.sin(age*Math.PI));
    c.rotate(age*(z.side||1)*.21);Ch4.pin(c,0,0,35,z.done);c.restore()})
  }
  if(portrait&&!b)for(let j=0;j<9;j++){
   const z=all[j];Ch4.pin(c,413+j%3*38,z.y,18,z.done)
  }
  if(b)put(b.y+2,()=>Ch4.ball(c,b.x,b.y+5,b.r*2,b.spin));
  if(!portrait)Cast.snow(c,1348,552,91,{dir:-1,t,style:1,wave:!!b,happy:g.complete>0})
 }
 if(i===10){
  const active=all.filter(z=>z.done),hull=all.slice(1);
  const shade=g.ready?'#efac39d9':'#eeb24a21';
  path(c,hull,'#d1ab74',4,[5,12],shade);
  const base=hull[0];
  for(const j of [4,6,8,10,12,14,16,18,20]){
   const z=all[j],mid={x:.46*base.x+.54*z.x,y:.37*base.y+.63*z.y-20};
   path(c,[base,mid,z],g.ready?'#df8e28':'#e3bd8033',g.ready?3:2)
  }
  path(c,active,'#efa935',19);path(c,active,'#ffce62',10);
  all.forEach((z,k)=>{
    if(!z.done){ring(c,z.x,z.y,12,'#caa678','#fff6e6',1,2)}
    else Props.leaf(c,z.x,z.y,26,k*.4)
  });
  if(a){ring(c,a.x,a.y,32+4*pulse,'#df8927','#ffc3484a',1,3);Props.leaf(c,a.x,a.y,41,-.15);signal(a.x,a.y-45)}
  Ch4.stamp(c,end.x,end.y,72);
  if(g.ready)signal(end.x,end.y-116);
 }
 if(i===11){
  path(c,[{x:0,y:520},{x:1440,y:520}],'#ffffffb5',3,[11,14]);
  for(const z of all){
   const f=1040-z.y;
   c.save();c.globalAlpha=z===a?1:z.done?.46:.25;
   for(const [y,color] of [[z.y,red],[f,blue]]){
    const col=z.done?'#39a28b':color;
    ring(c,z.x,y,63,'#ffffffe0',col+'39',1,9);ring(c,z.x,y,63,col,null,1,4);
    ring(c,z.x,y,22,col,col+'77',1,2)
   }c.restore()
  }
  const m=1040-p.y;
  path(c,[{x:p.x,y:p.y},{x:p.x,y:m}],'#467e9a7d',2.6,[6,7]);
  put(m,()=>{c.save();c.globalAlpha=.87;Cast.snow(c,p.x,m,98,{t,dir:g.dir,walk:g.walk,phase:g.step,style:2,freeze:+g.still,happy:!!g.complete});c.restore()});
  if(a){arrow(c,a.x,a.y-62+pulse*4,red);arrow(c,a.x,1040-a.y-62+pulse*4,blue);progress(a,a.x,a.y-117)}
  Ch4.mirror(c,end.x,end.y,92,t);if(g.ready)signal(end.x,end.y-185)
 }
 if(i===12){
  const hit=all.filter(z=>z.done);
  path(c,hit,'#fff8c8',3);path(c,all,'#fffcf773',2,[5,11]);
  all.forEach(z=>{
    if(z.done)Ch5.star(c,z.x,z.y+18,35,t);else ring(c,z.x,z.y,13,'#ffe5a3','#fff5c257',1,2)
  });
  if(a){
    const k=e.fall||0;
    ring(c,a.x,a.y,91,'#ffedbb','#fce4a244');
    ring(c,a.x,a.y,91,'#ee912c',null,k,7);
    ring(c,a.x,a.y,91-74*k,'#fffadb',null,1,2.5);
    const xx=a.x+(1-k)*103,yy=a.y-(1-k)*242-42;
    path(c,[{x:xx,y:yy},{x:a.x,y:a.y}],'#fff8cbbb',2,[5,8]);
    put(a.y+140,()=>Ch5.star(c,xx,yy,52+4*pulse,t));
    const after=all[hit.length+1];
    if(after){star(after.x,after.y,1.3,'#fffbe0')}
  }
  Ch5.telescope(c,end.x,end.y,96);if(g.ready)signal(end.x,end.y-149)
 }
 if(i===13){
  const f=e.echo;
  if(e.history.length){
   path(c,e.history,'#4789ad70',4,[3,11]);
   if(Math.hypot(f.x-p.x,f.y-p.y)>12)put(f.y,()=>{
    c.save();c.globalAlpha=.69;Cast.snow(c,f.x,f.y,96,{t:t-3,dir:f.dir,style:2,walk:f.walk,phase:f.step});
    Ch5.envelope(c,f.x+(f.dir||1)*32,f.y-25,39,t);c.restore()
   })
  }
  all.forEach((z,j)=>{
   c.save();c.globalAlpha=z===a?1:z.done?.67:.25;
   path(c,[z,{x:z.bx,y:z.by}],z.stamped?gold:blue,3.5,[6,11]);
   ring(c,z.x,z.y,67,z.done?'#609b75':blue,'#c5e5f1ad',1,5);
   ring(c,z.x,z.y,55,'#fffffc',null,1,2);
   Props.leaf(c,z.x,z.y,44,.24);
   if(z===a&&z.held)ring(c,z.x,z.y,67,'#f8b64a',null,z.held,8);
   if(z===a&&z.stamped)ring(c,z.bx,z.by,68,red,'#ffb79055');
   c.restore();
   put(z.by,()=>{c.save();c.globalAlpha=z===a||z.done?.94:.39;
    Ch5.mailbox(c,z.bx,z.by,71);if(z.done)Ch5.envelope(c,z.bx+4,z.by-70,36,t);
    c.restore()})
  });
  if(a){
   if(a.stamped){signal(a.bx,a.by-149);const u=1-clamp((g.time-a.at)/3);
    ring(c,a.x,a.y,78,'#fff9d6',null,u,7)}
   else arrow(c,a.x,a.y-55+pulse*4,blue)
  }
  if(g.ready){Ch5.envelope(c,end.x,end.y,83,t);signal(end.x,end.y-89)}
 }
 if(i===14){
  const n=all.filter(z=>z.done).length;
  ring(c,end.x,end.y,99,'#fffcde','#fff7a455',1,4);
  put(565,()=>{
   c.save();if(p.y<565&&p.y>215&&Math.abs(p.x-720)<193)c.globalAlpha=.37;
   Ch5.tree(c,720,565,407,g.complete?clamp(e.bloom+g.complete*.79):e.bloom,t);c.restore()
  });
  for(const [j,z] of all.entries()){
   if(!z.awake)signal(z.x,z.y-116);
   if(z.awake&&!z.done)path(c,[p,z],'#c3924777',3,[3,12]);
   put(z.y,()=>{
    const h=[91,103,79][j],still=!z.awake||(!g.complete&&z.frozen);
    Cast.snow(c,z.x,z.y,h,{t:still?j:t+j,style:[1,2,0][j],walk:z.walk,phase:t*12+j,dir:z.dir||-1,freeze:+still,carry:z.awake,happy:z.done});
    if(z.waiting){
     c.save();c.translate(z.x+31,z.y-h-6);
     c.fillStyle='#fff9e8';c.beginPath();c.arc(0,0,13,0,tau);c.fill();
     c.strokeStyle='#8f5b35';c.lineWidth=2;c.stroke();
     c.fillStyle='#905733';c.fillRect(-5,-6,3.5,12);c.fillRect(1.5,-6,3.5,12);c.restore()
    }else if(z.awake&&!z.done)star(z.x+33,z.y-94,.87,'#f5aa29')
   })
  }
  if(all.every(z=>z.awake)&&n<3){signal(end.x,end.y-38)}
 }
 c.restore()
}
function finale(c,g,motion){
 if(!motion)return;
 for(let j=0;j<40;j++){
  const u=clamp((g.complete-j*.026)/1.9);
  if(u<=0||u>=1)continue;
  c.save();c.globalAlpha=Math.min(1,(1-u)*4);Props.leaf(c,720+Math.cos(j*2.4)*u*634,270+u*u*482-74*Math.sin(u*Math.PI)+j%6*24,19+(j%6)*3,u*5+j);c.restore()
 }
}
function photo(c,i){
 if(i===14)Ch5.tree(c,258,173,161,1,0);
 if(i===9){for(let k=0;k<3;k++)Ch4.pin(c,51+34*k,192-(k%2)*21,28);Ch4.ball(c,374,210,67,.5)}
 if(i===10){Props.leaf(c,115,130,134,-.3);Ch4.stamp(c,406,208,70)}
 if(i===11)Ch4.mirror(c,400,198,91,1);
 if(i===12){Ch5.telescope(c,392,168,94);Ch5.star(c,121,116,61,1)}
 if(i===13){Ch5.mailbox(c,86,191,84);Ch5.envelope(c,369,140,64,0)}
 if(i===14)Cast.snow(c,106,213,97,{t:1.2,style:2,dir:1,happy:true});
 Cast.snow(c,212,222,151,{t:1,dir:1,happy:true,wave:i!==9,carry:i===10});
 Cast.snow(c,300,222,115,{t:1.3,dir:-1,happy:true,wave:true,style:i===11?2:1});
 if(i===14){Ch2.cat(c,404,217,52,{dir:-1,t:1});Props.leaf(c,364,103,30,.15)}
}
window.FairArt={draw,finale,photo};
})();
