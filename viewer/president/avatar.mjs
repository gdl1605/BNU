import * as T from 'three'

// In local space the president faces -Z. Each moving part is one vertex-colour
// mesh, including all its trim, so the costume does not cost a draw per detail.
export function createAvatar(){
 const root=new T.Group()
 root.name='京师校长'
 const parts=new Map()
 function joint(parent,name,x=0,y=0,z=0){
   const pivot=new T.Group()
   pivot.name=name
   pivot.position.set(x,y,z)
   parent.add(pivot)
   parts.set(pivot,{positions:[],colors:[]})
   return pivot
 }
 const up=new T.Vector3(0,1,0)
 const blank=new T.Quaternion()
 const turn=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
 function face(node,color,...vs){
   const {positions,colors}=parts.get(node),c=new T.Color(color)
   for(let j=2;j<vs.length;j++)for(const v of [vs[0],vs[j-1],vs[j]]){
     positions.push(v.x,v.y,v.z)
     colors.push(c.r,c.g,c.b)
   }
 }
 // Cross sections run bottom to top. A rounded rectangle describes tailoring,
 // while elliptical sections give the head, hair and boots their softer shape.
 function form(node,c,x,y,z,rings,q=blank,round=false){
   const rim=round?Array.from({length:12},(_,k)=>[Math.cos(k*Math.PI/6),Math.sin(k*Math.PI/6)]):
     [[-1,-.69],[-.78,-1],[.78,-1],[1,-.69],[1,.69],[.78,1],[-.78,1],[-1,.69]]
   const at=new T.Vector3(x,y,z)
   let prev
   for(const [level,w,d,dz=0,dx=0] of rings){
     const ring=rim.map(([a,b])=>new T.Vector3(dx+a*w*.5,level,dz+b*d*.5).applyQuaternion(q).add(at))
     if(!prev)face(node,c,...ring)
     else for(let i=0;i<ring.length;i++){
       const j=(i+1)%ring.length
       face(node,c,prev[i],ring[i],ring[j],prev[j])
     }
     prev=ring
   }
   face(node,c,...prev.reverse())
 }
 function block(node,c,x,y,z,w,h,d,q,bevel=0){
   const r=h*.5
   const rings=bevel?
     [[-r,w-bevel,d-bevel],[-r+bevel*.5,w,d],[r-bevel*.5,w,d],[r,w-bevel,d-bevel]]:
     [[-r,w,d],[r,w,d]]
   form(node,c,x,y,z,rings,q)
 }
 function oval(node,c,x,y,z,w,h,d,q){
   form(node,c,x,y,z,[[-h*.49,w*.25,d*.25],[-h*.3,w*.82,d*.82],
     [0,w,d],[h*.3,w*.82,d*.82],[h*.49,w*.25,d*.25]],q,true)
 }
 function seam(node,c,a,b,w,d=w){
   const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p)
   p.addScaledVector(v,.5)
   const length=v.length(),q=new T.Quaternion().setFromUnitVectors(up,v.normalize())
   block(node,c,p.x,p.y,p.z,w,length+.002,d,q)
 }
 function patch(node,c,z,...xy){
   face(node,c,...xy.map(([x,y])=>new T.Vector3(x,y,z)))
 }
 const midnight=0x142940,navy=0x234363,edge=0x355a75,suit=0x223650,trouser=0x314962
 const shoe=0x352931,sole=0x171c28,coal=0x282e3a,grey=0x646c74,silver=0xbabdbb
 const skin=0xe8aa75,shade=0xba7251,gold=0xefbb57,linen=0xffefd4,jade=0x087765,forest=0x095449
 const saddle=0xb45d30,leather=0x713a27,welt=0xdb9356
 const pelvis=joint(root,'hips',0,1.105,0)
 const coat=joint(pelvis,'coat')
 const head=joint(coat,'head',0,.905,-.01)
 const scarf=joint(coat,'scarf',-.195,.864,.206)
 const bag=joint(coat,'satchel',.09,.46,.241)

 // Tapered vented blazer, shirt and peaked lapels.
 form(coat,navy,0,0,0,[
   [-.095,.668,.446,.004],[-.055,.701,.46,.005],[.25,.608,.41],
   [.59,.73,.451],[.745,.776,.428],[.816,.62,.343],[.856,.355,.306]
 ])
 block(coat,midnight,0,-.054,.233,.026,.1,.01)
 seam(coat,midnight,[0,.04,.23],[0,.76,.22],.01)
 patch(coat,linen,-.229,[-.175,.81],[0,.386],[.175,.81])
 patch(coat,jade,-.237,[-.048,.74],[-.067,.48],[0,.403],[.067,.48],[.048,.74])
 patch(coat,forest,-.244,[-.07,.806],[0,.704],[.07,.806])
 for(const sign of [-1,1]){
   const lapel=([x,y])=>[sign*x,y]
   patch(coat,edge,-.232,...[[.16,.837],[.313,.701],[.226,.65],[.27,.595],[.008,.264]].map(lapel))
   patch(coat,linen,-.238,...[[0,.808],[.15,.88],[.192,.742],[.104,.664]].map(lapel))
   block(coat,edge,sign*.19,.137,-.222,.181,.039,.02,turn(0,0,.05*sign))
   seam(coat,edge,[sign*.085,.797,.167],[sign*.32,.694,.211],.023)
 }
 for(const y of [.022,.171,.323])oval(coat,gold,0,y,-.226,.047,.047,.03)
 oval(coat,gold,-.245,.648,-.24,.067,.067,.024)
 oval(coat,jade,-.245,.648,-.25,.043,.043,.023)

 // Wool scarf folded at the nape with a woven gold border and short fringes.
 form(coat,skin,0,0,-.008,[[.81,.3,.256],[1.058,.29,.271]],blank,true)
 form(coat,forest,0,0,0,[[.789,.51,.419],[.854,.581,.502],[.96,.479,.419]],blank,true)
 oval(coat,jade,-.016,.906,.038,.587,.173,.463,turn(0,0,-.07))
 oval(coat,forest,-.017,.877,.067,.581,.146,.453,turn(0,0,.07))
 form(scarf,jade,0,0,0,[[-.416,.16,.046,.085],[-.28,.187,.055,.07],
   [-.125,.176,.059,.048],[.035,.17,.089]])
 for(const y of [-.347,-.38])block(scarf,gold,0,y,.108,.16,.013,.008)
 for(let k=-3;k<=3;k++)block(scarf,forest,k*.022,-.439,.085,.014,.056,.027)

 // Tortoiseshell spectacles, swept crown and grey temples.
 form(head,skin,0,0,0,[
   [.047,.27,.324,-.05],[.114,.517,.504,-.04],[.264,.655,.579,-.018],
   [.465,.68,.61],[.626,.552,.55],[.716,.386,.39]
 ])
 for(const sign of [-1,1]){
   oval(head,skin,sign*.344,.303,.015,.137,.182,.129)
   oval(head,shade,sign*.385,.3,-.025,.046,.087,.07)
   oval(head,coal,sign*.128,.331,-.315,.041,.061,.028)
   oval(head,linen,sign*.124,.341,-.328,.012,.014,.009)
   block(head,grey,sign*.139,.404,-.314,.131,.026,.028,turn(0,0,.09*sign))
   const cx=sign*.145
   for(const dir of [-1,1]){
     block(head,shoe,cx,.336+dir*.069,-.333,.227,.017,.022)
     block(head,shoe,cx+dir*.113,.336,-.333,.017,.139,.02)
   }
   seam(head,shoe,[sign*.259,.362,-.329],[sign*.354,.37,-.007],.019)
   block(head,gold,sign*.252,.365,-.335,.027,.026,.025)
 }
 block(head,shoe,0,.343,-.334,.072,.016,.022)
 oval(head,skin,0,.269,-.316,.079,.092,.089)
 for(const s of [-1,1])seam(head,0x9d5245,[0,.178,-.298],[s*.07,.193,-.294],.015)
 form(head,coal,0,0,0,[
   [.19,.44,.236,.174],[.286,.604,.263,.175],[.397,.704,.373,.119],
   [.508,.743,.669,.014],[.63,.68,.658],[.73,.5,.46,-.026],[.765,.337,.331,-.041]
 ])
 for(const sign of [-1,1]){
   oval(head,grey,sign*.307,.478,-.046,.171,.31,.44,turn(.37,0,0))
   oval(head,silver,sign*.346,.471,-.005,.086,.203,.37,turn(.4,0,0))
   block(head,grey,sign*.326,.384,-.11,.05,.148,.079,turn(-.15,0,.13*sign))
   oval(head,grey,sign*.254,.406,.243,.209,.193,.176,turn(0,0,.55*sign))
   oval(head,silver,sign*.265,.399,.273,.151,.082,.128,turn(0,0,.52*sign))
   oval(head,grey,sign*.199,.358,.297,.194,.082,.071,turn(0,0,.38*sign))
   oval(head,0x434b54,sign*.116,.337,.295,.161,.104,.053,turn(0,0,.31*sign))
 }
 oval(head,0x444d5a,-.055,.634,-.107,.693,.322,.604,turn(.04,0,-.16))
 oval(head,grey,-.06,.693,-.155,.574,.195,.477,turn(.09,.24,-.14))
 oval(head,0x333e4d,.12,.611,-.247,.494,.174,.292,turn(-.24,-.11,.4))
 oval(head,0x495563,.002,.328,.291,.28,.085,.078)
 oval(head,0x39424e,-.044,.591,.241,.539,.154,.186,turn(.29,.03,.16))
 // Cross-body strap, leather flap, brass hardware and a school shield.
 seam(coat,leather,[.27,.823,.098],[.287,.783,.236],.078,.066)
 block(coat,leather,.285,.731,.237,.084,.132,.048,turn(-.16,0,-.12))
 seam(coat,leather,[.29,.69,.236],[-.009,.4,.245],.09,.039)
 seam(coat,saddle,[.29,.69,.254],[-.009,.4,.263],.059,.015)
 block(coat,gold,.197,.595,.273,.122,.049,.025,turn(0,0,-.82))
 seam(coat,leather,[.275,.837,.12],[.276,.82,-.15],.075,.064)
 seam(coat,leather,[.276,.847,-.157],[.308,.617,-.239],.067,.032)
 seam(coat,leather,[.308,.62,-.234],[.312,.35,-.112],.067,.032)
 block(bag,leather,0,-.218,.14,.566,.432,.17,blank,.056)
 block(bag,saddle,0,-.202,.155,.565,.398,.175,blank,.05)
 block(bag,leather,0,-.136,.173,.587,.275,.175,blank,.034)
 block(bag,0xc9753e,0,-.12,.193,.574,.259,.153,blank,.039)
 block(bag,welt,0,-.216,.271,.449,.012,.008)
 block(bag,leather,0,.053,.143,.181,.031,.034)
 for(const sign of [-1,1]){
   seam(bag,leather,[sign*.085,.054,.143],[sign*.107,.002,.143],.029)
   block(bag,leather,sign*.184,-.277,.252,.056,.226,.044,blank,.019)
   block(bag,gold,sign*.184,-.263,.284,.076,.073,.024)
   block(bag,leather,sign*.184,-.267,.296,.042,.031,.009)
   block(bag,gold,sign*.184,-.269,.303,.009,.041,.009)
   block(bag,gold,sign*.276,-.049,.129,.041,.083,.049)
 }
 patch(bag,gold,.275,[-.092,-.034],[-.089,-.144],[0,-.201],[.089,-.144],[.092,-.034],[0,-.016])
 patch(bag,forest,.28,[-.077,-.046],[-.075,-.135],[0,-.185],[.075,-.135],[.077,-.046],[0,-.031])
 patch(bag,gold,.285,[-.058,-.092],[.058,-.092],[0,-.057])
 for(const k of [-1,0,1])block(bag,gold,.033*k,-.114,.287,.013,.035,.005)
 block(bag,gold,0,-.139,.287,.099,.009,.005)
 const bone=.512
 const limbs=[-1,1].map(sign=>{
   const thigh=joint(pelvis,'thigh',sign*.17,0,0)
   const shin=joint(thigh,'shin',0,-bone,0)
   const foot=joint(shin,'shoe',0,-bone,0)
   const arm=joint(coat,'sleeve',sign*.408,.703,0)
   const elbow=joint(arm,'cuff',0,-.38,0)
   form(thigh,trouser,0,0,0,[[-.524,.236,.276],[-.427,.263,.308],
     [-.14,.278,.36],[.02,.273,.339]])
   oval(shin,trouser,0,.002,0,.245,.214,.277)
   form(shin,suit,0,0,0,[[-.493,.241,.257],[-.428,.236,.242],
     [-.218,.251,.294,.014],[-.05,.243,.274],[.017,.219,.241]])
   block(shin,trouser,0,-.469,0,.245,.052,.258)
   block(foot,sole,0,-.091,-.093,.278,.084,.458,blank,.026)
   block(foot,shoe,0,-.035,-.095,.274,.131,.455,blank,.046)
   block(foot,0x493334,0,.013,-.052,.261,.132,.31,turn(-.25),.051)
   block(foot,leather,0,-.017,.137,.072,.109,.018)
   oval(arm,navy,0,-.017,0,.238,.23,.265)
   form(arm,navy,0,0,0,[[-.39,.19,.219],[-.29,.21,.233],[-.085,.236,.265],[0,.23,.259]])
   oval(elbow,navy,0,.008,0,.194,.208,.213)
   form(elbow,navy,0,0,0,[[-.312,.177,.205],[-.183,.194,.216],[.013,.193,.208]])
   block(elbow,linen,0,-.326,0,.173,.056,.185)
   for(const y of [-.198,-.237,-.276])oval(elbow,gold,sign*.068,y,.081,.024,.026,.034)
   if(sign===1){
     block(elbow,leather,0,-.361,0,.161,.043,.169)
     oval(elbow,gold,.079,-.358,.018,.04,.077,.079)
   }
   oval(elbow,skin,0,-.437,-.006,.174,.221,.196)
   oval(elbow,skin,-sign*.053,-.421,-.089,.086,.133,.088,turn(.24))
   return {thigh,shin,foot,arm,elbow,sign}
 })
 const fabric=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
 for(const [pivot,{positions,colors}] of parts){
   if(!positions.length)continue
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.computeVertexNormals()
   const piece=new T.Mesh(g,fabric)
   piece.receiveShadow=true
   pivot.add(piece)
 }
 parts.clear()
 const shadowGeo=new T.CircleGeometry(1,22)
 const fade=[1,1,1,.38]
 for(let i=1;i<shadowGeo.attributes.position.count;i++)fade.push(1,1,1,0)
 shadowGeo.setAttribute('color',new T.Float32BufferAttribute(fade,4))
 const shadow=new T.Mesh(shadowGeo,new T.MeshBasicMaterial({
   color:0x0e1a27,transparent:true,vertexColors:true,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
 }))
 shadow.rotation.x=-Math.PI/2
 shadow.position.y=.014
 root.add(shadow)

 const tau=2*Math.PI
 const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
 let last,phase=0,pace=0
 function pose(t,speed=0){
   const dt=last===undefined?0:Math.max(0,Math.min(t-last,.1))
   last=t
   // Accelerated map travel uses 6 units/s for walking and 12 for sprinting.
   const v=Math.abs(speed)*.5
   pace+=(v-pace)*(1-Math.exp(-dt*(v>pace?14:20)))
   const walking=smooth(pace,0,.78),running=smooth(pace,3,6)
   const duty=.603-.239*running
   const stride=(1.47+running*1.75)*Math.min(1,pace/1.65)
   phase=(phase+(stride?dt*Math.min(pace/stride,2.5)*walking:0))%1
   const cycle=phase*tau,crossing=Math.cos(cycle)*walking,balance=Math.sin(cycle)*walking
   const breathe=Math.sin(t*2.38)*(1-walking)
   const pump=Math.cos(cycle*2)*walking
   pelvis.position.set(.042*balance,1.105-.041*pump-.022*walking+.036*running,0)
   pelvis.rotation.set(0,.095*crossing,.032*balance)
   coat.position.y=.009*breathe
   coat.rotation.set(-.055*walking-.174*running,-(.205+.115*running)*crossing,-.045*balance)
   head.rotation.set(.031*walking+.118*running+.016*Math.sin(t*1.55),
     (.132+.079*running)*crossing+.14*Math.sin(t*.91)*(1-walking),.018*balance+.012*breathe)
   scarf.rotation.set(-.27-.062*Math.sin(t*2.7)-.22*running-.09*pump,0,-.12-.22*balance)
   bag.position.y=.46-.023*pump-.011*running+.006*breathe
   bag.rotation.set(-.051+.055*pump-.066*running,.069*crossing,.14+.092*balance)
   shadow.scale.set(.83,.64+walking*.29,1)
   for(const {thigh,shin,foot,arm,elbow,sign} of limbs){
     // Each foot stays planted until toe-off. Solve two equal-length leg
     // segments from the moving hip to the planted or airborne ankle.
     const u=(phase+(sign<0?.5:0))%1
     const swing=Math.max(0,(u-duty)/(1-duty))
     const lift=Math.sin(Math.PI*swing)*walking
     const fwd=u<duty?u/duty-.5:.5-smooth(swing,0,1)
     const z=fwd*stride*duty*walking+sign*.016*crossing
     const ankle=.134+lift*(.212+.31*running)
     const drop=pelvis.position.y-ankle+sign*.0054*balance
     const bend=Math.acos(Math.min(1,Math.hypot(z,drop)/(2*bone)))
     const pitch=Math.atan2(-z,drop)
     thigh.rotation.x=pitch+bend
     shin.rotation.x=-2*bend
     foot.rotation.set(-pitch+bend+lift*(swing-.75)*(.68+running),-sign*.081,0)
     arm.rotation.set(-.084-sign*crossing*(.446+.395*running)+.03*breathe,
       -sign*(.043+.117*running),sign*(.09+.081*running+.017*breathe))
     elbow.rotation.x=.211+.121*walking+1.004*running+.096*Math.max(0,-sign*crossing)
   }
 }
 pose(0)
 last=undefined
 return {root,pose}
}
