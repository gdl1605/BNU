// Exports the verbatim 4 sculpted mascot models from gdl1605/BNU branch `project/naiwa-bath`
// (Yellow Frog, Pink Frog, Dog, Mouse) into a compact gzip-compressed binary asset
// `Assets/BNUCampus/Resources/BNUNaiwa.bytes` for Unity 《午夜之前》 night monsters.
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
  const localRel = rel.replace('viewer/bath/', '');
  fs.writeFileSync(path.join(tmpDir, localRel), src, 'utf8');
}
fs.writeFileSync(path.join(tmpDir, 'package.json'), '{"type":"module"}', 'utf8');

const T = await import(threeUrl);
const { createFrog } = await import(pathToFileURL(path.join(tmpDir, 'frog.js')).href);
const { createDog } = await import(pathToFileURL(path.join(tmpDir, 'dog.js')).href);
const { createMouse } = await import(pathToFileURL(path.join(tmpDir, 'mouse.js')).href);

function linToSrgbByte(v) {
  const s = Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2);
  return Math.max(0, Math.min(255, Math.round(s * 255)));
}

// Bake a Three.js character group into merged Unity-ready arrays
// mode: 0 = yellow frog, 1 = pink frog, 2 = dog, 3 = mouse
function bakePet(pet, mode, targetHeight) {
  // Run one idle frame so any initial poses/transforms settle cleanly
  if (pet.animate) pet.animate(0, 0.016, null, false, { x: 0, y: 0 });
  pet.root.updateMatrixWorld(true);

  const verts = [];
  const inds = [];
  let minY = 1e9, maxY = -1e9;

  // First pass: measure overall height (skip InstancedMesh soap bubbles from mud.js!)
  const tmpV = new T.Vector3();
  pet.root.traverse(obj => {
    if (!obj.isMesh || obj.isInstancedMesh || !obj.geometry) return;
    const pos = obj.geometry.attributes.position;
    if (!pos) return;
    for (let i = 0; i < pos.count; i++) {
      tmpV.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
      if (tmpV.y < minY) minY = tmpV.y;
      if (tmpV.y > maxY) maxY = tmpV.y;
    }
  });
  const scale = targetHeight / Math.max(0.1, maxY - minY);

  const nMat = new T.Matrix3();
  const tmpN = new T.Vector3();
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

    nMat.getNormalMatrix(obj.matrixWorld);
    const baseVert = verts.length;

    for (let i = 0; i < pos.count; i++) {
      tmpV.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
      tmpN.fromBufferAttribute(nor, i).applyMatrix3(nMat).normalize();

      const ux = tmpV.x * scale;
      const uy = (tmpV.y - minY) * scale;
      const uz = tmpV.z * scale;

      let r = matCol.r, gr = matCol.g, b = matCol.b;
      if (col) { r *= col.getX(i); gr *= col.getY(i); b *= col.getZ(i); }

      // Rest-space coordinates for NaiwaSkin.shader facial/belly expression (only on meshes with `rest` attribute)
      let rx = 0, ry = 0, rz = 0, rw = -99;
      if (rest && mode !== 2) {
        rx = rest.getX(i);
        ry = rest.getY(i);
        rz = rest.getZ(i);
        rw = rest.getW(i);
      }

      // Simple Unity bone assignment (0=torso, 1=head, 2=legL, 3=legR, 6=armL, 7=armR)
      let bone = 0;
      const hNorm = uy / targetHeight;
      if (mode === 2) {
        // Dog: front/back legs & head
        if (uz > 0.25 * targetHeight && hNorm > 0.42) bone = 1;
        else if (hNorm < 0.30) bone = ux < 0 ? 2 : 3;
        else bone = 0;
      } else {
        // Bipedal frogs & mouse
        if (rw > 0.25) bone = ux < 0 ? 6 : 7;
        else if (rw < -0.25 && rw > -50) bone = ux < 0 ? 2 : 3;
        else if (hNorm > 0.72) bone = 1;
        else if (hNorm < 0.24 && Math.abs(ux) > 0.08) bone = ux < 0 ? 2 : 3;
        else if (Math.abs(ux) > 0.34 && hNorm > 0.32 && hNorm < 0.72) bone = ux < 0 ? 6 : 7;
        else bone = 0;
      }

      verts.push({
        x: ux, y: uy, z: uz,
        nx: tmpN.x, ny: tmpN.y, nz: tmpN.z,
        r: linToSrgbByte(r), g: linToSrgbByte(gr), b: linToSrgbByte(b),
        rx, ry, rz, rw, bone
      });
    }

    const index = g.index;
    if (index) {
      for (let i = 0; i < index.count; i += 3) {
        // RH (x,y,z) copied directly into LH Unity flips screen winding automatically: keep (i, i+1, i+2) for outward CW faces!
        inds.push(baseVert + index.getX(i), baseVert + index.getX(i + 1), baseVert + index.getX(i + 2));
      }
    } else {
      for (let i = 0; i < pos.count; i += 3) {
        inds.push(baseVert + i, baseVert + i + 1, baseVert + i + 2);
      }
    }
  });

  return { mode, verts, inds, height: targetHeight };
}

const pets = [
  { name: 'YellowFrog', pet: createFrog(false), mode: 0, h: 1.72 },
  { name: 'PinkFrog',   pet: createFrog(true),  mode: 1, h: 1.72 },
  { name: 'Dog',        pet: createDog(),       mode: 2, h: 1.48 },
  { name: 'Mouse',      pet: createMouse(),     mode: 3, h: 1.64 }
];

const baked = pets.map(p => {
  const b = bakePet(p.pet, p.mode, p.h);
  console.log(`${p.name.padEnd(11)} verts=${String(b.verts.length).padStart(5)} tris=${String(b.inds.length / 3).padStart(5)}`);
  return b;
});

// Binary format ("NAI2", count=4):
// per mesh: int32 mode, int32 vCount, int32 iCount
// per vert (24 bytes): 6*int16 (pos*2000, nor*32767) + 4*uint8 (r,g,b,bone) + 4*int16 (rest*2000, -32768=none)
// indices: uint16 * iCount
const clamp16 = v => Math.max(-32767, Math.min(32767, Math.round(v)));
const chunks = [];
const hdr = Buffer.alloc(8);
hdr.write('NAI2', 0, 4, 'ascii');
hdr.writeInt32LE(baked.length, 4);
chunks.push(hdr);

for (const m of baked) {
  const mh = Buffer.alloc(12);
  mh.writeInt32LE(m.mode, 0);
  mh.writeInt32LE(m.verts.length, 4);
  mh.writeInt32LE(m.inds.length, 8);
  chunks.push(mh);

  const vb = Buffer.alloc(m.verts.length * 24);
  for (let i = 0; i < m.verts.length; i++) {
    const v = m.verts[i], o = i * 24;
    vb.writeInt16LE(clamp16(v.x * 2000), o);
    vb.writeInt16LE(clamp16(v.y * 2000), o + 2);
    vb.writeInt16LE(clamp16(v.z * 2000), o + 4);
    vb.writeInt16LE(clamp16(v.nx * 32767), o + 6);
    vb.writeInt16LE(clamp16(v.ny * 32767), o + 8);
    vb.writeInt16LE(clamp16(v.nz * 32767), o + 10);
    vb[o + 12] = v.r; vb[o + 13] = v.g; vb[o + 14] = v.b; vb[o + 15] = v.bone;
    if (v.rw < -50) {
      vb.writeInt16LE(0, o + 16); vb.writeInt16LE(0, o + 18); vb.writeInt16LE(0, o + 20); vb.writeInt16LE(-32768, o + 22);
    } else {
      vb.writeInt16LE(clamp16(v.rx * 2000), o + 16);
      vb.writeInt16LE(clamp16(v.ry * 2000), o + 18);
      vb.writeInt16LE(clamp16(v.rz * 2000), o + 20);
      vb.writeInt16LE(clamp16(v.rw * 2000), o + 22);
    }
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
