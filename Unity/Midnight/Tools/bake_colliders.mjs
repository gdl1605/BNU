// Generates exact 1m-resolution building wall colliders from GitHub campus/v2 GLBs
// into Assets/BNUCampus/CampusWalls.cs (shared by Unity client and MidnightServer).
// Also regenerates CampusTrunks.cs for the full playable campus bounds.
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const campusDir = process.argv[2] || 'D:/BNU校园共建/BNU-midnight-git/campus/v2';
const outWallsCs = process.argv[3] || 'D:/BNU游戏/Assets/BNUCampus/CampusWalls.cs';
const foliageBytes = process.argv[4] || 'D:/BNU游戏/Assets/BNUCampus/Resources/BNUFoliage.bytes';
const outTrunksCs = process.argv[5] || 'D:/BNU游戏/Assets/BNUCampus/CampusTrunks.cs';
const meshoptPath = process.argv[6] || 'D:/BNU校园共建/BNU-midnight-git/node_modules/meshoptimizer/meshopt_decoder.mjs';

const { MeshoptDecoder } = await import(pathToFileURL(meshoptPath).href);
await MeshoptDecoder.ready;

// Playable campus grid: X in [-740, 178) (918m), Z in [-56, 822) (878m), 1m per cell
const MIN_X = -740, MIN_Z = -56;
const GW = 918, GH = 878;
const grid = new Uint8Array(GW * GH); // 1 = wall triangle touched

const TYPES = {
  5120: [1, 'getInt8'], 5121: [1, 'getUint8'],
  5122: [2, 'getInt16'], 5123: [2, 'getUint16'],
  5125: [4, 'getUint32'], 5126: [4, 'getFloat32']
};

function rotateVec(q, a, b, c) {
  const x = q[0], y = q[1], z = q[2], w = q[3];
  const i = 2 * (y * c - z * b);
  const j = 2 * (z * a - x * c);
  const k = 2 * (x * b - y * a);
  return [a + w * i + y * k - z * j, b + w * j + z * i - x * k, c + w * k + x * j - y * i];
}

function markCell(wx, wz) {
  const gx = Math.floor(wx - MIN_X);
  const gz = Math.floor(wz - MIN_Z);
  if (gx >= 0 && gx < GW && gz >= 0 && gz < GH) grid[gz * GW + gx] = 1;
}

// Rasterize horizontal segment (ax, az) -> (bx, bz) onto 1m grid
function markSeg(ax, az, bx, bz) {
  const dist = Math.hypot(bx - ax, bz - az);
  const steps = Math.max(1, Math.ceil(dist / 0.35));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    markCell(ax + (bx - ax) * t, az + (bz - az) * t);
  }
}

// Clip triangle to human wall height Y in [Y_LO, Y_HI] and rasterize its horizontal slice(s)
const Y_LO = 0.48, Y_HI = 2.35;
function rasterWallTri(ax, ay, az, bx, by, bz, cx, cy, cz) {
  const minY = Math.min(ay, by, cz !== undefined ? cy : ay);
  const maxY = Math.max(ay, by, cy);
  if (maxY < Y_LO || minY > Y_HI) return;

  // Reject nearly horizontal surfaces (floors, steps, roofs, canopies, paving)
  const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
  const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
  const nx = e1y * e2z - e1z * e2y;
  const ny = e1z * e2x - e1x * e2z;
  const nz = e1x * e2y - e1y * e2x;
  const nl = Math.hypot(nx, ny, nz);
  if (nl < 1e-6 || Math.abs(ny) / nl > 0.72) return;

  // Slice triangle at 3 representative chest/waist heights inside [Y_LO, Y_HI]
  const pts = [[ax, ay, az], [bx, by, bz], [cx, cy, cz]];
  let sliced = false;
  for (const h of [0.65, 1.35, 2.05]) {
    const cross = [];
    for (let e = 0; e < 3; e++) {
      const p0 = pts[e], p1 = pts[(e + 1) % 3];
      if ((p0[1] <= h && p1[1] >= h) || (p1[1] <= h && p0[1] >= h)) {
        const dy = p1[1] - p0[1];
        if (Math.abs(dy) < 1e-6) {
          cross.push([p0[0], p0[2]], [p1[0], p1[2]]);
        } else {
          const t = (h - p0[1]) / dy;
          cross.push([p0[0] + (p1[0] - p0[0]) * t, p0[2] + (p1[2] - p0[2]) * t]);
        }
      }
    }
    if (cross.length >= 2) {
      sliced = true;
      for (let i = 0; i < cross.length - 1; i++) {
        markSeg(cross[i][0], cross[i][1], cross[i + 1][0], cross[i + 1][1]);
      }
    }
  }
  if (!sliced) {
    // Small wall triangle completely between slice planes
    for (let e = 0; e < 3; e++) {
      const p0 = pts[e], p1 = pts[(e + 1) % 3];
      if ((p0[1] >= Y_LO && p0[1] <= Y_HI) || (p1[1] >= Y_LO && p1[1] <= Y_HI)) {
        markSeg(p0[0], p0[2], p1[0], p1[2]);
      }
    }
  }
}

const LAYERS = [
  'homes', 'district', 'hall', 'library', 'court', 'academy', 'science',
  'north', 'south', 'stadium', 'gate', 'bell', 'garden', 'square'
];
const SKIP_NODE = /Sign|晨练|传球|旗绸|面层|标线|篮球场|网球场|排球|小操场|球门|围网|照明|中庭和石板路|天际线|铺装|草坪|路灯|门牌|布告栏|芭蕉|叶脉|冷|冷凝/i;
// Dining & supermarket nodes rebuilt 1:1 from satellite footprints & real photos in Tools/bake_campus.mjs
const REPLACED_DINING_NODES = new Set([
  '新乐群食堂', '锅炉房南站', '学五学八食堂', '学子超市', '澡堂',
  '职工食堂', '实习餐厅', '三食堂', '物美超市', '留学生食堂'
]);

let wallTris = 0;
for (const name of LAYERS) {
  const fp = path.join(campusDir, name + '.glb');
  if (!fs.existsSync(fp)) continue;
  const file = fs.readFileSync(fp);
  const len = file.readUInt32LE(12);
  const d = JSON.parse(file.slice(20, 20 + len).toString('utf8'));
  const bin = file.slice(28 + len);
  const arrays = new Map();

  function getArray(id) {
    if (arrays.has(id)) return arrays.get(id);
    const a = d.accessors[id], v = d.bufferViews[a.bufferView];
    const c = v.extensions?.EXT_meshopt_compression;
    if (!v.bytes) {
      if (c) {
        v.bytes = new Uint8Array(c.count * c.byteStride);
        MeshoptDecoder.decodeGltfBuffer(v.bytes, c.count, c.byteStride, bin.slice(c.byteOffset, c.byteOffset + c.byteLength), c.mode, c.filter);
      } else {
        v.bytes = bin.slice(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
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

  for (const n of (d.nodes || [])) {
    if (n.mesh === undefined || n.extensions?.EXT_mesh_gpu_instancing) continue;
    if (SKIP_NODE.test(n.name || '')) continue;
    if (REPLACED_DINING_NODES.has(n.name || '')) continue;
    // For square.glb, only keep major raised monuments/bases, not subtle plaza curbs
    if (name === 'square' && !/旗杆|基座|雕像|校训|碑|台/i.test(n.name || '')) continue;

    const rot = n.rotation || [0, 0, 0, 1];
    const scl = n.scale || [1, 1, 1];
    const trn = n.translation || [0, 0, 0];
    const meshDef = d.meshes[n.mesh];
    for (const p of meshDef.primitives) {
      if (p.attributes.POSITION === undefined || p.indices === undefined) continue;
      const pos = getArray(p.attributes.POSITION);
      const idx = getArray(p.indices);
      // Transform all vertices once
      const vc = pos.length / 3;
      const wx = new Float32Array(vc), wy = new Float32Array(vc), wz = new Float32Array(vc);
      for (let i = 0; i < vc; i++) {
        const rp = rotateVec(rot, pos[i * 3] * scl[0], pos[i * 3 + 1] * scl[1], pos[i * 3 + 2] * scl[2]);
        wx[i] = rp[0] + trn[0];
        wy[i] = rp[1] + trn[1];
        wz[i] = -(rp[2] + trn[2]);
      }
      for (let i = 0; i < idx.length; i += 3) {
        const a = idx[i], b = idx[i + 1], c = idx[i + 2];
        rasterWallTri(wx[a], wy[a], wz[a], wx[b], wy[b], wz[b], wx[c], wy[c], wz[c]);
        wallTris++;
      }
    }
  }
}

let rawWallCells = 0;
// Also rasterize newly added ground-level campus cultural landmarks (北师报亭, 学八楼月洞门两侧矮墙, 曦园月洞门景墙, 敬文讲堂西门廊)
// leaving moon-gate circular passages 100% open and synced 1:1 with bake_campus.mjs!
function markBox(x0, z0, x1, z1) {
  markSeg(x0, z0, x1, z0);
  markSeg(x1, z0, x1, z1);
  markSeg(x1, z1, x0, z1);
  markSeg(x0, z1, x0, z0);
}
// 学八楼月洞门两侧院墙 (X=-443.8..-418.4 and -413.6..-388.2 at Z=30.2, central 4.8m passage [-418.3..-413.7] wide open!)
markSeg(-443.8, 30.2, -418.4, 30.2);
markSeg(-413.6, 30.2, -388.2, 30.2);
// 曦园月洞门两侧景墙 (X=-245.6..-242.0 and -238.0..-234.4 at Z=196.5, central 4.0m passage [-241.9..-238.1] wide open!)
markSeg(-245.6, 196.5, -242.0, 196.5);
markSeg(-238.0, 196.5, -234.4, 196.5);
// 北师报亭 (X in [-185.4, -181.4], Z in [89.2, 91.9])
markBox(-185.4, 89.2, -181.4, 91.9);
// 敬文讲堂西侧外挑大台阶门廊 (X in [-180.6, -176.4], Z in [242.0, 252.5])
markBox(-180.6, 242.0, -176.4, 252.5);

// Rebuilt Campus Cafeterias & Supermarkets (1:1 synced with buildReplacedDiningNode in Tools/bake_campus.mjs!)
// 1. 新乐群食堂 (N-S main body + North L-head + corner towers + vestibule/flowerbed) & 中水站
markBox(-625.5, -12.5, -594.5, 54.6);
markBox(-635.5, 38.5, -625.5, 51.5);
markBox(-625.5, 52.5, -619.0, 56.2);
markBox(-601.0, 52.5, -594.5, 56.2);
markBox(-614.2, 54.6, -605.8, 59.5);
markBox(-639.5, 12.0, -630.0, 26.5);
// 2. 学五食堂 (South) + 西侧小吃窗口街 & 清真食堂/学八食堂 (North, leaving Z=23.5..33.5 10m courtyard walk open!)
markBox(-578.0, -12.5, -522.5, 23.5);
markBox(-579.6, -3.0, -578.0, 18.5);
markBox(-562.5, 33.5, -522.5, 58.5);
// 3. 学子超市 & 大浴室
markBox(-518.0, 36.5, -492.0, 60.0);
markBox(-518.0, -12.5, -492.0, 31.0);
// 4. 教工第一食堂(教工之家) & 实习餐厅(含南侧垂花门楼翼墙) & 学三食堂
markBox(-174.2, 520.2, -119.2, 549.8);
markBox(-109.0, 520.4, -67.2, 549.4);
markBox(-87.8, 517.6, -85.7, 520.4);
markBox(-81.9, 517.6, -79.8, 520.4);
markBox(-105.8, 556.8, -60.5, 587.0);
// 5. 物美超市, 留学生食堂 & 励耘超市
markBox(-125.3, 407.0, -64.5, 427.0);
markBox(94.5, 261.0, 129.5, 289.0);
markBox(-219.0, 759.0, -205.0, 770.0);

for (let i = 0; i < grid.length; i++) if (grid[i]) rawWallCells++;
console.log(`Rasterized ${wallTris.toLocaleString()} tris -> ${rawWallCells.toLocaleString()} raw wall cells`);

// Flood-fill walkable space from 京师广场 (0, 40) so every enclosed building interior becomes solid,
// while every road, plaza, alley, and doorway-connected courtyard stays open!
const reachable = new Uint8Array(GW * GH);
const q = new Int32Array(GW * GH);
let qh = 0, qt = 0;
const sx = Math.floor(0 - MIN_X), sz = Math.floor(40 - MIN_Z);
const sIdx = sz * GW + sx;
if (grid[sIdx]) throw new Error('Seed (0,40) is inside a wall!');
reachable[sIdx] = 1;
q[qt++] = sIdx;
while (qh < qt) {
  const cur = q[qh++];
  const x = cur % GW, z = (cur - x) / GW;
  if (x > 0 && !grid[cur - 1] && !reachable[cur - 1]) { reachable[cur - 1] = 1; q[qt++] = cur - 1; }
  if (x + 1 < GW && !grid[cur + 1] && !reachable[cur + 1]) { reachable[cur + 1] = 1; q[qt++] = cur + 1; }
  if (z > 0 && !grid[cur - GW] && !reachable[cur - GW]) { reachable[cur - GW] = 1; q[qt++] = cur - GW; }
  if (z + 1 < GH && !grid[cur + GW] && !reachable[cur + GW]) { reachable[cur + GW] = 1; q[qt++] = cur + GW; }
}

const solid = new Uint8Array(GW * GH);
let solidCount = 0;
for (let i = 0; i < grid.length; i++) {
  if (!reachable[i]) { solid[i] = 1; solidCount++; }
}
console.log(`After interior flood-fill: ${solidCount.toLocaleString()} solid cells (${(100 * solidCount / grid.length).toFixed(1)}% of campus), ${qt.toLocaleString()} walkable cells`);

function isSolidAt(x, z) {
  const gx = Math.floor(x - MIN_X), gz = Math.floor(z - MIN_Z);
  if (gx < 0 || gx >= GW || gz < 0 || gz >= GH) return true;
  return solid[gz * GW + gx] !== 0;
}
function isFreeWithRadius(x, z, r = 0.35) {
  return !isSolidAt(x - r, z - r) && !isSolidAt(x + r, z - r) && !isSolidAt(x - r, z + r) && !isSolidAt(x + r, z + r);
}

// Verify key campus doors, starts, and west road
const checkPts = [
  ['Spawn', -554, 79], ['Start1', 111, 42], ['Start2', -667, 287], ['Start3', 42, 357],
  ['教二楼', 115, 65], ['教四楼', 112, 172], ['教八楼', -112, 172], ['教十楼', -115, 58],
  ['前主楼', 0, 123], ['东门', 163, 355], ['图书馆', 0, 232], ['教三楼', 135, 128],
  ['杏坛路', -728, 206], ['学八楼', -416, 56], ['总务处', -55, 42]
];
for (const [label, x, z] of checkPts) {
  console.log(`  Check ${label.padEnd(8)} (${x},${z}): ${isFreeWithRadius(x, z) ? 'FREE' : 'BLOCKED!'}`);
}
let westRoadBlocked = [];
for (let x = -728; x <= -56; x += 1) {
  if (!isFreeWithRadius(x, 206)) westRoadBlocked.push(x);
}
console.log(`  West road (-728..-56, Z=206): ${westRoadBlocked.length === 0 ? 'CLEAR' : 'BLOCKED at X=' + westRoadBlocked.slice(0, 10).join(',')}`);

// Find exact dorm wall edges so Bike.Park() tucks neatly 1.4m beside each dorm (NEVER in road center!)
console.log('\n=== EXACT DORM WALL EDGES FOR BIKE PARKING ===');
const dormProbes = [
  ['学8楼北(X=-416)', -416, 54, 0, 1],
  ['学9楼北(X=-416)', -416, 8, 0, 1],
  ['学7楼南(X=-550)', -550, 92, 0, -1],
  ['学6楼北(X=-550)', -550, 187, 0, 1],
  ['学10楼北(X=-644)', -644, -27, 0, 1],
  ['学11楼北(X=-569)', -569, -27, 0, 1],
  ['学12楼北(X=-489)', -489, -27, 0, 1],
  ['学13楼北(X=-419)', -419, -27, 0, 1],
  ['学14楼北(X=-336)', -336, -27, 0, 1],
  ['学15楼北(X=-248)', -248, -27, 0, 1],
  ['学3楼南(X=-661)', -661, 301, 0, -1],
  ['学4楼南(X=-661)', -661, 234, 0, -1]
];
for (const [lbl, x, startZ, dx, dz] of dormProbes) {
  let z = startZ;
  while (z > -50 && z < 800 && (!isFreeWithRadius(x - 3.8, z) || !isFreeWithRadius(x, z) || !isFreeWithRadius(x + 3.8, z))) {
    z += dz * 0.5;
  }
  const tucked = +(z + dz * 1.0).toFixed(1);
  const ok = isFreeWithRadius(x - 3.8, tucked) && isFreeWithRadius(x, tucked) && isFreeWithRadius(x + 3.8, tucked);
  console.log(`  ${lbl.padEnd(18)} wallEdge=${z.toFixed(1)} -> tuckedBikeZ=${tucked} (${ok ? 'ALL 6 FREE' : 'CHECK'})`);
}

// Run-length encode solid grid: alternating [emptyLen, solidLen, emptyLen, solidLen, ...]
const rle = [];
let curVal = 0, run = 0;
for (let i = 0; i < solid.length; i++) {
  if (solid[i] === curVal) {
    run++;
  } else {
    rle.push(run);
    curVal = solid[i];
    run = 1;
  }
}
if (run > 0) rle.push(run);
console.log(`\nRLE runs: ${rle.length} ints (~${(rle.length * 4 / 1024).toFixed(1)} KB in memory)`);

// Emit CampusWalls.cs
const lines = [];
lines.push('// Auto-generated by Tools/bake_colliders.mjs from GitHub campus/v2 GLBs.');
lines.push('// Exact 1m-resolution building wall collision grid shared by Unity client and MidnightServer.');
lines.push('namespace Bnu');
lines.push('{');
lines.push('    public static class CampusWalls');
lines.push('    {');
lines.push(`        public const int MinX = ${MIN_X}, MinZ = ${MIN_Z}, W = ${GW}, H = ${GH};`);
lines.push('        static byte[] grid;');
lines.push('        static readonly int[] Rle = {');
for (let i = 0; i < rle.length; i += 24) {
  lines.push('            ' + rle.slice(i, i + 24).join(',') + (i + 24 < rle.length ? ',' : ''));
}
lines.push('        };');
lines.push('        static void Ensure()');
lines.push('        {');
lines.push('            if (grid != null) return;');
lines.push('            var g = new byte[W * H];');
lines.push('            int pos = 0; byte val = 0;');
lines.push('            for (int i = 0; i < Rle.Length; i++)');
lines.push('            {');
lines.push('                int n = Rle[i];');
lines.push('                if (val != 0) for (int k = 0; k < n; k++) g[pos + k] = 1;');
lines.push('                pos += n; val ^= 1;');
lines.push('            }');
lines.push('            grid = g;');
lines.push('        }');
lines.push('        public static bool Cell(float x, float z)');
lines.push('        {');
lines.push('            Ensure();');
lines.push('            int gx = (int)System.Math.Floor(x) - MinX;');
lines.push('            int gz = (int)System.Math.Floor(z) - MinZ;');
lines.push('            if ((uint)gx >= (uint)W || (uint)gz >= (uint)H) return true;');
lines.push('            return grid[gz * W + gx] != 0;');
lines.push('        }');
lines.push('        public static bool Solid(float x, float z, float r = 0.35f)');
lines.push('        {');
lines.push('            return Cell(x - r, z - r) || Cell(x + r, z - r) || Cell(x - r, z + r) || Cell(x + r, z + r);');
lines.push('        }');
lines.push('    }');
lines.push('}');
fs.writeFileSync(outWallsCs, lines.join('\n') + '\n', 'utf8');
console.log(`Wrote ${outWallsCs} (${fs.statSync(outWallsCs).size.toLocaleString()} bytes)`);

// Also regenerate CampusTrunks.cs from BNUFoliage.bytes for full campus (skip shrubs/hedges & any near doors/roads)
if (fs.existsSync(foliageBytes)) {
  const fb = fs.readFileSync(foliageBytes);
  const cnt = fb.readInt32LE(4);
  const trunks = [];
  const keepClear = [
    [-554, 79], [111, 42], [-667, 287], [42, 357],
    [115, 65], [112, 172], [-112, 172], [-115, 58], [0, 123], [163, 355],
    [0, 232], [135, 128], [-728, 206], [-416, 56], [-55, 42]
  ];
  for (let i = 0; i < cnt; i++) {
    const o = 8 + i * 24;
    const kind = fb.readUInt8(o);
    if (kind >= 4) continue; // skip shrubs & hedges (walkable)
    const x = fb.readFloatLE(o + 4);
    const z = fb.readFloatLE(o + 12);
    const sc = fb.readFloatLE(o + 20);
    if (x < -736 || x > 170 || z < -50 || z > 815) continue;
    if (isSolidAt(x, z)) continue; // already inside building wall
    if (Math.abs(z - 206) < 2.2 && x >= -730 && x <= -54) continue; // keep west road clear
    if (keepClear.some(([kx, kz]) => Math.hypot(x - kx, z - kz) < 4.5)) continue;
    const r = Math.max(0.28, Math.min(0.62, 0.34 * sc)) + 0.32;
    trunks.push(+x.toFixed(2), +z.toFixed(2), +(r * r).toFixed(3));
  }
  const tLines = [
    '// Auto-generated by Tools/bake_colliders.mjs from BNUFoliage.bytes.',
    '// Each triple is (x, z, (trunkRadius + playerRadius)^2) for solid campus trees.',
    'namespace Bnu',
    '{',
    '    public static class CampusTrunks',
    '    {',
    '        public static readonly float[] Data = {'
  ];
  for (let i = 0; i < trunks.length; i += 18) {
    tLines.push('            ' + trunks.slice(i, i + 18).map(v => v + 'f').join(',') + (i + 18 < trunks.length ? ',' : ''));
  }
  tLines.push('        };', '    }', '}');
  fs.writeFileSync(outTrunksCs, tLines.join('\n') + '\n', 'utf8');
  console.log(`Wrote ${outTrunksCs} (${trunks.length / 3} solid tree trunks)`);
}
