import * as T from 'three';
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';

const $ = id => document.getElementById(id);
const press = (element, value) => element.setAttribute('aria-pressed',String(value));
const nearby = [
  'bell square hall', 'academy court', 'court academy', 'library hall',
  'peony district', 'garden botany', 'stadium', 'stadium science',
  'square hall district bell', 'hall square district bell library',
  'square hall bell district details', 'hall square library academy district stadium science homes north south'
];
const tags = ['bell','academy','court','library','peony','garden','stadium','stadium','square','hall','square',null];

// Frame the selected proxy in campus coordinates, using the square's original daylight.
function regionShot(region, daylight) {
  const box = new T.Box3().setFromPoints(region.bounds.map(([x,y,z])=>new T.Vector3(x,z,-y)));
  const center = box.getCenter(new T.Vector3());
  const focus = box.getSize(new T.Vector3()).length() * 1.25;
  const eye = new T.Vector3(.48,.60,1).setLength(focus).add(center);
  const matrix = new T.Matrix4().lookAt(eye,center,new T.Vector3(0,1,0)).setPosition(eye);
  return {...daylight, name:region.name || region.id, matrix:matrix.toArray(), shift:[0,0],
    lens:28, sensor:36, focus, image:null, region, layers:['ground',region.layer]};
}

// Both the live view and the comparison image use the same selected Blender camera.
export function gallery(data,live) {
  const shots = data.shots, params = new URLSearchParams(location.search);
  shots.forEach((s,i)=>{ s.layers = ['ground','grove',...nearby[i].split(' ')]; });
  let idx = Number(params.get('shot'))-1, comparing=false, plan=false;
  if (!shots[idx]) idx=10;
  const regionId = params.get('region');
  if (regionId) {
    const region = data.modules.flatMap(m=>m.regions || []).find(r=>r.id===regionId);
    if (!region) throw Error('找不到分区 ' + regionId);
    idx = shots.length;
    shots.push(regionShot(region,shots[10]));
  }
  const buttons = shots.map((shot,n)=>{
    const b=document.createElement('button');
    b.textContent=shot.name;
    b.onclick=()=>select(n);
    $('shotlist').append(b);
    return b;
  });
  function markShot() {
    buttons.forEach((b,i)=>press(b,i===idx));
    buttons[idx].scrollIntoView({block:'nearest',inline:'center'});
  }
  function select(n) {
    idx=(n+shots.length)%shots.length;
    const url=new URL(location.href);
    const region = shots[idx].region;
    url.searchParams.delete(region ? 'shot' : 'region');
    url.searchParams.set(region ? 'region' : 'shot',region ? region.id : idx+1);
    history.replaceState(null,'',url);
    if (comparing && shots[idx].image) compare();
    else open(false,true);
  }
  function compare() {
    comparing=true;
    live.pause();
    document.body.classList.add('cinematic');
    $('shotlist').hidden=$('gallery').hidden=false;
    press($('stills'),true);
    press($('orbit'),false);
    press($('plan'),false);
    const shot=shots[idx];
    $('notice').hidden=true;
    $('render').alt=shot.name+' · Cycles 原场景渲染';
    $('render').src=shot.image;
    $('render').style.setProperty('--focus',idx===10 ? '34%' : '50%');
    $('place').textContent=shot.name;
    $('sequence').textContent=String(idx+1).padStart(2,'0')+' / 12　·　Cycles　·　'+Number(shot.lens.toFixed(2))+' mm';
    markShot();
  }
  function open(overhead,reset=false) {
    comparing=false;
    plan=overhead;
    document.body.classList.remove('cinematic');
    document.body.classList.toggle('walking',!plan);
    $('gallery').hidden=true;
    $('shotlist').hidden=$('pilot').hidden=plan;
    press($('stills'),false);
    $('title').textContent=plan ? '海淀校园' : shots[idx].name;
    $('stills').hidden = !shots[idx].image;
    live.open(shots[idx],shots[idx].region?.layer || tags[idx],plan,reset);
    if (!plan) markShot();
  }
  $('stills').hidden=false;
  $('stills').onclick=()=>comparing ? open(false) : compare();
  $('enter').onclick=()=>open(false);
  $('orbit').onclick=()=>open(false);
  $('plan').onclick=()=>open(true);
  $('format').onclick=()=>{
    const full=$('gallery').classList.toggle('full');
    $('format').textContent=full ? '铺满' : '全幅';
    press($('format'),full);
  };
  $('next').onclick=()=>select(idx+1);
  $('previous').onclick=()=>select(idx-1);
  $('reset').onclick=()=>open(plan,true);
  $('render').onerror=()=>{
    $('notice').textContent='成片加载失败';
    $('notice').hidden=false;
  };
  document.addEventListener('keydown',e=>{
    if (document.querySelector('dialog[open]')) return;
    if (e.key==='Escape' && comparing) open(false);
    if (e.key==='ArrowRight') select(idx+1);
    if (e.key==='ArrowLeft') select(idx-1);
  });
  if (params.get('mode')==='still' && shots[idx].image) compare();
  else open(params.get('mode')==='plan',true);
}

export function matchCamera(camera,controls,shot,aspect) {
  const matrix = new T.Matrix4().fromArray(shot.matrix);
  matrix.decompose(camera.position,camera.quaternion,camera.scale);
  // Blender's horizontal sensor fit and vertical lens shift are expressed in sensor widths.
  const span = shot.sensor / shot.lens;
  camera.fov = T.MathUtils.radToDeg(2*Math.atan(span/2/Math.min(aspect,16/9)));
  camera.aspect = aspect;
  camera.zoom = 1;
  camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8] = 2*shot.shift[0]*Math.min(1,16/9/aspect);
  camera.projectionMatrix.elements[9] = 2*shot.shift[1]*Math.min(aspect,16/9);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  controls.target.copy(camera.position).addScaledVector(camera.getWorldDirection(new T.Vector3()),shot.focus);
  controls.update();
  // Restore small rolls suppressed by OrbitControls on the first frame.
  camera.quaternion.setFromRotationMatrix(matrix);
  camera.updateMatrixWorld();
}

export function lighting(world,renderer,sun,hemi,schedule) {
  const skies = new Map(), loader = new HDRLoader();
  const fills = new T.Group();
  world.add(fills);
  RectAreaLightUniformsLib.init();
  let current;
  renderer.toneMapping = T.AgXToneMapping;
  world.fog = new T.FogExp2(0xbecbd0,.00065);
  hemi.intensity = .19;
  return (shot,target,close,light=false)=>{
    current = shot;
    fills.clear();
    // Reproduce local softboxes for the camera's subject. Distant campus blocks use sky and sun.
    if (close && !light) {
      const relevant = shot.lights.filter(l=>l.type==='AREA').map(l=>{
        const position = new T.Vector3().fromArray(l.location);
        return {l,position,energy:l.energy/(1+position.distanceToSquared(target))};
      }).sort((a,b)=>b.energy-a.energy);
      for (const {l,position} of relevant.slice(0,3)) {
        const fill = new T.RectAreaLight(new T.Color().fromArray(l.color),1,l.width,l.height);
        fill.power = l.energy;
        fill.name = l.name;
        fill.position.copy(position);
        fill.up.fromArray(l.up);
        fill.lookAt(position.clone().add(new T.Vector3().fromArray(l.direction)));
        fills.add(fill);
      }
    }
    const daylight = shot.lights.find(l=>l.type==='SUN');
    sun.color.fromArray(daylight.color);
    sun.intensity = daylight.energy;
    sun.target.position.copy(target);
    sun.position.copy(target).addScaledVector(new T.Vector3().fromArray(daylight.direction), -1600);
    const d = close ? Math.max(55,Math.min(660,shot.focus*3.8)) : 850;
    Object.assign(sun.shadow.camera,{near:1,far:3400,left:-d,right:d,top:d,bottom:-d});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = close ? .012 : .08;
    sun.shadow.bias = close ? -.000018 : -.0001;
    renderer.shadowMap.needsUpdate = true;
    renderer.toneMappingExposure = .83*2**shot.exposure;
    world.environmentRotation.y = world.backgroundRotation.y = T.MathUtils.degToRad(-shot.rotation);
    // Cycles sees an occluded sky, while Three.js samples the full hemisphere at every point.
    world.environmentIntensity = shot.strength*.18;
    world.backgroundIntensity = shot.strength*.9;
    if (!skies.has(shot.sky)) skies.set(shot.sky,loader.loadAsync(shot.sky));
    skies.get(shot.sky).then(texture=>{
      if (shot !== current) return;
      texture.mapping = T.EquirectangularReflectionMapping;
      world.environment = world.background = texture;
      schedule();
    }).catch(console.error);
  };
}

// The terrain uses generated Blender coordinates, unlike the leaf and flag UV maps.
export function surfaceMaps(maps,schedule) {
  const loaded = new Map();
  const scale = {'stone.jpg':2,'turf.jpg':3,'gravel.jpg':2};
  return material=>{
    const {images,transmission} = material.userData;
    if (transmission>0) {
      material.transparent = true;
      material.opacity = Math.max(.28,1-transmission*.75);
      material.depthWrite = false;
    }
    const key = images?.[0];
    if (key==='Botany • Venation' && material.map) {
      // The leaf image stores masks in separate channels rather than literal leaf colour.
      material.map.colorSpace = T.NoColorSpace;
      material.onBeforeCompile = shader=>{
        shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>',
          'vec3 leafDetail = texture2D(map,vMapUv).rgb; diffuseColor.rgb *= (.43 + .49*leafDetail.g);');
      };
    }
    if (!maps[key]) return;
    if (!loaded.has(key)) {
      const texture = new T.TextureLoader().load(maps[key],()=>schedule());
      texture.wrapS = texture.wrapT = T.RepeatWrapping;
      texture.colorSpace = T.SRGBColorSpace;
      loaded.set(key,texture);
    }
    material.onBeforeCompile = shader=>{
      shader.uniforms.surfaceMap = {value:loaded.get(key)};
      shader.uniforms.tileSize = {value:scale[key]};
      shader.vertexShader = 'varying vec3 terrain;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',
        '#include <worldpos_vertex>\nterrain = worldPosition.xyz;');
      shader.fragmentShader = 'varying vec3 terrain; uniform sampler2D surfaceMap; uniform float tileSize;\n'+
        shader.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          vec3 detail = texture2D(surfaceMap, terrain.xz/tileSize).rgb;
          diffuseColor.rgb *= mix(vec3(1.), clamp(detail*3., .28, 1.9), .62);`);
    };
  };
}
