// High-detail converter for Xiang-Sanshan campus v2 (gdl1605/BNU).
// Encodes PBR surface map / glass / smoothness metadata in vertex color alpha (0..255):
//   0..55   : architectural matte/semi-gloss (smoothness = a / 55)
//   80      : glossy / metallic architectural trim
//   96      : transmissive window glass (Fresnel sky reflection + specular)
//   112     : dormitory windows (brighter warm evening occupancy lighting)
//   140     : stone.jpg world-space paving
//   175     : turf.jpg world-space lawn
//   208     : gravel.jpg world-space road/gravel
//   240     : botanical foliage (soft wrap lighting)
//   252     : real campus streetlamp diffusers & shades (emissive night glow)
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const args = process.argv.slice(2);
const campusDir = args[0] || 'D:/BNU校园共建/BNU-midnight-git/campus/v2';
const outFile = args[1] || 'D:/BNU游戏/Assets/StreamingAssets/BNUCampus/campus.bnu';
const meshoptPath = args[2] || 'D:/BNU校园共建/BNU-Unity-Share/node_modules/meshoptimizer/meshopt_decoder.mjs';
const overrideDir = args[3] || '';

(async () => {
const { MeshoptDecoder } = await import(pathToFileURL(meshoptPath).href);
await MeshoptDecoder.ready;

fs.mkdirSync(path.dirname(outFile), { recursive: true });
const out = fs.openSync(outFile, 'w');
function writeInt(n) { const b = Buffer.alloc(4); b.writeInt32LE(n, 0); fs.writeSync(out, b); }

const LAYERS = [
  'square', 'hall', 'district', 'gate', 'library', 'ground', 'street', 'roads',
  'homes', 'north', 'south', 'science', 'academy', 'bell', 'details', 'stadium',
  'peony', 'plants', 'life', 'canopy', 'trees', 'court', 'garden'
];

// Full GitHub campus/v2 bounds (Unity X east, Z north) covering South Yard through North Campus & Garden
const MIN_X = -760, MAX_X = 225, MIN_Z = -275, MAX_Z = 845;

const TYPES = {
  5120: [1, 'getInt8'], 5121: [1, 'getUint8'],
  5122: [2, 'getInt16'], 5123: [2, 'getUint16'],
  5125: [4, 'getUint32'], 5126: [4, 'getFloat32']
};

function materialTag(m, layerName, nodeName) {
  if (!m) return 10;
  const ext = m.extras || {};
  const imgs = ext.images || [];
  const img = imgs.length > 0 ? imgs[0] : '';
  if (img === 'stone.jpg') return 140;
  if (img === 'turf.jpg') return 175;
  if (img === 'gravel.jpg') return 208;
  if (img === 'Botany \u2022 Venation') return 240;
  const pbr = m.pbrMetallicRoughness || {};
  const rough = pbr.roughnessFactor !== undefined ? pbr.roughnessFactor : 0.75;
  const metal = pbr.metallicFactor !== undefined ? pbr.metallicFactor : 0.0;
  const mn = m.name || '';
  if (/透光板|磨砂镜|灯罩/i.test(mn)) return 252;
  const isDorm = layerName === 'homes' || layerName === 'south' || /学\d|宿舍|公寓|兰蕙|新松|励耘|留学生|专家/i.test(nodeName || '');
  if (/窗后阴影/i.test(mn)) return isDorm ? 112 : 96;
  if ((ext.transmission || 0) > 0.05 || /玻璃|窗玻|馆玻|glaz|glass/i.test(mn)) return isDorm ? 112 : 96;
  if (metal >= 0.4 || rough <= 0.22 || /铜|bronze|古金|金箔|金属.*铎/i.test(mn)) return 80;
  return Math.max(0, Math.min(55, Math.round((1 - rough) * 55)));
}

function rotateVec(q, a, b, c) {
  const x = q[0], y = q[1], z = q[2], w = q[3];
  const i = 2 * (y * c - z * b);
  const j = 2 * (z * a - x * c);
  const k = 2 * (x * b - y * a);
  return [a + w * i + y * k - z * j, b + w * j + z * i - x * k, c + w * k + x * j - y * i];
}

function mulQuat(a, b) {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
  ];
}

let totalMeshes = 0, totalVerts = 0, totalTris = 0;

for (const name of LAYERS) {
  const ovPath = overrideDir ? path.join(overrideDir, name + '.glb') : '';
  const glbPath = (ovPath && fs.existsSync(ovPath)) ? ovPath : path.join(campusDir, name + '.glb');
  if (!fs.existsSync(glbPath)) { console.log('SKIP missing:', name); continue; }
  const file = fs.readFileSync(glbPath);
  const len = file.readUInt32LE(12);
  const d = JSON.parse(file.slice(20, 20 + len).toString('utf8'));
  const bin = file.slice(28 + len);
  const arrays = new Map();

  function getArray(id) {
    if (arrays.has(id)) return arrays.get(id);
    const a = d.accessors[id];
    const v = d.bufferViews[a.bufferView];
    const ext = v.extensions || {};
    const c = ext.EXT_meshopt_compression;
    if (!v.bytes) {
      if (c) {
        v.bytes = new Uint8Array(c.count * c.byteStride);
        MeshoptDecoder.decodeGltfBuffer(
          v.bytes, c.count, c.byteStride,
          bin.slice(c.byteOffset, c.byteOffset + c.byteLength),
          c.mode, c.filter
        );
      } else {
        v.bytes = bin.slice(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
      }
    }
    const view = new DataView(v.bytes.buffer, v.bytes.byteOffset, v.bytes.byteLength);
    const ti = TYPES[a.componentType];
    const size = ti[0], read = ti[1];
    const k = a.type === 'SCALAR' ? 1 : Number(a.type.slice(-1));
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

  let layerMeshes = 0, layerTris = 0;

  function emitNode(meshDef, rot, scl, trn, nodeName) {
    const sx = scl[0], sy = scl[1], sz = scl[2];
    const tx = trn[0], ty = trn[1], tz = trn[2];
    let min = [1e6, 1e6, 1e6], max = [-1e6, -1e6, -1e6];
    const parts = [];
    for (const p of meshDef.primitives) {
      if (p.attributes.POSITION === undefined || p.attributes.NORMAL === undefined || p.indices === undefined) continue;
      const pos = getArray(p.attributes.POSITION);
      const nor = getArray(p.attributes.NORMAL);
      const idx = getArray(p.indices);
      const m = d.materials ? d.materials[p.material] : null;
      const pbr = (m && m.pbrMetallicRoughness) ? m.pbrMetallicRoughness : {};
      const baseCol = pbr.baseColorFactor || [0.7, 0.7, 0.7];
      const tag = materialTag(m, name, nodeName);
      const rgb = [0, 1, 2].map(ci => Math.round(255 * Math.pow(Math.min(1, Math.max(0, baseCol[ci])), 1 / 2.2)));
      const rgba = ((rgb[0]) | (rgb[1] << 8) | (rgb[2] << 16) | (tag << 24)) >>> 0;

      const ids = new Map();
      const verts = Buffer.allocUnsafe(Math.min(idx.length, pos.length / 3) * 28);
      const inds = Buffer.allocUnsafe(idx.length * 4);
      for (let i = 0; i < idx.length; i++) {
        const id = idx[i];
        let o = ids.get(id);
        if (o === undefined) {
          o = ids.size;
          ids.set(id, o);
          const a = id * 3;
          const rp = rotateVec(rot, pos[a] * sx, pos[a + 1] * sy, pos[a + 2] * sz);
          const rn = rotateVec(rot, nor[a] / (sx || 1), nor[a + 1] / (sy || 1), nor[a + 2] / (sz || 1));
          const l = Math.hypot(rn[0], rn[1], rn[2]) || 1;
          const V = [rp[0] + tx, rp[1] + ty, -rp[2] - tz, rn[0] / l, rn[1] / l, -rn[2] / l];
          for (let j = 0; j < 6; j++) {
            const val = Number.isFinite(V[j]) ? V[j] : 0;
            verts.writeFloatLE(val, o * 28 + j * 4);
            if (j < 3) {
              if (val < min[j]) min[j] = val;
              if (val > max[j]) max[j] = val;
            }
          }
          verts.writeUInt32LE(rgba, o * 28 + 24);
        }
        inds.writeUInt32LE(o, (i + (i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : -1)) * 4);
      }
      parts.push([verts.slice(0, ids.size * 28), inds]);
    }
    if (parts.length === 0) return;
    if (max[0] < MIN_X || min[0] > MAX_X || min[2] > MAX_Z || max[2] < MIN_Z) return;
    const count = parts.reduce((acc, pr) => acc + pr[0].length / 28, 0);
    const indices = parts.reduce((acc, pr) => acc + pr[1].length / 4, 0);
    if (!count || !indices) return;
    writeInt(count);
    writeInt(indices);
    totalMeshes++; layerMeshes++;
    totalVerts += count;
    totalTris += indices / 3; layerTris += indices / 3;
    for (const pr of parts) fs.writeSync(out, pr[0]);
    let offset = 0;
    for (const pr of parts) {
      const ind = pr[1];
      for (let i = 0; i < ind.length; i += 4) ind.writeUInt32LE(offset + ind.readUInt32LE(i), i);
      fs.writeSync(out, ind);
      offset += pr[0].length / 28;
    }
  }

  for (const n of (d.nodes || [])) {
    if (n.mesh === undefined) continue;
    const meshDef = d.meshes[n.mesh];
    const ext = n.extensions || {};
    const inst = ext.EXT_mesh_gpu_instancing;
    const nRot = n.rotation || [0, 0, 0, 1];
    const nScl = n.scale || [1, 1, 1];
    const nTrn = n.translation || [0, 0, 0];

    if (!inst) {
      emitNode(meshDef, nRot, nScl, nTrn, n.name || '');
    } else if (name === 'details' || name === 'life') {
      // Include lightweight instanced campus props (streetlamps, benches, signs) inside playable bounds
      let protoTris = 0;
      for (const p of meshDef.primitives) if (p.indices !== undefined) protoTris += d.accessors[p.indices].count / 3;
      if (name === 'life' && protoTris > 1200) continue;
      const attrs = inst.attributes || {};
      const trns = attrs.TRANSLATION !== undefined ? getArray(attrs.TRANSLATION) : null;
      const rots = attrs.ROTATION !== undefined ? getArray(attrs.ROTATION) : null;
      const scls = attrs.SCALE !== undefined ? getArray(attrs.SCALE) : null;
      if (!trns) continue;
      const count = trns.length / 3;
      // Batch instances of this prop into a single combined mesh to avoid thousands of draw calls!
      const batchParts = [];
      let bVerts = 0, bInds = 0;
      for (let ii = 0; ii < count; ii++) {
        const itx = trns[ii * 3], ity = trns[ii * 3 + 1], itz = trns[ii * 3 + 2];
        const wx = itx * nScl[0] + nTrn[0];
        const wz = -(itz * nScl[2] + nTrn[2]);
        if (wx < MIN_X + 20 || wx > MAX_X - 15 || wz < MIN_Z + 10 || wz > MAX_Z - 10) continue;
        const iRot = rots ? [rots[ii * 4], rots[ii * 4 + 1], rots[ii * 4 + 2], rots[ii * 4 + 3]] : [0, 0, 0, 1];
        const iScl = scls ? [scls[ii * 3] * nScl[0], scls[ii * 3 + 1] * nScl[1], scls[ii * 3 + 2] * nScl[2]] : nScl;
        const fRot = mulQuat(nRot, iRot);
        const fTrn = [wx, ity * nScl[1] + nTrn[1], itz * nScl[2] + nTrn[2]];

        for (const p of meshDef.primitives) {
          if (p.attributes.POSITION === undefined || p.attributes.NORMAL === undefined || p.indices === undefined) continue;
          const pos = getArray(p.attributes.POSITION);
          const nor = getArray(p.attributes.NORMAL);
          const idx = getArray(p.indices);
          const m = d.materials ? d.materials[p.material] : null;
          const pbr = (m && m.pbrMetallicRoughness) ? m.pbrMetallicRoughness : {};
          const baseCol = pbr.baseColorFactor || [0.7, 0.7, 0.7];
          const tag = materialTag(m, name, n.name || '');
          const rgb = [0, 1, 2].map(ci => Math.round(255 * Math.pow(Math.min(1, Math.max(0, baseCol[ci])), 1 / 2.2)));
          const rgba = ((rgb[0]) | (rgb[1] << 8) | (rgb[2] << 16) | (tag << 24)) >>> 0;

          const ids = new Map();
          const verts = Buffer.allocUnsafe(Math.min(idx.length, pos.length / 3) * 28);
          const inds = Buffer.allocUnsafe(idx.length * 4);
          for (let i = 0; i < idx.length; i++) {
            const id = idx[i];
            let o = ids.get(id);
            if (o === undefined) {
              o = ids.size;
              ids.set(id, o);
              const a = id * 3;
              const rp = rotateVec(fRot, pos[a] * iScl[0], pos[a + 1] * iScl[1], pos[a + 2] * iScl[2]);
              const rn = rotateVec(fRot, nor[a] / (iScl[0] || 1), nor[a + 1] / (iScl[1] || 1), nor[a + 2] / (iScl[2] || 1));
              const l = Math.hypot(rn[0], rn[1], rn[2]) || 1;
              const V = [rp[0] + fTrn[0], rp[1] + fTrn[1], -rp[2] - fTrn[2], rn[0] / l, rn[1] / l, -rn[2] / l];
              for (let j = 0; j < 6; j++) verts.writeFloatLE(Number.isFinite(V[j]) ? V[j] : 0, o * 28 + j * 4);
              verts.writeUInt32LE(rgba, o * 28 + 24);
            }
            inds.writeUInt32LE(o, (i + (i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : -1)) * 4);
          }
          const vSlice = verts.slice(0, ids.size * 28);
          batchParts.push([vSlice, inds]);
          bVerts += ids.size;
          bInds += idx.length;
        }
        // Flush batch if getting large so indices stay compact
        if (bVerts > 50000) {
          writeInt(bVerts); writeInt(bInds);
          totalMeshes++; layerMeshes++; totalVerts += bVerts; totalTris += bInds / 3; layerTris += bInds / 3;
          for (const pr of batchParts) fs.writeSync(out, pr[0]);
          let off = 0;
          for (const pr of batchParts) {
            const ind = pr[1];
            for (let i = 0; i < ind.length; i += 4) ind.writeUInt32LE(off + ind.readUInt32LE(i), i);
            fs.writeSync(out, ind);
            off += pr[0].length / 28;
          }
          batchParts.length = 0; bVerts = 0; bInds = 0;
        }
      }
      if (bVerts > 0 && bInds > 0) {
        writeInt(bVerts); writeInt(bInds);
        totalMeshes++; layerMeshes++; totalVerts += bVerts; totalTris += bInds / 3; layerTris += bInds / 3;
        for (const pr of batchParts) fs.writeSync(out, pr[0]);
        let off = 0;
        for (const pr of batchParts) {
          const ind = pr[1];
          for (let i = 0; i < ind.length; i += 4) ind.writeUInt32LE(off + ind.readUInt32LE(i), i);
          fs.writeSync(out, ind);
          off += pr[0].length / 28;
        }
      }
    }
  }
  console.log(name.padEnd(10), 'meshes=' + String(layerMeshes).padStart(4), 'tris=' + String(Math.round(layerTris)).padStart(8));
}

writeInt(0);
fs.closeSync(out);
console.log('TOTAL:', 'meshes=' + totalMeshes, 'verts=' + totalVerts, 'tris=' + Math.round(totalTris));
})().catch(e => { console.error(e); process.exit(1); });
