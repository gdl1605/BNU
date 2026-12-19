import * as T from 'three'

// Seasons affect the living landscape, leaving signs, people and flowers intact.
const leaves=[
 ['#bf502c','#ed722b','#eaa02a','#f6bd37','#ffc955'],
 ['#a0bbc9','#b9d4e0','#e5f0ef','#c3dadf','#e0e9e5'],
 ['#f798ab','#ffc4c1','#ffd8d3','#f9afbc','#f2c3d3'],
 ['#388b5f','#458e47','#7ab64e','#579e42','#699f37']
].map(a=>a.map(c=>new T.Color(c)))
const green=[
 ['#3e7954','#729a46','#989f36','#aec041','#89ac43'],
 ['#48837f','#517976','#86adaa','#7ca3a4','#5e8b90'],
 ['#489765','#8ec052','#a4ca47','#5cb54e','#95cb64'],
 ['#166950','#256d48','#31824f','#2d845e','#4a9a52']
].map(a=>a.map(c=>new T.Color(c)))

function seasonal(s){
 const {trees,lawns,roofs,box,roof,crown,pine}=s
 const originals=[box,roof,pine].map(obj=>[obj,obj.instanceColor.array.slice()])
 const color=new T.Color()
 return season=>{
   const winter=season===1
   for(const [obj,colors] of originals){
     obj.instanceColor.array.set(colors)
     obj.instanceColor.needsUpdate=true
   }
   for(let j=0;j<trees.length;j++){
     const [index,species]=trees[j]
     // The same four lobes always belong to one tree.
     const flowering=species>(season===1?.38:.61)
     const palette=flowering?leaves[season]:green[season]
     const hue=palette[(j*17+(j>>3))%palette.length]
     for(let k=0;k<4;k++){
       color.copy(hue).multiplyScalar([1,.82,.95,.76][k])
       if(winter&&k===0)color.lerp(snow,.74)
       crown.setColorAt(index+k,color)
     }
   }
   crown.instanceColor.needsUpdate=true
   const grass=['#90b95d','#dfebf2','#91ca6a','#69af68'][season]
   for(const i of lawns){
     box.getColorAt(i,color)
     box.setColorAt(i,color.lerp(color2.set(grass),winter?.96:.68))
   }
   if(winter){
     for(const i of roofs)box.setColorAt(i,snow)
     for(let i=0;i<roof.count;i++)roof.setColorAt(i,snow)
     for(let i=2;i<pine.count;i+=3){
       pine.getColorAt(i,color)
       if(color.g>color.r)pine.setColorAt(i,color.lerp(snow,.8))
     }
   }
 }
}
const snow=new T.Color('#f3f9ff'),color2=new T.Color()

// A single instanced batch lights selected rooms. Road lights use softly feathered
// pools on the ground and tiny camera-facing halos instead of many point lights.
function illuminations(world,s){
 const group=new T.Group(), bulb=new T.Object3D()
 const panes=s.panes.filter((m,i)=>((i*37+(i>>2)*13)%101)<57)
 const entries=[...panes,...s.lamps]
 const add=(x,y,z,w,h,d)=>{
   bulb.position.set(x,y,z);bulb.scale.set(w,h,d);bulb.updateMatrix()
   entries.push(bulb.matrix.clone())
 }
 for(let row=0;row<5;row++)for(let i=-7;i<7;i++){
   if((row*31+i*41+304)%11<3)continue
   add((i+.5)*3.2,2.16+row*3.54,12.56,2.68,2.93,.12)
 }
 for(let i=-3;i<3;i++)add(84+(i+.5)*2.15,7,-13.93,1.8,13,.12)
 for(const x of [-13,13])add(x,22.48,17.96,25.7,.25,.21)
 for(const x of [78,86])for(const z of [70,78])add(x,5.86,z,1.55,1.71,1.55)
 const windows=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),entries.length)
 const palette=['#ffd68f','#ffc267','#ffeeae','#ffda94','#ffb366','#b4deeb'].map(c=>new T.Color(c))
 entries.forEach((m,i)=>{
   windows.setMatrixAt(i,m.clone().scale(new T.Vector3(1.018,1.018,1.018)))
   windows.setColorAt(i,palette[(i*37+(i>>3)*5)%(i<panes.length?6:3)])
 })
 group.add(windows)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=96
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
 g.addColorStop(0,'rgba(255,231,143,.98)')
 g.addColorStop(.23,'rgba(255,193,87,.61)')
 g.addColorStop(.65,'rgba(255,160,49,.17)')
 g.addColorStop(1,'rgba(255,143,34,0)')
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
 const map=new T.CanvasTexture(canvas)
 const lamps=s.lamps.filter(m=>m.elements[13]>3).map(({elements:e})=>[e[12],e[13],e[14],7])
 for(const x of [-18,-6,6,18])lamps.push([x,2.2,17,10])
 lamps.push([0,3,70,14],[82,4,74,12],[84,4,-13,17])
 for(const x of [-162,-120])for(const z of [-30,12])lamps.push([x,1,z,36])
 const material=()=>new T.MeshBasicMaterial({map,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const pool=new T.InstancedMesh(new T.PlaneGeometry(),material(),lamps.length)
 const halo=new T.InstancedMesh(new T.PlaneGeometry(),material(),lamps.length)
 halo.material.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>', `
    vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
    mvPosition.xy+=position.xy*instanceMatrix[0][0];
    gl_Position=projectionMatrix*mvPosition;
   `)
 }
 lamps.forEach(([x,y,z,w],i)=>{
   bulb.rotation.x=-Math.PI/2;bulb.scale.set(w*2.3,w*2.3,1)
   bulb.position.set(x,.82,z);bulb.updateMatrix();pool.setMatrixAt(i,bulb.matrix)
   bulb.rotation.x=0;bulb.scale.setScalar(w>20?.01:w)
   bulb.position.set(x,y+.21,z);bulb.updateMatrix();halo.setMatrixAt(i,bulb.matrix)
 })
 group.add(pool,halo);world.add(group)
 // Only the blue glazing of each imported landmark is backlit.
 const glass=new WeakMap()
 function windowsFor(mesh){
   if(glass.has(mesh))return glass.get(mesh)
   const attr=mesh.geometry.getAttribute('color'),ids=[]
   for(let i=0;i<attr.count;i++){
     if(attr.getY(i)>attr.getX(i)*2.4&&attr.getZ(i)>attr.getX(i)*3.1)ids.push(i)
   }
   const base=new Float32Array(3*ids.length)
   ids.forEach((i,j)=>{base[3*j]=attr.getX(i);base[3*j+1]=attr.getY(i);base[3*j+2]=attr.getZ(i)})
   const panes={attr,ids:Uint32Array.from(ids),base}
   glass.set(mesh,panes)
   return panes
 }
 return phase=>{
   group.visible=phase!==0
   windows.material.opacity=phase===2?.9:.42
   halo.material.opacity=phase===2?.64:.24
   pool.material.opacity=phase===2?.44:.16
   const gain=phase===2?1:phase===1?.28:0
   for(const mesh of s.landmarks){
     if(!phase&&!glass.has(mesh))continue
     const {attr,ids,base}=windowsFor(mesh)
     for(let j=0;j<ids.length;j++){
       const k=j*3
       attr.setXYZ(ids[j],base[k]+3.18*gain,base[k+1]+1.02*gain,base[k+2]+.13*gain)
     }
     attr.needsUpdate=true
   }
 }
}

export function setupLight(world,light){
 const hemisphere=world.children.find(o=>o.isHemisphereLight)
 const season=seasonal(world.userData.scenery)
 const glow=illuminations(world,world.userData.scenery)
 const presets=[
   ['#e4f4ff','#ffe5c7',1.85,'#fff0ca',2.52,'#b4d6cd'],
   ['#ecdcff','#f0a5a2',1.54,'#ffb258',3.06,'#f7c2a8'],
   ['#859fdf','#90778f',1.31,'#91c5ff',.86,'#263659']
 ]
 world.fog=new T.Fog(0xffffff,706,1130)
 let lastSeason=-1,lastPhase=-1
 return (index=0,phase=0,refresh=false)=>{
   if(index===lastSeason&&phase===lastPhase&&!refresh)return
   if(index!==lastSeason)season(index)
   if(phase!==lastPhase||refresh)glow(phase)
   const [sky,ground,ambient,sun,strength,haze]=presets[phase]
   hemisphere.color.set(sky);hemisphere.groundColor.set(ground);hemisphere.intensity=ambient
   light.color.set(phase?sun:['#ffedc0','#fff6e8','#fff2d9','#fffbe5'][index])
   light.intensity=strength*(index===1?.9:1)
   world.fog.color.set(index===1&&!phase?'#d3e4f1':haze)
   world.background.copy(world.fog.color)
   lastSeason=index;lastPhase=phase
 }
}
