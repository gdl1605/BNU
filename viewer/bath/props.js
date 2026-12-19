import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, sin, cos, abs } = Math;
const vec = (...xyz) => new THREE.Vector3(...xyz);

// Keep the distant props to a few draw calls, even on phones.
function parts(parent, roughness = .46) {
  const shapes = [];
  function add(geometry, tint, origin, rotation = [0, 0, 0]) {
    const position = geometry.getAttribute('position');
    const colors = [], c = new THREE.Color();
    for (let i = 0; i < position.count; i++) {
      const value = typeof tint === 'function' ? tint(position.getX(i), position.getY(i), position.getZ(i)) : tint;
      c.set(value).toArray(colors, colors.length);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2]).translate(...origin);
    shapes.push(geometry);
  }
  function oval(center, radii, tint, rotation) {
    add(new THREE.SphereGeometry(1, 22, 14).scale(...radii), tint, center, rotation);
  }
  function turn(center, profile, tint, rotation) {
    add(new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 32), tint, center, rotation);
  }
  function finish() {
    const mesh = new THREE.Mesh(mergeGeometries(shapes), new THREE.MeshStandardMaterial({ vertexColors: true, roughness }));
    parent.add(mesh);
    return mesh;
  }
  return { add, oval, turn, finish };
}

// Soft contact shadows have feathered vertices instead of shadow maps.
function shadows(parent) {
  const positions = [], colors = [], index = [];
  function shade(x, y, z, w, h, opacity, horizontal = false, roundness = 4) {
    const start = positions.length / 3;
    const color = new THREE.Color(horizontal ? 0x773c1b : 0x20685e);
    const rows = 12, cols = 24;
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const u = 2 * i / cols - 1, v = 2 * j / rows - 1;
        const fade = (1 - u ** roundness) * (1 - v ** roundness);
        positions.push(x + w * u / 2, y + (horizontal ? 0 : h * v / 2), z - (horizontal ? h * v / 2 : 0));
        colors.push(color.r, color.g, color.b, opacity * fade * fade);
        if (i && j) {
          const n = start + j * (cols + 1) + i;
          index.push(n - cols - 2, n - cols - 1, n, n - cols - 2, n, n - 1);
        }
      }
    }
  }
  function finish() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
    g.setIndex(index);
    parent.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })));
  }
  return { shade, finish };
}

function roundBox(width, height, depth, r) {
  const size = vec(width / 2 - r, height / 2 - r, depth / 2 - r);
  const g = new THREE.BoxGeometry(2, 2, 2, 7, 7, 7);
  const { position, normal } = g.attributes;
  const axis = v => Math.sign(v) * Math.max(0, (7 * abs(v) - 1) / 6);
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const n = vec(axis(x), axis(y), axis(z)).normalize();
    normal.setXYZ(i, n.x, n.y, n.z);
    const p = vec(Math.sign(x), Math.sign(y), Math.sign(z)).multiply(size).addScaledVector(n, r);
    position.setXYZ(i, p.x, p.y, p.z);
  }
  return g;
}

function rubberDuck(parent) {
  const { add, oval, finish } = parts(parent, .42);
  // Lift the back of the body into a curved tail.
  const body = new THREE.SphereGeometry(1, 32, 24);
  const p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const tail = Math.max(0, -z) ** 6;
    p.setXYZ(i, .265 * x, Math.max(.001, .14 + .172 * y + tail * .163), .298 * z - .01 - .073 * tail);
  }
  body.computeVertexNormals();
  add(body, 0xffc321, [0,0,0]);
  oval([0,.378,.106], [.222,.222,.215], 0xffd330);
  for (const s of [-1,1]) {
    oval([s*.222,.158,-.048], [.064,.095,.17], 0xffd63e, [.23,0,0]);
    oval([s*.146,.401,.264], [.033,.035,.033], 0x392522);
    oval([s*.146-.008,.413,.294], [.009,.009,.006], 0xfff9da);
  }
  oval([0,.301,.335], [.1,.039,.097], 0xf3731a);
  oval([0,.337,.344], [.116,.037,.114], 0xff9326);
  const duck = finish();
  duck.position.set(.672,.071,.074);
  duck.rotation.y = .73;
}

export function createShelf() {
  const shelf = new THREE.Group();
  const { add, oval, turn, finish } = parts(shelf);
  const shadow = shadows(shelf);
  add(roundBox(2.6,.14,.56,.055), (_, y) =>
    new THREE.Color(0xd59451).lerp(new THREE.Color(0xffda9e), (y + .07) / .14), [0,0,.03]);
  shadow.shade(.045,-.12,-.243,3.17,.56,.205,false,8);

  // Porcelain-white lotion bottle, turquoise pump and printed droplet.
  const x = -.813, z = .02;
  turn([x,.07,z], [[0,0],[.188,0],[.221,.009],[.24,.03],[.249,.065],[.249,.559],
    [.241,.614],[.22,.66],[.186,.696],[.123,.724],[.11,.73],[.11,.76],[0,.76]],0xfff7e7);
  turn([x,.815,z], [[0,0],[.121,0],[.132,.012],[.132,.098],[.123,.11],[0,.11]],0x39bcae);
  turn([x,.925,z], [[.059,0],[.059,.114]],0x9be6d6);
  add(roundBox(.268,.082,.151,.04),0x34bfac,[x-.04,1.058,z]);
  add(roundBox(.187,.06,.091,.028),0x34bfac,[x-.207,1.036,z],[0,0,.147]);
  turn([x,.352,.264], [[0,0],[.053,.012],[.081,.044],[.088,.084],[.076,.123],[.041,.17],[0,.231]],
    0x33bfae);
  oval([x-.039,.444,.343],[.013,.025,.008],0xe6fff1,[0,0,-.33]);
  shadow.shade(x,.071,z,.72,.541,.46,true,2);
  shadow.shade(x+.069,.502,-.243,.855,1.34,.113);

  // A shorter peach bottle with a daisy on its front.
  const b = -.206;
  turn([b,.07,.06], [[0,0],[.165,0],[.203,.008],[.231,.034],[.241,.082],[.245,.366],
    [.239,.449],[.216,.509],[.173,.562],[.129,.593],[.129,.637],[0,.637]],0xff8978);
  turn([b,.679,.06], [[0,0],[.139,0],[.15,.015],[.15,.135],[.137,.151],[0,.151]],0xffefcf);
  for (let i=0; i<6; i++) {
    const a = i * PI / 3, dx = .069 * sin(a);
    oval([b+dx,.38+.069*cos(a),.301-2*dx*dx], [.036,.06,.012], 0xfff8e5, [0,0,-a]);
  }
  oval([b,.38,.314],[.042,.042,.014],0xffc145);
  shadow.shade(b,.071,.056,.68,.484,.47,true,2);
  shadow.shade(b+.062,.36,-.243,.8,1.03,.104);
  shadow.shade(.687,.071,.048,.866,.525,.48,true,2);
  shadow.shade(.763,.255,-.243,1.16,.89,.106,false,2);
  finish();
  rubberDuck(shelf);
  shadow.finish();
  return shelf;
}

function foldedFabric() {
  // Join a shorter back flap, a semicircle over the rail and the front flap.
  const rows = [];
  for (let i=16; i>0; i--) rows.push([i/16, -1, 0]);
  for (let i=0; i<=16; i++) rows.push([0, -cos(i*PI/16), sin(i*PI/16)]);
  const bands = [.773,.825,.861,.889];
  const heights = [.975,.985,.997,1, ...bands.flatMap(t => [t-.002,t+.002])];
  for (let i=1; i<=32; i++) heights.push(i/33);
  heights.sort((a,b) => a-b).forEach(t => rows.push([t,1,0]));
  const positions = [], colors = [], indices = [];
  const columns = 72;
  for (let j=0; j<rows.length; j++) {
    const [t, side, arc] = rows[j];
    const stripe = (t>bands[0] && t<bands[1]) || (t>bands[2] && t<bands[3]);
    for (let i=0; i<=columns; i++) {
      const u = 2*i/columns - 1;
      const edge = 1 - THREE.MathUtils.smoothstep(abs(u),.955,1);
      const fold = .65*sin(u*9.3+t*.49) + .27*cos(u*16.05-t*1.63) + .19*sin(u*4.7-1.25*t);
      const hem = .009 * Math.exp(-(((t-.987)/.01)**2));
      const r = .082 + (.014+.06*t) * fold + .008*edge + hem;
      const x = u * (.57+.019*sin(t*2.97)) + .012*t*cos(5*t) - .042;
      const drop = (side>0 ? 1.532 : 1.386) + .024*fold + .014*u + .012*cos(u*6.2);
      positions.push(x, arc*r - drop*t, side*r);
      const light = (.93+.095*fold) * (.87+.13*edge) * (side<0 && t>0 ? .73 : 1) * (t>.993 ? .8 : 1);
      new THREE.Color(stripe ? 0xfffef6 : 0xffde82).multiplyScalar(light).toArray(colors,colors.length);
      if (j && i) {
        const n = positions.length/3 - 1;
        indices.push(n-columns-2,n-1,n, n-columns-2,n,n-columns-1);
      }
    }
  }
  const cloth = new THREE.BufferGeometry();
  cloth.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  cloth.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  cloth.setIndex(indices);
  cloth.computeVertexNormals();
  return new THREE.Mesh(cloth,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98,side:THREE.DoubleSide}));
}

export function createTowel() {
  const group = new THREE.Group();
  const { turn, finish } = parts(group,.28);
  const shadow = shadows(group);
  turn([0,0,0],[[.057,-.829],[.057,.829]],0xc2dedb,[0,0,PI/2]);
  for (const x of [-.793,.793]) {
    turn([x,0,-.249], [[.142,0],[.142,.036],[.125,.056],[.077,.067],[.077,.225]],
      0xc2dedb,[PI/2,0,0]);
    turn([x,0,0], [[0,-.086],[.087,-.086],[.104,-.061],[.104,.05],[.094,.08],[.067,.098],[0,.104]],
      0xfffaec,[PI/2,0,0]);
    shadow.shade(x+.034,-.05,-.243,.586,.584,.21,false,2);
  }
  shadow.shade(.036,-.088,-.243,2.15,.343,.17,false,8);
  shadow.shade(.054,-.829,-.243,1.716,2.113,.164,false,6);
  finish();
  group.add(foldedFabric());
  shadow.finish();
  return group;
}
