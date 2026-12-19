// Extracts real-world BNU campus tree & hedge instance transforms from GitHub campus/v2 GLBs
// into a compact binary file (Assets/BNUCampus/Resources/BNUFoliage.bytes) for GPU Instancing in Unity.
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const args = process.argv.slice(2);
const campusDir = args[0] || 'D:/BNU校园共建/BNU-midnight-git/campus/v2';
const outFile = args[1] || 'D:/BNU游戏/Assets/BNUCampus/Resources/BNUFoliage.bytes';
const meshoptPath = args[2] || 'D:/BNU校园共建/BNU-Unity-Share/node_modules/meshoptimizer/meshopt_decoder.mjs';

const MIN_X = -755, MAX_X = 220, MIN_Z = -270, MAX_Z = 840;
const TYPES = {
  5120: [1, 'getInt8'], 5121: [1, 'getUint8'],
  5122: [2, 'getInt16'], 5123: [2, 'getUint16'],
  5125: [4, 'getUint32'], 5126: [4, 'getFloat32']
};

(async () => {
  const { MeshoptDecoder } = await import(pathToFileURL(meshoptPath).href);
  await MeshoptDecoder.ready;

  const entries = [];
  const counts = [0, 0, 0, 0, 0, 0];

  for (const fileName of ['canopy.glb', 'trees.glb', 'hedge.glb']) {
    const full = path.join(campusDir, fileName);
    if (!fs.existsSync(full)) continue;
    const file = fs.readFileSync(full);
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

    for (const n of (d.nodes || [])) {
      if (n.mesh === undefined) continue;
      const ext = n.extensions || {};
      const inst = ext.EXT_mesh_gpu_instancing;
      if (!inst) continue;
      const nm = (n.name || '').toLowerCase();
      // Only take the Wood node per tree/shrub so we don't duplicate Wood + Leaves at the same spot!
      if (nm.indexOf('wood') < 0) continue;

      let kind = 0;
      if (nm.indexOf('flower') >= 0 || nm.indexOf('salvia') >= 0 || nm.indexOf('cosmos') >= 0) continue;
      if (nm.indexOf('maple') >= 0) kind = 1;
      else if (nm.indexOf('pine') >= 0 || nm.indexOf('cypress') >= 0) kind = 2;
      else if (nm.indexOf('cedar') >= 0) kind = 3;
      else if (nm.indexOf('shrub') >= 0) kind = 4;
      else if (nm.indexOf('hedge') >= 0) kind = 5;
      else kind = 0;

      // Measure prototype height from mesh POSITION accessor min/max
      let protoH = 8.0, protoR = 3.0;
      const meshDef = d.meshes[n.mesh];
      let minY = 1e6, maxY = -1e6, maxR = 0;
      for (const p of meshDef.primitives) {
        const pa = d.accessors[p.attributes.POSITION];
        if (pa && pa.min && pa.max) {
          if (pa.min[1] < minY) minY = pa.min[1];
          if (pa.max[1] > maxY) maxY = pa.max[1];
          const rx = Math.max(Math.abs(pa.min[0]), Math.abs(pa.max[0]));
          const rz = Math.max(Math.abs(pa.min[2]), Math.abs(pa.max[2]));
          if (Math.max(rx, rz) > maxR) maxR = Math.max(rx, rz);
        }
      }
      if (maxY > minY) { protoH = maxY - minY; protoR = maxR; }
      console.log(`${fileName} :: ${n.name} -> kind=${kind} protoH=${protoH.toFixed(2)}m protoR=${protoR.toFixed(2)}m`);

      const attrs = inst.attributes || {};
      const trns = attrs.TRANSLATION !== undefined ? getArray(attrs.TRANSLATION) : null;
      const rots = attrs.ROTATION !== undefined ? getArray(attrs.ROTATION) : null;
      const scls = attrs.SCALE !== undefined ? getArray(attrs.SCALE) : null;
      if (!trns) continue;

      const nScl = n.scale || [1, 1, 1];
      const nTrn = n.translation || [0, 0, 0];
      const cnt = trns.length / 3;
      for (let i = 0; i < cnt; i++) {
        const wx = trns[i * 3] * nScl[0] + nTrn[0];
        const wy = trns[i * 3 + 1] * nScl[1] + nTrn[1];
        const wz = -(trns[i * 3 + 2] * nScl[2] + nTrn[2]);
        if (wx < MIN_X || wx > MAX_X || wz < MIN_Z || wz > MAX_Z) continue;
        let yawDeg = 0;
        if (rots) {
          const qx = rots[i * 4], qy = rots[i * 4 + 1], qz = rots[i * 4 + 2], qw = rots[i * 4 + 3];
          yawDeg = Math.atan2(2 * (qw * qy + qx * qz), 1 - 2 * (qy * qy + qz * qz)) * 180 / Math.PI;
        }
        let sc = 1.0;
        if (scls) sc = (Math.abs(scls[i * 3]) + Math.abs(scls[i * 3 + 1]) + Math.abs(scls[i * 3 + 2])) / 3.0;
        sc *= (Math.abs(nScl[0]) + Math.abs(nScl[1]) + Math.abs(nScl[2])) / 3.0;
        // Normalize height by prototype height so our unit-10m tree / unit-1.4m hedge meshes match real scale!
        const refH = kind >= 4 ? 1.4 : 9.5;
        const normScale = Math.max(0.35, Math.min(2.6, sc * (protoH / refH)));
        entries.push({ kind, x: wx, y: Math.max(-0.2, wy), z: wz, yaw: yawDeg, scale: normScale });
        counts[kind]++;
      }
    }
  }

  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const buf = Buffer.alloc(8 + entries.length * 24);
  buf.writeInt32LE(0x46554E42, 0); // "BNUF"
  buf.writeInt32LE(entries.length, 4);
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i], o = 8 + i * 24;
    buf.writeUInt8(e.kind, o);
    buf.writeUInt8(0, o + 1); buf.writeUInt8(0, o + 2); buf.writeUInt8(0, o + 3);
    buf.writeFloatLE(e.x, o + 4);
    buf.writeFloatLE(e.y, o + 8);
    buf.writeFloatLE(e.z, o + 12);
    buf.writeFloatLE(e.yaw, o + 16);
    buf.writeFloatLE(e.scale, o + 20);
  }
  fs.writeFileSync(outFile, buf);
  console.log('Wrote BNUFoliage.bytes:', buf.length, 'bytes, total instances:', entries.length, 'byKind:', counts);
})().catch(e => { console.error(e); process.exit(1); });
