import {unityPlayer} from './raid/unity.js';
import {tour} from './tour.js';
import {showPlaces} from './places.js';
import {setupExport} from './export.js';
import {walk} from './walk.js';
import {gallery, matchCamera, lighting, surfaceMaps} from './views.js';
import {progressive,baseLayers,landmarks,focus} from './campus.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer/decoder';

const $ = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const V = THREE.Vector3;
const toWeb = ([x, y, z]) => new V(x, z, -y);

async function show() {
  const params = new URLSearchParams(location.search);
  const raid = document.getElementById('raid');
  const game = raid && !document.querySelector('meta[name="campus"]').content.startsWith('data:') &&
    !params.has('shot') && (!params.has('mode') || ['unity','arena'].includes(params.get('mode'))) && !params.has('region');
  if (game) {
    document.body.classList.add('in-game');
    raid.hidden=false;
  }
  const res = await fetch(document.querySelector('meta[name="campus"]').content, {cache:'no-cache'});
  if (!res.ok) throw Error('场景清单 HTTP ' + res.status);
  const data = await res.json();
  const campus = !!data.campus;
  if (campus) {
    Object.assign(data,data.campus);
    $('source').onclick = () => $('credits').showModal();
  } else {
    $('source').hidden = true;
  }
  document.title = $('title').textContent = data.title;
  $('note').textContent = data.note + (data.commit === 'local' ? '' : ' · '+data.commit.slice(0,7));
  $('note').title = data.commit;
  if (campus) {
    if (game) return unityPlayer(data.raid.player,params.get('mode'));
    if (params.get('mode')==='places') return showPlaces(data.shots);
    $('home').hidden=false;
    const live=start(data,true);
    if (params.get('mode')==='campus') tour(data,live);
    else gallery(data,live);
    setupExport(live.snapshot,data.renderPort);
    return;
  }
  start(data,false);
}

function start(data,campus) {
  const globalView=campus && new URLSearchParams(location.search).get('mode')==='campus';
  let track;
  if (globalView) document.body.classList.add('tour');
  let paused = false, shot, usingShot = false, full = false;
  const light = ()=>campus && !full && (globalView || !top);
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true, preserveDrawingBuffer:!!campus});
  renderer.setPixelRatio(Math.min(devicePixelRatio,campus ? 1 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const world = new THREE.Scene();
  const ortho = new THREE.OrthographicCamera();
  const perspective = new THREE.PerspectiveCamera(55,1,.08,5000);
  let camera = ortho;
  const controls = new OrbitControls(camera, canvas);
  controls.maxPolarAngle = Math.PI * .485;
  controls.screenSpacePanning = false;
  controls.zoomToCursor = true;
  controls.minZoom = campus ? .08 : .4;
  controls.maxZoom = campus ? 150 : 36;
  let active, top = false, frame = 0, reset = true;
  const stopWalk = campus && walk(canvas,perspective,
    ()=>!paused && !top && usingShot && !$('credits').open && !$('exporter').open, schedule,globalView);
  if (campus) for (const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('beforetoggle',stopWalk);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const extent = new THREE.Box3();
  const items = data.modules.map(m => {
    const group = new THREE.Group();
    group.position.copy(toWeb(m.position));
    group.rotation.y = THREE.MathUtils.degToRad(m.rotation_z);
    group.updateMatrixWorld();
    world.add(group);
    const box = new THREE.Box3().setFromPoints(m.bounds.map(toWeb)).applyMatrix4(group.matrixWorld);
    extent.union(box);
    const anchor = box.getCenter(new V());
    anchor.y = box.max.y;
    const key = m.id.slice(3);
    const target = campus && focus[key] ? new THREE.Box3().setFromPoints(focus[key].map(toWeb)) : box;
    return {m,group,box,anchor,target,key,meshes:[],base:baseLayers.includes(key)};
  });
  const renderLayers = campus && progressive(renderer,world,()=>camera,items,light);
  if (campus) extent.setFromPoints(data.campus.bounds.map(toWeb));
  const center = extent.getCenter(new V()), size = extent.getSize(new V()).length();
  camera.near = campus ? 1 : .01;
  camera.far = size * 8;
  const hemi = new THREE.HemisphereLight(0xfff8ee, 0xe2e0db, 1.87);
  world.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff3d9, 2.27);
  sun.position.copy(center).addScaledVector(new V(-.56, 1, .64), size);
  sun.target.position.copy(center);
  sun.castShadow = true;
  const d = size*.53;
  Object.assign(sun.shadow.camera, {left:-d,right:d,top:d,bottom:-d,near:.1,far:size*3});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = .026;
  sun.shadow.bias = -.00024;
  sun.shadow.radius = 2;
  world.add(sun, sun.target);
  const illuminate = campus && lighting(world,renderer,sun,hemi,schedule);
  const bindMaps = campus && surfaceMaps(data.maps,schedule);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(size*5,size*5),
    new THREE.ShadowMaterial({opacity:.13}));
  plane.rotation.x = -Math.PI/2;
  plane.position.copy(center);
  plane.position.y = extent.min.y-.01;
  plane.receiveShadow = true;
  if (!campus) world.add(plane);

  const view = new THREE.Frustum();
  function schedule(redraw=true) {
    if (paused) return;
    reset ||= redraw !== false;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  async function load(item) {
    item.loading = true;
    try {
      const {scene} = await loader.loadAsync(item.m.url);
      scene.traverse(o => {
        if (!o.isMesh) return;
        o.castShadow = !campus || (item.base && item.key !== 'ground');
        o.receiveShadow = true;
        if (campus) {
          bindMaps(o.material);
          o.visible = false;
          o.geometry.computeBoundingSphere();
          if (o.isInstancedMesh) {
            o.frustumCulled = false;
            o.userData.poses = o.instanceMatrix.array.slice();
          }
          item.meshes.push(o);
        }
      });
      item.group.add(scene);
      item.group.updateMatrixWorld(true);
      if (!campus || item.base) renderer.shadowMap.needsUpdate = true;
      item.ready = true;
    } catch (e) {
      item.error = e;
      console.error(item.m.id, e);
    } finally {
      item.loading = false;
      schedule(!campus || item.base);
    }
  }
  function draw() {
    frame = 0;
    if (paused) return;
    if (globalView) world.fog.density=top ? 0 : .00028;
    if (globalView && !top) {
      // Above the tallest roof, use the empty air to improve depth precision on paths.
      const near=Math.max(.08,(camera.position.y-extent.max.y)*.5);
      if (camera.near!==near) {
        camera.near=near;
        camera.updateProjectionMatrix();
      }
    }
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    if (globalView) {
      if (!top) track(camera);
      if (light()) for (const item of items) {
        // Keep the built environment continuous. Stream fine detail by distance to the eye.
        const distance=item.box.distanceToPoint(camera.position);
        item.group.visible=item.base || ['court','grove','peony','roads','city'].includes(item.key)
          || (!top && distance<120 && ['details','plants','life','botany','trees'].includes(item.key));
      }
    }
    const shown = items.filter(i=>i.group.visible);
    const pending = shown.filter(i=>!i.loading && !i.error && !i.ready && view.intersectsBox(i.box));
    const priority = i => {
      if (!campus) return i === active ? -1 : i.box.distanceToPoint(controls.target);
      if (i.key === 'ground') return -3;
      if (globalView) {
        if (i.key==='bell' && i.box.distanceToPoint(camera.position)>220) return 900;
        return i.base ? i.box.distanceToPoint(camera.position) : 2000+i.box.distanceToPoint(camera.position);
      }
      if (i === active) return -2;
      if (i.key==='bell' && usingShot && shot.frame===1272) return -1;
      return i.base ? baseLayers.indexOf(i.key) : 20 + i.box.distanceToPoint(controls.target);
    };
    pending.sort((a,b)=>priority(a)-priority(b));
    const slots = 3 - items.filter(i=>i.loading).length;
    for (const item of pending.slice(0,slots)) load(item);
    for (const i of items) {
      if (i.pin) {
        const a = i.anchor.clone().project(camera);
        const x = (.5+a.x*.5) * canvas.clientWidth, y = (.5-a.y*.5)*canvas.clientHeight;
        i.pin.hidden = !i.ready || y<51 || y>canvas.clientHeight || x<40 || x>canvas.clientWidth-40;
        i.pin.style.transform = 'translate(calc('+x+'px - 50%),calc('+y+'px - 100% - 20px))';
      }
    }
    const missing = shown.filter(i=>i.error);
    $('notice').hidden = !missing.length && !shown.some(i=>i.loading);
    const total = shown.filter(i=>view.intersectsBox(i.box)).length;
    const loaded = shown.filter(i=>i.ready && view.intersectsBox(i.box)).length;
    $('notice').textContent = missing.length ? '加载失败 · '+missing.map(i=>i.m.name).join('、') :
      campus ? '加载校园 · '+loaded+' / '+total : '正在加载模型';
    if (campus) {
      const more = renderLayers(view,reset);
      reset = false;
      if (more && $('notice').hidden) {
        $('notice').hidden = false;
        $('notice').textContent = '绘制街景与植被';
      }
    } else renderer.render(world, camera);
  }
  function mark(el, on) { el.setAttribute('aria-pressed', String(on)); }
  function setLayers() {
    for (const item of items) {
      item.group.visible=globalView || !light() || shot.layers.includes(item.key);
      item.base=baseLayers.includes(item.key) || (globalView && item.key==='court') || (light() && (item===active || item.key==='botany'));
    }
  }
  function fit(resizing=false) {
    const aspect = canvas.clientWidth / canvas.clientHeight;
    if (paused || (campus && !shot)) return;
    const close = usingShot && !top;
    if (campus) {
      $('quality').hidden=top;
      setLayers();
    }
    controls.enabled = !close;
    camera = controls.object = close ? perspective : ortho;
    controls.maxPolarAngle = close ? Math.PI : Math.PI*.485;
    controls.enableRotate = !top;
    mark($('orbit'),!top);
    mark($('plan'),top);
    if (close) {
      if (globalView && resizing) {
        camera.aspect=aspect;
        camera.updateProjectionMatrix();
      } else {
        matchCamera(camera,controls,shot,aspect);
        if (globalView) {
          camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(shot.sensor/shot.lens/2));
          camera.far=10000;
          camera.zoom=shot.zoom || 1;
          camera.updateProjectionMatrix();
        }
      }
      illuminate(shot,globalView ? center : controls.target,!globalView,light());
      schedule();
      return;
    }
    const box = active?.target || extent;
    controls.target.copy(box.getCenter(new V()));
    const dir = top ? new V(0,1,.00001) : new V(.32,.85,1);
    camera.position.copy(controls.target).addScaledVector(dir.normalize(), size*(campus ? 3 : 2));
    camera.zoom = 1;
    controls.update();
    camera.updateMatrixWorld();
    const bounds = box.clone().applyMatrix4(camera.matrixWorldInverse).getSize(new V());
    const height = Math.max(bounds.y, bounds.x/aspect) * (active ? 1.45 : 1.12);
    camera.left = -height*aspect/2;
    camera.right = -camera.left;
    camera.top = height/2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    if (campus) illuminate(shot,controls.target,false);
    schedule();
  }
  function select(item, match=false) {
    usingShot = match;
    active = item;
    mark($('all'), !item);
    for (const i of items) {
      if (i.btn) mark(i.btn, item === i);
      if (i.pin) mark(i.pin, item === i);
    }
    $('details').hidden = !item || usingShot;
    if (item) {
      const m = item.m;
      $('category').textContent = campus ? '海淀校园　/　'+m.owner : (m.id.startsWith('buildings/') ? '建筑' : '景观') + '　/　' + m.owner;
      $('label').textContent = m.name;
      const at = item.target.getCenter(new V());
      $('location').textContent = campus ? '中心 ('+Math.round(at.x)+', '+Math.round(-at.z)+') m · 京师广场为原点' : '坐标 ('+m.position.join(', ')+') m　旋转 '+m.rotation_z+'°';
      const volume = m.bytes>1048576 ? (m.bytes/1048576).toFixed(1)+' MiB' : (m.bytes/1024).toFixed(1)+' KiB';
      $('stats').textContent = m.triangles.toLocaleString('zh-CN')+' 三角面　'+volume;
      $('budget').hidden = !!campus;
      $('budget').textContent = m.triangleLimit == null ? '三角面预算不限' :
        '上限 '+m.triangleLimit.toLocaleString('zh-CN')+'　'+
        (m.triangleOver ? '超出 '+m.triangleOver.toLocaleString('zh-CN') : '预算内');
      $('budget').style.color = m.triangleOver ? 'var(--red)' : '';
    }
    fit();
  }
  function button(parent, i) {
    const b = document.createElement('button');
    b.textContent = i.m.name;
    b.onclick = () => select(i);
    $(parent).append(b);
    return b;
  }
  const choices = campus ? landmarks.map(key => items.find(i=>i.key===key)) : items;
  for (const i of choices) {
    i.btn = button('switcher',i);
    if (i.m.id.startsWith('buildings/')) {
      i.pin = button('pins',i);
      i.pin.className = 'pin';
      i.pin.hidden = true;
    }
  }
  for (const key of ['reset','all','close']) $(key).onclick = () => select(null);
  if (!campus) {
    $('orbit').lastChild.textContent = '三维';
    $('orbit').onclick = () => { top=false; fit(); };
    $('plan').onclick = () => { top=true; fit(); };
  }
  for (const [id, scale] of [['in',1.35],['out',1/1.35]]) {
    $(id).onclick = () => {
      camera.zoom = THREE.MathUtils.clamp(camera.zoom*scale,controls.minZoom,controls.maxZoom);
      camera.updateProjectionMatrix();
      schedule();
    };
  }
  controls.addEventListener('change', schedule);
  new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    fit(true);
  }).observe(canvas);
  if (!campus) return select(null);
  $('quality').onclick=()=>{
    full=!full;
    $('quality').setAttribute('aria-pressed',String(full));
    $('quality').textContent=full ? '完整环境' : '轻量预览';
    $('quality').title=full ? '切换到轻量预览' : '切换到完整周边环境';
    setLayers();
    renderer.setPixelRatio(Math.min(devicePixelRatio,full ? 1.5 : 1));
    illuminate(shot,globalView ? center : controls.target,!globalView,light());
    schedule();
  };
  return {
    track(fn) { track=fn; },
    snapshot() {
      stopWalk();
      camera.updateMatrixWorld(true);
      const p=camera.projectionMatrix.elements;
      return {name:shot.name, frame:shot.frame, zoom:camera.zoom, matrix:camera.matrixWorld.toArray(),
        viewport:[canvas.clientWidth,canvas.clientHeight],
        type:camera.isPerspectiveCamera ? 'perspective' : 'ortho',
        projection:camera.isPerspectiveCamera ? [p[0],p[8],p[9]] : [p[0],-p[12],-p[13]]};
    },
    open(view, key, plan, resetView) {
      stopWalk();
      const same = shot === view && top === plan;
      paused = false;
      top = plan;
      if (globalView) $('flight').hidden=plan;
      shot = view;
      $('reset').title = plan ? '回到全景' : '回到原机位';
      $('reset').setAttribute('aria-label',$('reset').title);
      if (same && !resetView) {
        mark($('orbit'),!top);
        mark($('plan'),top);
        schedule();
      } else select(plan ? null : items.find(i=>i.key===key), !plan);
    },
    pause() {
      stopWalk();
      paused = true;
      renderLayers.cancel();
    }
  };
}
show().catch(e => {
  console.error(e);
  const message = document.body.classList.contains('in-game') ? $('deploy') : $('notice');
  if (document.querySelector('#lobby.booting')) {
    message.textContent='重新进入';
    message.disabled=false;
    message.onclick=()=>location.reload();
    document.querySelector('#load span').textContent='加载失败 · '+e.message;
  } else message.textContent = '场景加载失败 · '+e.message;
});
