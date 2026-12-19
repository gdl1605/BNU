const tau=2*Math.PI;
function soapFilm(){
  const c=document.createElement('canvas');c.width=c.height=240;
  const p=c.getContext('2d');
  p.translate(120,120);
  const rim=p.createRadialGradient(-3,-5,12,0,0,100);
  for(const [t,v] of [[0,'#74ccea04'],[.55,'#91daec13'],[.79,'#ccfff959'],[.95,'#f7fcffb6'],[1,'#b1eafa9a']])rim.addColorStop(t,v);
  p.shadowBlur=12;p.shadowColor='#4eaeb977';p.shadowOffsetY=5;
  p.fillStyle=rim;p.beginPath();p.arc(0,0,100,0,tau);p.fill();p.shadowColor='transparent';
  p.lineCap='round';
  function arc(a,b,w,c,r){
    p.beginPath();p.arc(0,0,r,a,b);p.lineWidth=w;p.strokeStyle=c;p.stroke();
  }
  arc(0,tau,3,'#ffffffd0',99);arc(.09,1.06,10,'#e4c8ff61',90);arc(1.52,2.01,9,'#a2eafb90',92);
  arc(3.16,4.73,6,'#fffcddad',92);arc(.64,1.65,6,'#ffffffc0',87);arc(3.76,4.25,14,'#fff',77);
  arc(4.51,4.61,8,'#fff',79);
  p.fillStyle='#fff';p.beginPath();p.ellipse(-67,-23,5,9,.32,0,tau);p.fill();
  return c;
}
function glimmer(ctx,x,y,r,c) {
  ctx.fillStyle=c;ctx.beginPath();
  ctx.moveTo(x,y-r*1.24);
  ctx.quadraticCurveTo(x+.11*r,y-.09*r,x+r*.84,y);
  ctx.quadraticCurveTo(x+.11*r,y+.1*r,x,y+r*1.24);
  ctx.quadraticCurveTo(x-.11*r,y+.1*r,x-r*.84,y);
  ctx.quadraticCurveTo(x-.11*r,y-.09*r,x,y-r*1.24);ctx.fill();
}
const rand=Math.random;
export function createEffects(canvas){
  const film=soapFilm(),ctx=canvas.getContext('2d');
  const bubbles=[[.082,.61,.032],[.13,.555,.012],[.284,.675,.018],[.255,.442,.013],
    [.332,.26,.034],[.368,.188,.012],[.67,.33,.015],[.749,.561,.038],
    [.798,.612,.013],[.896,.22,.023],[.95,.47,.014],[.071,.805,.014],
    [.956,.688,.03],[.19,.875,.021],[.614,.669,.012]];
  const sparks=[[.307,.346,.012],[.176,.665,.008],[.7,.226,.009],[.928,.564,.01],[.67,.617,.008],[.241,.74,.012]];
  let width,height,u,pool=[],visible=[];
  function resize(w,h){
    width=w;height=h;u=Math.min(w*1.27,h);
    const dpr=Math.min(2,devicePixelRatio);canvas.width=w*dpr;canvas.height=h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function particle(x,y,vx,vy,r,life,g,tone,kind){
    pool.push({x,y,vx,vy,r,life,total:life,g,tone,kind});
  }
  function splash(x,y,dirty,dt,z){
    const k=u/750*z;
    for(let i=0;i<Math.min(24,dt*128);i++){
      const a=rand()*tau,s=(58+rand()*242)*k;
      const mud=dirty&&rand()<.25;
      particle(x+(rand()-.5)*k*37,y+(rand()-.5)*k*37,Math.cos(a)*s,(Math.sin(a)*s-110*k),
        (rand()*4+1.4)*k,.2+rand()*.46,k*(mud?1680:998),mud?'#864526':(rand()>.46?'#a6f3ff':'#fff'),mud?1:0);
    }
    if(rand()<dt*18)particle(x,y,(rand()-.5)*196*k,-(rand()*135+120)*k,(7+rand()*9)*k,.91,42*k,'',2);
  }
  function lather(x,y,tool,dt,z){
    const s=u/760*z, wide=tool==='gel'?1.36:1;
    for(let i=0;i<Math.min(5,dt*33);i++){
      const a=rand()*tau;
      particle(x+Math.cos(a)*28*s*wide,y+Math.sin(a)*29*s,Math.cos(a)*123*s*wide,(-74-rand()*103)*s,
        (rand()*14+6)*s,.55+rand()*.61,32*s,'',2);
    }
    if(rand()<dt*10)particle(x,y,(rand()-.5)*177*s,-144*s,7*s,.6,21*s,tool==='gel'?'#ffb235':'#ffa6bd',3);
  }
  function pop(x,y){
    for(const bubble of visible){
      if(Math.hypot(bubble.cx-x,bubble.cy-y)>bubble.r+4)continue;
      bubble.cool=4;
      for(let j=0;j<10;j++){
        const a=j*tau/10;
        particle(bubble.cx,bubble.cy,Math.cos(a)*155,Math.sin(a)*155,3,.34,170,'#fff',0);
      }
      return true;
    }return false;
  }
  function win(){
    for(let i=0;i<114;i++){
      const s=i%2?1:-1;
      const k=height/820;
      particle(width*(.5+s*.24),height*.76,(-s*150+(rand()-.5)*640)*k,(-580-rand()*680)*k,(3+rand()*10)*k,1.8+rand()*1.24,1180*k,['#fff','#ffec79','#19c9c7','#ffa583'][i%4],i%5===0?2:3);
    }
  }
  function draw(t,dt,hint) {
    ctx.clearRect(0,0,width,height);
    visible=[];
    const tall=width/height<.86;
    for (let i=0;i<bubbles.length;i++) {
      const b=bubbles[i];
      if(b.cool>0){b.cool-=dt;continue;}
      if(tall&&((b[0]>.25&&b[0]<.75)||i===12))continue;
      const cx=width*b[0]+Math.sin(t*.61+i*6.81)*u*.012,cy=height*b[1]+Math.cos(t*.48+i*5.8)*height*.024;
      const r=u*b[2]*(tall?1.32:1);
      Object.assign(b,{cx,cy,r});visible.push(b);
      ctx.drawImage(film,cx-r,cy-r,r*2,r*2);
    }
    for(const [x,y,r] of sparks){
      if(tall&&x>.28&&x<.76)continue;
      glimmer(ctx,x*width,y*height,u*r*(1+Math.sin(t*2.2+117*x)*.34),'#ffffffed');
    }
    for(let i=pool.length-1;i>=0;i--){
      const p=pool[i];p.life-=dt;
      if(p.life<=0){pool.splice(i,1);continue;}
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*p.g;
      const f=Math.min(1,p.life/(p.total*.48)),r=p.r*(.5+.5*f);
      ctx.globalAlpha=f;
      if(p.kind===2)ctx.drawImage(film,p.x-r,p.y-r,2*r,2*r);
      else if(p.kind===3)glimmer(ctx,p.x,p.y,r,p.tone);
      else{
        ctx.fillStyle=p.tone;ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*1.46,-Math.atan2(p.vx,p.vy),0,tau);ctx.fill();
        if(!p.kind){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x,p.y-r*.4,r*.5,0,tau);ctx.fill();}
      }
    }
    ctx.globalAlpha=1;
    if(hint) {
      const x=(hint.x+1)*width*.5,y=(1-hint.y)*height*.5;
      ctx.strokeStyle='white';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,21+Math.sin(t*6)*5,0,tau);ctx.stroke();
      ctx.lineWidth=2;ctx.strokeStyle='#168575';ctx.stroke();
    }
  }
  function reset(){pool=[];}
  return {resize,draw,win,pop,splash,lather,reset};
}
