import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Fixed camera. Bake the opaque 3D pass only when the viewport changes.
export async function campus(canvas, modules) {
  const render = new T.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
    alpha: false,
  });
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(34, 1, 1, 600);
  scene.background = new T.Color(0x657990);
  scene.fog = new T.FogExp2(0x77879e, 0.00145);
  scene.add(new T.HemisphereLight(0xfff4e3, 0x9eacc9, 1.65));
  const sun = new T.DirectionalLight(0xffddad, 2.25);
  sun.position.set(-110, 120, 10);
  sun.target.position.set(0, 0, -50);
  scene.add(sun, sun.target);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -122, right: 122, bottom: -116, top: 116, near: 1, far: 345 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.16;
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  await Promise.all(
    modules.map(async ({ id, url }) => {
      const model = (await loader.loadAsync(url)).scene;
      const seen = new Set();
      model.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = id !== 'square';
        o.receiveShadow = true;
        const m = o.material;
        if (seen.has(m)) return;
        seen.add(m);
        m.metalness = Math.min(m.metalness, 0.24);
        m.roughness = 0.79;
        if (id === 'hall' && /玻璃|窗内/.test(m.name)) {
          m.color.set('#36546a');
          m.emissive.set('#142337');
        }
        if (id === 'bell' && /铜|铎乳/.test(m.name)) m.color.set('#825938');
      });
      scene.add(model);
    }),
  );
  let seed = 431;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const groups = new Map();
  function shape(g, color, x, y, h, sx, sy, sh, angle = 0) {
    g.deleteAttribute('uv');
    g.scale(sx, sh, sy);
    g.rotateY(angle);
    g.translate(x, h, -y);
    if (!groups.has(color)) groups.set(color, []);
    groups.get(color).push(g);
  }
  function slab(c, x, y, h, w, d, b, a) {
    shape(new T.BoxGeometry().toNonIndexed(), c, x, y, h, w, d, b, a);
  }
  function tree(x, y, k = 1) {
    const z = k * (0.75 + random() * 0.4);
    slab('#574844', x, y, 2 * z, 0.55, 0.55, 4 * z);
    const hue = random(),
      cs =
        hue < 0.25
          ? ['#ad6431', '#de903b', '#f4b44f']
          : hue < 0.6
            ? ['#325353', '#41695b', '#66835a']
            : ['#636c3e', '#8b9441', '#b8b551'];
    for (let i = 0; i < 6; i++) {
      const t = i * 2.39,
        r = i < 5 ? 1.65 * z : 0;
      shape(
        new T.DodecahedronGeometry(1, 0),
        cs[i < 2 ? 0 : i < 5 ? 1 : 2],
        x + Math.cos(t) * r,
        y + Math.sin(t) * r,
        (4.1 + i * 0.51) * z,
        2.15 * z,
        2 * z,
        2.52 * z,
        t,
      );
    }
  }
  slab('#818884', 0, 43, -0.48, 500, 370, 0.6);
  for (const side of [-1, 1]) {
    const box = (col, x, y, z, w, d, h) => slab(col, side * x, y, z, w, d, h);
    box('#515965', 62, 38, 0.04, 9, 212, 0.14);
    for (let i = -30; i < 138; i += 6) box('#ccc9a2', 62, i, 0.13, 0.14, 2.7, 0.04);
    for (let i = -32; i < 129; i += 8) {
      if (Math.abs(i - 43) < 8) continue;
      tree(side * (54 + random() * 1.6), i, 0.97);
      tree(side * 69, i, 1.23);
      if (i % 16 === 0) {
        box('#44474b', 57, i, 3, 0.21, 0.21, 6);
        box('#fde4ae', 57, i, 6, 0.72, 0.72, 1.1);
        const car = ['#d5d6cd', '#395768', '#b4997f', '#33404a'][Math.floor(random() * 4)];
        box(car, 65, i, 0.73, 1.92, 4.6, 1.24);
        box('#354655', 65, i, 1.43, 1.76, 2.8, 0.74);
        box(car, 65, i, 1.86, 1.71, 2.31, 0.13);
      }
    }
    for (const [cy, d, h] of [
      [-4, 66, 20],
      [74, 30, 16],
      [133, 56, 24],
    ]) {
      box('#afa999', 111, cy, h / 2, 70, d, h);
      box('#e7dfce', 111, cy, h + 0.3, 71, d + 1, 0.65);
      box('#98958a', 111, cy, h + 0.7, 68, d - 2, 0.25);
      for (let b = 0; b < 4; b++) box('#c6beb0', 87 + b * 14, cy, h + 1.4, 7, d * 0.37, 1.7);
      for (let z = 2; z < h; z += 3.6) {
        for (let x = 78; x < 145; x += 3.1) box('#45586b', x, cy - d / 2 - 0.15, z, 2, 0.25, 2.12);
        for (let y = cy - d / 2 + 2; y < cy + d / 2; y += 3.1) box('#45586b', 75.88, y, z, 0.28, 2, 2.12);
        box('#d9cfc1', 111, cy - d / 2 - 0.25, z - 1.3, 70, 0.44, 0.24);
      }
    }
    for (let i = -22; i < 95; i += 8) {
      if (Math.abs(i - 43) < 8 || Math.abs(i - 10) < 9) continue;
      tree(side * 41, i, 0.8);
      if (i < 36 || i > 58) tree(side * 23, i, 0.6);
    }
    for (const y of [12, 31, 54, 72]) {
      box('#3c5147', 29, y, 0.48, 1.2, 8, 0.92);
      box('#4f684e', 37, y, 0.48, 1.2, 8, 0.92);
    }
    box('#757873', 33, 38, 0.18, 6.65, 96, 0.13);
    for (const x of [29.7, 36.3]) box('#ccc4a8', x, 38, 0.28, 0.24, 96, 0.1);
    for (let y = 87; y < 151; y += 8) tree(side * 58, y, 1.2);
  }
  for (const [color, geos] of groups) {
    const mesh = new T.Mesh(
      mergeGeometries(geos),
      new T.MeshStandardMaterial({ color, roughness: 1, flatShading: true }),
    );
    mesh.receiveShadow = mesh.castShadow = true;
    scene.add(mesh);
    geos.forEach((g) => g.dispose());
  }
  groups.clear();
  const v = new T.Vector3();
  let width, height;
  function point(x, y, h = 0) {
    v.set(x, h, -y).project(cam);
    return [((v.x + 1) * width) / 2, ((1 - v.y) * height) / 2];
  }
  function resize(w, h, top, bottom) {
    width = w;
    height = h;
    const usable = h - top - bottom;
    // Offset the optical centre to keep the play area between both HUD strips.
    const virtualHeight = Math.max(109, (usable * 125) / w);
    const angle = 0.78,
      d = virtualHeight / (2 * Math.tan((17 * Math.PI) / 180));
    cam.position.set(0, d * Math.sin(angle), d * Math.cos(angle) - 46);
    cam.lookAt(0, 0, -46);
    cam.aspect = w / usable;
    cam.setViewOffset(w, usable, 0, -top, w, h);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    render.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    render.setSize(w, h, false);
    render.render(scene, cam);
  }
  return { resize, point };
}
