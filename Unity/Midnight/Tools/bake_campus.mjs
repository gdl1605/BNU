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
  addFacadeWindowX(z0, z1, y0, y1, x, faceEast, tag = 96) {
    const rgba = packRGBA(46, 62, 74, tag);
    if (faceEast) {
      this.addQuad([x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1], rgba);
    } else {
      this.addQuad([x, y0, z1], [x, y1, z1], [x, y1, z0], [x, y0, z0], rgba);
    }
  }
  addWindowRowZ(x0, x1, y0, y1, z, faceNorth, cols, pad = 0.42, tag = 96) {
    const step = (x1 - x0) / cols;
    for (let i = 0; i < cols; i++) {
      const wx0 = x0 + i * step + pad, wx1 = x0 + (i + 1) * step - pad;
      if (wx1 - wx0 > 0.3) this.addFacadeWindowZ(wx0, wx1, y0, y1, z, faceNorth, tag);
    }
  }
  addWindowRowX(z0, z1, y0, y1, x, faceEast, cols, pad = 0.42, tag = 96) {
    const step = (z1 - z0) / cols;
    for (let i = 0; i < cols; i++) {
      const wz0 = z0 + i * step + pad, wz1 = z0 + (i + 1) * step - pad;
      if (wz1 - wz0 > 0.3) this.addFacadeWindowX(wz0, wz1, y0, y1, x, faceEast, tag);
    }
  }
  // Double-pitched East-West gable roof (ridge along X) with triangular brick gable walls at X=x0 & X=x1!
  addGableRoofEW(x0, x1, z0, z1, yBase, rise, overhang, roofRgba, ridgeRgba, fasciaRgba, gableWallRgba) {
    const cz = 0.5 * (z0 + z1);
    const yTop = yBase + rise;
    const ax0 = x0 - overhang, ax1 = x1 + overhang;
    const az0 = z0 - overhang, az1 = z1 + overhang;
    // Triangular solid gable walls at West (-X) & East (+X)
    this.addTri([x0, yBase, z1], [x0, yTop, cz], [x0, yBase, z0], gableWallRgba);
    this.addTri([x1, yBase, z0], [x1, yTop, cz], [x1, yBase, z1], gableWallRgba);
    // Overhanging South & North roof slopes
    this.addQuad([ax0, yBase - 0.18, az0], [ax0, yTop, cz], [ax1, yTop, cz], [ax1, yBase - 0.18, az0], roofRgba);
    this.addQuad([ax1, yBase - 0.18, az1], [ax1, yTop, cz], [ax0, yTop, cz], [ax0, yBase - 0.18, az1], roofRgba);
    // White raking gable bargeboards & horizontal eave fascia
    this.addBox(ax0, yBase - 0.42, az0, ax1, yBase - 0.16, az0 + 0.32, fasciaRgba, fasciaRgba);
    this.addBox(ax0, yBase - 0.42, az1 - 0.32, ax1, yBase - 0.16, az1, fasciaRgba, fasciaRgba);
    this.addQuad([ax0, yBase - 0.36, az1], [ax0, yTop + 0.14, cz], [ax0, yTop - 0.14, cz], [ax0, yBase - 0.58, az1], fasciaRgba);
    this.addQuad([ax0, yTop + 0.14, cz], [ax0, yBase - 0.36, az0], [ax0, yBase - 0.58, az0], [ax0, yTop - 0.14, cz], fasciaRgba);
    this.addQuad([ax1, yBase - 0.36, az0], [ax1, yTop + 0.14, cz], [ax1, yTop - 0.14, cz], [ax1, yBase - 0.58, az0], fasciaRgba);
    this.addQuad([ax1, yTop + 0.14, cz], [ax1, yBase - 0.36, az1], [ax1, yBase - 0.58, az1], [ax1, yTop - 0.14, cz], fasciaRgba);
    this.addBox(ax0 - 0.08, yTop - 0.10, cz - 0.24, ax1 + 0.08, yTop + 0.20, cz + 0.24, ridgeRgba, ridgeRgba, true);
  }
  // Sculpted 5x5 Chinese calligraphy character relief (proud 3D strokes on Z or X plane!)
  addCharReliefZ(cx, cy, z, faceNorth, size, rgba, pattern) {
    const step = size / 5;
    const z0 = faceNorth ? z : z - 0.08, z1 = faceNorth ? z + 0.08 : z;
    for (let r = 0; r < 5; r++) {
      const row = pattern[r];
      for (let c = 0; c < 5; c++) {
        if (row[c] !== '#') continue;
        const x0 = cx - size * 0.5 + (faceNorth ? (4 - c) : c) * step;
        const y0 = cy + size * 0.5 - (r + 1) * step;
        this.addBox(x0, y0, z0, x0 + step * 0.94, y0 + step * 0.94, z1, rgba, rgba);
      }
    }
  }
  addCharReliefX(cz, cy, x, faceEast, size, rgba, pattern) {
    const step = size / 5;
    const x0 = faceEast ? x : x - 0.08, x1 = faceEast ? x + 0.08 : x;
    for (let r = 0; r < 5; r++) {
      const row = pattern[r];
      for (let c = 0; c < 5; c++) {
        if (row[c] !== '#') continue;
        const z0 = cz - size * 0.5 + (faceEast ? c : (4 - c)) * step;
        const y0 = cy + size * 0.5 - (r + 1) * step;
        this.addBox(x0, y0, z0, x1, y0 + step * 0.94, z0 + step * 0.94, rgba, rgba);
      }
    }
  }
  // Smooth semicircular round-arch floor-to-ceiling window/door bay along Z (for 学三食堂 & 教工之家, 019.jpeg)
  addRoundArchBayZ(cx, z, faceNorth, halfW, rectH, archR, wallRgba, frameRgba, glassRgba) {
    const d = faceNorth ? 0.05 : -0.05;
    const d2 = faceNorth ? 0.09 : -0.09;
    // Lower rectangular glass & dark mullions
    this.addFacadeWindowZ(cx - halfW + 0.14, cx + halfW - 0.14, 0.25, rectH, z + d, faceNorth, 96);
    this.addBox(cx - halfW, 0.18, Math.min(z, z + d2), cx - halfW + 0.16, rectH, Math.max(z, z + d2), frameRgba, frameRgba, true);
    this.addBox(cx + halfW - 0.16, 0.18, Math.min(z, z + d2), cx + halfW, rectH, Math.max(z, z + d2), frameRgba, frameRgba, true);
    this.addBox(cx - halfW, rectH - 0.14, Math.min(z, z + d2), cx + halfW, rectH + 0.04, Math.max(z, z + d2), frameRgba, frameRgba);
    // Semicircular fanlight arch + dark radial arch ring
    const segs = 12;
    for (let s = 0; s < segs; s++) {
      const a0 = (Math.PI * s) / segs, a1 = (Math.PI * (s + 1)) / segs;
      const x0 = cx + Math.cos(a0) * (archR - 0.14), y0 = rectH + Math.sin(a0) * (archR - 0.14);
      const x1 = cx + Math.cos(a1) * (archR - 0.14), y1 = rectH + Math.sin(a1) * (archR - 0.14);
      const ox0 = cx + Math.cos(a0) * archR, oy0 = rectH + Math.sin(a0) * archR;
      const ox1 = cx + Math.cos(a1) * archR, oy1 = rectH + Math.sin(a1) * archR;
      if (faceNorth) {
        this.addTri([cx, rectH, z + d], [x1, y1, z + d], [x0, y0, z + d], glassRgba);
        this.addQuad([x0, y0, z + d2], [x1, y1, z + d2], [ox1, oy1, z + d2], [ox0, oy0, z + d2], frameRgba);
      } else {
        this.addTri([cx, rectH, z + d], [x0, y0, z + d], [x1, y1, z + d], glassRgba);
        this.addQuad([x1, y1, z + d2], [x0, y0, z + d2], [ox0, oy0, z + d2], [ox1, oy1, z + d2], frameRgba);
      }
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

// Campus dining halls & supermarkets completely rebuilt from 4K satellite footprints + real BNU exterior photos!
const REPLACED_DINING_NODES = new Set([
  '新乐群食堂', '锅炉房南站', '学五学八食堂', '学子超市', '澡堂',
  '职工食堂', '实习餐厅', '三食堂', '物美超市', '留学生食堂'
]);

function buildReplacedDiningNode(nodeName) {
  const b = new ArchBuilder();
  const plinth = packRGBA(118, 122, 126, 16);
  const whiteTrim = packRGBA(236, 234, 226, 20);
  const pureWhite = packRGBA(240, 242, 244, 22);
  const lightDeck = packRGBA(188, 192, 196, 20);
  const silverDeck = packRGBA(206, 212, 218, 24);
  const darkFrame = packRGBA(46, 52, 58, 28);
  const warmGlow = packRGBA(250, 214, 146, 252);
  const glassLit = packRGBA(78, 112, 134, 96);

  // 5x5 stroke bitmaps for iconic BNU cafeteria calligraphy signage
  const GLYPHS = {
    xin:  ['##.##', '#####', '##.#.', '.###.', '#.#.#'],
    le:   ['#.###', '#####', '..#..', '#####', '.#.#.'],
    qun:  ['#####', '..#.#', '#####', '#.#.#', '#####'],
    shi:  ['..#..', '.###.', '#####', '.###.', '.#.##'],
    tang: ['..#..', '#####', '.###.', '..#..', '#####'],
    xue:  ['.#.#.', '#####', '..#..', '#####', '..#..'],
    wu:   ['#####', '..#..', '.###.', '..#.#', '#####'],
    jiao: ['.#..#', '#####', '.#.#.', '..#..', '#..##'],
    gong: ['#####', '..#..', '..#..', '..#..', '#####'],
    zhi:  ['..#..', '#####', '...#.', '.#...', '#####'],
    jia:  ['..#..', '#####', '.###.', '#.##.', '.#..#']
  };

  // 1. 新乐群食堂 (002.jpeg & iso_26.jpg & SW Satellite):
  //    North-South 4-story terracotta-red modern dining complex with N-S silver clerestory spine,
  //    recessed 2-story glass curtain atrium, triangular space-frame glass canopy, "新樂羣食堂" windbreak vestibule,
  //    twin granite entrance stairs flanking 3-tier timber flowerbed, and golden "新樂羣" wing signage!
  if (nodeName === '新乐群食堂') {
    const redWall = packRGBA(168, 70, 58, 16);
    const signRed = packRGBA(214, 30, 26, 30);
    const goldSign = packRGBA(242, 198, 72, 80);
    const trussSilver = packRGBA(232, 236, 240, 80);
    const canopyGlass = packRGBA(146, 192, 216, 96);
    const woodBed = packRGBA(146, 84, 52, 18);
    const foliage = packRGBA(68, 124, 62, 240);

    // Main N-S lower 3-story crimson mass (X in [-625.5, -594.5], Z in [-12.5, 54.6])
    b.addBox(-625.5, 0, -12.5, -594.5, 0.85, 54.6, plinth, plinth, true);
    b.addBox(-625.5, 0.85, -12.5, -594.5, 11.2, 54.6, redWall, lightDeck, true);
    // Northern West-projecting L-head matching real satellite footprint (X in [-635.5, -625.5], Z in [38.5, 51.5])
    b.addBox(-635.5, 0, 38.5, -625.5, 0.85, 51.5, plinth, plinth, true);
    b.addBox(-635.5, 0.85, 38.5, -625.5, 11.2, 51.5, redWall, lightDeck, true);
    b.addBox(-635.7, 11.2, 38.3, -625.3, 11.55, 51.7, whiteTrim, lightDeck);
    // Setback white 4th-floor clerestory & N-S silver skylight ridge spine (iso_26.jpg + satellite)
    b.addBox(-623.0, 11.2, -9.5, -597.0, 14.4, 51.5, whiteTrim, lightDeck, true);
    b.addGableRoofEW(-615.5, -604.5, -8.5, 50.5, 14.4, 1.35, 0.35, silverDeck, trussSilver, whiteTrim, whiteTrim);
    // 3F continuous silver-white aluminum horizontal cornice beam (002.jpeg)
    b.addBox(-625.75, 10.65, -12.7, -594.25, 11.05, 54.8, trussSilver, trussSilver);

    // North Main Entrance (002.jpeg): Twin projecting red 4-story corner towers framing recessed glass hall
    b.addBox(-625.5, 0, 52.5, -619.0, 14.8, 56.2, redWall, lightDeck, true);
    b.addBox(-601.0, 0, 52.5, -594.5, 14.8, 56.2, redWall, lightDeck, true);
    b.addBox(-619.0, 11.2, 51.5, -601.0, 14.1, 54.6, redWall, whiteTrim, true);
    // Tower 4F windows & recessed 4F 4-window row (002.jpeg)
    b.addWindowRowZ(-625.0, -619.4, 11.6, 13.7, 56.24, true, 2, 0.45, 96);
    b.addWindowRowZ(-600.6, -595.0, 11.6, 13.7, 56.24, true, 2, 0.45, 96);
    b.addWindowRowZ(-618.2, -601.8, 11.5, 13.4, 54.64, true, 4, 0.55, 96);

    // Recessed 2-story dark-framed glass curtain hall (X in [-619.0, -601.0], Y in [0.95, 7.75], Z = 54.65)
    b.addBox(-619.0, 0.9, 54.45, -601.0, 7.85, 54.65, darkFrame, darkFrame, true);
    for (const fy of [[1.15, 4.15], [4.45, 7.55]]) {
      b.addWindowRowZ(-618.7, -613.3, fy[0], fy[1], 54.68, true, 2, 0.22, 96);
      b.addWindowRowZ(-612.5, -607.5, fy[0], fy[1], 54.68, true, 2, 0.22, 96);
      b.addWindowRowZ(-606.7, -601.3, fy[0], fy[1], 54.68, true, 2, 0.22, 96);
    }
    // Two granite structural piers inside the glass curtain wall (002.jpeg)
    b.addBox(-613.25, 0.9, 54.5, -612.55, 7.85, 54.82, packRGBA(142, 122, 116, 22), whiteTrim, true);
    b.addBox(-607.45, 0.9, 54.5, -606.75, 7.85, 54.82, packRGBA(142, 122, 116, 22), whiteTrim, true);

    // 3D Silver-White Triangular Space-Frame Glass Canopy + 4 angled tie-rods (002.jpeg!)
    b.addBox(-619.8, 8.05, 54.6, -600.2, 8.20, 58.6, trussSilver, canopyGlass);
    for (let tx = -619.4; tx <= -600.5; tx += 2.15) {
      b.addBox(tx - 0.07, 7.72, 54.6, tx + 0.07, 8.05, 58.55, trussSilver, trussSilver);
    }
    for (const tz of [55.2, 56.8, 58.4]) {
      b.addBox(-619.8, 7.72, tz - 0.07, -600.2, 7.88, tz + 0.07, trussSilver, trussSilver);
    }
    for (const rx of [-616.8, -612.8, -607.2, -603.2]) {
      b.addQuad([rx - 0.06, 10.65, 54.65], [rx + 0.06, 10.65, 54.65], [rx + 0.06, 8.18, 57.6], [rx - 0.06, 8.18, 57.6], darkFrame);
    }

    // Projecting Glass Windbreak Vestibule (避风阁) + Warmly Backlit White Signboard & Red Calligraphy "新樂羣食堂" (002.jpeg)
    b.addBox(-614.2, 0.92, 54.65, -605.8, 4.18, 57.55, darkFrame, whiteTrim, true);
    b.addWindowRowZ(-613.9, -606.1, 1.05, 4.02, 57.59, true, 4, 0.16, 96);
    b.addBox(-614.35, 4.18, 54.65, -605.65, 5.42, 57.68, pureWhite, pureWhite);
    b.addBox(-614.25, 4.26, 57.66, -605.75, 5.34, 57.73, warmGlow, warmGlow);
    const xlqChars = [GLYPHS.xin, GLYPHS.le, GLYPHS.qun, GLYPHS.shi, GLYPHS.tang];
    for (let ci = 0; ci < 5; ci++) {
      // Facing North (+Z): left-to-right from viewer looking South is East-to-West (-607 -> -613)!
      const cx = -607.0 - ci * 1.50;
      b.addCharReliefZ(cx, 4.80, 57.73, true, 0.86, signRed, xlqChars[ci]);
    }

    // Twin Granite Staircases + White Sloped Cheek Walls + Central 3-Tier Timber Flowerbed (002.jpeg!)
    for (const [sx0, sx1] of [[-618.8, -614.3], [-605.7, -601.2]]) {
      for (let st = 0; st < 5; st++) {
        b.addBox(sx0, 0, 55.6 + st * 0.72, sx1, (5 - st) * 0.185, 56.35 + st * 0.72, packRGBA(198, 200, 198, 18), packRGBA(214, 216, 214, 18), true);
      }
      b.addBox(sx0 - 0.20, 0, 55.6, sx0 + 0.06, 1.35, 59.2, pureWhite, pureWhite, true);
      b.addBox(sx1 - 0.06, 0, 55.6, sx1 + 0.20, 1.35, 59.2, pureWhite, pureWhite, true);
    }
    for (let tier = 0; tier < 3; tier++) {
      const tz0 = 57.55 + tier * 0.65, tz1 = tz0 + 0.68, ty1 = 0.92 - tier * 0.24;
      b.addBox(-614.2, 0, tz0, -605.8, ty1, tz1, woodBed, woodBed, true);
      for (let px = -613.5; px <= -606.5; px += 1.15) {
        const bushCol = (Math.round(px * 3 + tier) % 2 === 0) ? foliage : packRGBA(186, 116, 52, 240);
        b.addBox(px - 0.28, ty1, tz0 + 0.14, px + 0.28, ty1 + 0.36, tz1 - 0.14, bushCol, bushCol, true);
      }
    }

    // East, West & South multi-story dining windows + East Food-Street Canopy + Golden "新 樂 羣" Signage (iso_26.jpg)
    for (const fy of [[1.3, 3.4], [4.5, 6.7], [7.8, 10.0]]) {
      b.addWindowRowX(-10.5, 50.5, fy[0], fy[1], -594.46, true, 13, 0.55, 96);
      b.addWindowRowX(-10.5, 36.5, fy[0], fy[1], -625.54, false, 10, 0.55, 96);
      b.addWindowRowZ(-623.5, -596.5, fy[0], fy[1], -12.54, false, 6, 0.55, 96);
    }
    b.addWindowRowX(-8.0, 48.0, 11.8, 13.7, -596.96, true, 12, 0.55, 96);
    b.addWindowRowX(-8.0, 48.0, 11.8, 13.7, -623.04, false, 12, 0.55, 96);
    // East entrance canopy facing 学五食堂 food street + 3 large gold calligraphy reliefs "新 樂 羣"
    b.addBox(-594.5, 3.9, 15.5, -592.4, 4.3, 25.5, trussSilver, canopyGlass);
    b.addBox(-594.5, 0.9, 16.5, -593.5, 3.9, 24.5, darkFrame, darkFrame, true);
    for (let gi = 0; gi < 3; gi++) {
      const gz = 35.5 + gi * 4.2;
      b.addBox(-594.48, 7.3, gz - 0.85, -594.34, 9.2, gz + 0.85, goldSign, goldSign);
    }
    return b.toPart();
  }

  // 2. 锅炉房南站 -> 中水站 (160.jpeg): compact west utility pavilion clear of X=-644 walk & N-S 新乐群食堂
  if (nodeName === '锅炉房南站') {
    const wall = packRGBA(206, 204, 198, 16);
    const redBand = packRGBA(168, 72, 60, 18);
    b.addBox(-639.5, 0, 12.0, -630.0, 5.8, 26.5, wall, lightDeck, true);
    b.addBox(-639.7, 5.6, 11.8, -629.8, 6.15, 26.7, redBand, silverDeck);
    b.addWindowRowX(13.5, 25.0, 1.8, 3.8, -629.96, true, 3, 0.45, 96);
    return b.toPart();
  }

  // 3. 学五食堂 (South) + 10m Open Courtyard Walk + 清真食堂/学八食堂 (North) (iso_24.jpg, 063.jpg, 053.png & Satellite!)
  if (nodeName === '学五学八食堂') {
    const xue5Red = packRGBA(174, 66, 54, 16);
    const darkGranite = packRGBA(52, 54, 60, 26);
    const signRed = packRGBA(226, 38, 32, 252);
    const signBlue = packRGBA(36, 72, 146, 24);
    const menuBrown = packRGBA(92, 52, 34, 20);
    const vestRed = packRGBA(198, 44, 38, 20);

    // --- A. South Building: 学五食堂 (X in [-578.0, -522.5], Z in [-12.5, 23.5], Y = 0..12.6m) ---
    b.addBox(-578.0, 0, -12.5, -522.5, 4.15, 23.5, darkGranite, lightDeck, true);
    b.addBox(-578.0, 4.15, -12.5, -522.5, 12.35, 23.5, xue5Red, lightDeck, true);
    // Crisp white horizontal ribbon-window frames on 2F & 3F (iso_24.jpg!)
    for (const [wy0, wy1] of [[5.35, 7.95], [9.05, 11.45]]) {
      b.addBox(-578.18, wy0 - 0.16, -12.68, -522.32, wy1 + 0.16, 23.68, pureWhite, lightDeck, true);
      b.addWindowRowZ(-576.8, -523.7, wy0, wy1, 23.72, true, 12, 0.24, 96);
      b.addWindowRowZ(-576.8, -523.7, wy0, wy1, -12.72, false, 12, 0.24, 96);
      b.addWindowRowX(-11.3, 22.3, wy0, wy1, -578.22, false, 8, 0.24, 96);
      b.addWindowRowX(-11.3, 22.3, wy0, wy1, -522.28, true, 8, 0.24, 96);
    }
    b.addBox(-578.3, 12.25, -12.8, -522.2, 12.75, 23.8, whiteTrim, lightDeck);
    // Satellite rooftop clerestory & HVAC mechanical penthouse on west half of 学五食堂
    b.addBox(-574.5, 12.75, -6.0, -562.5, 15.1, 16.5, whiteTrim, silverDeck, true);
    b.addWindowRowX(-4.5, 15.0, 13.2, 14.6, -562.46, true, 4, 0.4, 96);
    for (const hz of [-2.0, 4.5, 11.0]) {
      b.addBox(-556.0, 12.75, hz, -551.5, 14.0, hz + 3.2, silverDeck, silverDeck, true);
    }

    // 1F warm glowing dining hall glass & signature red windbreak porches (iso_24.jpg) on North courtyard face
    b.addWindowRowZ(-574.5, -525.5, 1.05, 3.65, 23.54, true, 9, 0.45, 96);
    b.addWindowRowZ(-574.5, -525.5, 1.05, 3.65, -12.54, false, 9, 0.45, 96);
    for (const vx of [-566.0, -542.0]) {
      b.addBox(vx - 2.6, 0, 23.5, vx + 2.6, 3.05, 25.1, vestRed, vestRed, true);
    }
    // Iconic Black-Granite & Champagne-Stone Corner Pillars with 4 Vertical Red 3D Characters "学 五 食 堂" (063.jpg & iso_24.jpg!)
    const x5Red = packRGBA(218, 30, 26, 30);
    const x5Stone = packRGBA(206, 188, 162, 24);
    const x5Chars = [GLYPHS.xue, GLYPHS.wu, GLYPHS.shi, GLYPHS.tang];
    for (const [px, pz, faceN] of [[-578.0, 23.5, true], [-578.0, -12.5, false]]) {
      b.addBox(px - 0.35, 0, pz - 0.9, px + 1.45, 4.25, pz + 0.9, darkGranite, darkGranite, true);
      b.addBox(px - 0.38, 0.85, pz - 0.62, px - 0.32, 3.95, pz + 0.62, x5Stone, x5Stone);
      b.addBox(px - 0.42, 3.95, pz - 0.66, px - 0.28, 4.08, pz + 0.66, warmGlow, warmGlow);
      for (let ci = 0; ci < 4; ci++) {
        const cy = 3.45 - ci * 0.74;
        b.addCharReliefZ(px + 0.58, cy, pz + (faceN ? 0.91 : -0.91), faceN, 0.62, x5Red, x5Chars[ci]);
        b.addCharReliefX(pz, cy, px - 0.38, false, 0.62, x5Red, x5Chars[ci]);
      }
    }

    // Famous West Street-Side Snack Windows (052.png & 053.png: 炸串·铁板串·抄手·云吞 facing 新乐群!)
    b.addBox(-579.55, 0, -3.0, -578.0, 3.55, 18.5, packRGBA(210, 214, 216, 80), silverDeck, true);
    // Warm lit takeout food counters (tag=252) + stainless counter ledge
    for (const [sz0, sz1] of [[-2.0, 6.2], [9.2, 17.5]]) {
      b.addBox(-579.60, 1.05, sz0, -579.50, 2.35, sz1, warmGlow, warmGlow);
      b.addBox(-579.80, 0.94, sz0 - 0.15, -579.52, 1.05, sz1 + 0.15, silverDeck, silverDeck);
      b.addBox(-579.62, 2.40, sz0, -579.50, 3.35, sz1, menuBrown, menuBrown);
    }
    // Royal-blue "学五食堂" middle vertical signboard (053.png!) + mint-and-white striped awning
    b.addBox(-579.64, 2.25, 6.35, -579.50, 3.42, 9.05, signBlue, signBlue);
    b.addBox(-579.68, 2.48, 6.70, -579.54, 3.22, 8.70, pureWhite, pureWhite);
    for (let az = -3.0; az < 18.2; az += 0.9) {
      const stripe = (Math.round(az * 1.2) % 2 === 0) ? packRGBA(126, 186, 168, 20) : pureWhite;
      b.addQuad([-579.55, 3.48, az], [-579.55, 3.48, az + 0.9], [-580.02, 3.12, az + 0.9], [-580.02, 3.12, az], stripe);
    }

    // --- B. North Building: 清真食堂 / 学八食堂 (X in [-562.5, -522.5], Z in [33.5, 58.5], Y = 0..11.2m) ---
    const halalCream = packRGBA(230, 224, 210, 18);
    const halalJade = packRGBA(26, 114, 78, 24);
    const halalGold = packRGBA(240, 202, 88, 80);
    b.addBox(-562.5, 0, 33.5, -522.5, 0.85, 58.5, plinth, plinth, true);
    b.addBox(-562.5, 0.85, 33.5, -522.5, 10.8, 58.5, halalCream, lightDeck, true);
    b.addBox(-562.75, 10.4, 33.25, -522.25, 11.2, 58.75, halalJade, silverDeck);
    b.addBox(-562.80, 11.2, 33.20, -522.20, 11.48, 58.80, halalGold, silverDeck);
    for (const [wy0, wy1] of [[1.3, 3.6], [4.6, 6.9], [7.8, 9.8]]) {
      b.addWindowRowZ(-560.5, -524.5, wy0, wy1, 33.46, false, 8, 0.45, 96);
      b.addWindowRowZ(-560.5, -524.5, wy0, wy1, 58.54, true, 8, 0.45, 96);
      b.addWindowRowX(35.0, 57.0, wy0, wy1, -562.54, false, 5, 0.45, 96);
      b.addWindowRowX(35.0, 57.0, wy0, wy1, -522.46, true, 5, 0.45, 96);
    }
    // West & South 3-arch ethnic风味 entrance canopy & jade-green "清真食堂" plaque
    b.addBox(-564.3, 0, 41.5, -562.5, 4.6, 50.5, pureWhite, halalJade, true);
    b.addBox(-564.45, 3.65, 42.2, -564.25, 4.45, 49.8, halalJade, halalJade);
    for (let ci = 0; ci < 4; ci++) {
      const cz = 43.3 + ci * 1.8;
      b.addBox(-564.52, 3.85, cz - 0.35, -564.32, 4.28, cz + 0.35, halalGold, halalGold);
    }
    b.addBox(-547.5, 3.65, 32.3, -537.5, 4.45, 33.5, halalJade, halalJade);
    for (let ci = 0; ci < 4; ci++) {
      const cx = -545.8 + ci * 2.2;
      b.addBox(cx - 0.42, 3.85, 32.22, cx + 0.42, 4.28, 32.34, halalGold, halalGold);
    }
    return b.toPart();
  }

  // 4. 学子超市 (iso_27.jpg: 2-story grey-stone & terracotta trim + wide royal-blue "北京师范大学学子超市" fascia)
  if (nodeName === '学子超市') {
    const stoneWall = packRGBA(206, 210, 214, 18);
    const redTrim = packRGBA(172, 72, 58, 18);
    const martBlue = packRGBA(34, 84, 174, 24);
    const martGreen = packRGBA(42, 146, 86, 22);
    b.addBox(-518.0, 0, 36.5, -492.0, 8.9, 60.0, stoneWall, lightDeck, true);
    b.addBox(-518.25, 8.6, 36.25, -491.75, 9.25, 60.25, redTrim, silverDeck);
    // 2F windows
    b.addWindowRowX(38.0, 58.5, 5.2, 7.6, -518.04, false, 5, 0.45, 96);
    b.addWindowRowZ(-516.5, -493.5, 5.2, 7.6, 60.04, true, 5, 0.45, 96);
    b.addWindowRowZ(-516.5, -493.5, 5.2, 7.6, 36.46, false, 5, 0.45, 96);
    // 1F glowing supermarket storefront + green trim + wide royal-blue signboard (iso_27.jpg!)
    b.addWindowRowX(38.5, 58.0, 0.8, 3.3, -518.04, false, 4, 0.3, 96);
    b.addWindowRowZ(-516.0, -494.0, 0.8, 3.3, 60.04, true, 4, 0.3, 96);
    b.addBox(-518.85, 3.35, 38.0, -518.0, 3.62, 58.5, martGreen, martGreen);
    b.addBox(-518.75, 3.62, 38.0, -518.0, 4.78, 58.5, martBlue, martBlue);
    for (let z = 39.8; z <= 56.6; z += 2.1) {
      b.addBox(-518.84, 3.92, z - 0.55, -518.70, 4.48, z + 0.55, pureWhite, pureWhite);
    }
    b.addBox(-516.0, 3.62, 60.0, -494.0, 4.78, 60.65, martBlue, martBlue);
    for (let x = -514.2; x <= -495.8; x += 2.3) {
      b.addBox(x - 0.6, 3.92, 60.62, x + 0.6, 4.48, 60.76, pureWhite, pureWhite);
    }
    return b.toPart();
  }

  // 5. 澡堂 / 大浴室: clean SW red-brick & ivory-pilaster service hall with light silver-grey roof deck
  if (nodeName === '澡堂') {
    const brick = packRGBA(162, 74, 62, 16);
    b.addBox(-518.0, 0, -12.5, -492.0, 0.9, 31.0, plinth, plinth, true);
    b.addBox(-518.0, 0.9, -12.5, -492.0, 10.2, 31.0, brick, lightDeck, true);
    b.addBox(-518.25, 9.85, -12.75, -491.75, 10.55, 31.25, whiteTrim, silverDeck);
    for (let z = -11.0; z <= 29.5; z += 7.8) {
      b.addBox(-518.15, 0.9, z - 0.35, -491.85, 10.0, z + 0.35, whiteTrim, whiteTrim, true);
    }
    for (const [wy0, wy1] of [[1.6, 3.6], [5.4, 7.6]]) {
      b.addWindowRowX(-10.5, 29.0, wy0, wy1, -518.04, false, 6, 0.55, 96);
      b.addWindowRowX(-10.5, 29.0, wy0, wy1, -491.96, true, 6, 0.55, 96);
    }
    return b.toPart();
  }

  // 6. 职工食堂 / 教工第一食堂 / 教工之家 (019.jpeg left, 141.jpeg, iso_23.jpg & North Satellite):
  //    Light silver-grey E-W double-pitched gable roof (NOT red!), deep crimson-red brick walls,
  //    pure-white 4-column classical entrance portico, round-arch glass door & 4 white plaques "教 工 之 家"!
  if (nodeName === '职工食堂') {
    const jgRed = packRGBA(158, 36, 40, 16);
    const signRed = packRGBA(206, 34, 34, 26);
    const alumGrey = packRGBA(184, 190, 196, 80);

    b.addBox(-174.2, 0, 520.2, -119.2, 0.65, 549.8, plinth, plinth, true);
    b.addBox(-174.2, 0.65, 520.2, -119.2, 8.6, 549.8, jgRed, lightDeck, true);
    b.addGableRoofEW(-174.2, -119.2, 520.2, 549.8, 8.6, 3.7, 0.72, silverDeck, pureWhite, pureWhite, jgRed);

    // West Gable Iconic "教工之家" Classical 4-Column White Portico (019.jpeg left & 141.jpeg!)
    const pcz = 535.0;
    for (let st = 0; st < 3; st++) {
      b.addBox(-178.4 - st * 0.36, 0, pcz - 6.6 - st * 0.25, -174.2, (3 - st) * 0.21, pcz + 6.6 + st * 0.25, lightDeck, silverDeck, true);
    }
    // 4 crisp white classical round/octagonal columns + white entablature roof
    for (const cz of [pcz - 5.4, pcz - 1.9, pcz + 1.9, pcz + 5.4]) {
      b.addBox(-178.05, 0.63, cz - 0.34, -177.35, 4.65, cz + 0.34, pureWhite, pureWhite, true);
      b.addBox(-178.18, 4.45, cz - 0.46, -177.22, 4.72, cz + 0.46, pureWhite, pureWhite);
      b.addBox(-174.55, 0.63, cz - 0.32, -174.15, 4.65, cz + 0.32, pureWhite, pureWhite, true);
    }
    b.addBox(-178.45, 4.72, pcz - 6.5, -174.15, 5.48, pcz + 6.5, pureWhite, silverDeck);
    // 4 white square plaques with bright-red calligraphy "教 工 之 家" + downlight fixtures on crimson gable (019.jpeg left!)
    const jgChars = [GLYPHS.jiao, GLYPHS.gong, GLYPHS.zhi, GLYPHS.jia];
    for (let qi = 0; qi < 4; qi++) {
      // Looking East (+X) at West gable: left-to-right is North-to-South (pcz + 4.2 -> pcz - 4.2)
      const qz = pcz + 4.2 - qi * 2.8;
      b.addBox(-174.55, 6.05, qz - 0.92, -174.20, 7.85, qz + 0.92, pureWhite, pureWhite);
      b.addBox(-174.58, 6.14, qz - 0.84, -174.52, 7.76, qz + 0.84, warmGlow, warmGlow);
      b.addCharReliefX(qz, 6.95, -174.58, false, 1.16, signRed, jgChars[qi]);
      b.addBox(-174.75, 5.82, qz - 0.22, -174.45, 5.98, qz + 0.22, darkFrame, warmGlow);
    }
    // Central dark-framed arched glass entrance & flanking white-framed windows on West gable (019.jpeg left)
    b.addBox(-174.34, 0.65, pcz - 1.72, -174.18, 4.35, pcz + 1.72, darkFrame, darkFrame, true);
    b.addFacadeWindowX(pcz - 1.52, pcz + 1.52, 0.68, 4.18, -174.36, false, 96);
    b.addFacadeWindowX(523.5, 526.8, 1.5, 4.1, -174.25, false, 96);
    b.addFacadeWindowX(543.2, 546.5, 1.5, 4.1, -174.25, false, 96);

    // Matching South-facing classical 4-column porch & cross-gable plaque facing the south avenue (Z = 520.2)
    const scx = -146.7;
    b.addBox(scx - 6.2, 4.72, 517.8, scx + 6.2, 5.42, 520.25, pureWhite, silverDeck);
    for (const cx of [scx - 5.2, scx - 1.8, scx + 1.8, scx + 5.2]) {
      b.addBox(cx - 0.32, 0, 518.0, cx + 0.32, 4.72, 518.65, pureWhite, pureWhite, true);
    }
    b.addRoundArchBayZ(scx, 520.18, false, 1.65, 3.1, 1.65, jgRed, darkFrame, glassLit);
    for (let qi = 0; qi < 4; qi++) {
      const qx = scx - 4.05 + qi * 2.7;
      b.addBox(qx - 0.88, 5.75, 519.98, qx + 0.88, 7.45, 520.20, pureWhite, pureWhite);
      b.addBox(qx - 0.48, 6.12, 519.92, qx + 0.48, 7.08, 520.04, signRed, signRed);
    }

    // East silver-grey aluminum-and-glass vestibule (iso_23.jpg!) + N/S white-trimmed dining hall windows
    b.addBox(-119.2, 0, 530.5, -116.9, 4.6, 539.5, darkFrame, alumGrey, true);
    b.addBox(-119.3, 4.1, 530.2, -116.7, 4.75, 539.8, alumGrey, alumGrey);
    b.addWindowRowX(531.2, 538.8, 0.8, 4.0, -116.86, true, 3, 0.22, 96);
    b.addWindowRowZ(-171.5, -154.5, 1.5, 4.6, 520.16, false, 4, 0.48, 96);
    b.addWindowRowZ(-138.8, -121.8, 1.5, 4.6, 520.16, false, 4, 0.48, 96);
    b.addWindowRowZ(-171.5, -121.8, 1.5, 4.6, 549.84, true, 10, 0.52, 96);
    return b.toPart();
  }

  // 7. 实习餐厅 / 第二智慧食堂 (iso_25.jpg, 145.jpeg, 012.jpeg & North Satellite):
  //    Light slate-grey pitched main roof + white vaulted skylight monitor, crimson-red South wall with
  //    golden-yellow Chinese glazed barrel-tile eave, and traditional royal-crimson & gold Chuíhuā gatehouse ("實習餐廳")!
  if (nodeName === '实习餐厅') {
    const sxRed = packRGBA(152, 42, 42, 16);
    const lacquerRed = packRGBA(98, 26, 26, 22);
    const glazedGold = packRGBA(236, 172, 38, 34);
    const goldRidge = packRGBA(250, 204, 76, 40);
    const plaqueJade = packRGBA(218, 232, 230, 24);
    const creamAnnex = packRGBA(234, 218, 176, 18);

    // Main dining hall (west/center) + warm cream 3-story east annex visible behind gatehouse in iso_25.jpg!
    b.addBox(-109.0, 0, 520.4, -77.5, 0.65, 549.4, plinth, plinth, true);
    b.addBox(-109.0, 0.65, 520.4, -77.5, 8.2, 549.4, sxRed, lightDeck, true);
    b.addGableRoofEW(-109.0, -77.5, 520.4, 549.4, 8.2, 3.1, 0.6, packRGBA(172, 178, 184, 22), pureWhite, whiteTrim, sxRed);
    // East 3-story cream-apricot annex wing (iso_25.jpg right background & 141.jpeg center)
    b.addBox(-77.5, 0, 520.4, -67.2, 11.4, 549.4, creamAnnex, lightDeck, true);
    b.addBox(-77.7, 11.1, 520.2, -67.0, 11.6, 549.6, whiteTrim, silverDeck);
    for (const [wy0, wy1] of [[1.4, 3.6], [4.8, 7.0], [8.0, 10.2]]) {
      b.addWindowRowZ(-76.5, -68.2, wy0, wy1, 520.36, false, 2, 0.45, 96);
      b.addWindowRowX(522.0, 547.8, wy0, wy1, -67.16, true, 6, 0.45, 96);
    }

    // South crimson facade white classical pilasters, white-framed windows & golden-yellow glazed overhanging eave (145.jpeg!)
    for (let px = -107.8; px <= -89.5; px += 4.5) {
      b.addBox(px - 0.18, 0.65, 520.18, px + 0.18, 5.3, 520.45, pureWhite, pureWhite, true);
    }
    b.addWindowRowZ(-107.2, -89.2, 1.45, 3.95, 520.36, false, 4, 0.45, 96);
    b.addWindowRowZ(-107.2, -79.0, 1.45, 4.25, 549.44, true, 6, 0.5, 96);
    b.addWindowRowX(522.2, 547.6, 1.45, 4.25, -109.04, false, 6, 0.5, 96);
    // Golden-yellow Chinese glazed barrel-tile continuous south eave (145.jpeg!)
    b.addQuad([-109.2, 6.05, 520.45], [-77.5, 6.05, 520.45], [-77.5, 5.35, 519.45], [-109.2, 5.35, 519.45], glazedGold);
    b.addBox(-109.2, 5.18, 519.42, -77.5, 5.36, 520.45, lacquerRed, glazedGold);

    // Traditional Royal-Crimson & Gold Chinese Chuíhuā Gatehouse ("實 習 餐 廳", iso_25.jpg!)
    const gx0 = -87.8, gx1 = -79.8, gz0 = 517.6, gz1 = 520.45;
    // Left & right lacquered cheek walls + warm glowing foyer double-door inside the golden-glazed gatehouse!
    b.addBox(gx0, 0, gz0, gx0 + 2.1, 4.75, gz1, lacquerRed, lacquerRed, true);
    b.addBox(gx1 - 2.1, 0, gz0, gx1, 4.75, gz1, lacquerRed, lacquerRed, true);
    b.addBox(gx0 + 2.1, 0.15, 520.22, gx1 - 2.1, 3.45, 520.42, lacquerRed, lacquerRed, true);
    b.addWindowRowZ(gx0 + 2.35, gx1 - 2.35, 0.35, 3.15, 520.18, false, 2, 0.18, 96);
    b.addBox(gx0 + 2.4, 3.25, 519.6, gx1 - 2.4, 3.48, 520.15, warmGlow, warmGlow);
    // Overhead carved crimson beam & gold lattice frieze (Y = 3.55..4.85m)
    b.addBox(gx0 - 0.1, 3.55, gz0 - 0.08, gx1 + 0.1, 4.85, gz1, lacquerRed, lacquerRed);
    b.addBox(gx0 - 0.05, 3.68, gz0 - 0.14, gx1 + 0.05, 3.82, gz0 - 0.06, goldRidge, goldRidge);
    b.addBox(gx0 - 0.05, 4.62, gz0 - 0.14, gx1 + 0.05, 4.76, gz0 - 0.06, goldRidge, goldRidge);
    // Hanging golden lotus-bud 垂花柱 finials at left & right corners
    for (const fx of [gx0 + 0.25, gx1 - 0.25]) {
      b.addBox(fx - 0.16, 3.15, gz0 - 0.16, fx + 0.16, 3.55, gz0 + 0.16, goldRidge, goldRidge);
    }
    // Tilted Qigong calligraphy plaque "實 習 餐 廳" above the doorway (iso_25.jpg!)
    b.addBox(-85.3, 3.82, gz0 - 0.24, -82.3, 4.68, gz0 - 0.10, darkFrame, darkFrame);
    b.addBox(-85.15, 3.94, gz0 - 0.28, -82.45, 4.56, gz0 - 0.20, plaqueJade, plaqueJade);
    // Overhanging Golden-Yellow Glazed Barrel-Tile Hip-and-Gable Roof with upturned ridge finials!
    b.addHippedRoof(gx0 - 0.15, gx1 + 0.15, gz0 - 0.15, gz1 + 0.1, 4.95, 1.75, 0.65, glazedGold, goldRidge, lacquerRed, 0, 96);
    b.addBox(gx0 + 0.8, 6.70, 518.85, gx0 + 1.15, 7.08, 519.15, goldRidge, goldRidge);
    b.addBox(gx1 - 1.15, 6.70, 518.85, gx1 - 0.8, 7.08, 519.15, goldRidge, goldRidge);
    return b.toPart();
  }

  // 8. 三食堂 / 学三食堂 (019.jpeg right & North Satellite):
  //    Pure-white neoclassical dining building with moulded cornice, silver-grey roof deck,
  //    three tall dark-framed round-arch floor-to-ceiling glass windows/doors & curved glass arch canopy!
  if (nodeName === '三食堂') {
    const canopyGlass = packRGBA(146, 194, 218, 96);
    b.addBox(-105.8, 0, 556.8, -60.5, 0.65, 587.0, lightDeck, lightDeck, true);
    b.addBox(-105.8, 0.65, 556.8, -60.5, 11.4, 587.0, pureWhite, lightDeck, true);
    // Moulded neoclassical double white cornice & parapet (019.jpeg right)
    b.addBox(-106.15, 10.65, 556.45, -60.15, 11.05, 587.35, pureWhite, silverDeck);
    b.addBox(-106.0, 11.4, 556.6, -60.3, 12.1, 587.2, pureWhite, silverDeck);

    // Signature Triple Round-Arch Floor-to-Ceiling Glass Portal on South Main Entrance (019.jpeg right!)
    const acx = -83.15;
    b.addBox(acx - 11.2, 0, 556.2, acx + 11.2, 7.8, 556.8, pureWhite, pureWhite, true);
    b.addBox(acx - 11.5, 7.45, 555.95, acx + 11.5, 7.95, 556.85, pureWhite, silverDeck);
    for (const dx of [-6.8, 0.0, 6.8]) {
      b.addRoundArchBayZ(acx + dx, 556.18, false, 2.35, 4.15, 2.35, pureWhite, darkFrame, glassLit);
    }
    // Curved translucent glass arch canopy over the center round-arch doorway + 3 granite steps (019.jpeg right!)
    const cSegs = 10;
    for (let s = 0; s < cSegs; s++) {
      const a0 = (Math.PI * s) / cSegs, a1 = (Math.PI * (s + 1)) / cSegs;
      const x0 = acx + Math.cos(a0) * 2.55, y0 = 4.20 + Math.sin(a0) * 2.55;
      const x1 = acx + Math.cos(a1) * 2.55, y1 = 4.20 + Math.sin(a1) * 2.55;
      b.addQuad([x0, y0, 556.18], [x1, y1, 556.18], [x1, y1, 554.85], [x0, y0, 554.85], canopyGlass);
      b.addQuad([x1, y1, 554.85], [x0, y0, 554.85], [x0, y0 - 0.10, 554.85], [x1, y1 - 0.10, 554.85], darkFrame);
    }
    for (let st = 0; st < 3; st++) {
      b.addBox(acx - 9.5, 0, 555.0 + st * 0.4, acx + 9.5, (3 - st) * 0.21, 555.45 + st * 0.4, lightDeck, silverDeck, true);
    }
    // Upper & flanking bright dining windows around all 4 facades
    b.addWindowRowZ(-104.2, -95.2, 1.4, 4.6, 556.76, false, 2, 0.45, 96);
    b.addWindowRowZ(-71.1, -62.1, 1.4, 4.6, 556.76, false, 2, 0.45, 96);
    b.addWindowRowZ(-104.2, -62.1, 8.1, 10.2, 556.76, false, 9, 0.48, 96);
    b.addWindowRowZ(-104.2, -62.1, 1.4, 4.8, 587.04, true, 9, 0.48, 96);
    b.addWindowRowZ(-104.2, -62.1, 6.2, 9.8, 587.04, true, 9, 0.48, 96);
    b.addWindowRowX(558.5, 585.5, 1.4, 4.8, -105.84, false, 6, 0.48, 96);
    b.addWindowRowX(558.5, 585.5, 6.2, 9.8, -105.84, false, 6, 0.48, 96);
    b.addWindowRowX(558.5, 585.5, 1.4, 4.8, -60.46, true, 6, 0.48, 96);
    b.addWindowRowX(558.5, 585.5, 6.2, 9.8, -60.46, true, 6, 0.48, 96);
    return b.toPart();
  }

  // 9. 物美超市 (North Satellite: long E-W silver-white roofed commercial center + blue/gold Wumart storefront)
  if (nodeName === '物美超市') {
    const creamStone = packRGBA(224, 220, 210, 18);
    const wmBlue = packRGBA(24, 96, 188, 24);
    const wmYellow = packRGBA(246, 196, 42, 252);
    b.addBox(-125.3, 0, 407.0, -64.5, 9.2, 427.0, creamStone, silverDeck, true);
    b.addBox(-125.55, 8.9, 406.75, -64.25, 9.6, 427.25, pureWhite, silverDeck);
    // 2F commercial windows + 1F illuminated supermarket glass windows
    b.addWindowRowZ(-123.5, -66.5, 5.2, 7.8, 427.04, true, 12, 0.45, 96);
    b.addWindowRowZ(-123.5, -66.5, 5.2, 7.8, 406.96, false, 12, 0.45, 96);
    b.addWindowRowZ(-123.5, -66.5, 0.85, 3.45, 427.04, true, 10, 0.35, 96);
    // North main commercial fascia facing Z=433..445 road
    b.addBox(-114.0, 3.55, 427.0, -75.5, 4.85, 427.75, wmBlue, wmBlue);
    b.addBox(-114.0, 3.42, 427.0, -75.5, 3.58, 427.82, wmYellow, wmYellow);
    for (let x = -110.5; x <= -79.0; x += 3.5) {
      b.addBox(x - 0.85, 3.88, 427.72, x + 0.85, 4.52, 427.86, pureWhite, pureWhite);
    }
    return b.toPart();
  }

  // 10. 留学生食堂 (East Satellite & iso_30.jpg: warm pearl-stone 3-story dining complex + central skylight penthouse)
  if (nodeName === '留学生食堂') {
    const pearlStone = packRGBA(216, 212, 202, 20);
    const bronzeFrame = packRGBA(74, 66, 58, 28);
    b.addBox(94.5, 0, 261.0, 129.5, 0.8, 289.0, plinth, plinth, true);
    b.addBox(94.5, 0.8, 261.0, 129.5, 12.6, 289.0, pearlStone, lightDeck, true);
    b.addBox(94.25, 12.2, 260.75, 129.75, 12.95, 289.25, pureWhite, lightDeck);
    // Central rooftop mechanical & skylight penthouse matching East Satellite!
    b.addBox(105.0, 12.95, 270.0, 119.0, 15.1, 280.0, whiteTrim, silverDeck, true);
    for (const [wy0, wy1] of [[1.3, 3.8], [4.9, 7.4], [8.5, 10.9]]) {
      b.addWindowRowZ(96.2, 127.8, wy0, wy1, 289.04, true, 7, 0.45, 96);
      b.addWindowRowZ(96.2, 127.8, wy0, wy1, 260.96, false, 7, 0.45, 96);
      b.addWindowRowX(262.8, 287.2, wy0, wy1, 94.46, false, 5, 0.45, 96);
      b.addWindowRowX(262.8, 287.2, wy0, wy1, 129.54, true, 5, 0.45, 96);
    }
    // Modern dark-bronze & glass overhanging portico on North entrance (iso_30.jpg style)
    b.addBox(106.5, 4.1, 289.0, 117.5, 4.65, 291.4, bronzeFrame, silverDeck);
    b.addBox(107.2, 0, 290.8, 107.8, 4.1, 291.3, bronzeFrame, bronzeFrame, true);
    b.addBox(116.2, 0, 290.8, 116.8, 4.1, 291.3, bronzeFrame, bronzeFrame, true);
    return b.toPart();
  }

  return null;
}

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
  // 1b. 励耘超市 (iso_28.jpg & 160.jpeg): red-brick single-story store with white trim & blue gable signboard east of 励耘1楼
  if (nodeName === '励耘1楼') {
    const lyBrick = packRGBA(164, 64, 54, 16);
    const lyBlue = packRGBA(36, 86, 176, 24);
    const lyWhite = packRGBA(238, 240, 242, 20);
    b.addBox(-219.0, 0, 759.0, -205.0, 4.4, 770.0, lyBrick, greyTile, true);
    b.addGableRoofEW(-219.0, -205.0, 759.0, 770.0, 4.4, 1.55, 0.45, greyTile, greyRidge, lyWhite, lyBrick);
    b.addBox(-205.02, 3.65, 761.5, -204.65, 4.75, 767.5, lyBlue, lyBlue);
    for (let z = 762.4; z <= 766.6; z += 1.35) {
      b.addBox(-204.70, 3.90, z - 0.35, -204.58, 4.50, z + 0.35, lyWhite, lyWhite);
    }
    b.addWindowRowZ(-217.5, -206.5, 1.1, 3.2, 758.96, false, 3, 0.45, 96);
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
    if (REPLACED_DINING_NODES.has(nodeName)) {
      const customPart = buildReplacedDiningNode(nodeName);
      if (customPart) parts.push(customPart);
    } else {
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
