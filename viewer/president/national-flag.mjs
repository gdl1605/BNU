import * as T from 'three'
import standard from './flag-art.mjs'

// This fixture belongs only to the modern campus. Keep the stone, metal and
// lamps in the landscape batches and independent of all construction levels.
export function flagstaff(box,cyl,orb){
 const z=28
 for(let i=0;i<3;i++){
   box('#cfc4ae',0,.225+i*.18,z,5.6-.5*i,.18,4.4-.5*i)
   box('#f3eddd',0,.31+i*.18,z,5.72-.5*i,.055,4.52-.5*i)
 }
 for(const s of [-1,1]){
   for(const d of [-1,1]){
     const x=2.04*s,b=z+1.42*d
     box('#e5deca',x,1.1,b,.24,.84,.24)
     box('#faf1dd',x,1.54,b,.3,.1,.3)
     box('#d8b975',x,1.605,b,.2,.04,.2)
     box('#5a605b',x*.74,.75,b*.98+.02*z,.38,.12,.23)
     box('#fff2b5',x*.74,.83,b*.98+.02*z,.3,.045,.15)
   }
   for(const h of [.96,1.33])box('#f7edda',2.04*s,h,z,.125,.125,2.77)
   box('#eee5d0',2.04*s,1.06,z,.17,.75,.17)
 }
 cyl('#dad0b7',0,.83,z,.85,.3)
 cyl('#eee4cd',0,1.08,z,.62,.24)
 cyl('#9d8655',0,1.25,z,.39,.15)
 cyl('#c6cac3',0,9.19,z,.121,15.88)
 cyl('#ebe8d9',-.15,9.03,z,.017,15.21)
 for(const y of [1.39,2.3,12.38,16.63,17])cyl('#b89a58',0,y,z,.151,.085)
 orb('#efc25a',0,17.26,z,.55)
}

// One uncut sheet, with the same UVs on both sides. Seen from behind, the
// stars naturally remain next to the pole. The hoist edge cannot drift.
export async function nationalFlag(world){
 const art=await new T.TextureLoader().loadAsync(standard)
 art.colorSpace=T.SRGBColorSpace
 art.anisotropy=4
 const geometry=new T.PlaneGeometry(6.6,4.4,40,14)
 const distant=new T.PlaneGeometry(6.6,4.4,16,4)
 for(const sheet of [geometry,distant]){
   sheet.computeBoundingSphere()
   sheet.boundingSphere.radius+=.85
 }
 const uniforms={...T.UniformsUtils.clone(T.UniformsLib.fog),
   art:{value:art},time:{value:0},skyLight:{value:1},breeze:{value:1}}
 const cloth=new T.Mesh(geometry,new T.ShaderMaterial({
   uniforms,fog:true,side:T.DoubleSide,toneMapped:false,
   vertexShader:`
     #include <fog_pars_vertex>
     uniform float time,breeze;
     varying vec2 st;
     varying float lightFold;
     void main(){
       st=uv;
       float u=uv.x,v=uv.y-.5;
       float wind=(.84+.16*sin(.92*time))*breeze;
       float a=7.65*u-3.1*time+.78*v+.27*sin(time);
       float b=15.4*u-4.7*time-1.6*v;
       float c=25.*u-6.1*time+2.8*v;
       vec3 p=position;
       // The lee edge can ripple. Preserve the printed area at the hoist.
       float flex=u*(.36+.64*u);
       float depth=.49*sin(a)+.135*sin(b)+.046*sin(c);
       p.z+=flex*wind*depth;
       p.y+=flex*(.14*wind*sin(a-.81)+.033*sin(b)-.245+.06*wind);
       p.x-=flex*wind*(.10+.052*sin(a)+.055*wind);
       float slope=wind*((.36+1.28*u)*depth+flex*(3.75*cos(a)+2.08*cos(b)+1.15*cos(c)))/6.6;
       vec3 n=normalize(vec3(-slope,-.082*flex*cos(a),1.));
       lightFold=.65+.38*dot(n,normalize(vec3(-.88,.09,.81)))+flex*(.12*sin(b+.35)+.035*sin(c));
       vec4 mvPosition=modelViewMatrix*vec4(p,1.);
       gl_Position=projectionMatrix*mvPosition;
       #include <fog_vertex>
     }`,
   fragmentShader:`
     #include <fog_pars_fragment>
     uniform sampler2D art;
     uniform float skyLight;
     varying vec2 st;
     varying float lightFold;
     void main(){
       vec3 dye=texture2D(art,st).rgb;
       dye+=vec3(.014,.009,.006)*smoothstep(.92,1.1,lightFold)*st.x;
       // The low floodlights illuminate the whole sheet at dusk and night.
       float lamp=mix(1.-.17*st.y-.11*st.x,1.,skyLight);
       gl_FragColor=vec4(dye*(.72+.28*skyLight)*lamp*lightFold,1.);
       #include <colorspace_fragment>
       #include <fog_fragment>
     }`
 }))
 cloth.position.set(3.422,14.49,28)
 cloth.name='京师广场 · 五星红旗'
 world.add(cloth)
 return (seconds,phase,season,still,lens,width)=>{
   // Simplify folds below about 60 screen pixels. Keep both sides and
   // the complete standard texture at both levels of detail.
   const fine=cloth.geometry===geometry
   const near=!lens||(lens.isOrthographicCamera
     ?width*6.6/(lens.right-lens.left)>(fine?54:66)
     :lens.position.distanceToSquared(cloth.position)<(fine?125*125:105*105))
   cloth.geometry=near?geometry:distant
   uniforms.time.value=still?0:seconds
   uniforms.skyLight.value=phase===2?0:phase===1?.6:1
   uniforms.breeze.value=season===3?1.08:season===1?.82:1
 }
}
