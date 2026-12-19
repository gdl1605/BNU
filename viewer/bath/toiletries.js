import * as T from 'three';

const {sin,cos,PI,sqrt,abs,exp} = Math;
const {clamp,damp} = T.MathUtils;
const tau = PI * 2;

// Each rigid part is one mesh, including its embossed decorations.
function sculpt() {
  const vertices=[], colors=[], triangles=[], c=new T.Color();
  function loft(steps,rows,point) {
    for(let j=0;j<rows.length;j++) {
      const start=vertices.length/3;
      for(let i=0;i<steps;i++) {
        const [x,y,z,tint,light=1]=point(rows[j],tau*i/steps);
        vertices.push(x,y,z);
        c.set(tint).multiplyScalar(light).toArray(colors,colors.length);
        if(j) {
          const a=start+i, b=start+(i+1)%steps;
          triangles.push(a-steps,a,b-steps,b-steps,a,b);
        }
      }
    }
  }
  function lathe(profile,n=56) {
    loft(n,profile,([r,y,tint],a)=>[r*sin(a),y,r*cos(a),tint]);
  }
  function finish(roughness=.28,amber=false) {
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.setIndex(triangles);
    geometry.computeVertexNormals();
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness});
    // Soft reflections in the curved edges of the soap and glossy plastic.
    if(amber)material.defines.AMBER_BOTTLE=1;
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 eye = normalize(vViewPosition);
        vec3 reflected = reflect(-eye,normal);
        float shine = max(dot(reflected,normalize(vec3(-.87,.58,.32))),0.);
        float side = max(dot(reflected,normalize(vec3(.97,.23,-.21))),0.);
        float glaze = pow(1.-clamp(dot(eye,normal),0.,1.),2.7);
        #ifdef AMBER_BOTTLE
          float juice = (1. - smoothstep(.054,.12,diffuseColor.b))*smoothstep(.74,.99,diffuseColor.r);
          float edge = exp(-pow(abs(dot(eye,normal)-.4)*6.,2.));
          outgoingLight += juice*(vec3(.38,.074,.003)+vec3(.32,.184,.015)*edge);
        #endif
        outgoingLight += vec3(1.,.92,.87)*(glaze*.37+pow(shine,18.)*.11
           +smoothstep(.968,.995,shine)*.36+pow(side,47.)*.22);
        #include <opaque_fragment>
      `);
    };
    return new T.Mesh(geometry,material);
  }
  return {loft,lathe,finish};
}

// +Z is the presentation side for both the toolbar and the in-game model.
export function createSoap() {
  const group=new T.Group(), {loft,finish}=sculpt();
  // Blend the five notched petals directly into a rounded rectangular bar.
  // Rows inside the stamp sit lower than the surrounding glossy surface.
  const rows=[
    [0,.163,0xf98297],[.4,.159,0xffadba],[.82,.162,0xffbdc9],
    [.945,.164,0xffb6c4],[.989,.17,0xed738d],[1,.184,0xf77b94],
    [1.03,.19,0xffbecb],[1.075,.19,0xffa5b6],
    [0,.185,0xff9aaf,.34,.216],[0,.177,0xff99ae,.39,.245],
    [0,.161,0xff98ae,.435,.279],[0,.137,0xff93a6,.465,.302],
    [0,.099,0xff8ca0,.488,.321],[0,.057,0xff8598,.497,.328],
    [0,.011,0xff879e,.5,.33],[0,.003,0xffa2b0,.499,.329],
    [0,0,0xff8ba2,.499,.329],[0,-.004,0xff9eaf,.499,.329],
    [0,-.018,0xff8398,.5,.33],[0,-.063,0xff8294,.494,.325],
    [0,-.105,0xff8598,.478,.314],[0,-.142,0xff93a3,.448,.29],
    [0,-.166,0xff93a4,.393,.247],[0,-.179,0xff92a6,.3,.21],
    [0,-.18,0xff8ea2,0,0]
  ];
  loft(160,rows,([r,z,col,w,h],a)=>{
    const x=-sin(a),y=cos(a);
    const notch=abs(a*5/tau-Math.round(a*5/tau))*2;
    const petal=.107+.101*(Math.max(0,1-notch*notch)**.47)-.014*exp(-notch*notch*104);
    const radius=r ? r*petal : w ? ((x/w)**4+(y/h)**4)**(-.25) : 0;
    return [radius*x,radius*y,z,col];
  });
  loft(32,[[0,.2,0xffef70],[.016,.197,0xffda42],[.025,.187,0xffc426],
    [.027,.174,0xffb020],[.022,.155,0xef8525]],([r,z,c],a)=>[-r*sin(a),r*cos(a),z,c]);
  group.add(finish(.34));
  group.rotation.set(-.81,.19,.365,'ZXY');
  return group;
}

export function createGel() {
  const group=new T.Group(), bottle=sculpt(), pump=sculpt();
  // The warm, pale boundary at the shoulder follows the gel fill line.
  const body=[
    [0,.195,0xf28a16],[.163,.193,0xe87a0b],[.199,.181,0xe6770a],
    [.226,.169,0xf88c2e],[.254,.151,0xf38924],[.267,.141,0xf68c35],
    [.27,.138,0xf07108],[.288,.121,0xff8808],[.322,.078,0xff8a06],
    [.35,.028,0xffa008],[.376,-.048,0xffa60d],[.39,-.137,0xffae12],
    [.394,-.228,0xffa60a],[.387,-.319,0xff9a11],[.375,-.385,0xff970e],
    [.355,-.44,0xff9f0b],[.341,-.463,0xffb005],[.322,-.483,0xffb508],
    [.3,-.5,0xffab0b],[.274,-.513,0xff960a],[.245,-.521,0xf77f01],
    [.214,-.524,0xf88b05],[0,-.524,0xef7d00]
  ];
  bottle.lathe(body,72);
  bottle.lathe([[0,.318,0xfff3df],[.123,.318,0xffe1be],[.157,.318,0xfff2df],
    [.181,.312,0xfff6e6],[.193,.298,0xfff4df],[.197,.278,0xfff2de],
    [.197,.204,0xffebd3],[.193,.188,0xffe6cc],[.179,.179,0xf3c89c],[0,.177,0xf1bd81]]);

  // Conform the little orange medallion to the bulging front of the bottle.
  function front(x,y,h,tint) {
    const d=y-.138;
    const i=body.findIndex(p=>p[1]<=d);
    const [r0,y0]=body[i-1], [r1,y1]=body[i];
    const r=r0+(r1-r0)*(d-y0)/(y1-y0);
    return [x,d,sqrt(Math.max(.001,r*r-x*x))+.039-.56*(x*x+y*y)+h,tint];
  }
  bottle.loft(56,[[0,0,0xffeed7],[.11,0,0xffefd8],[.181,0,0xffeed6],
    [.214,0,0xffeed8],[.223,-.001,0xfff5de],[.23,-.005,0xfff1da],
    [.234,-.016,0xe8882e]],([r,h,tint],a)=>front(-r*sin(a),r*cos(a),h,tint));
  const fruit=(x,y,h,tint)=>front(x*.928-y*.373-.011,x*.373+y*.928+.01,h,tint);
  const relief=[[0,.047],[.43,.046],[.78,.043],[.94,.036],[1,.027],[1.004,.011],[.97,-.004]];
  bottle.loft(48,relief,([r,h],a)=>{
    const x=-sin(a),y=cos(a);
    return fruit(.161*r*x,-.054+r*(.064*x*x+(y>0?.059:.082)*y),h,
      h>.04?0xffdd68:h>.024?0xffba24:0xf68a09);
  });
  // Individual sections of the mandarin, with a sliver of pale rind.
  for(let k=0;k<6;k++) {
    bottle.loft(20,[[0,.055],[.63,.053],[.94,.049],[1,.038]],([s,h],a)=>{
      const u=Math.sign(sin(a))*abs(sin(a))**.65;
      const v=Math.sign(cos(a))*abs(cos(a))**.65;
      const angle=(k-2.5+s*u*.448)*.49;
      const r=.079+.056*s*v;
      return fruit(r*sin(angle),.008-r*cos(angle),h,k%2?0xff9404:0xffa006);
    });
  }
  for(const [x,y,angle,size] of [[.044,.117,-.47,1],[.123,.091,.896,.87]]) {
    bottle.loft(32,[[0,.04],[.54,.034],[.88,.019],[1,-.003]],([r,h],a)=>{
      const u=-.041*r*sin(a)*(.61+.39*abs(sin(a))),v=.07*r*cos(a);
      return front(x+(u*cos(angle)+v*sin(angle))*size,
        y+(v*cos(angle)-u*sin(angle))*size,h+abs(u)*-.16,
        abs(sin(a))<.08?0x8bb326:u<0?0xb8d629:0x99c321);
    });
  }
  group.add(bottle.finish(.24,true));

  // The entire piston, head and opening travel together when pressed.
  pump.lathe([[.111,.443,0x86b56f],[.114,.404,0x96c47c],[.114,.347,0xb5da94],
    [.111,.315,0x97bb72],[.109,.23,0x91bb72]],40);
  const spout=[
    [.151,.482,0,0,0xa1d18c],[.146,.482,.049,.044,0xb8e39b],
    [.124,.482,.105,.053,0xbce69b],[.072,.482,.137,.056,0xb6e396],
    [0,.482,.148,.057,0xb7e395],[-.067,.482,.137,.057,0xb2df90],
    [-.13,.485,.108,.052,0xb4e493],[-.19,.484,.08,.046,0xb9e69d],
    [-.266,.474,.067,.041,0xb2df93],[-.348,.452,.059,.037,0xb3e599],
    [-.394,.436,.054,.035,0xb8e398],[-.402,.433,.048,.032,0xd0efac],
    [-.404,.433,.035,.023,0xa6d988],[-.399,.433,.03,.021,0x58934f],
    [-.375,.433,0,0,0x3b793f]
  ];
  pump.loft(36,spout,([x,y,w,h,col],a)=>[x,y+h*cos(a),w*sin(a),col]);
  const head=pump.finish(.26);
  head.name='pump';
  head.rotation.y=.56;
  const outlet=new T.Object3D();
  outlet.name='nozzle';
  outlet.position.set(-.406,.433,0);
  head.add(outlet);
  group.add(head);
  group.rotation.set(.156,-.097,.025,'ZXY');
  return group;
}

function createStream() {
  const slices=56, sides=10;
  const geo=new T.BufferGeometry(), pos=new Float32Array((slices+1)*sides*3);
  const idx=[];
  for(let i=0;i<slices;i++)for(let j=0;j<sides;j++) {
    const a=i*sides+j,b=i*sides+(j+1)%sides;
    idx.push(a,b,a+sides,a+sides,b,b+sides);
  }
  const attr=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage);
  geo.setIndex(idx);geo.setAttribute('position',attr);
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({
    color:0xffad18,emissive:0x602400,roughness:.19,transparent:true,opacity:.92,side:T.DoubleSide
  }));
  mesh.frustumCulled=false;
  mesh.material.forceSinglePass=true;
  const u=new T.Vector3(),v=new T.Vector3(),dir=new T.Vector3(),p=new T.Vector3(),q=new T.Vector3();
  function flow(t,start,end,size) {
    const bend=Math.min(size*.49,Math.hypot(end.x-start.x,end.y-start.y)*.27);
    for(let i=0;i<=slices;i++) {
      const f=i/slices;
      p.lerpVectors(start,end,f);
      p.y+=bend*4*f*(1-f);
      dir.subVectors(end,start);dir.y+=bend*4*(1-2*f);dir.normalize();
      u.set(-dir.z,0,dir.x).normalize();
      v.crossVectors(dir,u);
      const wave=cos(f*28-t*17);
      const radius=size*(.012+.011*(.5+.5*wave)**3+.003*sin(5*f+t*11)+.009*exp(-f*24));
      for(let j=0;j<sides;j++) {
        const angle=tau*j/sides;
        q.copy(p).addScaledVector(u,radius*cos(angle)).addScaledVector(v,radius*sin(angle))
          .toArray(pos,(i*sides+j)*3);
      }
    }
    attr.needsUpdate=true;
    geo.computeVertexNormals();
  }
  return {mesh,flow};
}

export function createToiletries(scene,camera) {
  const soap=createSoap(),gel=createGel(),stream=createStream();
  const rig=new T.Group(),pump=gel.getObjectByName('pump'),outlet=gel.getObjectByName('nozzle');
  const from=new T.Vector3(),to=new T.Vector3();
  rig.add(soap,gel);camera.add(rig,stream.mesh);
  rig.visible=stream.mesh.visible=false;
  let previous='',press=0,stroke=0;
  function update(t,dt,W,H,aim,active,hidden,tool) {
    rig.visible=!hidden&&(tool==='soap'||tool==='gel');
    stream.mesh.visible=rig.visible&&tool==='gel'&&active;
    if(!rig.visible) {previous='';return;}
    const changed=previous!==tool;
    previous=tool;
    const bar=tool==='soap';
    soap.visible=bar;gel.visible=!bar;
    const small=W/H<.84;
    const scale=bar?Math.min(H*.212,W*.249):Math.min(H*.236,W*.25);
    const x=.5*W-Math.min(W*(small?.16:.142),H*.236);
    const y=-.35*H+(bar?.48:.665)*scale;
    const tx=aim.x*W*.5,ty=aim.y*H*.5;
    if(changed) {rig.position.set(x,y,-9);rig.scale.setScalar(scale);press=stroke=0;}
    const destX=bar&&active?tx+scale*(.29+.042*sin(t*13)):x;
    const destY=bar&&active?ty-scale*(.189+.033*cos(t*13)):y+.019*scale*sin(t*2.4);
    rig.position.x=damp(rig.position.x,destX,active?43:15,dt);
    rig.position.y=damp(rig.position.y,destY,active?43:15,dt);
    rig.scale.setScalar(damp(rig.scale.x,scale*(bar&&active?.78:1),20,dt));
    if(bar) {
      soap.rotation.z=damp(soap.rotation.z,active?.34+.118*cos(t*12):.365+.038*sin(t*2.4),18,dt);
      soap.rotation.x=damp(soap.rotation.x,active?-.74+.10*sin(t*12):-.81,17,dt);
      return;
    }
    stroke=active?stroke+dt:0;
    press=damp(press,active?.5+.5*sin(stroke*11):0,29,dt);
    pump.position.y=-.088*press;
    const turn=active?clamp(-Math.atan2(ty-y,x-tx)*.64,-.59,.07):-.057+.03*sin(t*2.35);
    gel.rotation.z=damp(gel.rotation.z,turn-.032*press,14,dt);
    if(active) {
      outlet.getWorldPosition(from);
      camera.worldToLocal(from);
      to.set(tx,ty,-(aim.depth||14)+.06);
      stream.flow(t,from,to,scale);
    }
  }
  return {update};
}
