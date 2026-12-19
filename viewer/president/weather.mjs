import * as T from 'three'

// Four white silhouettes share a mipmapped atlas. Warm and cool variations
// are applied in the shader, leaving the seasonal lighting to light.mjs.
function atlas(){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=128
 const p=canvas.getContext('2d')
 function leaf(i,path,veins){
   p.save();p.translate(128*i,0)
   const tint=p.createLinearGradient(26,8,93,110)
   tint.addColorStop(0,'#fff');tint.addColorStop(.5,'#fafafa');tint.addColorStop(1,'#c2c2c2')
   p.fillStyle=tint;p.fill(new Path2D(path))
   p.lineWidth=2.3;p.lineCap='round'
   p.strokeStyle='rgba(103,63,35,.43)';p.stroke(new Path2D(veins));p.restore()
 }
 // Maple, ginkgo and a notched cherry petal.
 leaf(0,'M61 117L62 93 34 98 38 88 8 62 19 59 15 39 37 48 39 36 48 52 43 21 53 26 64 6 75 26 86 21 81 52 91 36 93 48 115 39 111 59 121 62 91 88 95 98 67 93 68 117Z',
   'M64 115V25M64 87L26 58M64 87L102 58M64 63L52 41M64 63L76 41')
 leaf(1,'M61 116Q66 85 9 55L12 42 21 39 21 28 34 27 40 18 54 20 64 46 74 20 88 18 94 27 107 28 107 39 116 42 119 55Q62 85 67 116Z',
   'M64 110Q62 65 27 39M64 110Q66 65 101 39M64 97L48 34M64 97L80 34')
 leaf(2,'M65 115C48 96 16 76 22 36Q31 0 63 24Q94 0 105 36C113 72 80 98 65 115Z',
   'M65 110Q65 81 49 61M65 110Q65 81 81 61')
 p.translate(448,64)
 const halo=p.createRadialGradient(0,0,2,0,0,59)
 halo.addColorStop(0,'white');halo.addColorStop(.37,'#fffffff2')
 halo.addColorStop(.65,'#ffffff78');halo.addColorStop(1,'#ffffff00')
 p.fillStyle=halo;p.fillRect(-64,-64,128,128)
 p.strokeStyle='#ffffffc0';p.lineWidth=4;p.lineCap='round'
 for(let i=0;i<6;i++){
   p.stroke(new Path2D('M0 0V-48M-9 -34L0 -26 9 -34'))
   p.rotate(Math.PI/3)
 }
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

// The particle field is fixed in world space. Wrapping around the camera
// replaces particles only beyond the visible range, even while turning.
const vertex=`
 attribute vec4 seed;
 uniform float clock, sizeFactor, phase;
 uniform int kind;
 uniform bool walk;
 uniform vec2 focus;
 varying vec4 tint;
 varying vec2 point;
 varying float tile;

 void main(){
   bool rain=kind==4;
   bool snow=kind==3;
   bool ring=seed.w<0.0;
   gl_Position=vec4(2.,2.,2.,1.);
   if(ring&&!rain)return;
   float k=abs(seed.w);
   float span=walk?54.:1024.;
   float height=walk?16.:49.;
   float speed=rain?(walk?14.:54.):snow?(walk?1.19:5.8):(walk?1.31:6.2);
   speed*=.8+.42*k;
   float cycle=clock*speed/height+seed.z;
   float fall=fract(cycle);
   float age=fall*height/speed;
   float wave=clock*(1.58+k)+seed.x*172.;
   vec2 field=seed.xy*span;
   vec2 wind=vec2(.27,.085);
   if(rain){
     // Every fourth drop spawns a ring at that drop's previous impact.
     float pass=floor(cycle)-(ring?1.:0.);
     field+=fract(pass*vec2(.618,.371))*span;
     if(!ring)field-=wind*((1.-fall)*height);
   }else{
     float gust=sin(clock*.63+seed.z*4.);
     field+=(walk?1.:4.5)*(vec2(.73,-.23)*clock+vec2(.52*gust+.43*sin(wave),.45*cos(wave*.84)));
   }
   vec2 local=mod(field-focus+.5*span,span)-.5*span;
   vec2 xz=local+focus;
   float alpha=1.;
   if(walk){
     float dist=length(local);
     alpha=(1.-smoothstep(15.,26.,dist))*smoothstep(.85,2.5,dist);
   }
   float y=.19+(1.-fall)*height;
   float width=.0;
   if(ring){
     if(age>.58)return;
     // Most pavement is at 0.13. Lift rings only on the track and bridge.
     y=.19;
     if(length(vec2(xz.x+141.,max(abs(xz.y+9.)-15.5,0.)))<31.)y=.46;
     if(abs(xz.x-82.)<2.12&&abs(xz.y-73.)<28.5)y=.68;
   }else{
     alpha*=smoothstep(0.,.065,fall)*(1.-smoothstep(rain?.973:.91,1.,fall));
   }
   if(alpha<.01)return;
   vec4 mv=viewMatrix*vec4(xz.x,y,xz.y,1.);
   if(walk&&mv.z>-.55)return;
   vec2 p=position.xy;
   point=uv;
   tile=0.;
   vec3 tone=vec3(1.);
   if(rain){
     tone=phase>1.5?vec3(.63,.80,1.):vec3(.78,.91,1.);
     if(ring){
       tile=5.;
       float t=age/.58;
       width=(.12+sqrt(t))*(walk?.77:3.9*sizeFactor);
       mv+=viewMatrix*vec4(p.x*width,0.,p.y*width,0.);
       alpha*=.52*(1.-t);
     }else{
       tile=4.;
       vec2 axis=(viewMatrix*vec4(wind.x,-1.,wind.y,0.)).xy;
       axis=length(axis)>.016?normalize(axis):normalize(vec2(.26,-1.));
       float streak=(.67+.62*k)*(walk?min(1.1,-mv.z*.082):5.3*sizeFactor);
       width=walk?max(.015,-mv.z*.0018):.54*sizeFactor;
       mv.xy+=axis*p.y*streak+vec2(-axis.y,axis.x)*p.x*width;
       alpha*=.35+.31*k;
     }
   }else{
     float angle=wave*.94+.68*sin(wave);
     if(snow){
       tile=3.;
       width=(.51+k*k)*(walk?.062:1.88*sizeFactor);
       tone=phase>1.5?vec3(.7,.89,1.):vec3(.97,.99,1.);
       alpha*=.48+.51*k;
     }else{
       bool blossom=kind==2;
       bool ginkgo=seed.z<.53;
       tile=blossom?2.:ginkgo?1.:0.;
       tone=blossom?mix(vec3(1.,.29,.51),vec3(1.,.88,.87),seed.y):
         ginkgo?mix(vec3(1.,.38,.01),vec3(1.,.84,.16),seed.y):
                mix(vec3(.83,.047,.012),vec3(1.,.33,.023),seed.y);
       width=(.66+k*.67)*(walk?.19:3.4*sizeFactor)*(blossom?.83:1.);
       p.x*=.26+.74*abs(cos(wave*.86));
       alpha*=phase>1.5?.62:.91;
     }
     if(walk)width=min(width,-mv.z*.046);
     mv.xy+=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p*width;
   }
   tint=vec4(tone,alpha);
   gl_Position=projectionMatrix*mv;
 }
`
const fragment=`
 uniform sampler2D sprites;
 varying vec2 point;
 varying vec4 tint;
 varying float tile;
 void main(){
   vec4 c=tint;
   if(tile>4.5){
     float d=length(point-.5);
     float outer=1.-smoothstep(.012,.065,abs(d-.414));
     float inner=1.-smoothstep(.01,.046,abs(d-.269));
     c.a*=outer+inner*.38;
   }else if(tile>3.5){
     c.a*=(1.-smoothstep(.04,.5,abs(point.x-.5)))*point.y*smoothstep(0.,.08,1.-point.y);
   }else{
     c*=texture2D(sprites,vec2((tile+point.x)*.25,point.y));
   }
   if(c.a<.012)discard;
   gl_FragColor=c;
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }
`

export function createWeather(world){
 const geometry=new T.InstancedBufferGeometry()
 const plane=new T.PlaneGeometry()
 geometry.setIndex(plane.index)
 geometry.setAttribute('position',plane.attributes.position)
 geometry.setAttribute('uv',plane.attributes.uv)
 const count=7200,data=new Float32Array(count*4)
 let seed=123781
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let n=0;n<count;n++){
   const i=4*n
   if(n%5===4){
     data.copyWithin(i,i-4,i)
     data[i+3]*=-1
   }else{
     data[i]=rand();data[i+1]=rand();data[i+2]=rand();data[i+3]=.001+.999*rand()
   }
 }
 geometry.setAttribute('seed',new T.InstancedBufferAttribute(data,4))
 const uniforms={
   sprites:{value:atlas()},clock:{value:0},kind:{value:0},phase:{value:0},
   focus:{value:new T.Vector2()},sizeFactor:{value:1},walk:{value:false}
 }
 const material=new T.ShaderMaterial({
   uniforms,vertexShader:vertex,fragmentShader:fragment,
   transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,toneMapped:false
 })
 const field=new T.Mesh(geometry,material)
 field.name='校园天气';field.visible=false;field.frustumCulled=false
 field.renderOrder=3
 world.add(field)
 const origin=new T.Vector3(),forward=new T.Vector3()
 const auto=['leaves','snow','leaves','rain']
 const overhead=[0,1880,2410,5060,count],street=[0,500,620,1950,2650]
 function update(camera,timeSeconds,seasonIndex,phase,preset='auto',reducedMotion=false){
   const active=preset==='auto'?auto[seasonIndex]:preset
   const kind=active==='rain'?4:active==='snow'?3:active==='leaves'?(seasonIndex===2?2:1):0
   field.visible=kind!==0
   if(!field.visible)return 'clear'
   const walk=camera.isPerspectiveCamera===true
   camera.getWorldPosition(origin)
   if(!walk){
     camera.getWorldDirection(forward)
     if(forward.y<-.001)origin.addScaledVector(forward,-origin.y/forward.y)
   }
   uniforms.focus.value.set(origin.x,origin.z)
   uniforms.sizeFactor.value=walk?1:Math.min(1.06,Math.sqrt(Math.max(camera.right-camera.left,camera.top-camera.bottom)/404/camera.zoom))
   uniforms.phase.value=phase
   uniforms.kind.value=kind
   uniforms.walk.value=walk
   uniforms.clock.value=reducedMotion?0:timeSeconds
   geometry.instanceCount=Math.round((walk?street:overhead)[kind]*(reducedMotion?.46:1))
   return active
 }
 function dispose(){
   world.remove(field)
   geometry.dispose();material.dispose();uniforms.sprites.value.dispose()
 }
 return {update,dispose}
}
