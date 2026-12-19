import * as THREE from 'three';

// In local coordinates +Y follows the jets, +Z is the decorated side.
export function createShower() {
  const group = new THREE.Group();
  const outlet = new THREE.Object3D();
  const hoseSocket = new THREE.Object3D();
  outlet.position.y = .154;
  hoseSocket.position.set(0, -2.38, -.211);
  group.add(outlet, hoseSocket);

  // Shared, indexed geometry keeps the complete hand shower to one draw call.
  const positions = [], colors = [], indices = [];
  const color = new THREE.Color();
  function strip(rows, count, sample) {
    for (let row = 0; row < rows; row++) {
      const start = positions.length / 3;
      for (let i = 0; i < count; i++) {
        const [x, y, z, tone, ao = 1] = sample(row, i, i * Math.PI * 2 / count);
        positions.push(x, y, z);
        color.setHex(tone).multiplyScalar(ao).toArray(colors, colors.length);
        if (row === 0) continue;
        const a = start + i, b = start + (i + 1) % count;
        indices.push(a - count, a, b - count, b - count, a, b);
      }
    }
  }

  // Each profile lists radius, height, and the offset of the curved spine.
  function shell(profile, tone, segments = 48, shade = () => 1) {
    const curve = new THREE.CatmullRomCurve3(
      profile.map(([r, y, z = 0]) => new THREE.Vector3(r, y, z))
    );
    const rings = curve.getPoints((profile.length - 1) * 3);
    strip(rings.length, segments, (j, i, a) => {
      const {x: radius, y, z} = rings[j];
      return [radius * Math.sin(a), y, z + radius * Math.cos(a), tone, shade(y)];
    });
    return curve;
  }

  // Spray plate, soft rubber jets, and a rolled porcelain-white rim.
  shell([[0, .130], [.22, .126], [.39, .114], [.419, .092]], 0xa5eae1);
  for (const [radius, count] of [[0, 1], [.111, 6], [.223, 12], [.338, 18]]) {
    for (let k = 0; k < count; k++) {
      const angle = (k + .5) * 2 * Math.PI / count;
      const x = radius * Math.cos(angle), z = radius * Math.sin(angle);
      const y = .130 - .105 * radius ** 2;
      const tip = [[0, .021, 0x105960], [.012, .023, 0x13656a],
        [.021, .023, 0x45cbbc], [.028, -.007, 0x32998c]];
      strip(tip.length, 8, (j, i, a) => {
        const [r, h, tint] = tip[j];
        return [x + r * Math.sin(a), y + h, z + r * Math.cos(a), tint];
      });
    }
  }
  shell([[.384, .103], [.395, .124], [.447, .132], [.485, .115],
    [.5, .065], [.496, .015], [.481, -.011], [.447, -.02]], 0xfffbed);
  shell([[.483, -.004], [.482, -.026], [.477, -.035], [.459, -.04]], 0x99d7d6);
  shell([[.472, -.033], [.472, -.045], [.462, -.059]], 0x128879);
  const head = shell([
    [.463, -.036], [.466, -.077], [.45, -.17], [.403, -.261, -.015],
    [.325, -.35, -.049], [.238, -.42, -.114], [.18, -.501, -.174],
    [.163, -.586, -.21], [.159, -.656, -.232]
  ], 0x20c5ae, 56, y => 1 - .24 * Math.exp(-((y + .044) ** 2) / .00065));

  // Conform a relief to the round surface, including the wrapped edges.
  function badge(surface, center, outline, layers) {
    const arc = surface.getLength();
    const rows = layers.map(([scale, height, tint]) => outline.map(([x, y]) => {
      const t = center - y * scale / arc;
      const p = surface.getPointAt(t);
      const slope = surface.getTangentAt(t);
      const s = scale * x / p.x, c = Math.sqrt(1 - s * s);
      const normal = new THREE.Vector3(-s * slope.y, slope.x + c * slope.z, -c * slope.y).normalize();
      return [scale * x + normal.x * height, p.y + normal.y * height,
        p.z + p.x * c + normal.z * height, tint];
    }));
    strip(layers.length, outline.length, (j, i) => rows[j][i]);
  }
  const drop = new THREE.Shape();
  drop.moveTo(0, .141);
  drop.bezierCurveTo(.011, .141, .104, .026, .104, -.024);
  drop.bezierCurveTo(.104, -.162, -.104, -.162, -.104, -.024);
  drop.bezierCurveTo(-.104, .026, -.011, .141, 0, .141);
  badge(head, .445, drop.getPoints(12).slice(0, -1).map(p => [p.x, p.y]), [
    [1.05, -.002, 0x0c9e91], [1.036, .004, 0x128f84], [1, .007, 0xade5dc],
    [.953, .013, 0xfffdf0], [.75, .016, 0xfffdf0], [.45, .017, 0xfffdf0], [0, .018, 0xfffdf0]
  ]);

  // Short ivory collar, flared grip and recessed yellow thumb switch.
  shell([[.155, -.597, -.216], [.176, -.611, -.219], [.178, -.684, -.241],
    [.168, -.707, -.248], [.153, -.709, -.25]], 0xfffbee, 36);
  const grip = shell([
    [.168, -.69, -.244], [.167, -.78, -.269], [.154, -1.095, -.322],
    [.156, -1.32, -.34], [.18, -1.677, -.33], [.181, -1.894, -.294],
    [.166, -2.015, -.258], [.141, -2.047, -.25]
  ], 0x27cbb2, 36, y => 1 - .25 * Math.exp(-((y + .69) ** 2) / .002));
  const thumb = Array.from({length: 36}, (_, i) => {
    const a = 2 * Math.PI * i / 36;
    const round = v => Math.sign(v) * Math.abs(v) ** .76;
    return [.096 * round(Math.sin(a)), .146 * round(Math.cos(a))];
  });
  badge(grip, .222, thumb, [
    [1, -.003, 0x0c887d], [.996, .005, 0x0f907f], [.94, .013, 0x0b7f75],
    [.818, .009, 0x076659], [.79, .013, 0xe09b23], [.738, .032, 0xffc32b],
    [.61, .038, 0xffda46], [.4, .039, 0xffda46], [0, .04, 0xffda46]
  ]);

  shell([[.167, -1.992, -.266], [.171, -2.036, -.253], [.143, -2.106, -.235],
    [.114, -2.118, -.234]], 0xfffaeb, 36);
  shell([[.115, -2.11, -.235], [.117, -2.159, -.225],
    [.115, -2.369, -.211], [.063, -2.38, -.211]], 0x587f82, 28);
  for (let i = 0; i < 3; i++) {
    const y = -2.12 - .087 * i, z = -.231 + i * .01;
    shell([[.116, y, z], [.129, y - .013, z], [.129, y - .056, z + .004],
      [.114, y - .075, z + .007]], 0xbdddde, 28);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .27, metalness: .025});

  // A broad softbox reflection on the glaze, even with just hemisphere lighting.
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 showerV = normalize(vViewPosition);
      vec3 showerR = reflect(-showerV, normal);
      float showerKey = max(0.0, dot(showerR, normalize(vec3(-.86, .55, .34))));
      float showerRim = pow(clamp(1.0 - dot(showerV, normal), 0.0, 1.0), 3.0);
      outgoingLight += vec3(.85, 1., 1.) * (pow(showerKey, 9.) * .10 +
                       smoothstep(.958, .988, showerKey) * .29 + showerRim * .24);
      #include <opaque_fragment>
    `);
  };
  group.add(new THREE.Mesh(geometry, material));
  return {group, outlet, hoseSocket};
}
