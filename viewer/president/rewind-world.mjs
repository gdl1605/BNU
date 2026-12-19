import * as T from 'three'

// An imagined garden campus. The 4 × 4 plots remain in the same places
// throughout the timeline so earlier buildings retain their character.
const PI=Math.PI,half=PI/2
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const names=['学舍','师范讲堂','藏书楼','宿舍','实验楼','运动场','综合礼堂','信息中心','创新工坊']
const periods=[1902,1915,1930,1955,1980,2000,2020]
const plots=Array.from({length:16},(_,i)=>({x:(i%4-1.5)*54,z:((i>>2)-1.5)*48,code:'甲乙丙丁'[i>>2]+'一二三四'[i%4]}))
const ivory='#fff1cb',gold='#e6a440',red='#b74d2f',timber='#874527',deep='#133f41',teal='#246358',slate='#3d555b',cream='#efd59c',glass='#3e7884'
const foliage=['#d49b32','#83ae49','#5e993d','#94b146','#9cb942','#51894b','#326c4d','#ebae3d']
const blank=()=>Array(16).fill(null)
const rowColors=['#a0bc6d','#a7c368','#a5be59','#a7bd62']

function palette(){
 const geo={
   bar:new T.BoxGeometry(),round:new T.CylinderGeometry(.5,.5,1,18),
   tree:new T.DodecahedronGeometry(.5),cone:new T.CylinderGeometry(.04,.5,1,7),
   tube:new T.CylinderGeometry(.5,.5,1,7),
   cap:new T.SphereGeometry(.5,16,8,0,2*PI,0,half)
 }
 // Sloping hip roof with an oversized ridge beam and gently lifted eaves.
 const verts=[]
 const corners=[[-.5,.11,-.5],[.5,.11,-.5],[.5,.11,.5],[-.5,.11,.5]]
 const ridge=[[-.31,1,0],[.31,1,0],[.31,1,0],[-.31,1,0]]
 for(let k=0;k<4;k++){
   const a=corners[k],b=corners[(k+1)%4],c=ridge[k],d=ridge[(k+1)%4]
   const mid=[(a[0]+b[0])*.5,0,(a[2]+b[2])*.5]
   verts.push(...a,...mid,...c,...mid,...b,...d)
   if(c[0]!==d[0])verts.push(...mid,...d,...c)
 }
 const roof=new T.BufferGeometry()
 roof.setAttribute('position',new T.Float32BufferAttribute(verts,3));roof.computeVertexNormals()
 geo.roof=roof
 return geo
}

function compose(scene,geo,paint,land,era,crowd){
 const batches={},dummy=new T.Object3D(),group=new T.Group()
 let seed=7189,X=0,Z=0
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const pick=list=>list[Math.floor(rnd()*list.length)]
 function part(k,c,x,y,z,w,h,d,a=0,p=0,r=0){
   const items=batches[k]??=[]
   dummy.rotation.set(p,a,r,'YXZ');dummy.position.set(X+x,y,Z+z);dummy.scale.set(w,h,d)
   dummy.updateMatrix();items.push([dummy.matrix.clone(),new T.Color(c)])
 }
 const box=(...p)=>part('bar',...p)
 const round=(...p)=>part('round',...p)
 const pad=(c,x,z,w,d,y=.145,a=0)=>box(c,x,y-.09,z,w,.18,d,a)
 const crown=(c,x,y,z,w,h=w,d=w)=>part('tree',c,x,y,z,w,h,d,rnd()*PI)
 const hip=(c,x,y,z,w,h,d,a=0)=>{
   part('roof',c,x,y,z,w,h,d,a)
   box(c,x,y-.13,z,w,.44,d,a)
   box(c,x,y+h,z,w*.69,.51,.54,a)
   box(cream,x,y-.57,z,w*.97,.44,d*.95,a)
 }
 function tree(x,z,h=5+rnd()*5,c=pick(foliage)){
   const r=h*.31
   part('tube','#694328',x,h*.31,z,r*.2,h*.65,r*.2)
   if(rnd()<.27){
     for(let j=0;j<3;j++)part('cone',j<1?deep:j<2?'#27694b':'#4d8849',x,h*(.53+.217*j),z,r*(2.5-.53*j),h*.72,r*(2.5-.53*j))
   }else{
     crown(c,x,h*.79,z,2.16*r,h*.82,2.12*r)
     for(const s of [-1,1])crown(c,x+r*.62*s,h*(.57+rnd()*.21),z+.23*r,r*1.52,r*1.71)
   }
 }
 function wall(c,x,z,w,d,n,tile=slate,h=3.65){
   const height=n*h+.54
   box(c,x,height/2,z,w,height,d)
   box('#c7ad81',x,.7,z,w+.53,1.27,d+.5)
   for(let k=0;k<n;k++){
     const y=h*(k+.57)+.47
     box(cream,x,y-h*.43,z,w+.45,.35,d+.42)
     const cols=Math.round(w/3.6)
     for(const s of [-1,1]){
       for(let j=0;j<cols;j++){
         const u=x+w*((j+.5)/cols-.5)
         box(deep,u,y,z+s*d*.5,2.37,h*.58,.13)
         box(glass,u,y,z+s*(d*.5+.085),1.91,h*.48,.11)
         box(cream,u,y,z+s*(d*.5+.149),.141,h*.53,.084)
       }
       for(let j=1;j<d/3;j++)box(glass,x+s*w*.5,y,z-d*.5+j*3,.13,h*.59,1.92)
     }
   }
   box(timber,x,2,z+d*.5+.14,3.5,3.81,.33)
   if(tile)hip(tile,x,height+.76,z,w+2.1,Math.min(4.1,d*.295),d+2.1)
   else box(ivory,x,height+.17,z,w+1,.79,d+1)
   return height
 }
 function steps(x,z,w=9){
   for(let k=0;k<4;k++)box('#f0d3a9',x,.37+k*.27,z+1.64-k*.74,w,.4+.36*k,2.9)
 }
 function sign(x,y,z,w=6.2){
   box(gold,x,y,z,w+.27,2.21,.37)
   box(deep,x,y,z+.23,w,1.9,.35)
   for(const u of [-1,0,1])box(gold,x+u*w*.233,y,z+.44,.66,.71,.081,0,0,PI/4)
 }
 function building(type,L){
   pad('#e2c694',0,0,39,32,.221)
   pad('#f0d9ac',0,13,10,15,.24)
   for(const side of [-1,1]){
     box('#5f913e',side*13,.94,14,9,1.56,1.92)
     for(let k=-3;k<4;k++)crown(k%2?'#fff6c6':'#ef7947',side*13+1.2*k,1.78,14,1.17,.92)
   }
   if(type===0){
     wall(ivory,0,-6,32,12,L===3?2:1,slate,4.4)
     for(let j=-3;j<4;j++)box(red,j*4.5,2.28,1,.42,4.49,.48)
     for(const s of [-1,1]){
       if(L>1)wall(cream,s*12.5,7,7,10,1,slate)
       else {tree(s*11,8,7);box(timber,s*7,1,8,4,.64,1.48)}
     }
     steps(0,1)
     for(let j=0;j<3;j++)pad(ivory,0,6+j*3,3.75,2,.26)
   }else if(type===1){
     box('#c7a67c',0,1,0,34,2,21)
     box(red,0,4.76,-1,28,6.3,14)
     for(const s of [-1,1])for(let j=-3;j<=3;j++){
       box('#4b4741',j*4,4.6,s*7-1,3.2,4.69,.15)
       box('#d09a5e',j*4,4.6,s*7-1,2.89,4.1,.19)
       box('#84301d',j*4,5.1,s*9-.6,.75,7,.74)
     }
     hip('#304a54',0,9.1,-.6,36,5.9,23)
     sign(0,7.67,9.04)
     if(L>=2){
       box(red,0,13,-.6,23,4.86,11)
       hip('#2a4951',0,15.71,-.6,29,5.23,16)
     }
     if(L===3)for(const side of [-1,1]){
       box(red,side*16,5.97,12,.54,11,.56)
       box(gold,side*16,9.8,12,2.39,5.23,.27)
       crown('#eb5325',side*16,6.78,12,2.24,3.65)
     }
     steps(0,11,17)
   }else if(type===2){
     for(const s of [-1,1])wall(ivory,s*12,-4,12,13,1,teal)
     for(let k=0;k<=L;k++){
       const y=1+6.78*k,d=17-2*k
       box('#a34329',0,y+2.82,0,d,5.44,d)
       for(const s of [-1,1]){
         box('#433429',0,y+2.9,s*d*.506,d*.83,3.8,.31)
         for(let j=-2;j<=2;j++)box(gold,j*d*.174,y+2.9,s*d*.522,.37,4.39,.39)
       }
       hip(teal,0,y+6.11,0,d+5.9,3.82,d+5.9)
     }
     const h=11.1+6.78*L
     part('cone',gold,0,h+2,0,1.6,5,1.6)
     crown(gold,0,h+4.3,0,1.13)
     steps(0,9)
   }else if(type===3){
     wall('#cc7547',0,-7,35,12,L+1,red)
     for(const s of [-1,1]){
       wall('#d58254',s*12.4,6,9.2,14,L,red)
       for(let j=0;j<L;j++){
         box(ivory,s*12.4,1.82+j*3.65,13.47,9.63,.43,2)
         box(deep,s*12.4,2.56+j*3.65,14.37,9.56,.17,.17)
       }
     }
     for(let i=-2;i<=2;i++)box(pick([ivory,red,gold,teal]),i*2,2.6,8,1.61,1.82,.17)
     for(const s of [-1,1])box(timber,s*5.2,1.76,8,.21,3.5,.21)
     box(deep,0,3.56,8,10.5,.11,.11)
   }else if(type===4){
     const h=wall('#b45b3b',0,-4,32,14,L+1,null)
     wall('#e1c18d',-10,7,13,9,L,slate)
     for(let i=0;i<3;i++)box('#497e95',-10,h+1.1,-8+i*4,9,.81,3.93,0,.241)
     round('#b85935',8,h*.52,4,15,h*1.05,15)
     round(cream,8,h+1.48,4,16,1.42,16)
     part('cap',teal,8,h+2,4,15,16,15)
     box(slate,8,h+7,9,2.22,2.19,12,0,-.73)
     box(ivory,8,h+10.75,13.16,3,3,1.6,0,-.73)
     box(deep,8,h+11.29,13.78,2.21,2.24,.69,0,-.73)
   }else if(type===5){
     const oval=(w,y,c)=>{
       pad(c,0,0,13,w,y)
       for(const s of [-1,1])round(c,s*6.5,y-.1,0,w,.2,w)
     }
     for(let j=0;j<3;j++){
       oval(26-j*2,.31+j*.07,ivory);oval(25.62-j*2,.343+j*.07,'#bf5933')
     }
     oval(20,.56,'#4d9454')
     for(const s of [-1,1]){
       pad(ivory,s*11,0,.25,14,.61);pad(ivory,0,s*7,22,.25,.61)
       box(ivory,s*11.01,2,0,.26,.26,4.68)
       for(const dz of [-2.29,2.29])box(ivory,s*11.01,1.3,dz,.29,1.91,.29)
     }
     pad(ivory,0,0,.21,14,.61)
     if(L>1)for(let i=0;i<4;i++)box(i%2?teal:ivory,0,.74+i*.44,-12.7-i,27,1.26+i,1.2)
     if(L===3)for(const s of [-1,1])for(const a of [-1,1]){
       box(slate,s*15,5.1,a*11,.41,10,.39);box(cream,s*15,10.67,a*11,4.23,2.01,.68)
     }
   }else if(type===6){
     for(const side of [-1,1])wall(cream,side*11,-3,12,16,L+1,null)
     const h=10+L*2.65
     round(cream,0,h/2,0,23,h,23)
     round(ivory,0,h,0,24,1.18,24)
     part('cap','#307768',0,h+.44,0,22,13+L*1.25,22)
     crown(gold,0,h+7.73+L*.63,0,1.78)
     for(let j=-2;j<=2;j++)round(ivory,j*4.1,6,12,1.32,10.7,1.32)
     hip('#aa5636',0,11.48,10,23,4.12,10)
     sign(0,10.3,14.24,9)
     steps(0,13,21)
   }else if(type===7){
     const h=14+L*5.34
     for(const s of [-1,1]){
       const ht=h+(s===1?0:-6)
       box('#325f80',s*8,ht/2,s*3,13.4,ht,17.28)
       for(let i=1;i<ht-1;i+=3.1)box('#5c99ad',s*8,i,s*3,13.67,1.42,17.52)
       for(const k of [-1,1])box(ivory,s*8+k*6.54,ht/2,3*s,1,ht,18.13)
       box(ivory,s*8,ht,s*3,15.24,1.06,19)
     }
     box(glass,0,h/2,0,6,4.72,11)
     box(gold,0,h/2+2.52,0,5.8,.54,11)
     part('tube',deep,9,h+3.39,0,.57,7,.57)
     crown('#ed8241',9,h+7,0,1.29)
     steps(8,11)
   }else{
     for(let j=0;j<3;j++){
       const x=(j-1)*11,h=7+3.5*L+(j%2)*5
       box('#377079',x,h/2,-2,10,h,21)
       for(const side of [-1,1]){
         box(gold,x,h*.5,-2+10.75*side,.72,Math.hypot(h,9),.72,0,0,j%2?.48:-.48)
         box(cream,x+side*4.94,h*.5,-2,.65,h,22)
       }
       box(ivory,x,h,-2,11,1,22)
       for(let k=0;k<4;k++)box('#295576',x,h+1.1,-10+4*k,8.9,.66,3.82,0,.19)
     }
     for(const s of [-1,1])box(gold,s*9.5,3.56,12,.65,7,.75)
     box(gold,0,7.17,11,24,.97,6.54)
   }
 }

 // A broad stream follows the southern perimeter and turns north into the
 // hills. Its banks use a string of overlapping stone, sand and water beds.
 pad('#94b961',0,0,2600,2600,-.145)
 for(let i=0;i<158;i++){
   const a=rnd()*2*PI,r=328+rnd()*245,h=33+rnd()*63
   crown(pick(['#679e62','#77a45f','#5f9358','#82ae69']),Math.sin(a)*r,h*.1,Math.cos(a)*r,90+rnd()*117,h,120+rnd()*78)
 }
 const bend=z=>-148+Math.sin(z*.032)*7+Math.cos(z*.041)*5
 const river=x=>141+Math.sin(x*.031)*8+Math.sin(x*.048)*5
 const streams=[]
 for(let i=-300;i<314;i+=7){
   if(i<146)streams.push([bend(i),i,39+Math.sin(i*.051)*5.6])
   streams.push([i,river(i),43+Math.sin(i*.071)*5.2])
 }
 for(const [x,z,r] of streams){
   for(let i=0;i<4;i++)round(['#609654','#ebd190','#75c6b5','#4da9ab'][i],x,-.09+i*.061,z,r-3*i,.121,r-3*i)
   for(let k=0;k<3;k++)pad(k===0?'#c3dfcd':'#88cdc7',x+rnd()*21-10,z+rnd()*21-10,.78+rnd()*3,.23,.197)
   if(rnd()>.5)crown('#a2997a',x+.43*r,.28,z,2.22,1.85,2.29)
 }
 for(let i=0;i<3;i++){
   const x=i===0?-68:i===1?67:-147,z=i===2?-31:river(x)
   round(timber,x,.32,z,2.6,.65,8)
   box('#8b542d',x,3.63,z,.15,6.9,.15)
   box(ivory,x+1.16,4.24,z,2.23,4.65,.16,.39,0,.07)
 }
 for(let i=0;i<5;i++)for(const s of [-1,1]){
   const x=(i-2)*54,z=(i-2)*48
   if(s===1){
     pad('#e2cf9e',x,0,8,200,.12)
     pad('#e2cf9e',0,z,224,8,.125)
     pad(era>=3?'#938e76':'#d5b57d',x,0,5,200,.148)
     pad(era>=3?'#938e76':'#d5b57d',0,z,224,5,.151)
   }
   for(let k=0;k<4;k++){
     tree(x-3.9*s,(k-1.5)*48-16,4.7+rnd()*2.15)
     tree((k-1.5)*54+19,z+3.82*s,4.2+rnd()*2.21)
   }
   if(i>0&&i<4)for(let j=0;j<4;j++){
     if(era>=3){
       const Z0=(j-1.5)*48+16*s
       box(slate,x+3.44*s,2.45,Z0,.22,5,.22)
       box('#fff3b1',x+3.44*s,5.27,Z0,.88,.98,.88)
       part('cone',deep,x+3.44*s,6,Z0,1.71,.61,1.71)
     }else{
       const Z0=(j-1.5)*48+10*s
       box('#6a4936',x+3.59*s,1.43,Z0,.27,2.7,.24)
       box('#aa5930',x+3.59*s,2.62,Z0,2.21,.99,.23)
     }
   }
 }
 // Wildlife edges, farm strips and neighbouring villages becoming urban blocks.
 for(let i=-6;i<=6;i++)for(let j=-8;j<=8;j++){
   const x=i*39,z=j*26
   if(Math.abs(x)<129&&Math.abs(z)<111||Math.abs(x-bend(z))<43||Math.abs(z-river(x))<37)continue
   if(Math.abs(x)<13&&z>0)continue
   const r=rnd()
   if(r<.14+era*.052){
     const h=4+rnd()*5+era*1.6
     box(pick([cream,ivory,'#d28552','#e7b686']),x,h/2,z,24,h,13)
     for(let k=2;k<h;k+=3.6)box('#47686a',x,k,z,24.14,1.64,13.16)
     if(era<4)hip(pick([slate,red,teal]),x,h+.43,z,26,3.27,15)
     else box(ivory,x,h,z,25.22,1.1,14)
   }else if(r<.57&&era<4){
     pad(pick(['#d9b646','#c5c562','#e7b84f']),x,z,36,23,.051)
     for(let k=-4;k<5;k++)box(pick(['#efc95c','#caa647','#ddbc4f']),x+k*4,.34,z,2.99,.65,22)
     part('cone','#e6a441',x-13,1.62,z+9,4.6,4.2,4.6)
   }else for(let k=0;k<7;k++)tree(x+rnd()*29-14,z+rnd()*21-10,7+rnd()*9)
 }
 for(const s of [-1,1]){
   for(let i=0;i<32;i++){
     const z=i*7.2-111
     tree(s*(118+rnd()*4),z,6+rnd()*6)
     if(i<16)tree(s*(8+i*7.1),-109-rnd()*4,6+rnd()*6)
   }
   for(let i=0;i<17;i++){
     const x=s*(9+i*6.5)
     tree(x,105+rnd()*5,6+rnd()*5)
     tree(x,river(x)+22+rnd()*4,5+rnd()*7)
   }
   for(let k=0;k<6;k++)tree(s*9,187+k*8)
 }
 pad('#ead6ac',0,191,9,194,.208)
 for(const s of [-1,1]){
   box(timber,s*4.4,2.46,141,.36,.33,55)
   for(let k=0;k<12;k++)box('#893e23',s*4.4,1.45,114+k*5,.57,3.15,.62)
 }
 for(let j=0;j<37;j++)box(j%2?'#ad6631':'#b1733a',0,.77,114+j*1.5,8.93,.9,1.46)
 // Campus gate and courtyard wall.
 for(const s of [-1,1]){
   for(const x of [5,13])box(red,s*x,5.37,101,.85,10.43,.88)
   box(ivory,s*62.3,1.49,101,96.5,2.98,1.24)
   box(slate,s*62.3,3.17,101,97.3,.46,2.03)
   hip(teal,s*10,9.23,101,11,2.5,6)
 }
 box(red,0,10.74,101,17.54,1.64,3.49)
 hip(teal,0,12.32,101,18.7,3.63,8.12)
 sign(0,10.4,103,6.71)
 if(era>=2)for(const s of [-1,1]){
   crown('#d84224',s*4.92,8.13,102.55,1.93,2.59)
   box(gold,s*4.92,6.31,102.55,.27,2.03,.27)
 }
 if(era>=3)for(let j=0;j<3+era;j++){
   const x=((j*3+1)%5-2)*54-1.12,z=(j%4-1.5)*48-5
   box(pick([red,gold,ivory,teal]),x,1,z,2.07,1.09,4.81)
   box(slate,x,1.7,z,1.92,.71,2.99)
   box(ivory,x,2.1,z,1.95,.2,3)
   for(const side of [-1,1])box('#394f4a',x,.55,z+side*1.49,2.22,.83,.91)
 }
 for(let k=0;k<crowd;k++){
   const x=(k%5-2)*54+Math.sin(k*3.7)*2.72,z=Math.sin(k*7.2)*94
   box(slate,x,.71,z,.56,1,.52)
   box(pick(era<2?[deep,slate,timber,ivory]:[gold,ivory,red,teal]),x,1.49,z,.69,.82,.62)
   crown('#efb478',x,2.13,z,.71)
   crown('#362f28',x,2.34,z,.72,.53)
 }
 plots.forEach(({x,z},id)=>{
   X=x;Z=z;seed=(id+25)*321
   pad('#7c9d47',0,0,44.5,38.6,.08)
   pad(rowColors[(id*7+(id>>2))%4],0,0,43.39,37.51,.16)
   if(land[id])building(land[id].type,land[id].level)
   else {
     for(let i=0;i<34;i++){
       const a=rnd()*PI*2,r=7+rnd()*12
       const x=r*Math.sin(a),z=r*.83*Math.cos(a)
       if(i%3===0)crown(pick(['#edecaa','#d8623b','#edc854']),x,.51,z,.76,.83)
       else box('#87a448',x,.19,z,.86,.14,1.52,a)
     }
     for(const s of [-1,1]){
       for(const d of [-1,1]){
         box('#8d5b35',s*20.76,1.03,d*17.51,.49,1.88,.49)
         box(ivory,s*20.76,1.86,d*17.51,.54,.27,.54)
         box('#d2b16d',s*18.52,1.27,d*17.51,4.66,.41,.27)
         box('#d2b16d',s*20.76,1.27,d*15.27,.28,.41,4.54)
       }
     }
   }
   for(const s of [-1,1]){
     for(let k=-1;k<=1;k++)tree(22.11*s,k*10+2,4+rnd()*3.18)
     tree(s*11,-17.9,4.2+rnd()*3)
   }
 })
 for(const [k,parts] of Object.entries(batches)){
   const mesh=new T.InstancedMesh(geo[k],paint,parts.length)
   mesh.castShadow=mesh.receiveShadow=true
   parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
   group.add(mesh)
 }
 scene.add(group)
 return ()=>{scene.remove(group);group.children.forEach(m=>m.dispose())}
}

function pinsFor(canvas,onSelect){
 const layer=document.createElement('div')
 layer.style.cssText='position:absolute;overflow:hidden;pointer-events:none;isolation:isolate'
 layer.innerHTML=`<style>
 .rw-pin-board [data-rw-cell]{position:absolute;left:0;top:0;padding:0;display:flex;gap:3px;align-items:center;justify-content:center;min-width:27px;min-height:27px;border-radius:50%;border:1px solid #fff8dcaa;box-shadow:0 2px 4px #344b293a;background:#fff9ddca;color:#496235;font-size:17px;line-height:1.05;font-weight:600;cursor:pointer;pointer-events:auto;touch-action:manipulation;white-space:nowrap;transition:background .16s,color .16s,box-shadow .16s}
 .rw-pin-board [data-rw-cell].rw-built{border-radius:6px;color:#fff8d2;background:#194841ec;border-color:#fff2afcb;padding:4px 7px;min-height:22px;font-size:11px;letter-spacing:.02em}
 .rw-pin-board [data-rw-cell].rw-built span{font-size:10px;letter-spacing:0;color:#fed988}
 .rw-pin-board [data-rw-cell]:hover,.rw-pin-board [data-rw-cell][aria-pressed=true]{background:#ffe699;color:#5f3815;box-shadow:0 1px 5px #303b1f43,0 0 0 2px #a06b2f;z-index:2}
 .rw-pin-board [data-rw-cell][aria-pressed=true] span,.rw-pin-board [data-rw-cell]:hover span{color:#753e12}
 .rw-pin-board [data-rw-cell][hidden]{display:none}
 .rw-pin-board [data-rw-cell]:active{filter:brightness(.91)}
 .rw-pin-board [data-rw-cell]:focus-visible{outline:2px solid #8e3518;outline-offset:2px}
 @media(max-width:800px),(max-height:510px){
  .rw-pin-board [data-rw-cell]{font-size:15px;min-width:23px;min-height:23px}
  .rw-pin-board [data-rw-cell].rw-built{font-size:10px;gap:2px;padding:3px 4px;min-height:19px}
  .rw-pin-board [data-rw-cell].rw-built span{font-size:9px}
 }
 </style>`
 layer.className='rw-pin-board'
 const pins=plots.map(({code},i)=>{
   const b=document.createElement('button')
   b.type='button';b.dataset.rwCell=String(i)
   b.onclick=e=>{e.stopPropagation();onSelect(i)}
   layer.append(b);return b
 })
 canvas.after(layer)
 const update=(land,selected)=>{
   pins.forEach((b,i)=>{
     const item=land[i],label=item?names[item.type]+' · '+item.level+'级':'空地'
     b.title=plots[i].code+' · '+label
     b.setAttribute('aria-label',b.title)
     b.setAttribute('aria-pressed',String(selected===i))
     b.classList.toggle('rw-built',!!item)
     b.innerHTML=item?names[item.type]+'<span>'+['','Ⅰ','Ⅱ','Ⅲ'][item.level]+'</span>':'＋'
   })
 }
 const move=(i,x,y,hide=false)=>{
   const b=pins[i]
   b.hidden=hide
   b.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-50%)'
 }
 const fit=(w,h)=>Object.assign(layer.style,{top:canvas.offsetTop+'px',left:canvas.offsetLeft+'px',width:w+'px',height:h+'px'})
 return {layer,move,fit,update}
}

function flatMap(pins){
 const canvas=document.createElement('canvas')
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
 pins.layer.prepend(canvas)
 const ctx=canvas.getContext('2d')
 const colors=['#427676','#ac5230','#377566','#c67846','#8a5a47','#d67145','#dc944d','#387891','#5a8b89']
 let startX=0,startY=0,sx=1,sy=1
 function draw(w,h,rect,land,selected,era){
   const ratio=Math.min(devicePixelRatio||1,1.6)
   canvas.width=w*ratio;canvas.height=h*ratio
   ctx.scale(ratio,ratio)
   const fill=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
   const ellipse=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*PI);ctx.fill()}
   const unit=Math.min(rect.w/4,rect.h/3.65)
   sx=unit;sy=unit*.90;startX=rect.cx-2*sx;startY=rect.cy-2*sy
   fill('#8eb961',0,0,w,h)
   for(let i=0;i<850;i++){
     const x=(i*153.43)%w,y=(i*i*1.137)%h,r=sx*(.052+.05*(i%6)/6)
     ellipse(foliage[i%8],x,y,r,r)
   }
   for(const outer of [true,false])for(let x=0;x<w;x+=6){
     const y=startY+sy*(4.49+.15*Math.sin(x/sx))
     if(outer)ellipse('#eed092',x,y,.39*sx,.39*sy)
     else ellipse('#66b2aa',x,y,.34*sx,.34*sy)
   }
   fill(era<3?'#d7b47a':'#aca386',startX-5,startY-5,4*sx+10,4*sy+10)
   plots.forEach((_,id)=>{
     const x=startX+sx*(id%4+.5),y=startY+sy*((id>>2)+.5),item=land[id]
     const box=(color,a,b,d,e)=>fill(color,x+a*sx,y+b*sy,d*sx,e*sy)
     box(id===selected?'#ffdf76':'#eedda3',-.445,-.445,.89,.89)
     box(rowColors[id%4],-.41,-.41,.82,.82)
     for(const side of [-1,1])for(let k=0;k<4;k++)ellipse(foliage[(k+id)%8],x+side*.38*sx,y+(-.32+k*.2)*sy,sx*.047,sy*.06)
     if(item){
       const c=colors[item.type]
       if(item.type===5){
         ellipse(c,x,y-3,.32*sx,.28*sy);ellipse('#5d964b',x,y-3,.26*sx,.2*sy)
       }else{
         const ht=.16+.05*item.level
         box(ivory,-.26,-ht,.52,ht+.14)
         box(c,-.3,-ht-.02,.60,.16)
         for(let k=0;k<4;k++)box(deep,-.215+k*.12,.16-ht,.07,.08)
         box(timber,-.04,.02,.08,.12)
       }
     }
     pins.move(id,x,y+(item ? .263 : 0)*sy)
   })
 }
 function hit(x,y){
   const i=Math.floor((x-startX)/sx),j=Math.floor((y-startY)/sy)
   return i>=0&&j>=0&&i<4&&j<4?j*4+i:-1
 }
 return {draw,hit}
}

export function rewindWorld(canvas,onSelect){
 const pins=pinsFor(canvas,onSelect)
 let engine,flat,scene,cam,sun,geo,mat,trim,bar,accent,clearScene
 let w=0,h=0,rect,disposed=false,frame=0,selected=-1,hover=-1
 let era=0,land=blank(),key=''
 const listeners=new AbortController(),signal=listeners.signal
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const base={a:.344,p:.784,zoom:1}
 const target={...base},view={...base},touches=new Map()
 const vector=new T.Vector3(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.29)
 const oldTouch=canvas.style.touchAction,oldCursor=canvas.style.cursor
 canvas.style.touchAction='none';canvas.style.cursor='grab'
 try{
   engine=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
   engine.setPixelRatio(Math.min(1.55,devicePixelRatio||1))
   engine.shadowMap.enabled=true;engine.shadowMap.type=T.PCFShadowMap
   engine.shadowMap.autoUpdate=false
   cam=new T.OrthographicCamera(-130,130,130,-130,1,1200)
   scene=new T.Scene();scene.background=new T.Color('#9dc977')
   scene.fog=new T.Fog('#efe4c7',543,842)
   sun=new T.DirectionalLight(0xffe5ab,2.53)
   sun.position.set(-177,234,138);sun.castShadow=true
   const size=Math.min(canvas.clientWidth<=720?1024:2048,engine.capabilities.maxTextureSize)
   sun.shadow.mapSize.set(size,size)
   Object.assign(sun.shadow.camera,{left:-192,right:192,top:183,bottom:-183,near:8,far:636})
   sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.109;sun.shadow.bias=-.00008;sun.shadow.radius=2.4
   scene.add(new T.HemisphereLight(0xfff8ee,0xd4e4f5,1.78),sun)
   geo=palette();mat=new T.MeshLambertMaterial({flatShading:true,side:T.DoubleSide})
   trim=new T.Group()
   bar=new T.BoxGeometry()
   accent=new T.MeshBasicMaterial({color:0xffda5f})
   for(const sign of [-1,1]){
     const edge=new T.Mesh(bar,accent)
     edge.scale.set(45,.51,1.23);edge.position.set(0,.47,sign*19)
     const rail=new T.Mesh(bar,accent)
     rail.scale.set(1.21,.51,39.1);rail.position.set(sign*21.95,.47,0)
     trim.add(edge,rail)
   }
   scene.add(trim)
 }catch{
   engine?.dispose();engine=null;flat=flatMap(pins)
 }
 function request(){if(!frame&&!disposed)frame=requestAnimationFrame(draw)}
 function draw(){
   frame=0
   if(disposed||!rect)return
   if(flat){flat.draw(w,h,rect,land,selected,era);return}
   for(const k of Object.keys(target)){
     if(touches.size||reduced.matches||Math.abs(view[k]-target[k])<.002)view[k]=target[k]
     else{view[k]+=(target[k]-view[k])*.237;request()}
   }
   const {a,p,zoom}=view,s=Math.sin(a),c=Math.cos(a),sp=Math.sin(p),cp=Math.cos(p)
   const dx=Math.abs(c)*217+Math.abs(s)*194,dz=Math.abs(s)*217+Math.abs(c)*194
   const scale=Math.max(.11,Math.min(rect.w/dx,rect.h/(dz*sp+16*cp)))*zoom
   const focus=plots[selected],q=focus?clamp((zoom-1)*.87,0,1):0
   const x=(focus?.x||0)*q,z=(focus?.z||0)*q
   cam.left=-rect.cx/scale;cam.right=(w-rect.cx)/scale;cam.top=rect.cy/scale;cam.bottom=-(h-rect.cy)/scale
   cam.position.set(x+s*450*cp,450*sp+4,z+c*450*cp)
   cam.lookAt(x,4,z);cam.updateProjectionMatrix();cam.updateMatrixWorld()
   const current=plots[hover]||focus
   trim.visible=!!current
   if(current)trim.position.set(current.x,0,current.z)
   accent.color.set(plots[hover]&&hover!==selected?0xfff2b3:0xffd657)
   engine.render(scene,cam)
   plots.forEach(({x,z},i)=>{
     const front=land[i]?13:0
     vector.set(x+front*s,land[i]?2.4:1,z+front*c).project(cam)
     const px=w*(1+vector.x)/2,py=h*(1-vector.y)/2
     pins.move(i,px,py,px<8||px>w-8||py<8||py>h-8)
   })
 }
 function resize(){
   if(disposed)return
   w=Math.max(1,canvas.clientWidth);h=Math.max(1,canvas.clientHeight)
   const style=getComputedStyle(canvas)
   function margin(side,fallback){
     const n=parseFloat(style.getPropertyValue('--rw-'+side))
     return Number.isFinite(n)?Math.max(0,n):fallback
   }
   const top=margin('top',Math.min(89,h*.137)),bottom=margin('bottom',Math.min(103,h*.151))
   const left=margin('left',12),right=margin('right',12)
   rect={cx:(w+left-right)/2,cy:(h+top-bottom)/2,w:Math.max(36,w-left-right),h:Math.max(36,h-top-bottom)}
   pins.fit(w,h);engine?.setSize(w,h,false)
   request()
 }
 function update(state,id){
   if(disposed)return
   selected=Number.isInteger(id)&&plots[id]?id:-1
   hover=-1
   land=state.land??blank()
   era=Math.max(0,periods.filter(y=>state.year>=y).length-1)
   const crowd=Math.min(80,Math.round(Math.sqrt(Math.max(0,state.students||0))*1.68))
   const stamp=era+'|'+crowd+'|'+land.map(v=>v?v.type+'.'+v.level:'-').join('|')
   if(stamp!==key&&engine){
     clearScene?.()
     clearScene=compose(scene,geo,mat,land,era,crowd)
     engine.shadowMap.needsUpdate=true
     key=stamp
   }
   pins.update(land,selected)
   resize()
 }
 function hit(e){
   const r=canvas.getBoundingClientRect()
   const x=e.clientX-r.left,y=e.clientY-r.top
   if(flat)return flat.hit(x,y)
   ray.setFromCamera(new T.Vector2(x*2/w-1,1-y*2/h),cam)
   if(!ray.ray.intersectPlane(plane,vector))return -1
   return plots.findIndex(v=>Math.abs(vector.x-v.x)<24.2&&Math.abs(vector.z-v.z)<21.5)
 }
 const drag={a:0,p:0,x:0,y:0,moved:false}
 function bind(name,handler){canvas.addEventListener(name,handler,{signal,passive:false})}
 function separation(){
   const [a,b]=touches.values()
   return Math.max(5,Math.hypot(a.x-b.x,a.y-b.y))
 }
 bind('pointerdown',e=>{
   if(touches.size>=2)return
   canvas.setPointerCapture(e.pointerId)
   const point={x:e.clientX,y:e.clientY}
   touches.set(e.pointerId,point)
   Object.assign(drag,point,{a:view.a,p:view.p,moved:touches.size>1})
   Object.assign(target,view)
   hover=-1;canvas.style.cursor='grabbing';request()
 })
 bind('pointermove',e=>{
   if(!touches.size){
     if(e.pointerType==='mouse'){
       const id=hit(e)
       if(id!==hover){hover=id;canvas.style.cursor=id>=0?'pointer':'grab';request()}
     }
     return
   }
   const pt=touches.get(e.pointerId)
   if(!pt)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.moved&&Math.hypot(dx,dy)<5)return
   drag.moved=true
   if(flat)return
   if(touches.size===2){
     const old=separation()
     pt.x=e.clientX;pt.y=e.clientY
     target.zoom=clamp(target.zoom*separation()/old,1,3.17)
   }else{
     target.a=drag.a-dx*.008
     target.p=clamp(drag.p+dy*.005,.59,1.475)
   }
   request()
 })
 function release(e){
   if(!touches.has(e.pointerId))return
   const tap=!drag.moved&&e.type==='pointerup'&&e.button===0
   touches.delete(e.pointerId)
   if(touches.size)Object.assign(drag,{a:view.a,p:view.p},touches.values().next().value)
   canvas.style.cursor='grab'
   if(tap){
     const id=hit(e)
     if(id>=0)onSelect(id)
   }
 }
 bind('pointerup',release);bind('pointercancel',release);bind('lostpointercapture',release)
 bind('pointerleave',()=>{hover=-1;request()})
 bind('wheel',e=>{
   e.preventDefault()
   target.zoom=clamp(target.zoom*Math.exp(-e.deltaY*.001),1,3.17);request()
 })
 bind('contextmenu',e=>e.preventDefault())
 bind('webglcontextrestored',()=>{if(engine){engine.shadowMap.needsUpdate=true;request()}})
 function control(action){
   if(action==='reset')Object.assign(target,base)
   if(action==='orbit')target.a+=half
   if(action==='plus'||action==='minus')target.zoom=clamp(target.zoom*(action==='plus'?1.34:1/1.34),1,3.17)
   request()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(canvas)
 resize()
 function dispose(){
   if(disposed)return
   disposed=true;listeners.abort();observer.disconnect();cancelAnimationFrame(frame)
   canvas.style.touchAction=oldTouch;canvas.style.cursor=oldCursor
   pins.layer.remove();clearScene?.()
   if(geo)for(const g of Object.values(geo))g.dispose()
   bar?.dispose();accent?.dispose();mat?.dispose();sun?.shadow?.dispose()
   engine?.dispose();engine?.forceContextLoss()
 }
 return {update,control,dispose,get flat(){return !!flat}}
}
