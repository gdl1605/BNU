import * as T from 'three';
import {student} from './cast.js';
import {clamp} from './engine.js';

const $=name=>document.getElementById(name);
const actors=[
 ['lin','林砚','摄影　/　412 上铺','“手套是我自己缝的。虎口那儿线打了死结，你一眼就能认出来。”','alert'],
 ['niu','牛牛','场记　/　412 下铺','“你说要拍一条回宿舍的路，我就留了门。谁知道这一等就是一夜。”','warm'],
 ['first','第一条','废片　/　未归还','“我也听见他叫我回去。为什么你能走出画面？”','afraid']
];
const numbers=['01','02','03'];
const poses=['正面','侧身','举机','挡脸','转身'];
const sizes=['近景','特写','全身'];

// An actor's audition clip doubles as a completely optional story fragment.
const readings=[
 ['关机前我试了一遍焦。','“牛牛，刚才那条不要了。”','“你听，快门自己又响了。”'],
 ['“我会给你留门。就按昨晚说的敲。”','门外传来约好的敲门声。','“等会儿。你明明就在我面前。”'],
 ['“你对着镜头说过多少次重来？”','“每一次我都得从这块砖上醒过来。”','“这一次，留我到片尾。行吗？”']
];
function playhead(s,dt){
 if(!s.take)return null;
 const t=s.take.time+=dt;
 const k=s.actor,part=t<2.37?0:t<5.04?1:2;
 if(s.take.part!==part){
  $('castLine').textContent=readings[k][part];s.take.part=part;
  if(part===1&&k===1)s.sound('knock');
  if(part===2&&k===0)s.sound('snap')
 }
 if(t>=8.2){s.stop();return null}
 $('castTape').style.width=(100*t/8.2)+'%';
 const S=(from,to)=>T.MathUtils.smoothstep(t,from,to);
 const arch=(a,b,c,d)=>S(a,b)-S(c,d);
 const look=[-.45*arch(.22,.87,1.52,2.14),.93*arch(2.48,3.33,4.61,5.67),-.25*arch(.5,1.57,4.83,6)][k];
 return {
  rotation:[.46*arch(.1,1.18,1.5,2.18),.52*arch(2.72,3.62,4.71,5.6),.29*arch(0,1.24,4.37,6)][k],
  film:k===0?arch(2.81,4.03,5.42,6.21):0,cover:k===2?arch(2.08,2.83,4.19,5.15):0,
  human:k===2?S(.56,6.89):1,reach:k===2?.73*S(5.52,6.81):0,
  adjust:k===1?.922*arch(.42,1.19,1.82,2.53)+.078*arch(1.16,1.36,1.59,1.86):0,
  talk:(k===0&&part===0||k===1&&part===1)?0:arch(.27,.5,1.91,2.23)+arch(2.71,2.93,4.53,4.82)+arch(5.48,5.7,7.73,8.12),
  pitch:k===0?.19*arch(.77,1.34,1.86,2.33):k===2?.24*arch(.09,1.3,3.64,5.46):0,
  look,emotion:k===2?'afraid':k===1&&part===0?'warm':t>5?'alert':'tired'
 }
}

export function portraitPanel(open,close,unlocked,sound){
 // The persistent 3D preview only needs an identity token. Keep the closed panel and its callbacks collectible.
 const index={session:Symbol(),actor:0,pose:0,size:0,rotation:-.17,gaze:null,human:.18,sound,take:null};
 const option=(id,text)=>'<button id="'+id+'">'+text+'</button>';
 open('portrait',`<div id="portraits">
  <div id="poseDrag" aria-label="拖动旋转人物"></div>
  <div class="castTop"><b><i></i>CAM 03　/　京师电影社</b><span>人物试镜　　<span id="castCount"></span></span></div>
  <section class="castFile">
   <div class="castNames">${actors.map((a,i)=>option('person'+i,unlocked||i<2?a[1]:'未显影')).join('')}</div>
   <h2 id="castName"></h2><p id="castRole"></p>
   <blockquote id="castLine" aria-live="polite"></blockquote>
   <button id="castPlay"><span>▷　放映试镜带</span><i id="castTape"></i></button>
   <div class="castModes">
    <div><b>景别</b>${sizes.map((s,i)=>option('size'+i,s)).join('')}</div>
    <div><b>动作</b>${poses.map((s,i)=>option('pose'+i,s)).join('')}</div>
    <label id="castTone" hidden>还原<input id="castHuman" type="range" min="0" max="100" value="18"><span id="castPercent">18%</span></label>
   </div>
   <p id="castUnlock"></p>
   ${option('done','←　返回异闻图鉴')}
  </section>
  <div class="castCamera"><span id="focal"></span><span>拖动旋转　 /　 轻触复位</span></div></div>`);
 const highlight=(list,k,prefix)=>list.forEach((_,i)=>$(prefix+i).setAttribute('aria-pressed',String(k===i)));
 index.stop=()=>{
  if(!index.take)return;
  index.take=null;
  $('castLine').textContent=actors[index.actor][3];
  $('castPlay').firstChild.textContent='▷　放映试镜带';
  $('castTape').style.width='0%';
  $('castTone').hidden=index.actor!==2;
  sound('off')
 };
 const refresh=()=>{
  index.stop();
  const k=index.actor,entry=actors[k];
  $('castName').textContent=entry[1];$('castRole').textContent=entry[2];$('castLine').textContent=entry[3];
  $('castCount').textContent=numbers[k]+' / 03';$('castTone').hidden=k!==2;
  $('castUnlock').textContent=unlocked?'':'第四夜取得一个结局后，第三卷试镜带会显影。';
  $('focal').textContent=['50 mm','85 mm','35 mm'][index.size]+'　/　'+poses[index.pose];
  highlight(actors,k,'person');highlight(poses,index.pose,'pose');highlight(sizes,index.size,'size')
 };
 actors.forEach((entry,i)=>{
  const b=$('person'+i);b.disabled=i===2&&!unlocked;
  b.onclick=()=>{index.actor=i;index.pose=0;index.rotation=i===1?.19:-.17;index.gaze=null;refresh()}
 });
 poses.forEach((_,i)=>$('pose'+i).onclick=()=>{
  index.pose=i;index.rotation=[-.17,1.24,.29,-.41,Math.PI-.08][i];
  if(i>=2&&i<=3&&index.size===1)index.size=0;
  refresh()
 });
 sizes.forEach((_,i)=>$('size'+i).onclick=()=>{index.size=i;refresh()});
 $('castHuman').oninput=e=>{index.human=+e.target.value/100;$('castPercent').textContent=e.target.value+'%'};
 $('castPlay').onclick=()=>{
  if(index.take){index.stop();return}
  index.pose=index.size=0;index.rotation=0;refresh();
  index.gaze=null;index.take={time:0,part:-1};
  $('castPlay').firstChild.textContent='■　停止放映';
  $('castTone').hidden=true;sound('click')
 };
 const target=$('poseDrag');
 target.onwheel=e=>{
  e.preventDefault();
  const scale=[1,0,2],n=scale[clamp(scale.indexOf(index.size)+(e.deltaY>0?1:-1),0,2)];
  if(n!==index.size){index.size=n;refresh()}
 };
 let hold=null;
 target.onpointerdown=e=>{
  index.stop();target.setPointerCapture(e.pointerId);hold={id:e.pointerId,x:e.clientX,value:index.rotation};
  index.gaze=null
 };
 target.onpointermove=e=>{
  if(hold?.id===e.pointerId){
   index.rotation=hold.value+(e.clientX-hold.x)*5.9/Math.min(innerWidth,840);
  }else if(!hold&&e.pointerType==='mouse'){
   index.gaze=[(e.clientX/innerWidth-.67)*1.11,(.45-e.clientY/innerHeight)*.63]
  }
 };
 target.onpointerleave=()=>index.gaze=null;
 target.onpointerup=e=>{
  if(hold?.id===e.pointerId&&Math.abs(e.clientX-hold.x)<5)index.rotation=-.13;
  hold=null
 };
 target.onlostpointercapture=()=>hold=null;
 $('done').onclick=()=>{index.stop();close()};
 refresh();return index
}

// Separate preview scene sharing the run-time meshes, rig and material cache.
export function makeStudio(renderer){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.06,19);
 const subjects=actors.map(([id])=>student(scene,id));
 const ambient=new T.HemisphereLight(0xc2dbf0,0x775842,.84);
 const key=new T.DirectionalLight(0xffd7b4,1.38),rim=new T.DirectionalLight(0xa1e2da,2.55);
 key.position.set(-2,3.1,2.35);rim.position.set(2.3,2,-3);
 const eyeLight=new T.PointLight(0xffd8b4,.28,3.2,1.68);
 eyeLight.position.set(.48,1.71,1.07);
 scene.add(key,rim,ambient,eyeLight);
 const cloth=new T.ShaderMaterial({
  vertexShader:`varying vec3 pt;
  void main(){pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 pt;
  float hash(vec2 p){return fract(sin(dot(p,vec2(12.98,44.13)))*18571.55);}
  void main(){
   vec2 p=pt.xy;
   float light=exp(-.36*pow(length((p-vec2(.08,.2))*vec2(1.4,.69)),2.));
   float v=.44+.12*cos(p.x*7.+sin(p.y*.54))+.04*cos(p.x*17.);
   float linen=hash(floor(p*116.))*.08+cos(p.x*74.)*.013;
   float crease=.15*smoothstep(.66,.97,cos(p.x*2.6));
   vec3 color=mix(vec3(.006,.011,.014),vec3(.099,.15,.135),light*(v+linen+crease));
   color+=vec3(.019,.014,.013)*smoothstep(.91,.96,sin(p.y*8.1-p.x*1.4));
   gl_FragColor=vec4(color,1.);
   #include <colorspace_fragment>
  }`});
 const backing=new T.Mesh(new T.PlaneGeometry(44,14),cloth);backing.position.set(0,1.33,-2.04);scene.add(backing);
 const base=new T.Mesh(new T.PlaneGeometry(32,20),new T.MeshPhongMaterial({color:0x182223}));base.rotation.x=-Math.PI/2;scene.add(base);
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(0.,0.,0.,.94*exp(-dot(p,p)*26.));}'
 });
 const floor=new T.Mesh(new T.PlaneGeometry(2.78,1.44),mat);floor.rotation.x=-Math.PI/2;floor.position.set(.1,.007,-.095);scene.add(floor);
 const target=new T.Vector3(),gaze=new T.Vector3();
 let last=null,old=-1,greeting=0,rot=0,film=0,cover=0,y=1.465,dist=1.3,human=0;
 const move=(a,b,r)=>a+(b-a)*r;
 return function view(data,t,dt){
  const w=innerWidth,h=innerHeight,a=w/h,small=a<.94,full=data.size===2;
  const anchor=small?.5:.665;
  const center=small?.32:.49;
  cam.aspect=a;cam.fov=[38,28,41][data.size];
  const vFov=2*Math.tan(cam.fov*Math.PI/360);
  const near=[1.496,1.622,.889][data.size],amount=[.84,.468,2.09][data.size];
  const aimDistance=amount/(vFov*(small?Math.min(.58,a*1.05):1));
  const clip=playhead(data,dt);
  const fresh=last!==data.session||old!==data.actor;
  const u=fresh?1:1-Math.exp(-10.8*dt);
  if(fresh){last=data.session;old=data.actor;rot=data.rotation;greeting=0}
  greeting=clip||data.pose>=2?4:greeting+dt;
  const beat=(a,b)=>T.MathUtils.smoothstep(greeting,a,b);
  const adjust=clip?.adjust??(data.actor===1?beat(.59,1.38)-beat(1.83,2.62):0);
  rot=move(rot,clip?.rotation??data.rotation,u);dist=move(dist,aimDistance,u);
  y=move(y,near,u);film=move(film,clip?.film??Number(data.pose===2),u);cover=move(cover,clip?.cover??Number(data.pose===3),u);
  human=move(human,clip?.human??(data.actor===2?data.human:1),u);
  cam.position.set(0,y,dist);cam.rotation.set(0,0,0);
  cam.setViewOffset(w,h,(.5-anchor)*w,(.5-center)*h,w,h);
  for(let i=0;i<subjects.length;i++)subjects[i].root.visible=i===data.actor;
  const subject=subjects[data.actor];
  subject.root.rotation.y=rot;
  const eye=data.gaze||[0,0];
  target.set(eye[0],1.626+eye[1],Math.max(.95,dist));
  if(fresh)gaze.copy(target);else gaze.lerp(target,1-Math.exp(-10*dt));
  subject.pose(t,dt,{film,cover,human,adjust,emotion:clip?.emotion??actors[data.actor][4],talk:clip?.talk,reach:clip?.reach,pitch:clip?.pitch,look:(clip?.look||0)+.032*Math.sin(t*.91),gazeAt:Math.cos(rot)>.12&&Math.abs(clip?.look||0)<.18?gaze:null});
  eyeLight.intensity=(full?.31:.26)+.029*Math.sin(t*.69);
  rim.color.setHex(data.actor===2?0xff805c:0xa1e2da);
  renderer.render(scene,cam)
 }
}
