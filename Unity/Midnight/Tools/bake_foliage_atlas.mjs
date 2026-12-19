// Offline high-resolution foliage texture atlas baker for《午夜之前》.
// Decodes the ACTUAL GitHub campus/v2 high-poly tree & shrub meshes (trees.glb, hedge.glb)
// and software-rasterizes 4 species (broad, maple, cedar, shrub) with 2x SSAA, Z-buffering,
// crown ambient occlusion, twig underlay, and alpha-bleed dilation into a 1024x1024 RGBA PNG.
//
// Atlas layout (2x2 grid of 512x512 cells, Unity UV origin bottom-left):
//   Top-left     (u: 0.0..0.5, v: 0.5..1.0): Broadleaf crown (Pin oak / Scholar tree)
//   Top-right    (u: 0.5..1.0, v: 0.5..1.0): Maple / Ash crown
//   Bottom-left  (u: 0.0..0.5, v: 0.0..0.5): Cedar / Pine conifer crown
//   Bottom-right (u: 0.5..1.0, v: 0.0..0.5): Shrub / Hedge foliage
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { pathToFileURL } from 'url';

const args = process.argv.slice(2);
const campusDir = args[0] || 'D:/BNU校园共建/BNU-midnight-git/campus/v2';
const outPng = args[1] || 'D:/BNU游戏/Assets/BNUCampus/Resources/BNUFoliageAtlas.png';
const meshoptPath = args[2] || 'D:/BNU校园共建/BNU-Unity-Share/node_modules/meshoptimizer/meshopt_decoder.mjs';

const TYPES = {
  5120: [1, 'getInt8'], 5121: [1, 'getUint8'],
  5122: [2, 'getInt16'], 5123: [2, 'getUint16'],
  5125: [4, 'getUint32'], 5126: [4, 'getFloat32']
};

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const b = Buffer.alloc(12 + data.length);
  b.writeUInt32BE(data.length, 0);
  b.write(type, 4, 4, 'ascii');
  data.copy(b, 8);
  b.writeUInt32BE(crc32(b.subarray(4, 8 + data.length)), 8 + data.length);
  return b;
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowOff = y * (1 + width * 4);
    raw[rowOff] = 0; // filter None
    Buffer.from(rgba.buffer, rgba.byteOffset + y * width * 4, width * 4).copy(raw, rowOff + 1);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, makeChunk('IHDR', ihdr), makeChunk('IDAT', idat), makeChunk('IEND', Buffer.alloc(0))]);
}

async function loadGlb(MeshoptDecoder, filePath) {
  const file = fs.readFileSync(filePath);
  const len = file.readUInt32LE(12);
  const d = JSON.parse(file.subarray(20, 20 + len).toString('utf8'));
  const bin = file.subarray(28 + len);
  const arrays = new Map();
  function getArray(id) {
    if (arrays.has(id)) return arrays.get(id);
    const a = d.accessors[id];
    const v = d.bufferViews[a.bufferView];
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
  return { d, getArray };
}

function collectMeshParts(glb, nodeName, minZClip, colorBoost) {
  const { d, getArray } = glb;
  const node = d.nodes.find(n => n.name === nodeName);
  if (!node || node.mesh === undefined) throw new Error('Missing node ' + nodeName);
  const mesh = d.meshes[node.mesh];
  const parts = [];
  let min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (const p of mesh.primitives) {
    if (p.attributes.POSITION === undefined || p.indices === undefined) continue;
    const pos = getArray(p.attributes.POSITION);
    const nor = p.attributes.NORMAL !== undefined ? getArray(p.attributes.NORMAL) : null;
    const idx = getArray(p.indices);
    const mat = d.materials?.[p.material];
    const bc = mat?.pbrMetallicRoughness?.baseColorFactor || [0.06, 0.14, 0.04, 1];
    // Convert linear baseColorFactor to sRGB albedo (with natural night-readable foliage calibration)
    const col = [
      Math.min(1, Math.pow(Math.max(0, bc[0]), 1 / 2.2) * colorBoost[0]),
      Math.min(1, Math.pow(Math.max(0, bc[1]), 1 / 2.2) * colorBoost[1]),
      Math.min(1, Math.pow(Math.max(0, bc[2]), 1 / 2.2) * colorBoost[2])
    ];
    for (let i = 0; i < pos.length; i += 3) {
      const z = pos[i + 2];
      if (minZClip !== null && z < minZClip) continue;
      if (pos[i] < min[0]) min[0] = pos[i];
      if (pos[i] > max[0]) max[0] = pos[i];
      if (pos[i + 1] < min[1]) min[1] = pos[i + 1];
      if (pos[i + 1] > max[1]) max[1] = pos[i + 1];
      if (z < min[2]) min[2] = z;
      if (z > max[2]) max[2] = z;
    }
    parts.push({ pos, nor, idx, col });
  }
  return { parts, min, max };
}

function rasterizeCell(leafData, woodData, cellSize, viewYawRad) {
  const SS = 2; // 2x supersampling
  const S = cellSize * SS;
  const rgbaSS = new Float32Array(S * S * 4);
  const zbuf = new Float32Array(S * S);
  zbuf.fill(-1e9);

  // Use leaf bounds to frame the crown cleanly with a 5% margin
  const minX = leafData.min[0], maxX = leafData.max[0];
  const minY = leafData.min[1], maxY = leafData.max[1];
  const minZ = leafData.min[2], maxZ = leafData.max[2];
  const cx = 0.5 * (minX + maxX), cy = 0.5 * (minY + maxY), cz = 0.5 * (minZ + maxZ);
  const spanX = Math.max(maxX - minX, maxY - minY);
  const spanZ = maxZ - minZ;
  const padX = spanX * 1.07, padZ = spanZ * 1.07;
  const rx = 0.5 * spanX + 0.001, rz = 0.5 * spanZ + 0.001;

  const cosA = Math.cos(viewYawRad), sinA = Math.sin(viewYawRad);
  const invPadX = S / padX, invPadZ = S / padZ;

  function drawSet(parts, isWood, minZClip) {
    for (const part of parts) {
      const { pos, nor, idx, col } = part;
      const triCount = idx.length / 3;
      for (let t = 0; t < triCount; t++) {
        const i0 = idx[t * 3] * 3, i1 = idx[t * 3 + 1] * 3, i2 = idx[t * 3 + 2] * 3;
        const z0 = pos[i0 + 2], z1 = pos[i1 + 2], z2 = pos[i2 + 2];
        if (minZClip !== null && z0 < minZClip && z1 < minZClip && z2 < minZClip) continue;

        const x0r = pos[i0] - cx, y0r = pos[i0 + 1] - cy;
        const x1r = pos[i1] - cx, y1r = pos[i1 + 1] - cy;
        const x2r = pos[i2] - cx, y2r = pos[i2 + 1] - cy;

        // Rotate around vertical Z axis
        const u0 = x0r * cosA - y0r * sinA, d0 = x0r * sinA + y0r * cosA;
        const u1 = x1r * cosA - y1r * sinA, d1 = x1r * sinA + y1r * cosA;
        const u2 = x2r * cosA - y2r * sinA, d2 = x2r * sinA + y2r * cosA;

        // Project to 2D pixel space (image Y=0 is top = maxZ)
        const sx0 = (u0 + padX * 0.5) * invPadX, sy0 = (padZ * 0.5 - (z0 - cz)) * invPadZ;
        const sx1 = (u1 + padX * 0.5) * invPadX, sy1 = (padZ * 0.5 - (z1 - cz)) * invPadZ;
        const sx2 = (u2 + padX * 0.5) * invPadX, sy2 = (padZ * 0.5 - (z2 - cz)) * invPadZ;

        const bminX = Math.max(0, Math.floor(Math.min(sx0, sx1, sx2)));
        const bmaxX = Math.min(S - 1, Math.ceil(Math.max(sx0, sx1, sx2)));
        const bminY = Math.max(0, Math.floor(Math.min(sy0, sy1, sy2)));
        const bmaxY = Math.min(S - 1, Math.ceil(Math.max(sy0, sy1, sy2)));
        if (bminX > bmaxX || bminY > bmaxY) continue;

        const area = (sx1 - sx0) * (sy2 - sy0) - (sx2 - sx0) * (sy1 - sy0);
        if (Math.abs(area) < 1e-5) continue;
        const invArea = 1 / area;

        // Per-triangle subtle realistic shading: vertical crown gradient + radial AO + soft normal variation
        const mz = (z0 + z1 + z2) / 3;
        const mu = (u0 + u1 + u2) / 3;
        const md = (d0 + d1 + d2) / 3;
        const heightT = Math.max(0, Math.min(1, (mz - minZ) / (spanZ + 0.001)));
        const radial = Math.min(1.2, Math.hypot(mu / rx, md / rx, (mz - cz) / rz));
        // Outer leaves are brighter; inner core has realistic ambient occlusion
        const ao = isWood ? 0.58 : (0.54 + 0.46 * Math.min(1, radial * 0.85)) * (0.76 + 0.30 * heightT);
        // Subtle front-facing depth cue + per-leaf variation
        let nShade = 1.0;
        if (nor) {
          const nz = (nor[i0 + 2] + nor[i1 + 2] + nor[i2 + 2]) / 3;
          const nx = (nor[i0] + nor[i1] + nor[i2]) / 3;
          const ny = (nor[i0 + 1] + nor[i1 + 1] + nor[i2 + 1]) / 3;
          const nd = Math.abs(nx * sinA + ny * cosA);
          nShade = 0.82 + 0.18 * (nz * 0.5 + 0.5) + 0.10 * nd;
        }
        const leafHash = (((t * 2654435761) >>> 24) / 255 - 0.5) * 0.12;
        const shade = ao * nShade * (1 + leafHash);
        const cr = Math.min(1, col[0] * shade);
        const cg = Math.min(1, col[1] * shade);
        const cb = Math.min(1, col[2] * shade);

        for (let py = bminY; py <= bmaxY; py++) {
          const fy = py + 0.5;
          for (let px = bminX; px <= bmaxX; px++) {
            const fx = px + 0.5;
            const w0 = ((sx1 - fx) * (sy2 - fy) - (sx2 - fx) * (sy1 - fy)) * invArea;
            const w1 = ((sx2 - fx) * (sy0 - fy) - (sx0 - fx) * (sy2 - fy)) * invArea;
            const w2 = 1 - w0 - w1;
            if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
            const depth = w0 * d0 + w1 * d1 + w2 * d2;
            const idxPx = py * S + px;
            if (depth > zbuf[idxPx]) {
              zbuf[idxPx] = depth;
              const o = idxPx * 4;
              rgbaSS[o] = cr;
              rgbaSS[o + 1] = cg;
              rgbaSS[o + 2] = cb;
              rgbaSS[o + 3] = 1.0;
            }
          }
        }
      }
    }
  }

  if (woodData) drawSet(woodData.parts, true, minZ - 0.25);
  drawSet(leafData.parts, false, null);

  // Downsample 2x2 with premultiplied alpha coverage
  const out = new Uint8Array(cellSize * cellSize * 4);
  for (let y = 0; y < cellSize; y++) {
    for (let x = 0; x < cellSize; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const o = ((y * 2 + dy) * S + (x * 2 + dx)) * 4;
          const pa = rgbaSS[o + 3];
          if (pa > 0) {
            r += rgbaSS[o]; g += rgbaSS[o + 1]; b += rgbaSS[o + 2]; a += pa;
          }
        }
      }
      const dst = (y * cellSize + x) * 4;
      if (a > 0) {
        out[dst] = Math.round(Math.min(1, r / a) * 255);
        out[dst + 1] = Math.round(Math.min(1, g / a) * 255);
        out[dst + 2] = Math.round(Math.min(1, b / a) * 255);
        out[dst + 3] = Math.round((a / 4) * 255);
      }
    }
  }

  // RGB alpha-bleed dilation (8 passes) so mipmaps & bilinear filtering never bleed black halos
  const tmp = new Uint8Array(out.length);
  const solid = new Uint8Array(cellSize * cellSize);
  for (let i = 0; i < solid.length; i++) solid[i] = out[i * 4 + 3] > 20 ? 1 : 0;
  for (let pass = 0; pass < 10; pass++) {
    tmp.set(out);
    const nextSolid = new Uint8Array(solid);
    for (let y = 0; y < cellSize; y++) {
      for (let x = 0; x < cellSize; x++) {
        const idx = y * cellSize + x;
        if (solid[idx]) continue;
        let sr = 0, sg = 0, sb = 0, cnt = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= cellSize) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= cellSize) continue;
            const ni = ny * cellSize + nx;
            if (solid[ni]) {
              sr += out[ni * 4]; sg += out[ni * 4 + 1]; sb += out[ni * 4 + 2]; cnt++;
            }
          }
        }
        if (cnt > 0) {
          tmp[idx * 4] = Math.round(sr / cnt);
          tmp[idx * 4 + 1] = Math.round(sg / cnt);
          tmp[idx * 4 + 2] = Math.round(sb / cnt);
          nextSolid[idx] = 1;
        }
      }
    }
    out.set(tmp);
    solid.set(nextSolid);
  }

  return { out, spanX, spanZ, minZ, maxZ };
}

(async () => {
  const { MeshoptDecoder } = await import(pathToFileURL(meshoptPath).href);
  await MeshoptDecoder.ready;

  const treesGlb = await loadGlb(MeshoptDecoder, path.join(campusDir, 'trees.glb'));
  const hedgeGlb = await loadGlb(MeshoptDecoder, path.join(campusDir, 'hedge.glb'));

  const CELL = 512;
  const ATLAS = CELL * 2;
  const atlas = new Uint8Array(ATLAS * ATLAS * 4);

  // Subtle realistic color calibration so leaves read naturally under night sky & moonlight
  const jobs = [
    { name: 'broad', glb: treesGlb, leaves: 'BNU | Leaves | broad', wood: 'BNU | Wood | broad', boost: [1.05, 1.08, 1.05], ox: 0, oy: 0, yaw: 0.35 },
    { name: 'maple', glb: treesGlb, leaves: 'BNU | Leaves | maple', wood: 'BNU | Wood | maple', boost: [1.12, 1.06, 1.00], ox: CELL, oy: 0, yaw: 0.65 },
    { name: 'cedar', glb: treesGlb, leaves: 'BNU | Leaves | cedar', wood: 'BNU | Wood | cedar', boost: [1.08, 1.15, 1.12], ox: 0, oy: CELL, yaw: 0.20 },
    { name: 'shrub', glb: hedgeGlb, leaves: 'BNU | Leaves | shrub', wood: 'BNU | Wood | shrub', boost: [1.05, 1.10, 1.05], ox: CELL, oy: CELL, yaw: 0.45 }
  ];

  for (const job of jobs) {
    const t0 = Date.now();
    const leafData = collectMeshParts(job.glb, job.leaves, null, job.boost);
    const woodData = collectMeshParts(job.glb, job.wood, leafData.min[2] - 0.25, [0.95, 0.90, 0.85]);
    const res = rasterizeCell(leafData, woodData, CELL, job.yaw);
    for (let y = 0; y < CELL; y++) {
      const srcOff = y * CELL * 4;
      const dstOff = ((job.oy + y) * ATLAS + job.ox) * 4;
      atlas.set(res.out.subarray(srcOff, srcOff + CELL * 4), dstOff);
    }
    console.log(`${job.name.padEnd(6)} baked in ${Date.now() - t0}ms | spanX=${res.spanX.toFixed(2)}m spanZ=${res.spanZ.toFixed(2)}m z=${res.minZ.toFixed(2)}..${res.maxZ.toFixed(2)}m`);
  }

  fs.mkdirSync(path.dirname(outPng), { recursive: true });
  const png = encodePNG(ATLAS, ATLAS, atlas);
  fs.writeFileSync(outPng, png);
  console.log(`Wrote ${outPng} (${png.length.toLocaleString()} bytes)`);
})().catch(e => { console.error(e); process.exit(1); });
