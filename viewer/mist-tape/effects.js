// Screen-space sound waves travel between the actual positions of both actors.
const colors=['#ffbf40','#42fbe3','#f496ff','#fff8d9','#65d4ff','#ffdf24','#ff3727']
const paths=[
 'M5 40l9-14L39 3l6 6-23 25-12 7z M14 26l8 8M6 40l-2 5 6-4M21 42h23',
 'M3 24h7l5-14 6 31 6-35 6 26 5-15 3 7h4',
 'M24 15v18m-6-14v10m12-10v10 M12 13Q3 24 12 35M36 13q9 11 0 22 M7 7q-15 17 0 34M41 7q15 17 0 34',
 'M11 29L37 5l7-1-2 9-23 23M6 24l18 18M11 34l-7 8 3 3 9-8M16 31l20-19',
 'M24 3Q14 10 5 10L8 30Q10 37 24 45Q38 37 40 30L43 10Q34 10 24 3ZM24 11v24M14 19h20',
 'M6 24a18 18 0 1 1 36 0M6 23h7v16H6zM35 23h7v16h-7zM18 22v10m6-16v22m6-16v10'
]
export const glyph=i=>`<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linejoin="round"><path d="${paths[i]}"/></svg>`
export function waves(root,reduce){
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d')
 const rnd=()=>Math.random(), drops=Array.from({length:100},()=>[rnd(),rnd(),.4+rnd()])
 let w,h,scale,burst=null,prev=-100
 function ring(x,y,r,alpha,col,weight=2){
  ctx.globalAlpha=alpha;ctx.strokeStyle=col;ctx.lineWidth=weight*scale
  ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,Math.PI*2);ctx.stroke()
 }
 function line(x1,y1,x2,y2,color,size){
  ctx.lineWidth=size*scale;ctx.strokeStyle=color;ctx.beginPath()
  ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()
 }
 function draw(now){
  if(!root.isConnected)return
  if(!reduce)requestAnimationFrame(draw)
  if(!burst&&now-prev<33)return
  prev=now
  if(w!==innerWidth||h!==innerHeight){
   w=innerWidth;h=innerHeight;scale=Math.min(w/950,h/570)
   canvas.width=w;canvas.height=h
  }
  ctx.clearRect(0,0,w,h)
  for(const [x0,y0,v] of drops){
   const t=now*.00047*v,y=((y0+t)%1.1)*h,x=((x0+10-t*.17)%1+1)%1*w
   ctx.globalAlpha=.09*v;line(x,y,x-5*v,y+19*v,'#ffdac9',1)
  }
  for(const [x,y,k] of drops.slice(0,28)){
   const a=now*.00017*k
   ctx.globalAlpha=.42+Math.sin(a*12)*.35
   const X=w*((x+a*.3)%1),Y=h*(.8-((y+a)%1)*.72)
   line(X,Y,X+7*k*scale,Y-5*k*scale,'#ffd340',2)
  }
  if(!burst)return
  const {start,id,from,to,shards}=burst, t=(now-start)/600
  if(t>=1){burst=null;return}
  const [x,y]=from,[X,Y]=to,col=colors[id],u=Math.min(t/.46,1)
  if(t<.6){
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(Y-y,X-x))
   const d=Math.hypot(X-x,Y-y)
   ctx.globalAlpha=Math.min(1,(.6-t)*7)
   for(let k=-1;k<=1;k++){
    ctx.beginPath()
    for(let j=0;j<=100;j++){
     const f=u*j/100
     const z=id===1?Math.sin(f*47-t*42):id===2?Math.sin(f*20+t*30):Math.sin(f*8-t*25)*.48
     ctx.lineTo(f*d,(k*28+z*12)*Math.sin(f*Math.PI)*scale)
    }
    ctx.strokeStyle=k?col:'#fff';ctx.lineWidth=(k?3:6)*scale;ctx.stroke()
   }
   ctx.restore()
  }
  if(t>=.4){
   const k=(t-.4)/.6
   for(const r of [35,75,110])ring(X,Y,(15+k*r)*scale,1-k,col,4-3*k)
   ctx.globalAlpha=1-k
   for(const [a,b,l] of shards){
    const dx=Math.cos(a)*b*scale,dy=Math.sin(a)*b*scale
    line(X+dx*k,Y+dy*k,X+dx*(k+l),Y+dy*(k+l),l>.2?col:'#fff9d5',4*l*5)
   }
  }
 }
 requestAnimationFrame(draw)
 return id=>{
  if(reduce)return
  function point(q,u,v){
   const r=root.querySelector(q).getBoundingClientRect()
   return [r.left+r.width*u,r.top+r.height*v]
  }
  const hero=point('.playerSprite',.85,.23),enemy=point('.mob',.5,.48)
  const incoming=id===6||id===4
  burst={start:performance.now(),id,from:incoming?enemy:hero,to:incoming?point('.playerSprite',.56,.32):enemy,
    shards:Array.from({length:44},()=>[rnd()*6.28,50+rnd()*160,.07+rnd()*.28])}
 }
}
