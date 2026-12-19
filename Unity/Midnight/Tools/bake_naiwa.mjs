// Exports the verbatim 4 sculpted mascot models from gdl1605/BNU branch `project/naiwa-bath`
// (Yellow Frog, Pink Frog, Dog, Mouse) PLUS true Catmull-Clark subdivided belly-clutch ("捧腹大笑")
// morph targets into compact gzip-compressed `Assets/BNUCampus/Resources/BNUNaiwa.bytes` (NAI3).
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { execSync } from 'child_process';
import { pathToFileURL } from 'url';

const repoDir = process.argv[2] || 'D:/BNU校园共建/BNU-midnight-git';
const outFile = process.argv[3] || 'D:/BNU游戏/Assets/BNUCampus/Resources/BNUNaiwa.bytes';
const tmpDir = path.join(repoDir, 'output', '_naiwa_extract');

const files = [
  'viewer/bath/subdivide.js',
  'viewer/bath/surfaceNormals.js',
  'viewer/bath/mud.js',
  'viewer/bath/skin.js',
  'viewer/bath/sculpt.js',
  'viewer/bath/laughTiming.js',
  'viewer/bath/bathLaugh.js',
  'viewer/bath/frog.js',
  'viewer/bath/dog.js',
  'viewer/bath/mouse.js',
  'viewer/bath/yellow/giggle.js',
  'viewer/bath/yellow/laugh.js',
  'viewer/bath/yellow/sculpt.js',
  'viewer/bath/yellow/skin.js',
  'viewer/bath/yellow/frog.js'
];

// Extract from origin/project/naiwa-bath and patch `from 'three'` to local repo's node_modules/three
const threeUrl = pathToFileURL(path.join(repoDir, 'node_modules/three/build/three.module.js')).href;
fs.mkdirSync(path.join(tmpDir, 'yellow'), { recursive: true });
for (const rel of files) {
  let src = execSync(`git -C "${repoDir}" show origin/project/naiwa-bath:${rel}`, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  src = src.replace(/from\s+['"]three['"]/g, `from '${threeUrl}'`);
  if (rel === 'viewer/bath/subdivide.js') {
    // 1 Catmull-Clark pass preserves smooth sculpted curves & crisp dog vertex eyes while cutting tri count 4x for WebGL swarms
    src = src.replace('steps = 2', 'steps = 1').replace('i < steps', 'i < Math.min(steps, 1)');
  }
  if (rel === 'viewer/bath/frog.js') {
    // Keep Pink Frog's left arm naturally down at its side in idle/rest pose (no waving raised arm!)
    src = src.replace(/const wave=pink&&s<0&&!happy\?[^;]+;/, 'const wave=0;');
  }
  if (rel === 'viewer/bath/mouse.js') {
    // Expose exact Catmull-Clark subdivided arm weight `w` in `rest.w` AND keep Mouse's left arm naturally lowered in idle/rest pose!
    src = src.replace('rest.push(x,y,z,0);', 'rest.push(x,y,z,w);');
    src = src.replace(/const raise=happy\?[^;]+;/, 'const raise=0;');
  }
  const localRel = rel.replace('viewer/bath/', '');
  fs.writeFileSync(path.join(tmpDir, localRel), src, 'utf8');
}
fs.writeFileSync(path.join(tmpDir, 'package.json'), '{"type":"module"}', 'utf8');

const T = await import(threeUrl);
const { createFrog } = await import(pathToFileURL(path.join(tmpDir, 'frog.js')).href);
const { createDog } = await import(pathToFileURL(path.join(tmpDir, 'dog.js')).href);
const { createMouse } = await import(pathToFileURL(path.join(tmpDir, 'mouse.js')).href);
const { sculpt: yellowSculpt } = await import(pathToFileURL(path.join(tmpDir, 'yellow/sculpt.js')).href);

// Precompute official yellow/sculpt.js subdivided belly-hug coordinates (exact same 7212-vert topology for both Yellow & Pink frogs!)
const ySculptData = yellowSculpt();
const frogHugMap = new Map(); // vertexIndex -> { hx, hy, hz, arm }
for (const lm of ySculptData.limbs) {
  if (lm.arm > 0 && lm.hx !== undefined) {
    frogHugMap.set(lm.i, { hx: lm.hx, hy: lm.hy, hz: lm.hz, arm: lm.arm });
  }
}
console.log(`Loaded official frog belly-hug morph targets: ${frogHugMap.size} arm vertices`);

function linToSrgbByte(v) {
  const s = Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2);
  return Math.max(0, Math.min(255, Math.round(s * 255)));
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// Compute exact belly-clutch ("捧腹大笑") morph position in mesh-local space for Mouse arm vertices
// Mouse rest torso belly at y=1.5..2.0 has front surface z ≈ +1.08..+1.12, x ∈ [-1.15, +1.15].
// Mouse arms in `rest` (unposed) extend from shoulder (±0.975, 2.0, 0.009) out to (±1.56, 1.51, 0.116).
function computeMouseBellyHug(rx, ry, rz) {
  const s = rx < 0 ? -1 : 1;
  const ax = Math.abs(rx);
  // Measure how far out along the arm this vertex is from the shoulder root (|x|≈0.90 -> 1.56)
  const u = smoothstep(0.86, 1.56, ax);
  // Shoulder pivot on torso side
  const ox = s * 0.96, oy = 1.98, oz = 0.05;
  const lx = rx - ox, ly = ry - oy, lz = rz - oz;
  // Swing arm forward ~72 deg around Y (so arm points forward along +Z and curves inward over belly front!)
  // For right arm (s=+1): +X rotated toward +Z is negative Y rotation: x' = x*c + z*s, z' = -x*s + z*c -> need ang = -s * 1.24
  const angY = -s * (1.28 * smoothstep(0.0, 0.85, u));
  const cY = Math.cos(angY), sY = Math.sin(angY);
  let vx = lx * cY + lz * sY;
  let vy = ly;
  let vz = -lx * sY + lz * cY;
  // Slight elbow curl further inward toward belly center & push clear of the convex front belly surface
  let tx = ox + vx - s * (0.46 * u * u);
  let ty = oy + vy - (0.04 * u);
  let tz = oz + vz + (0.68 * u);
  // Guarantee outer hand/forearm clears the convex elliptical front belly (x/1.16)^2 + ((z-0.02)/1.12)^2 <= 1
  const bellyR = Math.hypot(tx / 1.20, Math.max(0, tz - 0.02) / 1.15);
  if (tz > 0.15 && bellyR < 1.07) {
    const push = (1.07 - bellyR) * 1.15;
    tz += push * smoothstep(0.15, 0.55, u);
  }
  return [tx, ty, tz];
}

// Bake a Three.js character group into merged Unity-ready arrays (NAI3 with belly-hug morph delta)
// mode: 0 = yellow frog, 1 = pink frog, 2 = dog, 3 = mouse
function bakePet(pet, mode, targetHeight) {
  // Run one idle frame so any initial poses/transforms settle cleanly
  if (pet.animate) pet.animate(0, 0.016, null, false, { x: 0, y: 0 });
  pet.root.updateMatrixWorld(true);

  const verts = [];
  const inds = [];
  let minY = 1e9, maxY = -1e9;
  let bellyMaxZ = 0;

  // First pass: measure overall height & belly front depth (skip InstancedMesh soap bubbles from mud.js!)
  const tmpV = new T.Vector3();
  pet.root.traverse(obj => {
    if (!obj.isMesh || obj.isInstancedMesh || !obj.geometry) return;
    const pos = obj.geometry.attributes.position;
    if (!pos) return;
    for (let i = 0; i < pos.count; i++) {
      tmpV.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
      if (tmpV.y < minY) minY = tmpV.y;
      if (tmpV.y > maxY) maxY = tmpV.y;
      if (Math.abs(tmpV.x) < 0.5 && tmpV.z > bellyMaxZ) bellyMaxZ = tmpV.z;
    }
  });
  const scale = targetHeight / Math.max(0.1, maxY - minY);

  const nMat = new T.Matrix3();
  const tmpN = new T.Vector3();
  const hugV = new T.Vector3();

  pet.root.traverse(obj => {
    if (!obj.isMesh || obj.isInstancedMesh || !obj.geometry) return;
    const g = obj.geometry;
    const pos = g.attributes.position;
    if (!pos) return;
    if (!g.attributes.normal) g.computeVertexNormals();
    const nor = g.attributes.normal;
    const col = g.attributes.color;
    const rest = g.attributes.rest;
    const matCol = obj.material && obj.material.color ? obj.material.color : new T.Color(1, 1, 1);
    const isMainFrogMesh = (mode === 0 || mode === 1) && pos.count === ySculptData.geometry.attributes.position.count;
    const isMainMouseMesh = (mode === 3) && !!rest;

    nMat.getNormalMatrix(obj.matrixWorld);
    const baseVert = verts.length;

    // For Pink Frog: measure slight belly Z difference vs Yellow Frog so hugged hands rest snugly ON Pink Frog's belly!
    const pinkZShift = mode === 1 ? 0.045 : 0.0;
    const pinkYShift = mode === 1 ? -0.02 : 0.0;

    for (let i = 0; i < pos.count; i++) {
      tmpV.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
      tmpN.fromBufferAttribute(nor, i).applyMatrix3(nMat).normalize();

      const ux = tmpV.x * scale;
      const uy = (tmpV.y - minY) * scale;
      const uz = tmpV.z * scale;

      let r = matCol.r, gr = matCol.g, b = matCol.b;
      if (col) { r *= col.getX(i); gr *= col.getY(i); b *= col.getZ(i); }

      // Rest-space coordinates for NaiwaSkin.shader facial/belly expression
      let rx = 0, ry = 0, rz = 0, rw = -99;
      if (rest && mode !== 2) {
        rx = rest.getX(i);
        ry = rest.getY(i);
        rz = rest.getZ(i);
        rw = rest.getW(i);
      }

      // Compute exact morph delta (dx, dy, dz) in Unity space -> BOTH hands clutching front of belly!
      let dx = 0, dy = 0, dz = 0, armW = 0;
      if (isMainFrogMesh && frogHugMap.has(i)) {
        const h = frogHugMap.get(i);
        armW = Math.max(0, Math.min(1, h.arm));
        // Official yellow/frog.js hug target (slight inward draw toward belly center so fingertips almost meet!)
        const s = h.hx >= 0 ? 1 : -1;
        const reach = armW * (1 - smoothstep(1.38, 2.74, ry));
        const tx = h.hx - s * 0.045 * reach;
        const ty = h.hy + pinkYShift - 0.03 * reach;
        const tz = h.hz + pinkZShift + 0.035 * reach;
        // Map from body-local space through obj.matrixWorld into Unity space (exact match with tmpV!)
        hugV.set(tx, ty, tz).applyMatrix4(obj.matrixWorld);
        const hux = hugV.x * scale;
        const huy = (hugV.y - minY) * scale;
        const huz = hugV.z * scale;
        // Blend cleanly by armW so shoulder seam (armW -> 0) stays 100% stitched to torso!
        // Note: for Pink Frog's waving left arm, tmpV is raised while hugV is on belly, so we must use full
        // morph for the entire arm (armW > 0 -> lerp between unposed rest-torso and hugV!).
        if (mode === 1) {
          // Pink Frog's `tmpV` has left arm rotated UP by `wave`; compute pure un-waved rest vertex `restV` for smooth blend
          const restV = new T.Vector3(rx, ry, rz).applyMatrix4(obj.matrixWorld);
          const rux = restV.x * scale, ruy = (restV.y - minY) * scale, ruz = restV.z * scale;
          const targetX = rux + (hux - rux) * armW;
          const targetY = ruy + (huy - ruy) * armW;
          const targetZ = ruz + (huz - ruz) * armW;
          dx = targetX - ux;
          dy = targetY - uy;
          dz = targetZ - uz;
        } else {
          dx = (hux - ux) * armW;
          dy = (huy - uy) * armW;
          dz = (huz - uz) * armW;
        }
      } else if (isMainMouseMesh) {
        // Mouse: `rest` stores exact un-waved (rx, ry, rz) AND exact Catmull-Clark subdivided arm weight `rw` (0..1)!
        const mArmW = Math.max(0, Math.min(1, rw));
        if (mArmW > 0.001) {
          armW = mArmW;
          const [tx, ty, tz] = computeMouseBellyHug(rx, ry, rz);
          const restV = new T.Vector3(rx, ry, rz).applyMatrix4(obj.matrixWorld);
          hugV.set(tx, ty, tz).applyMatrix4(obj.matrixWorld);
          const rux = restV.x * scale, ruy = (restV.y - minY) * scale, ruz = restV.z * scale;
          const hux = hugV.x * scale, huy = (hugV.y - minY) * scale, huz = hugV.z * scale;
          const targetX = rux + (hux - rux) * mArmW;
          const targetY = ruy + (huy - ruy) * mArmW;
          const targetZ = ruz + (huz - ruz) * mArmW;
          dx = targetX - ux;
          dy = targetY - uy;
          dz = targetZ - uz;
        }
        // Reset rw back to 0 so NaiwaSkin.shader belly/face checks see original Mouse rest.w = 0!
        rw = 0;
      }

      // Pack smooth armW (0..255) into alpha byte for frogs/mouse; keep bone slot for dog
      let slotByte = 0;
      if (mode === 2) {
        const hNorm = uy / targetHeight;
        if (uz > 0.25 * targetHeight && hNorm > 0.42) slotByte = 32;
        else if (hNorm < 0.30) slotByte = ux < 0 ? 64 : 96;
      } else {
        slotByte = Math.max(0, Math.min(255, Math.round(armW * 255)));
      }

      verts.push({
        x: ux, y: uy, z: uz,
        nx: tmpN.x, ny: tmpN.y, nz: tmpN.z,
        r: linToSrgbByte(r), g: linToSrgbByte(gr), b: linToSrgbByte(b),
        slotByte, rx, ry, rz, rw, dx, dy, dz
      });
    }

    const index = g.index;
    if (index) {
      for (let i = 0; i < index.count; i += 3) {
        inds.push(baseVert + index.getX(i), baseVert + index.getX(i + 1), baseVert + index.getX(i + 2));
      }
    } else {
      for (let i = 0; i < pos.count; i += 3) {
        inds.push(baseVert + i, baseVert + i + 1, baseVert + i + 2);
      }
    }
  });

  const movedCount = verts.filter(v => Math.hypot(v.dx, v.dy, v.dz) > 0.005).length;
  return { mode, verts, inds, height: targetHeight, movedCount };
}

const pets = [
  { name: 'YellowFrog', pet: createFrog(false), mode: 0, h: 1.72 },
  { name: 'PinkFrog',   pet: createFrog(true),  mode: 1, h: 1.72 },
  { name: 'Dog',        pet: createDog(),       mode: 2, h: 1.48 },
  { name: 'Mouse',      pet: createMouse(),     mode: 3, h: 1.64 }
];

const baked = pets.map(p => {
  const b = bakePet(p.pet, p.mode, p.h);
  console.log(`${p.name.padEnd(11)} verts=${String(b.verts.length).padStart(5)} tris=${String(b.inds.length / 3).padStart(5)} hugMorphVerts=${b.movedCount}`);
  return b;
});

// Binary format ("NAI3", count=4):
// per mesh: int32 mode, int32 vCount, int32 iCount
// per vert (30 bytes): 6*int16 (pos*2000, nor*32767) + 4*uint8 (r,g,b,slotByte) + 4*int16 (rest*2000, -32768=none) + 3*int16 (hugDelta*2000)
// indices: uint16 * iCount
const clamp16 = v => Math.max(-32767, Math.min(32767, Math.round(v)));
const chunks = [];
const hdr = Buffer.alloc(8);
hdr.write('NAI3', 0, 4, 'ascii');
hdr.writeInt32LE(baked.length, 4);
chunks.push(hdr);

for (const m of baked) {
  const mh = Buffer.alloc(12);
  mh.writeInt32LE(m.mode, 0);
  mh.writeInt32LE(m.verts.length, 4);
  mh.writeInt32LE(m.inds.length, 8);
  chunks.push(mh);

  const vb = Buffer.alloc(m.verts.length * 30);
  for (let i = 0; i < m.verts.length; i++) {
    const v = m.verts[i], o = i * 30;
    vb.writeInt16LE(clamp16(v.x * 2000), o);
    vb.writeInt16LE(clamp16(v.y * 2000), o + 2);
    vb.writeInt16LE(clamp16(v.z * 2000), o + 4);
    vb.writeInt16LE(clamp16(v.nx * 32767), o + 6);
    vb.writeInt16LE(clamp16(v.ny * 32767), o + 8);
    vb.writeInt16LE(clamp16(v.nz * 32767), o + 10);
    vb[o + 12] = v.r; vb[o + 13] = v.g; vb[o + 14] = v.b; vb[o + 15] = v.slotByte;
    if (v.rw < -50) {
      vb.writeInt16LE(0, o + 16); vb.writeInt16LE(0, o + 18); vb.writeInt16LE(0, o + 20); vb.writeInt16LE(-32768, o + 22);
    } else {
      vb.writeInt16LE(clamp16(v.rx * 2000), o + 16);
      vb.writeInt16LE(clamp16(v.ry * 2000), o + 18);
      vb.writeInt16LE(clamp16(v.rz * 2000), o + 20);
      vb.writeInt16LE(clamp16(v.rw * 2000), o + 22);
    }
    vb.writeInt16LE(clamp16(v.dx * 2000), o + 24);
    vb.writeInt16LE(clamp16(v.dy * 2000), o + 26);
    vb.writeInt16LE(clamp16(v.dz * 2000), o + 28);
  }
  chunks.push(vb);

  const ib = Buffer.alloc(m.inds.length * 2);
  for (let i = 0; i < m.inds.length; i++) ib.writeUInt16LE(m.inds[i], i * 2);
  chunks.push(ib);
}

const raw = Buffer.concat(chunks);
const gz = zlib.gzipSync(raw, { level: 9 });
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, gz);
fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`Wrote ${outFile} (raw=${raw.length.toLocaleString()} bytes, gz=${gz.length.toLocaleString()} bytes)`);
