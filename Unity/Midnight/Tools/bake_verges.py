"""Extract planting beds and street lights from the v2 campus.bnu used by both builds.
Requires NumPy. Coordinates use Unity metres east and north of Jingshi Square.
"""
import argparse
from pathlib import Path
import struct
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
VERTEX = np.dtype([('p', '<3f'), ('n', '<3f'), ('c', '4u1')])


def geometry(path):
    with path.open('rb') as f:
        while True:
            count, = struct.unpack('<I', f.read(4))
            if not count:
                return
            indices, = struct.unpack('<I', f.read(4))
            v = np.fromfile(f, dtype=VERTEX, count=count)
            faces = np.fromfile(f, dtype='<u4', count=indices).reshape(-1, 3)
            yield v['p'], v['c'], faces


def campus(p):
    x, z = p.T
    return (x > -710) & (x < 170) & (z > -38) & (z < 800)


def boxes(p, dimensions):
    # The six faces have independent normals. Test extents to exclude unrelated props.
    a = p.reshape(-1, 24, 3)
    valid = np.all(np.abs(np.sort(np.ptp(a, axis=1)) - dimensions) < .003, axis=1)
    points = a[valid].mean(1)[:, [0, 2]]
    return points[campus(points)]


def beds(triangles):
    # Cover carriageways and sidewalks at half-metre resolution. Leave the whole
    # sidewalk clear and stop short of junctions, including T junctions.
    origin = np.array([-750, -80])
    mask = np.zeros((1910, 1900), dtype=bool)
    for tri in (triangles[:, :, [0, 2]] - origin) * 2:
        lo = np.maximum(np.floor(tri.min(0)).astype(int), 0)
        hi = np.minimum(np.ceil(tri.max(0)).astype(int) + 1, mask.shape)
        if (hi <= lo).any():
            continue
        (ax, az), (bx, bz) = tri[1:] - tri[0]
        det = ax * bz - az * bx
        if abs(det) < .0001:
            continue
        x, z = np.ogrid[lo[0]:hi[0], lo[1]:hi[1]]
        x, z = x - tri[0, 0], z - tri[0, 1]
        u, v = (x * bz - z * bx) / det, (z * ax - x * az) / det
        mask[lo[0]:hi[0], lo[1]:hi[1]] |= (u >= -.0001) & (v >= -.0001) & (u + v <= 1.0001)

    # Long outer edges alone, with the same orientation as the real road.
    segments = set()
    for a, b in zip(triangles.reshape(-1, 3), np.roll(triangles, 1, axis=1).reshape(-1, 3)):
        if min(a[1], b[1]) < .02:
            continue
        axis = 0 if abs(a[0] - b[0]) > abs(a[2] - b[2]) else 2
        edge = a[2-axis]
        if abs(edge - b[2-axis]) > .03 or abs(a[axis]-b[axis]) < 15:
            continue
        start, end = sorted([a[axis], b[axis]])
        for sign in (-1, 1):
            mid = edge + sign * 1.6
            for t in range(int(np.ceil(start)) + 2, int(end) - 2):
                x, z = (t, mid) if axis == 0 else (mid, t)
                if not (-708 < x < 165 and -36 < z < 796):
                    continue
                # Preserve the existing paved forecourt, formal lawns and bell axis.
                if -55 < x < 55 and z < 161:
                    continue
                i, j = np.rint((np.array([x, z])-origin)*2).astype(int)
                if mask[i-3:i+4, j-3:j+4].any():
                    continue
                # Reject internal diagonals and isolated edges not facing the sidewalk.
                if not mask[i-(4*sign if axis else 0), j-(0 if axis else 4*sign)]:
                    continue
                segments.add((axis, round(float(mid), 2), t))
    spans = []
    for axis, mid, t in sorted(segments):
        if spans and spans[-1][:2] == [axis, mid] and spans[-1][3] == t:
            spans[-1][3] += 1
        else:
            spans.append([axis, mid, t, t+1])
    return [(s, m, e, m) if a == 0 else (m, s, m, e) for a, m, s, e in spans if e-s >= 6]


def bake(path):
    lights = pits = spans = None
    for p, c, faces in geometry(path):
        tags = c[:, 3]
        if np.sum(tags == 14) > 10000 and np.max(p[:, 1]) < 8.3:
            lights = boxes(p[tags == 14], [.047, .261, .632])
        if np.sum(tags == 208) > 80000 and np.any(tags == 96):
            pits = boxes(p[tags == 208], [.047, 1.62, 1.62])
        if set(np.unique(tags)) == {140, 208} and len(p) > 10000 and p[:, 1].max() < .05:
            spans = beds(p[faces])
            break
    if lights is None or pits is None or not spans or len(lights) < 400 or len(pits) < 1500:
        raise ValueError('Review the updated road geometry before rebaking')
    print(len(lights), 'lamps,', len(pits), 'pits,', len(spans), 'verges')
    with (ROOT / 'Assets/BNUCampus/Resources/BNUVerges.bytes').open('wb') as f:
        for data in (lights, pits, spans):
            f.write(struct.pack('<i', len(data)))
            f.write(np.asarray(data, dtype='<f4').tobytes())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('campus', type=Path, help='Desktop campus.bnu from bake_campus.mjs')
    bake(parser.parse_args().campus)
