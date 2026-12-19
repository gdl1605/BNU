import {data,clear,safe,restrictLanding} from './campus.js'
const W=1024,H=1152,N=W*H,cost=new Uint8Array(N),score=new Float32Array(N),prev=new Int32Array(N)
const id=(x,y)=>(Math.round(y)+300)*W+Math.round(x)+512,xy=i=>[i%W-512,(i/W|0)-300]
export function prepare(){
 for(const [,w,pts] of data.roads)for(let j=1;j<pts.length;j++){
  const [x,y]=pts[j-1],dx=pts[j][0]-x,dy=pts[j][1]-y,d=Math.hypot(dx,dy)
  for(let k=0;k<=d;k+=.5)for(let l=-w*.39;l<w*.39;l+=.6)cost[id(x+(dx*k+dy*l)/d,y+(dy*k-dx*l)/d)]=1
 }
 for(let y=-289;y<839;y++)for(let x=-487;x<426;x++){
  const i=id(x,y)
  cost[i]=clear(x,y,.5)?cost[i]||2:0
 }
 const seen=new Uint8Array(N),queue=new Int32Array(N)
 let a=0,b=1;queue[0]=id(207,43);seen[queue[0]]=1
 while(a<b){
  const k=queue[a++]
  for(const i of [k-1,k+1,k+W,k-W])if(!seen[i]&&cost[i]){seen[i]=1;queue[b++]=i}
 }
 restrictLanding((x,y)=>!!seen[id(x,y)])
}
function near(x,y){
 for(let r=0;r<26;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
  const k=id(x+i,y+j)
  if(cost[k])return k
 }
 return -1
}
export function route(x,y,X,Y){
 let a=near(x,y),b=near(X,Y)
 if(a<0||b<0)return []
 const heap=[]
 function push(i,s){
  let k=heap.length
  while(k>0){let p=(k-1)>>1;if(heap[p][1]<=s)break;heap[k]=heap[p];k=p}
  heap[k]=[i,s]
 }
 function pop(){
  const first=heap[0],v=heap.pop()
  if(heap.length){
   let k=0
   while(k*2+1<heap.length){
    let n=k*2+1;if(heap[n+1]&&heap[n+1][1]<heap[n][1])n++
    if(heap[n][1]>=v[1])break
    heap[k]=heap[n];k=n
   }
   heap[k]=v
  }
  return first[0]
 }
 score.fill(Infinity);score[a]=0;push(a,0)
 let visits=0
 while(heap.length&&visits++<160000){
  const i=pop()
  if(i===b){
   let path=[],last=0
   for(let n=b;n!==a;n=prev[n]){
    if(n-prev[n]!==last)path.push(xy(n))
    last=n-prev[n]
   }
   return [[x,y],...path.reverse(),[X,Y]]
  }
  const g=score[i];if(g<0)continue;score[i]=-1
  for(const d of [-1,1,W,-W,W+1,W-1,1-W,-W-1]){
   let n=i+d;if(!cost[n]||score[n]<0)continue
   let diag=d!==1&&d!==-1&&Math.abs(d)!==W
   if(diag&&(!cost[i+Math.sign(d)*W]||!cost[n-Math.sign(d)*W]))continue
   const val=g+(diag?1.414:1)*(cost[n]===1?1:1.47)
   if(val>=score[n])continue
   score[n]=val;prev[n]=i
   const u=Math.abs(n%W-b%W),v=Math.abs((n/W|0)-(b/W|0))
   push(n,val+1.22*(Math.max(u,v)+.414*Math.min(u,v)))
  }
 }
 return []
}
