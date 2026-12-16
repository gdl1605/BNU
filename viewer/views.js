import * as T from 'three';
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';

const $ = id => document.getElementById(id);
const press = (element, value) => element.setAttribute('aria-pressed',String(value));
const tags = ['bell','academy','court','library','peony','garden','stadium','stadium','square','hall','square',null];

// The stills are fresh Cycles renders. Only create the WebGL context on entering a live view.
export function gallery(data, start) {
  const shots = data.shots, params = new URLSearchParams(location.search);
  let idx = Number(params.get('shot')) - 1, live;
  if (!shots[idx]) idx = 10;
  const buttons = shots.map((shot, n)=>{
    const b = document.createElement('button');
    b.textContent = shot.name;
    b.onclick = () => show(n);
    $('shotlist').append(b);
    return b;
  });
  function change(still) {
    document.body.classList.toggle('cinematic',still);
    $('shotlist').hidden = $('gallery').hidden = !still;
    press($('stills'),still);
  }
  function show(n) {
    idx = (n+shots.length)%shots.length;
    change(true);
    live?.pause();
    press($('orbit'),false);
    press($('plan'),false);
    const shot = shots[idx];
    $('notice').hidden = true;
    $('render').alt = shot.name+' · Cycles 原场景渲染';
    $('render').src = shot.image;
    $('render').style.setProperty('--focus',idx===10 ? '34%' : '50%');
    $('place').textContent = shot.name;
    $('sequence').textContent = String(idx+1).padStart(2,'0')+' / 12　·　Cycles　·　'+Number(shot.lens.toFixed(2))+' mm';
    buttons.forEach((b,i)=>press(b,i===idx));
    buttons[idx].scrollIntoView({block:'nearest',inline:'center'});
  }
  function enter(plan) {
    change(false);
    live ||= start();
    live.open(shots[idx],tags[idx],plan);
  }
  $('render').onerror = () => {
    $('notice').textContent = '原景加载失败，请切换三维查看';
    $('notice').hidden = false;
  };
  $('stills').hidden = false;
  $('stills').onclick = ()=>show($('gallery').hidden ? live.index() : idx);
  $('format').onclick = ()=>{
    const full = $('gallery').classList.toggle('full');
    $('format').textContent = full ? '铺满' : '全幅';
    press($('format'),full);
  };
  $('next').onclick = ()=>show(idx+1);
  $('previous').onclick = ()=>show(idx-1);
  $('orbit').onclick = $('enter').onclick = ()=>enter(false);
  $('plan').onclick = ()=>enter(true);
  document.addEventListener('keydown',e=>{
    if ($('gallery').hidden || $('credits').open) return;
    if (e.key==='ArrowRight') show(idx+1);
    if (e.key==='ArrowLeft') show(idx-1);
  });
  const mode = params.get('mode');
  if (mode==='3d' || mode==='plan') enter(mode==='plan');
  else show(idx);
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
  return (shot,target,close)=>{
    current = shot;
    fills.clear();
    // Reproduce local softboxes for the camera's subject. Distant campus blocks use sky and sun.
    if (close) {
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
