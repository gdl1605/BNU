// High-detail converter & real-world architectural enhancer for BNU Haidian Campus (Midnight).
// Aligns building roofs, facades, skylights, signage and courtyard landmarks with 4K satellite
// orthoimagery and BNU campus architectural references while preserving the 861 mesh slots.
//
// Vertex color alpha (0..255) surface tags consumed by BNUExterior.shader & Campus.PrepareFacade:
//   0..55   : architectural matte/semi-gloss (smoothness = a / 55)
//   80      : glossy / metallic architectural trim & bronze signage
//   96      : transmissive window glass (4-vert planar quads auto-upgrade to lit evening rooms)
//   112     : dormitory windows (warmer evening occupancy lighting)
//   140     : stone.jpg world-space paving
//   175     : turf.jpg world-space lawn
//   208     : gravel.jpg world-space road/gravel/tilled soil
//   240     : botanical foliage (soft wrap lighting)
//   252     : warm emissive night lamps, backlit plaques & kiosk counter glow
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const args = process.argv.slice(2);
const campusDir = args[0] || 'D:/BNU校园共建/BNU-midnight-git/campus/v2';
const outFile = args[1] || 'D:/BNU游戏/Assets/StreamingAssets/BNUCampus/campus.bnu';
const meshoptPath = args[2] || 'D:/BNU校园共建/BNU-midnight-git/node_modules/meshoptimizer/meshopt_decoder.mjs';
const overrideDir = args[3] || '';

function packRGBA(r, g, b, tag) {
  return ((r & 255) | ((g & 255) << 8) | ((b & 255) << 16) | ((tag & 255) << 24)) >>> 0;
}

// Clean procedural 3D architectural geometry builder in Unity world coords (X east, Y up, Z north).
class ArchBuilder {
  constructor() {
    this.vx = [];
    this.inds = [];
  }
  addVert(x, y, z, nx, ny, nz, rgba) {
    const idx = this.vx.length;
    this.vx.push([x, y, z, nx, ny, nz, rgba]);
    return idx;
  }
  // Emit quad (p0 -> p1 -> p2 -> p3) with clockwise winding when viewed from outside (Unity LH).
  // Automatically computes outward unit normal from (p1 - p0) x (p2 - p0) in Unity left-handed space.
  addQuad(p0, p1, p2, p3, rgba) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    const i0 = this.addVert(p0[0], p0[1], p0[2], nx, ny, nz, rgba);
    const i1 = this.addVert(p1[0], p1[1], p1[2], nx, ny, nz, rgba);
    const i2 = this.addVert(p2[0], p2[1], p2[2], nx, ny, nz, rgba);
    const i3 = this.addVert(p3[0], p3[1], p3[2], nx, ny, nz, rgba);
    this.inds.push(i0, i1, i2, i0, i2, i3);
  }
  addTri(p0, p1, p2, rgba) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    const i0 = this.addVert(p0[0], p0[1], p0[2], nx, ny, nz, rgba);
    const i1 = this.addVert(p1[0], p1[1], p1[2], nx, ny, nz, rgba);
    const i2 = this.addVert(p2[0], p2[1], p2[2], nx, ny, nz, rgba);
    this.inds.push(i0, i1, i2);
  }
  addBox(x0, y0, z0, x1, y1, z1, rgba, topRgba = rgba, skipBottom = false) {
    // Top (+Y)
    this.addQuad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], topRgba);
    // Bottom (-Y)
    if (!skipBottom) {
      this.addQuad([x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], rgba);
    }
    // South (-Z)
    this.addQuad([x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], rgba);
    // North (+Z)
    this.addQuad([x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z1], rgba);
    // West (-X)
    this.addQuad([x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0], rgba);
    // East (+X)
    this.addQuad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], rgba);
  }
  addRotatedBoxY(cx, y0, y1, cz, hw, hd, angleRad, rgba, topRgba = rgba) {
    const c = Math.cos(angleRad), s = Math.sin(angleRad);
    const pt = (lx, y, lz) => [cx + lx * c - lz * s, y, cz + lx * s + lz * c];
    const b0 = pt(-hw, y0, -hd), b1 = pt(-hw, y0, hd), b2 = pt(hw, y0, hd), b3 = pt(hw, y0, -hd);
    const t0 = pt(-hw, y1, -hd), t1 = pt(-hw, y1, hd), t2 = pt(hw, y1, hd), t3 = pt(hw, y1, -hd);
    this.addQuad(t0, t1, t2, t3, topRgba);
    this.addQuad(b0, t0, t3, b3, rgba);
    this.addQuad(b2, t2, t1, b1, rgba);
    this.addQuad(b1, t1, t0, b0, rgba);
    this.addQuad(b3, t3, t2, b2, rgba);
  }
  // Overhanging traditional/residential hipped pitched roof with cornice fascia, ridge beam & optional dormers.
  addHippedRoof(x0, x1, z0, z1, yBase, rise, overhang, tileRgba, ridgeRgba, fasciaRgba, dormerCount = 0, winTag = 112) {
    const ax0 = x0 - overhang, ax1 = x1 + overhang;
    const az0 = z0 - overhang, az1 = z1 + overhang;
    const fasciaH = 0.42;
    // Crisp overhanging eave cornice slab
    this.addBox(ax0, yBase - fasciaH, az0, ax1, yBase, az1, fasciaRgba, fasciaRgba);
    const w = ax1 - ax0, d = az1 - az0;
    const yTop = yBase + rise;
    if (w >= d) {
      const inset = Math.min(d * 0.46, w * 0.32);
      const rx0 = ax0 + inset, rx1 = ax1 - inset;
      const cz = 0.5 * (az0 + az1);
      // South slope (-Z)
      this.addQuad([ax0, yBase, az0], [rx0, yTop, cz], [rx1, yTop, cz], [ax1, yBase, az0], tileRgba);
      // North slope (+Z)
      this.addQuad([ax1, yBase, az1], [rx1, yTop, cz], [rx0, yTop, cz], [ax0, yBase, az1], tileRgba);
      // West hip (-X)
      this.addTri([ax0, yBase, az1], [rx0, yTop, cz], [ax0, yBase, az0], tileRgba);
      // East hip (+X)
      this.addTri([ax1, yBase, az0], [rx1, yTop, cz], [ax1, yBase, az1], tileRgba);
      // Raised ornamental ridge crest beam
      if (rx1 - rx0 > 0.5) {
        this.addBox(rx0 - 0.15, yTop - 0.12, cz - 0.24, rx1 + 0.15, yTop + 0.22, cz + 0.24, ridgeRgba, ridgeRgba, true);
      }
      // Optional residential pitched dormers (老虎窗) on both South & North slopes (matches 丽泽/励耘 satellite!)
      if (dormerCount > 0 && rx1 - rx0 > 12) {
        const span = rx1 - rx0;
        const winRgba = packRGBA(48, 62, 72, winTag);
        for (let k = 0; k < dormerCount; k++) {
          const dcx = rx0 + span * ((k + 0.5) / dormerCount);
          const dhw = Math.min(1.65, (span / dormerCount) * 0.26);
          const dy0 = yBase + rise * 0.22;
          const dy1 = yBase + rise * 0.68;
          const dyPeak = dy1 + 0.72;
          // South dormer
          const szFace = az0 + (cz - az0) * 0.26;
          const szBack = az0 + (cz - az0) * 0.74;
          this.addBox(dcx - dhw, dy0, szFace, dcx + dhw, dy1, szBack, fasciaRgba, tileRgba, true);
          this.addQuad([dcx - dhw - 0.18, dy1, szFace - 0.15], [dcx, dyPeak, szFace - 0.15], [dcx, dyPeak, szBack], [dcx - dhw - 0.18, dy1, szBack], tileRgba);
          this.addQuad([dcx, dyPeak, szFace - 0.15], [dcx + dhw + 0.18, dy1, szFace - 0.15], [dcx + dhw + 0.18, dy1, szBack], [dcx, dyPeak, szBack], tileRgba);
          this.addTri([dcx - dhw, dy1, szFace], [dcx, dyPeak, szFace], [dcx + dhw, dy1, szFace], fasciaRgba);
          this.addQuad([dcx - dhw * 0.58, dy0 + 0.22, szFace - 0.03], [dcx - dhw * 0.58, dy1 - 0.18, szFace - 0.03], [dcx + dhw * 0.58, dy1 - 0.18, szFace - 0.03], [dcx + dhw * 0.58, dy0 + 0.22, szFace - 0.03], winRgba);
          // North dormer
          const nzFace = az1 - (az1 - cz) * 0.26;
          const nzBack = az1 - (az1 - cz) * 0.74;
          this.addBox(dcx - dhw, dy0, nzBack, dcx + dhw, dy1, nzFace, fasciaRgba, tileRgba, true);
          this.addQuad([dcx + dhw + 0.18, dy1, nzFace + 0.15], [dcx, dyPeak, nzFace + 0.15], [dcx, dyPeak, nzBack], [dcx + dhw + 0.18, dy1, nzBack], tileRgba);
          this.addQuad([dcx, dyPeak, nzFace + 0.15], [dcx - dhw - 0.18, dy1, nzFace + 0.15], [dcx - dhw - 0.18, dy1, nzBack], [dcx, dyPeak, nzBack], tileRgba);
          this.addTri([dcx + dhw, dy1, nzFace], [dcx, dyPeak, nzFace], [dcx - dhw, dy1, nzFace], fasciaRgba);
          this.addQuad([dcx + dhw * 0.58, dy0 + 0.22, nzFace + 0.03], [dcx + dhw * 0.58, dy1 - 0.18, nzFace + 0.03], [dcx - dhw * 0.58, dy1 - 0.18, nzFace + 0.03], [dcx - dhw * 0.58, dy0 + 0.22, nzFace + 0.03], winRgba);
        }
      }
    } else {
      const inset = Math.min(w * 0.46, d * 0.32);
      const rz0 = az0 + inset, rz1 = az1 - inset;
      const cx = 0.5 * (ax0 + ax1);
      // West slope (-X)
      this.addQuad([ax0, yBase, az1], [cx, yTop, rz1], [cx, yTop, rz0], [ax0, yBase, az0], tileRgba);
      // East slope (+X)
      this.addQuad([ax1, yBase, az0], [cx, yTop, rz0], [cx, yTop, rz1], [ax1, yBase, az1], tileRgba);
      // South hip (-Z)
      this.addTri([ax0, yBase, az0], [cx, yTop, rz0], [ax1, yBase, az0], tileRgba);
      // North hip (+Z)
      this.addTri([ax1, yBase, az1], [cx, yTop, rz1], [ax0, yBase, az1], tileRgba);
      if (rz1 - rz0 > 0.5) {
        this.addBox(cx - 0.24, yTop - 0.12, rz0 - 0.15, cx + 0.24, yTop + 0.22, rz1 + 0.15, ridgeRgba, ridgeRgba, true);
      }
    }
  }
  // Emit a 4-vertex planar rectangular window quad recognized by Campus.PrepareFacade for night occupancy lights!
  addFacadeWindowZ(x0, x1, y0, y1, z, faceNorth, tag = 96) {
    const rgba = packRGBA(46, 62, 74, tag);
    if (faceNorth) {
      this.addQuad([x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z], rgba);
    } else {
      this.addQuad([x0, y0, z], [x0, y1, z], [x1, y1, z], [x1, y0, z], rgba);
    }
  }
  // Chinese garden screen wall with a smooth polygonal circular Moon Gate (圆形月洞门) along Z = cz.
  addMoonGateScreenZ(cx, cz, halfSpan, thickness, wallH, gateRadius, wallRgba, trimRgba, copingRgba) {
    const z0 = cz - thickness * 0.5, z1 = cz + thickness * 0.5;
    const xL = cx - halfSpan, xR = cx + halfSpan;
    const archCenterY = gateRadius * 0.92;
    const openHalf = gateRadius; // clear walkway width = 2 * gateRadius
    // Left & right solid wing walls
    if (cx - openHalf - xL > 0.4) {
      this.addBox(xL, 0, z0, cx - openHalf, wallH, z1, wallRgba, copingRgba, true);
      this.addBox(xL - 0.08, wallH, z0 - 0.10, cx - openHalf, wallH + 0.22, z1 + 0.10, copingRgba, copingRgba);
    }
    if (xR - (cx + openHalf) > 0.4) {
      this.addBox(cx + openHalf, 0, z0, xR, wallH, z1, wallRgba, copingRgba, true);
      this.addBox(cx + openHalf, wallH, z0 - 0.10, xR + 0.08, wallH + 0.22, z1 + 0.10, copingRgba, copingRgba);
    }
    // Arch spandrel & circular moulded ring around the moon gate (from theta = -0.30*pi to +1.30*pi over top)
    const segs = 20;
    const topWallY = wallH + 0.36;
    this.addBox(cx - openHalf - 0.2, wallH + 0.22, z0 - 0.12, cx + openHalf + 0.2, topWallY + 0.18, z1 + 0.12, copingRgba, copingRgba);
    for (let s = 0; s < segs; s++) {
      // Top semicircle + side cheeks above y = 0.25m, keeping central ground passage 100% open!
      const a0 = -0.16 * Math.PI + (1.32 * Math.PI * s) / segs;
      const a1 = -0.16 * Math.PI + (1.32 * Math.PI * (s + 1)) / segs;
      const ix0 = cx + Math.cos(a0) * gateRadius, iy0 = Math.max(0, archCenterY + Math.sin(a0) * gateRadius);
      const ix1 = cx + Math.cos(a1) * gateRadius, iy1 = Math.max(0, archCenterY + Math.sin(a1) * gateRadius);
      const ox0 = cx + Math.cos(a0) * (gateRadius + 0.22), oy0 = Math.max(0, archCenterY + Math.sin(a0) * (gateRadius + 0.22));
      const ox1 = cx + Math.cos(a1) * (gateRadius + 0.22), oy1 = Math.max(0, archCenterY + Math.sin(a1) * (gateRadius + 0.22));
      // Moulded white circular ring (proud by 3cm)
      this.addQuad([ix1, iy1, z0 - 0.03], [ox1, oy1, z0 - 0.03], [ox0, oy0, z0 - 0.03], [ix0, iy0, z0 - 0.03], trimRgba);
      this.addQuad([ix0, iy0, z1 + 0.03], [ox0, oy0, z1 + 0.03], [ox1, oy1, z1 + 0.03], [ix1, iy1, z1 + 0.03], trimRgba);
      // Inner arch soffit
      this.addQuad([ix0, iy0, z0 - 0.03], [ix0, iy0, z1 + 0.03], [ix1, iy1, z1 + 0.03], [ix1, iy1, z0 - 0.03], trimRgba);
      // Spandrel infill between outer ring and top coping / side jambs
      const bx0 = Math.cos(a0) >= 0 ? cx + openHalf : cx - openHalf;
      const bx1 = Math.cos(a1) >= 0 ? cx + openHalf : cx - openHalf;
      if (Math.sin(a0) >= 0.25 && Math.sin(a1) >= 0.25) {
        this.addQuad([ox1, oy1, z0], [ox1, topWallY, z0], [ox0, topWallY, z0], [ox0, oy0, z0], wallRgba);
        this.addQuad([ox0, oy0, z1], [ox0, topWallY, z1], [ox1, topWallY, z1], [ox1, oy1, z1], wallRgba);
      } else if (bx0 === bx1) {
        this.addQuad([ox1, oy1, z0], [bx1, oy1, z0], [bx0, oy0, z0], [ox0, oy0, z0], wallRgba);
        this.addQuad([ox0, oy0, z1], [bx0, oy0, z1], [bx1, oy1, z1], [ox1, oy1, z1], wallRgba);
      }
    }
  }
  toPart() {
    if (this.vx.length === 0 || this.inds.length === 0) return null;
    const vBuf = Buffer.allocUnsafe(this.vx.length * 28);
    for (let i = 0; i < this.vx.length; i++) {
      const v = this.vx[i], o = i * 28;
      vBuf.writeFloatLE(v[0], o);
      vBuf.writeFloatLE(v[1], o + 4);
      vBuf.writeFloatLE(v[2], o + 8);
      vBuf.writeFloatLE(v[3], o + 12);
      vBuf.writeFloatLE(v[4], o + 16);
      vBuf.writeFloatLE(v[5], o + 20);
      vBuf.writeUInt32LE(v[6], o + 24);
    }
    const iBuf = Buffer.allocUnsafe(this.inds.length * 4);
    for (let i = 0; i < this.inds.length; i++) {
      iBuf.writeUInt32LE(this.inds[i], i * 4);
    }
    return [vBuf, iBuf];
  }
}

// Categorize building nodes for authentic BNU roof & facade restoration
const NORTH_RED_ROOF_NODES = new Set([
  '丽泽1楼', '丽泽2楼', '丽泽3楼', '丽泽4楼', '丽泽5楼', '丽泽6楼', '丽泽7楼',
  '丽泽8楼', '丽泽9楼', '丽泽10楼', '丽泽11楼', '丽泽12楼', '丽泽13楼', '丽泽14楼',
  '励耘1楼', '励耘2楼', '励耘3楼', '励耘4楼', '励耘5楼', '励耘6楼',
  '师大实验小学 • 西楼', '师大实验小学 • 南翼', '师大实验小学 • 北楼', '师大实验小学 • 教学楼'
]);

const SW_GREY_TILE_DORM_NODES = new Set([
  '学10楼', '学11楼', '学12楼', '学13楼', '学14楼', '学15楼',
  '宿舍楼梯间00', '宿舍楼梯间01', '宿舍楼梯间02', '宿舍楼梯间03',
  '学8楼', '学8楼 • 端部', '学8楼 • 端部.001',
  '学9楼', '学9楼 • 端部', '学9楼 • 端部.001',
  '学18楼', '学17楼', '学6楼', '学7楼',
  '学5楼 • 长廊', '学5楼 • 翼部', '学5楼 • 翼部.001'
]);

const SW_ADD_GREY_PITCHED_ROOF = new Set(['学10楼', '学11楼', '学15楼']);

const WEST_HIGHRISE_TOWER_NODES = new Set([
  '学1楼', '学1楼 • 西段', '学1楼 • 东段',
  '学2楼', '学2楼 • 西段', '学2楼 • 东段',
  '学3楼', '学3楼 • 西段', '学3楼 • 东段',
  '学4楼', '学4楼 • 西段', '学4楼 • 东段',
  '学16楼 • 南楼', '学16楼 • 翼 0', '学16楼 • 翼 1',
  '田家炳艺术楼', '田家炳艺术楼 • 东塔', '兰蕙公寓'
]);

const HERITAGE_TEACHING_ADD_ROOF = new Set(['教八楼', '教四楼', '教九楼', '教三楼']);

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

const MIN_X = -760, MAX_X = 225, MIN_Z = -275, MAX_Z = 845;

const TYPES = {
  5120: [1, 'getInt8'], 5121: [1, 'getUint8'],
  5122: [2, 'getInt16'], 5123: [2, 'getUint16'],
  5125: [4, 'getUint32'], 5126: [4, 'getFloat32']
};

function materialTag(m, layerName, nodeName) {
  if (!m) return 10;
  const mn = m.name || '';
  const nn = nodeName || '';
  // Biology Garden fixes (prevent blinding grey concrete slab over NW Bio Garden)
  if (mn === 'Biology | ground cover') return 175;
  if (mn === 'Biology | tilled soil') return 208;
  if (/Biology \| diffuse glass/i.test(mn)) return 96;
  if (mn === 'H · 半透磨砂采光顶') return 96;
  if (mn === 'H · 筒灯' || mn === 'H · 办公室灯管' || mn === '体育馆 | 灯盘') return 252;
  // Illuminated / metallic landmark plaques & calligraphy letters
  if (/SG • 磨砂银色题字|东门 · 门牌|图书馆 · 卷边|拉丝题名/i.test(mn) ||
      /Sign \| (邱季端体育馆|京师大厦|科|技|楼)|堂额 \| 阳文|竖题校名和木铎校徽|校徽 · /i.test(nn)) {
    return 80;
  }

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
  if (/透光板|磨砂镜|灯罩/i.test(mn)) return 252;
  const isDorm = layerName === 'homes' || layerName === 'south' || /学\d|宿舍|公寓|兰蕙|新松|励耘|丽泽|乐育|留学生|专家/i.test(nn);
  if (/窗后阴影/i.test(mn)) return isDorm ? 112 : 96;
  if ((ext.transmission || 0) > 0.05 || /玻璃|窗玻|馆玻|glaz|glass/i.test(mn)) return isDorm ? 112 : 96;
  if (metal >= 0.4 || rough <= 0.22 || /铜|bronze|古金|金箔|金属.*铎/i.test(mn)) return 80;
  return Math.max(0, Math.min(55, Math.round((1 - rough) * 55)));
}

// Per-material & per-vertex architectural palette calibration matching real BNU satellite & ground photos
function calibrateVertexRGBA(baseRgb, tag, mName, layerName, nodeName, wx, wy, wz, ny, minB, maxB) {
  let [r, g, b] = baseRgb;

  // 1. Five-Star Red Flag (stripped image texture left white baseColorFactor in square.glb & stadium.glb)
  if (/旗面 • 朱红涤纶/.test(mName)) {
    // Golden canton highlight near top-hoist corner
    if (wy > maxB[1] - 0.85 && wx < minB[0] + 0.95) return packRGBA(246, 206, 46, 22);
    return packRGBA(218, 34, 28, 18);
  }

  // 2. NW Biology Garden (garden.glb): lush experimental plots, dark soil & muted garden walks
  if (layerName === 'garden') {
    if (mName === 'Biology | ground cover') return packRGBA(92, 134, 78, 175);
    if (mName === 'Biology | tilled soil') return packRGBA(78, 63, 49, 208);
    if (mName === 'Biology | court pavers') return packRGBA(132, 134, 130, 140);
    if (/Biology \| diffuse glass/i.test(mName)) return packRGBA(172, 208, 206, 96);
  }

  // 3. Southwest Student Dorms (学5~15, 学17~18): fix wrong red roofs -> BNU slate-grey tiles & crimson/white brick bays
  if (SW_GREY_TILE_DORM_NODES.has(nodeName)) {
    if (/筒瓦/.test(mName)) {
      const ridge = wy > maxB[1] - 0.45;
      return ridge ? packRGBA(162, 170, 176, 26) : packRGBA(102, 112, 120, 22);
    }
    if (/水泥线脚/.test(mName)) return packRGBA(230, 225, 212, 18);
    if (/墙裙/.test(mName)) return packRGBA(126, 130, 134, 16);
    if (/时代分层/.test(mName)) {
      // Crisp white corner pilasters, rhythmic 7.6m bay pilasters, and horizontal floor cornices (06-Dorm-8.jpg)
      const nearEndX = Math.min(wx - minB[0], maxB[0] - wx) < 2.1;
      const nearEndZ = Math.min(wz - minB[2], maxB[2] - wz) < 2.1;
      const longCoord = (maxB[0] - minB[0]) >= (maxB[2] - minB[2]) ? wx : wz;
      const bayRib = Math.abs(((longCoord % 7.6) + 7.6) % 7.6 - 3.8) < 0.34;
      const floorBand = (wy > 3.1 && Math.abs((wy % 3.35) - 0.16) < 0.17) || wy > maxB[1] - 4.2;
      if ((nearEndX && nearEndZ) || bayRib || floorBand) return packRGBA(226, 221, 208, 18);
      return packRGBA(158, 74, 62, 14);
    }
  }

  // 4. West High-Rise Dorms & Modern Towers (学1~4, 学16, 田家炳, 兰蕙): vertical terracotta & ivory curtain ribs
  if (WEST_HIGHRISE_TOWER_NODES.has(nodeName)) {
    if (/时代分层/.test(mName)) {
      const topCrown = wy > maxB[1] - 3.4;
      const rib = Math.abs((((wx + wz * 0.5) % 4.2) + 4.2) % 4.2 - 2.1) < 0.48;
      const corner = Math.min(wx - minB[0], maxB[0] - wx) < 2.3 && Math.min(wz - minB[2], maxB[2] - wz) < 2.3;
      if (topCrown || rib || corner) return packRGBA(228, 224, 214, 20);
      return packRGBA(174, 84, 68, 16);
    }
    if (/平屋面/.test(mName)) {
      return wy > maxB[1] - 1.6 ? packRGBA(212, 214, 212, 20) : packRGBA(164, 168, 170, 16);
    }
  }

  // 5. Northern Red-Roof Apartments (丽泽1~14, 励耘1~6, 师大附小) & 乐育2~9: warm cream-sandstone residential walls
  if (NORTH_RED_ROOF_NODES.has(nodeName) || /^乐育\d/.test(nodeName)) {
    if (/时代分层/.test(mName)) {
      const band = Math.abs((wy % 3.2) - 0.16) < 0.18 || Math.min(wx - minB[0], maxB[0] - wx) < 1.8;
      if (band) return packRGBA(232, 228, 216, 18);
      return /^丽泽/.test(nodeName) ? packRGBA(214, 198, 176, 15) : packRGBA(208, 190, 170, 15);
    }
    if (/水泥线脚/.test(mName)) return packRGBA(234, 229, 218, 18);
  }
  // Enrich existing red-tile villas (励耘红楼1~8, 1~3号院) to match sun-baked terracotta tile red
  if (/励耘红楼|[123]号院|实验幼儿园|职工食堂|实习餐厅/.test(nodeName) && /筒瓦 • 砖红/.test(mName)) {
    return wy > maxB[1] - 0.4 ? packRGBA(214, 100, 76, 24) : packRGBA(188, 76, 56, 20);
  }

  // 6. Heritage Teaching Buildings (教二, 教十, 教八, 教四, 教九, 教三, 教七)
  if (/^教[二三四七八九十]楼/.test(nodeName)) {
    if (/双坡屋脊/.test(nodeName) || /筒瓦 • 青灰/.test(mName)) {
      // Fix 教二/教十 pitched roof material (was mistakenly dark shadow-groove) -> celadon-slate glazed tile!
      if (/浅色压顶|水泥线脚/.test(mName) || wy > maxB[1] - 0.38) return packRGBA(178, 190, 186, 28);
      return packRGBA(98, 124, 118, 28);
    }
    if (/老教室 • 水刷石|浅米涂料|时代分层/.test(mName)) return packRGBA(212, 208, 196, 18);
    if (/浅色压顶/.test(mName)) return packRGBA(228, 225, 216, 20);
  }

  // 7. 京师大厦 (SE corner): eliminate dark overlapping tar/trench lines -> crisp warm champagne granite & silver deck
  if (/^京师大厦/.test(nodeName)) {
    if (/屋面 • 卷材|内天沟|沥青搭接边|旧锌皮|找坡抹角/.test(mName)) return packRGBA(198, 196, 190, 22);
    if (/京师大厦 • 暖砂岩/.test(mName)) return packRGBA(220, 192, 152, 24);
    if (/浅色压顶/.test(mName)) return packRGBA(236, 230, 218, 26);
  }
  if (nodeName === 'Sign | 京师大厦') return packRGBA(246, 204, 112, 252);

  // 8. 邱季端体育馆 (stadium.glb): bright silver-white main square roof & luminous brushed title
  if (/^邱季端/.test(nodeName)) {
    if (mName === '体育馆 | 防水屋面') return packRGBA(226, 229, 232, 24);
    if (mName === '体育馆 | 深蓝灰氟碳铝板' && ny > 0.65) return packRGBA(202, 210, 216, 28);
  }
  if (/Sign \| (邱季端体育馆|邱 季 端)/.test(nodeName)) return packRGBA(248, 240, 224, 80);

  // 9. 四合院 (court.glb): brighten pitch-black tiles & dark mud walls to heritage slate-grey & warm courtyard plaster
  if (layerName === 'court') {
    if (/青瓦|筒瓦/.test(mName)) return packRGBA(112, 120, 126, 22);
    if (/水刷墙面|褪色粉灰/.test(mName)) return packRGBA(196, 190, 178, 16);
  }

  // 10. 前主楼 (hall.glb) & 图书馆/后主楼 (library.glb) & 京师学堂 (academy.glb) & 东门 (gate.glb)
  if (layerName === 'hall') {
    if (mName === 'H · 花岗岩 · 浅暖灰' || mName === 'H · 铝板 · 象牙白' || mName === 'H · 檐头 · 暖灰') {
      return packRGBA(224, 218, 206, 24);
    }
    if (mName === 'H · 半透磨砂采光顶') return packRGBA(178, 206, 222, 96);
    if (mName === 'H · 屋面 · 水泥砖') return packRGBA(192, 195, 192, 20);
  }
  if (layerName === 'library') {
    if (/馆石 \/ (暖灰花岗岩|檐口|题名带)/.test(mName)) return packRGBA(226, 218, 206, 24);
    if (/图书馆 · 卷边|校徽 · /.test(nodeName)) return packRGBA(250, 234, 188, 252);
  }
  if (layerName === 'academy') {
    if (/堂额 \| 阳文|东墙 • [京師學堂]/.test(nodeName)) return packRGBA(242, 202, 108, 252);
    if (/堂额 \| 斜挂铜胎|四隅斜接/.test(nodeName)) return packRGBA(74, 48, 34, 26);
  }
  if (layerName === 'gate') {
    if (/^SG • [北京师范大学]$|竖题校名和木铎校徽|Sign \| (19|BEIJING)/.test(nodeName)) {
      return packRGBA(246, 238, 218, 80);
    }
  }
  if (layerName === 'science' && /Sign \| [科技楼启功]/.test(nodeName)) {
    return packRGBA(246, 216, 136, 252);
  }
  if (nodeName === '敬文讲堂' && /时代分层|平屋面|水泥线脚/.test(mName)) {
    return packRGBA(228, 224, 214, 20);
  }

  return packRGBA(r, g, b, tag);
}

// Append real BNU 3D roofs, skylights, facade ribs, pergolas, moon gates & kiosks into host building mesh slots!
function appendNodeEnhancements(parts, layerName, nodeName, minB, maxB) {
  const b = new ArchBuilder();
  const redTile = packRGBA(190, 76, 56, 22);
  const redRidge = packRGBA(218, 104, 78, 26);
  const greyTile = packRGBA(102, 112, 120, 22);
  const greyRidge = packRGBA(164, 172, 178, 26);
  const celadonTile = packRGBA(96, 122, 116, 28);
  const celadonRidge = packRGBA(176, 188, 184, 30);
  const creamFascia = packRGBA(232, 227, 214, 18);
  const ivoryStone = packRGBA(232, 228, 218, 20);

  // 1. 24 Northern Red-Roof Buildings (丽泽1~14, 励耘1~6, 师大实验小学 U-complex): 3D pitched terracotta roofs!
  if (NORTH_RED_ROOF_NODES.has(nodeName)) {
    const isLize10 = nodeName === '丽泽10楼';
    const isRow = /^丽泽|^励耘[1-6]楼$/.test(nodeName);
    const eaveY = /^师大实验小学/.test(nodeName) ? maxB[1] - 0.5 : maxB[1] - 0.9;
    const rise = /^师大实验小学/.test(nodeName) ? 3.2 : 3.9;
    const dormers = isLize10 ? 6 : (isRow ? 4 : 0);
    b.addHippedRoof(minB[0], maxB[0], minB[2], maxB[2], eaveY, rise, 0.72, redTile, redRidge, creamFascia, dormers, 112);
  }

  // 2. South Dorms 学10, 学11, 学15 (restore missing traditional slate-grey pitched hipped roofs matching 学12~14)
  if (SW_ADD_GREY_PITCHED_ROOF.has(nodeName)) {
    b.addHippedRoof(minB[0], maxB[0], minB[2], maxB[2], 19.8, 3.45, 0.65, greyTile, greyRidge, creamFascia, 0, 112);
  }

  // 3. 学17楼 & 学18楼: central flat solar-panel & equipment deck matching 01-卫星特写!
  if (nodeName === '学17楼' || nodeName === '学18楼') {
    const cx = 0.5 * (minB[0] + maxB[0]);
    const deckRgba = packRGBA(174, 178, 180, 18);
    const panelRgba = packRGBA(46, 72, 104, 80);
    b.addBox(cx - 8.4, 20.0, 116.0, cx + 8.4, 24.35, 159.5, deckRgba, deckRgba, true);
    for (let pz = 119.5; pz <= 155.0; pz += 5.2) {
      b.addBox(cx - 6.6, 24.35, pz, cx - 0.8, 24.75, pz + 3.2, deckRgba, panelRgba, true);
      b.addBox(cx + 0.8, 24.35, pz, cx + 6.6, 24.75, pz + 3.2, deckRgba, panelRgba, true);
    }
  }

  // 4. Heritage Teaching Buildings (教八楼, 教四楼, 教九楼, 教三楼): 3D overhanging celadon-grey hip-and-gable roofs!
  if (HERITAGE_TEACHING_ADD_ROOF.has(nodeName)) {
    b.addHippedRoof(minB[0], maxB[0], minB[2], maxB[2], 19.35, 4.15, 0.88, celadonTile, celadonRidge, ivoryStone, 0, 96);
  }

  // 5. 学八楼 Courtyard White Pergola Corridor & Circular Moon Gate + Motto Plaques (06-Dorm-8.jpg & BNU.mp4 00:54)
  // Spans X in [-443.8, -388.2] at Z = 30.2 (south courtyard mouth of 学8楼, clear 4.6m opening at X = -416.0)
  if (nodeName === '学8楼') {
    const whiteWood = packRGBA(238, 236, 230, 22);
    const whiteTileWall = packRGBA(224, 222, 216, 18);
    const redBrickCap = packRGBA(164, 76, 58, 20);
    const plaqueGold = packRGBA(234, 188, 86, 24);
    const plaqueStroke = packRGBA(78, 44, 26, 26);
    b.addMoonGateScreenZ(-416.0, 30.2, 27.8, 0.48, 3.05, 2.30, whiteTileWall, whiteWood, redBrickCap);
    // White overhead pergola rafters & columns along south face of the courtyard wall (Z = 28.1..30.6)
    for (let px = -442.5; px <= -389.5; px += 4.4) {
      if (Math.abs(px - (-416.0)) < 2.6) continue;
      b.addBox(px - 0.16, 0, 28.2, px + 0.16, 3.22, 28.52, whiteWood, whiteWood, true);
    }
    // Longitudinal pergola beams (split cleanly across the moon gate crown)
    b.addBox(-443.8, 3.16, 28.25, -418.4, 3.38, 28.55, whiteWood, whiteWood);
    b.addBox(-413.6, 3.16, 28.25, -388.2, 3.38, 28.55, whiteWood, whiteWood);
    for (let rx = -443.5; rx <= -388.5; rx += 1.15) {
      const yRafter = Math.abs(rx - (-416.0)) < 2.6 ? 3.56 : 3.36;
      b.addBox(rx - 0.08, yRafter, 27.85, rx + 0.08, yRafter + 0.16, 31.05, whiteWood, whiteWood);
    }
    // 8 motto character plaques ("学 为 人 师" on west wall, "行 为 世 范" on east wall)
    const plaqueXs = [-436.5, -431.5, -426.5, -421.5, -410.5, -405.5, -400.5, -395.5];
    for (const qx of plaqueXs) {
      b.addBox(qx - 0.52, 1.45, 29.88, qx + 0.52, 2.28, 29.96, plaqueStroke, plaqueStroke);
      b.addBox(qx - 0.44, 1.53, 29.84, qx + 0.44, 2.20, 29.90, plaqueGold, plaqueGold);
    }
  }

  // 6. 曦园 Circular Moon Gate & Lattice Windows aligned south of 京师学堂 portal (04-Xiyuan.jpg)
  // Placed at X = -240.0, Z = 196.5 so looking north frames 京师学堂's main entrance & plaque directly!
  if (nodeName === '京师学堂 | 北厅 • 内外承重结构') {
    const greyBrick = packRGBA(146, 148, 152, 16);
    const whiteTrim = packRGBA(232, 232, 228, 20);
    const redAccent = packRGBA(158, 66, 54, 18);
    b.addMoonGateScreenZ(-240.0, 196.5, 5.6, 0.46, 3.15, 1.88, greyBrick, whiteTrim, redAccent);
    // White arched "曦园" crest stone above moon gate
    b.addBox(-241.1, 3.35, 196.20, -238.9, 3.88, 196.80, whiteTrim, whiteTrim);
    // Left & right traditional white lattice window grilles (漏窗) inside the wing walls
    for (const lx of [-243.6, -236.4]) {
      b.addBox(lx - 0.85, 0.95, 196.22, lx + 0.85, 2.55, 196.78, whiteTrim, whiteTrim);
      b.addBox(lx - 0.68, 1.12, 196.20, lx + 0.68, 2.38, 196.80, packRGBA(68, 74, 80, 14), whiteTrim);
      b.addBox(lx - 0.07, 1.12, 196.18, lx + 0.07, 2.38, 196.82, whiteTrim, whiteTrim);
      b.addBox(lx - 0.68, 1.70, 196.18, lx + 0.68, 1.84, 196.82, whiteTrim, whiteTrim);
    }
  }

  // 7. 敬文讲堂 (12-Jingwen.jpg): Modernist vertical ribs, upper waffle clerestory, crimson art grille & west portico stairs!
  if (nodeName === '敬文讲堂') {
    const jwStone = packRGBA(230, 226, 216, 20);
    const jwRecess = packRGBA(84, 88, 92, 16);
    const jwRedArt = packRGBA(198, 36, 34, 28);
    const jwGoldStar = packRGBA(238, 192, 68, 80);
    // Parapet & vertical modernist facade fins along South (Z=241.9) and West (X=-176.4)
    b.addBox(-176.6, 9.8, 241.7, -143.4, 11.2, 272.3, jwStone, packRGBA(202, 200, 194, 18), true);
    for (let fx = -174.5; fx <= -145.5; fx += 3.6) {
      b.addBox(fx - 0.24, 0, 241.55, fx + 0.24, 11.0, 242.0, jwStone, jwStone, true);
      // Upper square waffle clerestory recesses between fins (Y = 7.6..10.3)
      if (fx + 3.2 <= -145.0) {
        for (const wy0 of [7.8, 9.1]) {
          for (const dx of [0.85, 1.85, 2.75]) {
            b.addBox(fx + dx - 0.34, wy0, 241.66, fx + dx + 0.34, wy0 + 0.86, 241.95, jwRecess, jwRecess);
          }
        }
      }
    }
    // Iconic crimson-red vertical art grille installation on SW facade + golden emblem on SE (12-Jingwen.jpg)
    for (let rx = -174.2; rx <= -167.2; rx += 0.58) {
      b.addBox(rx - 0.11, 4.2, 241.36, rx + 0.11, 11.35, 241.56, jwRedArt, jwRedArt);
    }
    b.addBox(-148.6, 7.6, 241.42, -146.8, 9.4, 241.62, jwGoldStar, jwGoldStar);
    // Exterior west stepped grand portico & columns (tucked cleanly within X = [-180.6, -176.4], clear of 京师路 X=-192)
    b.addBox(-180.6, 0, 245.5, -176.4, 4.6, 252.5, jwStone, jwStone, true);
    for (let s = 0; s < 8; s++) {
      const sy1 = (s + 1) * 0.56;
      const sz0 = 242.0 + s * 0.45;
      b.addBox(-180.4, 0, sz0, -176.5, sy1, sz0 + 0.48, jwStone, jwStone, true);
    }
  }

  // 8. 牡丹园 Dark-Green Wooden Wisteria Pergola & Garden Benches (13-Garden.jpg)
  if (nodeName === '牡丹园 | 西侧花架 • 木椽与石柱') {
    const greenWood = packRGBA(36, 78, 56, 22);
    const benchSeat = packRGBA(138, 102, 68, 20);
    const stonePed = packRGBA(178, 182, 184, 140);
    // U-shaped dark-green wooden pergola around north-central Peony Garden plaza (X in [-111, -91], Z in [145, 160])
    const arms = [
      [-111.0, -91.0, 157.4, 160.2], // North arm
      [-111.0, -108.2, 145.5, 157.4], // West arm
      [-93.8, -91.0, 145.5, 157.4]    // East arm
    ];
    for (const [ax0, ax1, az0, az1] of arms) {
      b.addBox(ax0, 2.86, az0, ax1, 3.04, az0 + 0.22, greenWood, greenWood);
      b.addBox(ax0, 2.86, az1 - 0.22, ax1, 3.04, az1, greenWood, greenWood);
      const alongX = (ax1 - ax0) >= (az1 - az0);
      if (alongX) {
        for (let x = ax0 + 0.4; x <= ax1 - 0.3; x += 3.8) {
          b.addBox(x - 0.13, 0, az0, x + 0.13, 2.90, az0 + 0.24, greenWood, greenWood, true);
          b.addBox(x - 0.13, 0, az1 - 0.24, x + 0.13, 2.90, az1, greenWood, greenWood, true);
        }
        for (let x = ax0 - 0.3; x <= ax1 + 0.3; x += 0.95) {
          b.addBox(x - 0.07, 3.04, az0 - 0.35, x + 0.07, 3.18, az1 + 0.35, greenWood, greenWood);
        }
      } else {
        for (let z = az0 + 0.4; z <= az1 - 0.3; z += 3.8) {
          b.addBox(ax0, 0, z - 0.13, ax0 + 0.24, 2.90, z + 0.13, greenWood, greenWood, true);
          b.addBox(ax1 - 0.24, 0, z - 0.13, ax1, 2.90, z + 0.13, greenWood, greenWood, true);
        }
        for (let z = az0 - 0.3; z <= az1 + 0.3; z += 0.95) {
          b.addBox(ax0 - 0.35, 3.04, z - 0.07, ax1 + 0.35, 3.18, z + 0.07, greenWood, greenWood);
        }
      }
    }
    // Central stepped stone pedestal & 4 surrounding wooden benches (13-Garden.jpg)
    b.addBox(-102.4, 0, 150.6, -99.6, 0.26, 153.4, stonePed, stonePed, true);
    b.addBox(-101.8, 0.26, 151.2, -100.2, 0.62, 152.8, stonePed, stonePed, true);
    b.addBox(-101.35, 0.62, 151.65, -100.65, 0.92, 152.35, stonePed, stonePed, true);
    for (const [bx, bz] of [[-105.5, 155.6], [-96.5, 155.6], [-106.8, 150.5], [-95.2, 150.5]]) {
      b.addBox(bx - 0.95, 0.42, bz - 0.28, bx + 0.95, 0.50, bz + 0.28, benchSeat, benchSeat);
      b.addBox(bx - 0.78, 0, bz - 0.20, bx - 0.64, 0.42, bz + 0.20, greenWood, greenWood, true);
      b.addBox(bx + 0.64, 0, bz - 0.20, bx + 0.78, 0.42, bz + 0.20, greenWood, greenWood, true);
    }
  }

  // 9. 北师报亭 (14-Kiosk.jpg & B/07-北师报亭): Dark-grey gable-roof kiosk with warm counter window & crimson fascia
  // Placed cleanly on paved plaza corner east of 京师路 (X in [-185.4, -181.4], Z in [89.2, 91.9])
  if (nodeName === '教九楼') {
    const kioskBody = packRGBA(64, 68, 74, 20);
    const kioskRoof = packRGBA(48, 52, 58, 24);
    const kioskTrim = packRGBA(198, 202, 206, 22);
    const kioskSign = packRGBA(192, 42, 36, 26);
    const kioskGlow = packRGBA(252, 214, 146, 252);
    b.addBox(-185.4, 0, 89.2, -181.4, 2.55, 91.9, kioskBody, kioskRoof, true);
    b.addHippedRoof(-185.4, -181.4, 89.2, 91.9, 2.55, 0.78, 0.36, kioskRoof, kioskTrim, kioskTrim, 0, 96);
    // Warm illuminated magazine counter window facing West toward 京师路
    b.addBox(-185.48, 0.92, 89.65, -185.38, 2.10, 91.45, kioskGlow, kioskGlow);
    b.addBox(-185.68, 0.84, 89.55, -185.40, 0.93, 91.55, kioskTrim, kioskTrim);
    // Crimson "北师报亭" signboard above counter
    b.addBox(-185.54, 2.16, 89.60, -185.40, 2.48, 91.50, kioskSign, kioskSign);
  }

  // 10. 邱季端体育馆: Central Rectangular Blue-Glass Atrium Skylight & Ribbed East Annex Roof (01-卫星特写)
  if (nodeName === '邱季端 • 主副馆内层及屋面') {
    const skyGlass = packRGBA(92, 152, 196, 96);
    const skyFrame = packRGBA(218, 224, 228, 80);
    b.addBox(-447.5, 24.1, 123.0, -417.5, 25.5, 147.0, skyFrame, skyGlass, true);
    for (let sx = -445.0; sx <= -420.0; sx += 3.5) {
      b.addBox(sx - 0.14, 25.48, 122.8, sx + 0.14, 25.68, 147.2, skyFrame, skyFrame);
    }
    // East annex louvered silver canopy ribs (X in [-400.5, -368.0], Z in [102.5, 154.0])
    for (let lx = -399.5; lx <= -387.5; lx += 1.6) {
      b.addBox(lx - 0.22, 23.85, 102.5, lx + 0.22, 24.25, 154.0, skyFrame, skyFrame);
    }
  }

  // 11. 京师大厦: Clean 45°-Angled Stepped Atrium Skylight Crown matching 02-卫星特写 SE corner!
  if (nodeName === '京师大厦 | 客房') {
    const champagne = packRGBA(228, 206, 172, 26);
    const atriumGlass = packRGBA(112, 166, 204, 96);
    const angle = -Math.PI / 4;
    b.addRotatedBoxY(103.5, 55.4, 57.6, 11.0, 22.0, 8.8, angle, champagne, packRGBA(216, 214, 208, 24));
    b.addRotatedBoxY(103.5, 57.5, 59.0, 11.0, 16.5, 4.4, angle, packRGBA(210, 216, 220, 80), atriumGlass);
  }

  // 12. 后主楼 99m High-Rise Tower (library.glb 教研区): Add lit evening windows & subtle crown beacon trim
  // so the 99m twin towers rise visibly behind 前主楼 at night (Cover.jpg & 18-Dusk.jpg)!
  if (nodeName === '教研区 / 楼板、核心筒与出挑底板') {
    for (let floor = 0; floor < 13; floor++) {
      const y0 = 38.0 + floor * 3.6;
      const y1 = y0 + 2.1;
      for (let col = -7; col <= 7; col++) {
        if (col === 0) continue;
        const x0 = col * 4.2 - 1.35;
        const x1 = col * 4.2 + 1.35;
        b.addFacadeWindowZ(x0, x1, y0, y1, 254.52, false, 96);
        b.addFacadeWindowZ(x0, x1, y0, y1, 282.48, true, 96);
      }
    }
    // Twin tower rooftop warm architectural cornice strip at Y = 97.6..98.8m
    const crownGlow = packRGBA(236, 216, 172, 252);
    b.addBox(-26.8, 97.8, 251.55, -13.2, 98.5, 251.85, crownGlow, crownGlow);
    b.addBox(13.2, 97.8, 251.55, 26.8, 98.5, 251.85, crownGlow, crownGlow);
  }

  const part = b.toPart();
  if (part) parts.push(part);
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

    // Pre-pass: exact node world bounding box so architectural procedural trim & roofs fit 1:1
    for (const p of meshDef.primitives) {
      if (p.attributes.POSITION === undefined || p.indices === undefined) continue;
      const pos = getArray(p.attributes.POSITION);
      const idx = getArray(p.indices);
      for (let i = 0; i < idx.length; i++) {
        const a = idx[i] * 3;
        const rp = rotateVec(rot, pos[a] * sx, pos[a + 1] * sy, pos[a + 2] * sz);
        const vx = rp[0] + tx, vy = rp[1] + ty, vz = -rp[2] - tz;
        if (Number.isFinite(vx)) { if (vx < min[0]) min[0] = vx; if (vx > max[0]) max[0] = vx; }
        if (Number.isFinite(vy)) { if (vy < min[1]) min[1] = vy; if (vy > max[1]) max[1] = vy; }
        if (Number.isFinite(vz)) { if (vz < min[2]) min[2] = vz; if (vz > max[2]) max[2] = vz; }
      }
    }
    if (max[0] < MIN_X || min[0] > MAX_X || min[2] > MAX_Z || max[2] < MIN_Z) return;

    const parts = [];
    for (const p of meshDef.primitives) {
      if (p.attributes.POSITION === undefined || p.attributes.NORMAL === undefined || p.indices === undefined) continue;
      const pos = getArray(p.attributes.POSITION);
      const nor = getArray(p.attributes.NORMAL);
      const idx = getArray(p.indices);
      const m = d.materials ? d.materials[p.material] : null;
      const mName = m ? (m.name || '') : '';
      const pbr = (m && m.pbrMetallicRoughness) ? m.pbrMetallicRoughness : {};
      const baseCol = pbr.baseColorFactor || [0.7, 0.7, 0.7];
      const tag = materialTag(m, name, nodeName);
      const rgb = [0, 1, 2].map(ci => Math.round(255 * Math.pow(Math.min(1, Math.max(0, baseCol[ci])), 1 / 2.2)));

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
          }
          const rgba = calibrateVertexRGBA(rgb, tag, mName, name, nodeName, V[0], V[1], V[2], V[4], min, max);
          verts.writeUInt32LE(rgba, o * 28 + 24);
        }
        inds.writeUInt32LE(o, (i + (i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : -1)) * 4);
      }
      parts.push([verts.slice(0, ids.size * 28), inds]);
    }
    if (parts.length === 0) return;

    // Append 3D architectural roofs, skylights, pergolas, moon gates & landmark enhancements in-place!
    appendNodeEnhancements(parts, name, nodeName, min, max);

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
      let protoTris = 0;
      for (const p of meshDef.primitives) if (p.indices !== undefined) protoTris += d.accessors[p.indices].count / 3;
      if (name === 'life' && protoTris > 1200) continue;
      const attrs = inst.attributes || {};
      const trns = attrs.TRANSLATION !== undefined ? getArray(attrs.TRANSLATION) : null;
      const rots = attrs.ROTATION !== undefined ? getArray(attrs.ROTATION) : null;
      const scls = attrs.SCALE !== undefined ? getArray(attrs.SCALE) : null;
      if (!trns) continue;
      const count = trns.length / 3;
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
