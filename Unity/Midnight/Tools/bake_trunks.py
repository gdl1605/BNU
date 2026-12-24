"""Bake exact solid trunk colliders for all rendered campus trees into CampusTrunks.cs.

Combines:
1. Original v2 trees from Resources/BNUFoliage.bytes (kind < 4)
2. Roadside planter StreetTrees from Resources/BNUVerges.bytes (matching Verges.PlantRoads)
3. Newly planted campus lawn trees from Resources/BNULandscape.bytes (kind 1..4, matching Verges.Districts)

Low shrubs, foundation bushes and grass tufts remain walkable without colliders.
"""

import math
import re
import struct
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "Assets/BNUCampus"
RES = ASSETS / "Resources"


def load_walls():
    text = (ASSETS / "CampusWalls.cs").read_text(encoding="utf8")
    encoded = text.split("Rle = {")[1].split("};")[0]
    lengths = list(map(int, re.findall(r"\d+", encoded)))
    grid = np.repeat(np.arange(len(lengths)) % 2, lengths).reshape(878, 918)

    def cell(x, z):
        gx = math.floor(x) - (-740)
        gz = math.floor(z) - (-56)
        if gx < 0 or gx >= 918 or gz < 0 or gz >= 878:
            return True
        return bool(grid[gz, gx])

    def solid(x, z, r=0.35):
        return cell(x - r, z - r) or cell(x + r, z - r) or cell(x - r, z + r) or cell(x + r, z + r)

    return solid


def parse_points(name, marker):
    source = (ASSETS / name).read_text(encoding="utf8").split(marker)[1].split("};")[0]
    return [(float(x), float(z)) for x, z in re.findall(r"P\((-?[\d.]+)f?,\s*(-?[\d.]+)f?\)", source)]


def build_bikes():
    doors = parse_points("Runner.cs", "var doors=new[]")
    bikes = []
    for i in range(len(doors) * 6):
        dx, dz = doors[i // 6]
        bikes.append((dx + ((i % 6) - 2.5) * 1.45, dz))
    return bikes


def build_hedges(doors, starts, bikes, solid):
    # Replicates HedgeCover.cs placement 1-for-1 so Verges.Districts filtering matches identically.
    boxes = []
    raw = (RES / "BNUVerges.bytes").read_bytes()
    pos = 0
    for _ in range(2):
        (n,) = struct.unpack_from("<i", raw, pos)
        pos += 4 + n * 8
    (count,) = struct.unpack_from("<i", raw, pos)
    pos += 4

    def place(cx, cz, east):
        for dx, dz in doors:
            if (cx - dx) ** 2 + (cz - dz) ** 2 < 64.0:
                return
        for sx, sz in starts:
            if (cx - sx) ** 2 + (cz - sz) ** 2 < 49.0:
                return
        for bx, bz in bikes:
            if (cx - bx) ** 2 + (cz - bz) ** 2 < 25.0:
                return
        for k in range(-2, 3):
            if solid(cx + (k if east else 0), cz + (0 if east else k), 1.35):
                return
        for ox, oz, _, _ in boxes:
            if (cx - ox) ** 2 + (cz - oz) ** 2 < 64.0:
                return
        boxes.append((cx, cz, 1.95 if east else 0.62, 0.62 if east else 1.95))

    for i in range(count):
        sx, sz, ex, ez = struct.unpack_from("<4f", raw, pos)
        pos += 16
        lx, lz = ex - sx, ez - sz
        east = abs(lx) > abs(lz)
        steps = math.ceil(max(abs(lx), abs(lz)) / 4.0)
        j = 2 + (i % 4)
        while j < steps - 2:
            t = (j + 0.5) / steps
            place(sx + lx * t, sz + lz * t, east)
            j += 5
    for side in (-1, 1):
        for z in (54, 69, 76):
            place(side * 20.5, float(z), False)

    def contains(x, z, pad):
        for cx, cz, hx, hz in boxes:
            if abs(x - cx) <= hx + pad and abs(z - cz) <= hz + pad:
                return True
        return False

    return contains


def bake(out_cs=ASSETS / "CampusTrunks.cs"):
    solid = load_walls()
    doors = parse_points("Campus.cs", "Vector3[] Doors =")
    starts = parse_points("Campus.cs", "Vector3[] Starts=")
    starts_all = [(-554.0, 79.0), *starts]
    # Include all 4-teammate spawn offsets Starts[team] + P(k*1.65, 0)
    team_spawns = [(sx + k * 1.65, sz) for sx, sz in starts_all for k in range(5)]
    bikes = build_bikes()
    hedge_contains = build_hedges(doors, starts_all[:4], bikes, solid)

    def reserved(x, z):
        for dx, dz in doors:
            if (x - dx) ** 2 + (z - dz) ** 2 < 36.0:
                return True
        for bx, bz in bikes:
            if (x - bx) ** 2 + (z - bz) ** 2 < 8.0:
                return True
        return False

    def near_spawn_or_door(x, z):
        for dx, dz in doors:
            if (x - dx) ** 2 + (z - dz) ** 2 < 20.25:
                return True
        for sx, sz in team_spawns:
            if (x - sx) ** 2 + (z - sz) ** 2 < 9.0:
                return True
        return False

    trunks = []  # (x, z, rSq)

    def add_trunk(x, z, r_wood):
        if x < -736 or x > 173 or z < -53 or z > 815:
            return
        if near_spawn_or_door(x, z):
            return
        # Deduplicate if within 0.65 m of an already registered trunk
        for tx, tz, _ in trunks:
            if (x - tx) ** 2 + (z - tz) ** 2 < 0.42:
                return
        r_total = r_wood + 0.34
        trunks.append((round(x, 2), round(z, 2), round(r_total * r_total, 3)))

    # 1) Original v2 trees from BNUFoliage.bytes (kind < 4)
    fb = (RES / "BNUFoliage.bytes").read_bytes()
    (cnt,) = struct.unpack_from("<i", fb, 4)
    for i in range(cnt):
        o = 8 + i * 24
        kind = fb[o]
        if kind >= 4:
            continue
        x, _, z, _, sc = struct.unpack_from("<5f", fb, o + 4)
        if solid(x, z, 0.35):
            continue
        if abs(z - 206.0) < 2.2 and -730.0 <= x <= -54.0:
            continue
        r_wood = max(0.24, min(0.58, 0.32 * sc))
        add_trunk(x, z, r_wood)
    n_v2 = len(trunks)

    # 2) Roadside planter StreetTrees from BNUVerges.bytes (matching Verges.PlantRoads)
    vb = (RES / "BNUVerges.bytes").read_bytes()
    (n_lamps,) = struct.unpack_from("<i", vb, 0)
    pos = 4 + n_lamps * 8
    (n_pits,) = struct.unpack_from("<i", vb, pos)
    pos += 4
    for i in range(n_pits):
        x, z = struct.unpack_from("<2f", vb, pos)
        pos += 8
        if reserved(x, z) or solid(x, z, 0.85):
            continue
        avenue = x < -215.0 or z > 355.0 or x > 78.0
        if (avenue and i % 3 == 0) or (x < -215.0 and i % 3 == 2 and i % 5 != 1):
            add_trunk(x, z, 0.14)
    n_pits_added = len(trunks) - n_v2

    # 3) Newly planted campus lawn trees from BNULandscape.bytes (kind 1..4, matching Verges.Districts)
    lb = (RES / "BNULandscape.bytes").read_bytes()
    magic, n_faces, n_plants, _ = struct.unpack_from("<4sIII", lb, 0)
    if magic != b"BNL1":
        raise ValueError("Expected BNL1 in BNULandscape.bytes")
    pos = 16 + n_faces * 13
    for _ in range(n_plants):
        kind, x, z = struct.unpack_from("<B2f", lb, pos)
        pos += 9
        if kind < 1 or kind > 4:
            continue
        if reserved(x, z) or solid(x, z, 0.85) or hedge_contains(x, z, 0.8) or solid(x, z, 1.15):
            continue
        r_wood = 0.14 if kind == 1 else (0.26 if kind in (2, 3) else 0.25)
        add_trunk(x, z, r_wood)
    n_lawn_added = len(trunks) - n_v2 - n_pits_added

    flat = []
    for x, z, rsq in trunks:
        flat.extend((x, z, rsq))

    lines = [
        "// Auto-generated by Tools/bake_trunks.py from BNUFoliage.bytes, BNUVerges.bytes and BNULandscape.bytes.",
        "// Each triple in Data is (x, z, (trunkRadius + playerRadius)^2) for all solid campus trees.",
        "// Includes an 8 m flat CSR spatial grid for O(1) movement, bullet raycast and AI steering queries.",
        "using System;",
        "using UnityEngine;",
        "",
        "namespace Bnu",
        "{",
        "    public static class CampusTrunks",
        "    {",
        "        public const float PlayerPad = 0.34f, TrunkTop = 4.2f;",
        "        const int CellSize = 8, MinX = -744, MinZ = -64, GridW = 116, GridH = 112;",
        "        static int[] cellStart, cellOffsets;",
        "",
        "        public static readonly float[] Data = {",
    ]
    for i in range(0, len(flat), 18):
        chunk = ",".join(f"{v}f" for v in flat[i : i + 18])
        lines.append("            " + chunk + ("," if i + 18 < len(flat) else ""))
    lines.extend(
        [
            "        };",
            "",
            "        static void EnsureGrid()",
            "        {",
            "            if (cellStart != null) return;",
            "            int cells = GridW * GridH;",
            "            var counts = new int[cells];",
            "            int n = Data.Length / 3;",
            "            for (int i = 0; i < n; i++)",
            "            {",
            "                int cx = Math.Clamp(((int)Math.Floor(Data[i * 3]) - MinX) / CellSize, 0, GridW - 1);",
            "                int cz = Math.Clamp(((int)Math.Floor(Data[i * 3 + 1]) - MinZ) / CellSize, 0, GridH - 1);",
            "                counts[cz * GridW + cx]++;",
            "            }",
            "            var starts = new int[cells + 1];",
            "            for (int c = 0; c < cells; c++) starts[c + 1] = starts[c] + counts[c];",
            "            var items = new int[n];",
            "            Array.Clear(counts, 0, cells);",
            "            for (int i = 0; i < n; i++)",
            "            {",
            "                int cx = Math.Clamp(((int)Math.Floor(Data[i * 3]) - MinX) / CellSize, 0, GridW - 1);",
            "                int cz = Math.Clamp(((int)Math.Floor(Data[i * 3 + 1]) - MinZ) / CellSize, 0, GridH - 1);",
            "                int idx = cz * GridW + cx;",
            "                items[starts[idx] + counts[idx]++] = i * 3;",
            "            }",
            "            cellOffsets = items;",
            "            cellStart = starts;",
            "        }",
            "",
            "        public static bool Blocked(float x, float z, float extraPad = 0f)",
            "        {",
            "            EnsureGrid();",
            "            int cx0 = Math.Clamp(((int)Math.Floor(x - 2f) - MinX) / CellSize, 0, GridW - 1);",
            "            int cx1 = Math.Clamp(((int)Math.Floor(x + 2f) - MinX) / CellSize, 0, GridW - 1);",
            "            int cz0 = Math.Clamp(((int)Math.Floor(z - 2f) - MinZ) / CellSize, 0, GridH - 1);",
            "            int cz1 = Math.Clamp(((int)Math.Floor(z + 2f) - MinZ) / CellSize, 0, GridH - 1);",
            "            for (int cz = cz0; cz <= cz1; cz++)",
            "            {",
            "                int row = cz * GridW;",
            "                for (int cx = cx0; cx <= cx1; cx++)",
            "                {",
            "                    int end = cellStart[row + cx + 1];",
            "                    for (int k = cellStart[row + cx]; k < end; k++)",
            "                    {",
            "                        int o = cellOffsets[k];",
            "                        float dx = x - Data[o], dz = z - Data[o + 1];",
            "                        float rSq = Data[o + 2];",
            "                        if (extraPad > 0f)",
            "                        {",
            "                            float r = Mathf.Sqrt(rSq) + extraPad;",
            "                            rSq = r * r;",
            "                        }",
            "                        if (dx * dx + dz * dz < rSq) return true;",
            "                    }",
            "                }",
            "            }",
            "            return false;",
            "        }",
            "",
            "        public static Vector3 Steer(Vector3 p, Vector3 dir, int detourSign)",
            "        {",
            "            EnsureGrid();",
            "            Vector3 push = Vector3.zero;",
            "            int cx0 = Math.Clamp(((int)Math.Floor(p.x - 2.2f) - MinX) / CellSize, 0, GridW - 1);",
            "            int cx1 = Math.Clamp(((int)Math.Floor(p.x + 2.2f) - MinX) / CellSize, 0, GridW - 1);",
            "            int cz0 = Math.Clamp(((int)Math.Floor(p.z - 2.2f) - MinZ) / CellSize, 0, GridH - 1);",
            "            int cz1 = Math.Clamp(((int)Math.Floor(p.z + 2.2f) - MinZ) / CellSize, 0, GridH - 1);",
            "            for (int cz = cz0; cz <= cz1; cz++)",
            "            {",
            "                int row = cz * GridW;",
            "                for (int cx = cx0; cx <= cx1; cx++)",
            "                {",
            "                    int end = cellStart[row + cx + 1];",
            "                    for (int k = cellStart[row + cx]; k < end; k++)",
            "                    {",
            "                        int o = cellOffsets[k];",
            "                        float dx = p.x - Data[o], dz = p.z - Data[o + 1];",
            "                        float r = Mathf.Sqrt(Data[o + 2]);",
            "                        float avoidR = r + 0.95f;",
            "                        float sq = dx * dx + dz * dz;",
            "                        if (sq >= avoidR * avoidR) continue;",
            "                        float d = Mathf.Sqrt(Mathf.Max(sq, 1e-5f));",
            "                        float nx = dx / d, nz = dz / d;",
            "                        float into = -(dir.x * nx + dir.z * nz);",
            "                        if (into < -0.15f) continue;",
            "                        float cross = nx * dir.z - nz * dir.x;",
            "                        float side = Mathf.Abs(cross) > 0.12f ? (cross > 0f ? 1f : -1f) : (float)detourSign;",
            "                        float w = Mathf.Clamp01((avoidR - d) / 0.95f);",
            "                        push += Campus.P((-nz * side + nx * 0.65f) * w * 1.35f, (nx * side + nz * 0.65f) * w * 1.35f);",
            "                    }",
            "                }",
            "            }",
            "            return push;",
            "        }",
            "",
            "        // Continuous segment vs solid wood trunk cylinder (y in [0, TrunkTop]). Returns impact fraction [0..1] or >1 if clear.",
            "        public static float Hit(Vector3 a, Vector3 b, float pad = 0f)",
            "        {",
            "            EnsureGrid();",
            "            float dx = b.x - a.x, dz = b.z - a.z;",
            "            float lenSq = dx * dx + dz * dz;",
            "            if (lenSq < 1e-8f) return 2f;",
            "            int cx0 = Math.Clamp(((int)Math.Floor(Math.Min(a.x, b.x) - 1f) - MinX) / CellSize, 0, GridW - 1);",
            "            int cx1 = Math.Clamp(((int)Math.Floor(Math.Max(a.x, b.x) + 1f) - MinX) / CellSize, 0, GridW - 1);",
            "            int cz0 = Math.Clamp(((int)Math.Floor(Math.Min(a.z, b.z) - 1f) - MinZ) / CellSize, 0, GridH - 1);",
            "            int cz1 = Math.Clamp(((int)Math.Floor(Math.Max(a.z, b.z) + 1f) - MinZ) / CellSize, 0, GridH - 1);",
            "            float best = 2f;",
            "            for (int cz = cz0; cz <= cz1; cz++)",
            "            {",
            "                int row = cz * GridW;",
            "                for (int cx = cx0; cx <= cx1; cx++)",
            "                {",
            "                    int end = cellStart[row + cx + 1];",
            "                    for (int k = cellStart[row + cx]; k < end; k++)",
            "                    {",
            "                        int o = cellOffsets[k];",
            "                        float rWood = Mathf.Max(0.13f, Mathf.Sqrt(Data[o + 2]) - PlayerPad) + pad;",
            "                        float fx = a.x - Data[o], fz = a.z - Data[o + 1];",
            "                        float bTerm = fx * dx + fz * dz;",
            "                        float cTerm = fx * fx + fz * fz - rWood * rWood;",
            "                        if (cTerm <= 0f)",
            "                        {",
            "                            if (a.y >= -0.05f && a.y <= TrunkTop && bTerm < 0f) best = 0f;",
            "                            continue;",
            "                        }",
            "                        float disc = bTerm * bTerm - lenSq * cTerm;",
            "                        if (disc < 0f) continue;",
            "                        float t = (-bTerm - Mathf.Sqrt(disc)) / lenSq;",
            "                        if (t >= 0f && t <= 1f && t < best)",
            "                        {",
            "                            float hy = a.y + (b.y - a.y) * t;",
            "                            if (hy >= -0.05f && hy <= TrunkTop) best = t;",
            "                        }",
            "                    }",
            "                }",
            "            }",
            "            return best;",
            "        }",
            "    }",
            "}",
            "",
        ]
    )
    out_cs.write_text("\n".join(lines), encoding="utf8")
    print(f"Wrote {out_cs}: {len(trunks)} solid tree trunks (v2={n_v2}, street_pits={n_pits_added}, lawn_trees={n_lawn_added})")


if __name__ == "__main__":
    bake()
