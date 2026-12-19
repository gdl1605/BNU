// Area-weighted normals for the animated, indexed mesh with packed XYZ buffers.
export function updateNormals(geometry) {
  const {position, normal} = geometry.attributes;
  const indices = geometry.index.array, p = position.array, n = normal.array;
  n.fill(0);
  for (let i = 0; i < indices.length; i += 3) {
    const a = 3 * indices[i], b = 3 * indices[i+1], c = 3 * indices[i+2];
    const ux = p[c]-p[b], uy = p[c+1]-p[b+1], uz = p[c+2]-p[b+2];
    const vx = p[a]-p[b], vy = p[a+1]-p[b+1], vz = p[a+2]-p[b+2];
    const x = uy*vz-uz*vy, y = uz*vx-ux*vz, z = ux*vy-uy*vx;
    n[a] += x; n[a+1] += y; n[a+2] += z;
    n[b] += x; n[b+1] += y; n[b+2] += z;
    n[c] += x; n[c+1] += y; n[c+2] += z;
  }
  for (let i = 0; i < n.length; i += 3) {
    const x = n[i], y = n[i+1], z = n[i+2];
    const inv = 1 / (Math.sqrt(x*x + y*y + z*z) || 1);
    n[i] = x*inv; n[i+1] = y*inv; n[i+2] = z*inv;
  }
  normal.needsUpdate = true;
}
