// Catmull-Clark on a closed control cage. Apply the same affine weights to
// positions and any extra channels (skin weights, colour masks, etc.).
function refine(points, faces) {
  const size = points.length;
  const valence = new Uint32Array(size);
  const vertices = points.map(p => new Array(p.length).fill(0));
  const edges = new Map(), quads = [];

  for (const face of faces) {
    const n = face.length, channels = points[face[0]].length;
    const center = new Array(channels).fill(0);
    for (const i of face) {
      for (let k = 0; k < channels; k++) center[k] += points[i][k];
    }
    for (let k = 0; k < channels; k++) center[k] /= n;
    const middle = vertices.push(center) - 1;
    const rim = new Array(n);
    for (let j = 0; j < n; j++) {
      const a = face[j], b = face[(j + 1) % n];
      const key = a < b ? a * size + b : b * size + a;
      let id = edges.get(key);
      if (id === undefined) {
        id = vertices.push(new Array(channels).fill(0)) - 1;
        edges.set(key, id);
      }
      rim[j] = id;
      valence[a]++;
      const edge = vertices[id];
      for (let k = 0; k < channels; k++) {
        // Each of the two adjoining faces supplies half the edge midpoint.
        const midpoint = (points[a][k] + points[b][k]) * .5;
        edge[k] += (midpoint + center[k]) * .25;
        vertices[a][k] += center[k] + midpoint;
        vertices[b][k] += midpoint;
      }
    }
    for (let j = 0; j < n; j++) {
      quads.push([face[j], rim[j], middle, rim[(j + n - 1) % n]]);
    }
  }

  for (let i = 0; i < size; i++) {
    const n = valence[i], p = points[i], v = vertices[i];
    if (!n) {
      vertices[i] = p.slice();
      continue;
    }
    // (mean face center + 2 * mean edge midpoint + (n - 3) * P) / n
    for (let k = 0; k < p.length; k++) v[k] = (v[k] / n + (n - 3) * p[k]) / n;
  }
  return {points: vertices, faces: quads};
}

export function subdivide(points, faces, steps = 2) {
  let mesh = {points, faces};
  for (let i = 0; i < steps; i++) mesh = refine(mesh.points, mesh.faces);
  return mesh;
}
