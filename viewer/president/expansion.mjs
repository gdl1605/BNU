import {schoolName} from './university.mjs'
import * as T from 'three'

// Costs are in 万元. A plot's facility starts operating in its first semester.
export const buildings=[
 {name:'附属医院',short:'附属医院',cost:9200,income:1840,upkeep:930,stats:{2:3,4:3,5:3},color:'#bc5438'},
 {name:'体育馆',short:'体育馆',cost:5200,income:650,upkeep:390,stats:{5:5,6:3},color:'#287464'},
 {name:'人工智能研究院',short:'研究院',cost:10300,income:1100,upkeep:790,stats:{0:6,2:2,3:3},color:'#295d96'},
 {name:'实验中心',short:'实验中心',cost:6800,income:750,upkeep:540,stats:{0:3,1:4,4:2},color:'#8d503f'}
]
const zones=[
 {name:'书院路',effect:'科研 +1',stats:{0:1},income:0},
 {name:'学府街',effect:'每学期收入 +220 万',stats:{},income:220},
 {name:'湖畔路',effect:'环境 +1',stats:{6:1},income:0}
]
const statNames=['科研','教学','师资','国际影响','就业','满意度','环境']
const cells=Array.from({length:9},(_,i)=>({x:(i%3-1)*62,z:(Math.floor(i/3)-1)*57,code:'ABC'[Math.floor(i/3)]+(i%3+1),zone:zones[Math.floor(i/3)]}))
const fmt=n=>n.toLocaleString('zh-CN')+' 万'
const site=(s,id)=>(s.land||[]).find(p=>p.cell===id)
const same=(a,b)=>a&&b&&a.cell===b.cell&&a.type===b.type
const valid=p=>Number.isInteger(p?.cell)&&!!cells[p.cell]&&Number.isInteger(p.type)&&!!buildings[p.type]
export const plotName=p=>valid(p)?cells[p.cell].code+' · '+buildings[p.type].name:''
export const plotCost=s=>valid(s.plot)?buildings[s.plot.type].cost:0
function benefits(p){
 const b=buildings[p.type],zone=cells[p.cell].zone,stats={...b.stats}
 for(const [key,n] of Object.entries(zone.stats))stats[key]=(stats[key]||0)+n
 return {stats,income:b.income+zone.income,upkeep:b.upkeep}
}
export function landForecast(s){
 const land=[...s.land||[]],plot=s.plot
 if(plot){
   if(!valid(plot)||site(s,plot.cell))throw Error('新校区地块无效')
   land.push({cell:plot.cell,type:plot.type})
 }
 let income=0,upkeep=0
 for(const p of land){
   const f=benefits(p)
   income+=f.income;upkeep+=f.upkeep
 }
 return {land,income,upkeep,stats:plot?benefits(plot).stats:{},note:plot?plotName(plot)+'建成':''}
}
function blocked(s,plot,forecast){
 if(s.t>=20&&!s.free)return '任期已结束'
 if(plot!==null){
   if(!valid(plot))return '地块无效'
   if(site(s,plot.cell))return '地块已建成'
 }
 const f=forecast({...s,plot})
 if(f.spent>s.cash)return '建设经费不足'
 if(f.cash<0)return '请预留学期运营费'
 return ''
}
export function landChoose(s,plot,forecast){
 if(same(s.plot,plot)||blocked(s,plot,forecast))return s
 return {...s,plot:plot&&{cell:plot.cell,type:plot.type}}
}
export function landRestore(s,row,forecast){
 if(row.plot==null)return s
 const next=landChoose(s,row.plot,forecast)
 if(!same(next.plot,row.plot))throw Error('无效的新校区工程')
 return next
}

const PI=Math.PI
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const ivory='#fff3d6',deep='#195956',wood='#af6941',brass='#efa743',blue='#337899'
const palette=['#276653','#408550','#6b9f47','#90b844','#e1b735','#dc8232','#f0b842','#b7bf4e']
function campusMeshes(){
 let seed=2301
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=options=>options[Math.floor(rnd()*options.length)]
 const geometries={
   bar:new T.BoxGeometry(),drum:new T.CylinderGeometry(.5,.5,1,32),
   cone:new T.CylinderGeometry(.04,.5,1,9),crown:new T.DodecahedronGeometry(.5),
   dome:new T.SphereGeometry(.5,20,10,0,2*PI,0,PI/2),ring:new T.TorusGeometry(.5,.028,5,28)
 }
 const mat=new T.MeshLambertMaterial({flatShading:true})
 const dummy=new T.Object3D(),batches={}
 function put(shape,color,x,y,z,w,h,d,ry=0,rx=0,rz=0){
   const list=batches[shape]??=[]
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
   dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix()
   list.push([dummy.matrix.clone(),new T.Color(color)])
 }
 const box=(...a)=>put('bar',...a)
 const drum=(...a)=>put('drum',...a)
 const pad=(c,x,z,w,d,y=.15)=>box(c,x,y-.12,z,w,.24,d)
 const branch=(c,x,y,z,w,h,d=w)=>put('crown',c,x,y,z,w,h,d,rnd()*PI)
 function assemble(){
   const group=new T.Group()
   for(const [shape,list] of Object.entries(batches)){
     const mesh=new T.InstancedMesh(geometries[shape],mat,list.length)
     mesh.castShadow=mesh.receiveShadow=true
     list.forEach(([m,c],k)=>{mesh.setMatrixAt(k,m);mesh.setColorAt(k,c)})
     group.add(mesh)
     delete batches[shape]
   }
   return group
 }
 function tree(x,z,h=5+rnd()*6,hue=pick(palette)){
   const r=h*.31
   drum('#658e45',x,.244,z,2.17*r,.055,1.98*r)
   box('#724a33',x,h*.28,z,.135*h,h*.59,.135*h)
   if(rnd()<.25){
     for(let i=0;i<3;i++)put('cone',i===2?'#457e4b':deep,x,h*(.53+i*.214),z,r*(2.3-i*.4),h*.65,r*(2.3-i*.4))
   }else{
     branch(hue,x,h*.74,z,r*2.2,h*.84,2.2*r)
     for(const a of [-1,1])branch(hue,x+a*r*.59,h*(.57+rnd()*.22),z+.24*r,1.56*r,h*.52)
   }
 }
 function lantern(x,z){
   box(deep,x,2.4,z,.25,4.8,.25)
   box('#fff5bb',x,5.04,z,.86,1,.86)
   put('cone',deep,x,5.8,z,1.8,.81,1.8)
 }
 function road(x,z,span,vert){
   function lane(offset,t,w,d,color,y){pad(color,x+(vert?offset:t),z+(vert?t:offset),vert?w:d,vert?d:w,y)}
   lane(0,0,12,span,'#e7d7b5',.094)
   lane(0,0,7.7,span,'#82938c',.138)
   for(const side of [-1,1])lane(3.32*side,0,.17,span,ivory,.16)
   for(let i=0;i<span;i+=6)lane(0,i-span*.5,.18,2.6,ivory,.18)
 }
 function tower(x,z,w,d,n,wall,glass,unit=3.35){
   const h=n*unit+.66
   box(wall,x,h*.5,z,w,h,d)
   for(let i=0;i<n;i++){
     const y=unit*(i+.58)+.11
     box(glass,x,y,z,w+.12,unit*.61,d+.12)
     for(let k=-1;k<=1;k+=.5)for(const sign of [-1,1]){
       box(wall,x+k*w*.46,y,z+sign*(d/2+.06),.57,unit,.24)
       box(wall,x+sign*(w/2+.06),y,z+k*d*.46,.24,unit,.57)
     }
   }
   box(ivory,x,h,z,w+.82,.82,d+.82)
   box('#9eaeab',x,h+.38,z,w-.95,.19,d-1.34)
   return h
 }
 function outskirts(){
   pad('#92bb6a',0,0,3000,3000,-.098)
   for(let i=0;i<210;i++){
     const a=rnd()*PI*2,r=307+rnd()*227,h=10+rnd()*46
     branch(pick(['#62946b','#7eae78','#90b970','#739e6d']),Math.cos(a)*r,h*.075,Math.sin(a)*r,76+rnd()*120,h,87+rnd()*114)
   }
   for(let z=-192;z<=189;z+=22)for(let x=-240;x<=245;x+=21){
     if(Math.abs(x)<111&&z>-97&&z<94)continue
     if(z>94&&Math.abs(x)<141&&z<167)continue
     if(Math.abs(x)<98&&z<=-110&&z>=-165)continue
     const a=x+rnd()*9,b=z+rnd()*9
     if(rnd()<.17){
       const h=8+rnd()*13
       box(pick(['#ecc59a','#e4c598','#efe1bf']),a,h*.5,b,16,h,13)
       for(let f=2;f<h;f+=3.6)box('#557987',a,f,b,16.1,1.67,13.1)
       box(pick(['#c96832','#b25032','#326965']),a,h,b,17,1.24,14)
     }else for(let i=0;i<6;i++)tree(a+rnd()*14-7,b+rnd()*15-8,7+rnd()*11)
   }
   for(let i=-2;i<=2;i++){
     const x=i*37
     const h=tower(x,-131,27,16,3+(i%2===0?1:2),i%2===0?'#e7b681':'#d17f57','#41677a')
     box('#ad4c2d',x,h+.89,-131,29,1.14,18)
     for(let j=-1;j<4;j++)tree(x-7+j*7,-118,7+rnd()*5)
   }
   // A broad lake and footbridge make a natural southern edge to the grounds.
   for(let i=0;i<3;i++)drum(['#73a657','#ffe3ac','#4cacae'][i],0,.02+i*.022,132,302-i*4,.065,60-i*3)
   for(let i=0;i<130;i++){
     const x=rnd()*258-129,z=132+Math.sqrt(1-(x/148)**2)*(rnd()-.5)*46
     box(i%5?'#77c9c3':'#d7edc5',x,.124,z,1+rnd()*4,.036,.21)
   }
   for(const side of [-1,1]){
     const x=95*side
     box(wood,x,1.43,132,6,1,69)
     for(const j of [-1,1]){
       box('#965633',x+2.87*j,2.94,132,.36,.38,69)
       for(let k=0;k<18;k++)box('#843f28',x+2.87*j,1.72,99+k*4,.4,3.4,.4)
     }
   }
   for(let x=-133;x<=134;x+=6){
     if(Math.abs(Math.abs(x)-95)>5)tree(x,99+rnd()*4)
     tree(x,164+rnd()*4,rnd()*8+8)
   }
   for(const x of [-93,-31,31,93])road(x,-42,278,true)
   for(const z of [-85.5,-28.5,28.5,85.5])road(0,z,357,false)
   for(const x of [-93,-31,31,93])for(const z of [-85.5,-28.5,28.5,85.5]){
     pad('#82938c',x,z,12,12,.212)
     for(const side of [-1,1])for(let k=-3;k<4;k++){
       pad(ivory,x+side*7,z+k,2,.47,.251)
       pad(ivory,x+k,z+side*7,.47,2,.251)
     }
   }
   for(const {x,z} of cells){
     pad('#7fa34f',x,z,48.8,43,.12)
     pad('#e7d8b6',x,z,46,39.8,.18)
     pad('#9bc46c',x,z,43,36.4,.206)
     for(const side of [-1,1]){
       for(let k=-2;k<3;k++)tree(x+side*23,z+k*8,5+rnd()*3.4)
       for(let k=0;k<3;k++)tree(x+side*(8+k*5),z-19,5.7+rnd()*2.6)
       for(const delta of [-1,1]){
         box('#537648',x+13*side,.76,z+delta*20,16,1.19,1.84)
         for(let k=-5;k<6;k++)branch(k%3?'#f0b52e':'#faf0aa',x+side*13+k*1.32,1.45,z+delta*20,1.1,.74)
       }
       lantern(x+5.7*side,z+20.1)
     }
     pad('#e7d8b6',x,z+20,8.7,5,.224)
   }
   for(let i=0;i<36;i++){
     const x=(i%3-1)*62+Math.sin(i*42)*16,z=28.5+57*(i%4-2)+(i%2?1.84:-1.85)
     box(pick([ivory,brass,'#bc5640','#278397']),x,.92,z,4.8,1.1,2.31)
     box('#465a68',x,1.67,z,3.2,.63,2.13)
     box(ivory,x,2.03,z,2.97,.17,2.18)
     for(const a of [-1,1])box('#3c484a',x+a*1.52,.56,z,.93,.76,2.44)
   }
   return assemble()
 }
 function model(id){
   pad('#ebdab0',0,0,41.6,34.4,.31)
   for(let k=0;k<5;k++)pad('#d9cda6',0,16-k*.73,15,2.21,.41+.28*k)
   for(const side of [-1,1])for(let j=0;j<3;j++){
     drum('#c89763',side*(10+3.8*j),.64,15,2.9,.96,2.9)
     branch('#619457',side*(10+3.8*j),1.68,15,2.87,2.26)
   }
   if(id===0){
     // Warm limestone wings and a rooftop medical beacon.
     tower(0,-5,33,15,6,ivory,'#478a99',3.68)
     tower(-10,5,13,16,3,'#ead0ae','#71a9b6')
     tower(10,5,13,16,3,'#ead0ae','#71a9b6')
     box('#3b6e83',0,8,5,9,16,15.2)
     for(let k=-2;k<=2;k++)box(ivory,k*1.73,8,12.81,.29,16,.55)
     box('#cb664d',0,5,12,12,.8,8)
     box(ivory,0,4.35,12,12,.52,8)
     for(const sign of [-1,1]){
       box(ivory,sign*5,2.31,15,.65,4.6,.65)
       for(let k=0;k<3;k++)box(blue,sign*11,24.09,-8+3*k,7,.44,2.9,0,.19)
     }
     box(ivory,0,23.4,0,10.4,10.35,5.6)
     for(const side of [-1,1])for(const [w,h] of [[2.4,7.35],[7.35,2.4]])box('#158771',0,23.53,side*2.96,w,h,.55)
   }else if(id===1){
     // A swept ribbed roof with a central skylight above the arena.
     drum('#bd6141',0,2.45,0,36,4.7,28)
     drum('#366c76',0,6.5,0,34,5,26)
     for(let j=0;j<24;j++){
       const a=j*PI/12
       box(ivory,17.44*Math.sin(a),6.18,13.33*Math.cos(a),.94,9.29,1.05,a)
     }
     drum('#ecad4d',0,9,0,38,1.24,30)
     put('dome','#247765',0,9.64,0,39,17,31)
     for(let j=0;j<12;j++)put('ring',ivory,0,9.55,0,39.4,17.3,17.7,j*PI/12)
     drum('#f4debd',0,17.1,0,14.2,1.24,11.2)
     put('dome','#75b3b5',0,17.6,0,12.9,4.25,9.6)
     box('#f6b14b',0,5.4,13,16,1,5)
     for(const s of [-1,1])box(ivory,s*6.6,2.61,14.1,.57,5.2,.7)
   }else if(id===2){
     // Two offset glass towers, a skybridge and a kinetic sculpture.
     for(const s of [-1,1]){
       const n=s===1?6:8,x=10*s,z=-2+4*s,h=4*n
       box('#275d83',x,h*.5,z,12.8,h,16.3)
       for(let j=0;j<n;j++){
         box('#5692ac',x,3+j*4,z,13,1.1,16.6)
         box('#204460',x,4+j*4,z,13.5,.52,17.2)
       }
       for(const face of [-1,1]){
         box(ivory,x+s*6.8,h/2,z+face*8.25,.87,h+1,.89)
         box(brass,x,h*.5,z+face*8.67,.64,Math.hypot(12,h),.58,0,0,s*Math.atan2(12,h))
       }
       box(ivory,x,h+.28,z,14.6,.96,18)
       box('#6a9a4d',x,h+.78,z,13.6,.19,17)
       for(let j=-1;j<2;j++)branch(deep,x+3*j,h+2,z+4,2.6,3.3)
     }
     box('#3e8599',0,18,-2,9,4,8.29)
     for(const h of [15.8,20.2])box(brass,0,h,-2,9,.65,9.3)
     for(let k=-1;k<=1;k++)put('ring',brass,0,9,1,9,6.2,6,k*PI/3,.624)
     branch('#eeb349',0,9,1,3.2,3.2)
     box(blue,0,2.9,0,34,5.68,23)
     box(ivory,0,6,0,36,1,24)
     for(let j=-4;j<=4;j++)box('#153c61',j*3.6,2.82,11.6,.71,5.6,1)
   }else{
     // Brick teaching laboratories around a copper observatory.
     tower(0,-5,34,15,4,'#c26640','#336a7e')
     tower(-9,6,16,12,3,'#e1af73','#477183')
     for(let k=-2;k<3;k++)box('#396587',-8,14.9,-6+2.5*k,13,.57,2.45,0,.182)
     drum('#b95c3b',8,8,4,17.4,16,17.4)
     for(let j=0;j<16;j++){
       const a=j*PI/8
       box(ivory,8+8.63*Math.sin(a),8,4+8.63*Math.cos(a),.65,15.76,.75,a)
     }
     drum(ivory,8,15.9,4,19,1.04,19)
     drum(blue,8,17.6,4,17.3,2.6,17.3)
     drum(ivory,8,18.9,4,18.7,.75,18.7)
     put('dome',deep,8,19.1,4,18,19,18)
     put('ring',brass,8,19.1,4,18.7,19.4,19.4,PI/2)
     box('#425b6d',8,25.6,10,3.14,3.1,10,0,-.61)
     box(ivory,8,28.2,13.71,3.92,3.85,1.39,0,-.61)
     box('#253d51',8,28.72,14.45,2.84,2.78,.47,0,-.61)
   }
   return assemble()
 }
 return {outskirts,model,dispose(){for(const g of Object.values(geometries))g.dispose();mat.dispose()}}
}

// Render only while the camera or model is moving. The main game keeps its
// original scene and pauses automatically while the planning dialog is open.
function renderGrounds(canvas,s,pins,choose){
 const bounds=canvas.nextElementSibling
 const engine=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-200,200,100,-100,1,1300)
 const factory=campusMeshes(),dome=new T.HemisphereLight(0xfff6e8,0xdfeaec,1.87)
 const sun=new T.DirectionalLight(0xffebc3,2.44)
 sun.position.set(-147,230,120)
 sun.castShadow=true
 const size=Math.min(canvas.clientWidth<720?1024:2048,engine.capabilities.maxTextureSize)
 sun.shadow.mapSize.set(size,size)
 Object.assign(sun.shadow.camera,{left:-160,right:160,top:148,bottom:-148,near:2,far:580})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.0001;sun.shadow.normalBias=.133
 engine.shadowMap.enabled=true;engine.shadowMap.type=T.PCFShadowMap
 engine.shadowMap.autoUpdate=false
 engine.setPixelRatio(Math.min(1.65,window.devicePixelRatio))
 scene.background=new T.Color('#a1c988')
 scene.fog=new T.Fog(0xe2ecce,485,820)
 scene.add(dome,sun,factory.outskirts())
 const examples=buildings.map((_,id)=>factory.model(id))
 function place(group,id){
   const {x,z}=cells[id]
   group.position.set(x,0,z)
   scene.add(group)
 }
 for(const p of s.land||[])place(examples[p.type].clone(),p.cell)
 const trim=new T.Group()
 const rail=new T.BoxGeometry(1,1,1),yellow=new T.MeshBasicMaterial({color:0xffe271})
 for(const side of [-1,1]){
   const bar=new T.Mesh(rail,yellow)
   bar.scale.set(44.4,.65,1.12);bar.position.set(0,.53,side*18.7)
   const line=new T.Mesh(rail,yellow)
   line.scale.set(1.1,.65,38.1);line.position.set(side*21.7,.53,0)
   trim.add(bar,line)
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const vec=new T.Vector3(),ray=new T.Raycaster(),basePlane=new T.Plane(new T.Vector3(0,1,0),-.28)
 const target={angle:.385,pitch:.795,zoom:1},view={...target}
 let preview=null,selected=0,frame=0,start=0,drag=null,w=0,h=0,dirty=true
 function render(now){
   frame=0
   let anim=false
   for(const key in target){
     if(reduced.matches||drag||Math.abs(target[key]-view[key])<.002)view[key]=target[key]
     else {view[key]+=(target[key]-view[key])*.245;anim=true}
   }
   const {angle,pitch,zoom}=view
   const sin=Math.sin(angle),cos=Math.cos(angle),sp=Math.sin(pitch),cp=Math.cos(pitch)
   const width=Math.abs(cos)*195+Math.abs(sin)*175,height=(Math.abs(cos)*175+Math.abs(sin)*195)*sp+29*cp
   const r=bounds.getBoundingClientRect(),ox=r.left+r.width/2,oy=r.top+r.height/2
   const k=Math.max(.24,Math.min((r.width-14)/width,(r.height-12)/height))*zoom
   const x=cells[selected].x*Math.min(1,(zoom-1)*.87)
   const z=cells[selected].z*Math.min(1,(zoom-1)*.87)
   cam.left=-ox/k;cam.right=(w-ox)/k;cam.top=oy/k;cam.bottom=-(h-oy)/k
   cam.position.set(x+440*sin*cp,440*sp+8,z+440*cos*cp)
   cam.lookAt(x,8,z)
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   if(preview){
     const t=reduced.matches?1:clamp((now-start)/280,0,1)
     preview.scale.y=1-.93*(1-t)**3
     if(t<1)anim=true
     if(!preview.visible||t===1&&preview.userData.fresh){
       preview.visible=true
       if(t===1)preview.userData.fresh=false
       dirty=true
     }
   }
   if(dirty){engine.shadowMap.needsUpdate=true;dirty=false}
   engine.render(scene,cam)
   cells.forEach(({x,z},id)=>{
     const b=pins[id],on=id===selected,built=site(s,id)
     vec.set(x,on||built?3:1,z+(on||built?15:0)).project(cam)
     const left=w*(1+vec.x)/2,top=h*(1-vec.y)/2
     b.hidden=left<8||left>w-8||top<8||top>h-8
     b.style.transform='translate('+left.toFixed(1)+'px,'+top.toFixed(1)+'px) translate(-50%,-50%)'
   })
   if(anim)request()
 }
 function request(){if(!frame)frame=requestAnimationFrame(render)}
 function resize(){
   w=Math.max(40,canvas.clientWidth);h=Math.max(40,canvas.clientHeight)
   engine.setSize(w,h,false);request()
 }
 const ro=new ResizeObserver(resize)
 ro.observe(canvas);ro.observe(bounds)
 canvas.onpointerdown=e=>{
   if(drag)return
   drag={x:e.clientX,y:e.clientY,a:view.angle,p:view.pitch,moved:false,id:e.pointerId}
   canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.moved&&Math.hypot(dx,dy)<5)return
   drag.moved=true
   target.angle=drag.a-dx*.008
   target.pitch=clamp(drag.p+dy*.005,.61,1.46)
   request()
 }
 canvas.onpointerup=e=>{
   if(!drag||e.pointerId!==drag.id)return
   const tap=!drag.moved
   drag=null
   if(!tap)return
   const r=canvas.getBoundingClientRect()
   ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/w-1,1-(e.clientY-r.top)*2/h),cam)
   if(!ray.ray.intersectPlane(basePlane,vec))return
   const id=cells.findIndex(p=>Math.abs(p.x-vec.x)<25&&Math.abs(p.z-vec.z)<22)
   if(id>=0)choose(id)
 }
 canvas.onpointercancel=()=>{drag=null}
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=e=>{
   e.preventDefault()
   target.zoom=clamp(target.zoom*Math.exp(-e.deltaY*.001),1,2.7)
   request()
 }
 resize()
 return {
   preview(plot){
     selected=plot.cell
     place(trim,selected)
     if(preview)scene.remove(preview)
     preview=site(s,selected)?null:examples[plot.type]
     if(preview){
       place(preview,selected)
       preview.userData.fresh=true;preview.visible=false
     }
     start=performance.now()
     dirty=true;request()
   },
   control(action){
     if(action==='plus'||action==='minus')target.zoom=clamp(target.zoom*(action==='plus'?1.38:1/1.38),1,2.7)
     if(action==='orbit')target.angle+=PI/2
     if(action==='reset')Object.assign(target,{angle:.385,pitch:.795,zoom:1})
     request()
   },
   dispose(){
     ro.disconnect();cancelAnimationFrame(frame)
     factory.dispose();sun.shadow.dispose();rail.dispose();yellow.dispose()
     engine.dispose();engine.forceContextLoss()
   }
 }
}

const glyph=[
 '<path d="M5 39V14h13V6h16v8h13v25z" fill="#f9dec0"/><path fill="#428899" d="M8 17h8v15H8zm28 0h8v15h-8zm-15 9h10v13H21z"/><path stroke="#faebc9" stroke-width="2" d="M6 22h11m-11 5h11m18-5h11m-11 5h11"/><path fill="#157961" d="M24 9h4v4h4v4h-4v4h-4v-4h-4v-4h4z"/>',
 '<path d="M4 26a22 15 0 0 1 44 0v7a22 8 0 0 1-44 0z" fill="#398784"/><g stroke="#faf4d0" fill="none" stroke-width="2"><path d="M9 30q17-38 34 0M17 31q9-39 18 0M4 28Q26 37 48 28M12 30v7m9-6v9m10-9v9m9-10v7"/></g><path d="M4 28Q26 37 48 28" stroke="#efa943" stroke-width="3" fill="none"/>',
 '<path fill="#357799" d="M5 39V6h17v33zM30 39V13h17v26z"/><path fill="#f5b14a" d="M22 23h8v5h-8z"/><path d="M6 7l15 31M31 38l15-24" stroke="#f6be58" stroke-width="2"/><path d="M4 6h19m5 7h20M8 14h11M8 20h11M8 26h11M8 32h11m25-12H33m11 6H33m11 6H33" stroke="#e3ebd8" stroke-width="2"/>',
 '<path d="M5 39V16h27v23z" fill="#c87950"/><path fill="#f5ddb4" d="M25 39V19h22v20z"/><path fill="#1a7066" d="M24 20a12 12 0 0 1 24 0z"/><path stroke="#ffd67d" d="M35 20V8" stroke-width="2"/><path d="M4 16h21M4 29h21" stroke="#f4e9c4" stroke-width="2"/><path d="M8 23h15M8 34h15M28 25h16m-16 7h16" stroke="#395b74" stroke-width="4"/>'
]
const art=i=>`<svg viewBox="0 0 52 44" aria-hidden="true"><circle cx="26" cy="22" r="21" fill="#e8ecd6"/><ellipse cx="26" cy="39" rx="25" ry="3" fill="#aab983"/>${glyph[i]}</svg>`
const rules=`<style>
dialog.ex-open{--side:clamp(325px,28vw,380px);--pad:clamp(12px,1.6vw,26px);--teal:#104b46;--soft:#fffcf1;position:fixed;inset:0;padding:0;margin:0;border:0;border-radius:0;width:100%;height:100dvh;max-width:100vw;max-height:100dvh;box-shadow:none;background:#92b669;color:#183f3c;isolation:isolate;animation:none}
.ex-open canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
.ex-open canvas:active{cursor:grabbing}
.ex-open button{touch-action:manipulation}
.ex-safe{position:absolute;inset:88px calc(var(--side) + 2 * var(--pad)) 69px var(--pad);pointer-events:none}
.ex-top,.ex-controls,.ex-tip,.ex-panel,.ex-close{box-shadow:0 5px 24px #15302833,0 1px 4px #1530282e;position:absolute;border:1px solid #fff5d97a}
.ex-top,.ex-tip{background:#113f3af2;color:#fffadf}
.ex-top{top:var(--pad);left:var(--pad);padding:10px 16px;display:flex;align-items:center;gap:17px;border-radius:16px}
.ex-top strong{font-size:20px;letter-spacing:.07em}
.ex-top small{color:#ffdf99;display:block;letter-spacing:.09em;font-weight:700}
.ex-top em{font-size:13px;border-left:1px solid #f1d69355;padding:4px 0 4px 15px}
.ex-tip{font-size:12px;padding:9px 16px;bottom:var(--pad);left:var(--pad);border-radius:25px}
.ex-controls{bottom:var(--pad);right:calc(var(--side) + 2 * var(--pad));overflow:hidden;display:flex;border-radius:14px;background:var(--soft)}
.ex-controls button{width:40px;height:39px;font-size:20px}
.ex-controls button+button{border-left:1px solid #e2dfc9}
.ex-panel{box-sizing:border-box;top:50%;transform:translateY(-50%);right:var(--pad);width:var(--side);max-height:calc(100dvh - 2 * var(--pad));overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;border-radius:21px;background:var(--soft);padding:18px}
.ex-row,.ex-facts,.ex-cta{display:flex;align-items:center;justify-content:space-between;gap:7px}
.ex-row b{font-size:17px;letter-spacing:.025em}
.ex-close{position:static;display:flex;box-shadow:none;width:31px;height:31px;background:#e8eddb;border-radius:50%;font-size:21px}
.ex-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
.ex-cards button{display:block;text-align:left;background:#fffef9;border:1px solid #dedfca;border-radius:13px;padding:9px 10px 10px;overflow:hidden}
.ex-cards button:hover,.ex-cards button[aria-pressed=true]{border-color:var(--teal);background:#e6f3e5}
.ex-cards button[aria-pressed=true]{box-shadow:inset 0 0 0 1px var(--teal)}
.ex-cards svg{width:49px;margin-bottom:4px}
.ex-cards b,.ex-cards small{display:block;white-space:nowrap}
.ex-cards .ex-tiny{display:none}
.ex-cards small{margin-top:1px;color:#526867}
.ex-info{background:#ecefdb;padding:12px;border-radius:14px;line-height:1.5}
.ex-info .ex-row b{font-size:14px}
.ex-info .ex-row small{font-weight:700;font-size:12px;color:#805c1a}
.ex-tags{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0 12px}
.ex-tags span{color:#075f50;font-size:12px;font-weight:700;background:#fffcf1;border-radius:6px;padding:3px 6px}
.ex-facts{text-align:center;border-top:1px solid #bcc6ac;padding-top:9px}
.ex-facts b,.ex-facts small{display:block}
.ex-facts b{font-size:14px}
.ex-facts small{font-size:11px;color:#53695e}
.ex-foot{margin-top:10px}
.ex-foot .ex-row{font-size:13px}
.ex-foot .ex-row strong{font-size:17px}
.ex-open .ex-hint{font-size:12px;line-height:1.55;margin:6px 0 12px;color:#4d685c}
.ex-cta button{background:#e7ebdb;padding:12px 11px;border-radius:12px;font-size:14px;font-weight:700}
.ex-cta button:last-child{background:linear-gradient(#ffe090,#ffbd3c);color:#583500;border:1px solid #e3a733;flex:1;box-shadow:0 2px 0 #c18f39}
.ex-cta button:disabled{box-shadow:none;background:#e2e3d8;color:#586865;opacity:1;border-color:transparent}
.ex-pins{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.ex-pins button{pointer-events:auto;position:absolute;top:0;left:0;border-radius:16px;background:#fffdf0f5;color:var(--teal);padding:6px 10px;font-size:13px;line-height:1.32;box-shadow:0 2px 5px #14291c4f;gap:4px;font-weight:700;border:1px solid #ffffff8a}
.ex-pins button:hover,.ex-pins [aria-pressed=true]{background:#ffdb71;color:#503108;border-color:#fff5b1;z-index:2}
.ex-pins button[data-built=true]:not([aria-pressed=true]){background:#0d5048;color:white}
.ex-pins button[data-reserved=true]{box-shadow:0 0 0 2px #e69526,0 2px 6px #55360080}
.ex-pins i{font-size:12px;font-style:normal}
.ex-pins .ex-add{font-size:16px;line-height:15px}
.ex-pins svg{display:none}
.ex-open.ex-flat{background:radial-gradient(circle at 10% 10%,#abc580,#709d74)}
.ex-flat .ex-controls,.ex-flat canvas{display:none}
.ex-flat .ex-pins{inset:88px calc(var(--side) + 2 * var(--pad)) 69px var(--pad);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:7px}
.ex-flat .ex-pins button{position:relative;flex-direction:column;background:#e8f0cc;line-height:1.12;padding:3px}
.ex-flat .ex-pins [aria-pressed=true]{background:#ffdd7b}
.ex-flat .ex-pins svg{display:block;width:min(46%,58px);max-height:50%}
@media(max-width:885px){.ex-tip{display:none}.ex-pins button{font-size:11px;padding:5px 8px}.ex-pins button i{font-size:10px}}
@media(max-height:690px){
 .ex-panel{padding:13px}.ex-cards{margin:7px 0;gap:6px}.ex-cards button{padding:7px}.ex-cards svg{width:36px;float:left;margin:0 7px 0 0}
 .ex-cards b{font-size:12px}.ex-cards small{font-size:11px}.ex-info{padding:9px}.ex-tags{margin:6px 0 8px}.ex-cta button{padding:9px}
}
@media(max-width:710px) and (orientation:portrait),(max-width:560px){
 .ex-panel{top:auto;bottom:7px;left:8px;right:8px;width:auto;transform:none;padding:10px 12px;max-height:55dvh;border-radius:16px}
 .ex-top{top:10px;left:9px;padding:7px 11px;gap:9px;border-radius:12px}
 .ex-top strong{font-size:16px}.ex-top small{display:none}.ex-top em{font-size:11px;padding:0 0 0 9px}
 .ex-controls{top:10px;bottom:auto;right:9px}.ex-controls button{width:33px;height:34px;font-size:18px}
 .ex-open .ex-safe,.ex-flat .ex-pins{inset:54px 6px var(--bottom,300px) 6px}
 .ex-row b{font-size:14px}.ex-close{height:26px;width:26px;font-size:18px}
 .ex-cards{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:5px 0}
 .ex-cards button{padding:4px 0 5px;text-align:center;border-radius:10px}
 .ex-cards svg{float:none;width:35px;margin:0 auto}
 .ex-cards b{font-size:11px;line-height:1.4}.ex-cards small{font-size:10px}
 .ex-info{padding:6px 9px;border-radius:10px}.ex-info .ex-row b{font-size:12px}.ex-info .ex-row small{font-size:10px}
 .ex-tags{margin:4px 0;gap:3px}.ex-tags span{font-size:10px;padding:2px 4px}
 .ex-facts{padding-top:4px}.ex-facts b{font-size:12px}.ex-facts small{display:inline;margin-right:3px;font-size:10px}
 .ex-foot{margin-top:5px}.ex-foot .ex-row strong{font-size:14px}.ex-foot .ex-row{font-size:12px}
 .ex-open .ex-hint{font-size:11px;margin:3px 0 6px}.ex-cta button{padding:9px;font-size:13px}
 .ex-pins button{font-size:11px;padding:5px 7px}.ex-pins button i:not(.ex-add){display:none}
}
@media(max-width:402px),(orientation:landscape) and (max-height:510px),(min-width:711px) and (max-height:690px){
 .ex-cards .ex-tiny{display:block}.ex-cards .ex-long{display:none}
}
@media(max-width:369px){.ex-controls button{width:28px}.ex-cards b{font-size:10px}.ex-cards small{font-size:9px}.ex-info .ex-row small{font-size:9px}}
@media(orientation:landscape) and (max-height:510px){
 dialog.ex-open{--side:287px;--pad:8px}.ex-top{padding:7px 11px;gap:9px;border-radius:12px}.ex-top strong{font-size:14px}
 .ex-controls button{height:31px;width:32px}.ex-top small{display:none}.ex-safe,.ex-flat .ex-pins{top:42px;bottom:42px}
 .ex-panel{padding:10px}.ex-cards svg{width:28px;float:none;margin:0 auto}.ex-cards{grid-template-columns:repeat(4,minmax(0,1fr));gap:3px}
 .ex-cards button{padding:3px 0;text-align:center}.ex-cards b{font-size:10px}.ex-cards small{font-size:9px}
 .ex-info{padding:6px}.ex-tags{margin:3px 0}.ex-tags span{font-size:10px}.ex-facts{padding-top:3px}.ex-facts b{font-size:11px}
 .ex-panel .ex-row b{font-size:12px}.ex-open .ex-hint{font-size:11px;margin:3px 0}.ex-foot{margin-top:4px}.ex-cta button{padding:7px}
}
</style>`

export function openExpansion(modal,s,forecast,onChange){
 let chosen=s.plot?.cell??(site(s,4)?cells.findIndex((_,id)=>!site(s,id)):4)
 if(chosen<0)chosen=4
 let type=s.plot?.type??0,viewer
 const count=(s.land||[]).length,previous=modal.className
 const finished=s.t>=20&&!s.free
 const control=(op,text,tip)=>`<button type="button" data-land="${op}" title="${tip}" aria-label="${tip}">${text}</button>`
 modal.className='ex-open'
 modal.innerHTML=rules+`<canvas aria-label="新校区三维规划图，拖动旋转，滚轮缩放"></canvas><div class="ex-safe"></div>
 <div class="ex-pins">${cells.map((p,id)=>`<button data-cell="${id}"></button>`).join('')}</div>
 <div class="ex-top"><div><small>${schoolName}</small><strong id="mtitle">新校区</strong></div><em>已建 ${count} / 9</em></div>
 <div class="ex-tip">点地块选址　·　拖动旋转　·　滚轮缩放</div>
 <div class="ex-controls">${control('orbit','↻','旋转九十度')}${control('plus','＋','放大地块')}${control('minus','−','缩小地图')}${control('reset','◎','回到全景')}</div>
 <div class="ex-panel">
 <div class="ex-row"><b>新校区规划处</b><button class="ex-close" data-land="close" aria-label="返回校园" title="返回校园">×</button></div>
 <div class="ex-cards">${buildings.map((b,i)=>`<button data-type="${i}" aria-label="${b.name} · ${fmt(b.cost)}">${art(i)}${i===2?'<b class="ex-long">'+b.name+'</b><b class="ex-tiny">AI 研究院</b>':'<b>'+b.name+'</b>'}<small>${fmt(b.cost)}</small></button>`).join('')}</div>
 <div class="ex-detail" aria-live="polite"></div>
 </div>`
 if(!modal.open)modal.showModal()
 const panel=modal.querySelector('.ex-panel'),canvas=modal.querySelector('canvas')
 const pins=Array.from(modal.querySelectorAll('[data-cell]'))
 const free=id=>!site(s,id)
 function select(id){chosen=id;paint()}
 const resizePanel=()=>modal.style.setProperty('--bottom',(panel.offsetHeight+10)+'px')
 const ro=new ResizeObserver(resizePanel)
 ro.observe(panel)
 try{
   viewer=renderGrounds(canvas,s,pins,select)
 }catch(error){
   console.warn('三维规划图不可用，显示分区图',error)
   modal.classList.add('ex-flat')
   modal.querySelector('.ex-tip').textContent='分区图模式　·　点地块选址'
 }
 function paint(){
   const built=site(s,chosen),p=built||{cell:chosen,type}
   const b=buildings[p.type],f=benefits(p),{code,zone}=cells[chosen]
   const unchanged=same(p,s.plot)
   const block=blocked(s,p,forecast)
   const ready=!!(built||finished||unchanged)
   const preview=forecast(ready?s:{...s,plot:p})
   const status=built?'已建成':unchanged?'已预留':finished?'可用地块':'选址预览'
   const cost=ready?'期末余额':'预计期末余额'
   const cta=built?'查看其他地块':unchanged?'保留计划':s.plot?'替换本期计划':'确认建设'
   const detail=modal.querySelector('.ex-detail')
   const hint=finished?'已完成本届任期，可自由查看新校区。':built?'这块地已投入使用，点击其他空地可另选地址。':
     unchanged?'已预留 '+fmt(b.cost)+'，学期末建成。选择其他地块或建筑可替换计划。':
     block||'每学期可建一栋，结算时建成。地块加成已计入。'
   const fact=(label,value)=>`<span><small>${label}</small><b>${fmt(value)}</b></span>`
   const names=Object.entries(f.stats).map(([i,n])=>`<span>${statNames[i]} +${n}</span>`).join('')
   detail.innerHTML=`<div class="ex-info">
   <div class="ex-row"><b>${code} · ${b.name}</b><small>${status}</small></div>
   <div class="ex-row"><small>${zone.name}加成　${zone.effect}</small><small>占地 1 格</small></div>
   <div class="ex-tags">${names}</div>
   <div class="ex-facts">${fact('学期收入',f.income)}${fact('维护',f.upkeep)}${fact('学期净增',f.income-f.upkeep)}</div>
   </div>
   <div class="ex-foot"><div class="ex-row"><span>${cost}</span><strong>${fmt(preview.cash)}</strong></div>
   <p class="ex-hint">${hint}</p><div class="ex-cta">
   ${s.plot&&!finished?'<button data-land="remove" '+(blocked(s,null,forecast)?'disabled':'')+'>撤销 '+cells[s.plot.cell].code+'</button>':''}
   ${finished||built&&count===9?'<button data-land="close">返回校园</button>':built?'<button data-land="vacant">'+cta+'</button>':`<button data-land="confirm" ${block?'disabled':''}>${cta}${unchanged?'':' · '+fmt(b.cost)}</button>`}
   </div></div>`
   modal.querySelectorAll('[data-type]').forEach((el,i)=>{
     el.setAttribute('aria-pressed',String(p.type===i))
     el.disabled=count===9||finished
   })
   pins.forEach((el,id)=>{
     const {code,zone}=cells[id],placed=site(s,id),selected=id===chosen
     const item=placed||(selected?p:s.plot?.cell===id?s.plot:null)
     const label=item?buildings[item.type]:null
     el.setAttribute('aria-pressed',String(selected))
     el.dataset.built=String(Boolean(placed));el.dataset.reserved=String(id===s.plot?.cell)
     el.title=code+' · '+zone.name+' · '+(label?.name||'空地')+' · '+zone.effect
     el.setAttribute('aria-label',el.title)
     el.innerHTML=(label&&!viewer?art(item.type):'')+`<b>${code}</b>${label?'<i>'+label.short+'</i>':'<i class="ex-add">＋</i>'}`
   })
   resizePanel()
   viewer?.preview(p)
 }
 function finish(plot){
   modal.close()
   if(plot!==undefined)onChange(plot)
 }
 function click(e){
   const el=e.target.closest('button')
   if(!el||el.disabled)return
   if(el.dataset.cell!==undefined)return select(+el.dataset.cell)
   if(el.dataset.type!==undefined){
     type=+el.dataset.type
     if(!free(chosen))chosen=cells.findIndex((_,id)=>free(id))
     paint();return
   }
   const op=el.dataset.land
   if(op==='vacant')return select(cells.findIndex((_,id)=>free(id)))
   if(op==='close')return finish()
   if(op==='remove')return finish(null)
   if(op==='confirm'){
     const proposal={cell:chosen,type}
     if(!blocked(s,proposal,forecast))finish(same(s.plot,proposal)?undefined:proposal)
     return
   }
   viewer?.control(op)
 }
 modal.addEventListener('click',click)
 modal.addEventListener('close',()=>{
   ro.disconnect();viewer?.dispose()
   modal.removeEventListener('click',click)
   if(modal.contains(canvas)){
     modal.style.removeProperty('--bottom')
     modal.replaceChildren()
     modal.className=previous
   }
 },{once:true})
 paint()
}
