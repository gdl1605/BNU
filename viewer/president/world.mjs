import {schoolName} from './university.mjs'
import {landmarks} from './assets.mjs'
import {flagstaff} from './national-flag.mjs'
import * as T from 'three'
// The management map is a miniature, restaged around the central plaza.
export const lots=[
  [0,-5,72,45,28], [84,-43,43,58,37], [8,-105,62,52,28],
  [-83,-80,59,31,16], [144,4,48,28,21], [-141,-5,62,99,4],
  [-112,78,77,44,22],[-53,141,55,35,12],[81,73,56,52,5],[0,63,58,56,6]
]
const pi=Math.PI,rad=pi/2
const V=T.Vector3
export async function landscape(world){
 // Networking can overlap construction of the local, instanced campus.
 const models=landmarks()
 let seed=157
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(random()*a.length)]
 const batch={}, dummy=new T.Object3D()
 const geometries={box:new T.BoxGeometry(), crown:new T.DodecahedronGeometry(.5,0),round:new T.CylinderGeometry(.5,.5,1,32),pine:new T.CylinderGeometry(.09,.5,1,9),stem:new T.CylinderGeometry(.32,.5,1,6),rock:new T.IcosahedronGeometry(.5)}
 const white='#fff6df',slate='#495e6a',glass='#417087',brick='#bf6142',pave='#e5d3ad',lawn='#91bb62',jade='#226b56'
 // Keep seasonal and illuminated details in their original batches.
 const trees=[],lamps=[],panes=[],roofs=[],lawns=[]
 function form(kind,c,x,y,z,w,h,d,r=0,tilt=0){
   const arr=batch[kind]??=[]
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(tilt,r,0,'YXZ')
   dummy.updateMatrix()
   const m=dummy.matrix.clone()
   if(kind==='box'){
     if(['#92bd70','#acbfaa','#a8be80','#c7cb72',lawn,'#558840','#6b9d54'].includes(c))lawns.push(arr.length)
     if(c==='#b0bab2'||(h===.58&&c===white))roofs.push(arr.length)
     if((c===glass||c==='#386079'||c==='#488397'||c==='#548595')&&h>=2)panes.push(m)
     if(c==='#fff2b5'||c==='#fff3b7')lamps.push(m)
   }
   arr.push([m,new T.Color(c)])
 }
 const box=(...p)=>form('box',...p)
 const cyl=(c,x,y,z,r,h,d=r)=>form('round',c,x,y,z,2*r,h,2*d)
 const pad=(x,z,w,d,c=pave,y=.13)=>box(c,x,y-.09,z,w,.18,d)
 const orb=(c,x,y,z,r,h=r,d=r)=>form('crown',c,x,y,z,r,h,d,random()*pi)
 const hedge=(x,z,w,d,h=1.1,c='#558840')=>box(c,x,h*.5+.12,z,w,h,d)
 const shadows=[]
 function shadow(x,z,w,d){shadows.push([x,z,w,d])}
 function tree(x,z,r=2.9+random()*1.7,autumn=random()){
   const fir=autumn<.12
   const palette=autumn>.82?['#f3a736','#f8be38','#e7a326','#e08333','#df7736']:autumn>.62?['#b8bf47','#d9cc54','#edb83e','#edbd4a']:autumn<.3?['#2b7354','#237356','#3f8453']:['#92b640','#729e46','#62973e','#5ba250','#85ad3f','#aabd4b']
   const hue=pick(palette),h=r*(1.45+random()*.5)
   shadow(x,z,r*3.4,r*3)
   form('stem','#78533b',x,h*.45,z,r*.18,h*.87,r*.18)
   if(fir){
     for(let i=0;i<3;i++)form('pine',i===0?jade:i===1?'#358259':'#529358',x,h*(.72+.33*i),z,(1.6-i*.26)*r,r*1.65,(1.6-i*.26)*r)
   }else{
     trees.push([batch.crown?.length||0,autumn])
     orb(hue,x,h,z,r*1.82,r*2.1,r*1.75)
     for(let a=0;a<3;a++){
       const phi=a*2.09+random()
       orb(a===1?pick(palette):hue,x+Math.sin(phi)*r*.62,h-r*(.21+.3*random()),z+Math.cos(phi)*r*.62,1.44*r,r*1.46,r*1.4)
     }
   }
 }
 function row(x,z,dx,dz,n,r=3.4,aut){
   for(let i=0;i<n;i++)tree(x+i*dx+random()*.7,z+i*dz+random()*.7,r*(.78+random()*.4),aut)
 }
 // Roadways, paved edges and pedestrian crossings
 pad(0,0,2100,2100,'#acbfaa',-.14)
 pad(.5,15,387,344,'#92bd70',-.04)
 function road(x,z,len,w,v=false){
   const grid=(off,along,width,depth,hue,h)=>pad(x+(v?off:along),z+(v?along:off),v?width:depth,v?depth:width,hue,h)
   grid(0,0,w+4,len,'#e6dabc',.04);grid(0,0,w,len,'#899696',.08)
   for(const dir of [-1,1])grid(dir*(w/2-.45),0,.22,len,'#fff4d4',.105)
   for(let i=2;i<len;i+=8)grid(0,i-len*.5,.24,4,'#f4eacf',.117)
 }
 for(const x of [-185,-48,48,186]) road(x,15,452,9,true)
 for(const z of [-148,-54,38,110,179])road(.5,z,501,9)
 for(const x of [-185,-48,48,186])for(const z of [-148,-54,38,110,179]){
   pad(x,z,13,13,'#899696',.14)
   for(let i=-3;i<=3;i++)for(const dir of [-1,1]){
     pad(x+dir*8,z+i,2.6,.54,white,.17)
     pad(x+i,z+dir*8,.54,2.6,white,.17)
   }
 }
 function lamp(x,z){
   box('#354a44',x,2.15,z,.23,4.3,.23)
   box('#374f51',x,4.38,z,.9,.16,.9)
   box('#fff2b5',x,4.76,z,.68,.67,.68)
   form('pine','#263e3f',x,5.2,z,1.1,.42,1.1)
 }
 function seat(x,z){
   box('#a3582f',x,.81,z,3.45,.28,1.12);box('#c97c37',x,1.36,z-.56,3.5,.69,.23)
   for(const s of [-1,1])box('#43505a',x+s*1.27,.45,z,.24,.79,.88)
 }
 function car(x,z,r,long=false){
   const hue=long?'#e7a53b':pick(['#d44829','#f7efe4','#6baaba','#ead24c','#f6faf1','#294c69','#357695'])
   if(Math.abs(x)>242)return
   const d=long?9:4.6
   const unit=(c,dx,y,dz,w,h,l)=>box(c,x+dx*Math.cos(r)+dz*Math.sin(r),y,z+dz*Math.cos(r)-dx*Math.sin(r),w,h,l,r)
   unit(hue,0,.88,0,2.15,1.03,d);unit('#344f5d',0,long?1.96:1.52,0,1.98,long?1.32:.7,long?d-.2:2.82)
   unit(hue,0,long?2.68:1.93,0,2.07,.22,long?d:2.45)
   for(const s of [-1,1]){
     unit('#fff3b7',s*.73,.94,d/2,.56,.32,.12)
     for(const f of [-1,1])unit('#334344',s, .58,f*(d*.31),.34,.87,.85)
     if(long)for(let i=-3;i<4;i+=1.4)unit(hue,s,2,i,.14,1.23,.14)
   }
 }
 for(const z of [-148,-54,38,110,179])for(let i=-280;i<300;i+=22){
   if(Math.abs(Math.abs(i)-48)<12||Math.abs(Math.abs(i)-185)<13)continue
   if(random()>.64)car(i,z+(i%4===0?2.25:-2.25),rad,random()>.90)
   if(Math.abs(i)>22&&Math.abs(i)<244)lamp(i,z+5.45)
 }
 for(const x of [-185,-48,48,186])for(const z of [-117,-83,-32,12,58,89,138,161]){
   if(random()>.35)car(x+pick([2.08,-2.08]),z,0,random()>.92)
   lamp(x-5.35,z)
 }
 // Hipped tile roofs with ridges, regular façades, steps, awnings and rooftop plant
 const roofGeometry=new T.BufferGeometry()
 roofGeometry.setAttribute('position',new T.Float32BufferAttribute([
 -.5,0,.5, .5,0,.5, .33,1,0, -.5,0,.5, .33,1,0,-.33,1,0,
 .5,0,.5, .5,0,-.5, .33,1,0,
 .5,0,-.5,-.5,0,-.5,-.33,1,0, .5,0,-.5,-.33,1,0,.33,1,0,
 -.5,0,-.5,-.5,0,.5,-.33,1,0],3))
 roofGeometry.computeVertexNormals();geometries.roof=roofGeometry
 function house(x,z,w,d,n,wall,roof,style=0){
   const h=n*3.45+1, face=z+d*.5
   shadow(x,z,w*1.66,d*2.1)
   box(wall,x,h*.5,z,w,h,d)
   box('#c1a487',x,.75,z,w+.52,1.4,d+.5)
   const cols=Math.max(3,Math.round(w/3.55))
   for(let i=0;i<n;i++){
     const y=i*3.45+2.46
     for(const s of [-1,1]){
       if(style===1||style===3)box(white,x,y-1.43,z+s*d/2,w+.54,.42,.6)
       for(let j=0;j<cols;j++){
         const X=x+w*((j+.5)/cols-.5)
         const c=pick([glass,glass,'#386079','#488397','#548595'])
         box(c,X,y,z+s*(d*.5+.045),w/cols*(style===1?.85:.6),2.12,.16)
         if(style!==2)box(white,X,y-1.1,z+s*(d*.5+.2),w/cols*.73,.22,.47)
       }
       for(let v=-d/2+2;v<d*.5-.9;v+=3.6)box(glass,x+s*w/2,y,z+v,.21,2.15,2.01)
     }
   }
   box(white,x,h+.04,z,w+1,.58,d+1)
   if(roof){
     const rh=Math.min(4,d*.25)
     form('roof',roof,x,h+.29,z,w+2,rh,d+2)
     box(roof,x,h+.33+rh,z,.68*w,.48,.64)
   }else{
     box('#b0bab2',x,h+.41,z,w-.55,.18,d-.45)
     box('#e4d6bc',x+w*.19,h+1.32,z,w*.24,2.3,d*.42)
     box(white,x+w*.19,h+2.56,z,w*.24+.6,.22,d*.42+.6)
     for(let v=0;v<3;v++)box('#718b95',x-w*.27+v*2.6,h+.92,z,1.95,.94,3.22)
   }
   if(style===2)return
   box(glass,x,2.34,face+.16,6,4.4,.42)
   box(white,x,4.61,face+1,8,.57,3.7)
   for(const s of [-1,1])box(white,x+s*3.53,2.3,face+2.4,.48,4.51,.48)
   for(let i=1;i<=3;i++)box('#d4c6b2',x,.24+i*.13,face+2.8-i*.56,9,.36+i*.22,3.3)
 }
 const tiles=['#b85233','#d06a45','#b75839','#44786e','#426781']
 // Original campus seed after the retired outer districts.
 seed=2465476695
 // Main building and axis through Jingshi Square
 pad(0,-5,79,56); pad(0,26,42,14,'#dbcaae')
 for(const x of [-39,39]){
   row(x,-43,0,7.6,10,3.25)
   row(x,48,0,8.55,7,4.32,.87)
   for(const z of [54,74,94])hedge(x*.77,z,2.4,15,1.3)
   row(x*.62,48,0,8.65,7,2.73,.04)
 }
 for(let i=0;i<5;i++)box('#f0dfc3',0,.29+i*.22,20-i*.8,25,.3+i*.38,4.5)
 for(const x of [-23,23]){
   pad(x,26,19,6,lawn,.18);hedge(x,26,18,4.8,.91)
   for(let i=0;i<22;i++)orb(pick(['#e6583a','#f9be32']),x+random()*17-8.5,1.24,24+4*random(),1.4,1.35,1.3)
 }
 pad(0,74,37,68,'#eddcbb');pad(0,72,70,9)
 for(let i=-2;i<=2;i++)pad(i*7,74,.26,68,'#cbb898',.18)
 for(let i=0;i<8;i++)pad(0,47+8*i,36,.21,'#cbb898',.18)
 for(const r of [16,14.5,13,11])cyl(r===16?'#cca984':r===13?'#cbba9b':'#ffedc8',0,.26+(16-r)*.02,70,r,.15)
 cyl('#faf1d0',0,.55,70,9,.63);cyl('#649563',0,.92,70,8.15,.19)
 for(let i=0;i<42;i++)orb(i%2?'#df4430':'#f37538',Math.cos(i*.15)*7,1.25,70+Math.sin(i*.15)*7,1.9,1.5)
 // A bronze bell monument
 cyl('#f6e8cd',0,1.3,70,4.1,1.4);cyl('#586357',0,2.18,70,3.2,.53)
 form('pine','#926531',0,4.8,70,5.5,5,5.5);cyl('#ddb659',0,2.8,70,2.85,.52)
 for(const s of [-1,1])box('#785735',s*3.1,5.8,70,.57,7.2,.86)
 box('#9d7034',0,9.3,70,7.7,.77,1.2)
 flagstaff(box,cyl,orb)
 for(const x of [-13,13])for(const z of [51,89,100]){seat(x,z);lamp(x+2.8,z)}
 // Modern library
 pad(84,-43,57,78)
 house(84,-52,32,26,10,'#efdcbd',null,1)
 house(84,-27,46,23,5,'#f4dcad',null,1)
 for(const s of [-1,1]){
   box('#f4e3be',84+s*14,20,-38,3.2,39,3)
   box('#d9b485',84+s*20,10,-27,3,20,22)
   row(84+s*26,-79,0,9,9,3)
 }
 box('#427481',84,10,-15,14,20,2);box(white,84,17,-13,20,2.9,3)
 for(let i=-3;i<=3;i++)box('#f7f1e2',84+i*2.15,9.8,-13.8,.4,19,.5)
 house(84,-52,36,29,1,'#e8d1a7',null,2)
 pad(84,13,13,35);row(73,0,0,7,5,3.6,.86);row(95,0,0,7,5,3.2)
 for(const x of [66,103]){hedge(x,12,7,26,1);row(x,1,0,7.5,4,3.7)}
 // Academy, science buildings and Faculty of Education
 pad(8,-104,71,65);pad(-83,-80,69,40)
 row(-116,-99,0,6.4,6,3.3,.94)
 row(-115,-110,8,0,8,4.5)
 row(-39,-137,0,8,10,3.4)
 row(-33,-64,7,0,12,3.1,.83)
 row(-40,-40,8,0,10,3.5)
 house(-154,-107,42,18,4,'#edc79e',tiles[2])
 house(-78,-128,46,16,4,'#c36a4d',tiles[0])
 row(60,-94,9,0,13,4.5)
 house(103,-121,68,18,4,'#dcc198',tiles[3])
 house(150,-80,43,18,4,'#da9467',tiles[4])
 house(147,-33,48,13,4,'#df9766',tiles[1])
 pad(145,3,60,43)
 house(144,-2,48,17,5,'#bf6445',tiles[2],3)
 house(144,5,14,19,6,'#f2cc96',tiles[0],1)
 for(const x of [118,171])row(x,-39,0,7.8,10,3.35)
 row(119,26,7,0,8,3.8,.93)
 pad(-77,-11,39,70)
 for(const z of [-33,7])house(-76,z,31,15,3,'#edba8a',tiles[3],3)
 row(-97,-41,0,7,11,3.55); row(-57,-44,0,7.4,11,3.14)
 // Dormitories and café
 pad(-110,76,98,57)
 for(const z of [64,91]){
   house(-112,z,76,13,5,'#d58156',tiles[0],3)
   row(-151,z+10,8,0,10,2.72)
 }
 row(-61,49,0,7,8,3.39,.85)
 row(-167,46,0,8,8,4.7)
 pad(-53,141,66,47)
 house(-53,140,53,27,2,'#e9aa66',tiles[1])
 for(let i=-8;i<=8;i++)box(i%2?white:'#e55f3e',-53+i*2.85,4,155,2.85,.56,3.1,0,.19)
 row(-87,122,0,8,6,3.75);row(-81,168,7,0,10,3.36)
 for(let i=0;i<3;i++)house(-143,124+i*19,52,11,3,'#e3b7a2',tiles[2])
 for(let i=0;i<2;i++)house(127,129+i*29,75,16,4,'#e5b689',tiles[4])
 for(const x of [22,57])row(x,125,0,7,7,3.58,.91)
 pad(0,144,20,56)
 for(let i=-1;i<2;i++)hedge(0,148+i*18,3,12,1.2)
 for(const x of [-12,12])row(x,121,0,7,8,3.25)
 // Running track and football pitch
 const stadiumX=-141
 function oval(w,d,c,y){
   const length=d-w-8
   pad(stadiumX,-9,w,length,c,y)
   for(const s of [-1,1])cyl(c,stadiumX,y-.08,-9+s*length/2,w/2,.16)
 }
 pad(stadiumX,-9,72,83,'#6b9d54')
 oval(62,101,'#db593b',.18)
 for(let j=0;j<5;j++){
   oval(61-j*2.65,100-j*2.65,'#ffe9c0',.21+j*.03)
   oval(60.66-j*2.65,99.66-j*2.65,'#d95b40',.226+j*.03)
 }
 oval(48,87,'#519656',.39)
 for(let i=0;i<10;i++)pad(stadiumX,-34+5.6*i,36,6,i%2?'#6cb762':'#59aa5b',.413)
 for(const s of [-1,1]){
   pad(stadiumX+s*17,-9,.27,54,white,.44)
   pad(stadiumX,-9+27*s,34,.26,white,.44)
   pad(stadiumX,-9+20*s,21,.27,white,.44)
   for(const q of [-1,1]){
     pad(stadiumX+10.5*q,-9+23.5*s,.27,7,white,.44)
     box(white,stadiumX+4*q,1.74,-9+27*s,.25,2.72,.25)
   }
   box(white,stadiumX,3.11,-9+27*s,8.25,.22,.24)
 }
 cyl(white,stadiumX,.46,-9,6.4,.05);cyl('#63af5c',stadiumX,.49,-9,6.12,.04)
 pad(stadiumX,-9,34,.3,white,.53)
 for(let i=0;i<6;i++)box(i%2?'#9bc6be':'#478888',-171-i,1+i*.43,-8,1.3,1.6+i*.86,51)
 box(white,-177,8,-8,9,.7,54,0)
 for(const z of [-28,-14,0,16])box('#728e84',-179,4,z,.5,8,.5)
 row(-104,-46,0,8,10,3.4)
 // Peony garden with footpaths, water, pavilion and flower beds
 pad(81,74,54,49,'#c7cb72')
 cyl(pave,82,.16,74,23,.15,22)
 cyl('#609245',82,.26,74,20.8,.12,19.8)
 cyl('#eadbb0',82,.35,74,13.7,.15,12.7)
 cyl('#42a8ab',82,.44,74,12.7,.12,11.7)
 pad(82,73,4.2,57,pave,.64)
 for(let i=0;i<34;i++){
   const a=i*.185, x=82+17*Math.cos(a),z=74+16.6*Math.sin(a)
   if(Math.abs(x-82)<3)continue
   orb('#49884f',x,1.42,z,5,2.7,5)
   for(let j=0;j<5;j++)orb(pick(['#fa8b84','#f4b9b2','#fc5f75','#fff1b2']),x+random()*3-1.5,2.3+random()*.52,z+random()*2-1,1.26)
 }
 for(const x of [78,86])for(const z of [70,78])box('#a74629',x,3.45,z,.68,5.68,.68)
 cyl(white,82,.83,74,6,.64); form('pine','#266258',82,7.7,74,16,4.44,16)
 form('pine','#276b65',82,10,74,10,3.6,10)
 orb('#efa642',82,12,74,1.4)
 for(const x of [56,108])row(x,50,0,8.2,7,3.76)
 for(const z of [49,99])row(62,z,7,0,7,3.45)
 for(let i=0;i<3;i++)house(147,50+i*21,47,11,3,'#cb845f',tiles[3])
 row(173,44,0,7,9,3.44,.88)
 // A readable, stylised entry at the miniature scale
 box('#2c606e',0,10,10.4,49,20,4)
 for(let t=-7;t<=7;t++){
   box('#f9dca8',t*3.2,10,12.48,.49,20,.35)
   if(t%2===0)box('#ffeacc',t*3.2,10,15.32,1.33,21,1.36)
 }
 for(let i=0;i<5;i++)box('#f6d9ab',0,4+i*3.54,12.56,49,.43,.46)
 box('#f1d9ab',0,21,14,49,3.7,6)
 box('#fff9da',0,23.1,14,53,.76,8)
 box('#c99554',0,22.52,14,52,.45,7.5)
 box('#e1bc8e',0,6.1,15,20,1.12,6)
 box('#fff1d6',0,6.84,15,21,.38,7)
 const text=document.createElement('canvas')
 text.width=1024;text.height=128
 const sign=text.getContext('2d')
 sign.fillStyle='#924022';sign.font='bold 116px KaiTi,serif';sign.textBaseline='middle'
 sign.textAlign='center'
 Array.from(schoolName).forEach((c,i)=>sign.fillText(c,512+(i-1.5)*197,66))
 const tex=new T.CanvasTexture(text);tex.colorSpace=T.SRGBColorSpace
 const title=new T.Mesh(new T.PlaneGeometry(23.8,2.63),new T.MeshBasicMaterial({map:tex,transparent:true}))
 title.position.set(0,20.57,17.1);world.add(title)
 row(-178,-63,7.9,0,16,3.15)
 row(-110,-163,9,0,31,4.9)
 row(-181,-147,0,8,11,4.1)
 row(-11,-185,8,0,25,5.2)
 row(-37,-170,0,8,4,4.1)
 row(56,-142,0,9,6,4.2)
 row(55,-84,0,7.9,15,3.68)
 row(-171,-87,7,0,7,3.7)
 row(-123,-68,0,6,3,4.1)
 row(-122,-135,0,8,7,3.32)
 row(-175,52,5.4,0,23,3.12)
 row(-97,123,0,7,7,4.8)
 row(177,-143,0,8,12,4.25)
 row(116,-109,8,0,8,3.55,.1)
 row(-182,122,0,7,8,3.65)
 for(const x of [69,75,81])hedge(x,-4,3.6,4.1)
 for(const z of [121,141,161]){
   pad(70,z,23,17,'#a76146')
   pad(70,z,21,14,white,.21)
   pad(70,z,20.5,13.5,'#398b82',.24)
   pad(70,z,.25,15,white,.32)
   cyl(white,70,.31,z,2.32,.12);cyl('#56a99b',70,.4,z,2.07,.13)
   for(const i of [-1,1]){
     pad(70+8.2*i,z,4.45,5.12,'#d88450',.33)
     box(white,70+9.7*i,2.56,z,.17,4.7,.2)
     box(white,70+9.7*i,4.9,z,.35,1.52,2.5)
   }
 }
 for(let i=0;i<14;i++){
   const x=stadiumX+random()*29-15,z=-32+random()*50
   box('#1d525d',x,.99,z,.51,.95,.51)
   box(i%2?white:'#bb422b',x,1.85,z,.9,1,.8)
   orb('#724521',x,2.66,z,.72)
 }

 // The perimeter lies beyond the four outer pavements. Leave the streets
 // and pedestrian approaches open on both sides of each gate.
 function wall(side,vertical,limits,entrances){
   const piece=(c,t,y,len,h,d,offset=0)=>{
     if(vertical)box(c,side+offset,y,t,d,h,len)
     else box(c,t,y,side+offset,len,h,d)
   }
   const pillar=(t,big=false)=>{
     const w=big?1.75:1.02,h=big?4.8:2.25
     piece('#c9b698',t,h/2,w,h,w)
     piece('#f5e6c9',t,h,w+.25,.29,w+.25)
     piece('#3d615c',t,h+.25,w+.48,.26,w+.48)
   }
   const span=(a,b)=>{
     if(b<=a)return
     const mid=(a+b)/2
     piece('#b99677',mid,.55,b-a,1.23,.64)
     piece('#ead7b4',mid,1.23,b-a,.21,.84)
     for(const y of [1.48,1.9])piece('#375e56',mid,y,b-a,.12,.19)
     const n=Math.ceil((b-a)/11)
     for(let j=0;j<=n;j++)pillar(a+(b-a)*j/n)
   }
   let last=limits[0]
   for(const t of entrances){
     const major=side===187&&t===0,gap=major?12:8.2
     span(last,t-gap)
     last=t+gap
     if(major){
       for(const sign of [-1,1]){
         pillar(sign*9.4,true)
         piece('#344f48',sign*9.4,.51,2.25,1.1,2.25)
         piece('#bd684a',sign*9.4,2.8,.81,3.44,1.91)
         piece('#fff2b5',sign*7.6,4.14,.68,.87,.68)
         piece('#c68a42',sign*7.6,3.46,.08,.64,.08)
       }
       piece('#71472e',0,5.14,20.9,.65,2.5)
       piece('#1f5752',0,5.6,23.1,.56,3.68)
       piece('#357369',0,6.04,21.2,.42,2.34)
       piece('#22504a',0,6.44,19.7,.44,1.33)
       piece('#c8a65c',0,6.76,20,.2,.5)
       piece('#efdb97',0,5.15,7.8,1.63,2.77)
       piece('#124739',0,5.15,7.56,1.41,2.86)
     }
   }
   span(last,limits[1])
 }
 for(const side of [-193,194])wall(side,true,[-139,170],[-54,38,110])
 wall(-157,false,[-176,177],[-48,48])
 wall(187,false,[-176,177],[-48,0,48])
 pad(0,211,18,59,'#e4dac1',.036)

 // A separate seeded stream keeps all campus plantings and paths intact.
 // The two background batches have no real-time shadows or window lights.
 geometries.city=geometries.box
 geometries.grove=geometries.rock
 const city=(...args)=>form('city',...args)
 const xs=[-996,-868,-740,-612,-484,-356,-250,-185,-48,48,186,251,357,485,613,741,869,997]
 const zs=[-946,-818,-690,-562,-434,-306,-211,-148,-54,38,110,179,241,336,464,592,720,848,976]
 for(const x of xs){
   if(x>=-185&&x<=186){
     city('#a3b1ae',x,-.16,-603,7,.19,784)
     city('#a3b1ae',x,-.16,611,7,.19,740)
   }else city('#a3b1ae',x,-.16,0,8,.19,1992)
 }
 for(const z of zs){
   if(z>=-148&&z<=179){
     city('#a3b1ae',-623,-.13,z,746,.19,7)
     city('#a3b1ae',624,-.13,z,746,.19,7)
   }else city('#a3b1ae',0,-.13,z,1992,.19,8)
 }
 const wallColors=['#c1cdd0','#cbd2cd','#deddd2','#ded8c7','#b8c8cf']
 const leaves=['#819f89','#6f9482','#8ea888','#859f79','#71978a']
 function tower(x,z,width,depth,height,close){
   city(pick(wallColors),x,height/2-.12,z,width,height,depth)
   city('#e0e2da',x,height,z,width+.8,.56,depth+.8)
   if(height>18)city('#b2c1c4',x+width*.13,height+1.5,z,width*.46,3,depth*.58)
   // Broad horizontal bands replace individual panes on background houses.
   if(close)for(let y=3;y<height-1.6;y+=4.6)
     city('#96aeb6',x,y,z,width+.14,1.33,depth+.14)
   shadow(x,z,width*1.58,depth*1.78)
 }
 function cluster(x,z,n,scale){
   for(let i=0;i<n;i++){
     const X=x+(i-(n-1)*.5)*7,Z=z+random()*6-3
     const h=(5+random()*3.2)*scale
     city('#847d68',X,h*.33-.2,Z,.53,h*.66,.53)
     const hue=pick(leaves),angle=random()*pi
     form('grove',hue,X,h*.94,Z,h*1.07,h*1.16,h*1.02,angle)
     if(Math.abs(X)<254&&Math.abs(Z-15)<229)
       form('grove',leaves[(i+2)%leaves.length],X+h*.29,h*.8,Z+h*.17,h*.84,h*.82,h*.8,-angle)
     shadow(X,Z,h*2.6,h*2.3)
   }
 }
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
   const x=(xs[i]+xs[i-1])/2,z=(zs[j]+zs[j-1])/2
   if(x>-185&&x<186&&z>-148&&z<179)continue
   const close=Math.abs(x)<370&&Math.abs(z-15)<330
   const belt=Math.abs(x)<250&&Math.abs(z-15)<225
   const w=xs[i]-xs[i-1],d=zs[j]-zs[j-1]
   const gate=belt&&Math.abs(x)<1&&z>180
   const park=gate||random()<(belt?.70:close?.42:.18)
   if(!park){
     const n=belt||random()<(close?.57:.39)?1:2
     const h=8+random()*(belt?7:close?13:24)
     for(let k=0;k<n;k++){
       const a=x+(k-(n-1)/2)*w*.35+(random()-.5)*w*.13
       const b=z+(random()-.5)*d*.12
       tower(a,b,Math.min(w*.42,22+random()*13),Math.min(d*.38,17+random()*10),h*(k?.69:1),close)
     }
   }
   if(belt){
     // The gate axis remains clear, with a double line of trees either side.
     if(gate){
       for(const s of [-1,1])for(let k=0;k<5;k++)cluster(s*14,194+k*8,1,.97)
     }else{
       for(const s of [-1,1])cluster(x+(random()-.5)*w*.23,z+s*d*.335,4,.96)
     }
   }else if(park||random()<.75)cluster(x+(random()-.5)*w*.36,z+d*.3,3,1.24)
 }

 // Keep all four characters below the eaves at walking eye height.
 const plaque=new T.Mesh(new T.PlaneGeometry(7.2,.91),title.material.clone())
 const board=document.createElement('canvas')
 board.width=768;board.height=128
 const ink=board.getContext('2d')
 ink.fillStyle='#f9d799';ink.font='bold 108px KaiTi,serif'
 ink.textAlign='center';ink.textBaseline='middle'
 Array.from(schoolName).forEach((c,i)=>ink.fillText(c,384+(i-1.5)*158,66))
 plaque.material.map=new T.CanvasTexture(board)
 plaque.material.map.colorSpace=T.SRGBColorSpace
 plaque.position.set(0,4.91,185.55);plaque.rotation.y=pi
 world.add(plaque)
 // Mesh batches share geometry and shadows. Trees cast soft contact shading under their canopies.
 const mat=new T.MeshLambertMaterial({flatShading:true})
 const scenery=world.userData.scenery={trees,lamps,panes,roofs,lawns,landmarks:[]}
 for(const [k,items] of Object.entries(batch)){
   const obj=new T.InstancedMesh(geometries[k],mat,items.length)
   items.forEach(([m,c],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,c)})
   scenery[k]=obj
   obj.castShadow=obj.receiveShadow=k!=='city'&&k!=='grove'
   world.add(obj)
 }
 const cvs=document.createElement('canvas');cvs.width=cvs.height=64
 const ctx=cvs.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'rgba(31,55,26,.52)');g.addColorStop(.5,'rgba(40,65,40,.27)');g.addColorStop(1,'rgba(10,44,34,0)')
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 const shade=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:new T.CanvasTexture(cvs),transparent:true,depthWrite:false}),shadows.length)
 shadows.forEach(([x,z,w,d],i)=>{dummy.rotation.set(-rad,0,0);dummy.position.set(x,.26,z);dummy.scale.set(w,d,1);dummy.updateMatrix();shade.setMatrixAt(i,dummy.matrix)})
 world.add(shade)
 function install(models){
   for(const [key,{pos,colors,indices,distant,normals}] of models){
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.BufferAttribute(pos,3))
     geo.setAttribute('color',new T.BufferAttribute(colors,3))
     geo.setIndex(new T.BufferAttribute(indices,1))
     geo.setAttribute('normal',new T.BufferAttribute(normals,3))
     geo.boundingSphere=new T.Sphere(new V(0,.5,0),.867)
     const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}))
     const [x,z,w,d,h]=lots[{hall:0,science:2,academy:3}[key]]
     mesh.position.set(x,key==='science'?-1.47:.15,z)
     if(key==='academy'){mesh.rotation.y=-rad;mesh.scale.set(d,h,w)}
     else mesh.scale.set(w,h,d)
     mesh.castShadow=mesh.receiveShadow=true
     mesh.userData.detail={near:geo.index,far:new T.BufferAttribute(distant,1),
       bounds:new T.Box3(new V(x-w/2,-2,z-d/2),new V(x+w/2,h+1,z+d/2))}
     scenery.landmarks.push(mesh)
     world.add(mesh)
   }
 }
 // Avoid blocking the entire game on a slow connection. Preserve the same
 // footprints so an in-progress walk, selection and lesson can continue.
 let timer,modelsNow
 try{
   modelsNow=await Promise.race([models,new Promise(done=>{timer=setTimeout(done,300)})])
 }finally{clearTimeout(timer)}
 if(modelsNow){install(modelsNow);return}
 const simple=quickBuildings()
 world.add(simple)
 return {pending:models.then(models=>{
   install(models)
   world.remove(simple);simple.dispose();simple.geometry.dispose();simple.material.dispose()
   return true
 },()=>false)}
}
function quickBuildings(){
 const blocks=[],m=new T.Matrix4()
 const box=(x,y,z,w,h,d,c)=>blocks.push([m.makeScale(w,h,d).setPosition(x,y,z).clone(),new T.Color(c)])
 function wing(x,z,w,d,h,hue){
   box(x,h/2,z,w,h,d,hue)
   box(x,h,z,w+.85,.65,d+.85,0xfff0d6)
   box(x,h+.33,z,w-1,.18,d-1,0xa7b5ac)
   for(const side of [-1,1])for(let y=2.3;y<h-1;y+=3.5){
     for(let j=2;j<w-1;j+=3.4)box(x-w/2+j,y,z+side*d/2,2.24,1.97,.2,0x427889)
     for(let j=2;j<d-1;j+=3.4)box(x+side*w/2,y,z-d/2+j,.2,1.97,2.24,0x427889)
   }
 }
 wing(0,-7,48,31,26,0xf2d5a9)
 wing(8,-113,61,35,25,0xe3c39a)
 wing(-83,-80,58,29,15,0xd99571)
 for(const side of [-1,1]){
   wing(side*30,-5,12,44,22,0xecc997)
   wing(8+side*21,-87,19,17,20,0xd9b082)
 }
 const draft=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({flatShading:true}),blocks.length)
 blocks.forEach(([matrix,c],i)=>{draft.setMatrixAt(i,matrix);draft.setColorAt(i,c)})
 draft.castShadow=draft.receiveShadow=true
 return draft
}
export function graduationBanner(world){
 const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=128
 const ctx=sheet.getContext('2d')
 ctx.fillStyle='#15473f';ctx.fillRect(0,0,1024,128)
 ctx.strokeStyle='#d9b77a';ctx.lineWidth=3;ctx.strokeRect(6,6,1012,116)
 ctx.font='bold 66px STKaiti,KaiTi,serif';ctx.textAlign='center';ctx.fillStyle='#ffebbc'
 ctx.fillText('木 铎 毕 业 典 礼',512,87)
 const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace
 const board=new T.Mesh(new T.PlaneGeometry(8.6,1.075),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
 board.position.set(0,3.76,42.6);board.visible=false;world.add(board)
 const posts=new T.InstancedMesh(new T.BoxGeometry(.082,4.3,.082),new T.MeshLambertMaterial({color:'#745531'}),2)
 for(let i=0;i<2;i++)posts.setMatrixAt(i,new T.Matrix4().makeTranslation(i?4.3:-4.3,-1.45,0))
 board.add(posts)
 return board
}
// Permanent map details after each completed project.
export function construction(world){
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,16,10),rod=new T.CylinderGeometry(.5,.5,1,10)
 // Pack upgrades once per lot and geometry. The prefix for each level shares
 // a single material, and the complete bounds stay valid after loading a save.
 const material=new T.MeshLambertMaterial(),scale=new T.Vector3()
 const batches=[]
 for(let id=0;id<lots.length;id++){
   const pieces=new Map()
   for(let stage=0;stage<3;stage++){
     function part(shape,color,x,y,z,w,h,d,tilt=0){
       if(!pieces.has(shape))pieces.set(shape,[])
       const matrix=new T.Matrix4().makeRotationX(tilt).scale(scale.set(w,h,d)).setPosition(x,y,z)
       pieces.get(shape).push({stage,matrix,color})
     }
     const block=(...args)=>part(cube,...args)
     const ivory='#ffebc1',blue='#3794a2',gold='#ffb52b',red='#bf4b31',pine='#215f52'
     const offset=stage-1
     function booth(x,z,c){
       block(ivory,x,1.7,z,5.5,3,3.5)
       block(pine,x,2,z+1.78,4,1.53,.26)
       block(c,x,3.9,z,6.7,1.4,5.5)
       for(const delta of [-2,0,2])block(ivory,x+delta,3.9,z+2.78,.95,1.35,.3)
     }
     if(id===0){
       const x=offset*12
       block(ivory,x,27,-5,11,1,13)
       for(const side of [-1,1])block(blue,x,28.2,-5+side*3,10.8,.45,6.6,side*.32)
       for(const j of [-1,0,1])block(ivory,x+j*4.6,28.4,-5,.24,.31,12)
     }else if(id===1){
       const z=-24,x=84+offset*11
       block('#d57d42',x,21,z,10.5,4.2,9.7);block(blue,x,21,z+4.8,9.3,3.3,.24)
       block(ivory,x,23.5,z,11,1,10.7)
       for(const k of [-1,0,1])block(pine,x+k*3.1,24.3,z,2.9,.6,7)
        // Each new reading bay adds a covered terrace and a row of shaded seats.
        block('#23615e',x,5.32,-10.7,10.7,.46,4.9)
        block(ivory,x,5.64,-10.7,10.8,.21,5.1)
        for(const d of [-1,1]){
          block(pine,x+d*4.6,2.8,-8.7,.28,5.55,.28)
          block('#bd6843',x+d*2.78,.82,-9.7,3.2,.32,1.05)
          block('#71452d',x+d*2.78,1.31,-10.12,3.2,.86,.2)
          for(const k of [-1,1])block('#385246',x+d*2.78+k*1.19,.46,-9.7,.19,.8,.66)
        }
     }else if(id===2){
       const x=stage===1?23:-5,z=stage===2?-96:-114
       part(rod,blue,x,27,z,10,3,10);part(ball,ivory,x,29,z,10.7,11,10.7)
       block('#326388',x,32,z,1.6,5.5,6.6)
     }else if(id===3){
       for(const x of [-100+stage*5,-66-stage*5]){
         // A covered exhibition stand beside the academy.
         for(const j of [-1,1])block(pine,x+j*1.66,1.67,-61,.17,3.3,.22)
         block(ivory,x,2.18,-61,3.2,1.76,.21)
         block(pine,x,3.3,-61,4.37,.34,1.54)
         block(gold,x,3.52,-61,3.93,.12,1.24)
         for(const j of [-1,0,1])block([blue,pine,red][stage],x+j*.94,2.18,-60.86,.71,1.28,.08)
       }
     }else if(id===4){
       const x=144+offset*16
       block(ivory,x,1,19,12,1.6,4)
       for(const j of [-1,1])block(pine,x+j*5,3,19,.45,5.4,.5)
       block(blue,x,5.3,19,13,.94,5)
     }else if(id===5){
       for(const x of [-164,-118]){
         const z=-9+offset*31
         block('#536467',x,8,z,.75,16,.76)
         block('#5c6a71',x,16,z,6,3,1.1)
         block('#fff4b0',x,16,z+.65,5.6,2.65,.35)
       }
     }else if(id===6){
       const x=-112+offset*22
       for(const z of [64,91]){
         block('#eebb72',x,9.65,z+7,9.1,18,2)
         for(let j=0;j<5;j++)block(blue,x,2.96+j*3.45,z+8.1,8.3,2.28,.3)
         block(ivory,x,19,z+7,10,.62,3.5)
       }
     }else if(id===7){
       for(const x of [-75+stage*7,-31-stage*7])booth(x,162,stage%2?blue:red)
     }else if(id===8){
       for(let j=0;j<8;j++){
         const a=(stage*8+j)*Math.PI/12
         const x=82+22.45*Math.cos(a),z=74+21*Math.sin(a)
         part(rod,ivory,x,1.06,z,3.5,1.8,3.5)
         part(ball,['#f95685','#ff8db5','#f84246'][stage],x,2.96,z,4.9,3.36,4.9)
       }
     }else{
       for(const x of [-22,22])booth(x,56+stage*14,[red,gold,blue][stage])
     }
   }
   for(const [shape,parts] of pieces){
     const mesh=new T.InstancedMesh(shape,material,parts.length)
     const tint=new T.Color(),counts=[0,0,0,0,0]
     parts.forEach(({stage,matrix,color},i)=>{
       mesh.setMatrixAt(i,matrix)
       mesh.setColorAt(i,tint.set(color))
       for(let lv=stage+2;lv<=4;lv++)counts[lv]++
     })
     mesh.computeBoundingSphere()
     mesh.castShadow=mesh.receiveShadow=true
     mesh.visible=false
     world.add(mesh)
     batches.push({mesh,id,counts})
   }
 }
 return levels=>{
   for(const {mesh,id,counts} of batches){
     mesh.count=counts[levels[id]]||0
     mesh.visible=mesh.count>0
   }
 }
}
