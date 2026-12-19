import * as T from 'three'

// The original five-lobed bed consists of tiny adjoining pentagonal plants.
// Keep every plant's position and cultivar colour. Its apex becomes the
// origin of an actual petalled, ribbed Blender specimen near the player.
export function border(world) {
  const bed = world.parts.find((p) => p.layer === 'square' && p.name.includes('五瓣花池'))
  if (!bed || !world.templates.has('bloom')) return
  const { position, color } = bed.g.attributes,
    degree = new Uint8Array(position.count)
  for (const i of bed.g.index.array) degree[i]++
  let state = 8122
  const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  const plants = []
  const gold = [0xebb334, 0xd79923, 0xf4c944, 0xe3a333, 0xf4d069]
  const wine = [0x812039, 0xb13243, 0xc43245, 0xb54356, 0x902436, 0x9d2d43, 0xcb5548]
  for (let i = 0; i < degree.length; i++) {
    if (degree[i] !== 5) continue
    const pos = new T.Vector3().fromBufferAttribute(position, i)
    if (pos.y < 0.183) continue
    const palette = color.getY(i) > 0.48 ? gold : wine
    const petals = new T.Color(palette[Math.floor(random() * palette.length)])
    const scale = 0.73 + 0.63 * random()
    const m = new T.Matrix4().makeRotationFromEuler(
      new T.Euler((random() - 0.5) * 0.57, random() * Math.PI * 2, (random() - 0.5) * 0.57, 'YXZ'),
    )
    m.scale(new T.Vector3(scale, 0.62 + 0.91 * random(), scale))
    pos.y -= 0.017
    m.setPosition(pos)
    plants.push({ pos, m, petals })
  }
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  material.onBeforeCompile = (s) => {
    s.uniforms.wind = world.wind
    s.vertexShader =
      'uniform float wind; varying vec3 blade; varying float sideLight;\n' +
      s.vertexShader
        .replace(
          '#include <color_vertex>',
          `
      #include <color_vertex>
      float height=smoothstep(-.046,.121,position.y);
      vec3 pigment=color.rgb*color.rgb;
      bool flower=color.r>color.g+.11&&color.b>.33;
      blade=vec3(uv.x*2.-1.,1.-uv.y,uv.x<0.?0.:flower?2.:1.);
      sideLight=.5+.5*sin(dot(instanceMatrix[3].xz,vec2(84.,96.)));
      if(flower) pigment=instanceColor*mix(.49,1.12,height)*(.48+.76*pigment.r);
      if(blade.z>.5){
        float t=clamp(blade.y,0.,1.);
        float rim=abs(blade.x);
        pigment*=.71+.24*t+.14*rim;
        pigment*=mix(vec3(.86,.91,.74),vec3(1.08,1.04,1.13),sideLight);
        if(flower)pigment=mix(pigment*vec3(.64,.39,.41),pigment,smoothstep(.03,.58,t));
      }
      vColor.rgb=pigment*(.55+.45*height);
    `,
        )
        .replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      transformed.x+=.009*height*height*sin(wind*2.+dot(instanceMatrix[3].xz,vec2(2.7,.86)));
    `,
        )
    s.fragmentShader = 'varying vec3 blade; varying float sideLight;\n' + s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float near=1.-smoothstep(1.9,4.4,length(vViewPosition));
      if(blade.z>.5&&near>0.){
        float t=clamp(blade.y,0.,1.);
        float x=abs(blade.x);
        float width=max(.009,fwidth(blade.x));
        if(blade.z>1.5){
          float stria=blade.x*(14.+7.*t)+1.1*sin(t*3.+sideLight*5.);
          float radial=.082*sin(stria)+.047*sin(stria*2.2);
          float tip=smoothstep(.77,1.,t);
          float grain=.034*sin(31.*blade.x+5.*t);
          outgoingLight*=1.+(radial+grain)*near*(1.-smoothstep(.05,.24,width));
          outgoingLight+=near*tip*(.16*diffuseColor.rgb+vec3(.019,.006,.005));
        } else {
          float vein=1.-smoothstep(.022,.035+width,x);
          float secondary=abs(fract(t*6.-2.14*x)-.5);
          float rib=(1.-smoothstep(.025,.057+width,secondary))*(1.-x);
          float relief=vein*.26+rib*.145;
          outgoingLight*=1.+near*(relief-.072*x);
        }
      }
      outgoingLight+=diffuseColor.rgb*(.11+.14*max(-dot(normal,normalize(vViewPosition)),0.));
      #include <opaque_fragment>
    `,
    )
  }
  const batches = ['bloom', 'bloom_mid'].map((name, i) => {
    const obj = new T.InstancedMesh(world.templates.get(name), material, plants.length)
    obj.count = 0
    obj.name = '五瓣花池 • ' + (i ? '花叶' : '蕊和重瓣')
    obj.receiveShadow = true
    obj.frustumCulled = false
    obj.visible = false
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    world.scene.add(obj)
    return obj
  })
  // The original mounds are the silhouette LOD. In the border they act as
  // shaded undergrowth below the new flower heads and leaves.
  const under = bed.g.attributes.color
  const archive = under.array.slice()
  let active = false, quality = -1
  const last = new T.Vector3()
  return (p, q) => {
    const d = bed.g.boundingBox.distanceToPoint(p)
    const near = d < 18
    if (active === near && (!near || (quality === q && last.distanceToSquared(p) < 0.01))) return
    last.copy(p)
    quality = q
    if (near !== active) {
      active = near
      if (active) {
        for (let i = 0; i < under.count; i++) {
          const yellow = archive[i * 3 + 1] > 118
          const r = archive[i * 3] / 255
          under.setXYZ(
            i,
            yellow ? 0.29 : 0.19 + r * 0.09,
            yellow ? 0.328 : 0.172 + r * 0.08,
            yellow ? 0.068 : 0.074,
          )
        }
      } else under.array.set(archive)
      under.needsUpdate = true
    }
    for (const mesh of batches) mesh.count = 0
    if (near)
      for (const plant of plants) {
        const dist = plant.pos.distanceToSquared(p)
        const mesh = batches[dist < (0.85 + 1.31 * q) ** 2 ? 0 : 1]
        mesh.setMatrixAt(mesh.count, plant.m)
        mesh.setColorAt(mesh.count++, plant.petals)
      }
    for (const mesh of batches) {
      mesh.visible = !!mesh.count
      if (!mesh.count) continue
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0, 16 * mesh.count)
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
    }
  }
}
