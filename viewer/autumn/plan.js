/* Beijing Normal University · walkable campus. All anchors refer to the south entrance. */
(()=>{
const W=1920,H=1992,buildings=[],roads=[],fields=[];
function place(id,name,type,X,Y,w,h){
 const b={id,name,type,x:Math.round(X-w/2),y:Y-h,w,h,X,Y:Y+12}; buildings.push(b); return b
}
function road(x,y,x2,y2,w=24,kind='stone'){roads.push({x,y,x2,y2,w,kind})}
const hor=(y,l,r,w,k)=>road(l,y,r,y,w,k),ver=(x,t,b,w,k)=>road(x,t,x,b,w,k);
hor(134,62,1638,25);hor(296,777,1638,19);hor(456,54,1638,24);hor(695,24,1662,42);
hor(970,784,1898,39);hor(1267,1104,1870,27);hor(1354,42,1392,43);hor(1622,20,1888,42);hor(1817,42,1104,24);hor(1914,42,1870,27);
ver(45,60,1914,23);ver(245,694,1622,26);ver(488,695,1624,29);ver(786,48,1914,31);
ver(1108,48,1968,42);ver(1392,456,1915,39);ver(1660,695,1915,25);ver(1872,970,1918,25);
ver(1640,50,695,26);ver(1450,20,456,26);ver(470,135,695,24);
hor(249,46,785,17);hor(554,50,786,18);hor(822,45,1107,16);hor(952,45,245,16);hor(1093,45,245,16);hor(1224,45,245,16);
hor(1193,786,1108,20);hor(1135,1108,1392,18);hor(1486,244,487,17);hor(1745,1108,1392,18);
ver(165,1622,1817,17);ver(371,1622,1817,17);ver(503,1622,1817,19);
ver(660,1622,1817,14);ver(1272,1354,1622,18);
hor(1555,1392,1660,18);ver(1526,970,1021,21);ver(1526,1555,1916,22);
hor(1725,1392,1660,20);hor(1492,1272,1392,15);
ver(1190,1644,1745,16);ver(891,695,970,17);
function dorm(n,x,y,w=146,h=78){return place('d'+n,'学'+n+'楼','dorm',x,y,w,h)}
for(let n=1;n<=4;n++) dorm(n,144,786+135*(n-1),137,84)
dorm(5,143,1560,135,137);dorm(6,368,1459,153,68);dorm(7,368,1585,153,73);
dorm(8,584,1705,126,61);dorm(9,584,1786,126,60);
[124,273,425,585,747,940].forEach((x,i)=>dorm(10+i,x,1889,i===5?160:123,52))
dorm(16,935,1775,228,119);
place('music','田家炳艺术楼','hall',363,791,159,70);
place('club','学生活动中心','hall',635,793,178,76);
fields.push([276,851,179,397],[526,851,215,397]);
place('gym','邱季端体育馆','gym',634,1573,194,144);
place('court','四合院','court',943,1573,212,159);
place('science','科技楼','lab',945,1156,190,136);
place('yard','一号院','court',990,911,139,159);
place('canteen','学五食堂','canteen',273,1776,142,107);
place('lequn','新乐群食堂','canteen',103,1780,96,88);
place('bath','北师大浴室','bath',438,1783,91,76);
place('shop','学子超市','hall',436,1685,89,50);
place('lib','新图书馆','library',1528,1220,202,172);
place('t7','教七楼','teaching',1251,1234,175,85);
place('t8','教八楼','teaching',1250,1324,162,50);
place('t9','教九楼','nine',1192,1562,102,157);
place('t10','教十楼','teaching',1248,1720,168,70);
place('main','主楼','main',1525,1519,204,187);
place('ying','英东楼','teaching',1246,1874,193,96);
place('t4','教四楼','teaching',1764,1358,153,81);
place('t2','教二楼','teaching',1763,1565,149,88);
place('hotel','京师大厦','main',1764,1850,159,167);
place('foreign','留学生食堂','canteen',1771,1139,139,96);
place('journal','电子楼','lab',1250,1098,173,88);
place('garden','郁金香花圃','garden',1329,1572,83,85);
place('plaza','京师广场','plaza',1527,1809,163,133);
place('south','南门','gate',1107,1957,116,58);
place('east','东门','gate',1834,942,108,48);
place('west','西门','gate',76,667,103,44);
place('north','北门','gate',1434,49,74,42);
place('smallwest','小西门','gate',68,1604,96,41);
place('chem','化学楼','lab',284,653,210,86);
place('geo','生地楼','lab',621,653,194,86);
place('kinder','实验幼儿园','hall',949,633,172,96);
place('hospital','校医院','teaching',1241,562,169,85);
place('staff','教工食堂','canteen',1243,661,164,74);
place('school','实验小学','court',1517,631,158,131);
place('archives','档案馆','hall',266,525,115,61);
place('base','基建楼','teaching',622,528,153,63);
place('bio','生物园','park',293,397,181,115);
place('eco','环境学院','lab',624,405,166,104);
for(let k=0;k<6;k++)place('ls'+(k+1),'励耘'+(k+1)+'楼','dorm',[665,430,189][k%3],k<3?221:105,172,68);
for(let k=0;k<9;k++)place('ly'+(k+1),'丽泽'+(k+1)+'楼','dorm',[1544,1344,1211][k%3],395-145*Math.floor(k/3),k%3===0?138:98,65);
for(let k=0;k<6;k++)place('red'+(k+1),'励耘红'+(k+1)+'楼','hall',k%2===0?1014:867,410-143*Math.floor(k/2),98,60);
for(let i=0;i<4;i++)place('lyu'+(i+1),'乐育'+(i+1)+'楼','dorm',[1762,1530,1250,1250][i],[886,877,909,793][i],i>1?166:140,74);
const byId=Object.fromEntries(buildings.map(b=>[b.id,b]));
const lanes=roads.slice();
for(const b of buildings){
 if(b.type==='gate')continue;
 const target=Math.min(...lanes.filter(r=>r.y===r.y2&&r.x<=b.X&&r.x2>=b.X&&r.y>=b.Y-10).map(r=>r.y))
 if(target-b.Y<124)ver(b.X,b.Y-14,target,18,'path')
 else {
  const vx=lanes.filter(r=>r.x===r.x2&&r.y<=b.Y&&r.y2>=b.Y).sort((a,c)=>Math.abs(a.x-b.X)-Math.abs(c.x-b.X))[0];
  if(vx)hor(b.Y,Math.min(vx.x,b.X),Math.max(vx.x,b.X),17,'path');
 }
}
const grid=6,cols=W/grid,rows=H/grid,cost=new Float32Array(cols*rows).fill(1.6);
function setZone(x,y,w,h,v){for(let i=Math.max(0,Math.ceil(y/grid));i<=Math.min(rows-1,(y+h)/grid);i++)for(let j=Math.max(0,Math.ceil(x/grid));j<=Math.min(cols-1,(x+w)/grid);j++)cost[i*cols+j]=v}
for(let r of roads)setZone(r.x-r.w/2,r.y-r.w/2,r.x2-r.x+r.w,r.y2-r.y+r.w,1)
for(let b of buildings)if(!['gate','plaza','park'].includes(b.type))setZone(b.x-3,b.y+2,b.w+6,b.h+1,0);
setZone(0,0,W,16,0);setZone(0,0,15,H,0);setZone(W-16,0,16,H,0);setZone(0,H-15,W,15,0);
const cell=(x,y)=>Math.round(y/grid)*cols+Math.round(x/grid);
function clear(x,y){return x>10&&y>10&&x<W-10&&y<H-10&&cost[cell(x,y)]>0}
function route(x,y,tx,ty){
 const s=cell(x,y),t=cell(tx,ty);if(!clear(tx,ty)||!clear(x,y))return [];
 if(s===t)return [[tx,ty]];
 const g=new Float32Array(cost.length).fill(Infinity),p=new Int32Array(cost.length),q=[],done=new Uint8Array(cost.length);
 function push(i,f){let pos=q.length;while(pos>0){let par=(pos-1)>>1;if(q[par][1]<=f)break;q[pos]=q[par];pos=par}q[pos]=[i,f]}
 function pop(){let top=q[0][0],v=q.pop(),pos=0;if(!q.length)return top;
 while(2*pos+1<q.length){let n=pos*2+1;if(n+1<q.length&&q[n+1][1]<q[n][1])n++;if(q[n][1]>=v[1])break;q[pos]=q[n];pos=n}q[pos]=v;return top}
 push(s,0);g[s]=0;
 while(q.length){
  let i=pop();if(done[i])continue;done[i]=1;
  if(i===t){let a=[[tx,ty]],d=0;while(i!==s){let j=p[i];if(i-j!==d){a.push([i%cols*grid,Math.floor(i/cols)*grid]);d=i-j}i=j}a.push([s%cols*grid,Math.floor(s/cols)*grid]);return a.reverse()}
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
   let n=i+u+v*cols;if(done[n]||!cost[n]||!cost[i+u]||!cost[i+v*cols])continue;
   let z=g[i]+cost[n]*(u*v?1.4142:1);
   if(z>=g[n])continue;g[n]=z;p[n]=i;
   let dx=Math.abs(n%cols-t%cols),dy=Math.abs(Math.floor(n/cols)-Math.floor(t/cols));
   push(n,z+Math.max(dx,dy)+.4142*Math.min(dx,dy))
  }
 }return []
}
function avoidTree(x,y){
 if(buildings.every(b=>Math.hypot(b.X-x,b.Y-y)>24)){
 for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){let z=cell(x+6*k,y+6*j);if(cost[z]>1)cost[z]=3.5}
 }
}
const names=[['辅仁路',510,695],['晨曦路',521,1354],['立身路',709,1622],['京师路',1108,1105],['木铎路',1392,1430],['乐育路',1497,970],['励耘路',344,134]];
window.Campus={W,H,buildings,byId,roads,fields,names,clear,route,avoidTree}
})();
