import * as T from 'three'
import {createAvatar} from './avatar.mjs'

const vec=(...a)=>new T.Vector3(...a), pi=Math.PI
const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
const mix=T.MathUtils.lerp
function group(parent,x=0,y=0,z=0){
 const g=new T.Group()
 g.position.set(x,y,z);parent.add(g)
 return g
}

// Batch the sculpted pieces of each joint by vertex colour. No external models.
function sculpt(){
 const p=[],n=[],c=[],m=new T.Matrix4(),q=new T.Quaternion(),v=vec(),normal=new T.Matrix3()
 function add(geo,col,x,y,z,w=1,h=1,d=1,rz=0,rx=0,ry=0){
   const color=new T.Color(col)
   q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
   m.compose(vec(x,y,z),q,vec(w,h,d));normal.getNormalMatrix(m)
   for(let i=0;i<(geo.index?.count??geo.attributes.position.count);i++){
     const k=geo.index?geo.index.getX(i):i
     v.fromBufferAttribute(geo.attributes.position,k).applyMatrix4(m)
     p.push(v.x,v.y,v.z)
     v.fromBufferAttribute(geo.attributes.normal,k).applyNormalMatrix(normal)
     n.push(v.x,v.y,v.z);c.push(color.r,color.g,color.b)
   }
 }
 const sphere=new T.SphereGeometry(.5,20,14),cube=new T.BoxGeometry()
 const oval=(...args)=>add(sphere,...args),box=(...args)=>add(cube,...args)
 const rim=(color,x,y,z,r,a)=>add(new T.TorusGeometry(r,a,8,40),color,x,y,z)
 const line=(color,r,...pts)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>vec(...a))),12,r,6),color,0,0,0)
 function finish(parent){
   const geo=new T.BufferGeometry()
   for(const [name,arr] of [['position',p],['normal',n],['color',c]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,3))
   const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,emissive:0x1a0d08}))
   parent.add(mesh);return mesh
 }
 return {oval,box,rim,line,finish}
}
function faceOfElder(head){
 // createAvatar faces local -Z. Model the features front-on in a separate frame.
 const headpiece=group(head,0,.397,-.031)
 headpiece.rotation.y=pi
 const b=sculpt(),{oval,line,rim}=b
 const skin=0xf3bd8e,hair=0xf9f4de,shadow=0x919c9f,pearl=0xd3d9d5
 const glasses=0x694930,gold=0xffcf72
 oval(skin,0,.019,0,.87,.898,.788)
 oval(skin,0,-.148,.027,.757,.567,.713)
 oval(shadow,0,.12,-.132,.916,.845,.668)
 for(const sign of [-1,1]){
   const x=sign*.174
   oval(0xe49b72,sign*.422,-.047,.012,.164,.234,.124)
   oval(0xbf724e,sign*.452,-.047,.073,.075,.121,.029)
   oval(pearl,sign*.392,.117,-.016,.169,.383,.431,sign*.077)
   oval(hair,sign*.421,.104,.087,.084,.258,.233,sign*.142)
   oval(0xf0ad80,sign*.265,-.128,.302,.164,.077,.032,-sign*.18,0,sign*.56)
   // Arched white brows and wire reading glasses with brass hinges.
   line(0x899297,.028,[x-.094,.106,.405],[x,.132,.419],[x+.094,.114,.405])
   line(hair,.017,[x-.094,.124,.414],[x,.147,.426],[x+.094,.13,.411])
   rim(glasses,x,-.045,.423,.137,.014)
   rim(gold,x,-.045,.435,.132,.005)
   line(glasses,.012,[sign*.31,-.028,.43],[sign*.409,.005,.277],[sign*.445,.037,.025])
   oval(gold,sign*.316,-.029,.428,.041,.032,.033)
   line(0xfff6ca,.007,[x-.103,.002,.431],[x-.084,.028,.431],[x-.055,.052,.431])
   line(0xbf7557,.007,[sign*.308,-.094,.278],[sign*.336,-.112,.245],[sign*.345,-.118,.229])
 }
 line(glasses,.013,[-.043,-.042,.423],[0,-.016,.44],[.043,-.042,.423])
 oval(0xe69e6d,0,-.118,.408,.128,.124,.136)
 line(0x8d4636,.014,[-.084,-.24,.352],[0,-.261,.356],[.084,-.24,.352])
 for(const s of [-1,1])oval(hair,s*.07,-.202,.381,.158,.062,.068,-s*.21)
 // Swept silver hair with a side part, separate locks and darker roots.
 oval(pearl,.017,.351,-.036,.86,.391,.696,-.05)
 oval(hair,-.055,.387,.119,.687,.302,.501,.19)
 oval(0xe7e6db,.284,.286,.169,.338,.274,.318,-.62)
 oval(hair,.267,.332,.207,.306,.209,.289,-.61)
 oval(pearl,-.169,.318,.244,.55,.203,.263,.314)
 oval(hair,-.116,.351,.254,.595,.188,.288,.28)
 for(let i=0;i<3;i++)line(0xd7dad4,.006,[-.33,.275+i*.028,.315],[-.152,.286+i*.034,.383],[.076,.355+i*.029,.337])
 b.finish(headpiece)
 const eyes=group(headpiece,0,-.016,.395),e=sculpt()
 for(const s of [-1,1]){
   e.oval(0xfffbe7,s*.158,0,-.025,.119,.132,.058)
   e.oval(0x392d2b,s*.155,0,.002,.083,.109,.034)
   e.oval(0x171d24,s*.155,.007,.015,.063,.078,.016)
   e.oval(0xffffff,s*.155-.013,.028,.026,.021,.022,.01)
 }
 e.finish(eyes)
 return eyes
}
function retiree(){
 const actor=createAvatar(),hips=actor.root.getObjectByName('hips'),coat=actor.root.getObjectByName('coat')
 const head=actor.root.getObjectByName('head')
 for(const node of head.children)node.visible=false
 for(const name of ['satchel','scarf'])actor.root.getObjectByName(name).visible=false
 const colors=new Map([[0x234363,0x345752],[0x355a75,0x53736a],[0x142940,0x143737],[0x087765,0xa33739],[0x095449,0x761e32],[0x314962,0x60584d],[0x223650,0x3e4448]])
 // Remap only the older professor's tailoring, keeping the gait rig.
 const tmp=new T.Color()
 actor.root.traverse(o=>{
   const attr=o.geometry?.attributes.color
   if(!attr||attr.itemSize!==3)return
   for(let i=0;i<attr.count;i++){
     const color=colors.get(tmp.fromBufferAttribute(attr,i).getHex())
     if(color)tmp.setHex(color).toArray(attr.array,3*i)
   }
 })
 const eyes=faceOfElder(head)
 const suit=sculpt()
 suit.box(0xfff7ed,.192,.539,-.238,.13,.054,.022,-.16)
 suit.box(0x284d45,.192,.502,-.249,.178,.043,.022)
 suit.finish(coat)
 actor.root.name='老校长'
 return {...actor,hips,coat,head,eyes}
}
function record(parent){
 const folder=group(parent),b=sculpt()
 const jade=0x09594d,gold=0xffcd65
 b.box(0xf8dc99,0,0,0,.555,.699,.102)
 for(const sign of [-1,1])b.box(jade,0,0,sign*.059,.58,.72,.029)
 b.box(0x12423f,-.268,0,0,.063,.72,.15)
 b.box(0x9e3837,.14,-.351,0,.053,.119,.032)
 for(const x of [-.21,.26])b.box(gold,x,0,.075,.009,.67,.005)
 for(const y of [-.33,.33])b.box(gold,.025,y,.075,.47,.008,.005)
 for(const j of [-1,1])b.box(0xbe8950,-.27,j*.272,0,.064,.027,.156)
 // A brass key is fastened to the cover of the handover register.
 b.rim(gold,.026,-.032,.091,.058,.014)
 b.box(gold,.026,-.177,.092,.024,.18,.027)
 for(const y of [-.207,-.25])b.box(gold,.061,y,.092,.065,.026,.029)
 b.finish(folder)
 const c=document.createElement('canvas')
 c.width=640;c.height=256
 const ctx=c.getContext('2d')
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffde90'
 ctx.font='bold 111px KaiTi,serif';ctx.fillText('校务交接簿',320,82)
 ctx.font='56px KaiTi,serif';ctx.fillText('北 京 师 范 大 学',320,194)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 const print=new T.Mesh(new T.PlaneGeometry(.456,.182),new T.MeshBasicMaterial({map:tex,transparent:true}))
 print.position.set(.025,.178,.077);folder.add(print)
 return folder
}

// Aim the two linked sleeves at the hand's grip. The pole vector guides the
// elbow away from the torso without allowing either bone to stretch.
function grip(actor,stage,target,pole,amount){
 const arm=actor.hand,cuff=actor.cuff
 const p=arm.parent.worldToLocal(stage.localToWorld(target)).sub(arm.position)
 const length=T.MathUtils.clamp(p.length(),.084,.815)
 const axis=p.normalize(),along=(length*length+.38*.38-.437*.437)/(2*length)
 const elbow=pole.addScaledVector(axis,-pole.dot(axis)).normalize()
   .multiplyScalar(Math.sqrt(Math.max(0,.38*.38-along*along))).addScaledVector(axis,along)
 const down=vec(0,-1,0),q=new T.Quaternion().setFromUnitVectors(down,elbow.clone().normalize())
 const forearm=axis.multiplyScalar(length).sub(elbow).applyQuaternion(q.clone().invert()).normalize()
 arm.quaternion.slerp(q,amount)
 cuff.quaternion.slerp(new T.Quaternion().setFromUnitVectors(down,forearm),amount)
}
function wrist(actor,sign){
 actor.hand=actor.root.getObjectByName('coat').children.find(c=>c.name==='sleeve'&&c.position.x*sign>0)
 actor.cuff=actor.hand.getObjectByName('cuff')
}

export function makeHandover(world){
 const stage=group(world,-4.35,.178,50.7)
 stage.name='京师交接';stage.visible=false
 const elder=retiree(),player=createAvatar(),book=record(stage)
 const studentHead=player.root.getObjectByName('head')
 stage.add(elder.root,player.root)
 wrist(elder,-1);wrist(player,1)
 const camera=new T.PerspectiveCamera(44,1,.055,590)
 const sky=new T.Mesh(new T.SphereGeometry(465,32,16),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,fog:false,
   vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 ray;void main(){vec3 v=normalize(ray);float h=smoothstep(0.,.8,max(v.y,0.));vec3 c=mix(vec3(.99,.89,.68),vec3(.17,.55,.87),pow(h,.41));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'
 }))
 sky.renderOrder=-20;sky.frustumCulled=false;stage.add(sky)
 let active=false,reduced=false,shot=0,stamp=-1,prev=-1,clock=0
 function begin(skipMotion=false){
   active=true;stage.visible=true;reduced=!!skipMotion
   prev=stamp=-1;clock=shot=0
 }
 function cue(i){
   if(Number.isInteger(i)&&i>=0&&i<=3){shot=i;stamp=-1}
 }
 function frame(now,w,h){
   if(!active)return
   if(stamp<0)stamp=now
   if(prev>=0&&!reduced)clock+=Math.min(.1,Math.max(0,now-prev)*.001)
   prev=now
   const t=reduced?[3,.45,1.32,.98][shot]:Math.max(0,(now-stamp)*.001)
   const narrow=w/h<.82,aspect=w/h
   const offer=shot===2?ease(t,.14,1.11):Number(shot>2)
   const receive=shot===2?ease(t,1.57,2.52):Number(shot>2)
   const wave=shot===3?ease(t,0,.54)*(1-ease(t,1.65,2.15)):0
   const turn=shot===3?ease(t,1.84,2.53):0
   const leave=shot===3?Math.max(0,t-2.3):0
   const distance=leave<.42?2.95*leave*leave:2.478*(leave-.21)
   const walking=ease(leave,0,.38)
   const nod=shot===1||shot===3?.153*Math.sin(pi*ease(t,.12,1.04)):0
   const drift=Math.sin(clock*.84)
   elder.root.position.set(.82-.105*offer*(1-receive)+distance*.94,0,-.03-distance*.34)
   elder.root.visible=leave<5
   elder.root.rotation.y=2.145-3.37*turn
   elder.pose(clock,walking*2.52)
   elder.head.rotation.y=mix(.203+drift*.038+.11*Number(shot===1),elder.head.rotation.y,turn)
   elder.head.rotation.x-=nod+.12*offer*(1-receive)
   elder.head.rotation.z+=.038*Math.cos(clock*1.3)*(1-turn)
   const blink=clock%3.62
   elder.eyes.scale.y=1-.92*Math.max(0,1-Math.abs(blink-2.28)/.098)
   player.root.position.set(-.89+.09*offer*(1-receive),0,.072)
   player.root.rotation.y=-1.77+.36*turn
   player.pose(clock)
   studentHead.rotation.y=.025*drift
   studentHead.rotation.x=-.16*offer*(1-receive)-.11*Math.sin(pi*ease(t,1.5,2.55))*Number(shot===2)
   book.position.set(.482-.435*offer-.526*receive,1.537+.217*offer-.26*receive+.008*drift,.395+.064*offer-.02*receive)
   book.rotation.set(-.174,-.3+.277*offer+.47*receive,-.085+.058*offer+.132*receive)
   if(shot<3||wave){
     const hand=stage.worldToLocal(book.localToWorld(vec(.25,-.132,.098)))
     if(shot===3)hand.set(1.46+.136*Math.sin(t*11.2),2.414+.028*Math.sin(t*5),.395)
     grip(elder,stage,hand,vec(-1,-.55,.52),shot<3?1-ease(t,1.54,2.29)*Number(shot===2):wave)
   }
   if(offer)grip(player,stage,stage.worldToLocal(book.localToWorld(vec(-.245,-.127,.096))),vec(1,-.68,.41),offer)
   const eye=vec(),look=vec()
   let height,width,offset=narrow?-.31:-.23
   if(shot===0){
     // Logarithmic approach keeps the final steps of the dolly gentle.
     const f=ease(t,0,3),u=(Math.pow(13,1-f)-1)/12
     eye.set(-.42-24*u,2.03+33*u,6.45+43*u)
     look.set(1.8*u,1.53+8*u,-30*u)
     height=4.77+58*u;width=3.63+83*u
     offset*=f
   }else if(shot===1){
     const glide=ease(t,0,3)
     eye.set(-.588+.19*glide,2.415,2.67-.18*glide)
     look.set(.645,2.153,.067)
     height=2.56-.13*glide;width=1.78
   }else if(shot===2){
     const x=book.position.x*.56
     eye.set(x+.027,2.28,3.64)
     look.set(x,1.975,.315)
     height=3.10;width=2.65
   }else{
     eye.set(-.225,2.15,5.96)
     look.set(.08-.82*turn,1.635,0)
     height=4.65;width=3.97
   }
   camera.aspect=aspect
   camera.fov=360/pi*Math.atan(Math.max(height,width/aspect)/(2*eye.distanceTo(look)))
   camera.position.copy(stage.position).add(eye)
   camera.lookAt(look.add(stage.position))
   camera.updateProjectionMatrix()
   camera.projectionMatrix.elements[9]=offset
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   camera.updateMatrixWorld()
   sky.position.copy(eye)
 }
 function stop(){stage.visible=false;active=false}
 return {camera,begin,cue,frame,stop}
}
