// Converts 6 MIT-licensed realistic rigged Asian human GLBs from c-frame/valid-avatars-glb
// into a single compact Unity resource `Assets/BNUCampus/Resources/BNUHumans.bytes`.
// Features:
//  - Evaluates exact Mixamo/glTF skinning into a natural relaxed arms-down rest pose
//  - Simplifies meshes via MeshoptSimplifier (~5,500 tris/body) preserving UV borders & skin weights
//  - Maps 84..114 glTF bones cleanly down to Unity's 10 RigJoints with smooth 2-bone weights
//  - Packs WebP albedo textures (+ Hair texture if present) into a single 512x512 (or 768x512) JPEG per character
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { execFileSync } from 'child_process';
import { pathToFileURL } from 'url';

const glbDir = process.argv[2] || 'C:/Users/Lenovo/.gemini/antigravity/brain/40eb0763-8010-496b-9d0f-abd48555a6ed/scratch/valid_glbs';
const outFile = process.argv[3] || 'D:/BNU游戏/Assets/BNUCampus/Resources/BNUHumans.bytes';
const repoDir = process.argv[4] || 'D:/BNU校园共建/BNU-midnight-git';
const pyExe = process.argv[5] || 'C:/Users/Lenovo/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe';

const threeUrl = pathToFileURL(path.join(repoDir, 'node_modules/three/build/three.module.js')).href;
const decUrl = pathToFileURL(path.join(repoDir, 'node_modules/meshoptimizer/meshopt_decoder.mjs')).href;
const simpUrl = pathToFileURL(path.join(repoDir, 'node_modules/meshoptimizer/meshopt_simplifier.js')).href;

const T = await import(threeUrl);
const { MeshoptDecoder } = await import(decUrl);
const { MeshoptSimplifier } = await import(simpUrl);
await MeshoptDecoder.ready;
await MeshoptSimplifier.ready;

const TYPES = {
  5120: [1, 'getInt8'], 5121: [1, 'getUint8'],
  5122: [2, 'getInt16'], 5123: [2, 'getUint16'],
  5125: [4, 'getUint32'], 5126: [4, 'getFloat32']
};

function mapJointNameToSlot(name) {
  const n = (name || '').toLowerCase();
  if (/head|neck|eye|jaw|hair|tongue/.test(n)) return 1;
  if (/leftupleg/.test(n)) return 2;
  if (/rightupleg/.test(n)) return 3;
  if (/leftleg|leftfoot|lefttoe/.test(n)) return 4;
  if (/rightleg|rightfoot|righttoe/.test(n)) return 5;
  if (/leftshoulder|leftarm/.test(n)) return 6;
  if (/rightshoulder|rightarm/.test(n)) return 7;
  if (/leftforearm|lefthand|leftfinger/.test(n)) return 8;
  if (/rightforearm|righthand|rightfinger/.test(n)) return 9;
  if (/hips|spine/.test(n)) return 0;
  throw new Error(`Unmapped joint name: ${name}`);
}

// Convert 1 or 2 WebP buffers into a single compact JPEG atlas via Python Pillow
function convertTexturesToJpg(bodyWebp, hairWebp) {
  const tmpDir = path.join(glbDir, '_tex_tmp');
  fs.mkdirSync(tmpDir, { recursive: true });
  const bPath = path.join(tmpDir, 'body.webp');
  const hPath = path.join(tmpDir, 'hair.webp');
  const outJpg = path.join(tmpDir, 'atlas.jpg');
  fs.writeFileSync(bPath, bodyWebp);
  if (hairWebp) fs.writeFileSync(hPath, hairWebp);
  else if (fs.existsSync(hPath)) fs.unlinkSync(hPath);

  const script = `
import pathlib
from PIL import Image
b = Image.open(r'${bPath}').convert('RGB').resize((512, 512), Image.LANCZOS)
hp = pathlib.Path(r'${hPath}')
if hp.exists():
    h = Image.open(hp).convert('RGB').resize((256, 512), Image.LANCZOS)
    out = Image.new('RGB', (768, 512))
    out.paste(b, (0, 0))
    out.paste(h, (512, 0))
    out.save(r'${outJpg}', 'JPEG', quality=82, optimize=True)
else:
    b.save(r'${outJpg}', 'JPEG', quality=84, optimize=True)
`;
  execFileSync(pyExe, ['-c', script], { stdio: 'inherit' });
  return fs.readFileSync(outJpg);
}

function processGlb(filePath, targetHeight) {
  const raw = fs.readFileSync(filePath);
  const jlen = raw.readUInt32LE(12);
  const g = JSON.parse(raw.subarray(20, 20 + jlen).toString('utf8'));
  const bin = raw.subarray(28 + jlen);

  const arrays = new Map();
  function getAccessor(id) {
    if (arrays.has(id)) return arrays.get(id);
    const a = g.accessors[id];
    const v = g.bufferViews[a.bufferView];
    const c = v.extensions?.EXT_meshopt_compression;
    if (!v.bytes) {
      if (c) {
        v.bytes = new Uint8Array(c.count * c.byteStride);
        MeshoptDecoder.decodeGltfBuffer(
          v.bytes, c.count, c.byteStride,
          bin.subarray(c.byteOffset, c.byteOffset + c.byteLength),
          c.mode, c.filter
        );
      } else {
        v.bytes = bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
      }
    }
    const view = new DataView(v.bytes.buffer, v.bytes.byteOffset, v.bytes.byteLength);
    const [size, read] = TYPES[a.componentType];
    const k = a.type === 'SCALAR' ? 1 : a.type === 'MAT4' ? 16 : Number(a.type.slice(-1));
    const stride = v.byteStride || size * k;
    const base = a.byteOffset || 0;
    const scale = a.normalized ? 1 / ({ 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType]) : 1;
    const res = new Float32Array(a.count * k);
    for (let i = 0; i < a.count; i++)
      for (let j = 0; j < k; j++)
        res[i * k + j] = view[read](base + i * stride + j * size, true) * scale;
    arrays.set(id, res);
    return res;
  }

  // Compute node world matrices in original T-pose
  const nodeCount = g.nodes.length;
  const parentOf = new Int32Array(nodeCount).fill(-1);
  for (let i = 0; i < nodeCount; i++) {
    for (const ch of (g.nodes[i].children || [])) parentOf[ch] = i;
  }
  const localMat = g.nodes.map(n => {
    const m = new T.Matrix4();
    if (n.matrix) m.fromArray(n.matrix);
    else {
      const p = new T.Vector3(...(n.translation || [0, 0, 0]));
      const q = new T.Quaternion(...(n.rotation || [0, 0, 0, 1]));
      const s = new T.Vector3(...(n.scale || [1, 1, 1]));
      m.compose(p, q, s);
    }
    return m;
  });

  const worldTpose = new Array(nodeCount);
  function computeWorld(idx, mats) {
    if (mats[idx]) return mats[idx];
    const p = parentOf[idx];
    const m = localMat[idx].clone();
    if (p >= 0) m.premultiply(computeWorld(p, mats));
    mats[idx] = m;
    return m;
  }
  for (let i = 0; i < nodeCount; i++) computeWorld(i, worldTpose);

  function nodePos(name) {
    const idx = g.nodes.findIndex(n => n.name === name);
    if (idx < 0) return null;
    return new T.Vector3().setFromMatrixPosition(worldTpose[idx]);
  }
  function isDescendantOf(nodeIdx, ancestorIdx) {
    let cur = nodeIdx;
    while (cur >= 0) {
      if (cur === ancestorIdx) return true;
      cur = parentOf[cur];
    }
    return false;
  }

  // Build world-space relaxed-arm delta matrices so T-pose arms drop cleanly to natural sides
  const lArmIdx = g.nodes.findIndex(n => n.name === 'LeftArm');
  const lForeIdx = g.nodes.findIndex(n => n.name === 'LeftForeArm');
  const rArmIdx = g.nodes.findIndex(n => n.name === 'RightArm');
  const rForeIdx = g.nodes.findIndex(n => n.name === 'RightForeArm');

  function pivotRotMatrix(pivot, q) {
    const m = new T.Matrix4();
    const t1 = new T.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z);
    const r = new T.Matrix4().makeRotationFromQuaternion(q);
    const t2 = new T.Matrix4().makeTranslation(pivot.x, pivot.y, pivot.z);
    return m.copy(t2).multiply(r).multiply(t1);
  }

  const pLA = nodePos('LeftArm'), pLF = nodePos('LeftForeArm');
  const pRA = nodePos('RightArm'), pRF = nodePos('RightForeArm');
  const lSign = pLA.x >= 0 ? 1 : -1;
  const rSign = pRA.x >= 0 ? 1 : -1;
  const dirLA = pLF.clone().sub(pLA).normalize();
  const dirRA = pRF.clone().sub(pRA).normalize();
  const targetLA = new T.Vector3(lSign * 0.16, -0.985, 0.04).normalize();
  const targetRA = new T.Vector3(rSign * 0.16, -0.985, 0.04).normalize();
  const qLA = new T.Quaternion().setFromUnitVectors(dirLA, targetLA);
  const qRA = new T.Quaternion().setFromUnitVectors(dirRA, targetRA);
  const mLA = pivotRotMatrix(pLA, qLA);
  const mRA = pivotRotMatrix(pRA, qRA);

  const worldRelaxed = new Array(nodeCount);
  for (let i = 0; i < nodeCount; i++) {
    let m = worldTpose[i].clone();
    if (lArmIdx >= 0 && isDescendantOf(i, lArmIdx)) m.premultiply(mLA);
    else if (rArmIdx >= 0 && isDescendantOf(i, rArmIdx)) m.premultiply(mRA);
    worldRelaxed[i] = m;
  }

  // Build per-skin matrices & joint-to-slot maps (each submesh has its own skin & KHR_mesh_quantization invBind!)
  const skinCache = g.skins.map(sk => {
    const invBindRaw = getAccessor(sk.inverseBindMatrices);
    const mats = sk.joints.map((jNodeIdx, ji) => {
      const invB = new T.Matrix4().fromArray(invBindRaw, ji * 16);
      return worldRelaxed[jNodeIdx].clone().multiply(invB);
    });
    const normMats = mats.map(m => new T.Matrix3().getNormalMatrix(m));
    const slots = sk.joints.map(jNodeIdx => mapJointNameToSlot(g.nodes[jNodeIdx].name));
    return { mats, normMats, slots };
  });

  // Detect textures (body + optional hair)
  function extractImageBytes(texIdx) {
    if (texIdx === undefined) return null;
    const imgIdx = g.textures[texIdx]?.source ?? g.textures[texIdx]?.extensions?.EXT_texture_webp?.source;
    if (imgIdx === undefined) return null;
    const bv = g.bufferViews[g.images[imgIdx].bufferView];
    return bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
  }
  const bodyTexIdx = g.materials[0]?.pbrMetallicRoughness?.baseColorTexture?.index;
  const hairTexIdx = g.materials.length > 1 ? g.materials[1]?.pbrMetallicRoughness?.baseColorTexture?.index : undefined;
  const bodyWebp = extractImageBytes(bodyTexIdx);
  const hairWebp = extractImageBytes(hairTexIdx);
  const hasHair = !!hairWebp;
  const jpgBytes = convertTexturesToJpg(bodyWebp, hairWebp);

  // Gather visible submeshes (skip hidden teeth & tear glands)
  const allPos = [];
  const allNor = [];
  const allUv = [];
  const allB0 = [], allB1 = [], allW0 = [];
  const allInds = [];

  for (let ni = 0; ni < nodeCount; ni++) {
    const node = g.nodes[ni];
    if (node.mesh === undefined) continue;
    const mesh = g.meshes[node.mesh];
    if (/teeth|gland/i.test(mesh.name || '')) continue;

    const skData = skinCache[node.skin ?? 0];
    const skinJointMats = skData.mats, skinN = skData.normMats, jointToSlot = skData.slots;
    for (const prim of mesh.primitives) {
      const matIdx = prim.material ?? 0;
      const posA = getAccessor(prim.attributes.POSITION);
      const norA = getAccessor(prim.attributes.NORMAL);
      const uvA = getAccessor(prim.attributes.TEXCOORD_0);
      const jntA = getAccessor(prim.attributes.JOINTS_0);
      const wgtA = getAccessor(prim.attributes.WEIGHTS_0);
      const idxA = getAccessor(prim.indices);

      const vc = posA.length / 3;
      const skinnedPos = new Float32Array(vc * 3);
      const skinnedNor = new Float32Array(vc * 3);
      const mappedUV = new Float32Array(vc * 2);
      const slotB0 = new Uint8Array(vc);
      const slotB1 = new Uint8Array(vc);
      const slotW0 = new Uint8Array(vc);

      const vTmp = new T.Vector3(), nTmp = new T.Vector3();
      const vAcc = new T.Vector3(), nAcc = new T.Vector3();
      const slotWeights = new Float32Array(10);

      for (let i = 0; i < vc; i++) {
        vAcc.set(0, 0, 0); nAcc.set(0, 0, 0);
        slotWeights.fill(0);
        const px = posA[i * 3], py = posA[i * 3 + 1], pz = posA[i * 3 + 2];
        const nx = norA[i * 3], ny = norA[i * 3 + 1], nz = norA[i * 3 + 2];
        for (let k = 0; k < 4; k++) {
          const w = wgtA[i * 4 + k];
          if (w <= 1e-5) continue;
          const ji = Math.round(jntA[i * 4 + k]);
          vTmp.set(px, py, pz).applyMatrix4(skinJointMats[ji]);
          vAcc.addScaledVector(vTmp, w);
          nTmp.set(nx, ny, nz).applyMatrix3(skinN[ji]);
          nAcc.addScaledVector(nTmp, w);
          slotWeights[jointToSlot[ji]] += w;
        }
        nAcc.normalize();
        skinnedPos[i * 3] = vAcc.x; skinnedPos[i * 3 + 1] = vAcc.y; skinnedPos[i * 3 + 2] = vAcc.z;
        skinnedNor[i * 3] = nAcc.x; skinnedNor[i * 3 + 1] = nAcc.y; skinnedNor[i * 3 + 2] = nAcc.z;

        // Flip V for Unity Texture2D.LoadImage (bottom-left UV origin), and pack into body/hair atlas if hair exists
        let u = uvA[i * 2];
        let v = 1.0 - uvA[i * 2 + 1];
        if (hasHair) {
          u = matIdx === 1 ? (512 / 768) + Math.max(0.004, Math.min(0.996, u)) * (256 / 768)
                           : Math.max(0.002, Math.min(0.998, u)) * (512 / 768);
        }
        mappedUV[i * 2] = u;
        mappedUV[i * 2 + 1] = v;

        // Pick top 2 Unity bone slots
        let b0 = 0, w0 = -1, b1 = 0, w1 = -1;
        for (let s = 0; s < 10; s++) {
          if (slotWeights[s] > w0) { b1 = b0; w1 = w0; b0 = s; w0 = slotWeights[s]; }
          else if (slotWeights[s] > w1) { b1 = s; w1 = slotWeights[s]; }
        }
        const tot = Math.max(1e-5, w0 + Math.max(0, w1));
        slotB0[i] = b0;
        slotB1[i] = w1 > 0.02 ? b1 : b0;
        slotW0[i] = Math.round(Math.min(1, w0 / tot) * 255);
      }

      // Simplify heavy body/wig meshes cleanly via MeshoptSimplifier while keeping eyes intact
      const rawIdx = new Uint32Array(idxA.length);
      for (let i = 0; i < idxA.length; i++) rawIdx[i] = idxA[i];
      let finalIdx = rawIdx;
      const triCount = rawIdx.length / 3;
      const targetTris = /wig/i.test(mesh.name) ? 1400 : /highres/i.test(mesh.name) ? 5800 : triCount;
      if (triCount > targetTris + 200) {
        const [simpIdx] = MeshoptSimplifier.simplify(rawIdx, skinnedPos, 3, targetTris * 3, 0.03, ['LockBorder']);
        finalIdx = simpIdx;
      }

      // Compact used vertices and convert glTF (RH, +X=left) -> Unity (LH, -X=left)
      // Negating X mirrors handedness, so swap (i1, i2) to preserve outward CW Unity faces.
      const remap = new Int32Array(vc).fill(-1);
      const baseOut = allPos.length / 3;
      let nextV = 0;
      const triRemapped = new Int32Array(finalIdx.length);
      for (let i = 0; i < finalIdx.length; i++) {
        const oi = finalIdx[i];
        let ni2 = remap[oi];
        if (ni2 < 0) {
          ni2 = nextV++;
          remap[oi] = ni2;
          allPos.push(-skinnedPos[oi * 3], skinnedPos[oi * 3 + 1], skinnedPos[oi * 3 + 2]);
          allNor.push(-skinnedNor[oi * 3], skinnedNor[oi * 3 + 1], skinnedNor[oi * 3 + 2]);
          allUv.push(mappedUV[oi * 2], mappedUV[oi * 2 + 1]);
          allB0.push(slotB0[oi]); allB1.push(slotB1[oi]); allW0.push(slotW0[oi]);
        }
        triRemapped[i] = baseOut + ni2;
      }
      for (let i = 0; i < triRemapped.length; i += 3) {
        allInds.push(triRemapped[i], triRemapped[i + 2], triRemapped[i + 1]);
      }
    }
  }

  // Normalize bottom Y -> 0 and scale cleanly to targetHeight
  let minY = 1e9, maxY = -1e9;
  for (let i = 1; i < allPos.length; i += 3) {
    if (allPos[i] < minY) minY = allPos[i];
    if (allPos[i] > maxY) maxY = allPos[i];
  }
  const sc = targetHeight / Math.max(0.1, maxY - minY);
  for (let i = 0; i < allPos.length; i += 3) {
    allPos[i] *= sc;
    allPos[i + 1] = (allPos[i + 1] - minY) * sc;
    allPos[i + 2] *= sc;
  }

  // Compute exact normalized positions for Unity's 10 RigJoints (negate X for glTF RH -> Unity LH)
  const jointNames = ['Spine', 'Head', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm'];
  const joints10 = jointNames.map(jn => {
    const idx = g.nodes.findIndex(n => n.name === jn);
    const p = idx >= 0 ? new T.Vector3().setFromMatrixPosition(worldRelaxed[idx]) : new T.Vector3(0, 1, 0);
    return [-p.x * sc, (p.y - minY) * sc, p.z * sc];
  });

  return {
    vCount: allPos.length / 3,
    iCount: allInds.length,
    pos: allPos, nor: allNor, uv: allUv,
    b0: allB0, b1: allB1, w0: allW0,
    inds: allInds, joints10, jpgBytes
  };
}

// 6 roles matching Students.cs:
// 0=PlayerAlly, 1=PlayerEnemy, 2=Student, 3=Monitor, 4=Assistant, 5=Teacher/Warden
const specs = [
  { file: 'Asian_M_2_Casual.glb', h: 1.76, label: 'PlayerAlly' },
  { file: 'Asian_F_2_Casual.glb', h: 1.66, label: 'PlayerEnemy' },
  { file: 'Asian_F_3_Casual.glb', h: 1.65, label: 'Student' },
  { file: 'Asian_M_1_Casual.glb', h: 1.77, label: 'Monitor' },
  { file: 'Asian_F_1_Busi.glb',   h: 1.67, label: 'Assistant' },
  { file: 'Asian_M_3_Busi.glb',   h: 1.78, label: 'Teacher' }
];

const results = specs.map(s => {
  const r = processGlb(path.join(glbDir, s.file), s.h);
  console.log(`${s.label.padEnd(12)} (${s.file.padEnd(20)}) verts=${String(r.vCount).padStart(5)} tris=${String(r.iCount / 3).padStart(5)} jpg=${Math.round(r.jpgBytes.length / 1024)}KB headY=${r.joints10[1][1].toFixed(2)}`);
  return r;
});

// Binary format ("HUM1", count=6):
// per character:
//   int32 vCount, int32 iCount, int32 jpgLen
//   10 * 3 * float32 joints10 (120 bytes)
//   vCount * 20 bytes: 3*int16 (pos*4000) + 3*int16 (nor*32767) + 2*uint16 (uv*65535) + 4*uint8 (b0,b1,w0,0)
//   iCount * uint16 indices
//   jpgBytes
const clamp16 = v => Math.max(-32767, Math.min(32767, Math.round(v)));
const clampU16 = v => Math.max(0, Math.min(65535, Math.round(v)));

const chunks = [];
const hdr = Buffer.alloc(8);
hdr.write('HUM1', 0, 4, 'ascii');
hdr.writeInt32LE(results.length, 4);
chunks.push(hdr);

for (const r of results) {
  const mh = Buffer.alloc(12 + 120);
  mh.writeInt32LE(r.vCount, 0);
  mh.writeInt32LE(r.iCount, 4);
  mh.writeInt32LE(r.jpgBytes.length, 8);
  for (let j = 0; j < 10; j++) {
    mh.writeFloatLE(r.joints10[j][0], 12 + j * 12);
    mh.writeFloatLE(r.joints10[j][1], 12 + j * 12 + 4);
    mh.writeFloatLE(r.joints10[j][2], 12 + j * 12 + 8);
  }
  chunks.push(mh);

  const vb = Buffer.alloc(r.vCount * 20);
  for (let i = 0; i < r.vCount; i++) {
    const o = i * 20;
    vb.writeInt16LE(clamp16(r.pos[i * 3] * 4000), o);
    vb.writeInt16LE(clamp16(r.pos[i * 3 + 1] * 4000), o + 2);
    vb.writeInt16LE(clamp16(r.pos[i * 3 + 2] * 4000), o + 4);
    vb.writeInt16LE(clamp16(r.nor[i * 3] * 32767), o + 6);
    vb.writeInt16LE(clamp16(r.nor[i * 3 + 1] * 32767), o + 8);
    vb.writeInt16LE(clamp16(r.nor[i * 3 + 2] * 32767), o + 10);
    vb.writeUInt16LE(clampU16(r.uv[i * 2] * 65535), o + 12);
    vb.writeUInt16LE(clampU16(r.uv[i * 2 + 1] * 65535), o + 14);
    vb[o + 16] = r.b0[i];
    vb[o + 17] = r.b1[i];
    vb[o + 18] = r.w0[i];
    vb[o + 19] = 0;
  }
  chunks.push(vb);

  const ib = Buffer.alloc(r.iCount * 2);
  for (let i = 0; i < r.iCount; i++) ib.writeUInt16LE(r.inds[i], i * 2);
  chunks.push(ib);
  chunks.push(r.jpgBytes);
}

const raw = Buffer.concat(chunks);
const gz = zlib.gzipSync(raw, { level: 9 });
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, gz);
console.log(`Wrote ${outFile} (raw=${raw.length.toLocaleString()} bytes, gz=${gz.length.toLocaleString()} bytes)`);
