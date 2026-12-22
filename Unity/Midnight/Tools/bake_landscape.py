"""Build the Midnight district mesh recipe (NumPy, Shapely 2.1 / GEOS 3.10+).
Run with the v2 desktop campus.bnu. No map imagery is imported.
"""

import argparse
import re
import struct
from pathlib import Path

import numpy as np
import shapely as sh
from bake_verges import ROOT, geometry
from shapely.geometry import LineString, Point, box

ASSETS = ROOT / "Assets/BNUCampus"
RES = ASSETS / "Resources"


def surfaces(path):
    road = pavement = None
    grass, facilities = [], []
    # These game meshes (two stadiums, four fenced courts, two courtyards)
    # contain open spaces that are deliberately absent from the wall grid.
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
    for i, (p, c, faces) in enumerate(geometry(path)):
        if i in sizes:
            a, b = p[:, [0, 2]].min(0), p[:, [0, 2]].max(0)
            if np.max(np.abs(b - a - sizes[i])) > 0.6:
                raise ValueError(f"Check v2 facility {i} before rebaking")
            facilities.append(box(*(a - 0.7), *(b + 0.7)))
            if i == max(sizes):
                break
        if i not in (5, 346, 358):
            continue
        for tag in [175, 208, 140]:
            f = faces[c[faces[:, 0], 3] == tag]
            if len(f) == 0 or (tag != 175 and i != 358):
                continue
            xy = p[f][:, :, [0, 2]]
            geom = sh.union_all(sh.polygons(xy), grid_size=0.01)
            if tag == 175:
                grass.append(geom)
            elif tag == 208:
                road = geom
            else:
                pavement = geom
    if len(facilities) != len(sizes):
        raise ValueError("Missing v2 sports or courtyard mesh")
    if road is None or pavement is None or len(grass) != 2 or not 205000 < road.area < 208000:
        raise ValueError("Road/grass geometry changed. Review the campus v2 references.")
    return road, pavement, sh.union_all(grass), sh.union_all(facilities)


def runs(a):
    edge = np.flatnonzero(np.diff(np.r_[0, a, 0]))
    return edge.reshape(-1, 2)


def walls():
    text = (ASSETS / "CampusWalls.cs").read_text()
    encoded = text.split("Rle = {")[1].split("};")[0]
    lengths = list(map(int, re.findall(r"\d+", encoded)))
    return np.repeat(np.arange(len(lengths)) % 2, lengths).reshape(878, 918)


def exclusions(road, pavement, grass, facilities):
    # Wall cells and setback, including recesses the street centre lines cannot describe.
    rows = [box(x - 740, z - 56, end - 740, z - 55) for z, row in enumerate(walls()) for x, end in runs(row)]
    building = sh.union_all(rows).simplify(0.65).buffer(2.5, quad_segs=2)
    # Fixed courtyards, running tracks, basketball, tennis and the two detailed gardens.
    features = [
        box(*b)
        for b in [
            (-57, -48, 57, 224),
            (-135, 94, -68, 174),
            (-303, 109, -253, 160),
            (-665, 674, -469, 747),
            (-615, 259, -502, 463),
            (-495, 259, -370, 463),
            (-615, 214, -502, 255),
            (-490, 214, -368, 255),
            (-350, 214, -287, 317),
            (-221, 215, -198, 311),
            (-58, 232, 58, 346),
            (-576, 62, -500, 70),
            (-570, 113, -520, 166),
            (-456, 158, -410, 184),
            (-270, 340, -234, 410),
        ]
    ]
    # Leave the v25 cover lanes untouched (even where a section has an opening).
    with (RES / "BNUVerges.bytes").open("rb") as f:
        for k in (2, 2, 4):
            (n,) = struct.unpack("<I", f.read(4))
            values = np.fromfile(f, dtype="<f4", count=n * k).reshape(n, k)
        verges = [LineString(a.reshape(2, 2)).buffer(1.5, quad_segs=2) for a in values]
    safe = []
    for name, start in [
        ("Campus.cs", "Vector3[] Doors ="),
        ("Campus.cs", "Vector3[] Starts="),
        ("Runner.cs", "var doors=new[]"),
    ]:
        source = (ASSETS / name).read_text(encoding="utf8").split(start)[1].split("};")[0]
        for x, z in re.findall(r"P\((-?[\d.]+)f?,\s*(-?[\d.]+)f?\)", source):
            safe.append(Point(float(x), float(z)).buffer(6.5, quad_segs=4))
    if len(safe) != 27:
        raise ValueError("Recheck doors, starts and bicycle racks")
    safe.append(Point(-554, 79).buffer(6.5))
    return sh.union_all(
        [
            building,
            facilities,
            road.buffer(0.42),
            pavement.buffer(0.28),
            grass.buffer(0.3),
            *features,
            *verges,
            *safe,
        ],
        grid_size=0.01,
    )


def precincts():
    # Measured in local game metres. Explicit through routes split the beds.
    plots, walks = {}, {}

    def district(key, rectangles, routes):
        plots[key] = sh.union_all([box(*r) for r in rectangles])
        walks[key] = sh.union_all(
            [LineString(p).buffer(width / 2, cap_style="flat", quad_segs=3) for width, *p in routes]
        )

    # Long north dorm rows, broken at building joints and entrances.
    north, paths = [], []
    for z in (674, 708, 742, 776):
        for l, r in [(-181, -91), (-84, -10), (4, 86)]:
            north.append((l, z - 5.8, r, z + 5.8))
            for x in (l + 12, (l + r) * 0.5, r - (16 if l > 0 else 21)):
                paths.append((3.4, (x, z - 7), (x, z + 7)))
        if z in (674, 742):
            paths.append((3.8, (-184, z), (89, z)))
    district("north", north, paths)
    # West courts open toward the sports fields, with paired curved corners.
    west, paths = [], []
    for z in (276, 343, 409):
        west += [(-678, z - 18, -632, z + 17), (-703, z - 19, -700, z + 16)]
        paths += [
            (3.6, (-680, z - 5), (-655, z - 5), (-629, z + 3)),
            (2.8, (-656, z - 21), (-655, z - 5), (-648, z + 20)),
        ]
    district("west", west, paths)
    # Along the two tracks use only the thin aprons outside the fences.
    district(
        "sport",
        [
            (-611, 263, -519, 265.25),
            (-482, 263, -374, 265.25),
            (-612, 464, -505, 468),
            (-487, 464, -371, 476),
            (-344, 320, -287, 337),
            (-588, 515, -473, 526),
            (-451, 514, -367, 526),
            (-346, 516, -287, 526),
            (-343, 413, -290, 434),
        ],
        [(3.6, (x, 250), (x, 530)) for x in (-599, -556, -530, -466, -424, -390, -323)]
        + [(3, (-348, 328), (-310, 328), (-284, 321)), (3, (-350, 426), (-285, 426))],
    )
    # The shaded walk around the central teaching courts and the eastern garden.
    district(
        "east",
        [
            (-178, 268, -75, 321),
            (-176, 397, -70, 447),
            (-176, 495, -70, 539),
            (-44, 409, 13, 443),
            (63, 409, 155, 453),
            (29, 501, 84, 630),
            (-9, 493, 29, 633),
            (-180, 569, -127, 598),
            (-167, 199, -74, 228),
            (79, 292, 153, 321),
            (76, 116, 135, 161),
            (-176, 119, -165, 158),
        ],
        [
            (4, (33, 488), (26, 555), (13, 580), (18, 637)),
            (3.2, (-10, 544), (14, 546), (26, 555), (47, 555)),
            (3, (-6, 587), (13, 580), (48, 574)),
            (4, (-12, 511), (45, 511)),
            (3.6, (95, 400), (95, 465)),
            (3.6, (61, 423), (159, 436)),
            (3, (-42, 423), (15, 429)),
            (3.5, (-120, 265), (-116, 291), (-85, 321)),
            (3.5, (-184, 276), (-66, 276)),
            (3, (-182, 440), (-142, 433), (-64, 433)),
            (3, (76, 306), (160, 306)),
            (3, (110, 288), (110, 325)),
            (3.4, (105, 113), (105, 165)),
            (4, (-121, 196), (-121, 231)),
            (3, (-125, 489), (-125, 542)),
        ],
    )
    district(
        "south",
        [
            (-479, 59, -361, 69.5),
            (-479, 15, -360, 34),
            (-342, 60, -205, 69.5),
            (-319, 37, -232, 60),
            (-702, 61, -619, 69),
            (-644, 9, -599, 53),
            (-475, 186, -357, 195),
            (-340, 185, -203, 196),
            (-343, 87, -294, 103),
            (-661, 104, -623, 175),
            (-347, 113, -329, 157),
        ],
        [(4, (x, 4), (x, 71)) for x in (-465, -416, -375, -313, -274, -231, -636)]
        + [
            (3.5, (-318, 57), (-274, 53), (-233, 57)),
            (3, (-648, 17), (-590, 39)),
            (3, (-647, 129), (-616, 129)),
            (4, (-278, 180), (-278, 200)),
            (4, (-416, 180), (-416, 200)),
        ],
    )
    district(
        "research",
        [
            (-303, 552, -214, 584),
            (-300, 656, -208, 754),
            (-461, 596, -325, 627),
            (-455, 691, -379, 701),
            (-619, 604, -523, 626),
            (-646, 560, -635, 625),
            (-341, 553, -320, 623),
            (-328, 744, -317, 779),
            (-257, 434, -208, 458),
            (-250, 316, -205, 338),
        ],
        [
            (3.4, (-260, 547), (-260, 583)),
            (3.6, (-287, 645), (-270, 700), (-274, 760)),
            (3.6, (-239, 646), (-238, 709), (-227, 760)),
            (4, (-304, 688), (-201, 686)),
            (3, (-585, 600), (-585, 630)),
            (3, (-430, 590), (-430, 630)),
            (3, (-239, 311), (-239, 341)),
            (3, (-302, 669), (-205, 669)),
        ],
    )
    return plots, walks


def edges(road):
    # Full-width junctions, tapered sections set back from crossings.
    # northing, original half width, inset per side, paved segments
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


def patches(geometry, radius):
    # Cull slivers, trim stair steps in the wall grid and round exposed corners.
    core = geometry.buffer(-radius, quad_segs=2)
    smooth = core.simplify(0.42).buffer(radius - 0.08, quad_segs=2).intersection(geometry)
    for p in sh.get_parts(sh.set_precision(smooth, 1 / 32)):
        if p.area >= 16:
            yield p


def plant_points(beds, paths):
    # Seed in rows, thinning against existing crowns and one another.
    rng = np.random.default_rng(824)
    old = np.fromfile(RES / "BNUFoliage.bytes", offset=8, dtype="u1,3u1,<f4,<f4,<f4,<f4,<f4")
    if sh.contains_xy(sh.union_all(paths).buffer(0.65), old["f2"], old["f4"]).any():
        raise ValueError("Existing planting in a new path")
    trees = [(v["f2"], v["f4"]) for v in old if v["f0"] < 4]
    with (RES / "BNUVerges.bytes").open("rb") as f:
        for _ in range(2):
            (n,) = struct.unpack("<I", f.read(4))
            pits = np.fromfile(f, dtype="<f4", count=n * 2).reshape(n, 2)
    existing = sh.STRtree(sh.points(np.vstack((trees, pits))))
    added = []
    for area, zone in beds:
        inner = area.buffer(-0.83)
        if inner.is_empty:
            continue
        x, z, r, t = inner.bounds
        step = 9 if zone in ("north", "sport") else 11

        # Do not crowd long, narrow plots against a wall.
        def row(a, b, spacing=step):
            n = max(1, round((b - a) / spacing))
            return a + (np.arange(n) + 0.5) * (b - a) / n

        for px in row(x, r):
            for pz in row(z, t):
                sample = Point(px, pz)
                if not inner.covers(sample):
                    continue
                if len(existing.query(sample, predicate="dwithin", distance=5.0)):
                    continue
                if any((px - u) ** 2 + (pz - v) ** 2 < 49 for u, v in added):
                    continue
                if rng.random() < (0.93 if zone == "north" else 0.77):
                    added.append((px, pz))
                    yield 1, px, pz
        for _ in range(min(6, 1 + int(area.area / 95))):
            px, pz = rng.uniform([x, z], [r, t])
            if inner.covers(Point(px, pz)):
                yield 0, px, pz


def bake(path, output):
    road, pavement, grass, facilities = surfaces(path)
    omit = exclusions(road, pavement, grass, facilities)
    # Leave room for 1/32 metre rounding on diagonals and at fence corners.
    clearance = omit.buffer(0.045, quad_segs=1)
    plots, walks = precincts()
    beds, paths = [], []
    for k, plot in plots.items():
        available = plot.difference(clearance)
        greens = list(patches(available.difference(walks[k]), 0.87 if k == "sport" else 1.04))
        beds.extend((p, k) for p in greens)
        paths.extend(patches(available.intersection(walks[k]), 0.48))
        print(k, len(greens), "beds,", round(sum(p.area for p in greens)), "m2")
    full = sh.union_all([p for p, k in beds] + paths)
    if (
        full.intersection(omit).area > 0.01
        or sum(p.area for p, k in beds) + sum(p.area for p in paths) - full.area > 0.01
    ):
        raise ValueError("Unexpected overlap with reserved ground or another district")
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

    for i, (p, k) in enumerate(beds):
        core = p.buffer(-0.15, quad_segs=1)
        triangulate(core, i % 3)
        triangulate(p - core, 3)
    for p in paths:
        triangulate(p, 4)
    # Audit the actual quantized triangles as well as the design polygons.
    packed = np.frombuffer(b"".join(faces), dtype="u1,6<i2")
    triangles = sh.polygons(packed["f1"].reshape(-1, 3, 2) / 32.0)
    mesh = sh.union_all(triangles)
    if mesh.intersection(omit).area > 0.01 or abs(sh.area(triangles).sum() - mesh.area) > 0.01:
        raise ValueError("Overlapping geometry after quantization")
    plants = list(plant_points(beds, paths))
    if any(facilities.intersects(Point(x, z)) for k, x, z in plants):
        raise ValueError("Planting inside an excluded playing field or court")
    curbs = list(edges(road))
    print(
        len(faces),
        "triangles,",
        len(paths),
        "paths,",
        round(sum(p.area for p in paths)),
        "m2,",
        len(plants),
        "plants including",
        sum(k for k, x, z in plants),
        "trees,",
        len(curbs),
        "street sections",
    )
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
