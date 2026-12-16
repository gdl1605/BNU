import * as T from 'three';
import places from '../reference/v2/places.json';

const $ = id => document.getElementById(id);
const up = new T.Vector3(0,1,0);
const clamp = T.MathUtils.clamp;
const routes = [
  ['京师广场',0,8,57],['前主楼',0,66,120],['图书馆',0,379,299],
  ['京师学堂',-241,198,265],['四合院',-276,64,130],
  ['运动场',-450,212,372],['北区',-380,492,620],['南院',-521,-242,-126]
];

// Campus coordinates are metres east/north. The viewer uses X east, -Z north.
export function tour(data,live) {
  const [[west,south],[east,north]]=data.campus.bounds;
  const width=east-west, depth=north-south;
  const daylight=data.shots[10];
  const map=document.createElement('section');
  map.id='locator';
  map.innerHTML='<button id="fold-map" aria-expanded="true">校园地图　−</button>'+
    '<svg id="tour-map" role="img" aria-label="点击地图定位" preserveAspectRatio="none"></svg>'+
    '<output id="altitude"></output>';
  document.querySelector('main').append(map);
  const svg=$('tour-map');
  svg.setAttribute('viewBox',[west,-north,width,depth].join(' '));
  const rect=([key,name,x,y,w,h])=>{
    const color=key.startsWith('road')?'#fffefa':key.startsWith('wing')?'#9ca59a':'#c5c8b6';
    return `<rect x="${x-w/2}" y="${-y-h/2}" width="${w}" height="${h}" fill="${color}"/>`;
  };
  svg.innerHTML=places.map(rect).join('')+
    '<path d="M-614 -468h115v199h-115z M-486 -468h115v199h-115z" fill="#b3c6a8"/>'+
    '<path d="M-594 -407a37 37 0 0 1 74 0v80a37 37 0 0 1 -74 0z M-466 -407a37 37 0 0 1 74 0v80a37 37 0 0 1 -74 0z" fill="none" stroke="#ab7566" stroke-width="11"/>'+
    '<g fill="#27302c" stroke="#fffefa" stroke-width="11" paint-order="stroke" font-size="60" font-weight="600" text-anchor="middle">'+
    '<text x="-258" y="-639">北区</text><text x="-494" y="-333">运动场</text>'+
    '<text x="-11" y="-165">主楼</text><text x="-520" y="193">南院</text></g>'+
    '<g id="eye"><path d="M0 0 L-96 -155 L96 -155Z" fill="#a12c4145"/><path d="M0 -45L33 30L0 17L-33 30Z" fill="#9b223a" stroke="white" stroke-width="8"/></g>';
  const marker=$('eye'), altitude=$('altitude');
  const direction=new T.Vector3();
  live.track(camera=>{
    const p=camera.position,dir=camera.getWorldDirection(direction);
    marker.setAttribute('transform',`translate(${clamp(p.x,west+40,east-40)} ${clamp(p.z,-north+40,-south-40)}) rotate(${T.MathUtils.radToDeg(Math.atan2(dir.x,-dir.z))})`);
    const label='高度 '+Math.round(p.y)+' m';
    if (altitude.textContent!==label) altitude.textContent=label;
  });
  $('fold-map').onclick=()=>{
    const hidden=svg.toggleAttribute('hidden');
    $('fold-map').setAttribute('aria-expanded',String(!hidden));
    $('fold-map').textContent=hidden?'校园地图　＋':'校园地图　−';
  };
  let last, current;
  const list=$('shotlist');
  const buttons=[];
  function setView(shot,label,plan=false) {
    if (!plan) last=shot;
    current=label;
    document.body.classList.toggle('walking',!plan);
    document.body.classList.toggle('tour-plan',plan);
    $('title').textContent='星夜京师';
    $('pilot').hidden=plan;
    list.hidden=false;
    for (const b of buttons) b.setAttribute('aria-pressed',String(b.textContent===label));
    live.open(shot,null,plan,true);
    $('reset').title='回到校园上空';
    $('reset').setAttribute('aria-label','回到校园上空');
  }
  function fly(name,eye,aim,lens=25) {
    const matrix=new T.Matrix4().lookAt(eye,aim,up).setPosition(eye);
    setView({...daylight,name,shift:[0,0],matrix:matrix.toArray(),sensor:36,lens,
             focus:eye.distanceTo(aim)},name);
  }
  function overview() {
    const c=new T.Vector3((east+west)/2,10,-(north+south)/2);
    const aspect=$('tour-canvas').clientWidth/$('tour-canvas').clientHeight;
    // Use the long campus axis across the wide screen. Fit the near and far edges
    // symmetrically around the camera's optical axis, rather than the geometric centre.
    const wide=aspect>=1.2;
    const reach=wide ? width/2 : depth/2;
    const across=wide ? depth/2 : width/2;
    const altitude=Math.max(reach*1.23,across/(aspect*.64));
    const offset=reach*1.35;
    const slope=(Math.atan2(altitude,offset-reach)+Math.atan2(altitude,offset+reach))/2;
    const direction=new T.Vector3(wide?1:0,0,wide?0:1);
    const eye=c.clone().addScaledVector(direction,offset);
    eye.y=altitude;
    const aim=eye.clone().addScaledVector(direction,-altitude/Math.tan(slope));
    aim.y=0;
    fly('校园上空',eye,aim,31);
  }
  function locate(x,y) {
    // Approach the chosen point from above so even roof and courtyard clicks remain visible.
    fly('地图选点',new T.Vector3(x,94,-y+74),new T.Vector3(x,0,-y));
  }
  svg.onclick=e=>{
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    locate(p.x,-p.y);
  };
  function shortcut(name,fn) {
    const b=document.createElement('button');
    b.textContent=name;
    b.onclick=fn;
    list.append(b);
    buttons.push(b);
  }
  shortcut('校园上空',overview);
  for (const [label,x,y,target] of routes) {
    shortcut(label,()=>fly(label,new T.Vector3(x,label==='京师广场'?3:28,-y),
      new T.Vector3(x,label==='京师广场'?6:10,-target)));
  }
  document.addEventListener('keydown',e=>{
    if (document.querySelector('dialog[open]')) return;
    const i=buttons.findIndex(b=>b.textContent===current);
    if (e.key==='ArrowRight') buttons[(i+1)%buttons.length].click();
    if (e.key==='ArrowLeft') buttons[(Math.max(0,i)+buttons.length-1)%buttons.length].click();
  });
  $('orbit').onclick=()=>{ if (document.body.classList.contains('tour-plan')) setView(last,current); };
  $('plan').onclick=()=>{
    if (document.body.classList.contains('tour-plan')) return;
    const view=live.snapshot();
    last={...last,matrix:view.matrix,zoom:view.zoom};
    setView(last,current,true);
  };
  $('reset').onclick=overview;
  $('pilot').innerHTML='<span>拖动转向　WASD 移动　Q / E 降升　Shift 加速　点击地图定位</span><small>单指转向　双指移动</small>';
  buttons[1].click();
}
