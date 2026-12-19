// Each simulated university invests in one strength each spring.
// A seed makes outcomes stable after a reload. Migrations retain earlier years exactly.
const paths=['牵头联合实验室','开设交叉学院','扩建国际校区','引进青年学者','推进产学合作','更新课程体系']
function roll(seed,i,y){
 let n=seed^Math.imul(i+31,0x9e3779b1)^Math.imul(y+103,0x165667b1)
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b)
 return ((n^(n>>>16))>>>0)/4294967296
}
const round=n=>Math.round(n*100)/100
const old=(points,i,y)=>round(points+y*(1.23+(i%4)*.04-i*.009)+(y?Math.sin(y*1.5+i*23)*.53:0))
export function college(name,base,i,year,seed,from){
 const legacy=Math.min(year,Math.floor(from/2))
 let points=old(base,i,legacy),news=legacy?'延续原有计划':'新学年启程',change=legacy?round(points-old(base,i,legacy-1)):0
 for(let y=legacy+1;y<=year;y++){
   const v=roll(seed,i,y)
   const plan=(i+y+Math.floor(v*paths.length))%paths.length
   news=v<.10?'项目延期':v>.92?'取得科研突破':paths[plan]
   const gain=v<.10?-.55:v>.92?3.55:.94+v*1.94+(i%3===plan%3?.33:0)
   const next=round(Math.min(97.25,points+gain*(points>93?.58:1)))
   change=round(next-points);points=next
 }
 return {name,points,news,change}
}
