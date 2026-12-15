import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer/decoder';

const $ = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const V = THREE.Vector3;
const toWeb = ([x, y, z]) => new V(x, z, -y);

async function show() {
  const res = await fetch(document.querySelector('meta[name="campus"]').content, {cache:'no-cache'});
  if (!res.ok) throw Error('场景清单 HTTP ' + res.status);
  const data = await res.json();
  document.title = $('title').textContent = data.title;
  $('note').textContent = data.note + (data.commit === 'local' ? '' : ' · '+data.commit.slice(0,7));
  $('note').title = data.commit;
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const world = new THREE.Scene();
  const camera = new THREE.OrthographicCamera();
  const controls = new OrbitControls(camera, canvas);
  controls.maxPolarAngle = Math.PI * .485;
  controls.screenSpacePanning = false;
  controls.zoomToCursor = true;
  controls.minZoom = .4;
  controls.maxZoom = 36;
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
    return {m, group, box, anchor};
  });
  const center = extent.getCenter(new V()), size = extent.getSize(new V()).length();
  camera.near = .01;
  camera.far = size * 8;
  world.add(new THREE.HemisphereLight(0xfff8ee, 0xe2e0db, 1.87));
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
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(size*5,size*5),
    new THREE.ShadowMaterial({opacity:.13}));
  plane.rotation.x = -Math.PI/2;
  plane.position.copy(center);
  plane.position.y = extent.min.y-.01;
  plane.receiveShadow = true;
  world.add(plane);

  let active, top = false, frame = 0;
  const view = new THREE.Frustum();
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  async function load(item) {
    item.loading = true;
    try {
      const {scene} = await loader.loadAsync(item.m.url);
      scene.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
      item.group.add(scene);
      renderer.shadowMap.needsUpdate = true;
      item.ready = true;
    } catch (e) {
      item.error = e;
      console.error(item.m.id, e);
    } finally {
      item.loading = false;
      schedule();
    }
  }
  function draw() {
    frame = 0;
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const pending = items.filter(i=>!i.loading && !i.error && !i.ready && view.intersectsBox(i.box));
    const priority = i => i === active ? -1 : i.box.distanceToPoint(controls.target);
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
    const missing = items.filter(i=>i.error);
    $('notice').hidden = !missing.length && !items.some(i=>i.loading);
    $('notice').textContent = missing.length ? '加载失败 · '+missing.map(i=>i.m.name).join('、') : '正在加载模型';
    renderer.render(world, camera);
  }
  function mark(el, on) { el.setAttribute('aria-pressed', String(on)); }
  function fit() {
    const aspect = canvas.clientWidth / canvas.clientHeight;
    const box = active?.box || extent;
    controls.target.copy(box.getCenter(new V()));
    const dir = top ? new V(0,1,.00001) : new V(.46,.85,1);
    camera.position.copy(controls.target).addScaledVector(dir.normalize(), size*2);
    controls.enableRotate = !top;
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
    mark($('orbit'), !top);
    mark($('plan'), top);
    schedule();
  }
  function select(item) {
    active = item;
    mark($('all'), !item);
    for (const i of items) {
      mark(i.btn, item === i);
      if (i.pin) mark(i.pin, item === i);
    }
    $('details').hidden = !item;
    if (item) {
      const m = item.m;
      $('category').textContent = (m.id.startsWith('buildings/') ? '建筑' : '景观') + '　/　' + m.owner;
      $('label').textContent = m.name;
      $('location').textContent = '坐标 ('+m.position.join(', ')+') m　旋转 '+m.rotation_z+'°';
      $('stats').textContent = m.triangles.toLocaleString('zh-CN')+' 三角面　'+(m.bytes/1024).toFixed(1)+' KiB';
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
  for (const i of items) {
    i.btn = button('switcher',i);
    if (i.m.id.startsWith('buildings/')) {
      i.pin = button('pins',i);
      i.pin.className = 'pin';
      i.pin.hidden = true;
    }
  }
  for (const key of ['reset','all','close']) $(key).onclick = () => select(null);
  $('orbit').onclick = () => { top=false; fit(); };
  $('plan').onclick = () => { top=true; fit(); };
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
    fit();
  }).observe(canvas);
  select(null);
}
show().catch(e => {
  console.error(e);
  $('notice').textContent = '场景加载失败 · '+e.message;
});
