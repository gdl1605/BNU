"""Build the Midnight campus-wide lawn, walkway and planting recipe (NumPy, Shapely 2.1 / GEOS 3.10+).
Run with the v2 desktop campus.bnu. No external map imagery is imported.
"""

import argparse
import math
import re
import struct
from pathlib import Path

import numpy as np
import shapely as sh
from bake_verges import ROOT, geometry
from shapely.geometry import LineString, Point, Polygon, box

ASSETS = ROOT / "Assets/BNUCampus"
RES = ASSETS / "Resources"

# Exact L-shaped interior boundary inside the modelled v2 campus perimeter walls (meshes 352..356).
CAMPUS_DOMAIN = Polygon(
    [
        (-706.1, -54.1),
        (174.1, -54.1),
        (174.1, 504.1),
        (100.1, 504.1),
        (100.1, 821.1),
        (-706.1, 821.1),
    ]
).difference(box(-62.0, -55.0, 62.0, -43.4))


def surfaces(path):
    road = None
    stones, grasses, aprons, facilities = [], [], [], []
    # Two stadiums, four fenced courts and two enclosed courtyards absent from the wall grid.
    sizes = {
        667: (118, 92),
        693: (112, 192),
        712: (112, 192),
        734: (114, 46),
        735: (107, 45),
        736: (54, 98),
        737: (38, 94),
        842: (119, 108),
    }
    skip_global = {344, 345, 347, 348, 352, 353, 354, 355, 356, 357, 359, 360, 361, 794}
    for i, (p, c, faces) in enumerate(geometry(path)):
        if i in sizes:
            a, b = p[:, [0, 2]].min(0), p[:, [0, 2]].max(0)
            if np.max(np.abs(b - a - sizes[i])) > 0.6:
                raise ValueError(f"Check v2 facility {i} before rebaking")
            pad = 0.15 if i in (693, 712) else 0.7
            facilities.append(box(*(a - pad), *(b + pad)))
        if i in skip_global:
            continue
        if i == 358:
            tags = c[faces[:, 0], 3]
            f_road = faces[tags == 208]
            f_pave = faces[tags == 140]
            road = sh.union_all(sh.polygons(p[f_road][:, :, [0, 2]]), grid_size=0.01)
            stones.append(sh.union_all(sh.polygons(p[f_pave][:, :, [0, 2]]), grid_size=0.01))
            continue
        if p[:, 0].max() < -708 or p[:, 0].min() > 176 or p[:, 2].max() < -56 or p[:, 2].min() > 823:
            continue
        tri = p[faces]
        ymin = tri[:, :, 1].min(axis=1)
        if ymin.min() > 0.45:
            continue
        ymax = tri[:, :, 1].max(axis=1)
        n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
        areas = 0.5 * np.linalg.norm(n, axis=1)
        horiz = (np.abs(n[:, 1]) / np.maximum(areas * 2, 1e-8) > 0.72) & (areas > 0.12)
        if not np.any(horiz):
            continue
        tags = c[faces[:, 0], 3]
        m140 = horiz & (tags == 140) & (ymax < 0.75)
        if np.any(m140) and i != 346:
            stones.append(sh.union_all(sh.polygons(tri[m140][:, :, [0, 2]]), grid_size=0.02))
        m175 = horiz & (tags == 175) & (ymax < 0.75)
        if np.any(m175):
            grasses.append(sh.union_all(sh.polygons(tri[m175][:, :, [0, 2]]), grid_size=0.02))
        if i != 346:
            mstep = (
                horiz
                & (ymin < 0.42)
                & (ymax > 0.015)
                & (ymax < 2.05)
                & (tags != 140)
                & (tags != 175)
                & (tags != 208)
            )
            if np.any(mstep):
                g = sh.union_all(sh.polygons(tri[mstep][:, :, [0, 2]]), grid_size=0.04)
                if not g.is_empty:
                    aprons.append(g)

    if len(facilities) != len(sizes):
        raise ValueError("Missing v2 sports or courtyard mesh")
    stone = sh.union_all(stones, grid_size=0.02)
    grass = sh.union_all(grasses, grid_size=0.02)
    fac = sh.union_all(facilities)
    apron = sh.union_all(aprons, grid_size=0.04)
    if road is None or stone.is_empty or grass.is_empty or not 205000 < road.area < 208000:
        raise ValueError("Road/grass geometry changed. Review the campus v2 references.")
    return road, stone, grass, fac, apron


def runs(a):
    edge = np.flatnonzero(np.diff(np.r_[0, a, 0]))
    return edge.reshape(-1, 2)


def walls():
    text = (ASSETS / "CampusWalls.cs").read_text(encoding="utf8")
    encoded = text.split("Rle = {")[1].split("};")[0]
    lengths = list(map(int, re.findall(r"\d+", encoded)))
    return np.repeat(np.arange(len(lengths)) % 2, lengths).reshape(878, 918)


def parse_points(name, marker):
    source = (ASSETS / name).read_text(encoding="utf8").split(marker)[1].split("};")[0]
    return [(float(x), float(z)) for x, z in re.findall(r"P\((-?[\d.]+)f?,\s*(-?[\d.]+)f?\)", source)]


def exclusions_and_walks(road, stone, grass, facilities, apron):
    rows = [box(x - 740, z - 56, end - 740, z - 55) for z, row in enumerate(walls()) for x, end in runs(row)]
    raw_bldg = sh.union_all(rows).simplify(0.45)
    # Realistic 0.68 m concrete splash apron (散水) at wall bases + 0.16 m around modelled entrance steps.
    building = sh.union_all(
        [
            raw_bldg.buffer(0.68, quad_segs=2),
            apron.difference(facilities).buffer(0.16, quad_segs=2),
        ],
        grid_size=0.02,
    )
    # Fixed plazas, running tracks, courts, detailed gardens, sunken garage ramps and DormLawn.
    features = sh.union_all(
        [
            box(*b)
            for b in [
                (-57, -48, 57, 351.2),
                (-135, 94, -68, 174),
                (-303, 109, -253, 160),
                (-665, 674, -469, 747),
                (-615, 259, -502, 463),
                (-495, 259, -370, 463),
                (-615, 214, -502, 259),
                (-490, 214, -368, 259),
                (-350, 214, -287, 317),
                (-221, 215, -198, 311),
                (-575.5, 63.6, -500.5, 71.4),
                (-570, 113, -520, 166),
                (-456, 96, -410, 104),
                (-456, 158, -410, 184),
                (-270, 340, -234, 410),
            ]
        ]
    )
    # Tuck y=0.048 lawn rim slightly under the y=0.058 BNUVerges strip (half-width >=1.02 m) to eliminate double curb seams.
    with (RES / "BNUVerges.bytes").open("rb") as f:
        for k in (2, 2, 4):
            (n,) = struct.unpack("<I", f.read(4))
            values = np.fromfile(f, dtype="<f4", count=n * k).reshape(n, k)
        verge_lines = [LineString(a.reshape(2, 2)) for a in values]
        verges = sh.union_all([ln.buffer(0.76, cap_style="flat", quad_segs=2) for ln in verge_lines])
        verge_plant_guard = sh.union_all([ln.buffer(1.45, cap_style="flat", quad_segs=2) for ln in verge_lines])

    door_pts = parse_points("Campus.cs", "Vector3[] Doors =")
    start_pts = parse_points("Campus.cs", "Vector3[] Starts=")
    bike_pts = parse_points("Runner.cs", "var doors=new[]")
    if len(door_pts) + len(start_pts) + len(bike_pts) != 27:
        raise ValueError("Recheck doors, starts and bicycle racks")
    start_pts = [*start_pts, (-554.0, 79.0)]

    bike_pads = [box(x - 4.75, z - 1.45, x + 4.75, z + 1.45) for x, z in bike_pts]
    door_pads = [box(x - 3.6, z - 3.6, x + 3.6, z + 3.6) for x, z in door_pts]
    start_pads = [box(x - 3.2, z - 2.6, x + 4.8, z + 2.6) for x, z in start_pts]

    omit = sh.union_all(
        [
            building,
            facilities,
            road.buffer(0.28, quad_segs=2),
            stone.buffer(0.18, quad_segs=2),
            grass.buffer(0.14, quad_segs=2),
            features,
            verges,
            *bike_pads,
        ],
        grid_size=0.01,
    )

    walk_specs = [
        # North apartment rows
        *[(2.8, (-184, z), (92, z)) for z in (674, 708, 742, 776)],
        *[(2.8, (x, 654), (x, 796)) for x in (-168, -136, -106, -72, -47, -25, 16, 45, 70)],
        (2.8, (-680, 798), (-360, 798)),
        # Northwest Science, Tech Building & Bio Lab district
        (4.0, (-404, 536), (-396, 565)),
        (3.4, (-650, 588), (-355, 588)),
        (3.4, (-650, 642), (-355, 642)),
        (3.2, (-595, 536), (-595, 672)),
        (3.2, (-515, 536), (-515, 672)),
        (3.2, (-435, 536), (-435, 788)),
        (3.2, (-380, 536), (-380, 788)),
        # North-central research courtyard
        (3.4, (-260, 545), (-260, 635)),
        (3.4, (-287, 645), (-270, 700), (-274, 765)),
        (3.4, (-239, 646), (-238, 709), (-227, 765)),
        (3.6, (-306, 688), (-200, 686)),
        (3.0, (-304, 669), (-202, 669)),
        (3.0, (-304, 732), (-202, 732)),
        # Rear Main Building & science wings
        (3.4, (-348, 328), (-284, 321)),
        (3.4, (-348, 424), (-200, 424)),
        (3.2, (-275, 456), (-195, 456)),
        (3.2, (-275, 492), (-195, 492)),
        (3.2, (-295, 424), (-295, 528)),
        # West dorm courtyards & athletic perimeter
        *[(3.4, (-682, z - 5), (-655, z - 5), (-628, z + 3)) for z in (276, 343, 409)],
        *[(2.8, (-656, z - 22), (-655, z - 5), (-648, z + 22)) for z in (276, 343, 409)],
        *[(3.2, (x, 250), (x, 534)) for x in (-599, -556, -530, -466, -424, -390, -323)],
        # Central & East teaching courts
        (3.8, (33, 488), (26, 555), (13, 580), (18, 637)),
        (3.2, (-10, 544), (14, 546), (26, 555), (47, 555)),
        (3.0, (-6, 587), (13, 580), (48, 574)),
        (3.6, (-12, 511), (46, 511)),
        (3.4, (95, 395), (95, 470)),
        (3.4, (61, 423), (165, 436)),
        (3.0, (-44, 423), (16, 429)),
        (3.4, (-120, 263), (-116, 291), (-85, 323)),
        (3.4, (-186, 276), (-64, 276)),
        (3.2, (-186, 362), (-64, 362)),
        (3.0, (-184, 440), (-142, 433), (-64, 433)),
        (3.2, (-186, 516), (-64, 516)),
        (3.2, (-125, 330), (-125, 605)),
        (3.0, (74, 306), (166, 306)),
        (3.0, (110, 286), (110, 328)),
        (3.4, (105, 110), (105, 168)),
        (3.4, (115, 40), (115, 92)),
        (3.4, (-121, 194), (-121, 234)),
        (3.4, (-115, 38), (-115, 90)),
        (3.2, (-150, -40), (-150, 80)),
        (3.2, (-185, 18), (-64, 18)),
        (3.2, (64, 18), (168, 18)),
        (3.2, (118, -42), (118, 38)),
        # South & Southwest dormitories & dining courtyards (新乐群北广场、学五与清真食堂10m中庭通道)
        (3.8, (-578, 61.6), (-496, 61.6)),
        (5.4, (-619, 60.2), (-595, 60.2)),
        (4.2, (-610, 59.8), (-610, 74.5)),
        (4.2, (-583, 28.5), (-490, 28.5)),
        (3.6, (-570, 24.0), (-570, 61.6)),
        *[(3.4, (x, -45), (x, 76)) for x in (-644, -569, -489, -465, -416, -375, -336, -313, -274, -248, -231)],
        (3.2, (-318, 57), (-274, 53), (-233, 57)),
        (3.2, (-650, 8), (-627, 8)),
        (3.6, (-83.8, 515.5), (-83.8, 520.2)),
        (4.0, (-83.2, 552.0), (-83.2, 556.5)),
        (3.2, (-670, 129), (-614, 129)),
        (3.4, (-278, 176), (-278, 204)),
        (3.8, (-240, 184), (-240, 204)),
        (4.2, (-416, 23), (-416, 40)),
        (3.4, (-416, 176), (-416, 204)),
        (3.4, (-550, 80), (-550, 96)),
        (3.4, (-550, 182), (-550, 204)),
        (3.0, (-695, -26), (-205, -26)),
    ]
    walk_lines = [LineString(pts).buffer(w / 2, cap_style="flat", quad_segs=3) for w, *pts in walk_specs]
    rear_main_plaza = box(-258, 354, -192, 399)

    # Connect only genuine building-attached entrance steps/porches to the nearest walk or street.
    bldg_touch = raw_bldg.buffer(1.10, quad_segs=2)
    sh.prepare(bldg_touch)
    porches = apron.difference(raw_bldg.buffer(0.88)).difference(facilities).difference(features)
    porch_parts = [p for p in sh.get_parts(porches) if 1.6 <= p.area <= 95.0 and bldg_touch.intersects(p)]
    base_paved = sh.union_all([road, stone, *walk_lines, rear_main_plaza], grid_size=0.05)
    bldg_core = raw_bldg.buffer(-0.2)
    sh.prepare(base_paved)
    sh.prepare(bldg_core)

    connectors = []
    for part in porch_parts:
        cx, cz = part.centroid.x, part.centroid.y
        connectors.append(part.buffer(0.95, join_style="mitre"))
        best = None
        best_len = 23.0
        for dx, dz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            for dist in (3, 6, 10, 15, 22):
                seg = LineString([(cx, cz), (cx + dx * dist, cz + dz * dist)])
                if bldg_core.intersects(seg):
                    break
                if base_paved.intersects(Point(cx + dx * dist, cz + dz * dist).buffer(0.8)):
                    if dist < best_len:
                        best_len = dist
                        best = seg.buffer(1.45, cap_style="flat")
                    break
        if best is not None:
            connectors.append(best)

    for x, z in door_pts:
        for dx, dz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            seg = LineString([(x, z), (x + dx * 16, z + dz * 16)])
            if not bldg_core.intersects(seg) and base_paved.intersects(Point(x + dx * 16, z + dz * 16).buffer(0.8)):
                connectors.append(seg.buffer(1.8, cap_style="flat"))

    walks = sh.union_all([*walk_lines, rear_main_plaza, *door_pads, *start_pads, *connectors], grid_size=0.02)
    old_fol = np.fromfile(RES / "BNUFoliage.bytes", offset=8, dtype="u1,3u1,<f4,<f4,<f4,<f4,<f4")
    old_pts = sh.union_all([Point(float(v["f2"]), float(v["f4"])).buffer(0.75, quad_segs=3) for v in old_fol])
    walks = walks.difference(old_pts)

    reserved_pts = [*door_pts, *start_pts, *bike_pts]
    return omit, walks, raw_bldg, reserved_pts, verge_plant_guard


def edges(road):
    # Full-width junctions, tapered sections set back from crossings.
    lanes = [
        (
            79,
            3.28,
            0.42,
            [(-576, -561), (-545, -508), (-463, -427), (-405, -371), (-326, -293), (-267, -233)],
        ),
        (206, 3.60, 0.62, [(-594, -571), (-546, -521), (-474, -437), (-412, -378), (-324, -285)]),
        (
            536,
            3.66,
            0.53,
            [(-583, -556), (-542, -522), (-443, -424), (-405, -381), (-295, -268), (-250, -226)],
        ),
    ]
    for z, width, delta, spans in lanes:
        for start, end in spans:
            bounds = box(start, z - width - 0.2, end, z + width + 0.2)
            expected = box(start, z - width, end, z + width)
            if road.intersection(bounds).symmetric_difference(expected).area > 0.08:
                raise ValueError(f"Check the curb at {start}, {z}")
            yield start, end, z, width, delta


def patches(geom, radius, min_area):
    core = geom.buffer(-radius, quad_segs=2)
    if core.is_empty:
        return
    smooth = core.simplify(0.28).buffer(radius - 0.05, quad_segs=2).intersection(geom)
    for p in sh.get_parts(sh.set_precision(smooth, 1 / 32)):
        if p.area >= min_area:
            yield p


def choose_tree_kind(x, z, narrow, rng):
    # Mix broadleaf shade trees (2), ginkgo/maple (3), pine/cedar evergreens (4) and slim courtyard trees (1).
    if narrow:
        return 1 if rng.random() < 0.72 else 3
    roll = rng.random()
    # Ginkgo & pine accents around teaching courts, Rear Main Bldg and research precincts.
    teaching = (-220 < x < 170 and -45 < z < 635) or (-460 < x < -190 and 310 < z < 790)
    if teaching:
        if roll < 0.38:
            return 2
        if roll < 0.66:
            return 3
        if roll < 0.86:
            return 4
        return 1
    if roll < 0.46:
        return 2
    if roll < 0.68:
        return 3
    if roll < 0.82:
        return 4
    return 1


def plant_points(beds, paths, raw_bldg, reserved_pts, verge_plant_guard):
    """Generate multi-species canopy trees (1..4), shrub clusters (0), foundation wall shrubs (5) and lawn tufts (6)."""
    rng = np.random.default_rng(824)
    old = np.fromfile(RES / "BNUFoliage.bytes", offset=8, dtype="u1,3u1,<f4,<f4,<f4,<f4,<f4")
    path_union = sh.union_all(paths)
    if sh.contains_xy(path_union.buffer(0.65), old["f2"], old["f4"]).any():
        raise ValueError("Existing planting in a new path")

    old_trees = [(float(v["f2"]), float(v["f4"])) for v in old if v["f0"] < 4]
    old_shrubs = [(float(v["f2"]), float(v["f4"])) for v in old if v["f0"] >= 4]
    with (RES / "BNUVerges.bytes").open("rb") as f:
        for _ in range(2):
            (n,) = struct.unpack("<I", f.read(4))
            pits = np.fromfile(f, dtype="<f4", count=n * 2).reshape(n, 2)

    tree_guard = sh.STRtree(sh.points(np.vstack((old_trees, pits))))
    all_old_guard = sh.STRtree(sh.points(np.vstack((old_trees, old_shrubs, pits))))
    reserved_guard = sh.union_all(
        [Point(x, z).buffer(5.8, quad_segs=4) for x, z in reserved_pts]
        + [verge_plant_guard]
    )
    tree_sightline_guard = sh.union_all(
        [
            box(-538.0, 78.0, -523.0, 91.5),
            box(-89.5, 507.0, -78.5, 520.6),
            box(-616.5, 56.0, -603.5, 73.5),
        ]
    )
    sh.prepare(reserved_guard)
    sh.prepare(tree_sightline_guard)
    wall_avoid = raw_bldg.buffer(1.45, quad_segs=2)
    sh.prepare(wall_avoid)

    # Spatial cell hash for fast O(1) minimum-distance checks among newly added plants.
    tree_bins = {}
    shrub_bins = {}

    def clear_of(bins, px, pz, min_d):
        cx, cz = int(px // min_d), int(pz // min_d)
        d2 = min_d * min_d
        for ix in (cx - 1, cx, cx + 1):
            for iz in (cz - 1, cz, cz + 1):
                for ux, uz in bins.get((ix, iz), ()):
                    if (px - ux) ** 2 + (pz - uz) ** 2 < d2:
                        return False
        return True

    def record(bins, px, pz, cell):
        bins.setdefault((int(px // cell), int(pz // cell)), []).append((px, pz))

    # 1) Foundation shrub borders (贴墙灌木丛, kind=5) hugging building splash aprons inside lawn beds.
    bed_union = sh.union_all(beds)
    sh.prepare(bed_union)
    sh.prepare(path_union)
    wall_ring = raw_bldg.buffer(1.28, quad_segs=2).exterior if raw_bldg.geom_type == "Polygon" else raw_bldg.buffer(1.28, quad_segs=2).boundary
    for line in sh.get_parts(wall_ring):
        length = line.length
        if length < 5.0:
            continue
        steps = max(1, int(length / 2.3))
        phase = rng.uniform(0, 6.28)
        for s in range(steps):
            # Lush runs of foundation bushes alternating with short open brick intervals.
            if math.sin(s * 0.55 + phase) < -0.46:
                continue
            pt = line.interpolate((s + 0.5) / steps, normalized=True)
            px, pz = pt.x, pt.y
            if not bed_union.covers(pt) or path_union.distance(pt) < 0.72:
                continue
            if reserved_guard.intersects(pt):
                continue
            if len(all_old_guard.query(pt, predicate="dwithin", distance=1.7)):
                continue
            if not clear_of(shrub_bins, px, pz, 1.95):
                continue
            record(shrub_bins, px, pz, 1.95)
            yield 5, px, pz

    # 2) Multi-species canopy trees (1..4), path/grove shrub clusters (0) and lawn grass tufts (6) per lawn bed.
    for area in beds:
        x0, z0, x1, z1 = area.bounds
        span_min = min(x1 - x0, z1 - z0)
        narrow = span_min < 9.5

        tree_inner = area.buffer(-0.95)
        if not tree_inner.is_empty:
            sh.prepare(tree_inner)
            tx0, tz0, tx1, tz1 = tree_inner.bounds
            step = 6.8 if narrow else 7.6
            nx = max(1, round((tx1 - tx0) / step))
            nz = max(1, round((tz1 - tz0) / step))
            xs = tx0 + (np.arange(nx) + 0.5) * (tx1 - tx0) / nx
            zs = tz0 + (np.arange(nz) + 0.5) * (tz1 - tz0) / nz
            for bx in xs:
                for bz in zs:
                    jx = rng.uniform(-1.35, 1.35) if not narrow else rng.uniform(-0.6, 0.6)
                    jz = rng.uniform(-1.35, 1.35) if not narrow else rng.uniform(-0.6, 0.6)
                    px, pz = float(bx + jx), float(bz + jz)
                    sample = Point(px, pz)
                    if (
                        not tree_inner.covers(sample)
                        or wall_avoid.intersects(sample)
                        or reserved_guard.intersects(sample)
                        or tree_sightline_guard.intersects(sample)
                    ):
                        continue
                    if len(tree_guard.query(sample, predicate="dwithin", distance=4.6)):
                        continue
                    min_tree_d = 5.4 if narrow else 5.9
                    if not clear_of(tree_bins, px, pz, min_tree_d):
                        continue
                    # Smooth grove modulation: denser along perimeter & groves, leaving natural lawn glades.
                    grove = 0.5 + 0.5 * math.sin(px * 0.043 + 0.7) * math.cos(pz * 0.041 - 0.4)
                    edge_bonus = 0.22 if area.exterior.distance(sample) < 5.5 else 0.0
                    prob = 0.88 if narrow else (0.58 + 0.30 * grove + edge_bonus)
                    if rng.random() < prob:
                        record(tree_bins, px, pz, min_tree_d)
                        tk = choose_tree_kind(px, pz, narrow, rng)
                        yield tk, px, pz

        # Shrub clusters (灌木丛, kind=0) along lawn margins, corners and under trees.
        shrub_inner = area.buffer(-0.62)
        if not shrub_inner.is_empty:
            sh.prepare(shrub_inner)
            sx0, sz0, sx1, sz1 = shrub_inner.bounds
            target_shrubs = max(1, min(42, round(area.area / 50.0)))
            attempts = target_shrubs * 3
            placed = 0
            for _ in range(attempts):
                if placed >= target_shrubs:
                    break
                px = float(rng.uniform(sx0, sx1))
                pz = float(rng.uniform(sz0, sz1))
                pt = Point(px, pz)
                if not shrub_inner.covers(pt) or reserved_guard.intersects(pt):
                    continue
                # Favour lawn edges near walks/streets and tree understories while leaving open lawn middles.
                edge_d = area.exterior.distance(pt)
                if edge_d > 3.6 and rng.random() < 0.65:
                    continue
                if len(all_old_guard.query(pt, predicate="dwithin", distance=1.7)):
                    continue
                if not clear_of(shrub_bins, px, pz, 2.5):
                    continue
                record(shrub_bins, px, pz, 2.5)
                placed += 1
                yield 0, px, pz

            # Lawn grass tuft clusters (草簇, kind=6) for eye-level ground richness.
            tuft_count = max(1, min(32, round(area.area / 80.0)))
            for _ in range(tuft_count * 2):
                if tuft_count <= 0:
                    break
                px = float(rng.uniform(sx0, sx1))
                pz = float(rng.uniform(sz0, sz1))
                if shrub_inner.covers(Point(px, pz)):
                    tuft_count -= 1
                    yield 6, px, pz


def bake(path, output):
    road, stone, grass, facilities, apron = surfaces(path)
    omit, walks, raw_bldg, reserved_pts, verge_plant_guard = exclusions_and_walks(
        road, stone, grass, facilities, apron
    )
    clearance = omit.buffer(0.045, quad_segs=1)
    available = CAMPUS_DOMAIN.difference(clearance)

    beds = list(patches(available.difference(walks), 0.42, 5.5))
    paths = list(patches(available.intersection(walks), 0.36, 4.0))

    full = sh.union_all(beds + paths)
    if (
        full.intersection(omit).area > 0.02
        or sum(p.area for p in beds) + sum(p.area for p in paths) - full.area > 0.02
    ):
        raise ValueError("Unexpected overlap with reserved ground or walkways")

    faces = []

    def triangulate(poly, kind):
        for triangle in sh.get_parts(sh.constrained_delaunay_triangles(poly)):
            coords = np.rint(sh.get_coordinates(triangle)[:3] * 32).astype(int)
            a, b = coords[1:] - coords[0]
            det = a[0] * b[1] - a[1] * b[0]
            if det:
                if det > 0:
                    coords = coords[::-1]
                faces.append(struct.pack("<B6h", kind, *coords.flat))

    for i, p in enumerate(beds):
        core = p.buffer(-0.14, quad_segs=1)
        if not core.is_empty:
            triangulate(core, i % 3)
            triangulate(p - core, 3)
        else:
            triangulate(p, i % 3)
    for p in paths:
        triangulate(p, 4)

    # Audit the actual quantized triangles against reserved campus geometry.
    packed = np.frombuffer(b"".join(faces), dtype="u1,6<i2")
    triangles = sh.polygons(packed["f1"].reshape(-1, 3, 2) / 32.0)
    mesh = sh.union_all(triangles)
    if mesh.intersection(omit).area > 0.02 or abs(sh.area(triangles).sum() - mesh.area) > 0.02:
        raise ValueError("Overlapping geometry after quantization")

    plants = list(plant_points(beds, paths, raw_bldg, reserved_pts, verge_plant_guard))
    # Twin Stadium central avenue golden ginkgo rows (03-Ginkgo.jpg & 05-Tracks.jpg)
    for gz in range(273, 459, 12):
        plants.append((3, -501.55, float(gz)))
        if gz < 292 or gz > 438:
            plants.append((3, -495.35, float(gz)))
        plants.append((3, -484.85, float(gz)))
    sh.prepare(facilities)
    if any(facilities.intersects(Point(x, z)) for _, x, z in plants):
        raise ValueError("Planting inside an excluded playing field or court")

    curbs = list(edges(road))
    n_trees = sum(1 for k, _, _ in plants if 1 <= k <= 4)
    n_shrubs = sum(1 for k, _, _ in plants if k in (0, 5))
    n_tufts = sum(1 for k, _, _ in plants if k == 6)
    print(
        f"{len(beds)} beds ({round(sum(p.area for p in beds))} m2), "
        f"{len(paths)} paths ({round(sum(p.area for p in paths))} m2), "
        f"{len(faces)} triangles, "
        f"{len(plants)} plants (trees={n_trees}, shrub_clusters={n_shrubs}, tufts={n_tufts}), "
        f"{len(curbs)} street sections"
    )
    output.parent.mkdir(parents=True, exist_ok=True)
    with output.open("wb") as f:
        f.write(struct.pack("<4sIII", b"BNL1", len(faces), len(plants), len(curbs)))
        f.writelines(faces)
        for kind, x, z in plants:
            f.write(struct.pack("<B2f", kind, x, z))
        for segment in curbs:
            f.write(struct.pack("<5f", *segment))
    return beds, paths, plants, curbs


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("campus", type=Path)
    parser.add_argument("--output", type=Path, default=RES / "BNULandscape.bytes")
    args = parser.parse_args()
    bake(args.campus, args.output)
