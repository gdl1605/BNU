import {T,pi,v,group,mat,lit,form,box,cylinder,wire,tex,decal,put} from './cinema-kit.js';

export function mechanisms(machine,kit){
 const {trim,steel,dark,brass,heel,wireM}=kit;
 for(const sign of [-1,1]){
  // Film carriers, guide rollers and a continuous film path between the reels.
  const stay=box(machine,heel,.245*sign,1.522,.014,.058,.428,.084);
  stay.rotation.z=-sign*.23;
  cylinder(machine,brass,sign*.273,1.773,.012,.026,.147,pi/2);
  for(let j=0;j<4;j++){
   const z=j<2?.255:-.241,x=sign*(j%2?.193:.29);
   cylinder(machine,heel,x,1.464,z,.043,.032,pi/2);
   cylinder(machine,trim,x,1.464,z+.02,.017,.02,pi/2)
  }
  box(machine,steel,.389*sign,1.274,0,.019,.488,.417);
  const side=group(machine,.401*sign,1.223,0);side.rotation.y=pi*.5*sign;
  for(let k=0;k<9;k++)box(side,dark,0,-.096+.024*k,.008,.318,.012,.008);
  for(const x of [-.147,.147])for(const y of [-.204,.243])cylinder(side,brass,x,y,.014,.011,.008,pi/2);
  box(side,trim,0,-.164,.014,.204,.043,.011);
  for(let k=0;k<3;k++)box(side,dark,(k-1)*.054,-.164,.022,.038,.019,.008);
  for(const z of [-.162,.162]){
   cylinder(machine,dark,sign*.286,.989,z,.057,.048);
   cylinder(machine,steel,sign*.286,.991,z,.06,.008)
  }
 }
 const path=[[-.436,1.773,.014],[-.418,1.64,.082],[-.365,1.552,.21],[-.286,1.511,.263],
  [-.19,1.426,.265],[-.102,1.449,.271],[-.071,1.508,.265],[.094,1.504,.267],
  [.219,1.42,.26],[.303,1.508,.246],[.433,1.63,.135],[.479,1.778,.001]];
 wire(machine,wireM,path,.008);
 wire(machine,trim,path.map(([x,y,z])=>[x,y,z+.009]),.0023);
 for(let j=0;j<6;j++)box(machine,wireM,-.281+j*.065,1.048,.25,.037,.029,.015);
 const plaque=tex(512,140,(c,w,h)=>{
  c.fillStyle='#181c1d';c.fillRect(0,0,w,h);c.lineWidth=4;c.strokeStyle='#998458';c.strokeRect(2,2,w-4,h-4);
  c.fillStyle='#c9b88f';c.font='bold 60px KaiTi';c.textAlign='center';c.fillText('京师电影社',w*.5,70);
  c.font='36px Consolas';c.fillText('16 mm    /    03',w*.5,116)
 });
 const label=decal(machine,plaque,.115,1.341,.256,.23,.07);label.rotation.z=.014;
 const glass=lit(0x35534d),lamp=lit(0xffe9ae);
 for(const [x,r,m] of [[-.637,.104,heel],[-.651,.097,brass],[-.666,.093,dark],[-.678,.072,glass],[-.682,.043,lamp]]){
  cylinder(machine,m,x,1.345,0,r,.014).rotation.z=pi/2
 }
 for(let k=0;k<22;k++){
  const a=k/22*pi*2;
  box(machine,steel,-.612,1.345+.102*cos(a),.102*sin(a),.047,.008,.009).rotation.x=a
 }
 box(machine,steel,.14,1.548,0,.31,.018,.22);
 for(let j=0;j<5;j++)box(machine,dark,.046+j*.048,1.564,0,.019,.013,.196);
 for(const s of [-1,1]){
  box(machine,steel,.475*s,.749,0,.036,.04,.541);
  box(machine,steel,0,.29,s*.239,.86,.031,.028)
 }
 box(machine,kit.rail,0,.328,0,.952,.044,.588);
 for(let i=0;i<3;i++){
  const x=.134+.044*cos(i*9.3),z=.04*sin(i*7.32),y=.397+i*.094;
  cylinder(machine,i%2?steel:heel,x,y,z,.218,.082);
  cylinder(machine,trim,x,y+.024,z,.22,.006)
 }
 wire(machine,wireM,[[.249,1.033,-.182],[.369,.94,-.32],[.379,.65,-.33],[.33,.488,-.313],[.29,.39,-.301]],.011);
 // Both the audience and operator sides have a gate, rollers and drive.
 const panel=group(machine,0,0,-.234);panel.rotation.y=pi;
 box(panel,heel,0,1.233,.005,.731,.445,.014);
 box(panel,steel,-.153,1.241,.019,.332,.362,.019);
 for(let i=0;i<10;i++)box(panel,dark,-.148,1.114+i*.022,.034,.259,.011,.009);
 decal(panel,plaque,-.147,1.368,.038,.238,.063);
 for(const s of [-1,1]){
  for(const x of [-.337,.337])cylinder(panel,trim,x,1.219+.175*s,.024,.009,.014,pi/2);
  cylinder(panel,brass,s*.273,1.773,-.151,.024,.052,pi/2);
  cylinder(panel,heel,s*.273,1.773,-.118,.038,.026,pi/2);
  cylinder(panel,trim,s*.273,1.773,-.101,.015,.023,pi/2);
  for(const x of [.191,.291])cylinder(panel,brass,s*x,1.464,.028,.016,.02,pi/2)
 }
 wire(panel,wireM,[[-.273,1.806,-.122],[-.051,1.81,-.122],[.269,1.808,-.122],[.31,1.773,-.122],[.266,1.735,-.122],[.058,1.733,-.122],[-.276,1.735,-.122],[-.31,1.773,-.122],[-.273,1.806,-.122]],.0058);
 const stock=[[-.48,1.768,-.227],[-.44,1.595,-.133],[-.318,1.48,.012],[-.275,1.423,.021],
  [-.219,1.446,.021],[-.11,1.496,.021],[.078,1.418,.037],[.151,1.334,.061],[.202,1.276,.064],[.286,1.31,.049],
  [.303,1.45,.024],[.352,1.555,-.121],[.439,1.777,-.226]];
 wire(panel,wireM,stock,.0072);
 wire(panel,trim,stock.map(([x,y,z])=>[x,y-.005,z-.003]),.002);
 box(panel,dark,.152,1.28,.036,.236,.235,.032);
 cylinder(panel,steel,.158,1.281,.054,.081,.021,pi/2);
 cylinder(panel,brass,.158,1.281,.068,.063,.023,pi/2);
 cylinder(panel,dark,.158,1.281,.085,.043,.016,pi/2);
 box(panel,trim,.158,1.313,.097,.006,.042,.011).rotation.z=-.17;
 for(let j=0;j<3;j++){
  cylinder(panel,dark,.073+.082*j,1.091,.031,.027,.034,pi/2);
  cylinder(panel,trim,.073+.082*j,1.091,.056,.016,.024,pi/2)
 }
 return lamp
}
const {sin,cos}=Math;
// Convex, four-sided cone ending on the screen rectangle. Evaluate light
// along the visible ray in one pass. This avoids nested cylinder silhouettes
// and works both outside and inside the projector's beam.
export function projectionCone(scene,lens,tip){
 const near=.055,width=3.91,height=1.859,delta=tip.clone().sub(lens);
 const coords=[],index=[0,1,2,0,2,3,4,6,5,4,7,6];
 for(const scale of [0,1]){
  const centre=scale?tip:lens;
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]])coords.push(centre.x+x*(scale?width:near),centre.y+y*(scale?height:near),centre.z)
 }
 for(let i=0;i<4;i++){
  const j=(i+1)%4;index.push(i,i+4,j+4,i,j+4,j)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setIndex(index);
 const power={value:0},time={value:0},tone={value:new T.Color(0xffe0ad)};
 const uniforms={origin:{value:lens},pathway:{value:delta},power,time,tone};
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,uniforms,
  vertexShader:`varying vec3 target;
   void main(){target=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 target;uniform vec3 origin,pathway,tone;uniform float power,time;
   void main(){
    vec3 ray=target-cameraPosition;
    float dist=length(ray);
    float scatter=0.;
    for(int i=0;i<7;i++){
     float f=(float(i)+.5)/7.;
     vec3 sampleAt=cameraPosition+ray*f-origin;
     float k=sampleAt.z/pathway.z;
     vec2 coord=(sampleAt.xy-k*pathway.xy)/(vec2(.055)+clamp(k,0.,1.)*vec2(3.855,1.804));
     float mask=1.-smoothstep(.68,1.,max(abs(coord.x),abs(coord.y)));
     float radial=1.-.42*min(1.,length(coord));
     float shadow=.88+.085*sin(11.*coord.x+sin(13.*coord.y)+time*.22);
     scatter+=mask*radial*shadow*step(0.,k)*step(k,1.)/(.36+1.8*max(0.,k));
    }
    float direction=dot(normalize(ray),normalize(pathway));
    float lobe=.84+.68*max(0.,-direction)-.27*max(0.,direction);
    gl_FragColor=vec4(tone,power*lobe*min(.36,.0101*dist*scatter));
   }`
 });
 const cone=form(scene,geo,material,0,0,0);cone.renderOrder=1;
 const samples=new Float32Array(243*3);
 let seed=412303;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<samples.length;i+=3)samples.set([rnd()*1.91-.955,rnd()*1.886-.943,.04+.954*rnd()],i);
 const dots=new T.BufferGeometry();dots.setAttribute('position',new T.BufferAttribute(samples,3));
 const motes=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform vec3 origin,pathway;uniform float time;varying float density;
   void main(){
    float d=position.z,i=position.x*81.+position.y*31.;
    vec2 off=position.xy+vec2(.035*sin(time*.35+i),.048*cos(time*.41+i));
    vec3 p=origin+d*pathway+vec3(off*(vec2(.055)+vec2(3.855,1.804)*d),0.);
    vec4 q=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*q;
    gl_PointSize=clamp((8.+3.*sin(i))/max(.7,-q.z),1.,3.15);
    density=(.6+.4*sin(time*.56+i))*(1.-.54*d);
   }`,
  fragmentShader:`uniform vec3 tone;uniform float power; varying float density;
   void main(){float k=1.-smoothstep(.06,.49,length(gl_PointCoord-.5));
   gl_FragColor=vec4(tone,power*(.27+.44*density)*k);}`
 });
 const dust=put(scene,new T.Points(dots,motes));dust.frustumCulled=false;dust.renderOrder=2;
 return {
  update(g,t,k){time.value=g.low?0:t;power.value=k;cone.visible=!!g.play;dust.visible=!!g.play&&!g.low},
  pass(film){tone.value.setHex(film?0xa1e7c5:0xffe0ad)}
 }
}
